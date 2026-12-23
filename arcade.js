// All time and motion belong to the mounted screen. No background loop after navigation.
const SCENE_CONFIG = {
  cow: {
    name: "Коровка",
    target: "Перепрыгните 5 из 6 барьеров",
    hint: "Коснитесь трассы перед барьером или нажмите пробел.",
    axis: ["up"],
    label: "Барьеры",
  },
  flight: {
    name: "Рейс",
    target: "Пролетите через 5 из 6 колец",
    hint: "Ведите самолёт пальцем вверх и вниз или используйте стрелки.",
    axis: ["up", "down"],
    label: "Кольца",
  },
  rocket: {
    name: "Ракетка",
    target: "Соберите 5 из 6 кристаллов",
    hint: "Ведите ракету влево и вправо пальцем или стрелками.",
    axis: ["left", "right"],
    label: "Кристаллы",
  },
};
// Time of encounter in seconds, lane position in 360 logical pixels.
const ROUTE_POINTS = {
  cow: [
    [2.4, 0],
    [4.6, 0],
    [6.6, 0],
    [8.5, 0],
    [10.3, 0],
    [12, 0],
  ],
  rocket: [
    [2.4, 75],
    [4.6, 273],
    [6.6, 160],
    [8.5, 290],
    [10.3, 197],
    [12, 74],
  ],
  flight: [
    [2.4, 105],
    [4.6, 257],
    [6.6, 156],
    [8.5, 246],
    [10.3, 100],
    [12, 220],
  ],
};
const ROUND_SECONDS = 12.65;
const motionLabels = { up: "Выше", down: "Ниже", left: "Влево", right: "Вправо" };
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
function freeScene(k) {
  const c = SCENE_CONFIG[k];
  return `<article class="challenge">
 <div class="interactive-scene" data-scene="${k}">
 <canvas width="720" height="720" tabindex="0" aria-label="${c.name}. ${c.target}. ${c.hint}"></canvas>
 <div id="roundHud"><span id="score">0 / 6</span><div class="track" role="progressbar" aria-label="Время раунда" aria-valuemin="0" aria-valuemax="12.65" aria-valuenow="0">${"<i></i>".repeat(6)}</div><span id="time">13 с</span></div>
 <div class="scene-status" role="status" id="stageStatus" hidden></div>
 <div id="roundResult" class="round-result" role="status" aria-live="polite" hidden></div>
 </div>
 <div class="scene-details"><h2>${c.target}</h2><p>${c.hint}</p></div>
 <div class="round-actions">
 <button class="primary" data-round-start disabled>Загрузка…</button>
 <div class="scene-pad" hidden>${c.axis.map((d) => `<button class="primary motion-key" data-motion="${d}">${uiIcon(d)}${k === "cow" ? "Прыжок" : motionLabels[d]}</button>`).join("")}<button class="opt" data-pause aria-label="Пауза">${uiIcon("pause")}</button></div>
 <button class="opt" data-go="home" hidden>К играм</button>
 </div></article>`;
}
function mountScene(k) {
  const cow = k === "cow",
    rocket = k === "rocket",
    flight = k === "flight",
    path = ROUTE_POINTS[k];
  const scene = $(".interactive-scene"),
    canvas = scene.querySelector("canvas"),
    ctx = canvas.getContext("2d", { alpha: false });
  const result = $("#roundResult"),
    pad = $(".scene-pad"),
    action = $("[data-round-start]"),
    quit = $(".round-actions [data-go]"),
    status = $("#stageStatus"),
    score = $("#score"),
    time = $("#time"),
    marks = [...scene.querySelectorAll(".track i")];
  const controller = new AbortController(),
    { signal } = controller;
  const sprite = new Image(),
    land = new Image();
  let state = "loading",
    t = 0,
    now = 0,
    last = 0,
    frame = 0,
    step = 0,
    hits = 0,
    jump = -5,
    pos = 180,
    desired = 180,
    tilt = 0,
    feedback = -5,
    hit = false,
    drag = null,
    held = null;
  const reduced = reduceMotion.matches;
  const ready = Promise.all(
    [land, sprite].map((im, i) => {
      im.src = "media/" + k + (i ? "-sprite" : "-stage") + ".webp?v=24";
      return im.decode();
    }),
  );
  ready
    .then(() => {
      if (signal.aborted) return;
      state = "ready";
      action.disabled = false;
      action.textContent = "Начать раунд";
      draw();
    })
    .catch(() => {
      if (signal.aborted) return;
      action.textContent = "Повторить загрузку";
      action.disabled = false;
      action.onclick = () => render(false);
      status.hidden = false;
      status.textContent = "Не удалось загрузить сцену";
    });
  function syncHUD() {
    const current = hits + " / 6";
    if (score.textContent !== current) score.textContent = current;
    const clock = marks[0].parentNode;
    const val = Math.min(t, ROUND_SECONDS).toFixed(2);
    clock.setAttribute("aria-valuenow", val);
    const s = Math.max(0, Math.ceil(ROUND_SECONDS - t)) + " с";
    if (time.textContent !== s) time.textContent = s;
    marks.forEach((m, i) => {
      if (i === step && state === "running") m.className = "current";
      else if (i >= step) m.className = "";
    });
  }
  function startRound() {
    if (state === "running" || state === "loading") return;
    if (state !== "paused") {
      t = 0;
      step = hits = 0;
      desired = pos = 180;
      tilt = 0;
      jump = feedback = -5;
      marks.forEach((m) => (m.className = ""));
    }
    $(".scene-details").hidden = false;
    state = "running";
    last = performance.now();
    held = null;
    drag = null;
    scene.dataset.round = state;
    result.hidden = action.hidden = quit.hidden = true;
    pad.hidden = false;
    status.hidden = true;
    syncHUD();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (state !== "running") return;
    state = "paused";
    scene.dataset.round = state;
    cancelAnimationFrame(frame);
    held = null;
    pad.hidden = true;
    result.hidden = action.hidden = quit.hidden = false;
    result.innerHTML = uiIcon("pause") + "<strong>Пауза</strong><span>Пройдено " + step + " из 6</span>";
    action.textContent = "Продолжить";
  }
  function finishRound() {
    $(".scene-details").hidden = true;
    state = hits >= 5 ? "won" : "lost";
    scene.dataset.round = state;
    pad.hidden = status.hidden = true;
    result.hidden = action.hidden = quit.hidden = false;
    result.innerHTML = `${art(state)}<strong>${state === "won" ? "Победа" : "Поражение"}</strong><span>${SCENE_CONFIG[k].label} · ${hits} из 6</span><small>${state === "won" ? "Цель достигнута" : "Для победы нужно 5 из 6"}</small>`;
    result.innerHTML += achievementResult(k, state === "won", hits);
    action.textContent = "Сыграть ещё";
    action.focus({ preventScroll: true });
  }
  function steer(direction) {
    if (state !== "running" || !SCENE_CONFIG[k].axis.includes(direction)) return;
    if (cow) {
      if (t - jump >= 1.04) jump = t;
      return;
    }
    desired = clamp(desired + (["left", "up"].includes(direction) ? -48 : 48), 54, 306);
  }
  function locate(e) {
    if (cow) {
      steer("up");
      return;
    }
    let b = canvas.getBoundingClientRect();
    desired = clamp(
      360 * (rocket ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height),
      54,
      306,
    );
  }
  action.onclick = startRound;
  $("[data-pause]").onclick = pause;
  pad.querySelectorAll("[data-motion]").forEach((b) => {
    b.onpointerdown = (e) => {
      if (e.button === 0) {
        b.setPointerCapture(e.pointerId);
        steer(b.dataset.motion);
        held = { dir: b.dataset.motion, next: t + 0.27 };
      }
    };
    b.onlostpointercapture = () => (held = null);
    b.onclick = (e) => {
      if (e.detail === 0) steer(b.dataset.motion);
    };
  });
  canvas.onpointerdown = (e) => {
    if (state !== "running" || e.button !== 0) return;
    drag = e.pointerId;
    canvas.setPointerCapture(drag);
    locate(e);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === drag && !cow) locate(e);
  };
  canvas.onlostpointercapture = () => (drag = null);
  document.addEventListener(
    "keydown",
    (e) => {
      if ($("dialog[open]")) return;
      if (e.key === "Escape" || e.code === "KeyP") {
        if (state === "paused") startRound();
        else pause();
        return;
      }
      if (state !== "running") return;
      const d =
        cow && e.code === "Space" ? "up" : e.key.startsWith("Arrow") ? e.key.slice(5).toLowerCase() : "";
      if (SCENE_CONFIG[k].axis.includes(d)) {
        e.preventDefault();
        if (!cow || !e.repeat) steer(d);
      }
    },
    { signal },
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
    },
    { signal },
  );
  window.addEventListener("pagehide", pause, { signal });
  function height(at) {
    const elapsed = at - jump;
    return elapsed >= 0 && elapsed < 1.04 ? 400 * elapsed * (1.04 - elapsed) : 0;
  }
  function loop(stamp) {
    if (state !== "running") return;
    let dt = clamp((stamp - last) / 1000, 0, 0.08);
    last = stamp;
    t += dt;
    if (held && !cow && t >= held.next) {
      steer(held.dir);
      held.next = t + 0.12;
    }
    const before = pos;
    pos += (desired - pos) * (1 - Math.exp(-dt * 9));
    tilt += ((desired - pos) * 0.005 - tilt) * (1 - Math.exp(-dt * 12));
    if (step < path.length && t >= path[step][0]) {
      const [when, axis] = path[step];
      // Interpolate at crossing, independent of display refresh rate.
      const atCrossing = before + (pos - before) * (1 - (t - when) / Math.max(dt, 0.00001));
      hit = cow ? height(when) >= 42 : Math.abs(axis - atCrossing) <= (rocket ? 36 : 37);
      if (hit) hits++;
      feedback = t;
      marks[step].className = hit ? "hit" : "miss";
      step++;
      status.hidden = false;
      status.className = "scene-status " + (hit ? "correct" : "wrong");
      status.textContent = hit ? "Точно!" : "Мимо";
    }
    if (t - feedback > 0.63) status.hidden = true;
    syncHUD();
    draw();
    if (t >= ROUND_SECONDS) {
      finishRound();
      return;
    }
    frame = requestAnimationFrame(loop);
  }
  function ellipse(x, y, rx, ry, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fill();
  }
  function segment(x, y, a, b, color, width) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function fence(x) {
    ctx.save();
    ctx.translate(x, 291);
    ctx.lineCap = "round";
    ellipse(2, 2, 27, 4, "#1c346b50");
    for (let j of [-15, 15]) {
      segment(j, 0, j, -40, "#703119", 8);
      segment(j - 1, -3, j - 1, -40, "#b15730", 4);
      ellipse(j, -41, 6, 3, "#fff");
    }
    segment(-20, -24, 20, -24, "#692326", 14);
    segment(-20, -26, 20, -26, "#ed4b43", 10);
    for (let j = -19; j < 20; j += 13) segment(j, -23, j + 4, -29, "#fff7dd", 5);
    segment(-21, -32, 21, -32, "#fff", 4);
    ctx.restore();
  }
  function ring(x, y) {
    ctx.save();
    ctx.translate(x, y);
    for (const [color, w] of [
      ["#70361e", 11],
      ["#ffac1d", 8],
      ["#fff4a8", 3],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 43, 0, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ellipse(-11, -35, 4, 4, "#fff");
    ctx.restore();
  }
  function gem(x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (!reduced) ctx.rotate(Math.sin(now * 4) * 0.14);
    ctx.shadowColor = "#45fbff";
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(17, -4);
    ctx.lineTo(0, 23);
    ctx.lineTo(-17, -4);
    ctx.closePath();
    ctx.fillStyle = "#22c5fc";
    ctx.fill();
    ctx.strokeStyle = "#d2ffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (const [a, b, c] of [
      [-16, -4, "#ffffff"],
      [16, -4, "#70f6ea"],
      [0, 21, "#2c70ec"],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(a, b);
      ctx.lineTo(a === 0 ? 16 : 0, a === 0 ? -4 : -22);
      ctx.fill();
    }
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const ready = state === "ready";
    now = ready ? 0 : t;
    const camera = reduced ? 0 : now / ROUND_SECONDS;
    ctx.drawImage(land, rocket ? 0 : -100 * camera, rocket ? -100 * (1 - camera) : -50, 460, 460);
    if (!reduced)
      for (let i = 0; i < 64; i++) {
        const x = ((i * 173 + 480 - ((now * (cow ? 46 : 32) * (1 + (i % 3))) % 480)) % 480) - 50;
        const y = ((i * 67 + now * (rocket ? 110 : 14) * (1 + (i % 3))) % 395) - 20;
        if (rocket) segment((i * 93) % 361, y, (i * 93) % 361, y + 2 + (i % 8), "#d7faff88", 0.8);
        else ellipse(x, y, 0.8 + (i % 3) * 0.45, 0.8 + (i % 3) * 0.45, "#fff9");
      }
    const x = rocket ? pos : 84,
      y = cow ? 249 - height(t) : rocket ? 262 : pos;
    if (cow) {
      for (let i = 0; i < 14; i++) {
        const xx = ((i * 77 + 390 - ((now * 184) % 390)) % 390) - 10;
        ellipse(xx, 306 + (i % 4) * 12, 6 + (i % 4), 1.2, "#6483bd66");
      }
      ellipse(x, 293, 43 - height(t) * 0.18, 7, "#16245445");
    }
    if (flight) {
      for (let i = 0; i < 16; i++) {
        const age = (i / 16 + now * 1.6) % 1;
        ellipse(
          52 - age * 85,
          y + 4 - tilt * age * 80,
          2 + age * 6,
          2 + age * 5,
          "rgba(255,255,255," + 0.65 * (1 - age) + ")",
        );
      }
    }
    for (let i = 0; i < path.length; i++) {
      const [when, axis] = path[i],
        dist = ready ? (i === 0 ? 168 : 520) : (when - t) * (160 + i * 9);
      if (dist > 320 || dist < -115 || (i < step && marks[i].className === "hit" && !cow)) continue;
      if (cow) fence(x + dist);
      else if (rocket) gem(axis, y - dist);
      else ring(x + dist, axis);
    }
    ctx.save();
    ctx.translate(x, y + (cow && !height(t) ? -Math.abs(Math.sin(now * 11)) * 7 : 0));
    if (rocket) {
      ctx.rotate(clamp(tilt, -0.35, 0.35));
      for (const [r, len, c] of [
        [11, 38, "#ff9123"],
        [7, 33, "#ffeb73"],
        [4, 23, "#fff"],
      ]) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-r, 30);
        ctx.quadraticCurveTo(-r, 48, 0, 30 + len + Math.sin(now * 42) * 5);
        ctx.quadraticCurveTo(r, 48, r, 30);
        ctx.fill();
      }
      ctx.rotate(-0.64);
    } else if (cow) ctx.rotate(height(t) ? (t - jump - 0.52) * 0.58 : Math.sin(now * 11) * 0.03);
    else ctx.rotate(clamp(tilt, -0.35, 0.35));
    const w = cow ? 99 : rocket ? 77 : 114,
      h = (w * sprite.height) / sprite.width;
    ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
    if (flight) {
      ctx.globalAlpha = 0.6;
      ellipse(34, -1, 2.1, 18 * Math.abs(Math.sin(now * 51)) + 5, "#fff8");
    }
    ctx.restore();
    if (!reduced && hit && now - feedback < 0.45) {
      for (let j = 0; j < 14; j++) {
        let a = j * 0.45,
          r = 30 + 135 * (now - feedback);
        ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.4, 2.4, j % 2 ? "#ffffff" : "#ffce51");
      }
    }
  }
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    state = "disposed";
  };
}
