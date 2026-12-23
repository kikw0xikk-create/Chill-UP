// All time and motion belong to the mounted screen. No background loop after navigation.
const SCENE_CONFIG = {
  cow: {
    name: "Коровка",
    target: "Зимняя трасса",
    hint: "Запустите коровку на заснеженную трассу и наблюдайте, сколько барьеров она пройдёт.",
    axis: ["up"],
    label: "Барьеры",
  },
  flight: {
    name: "Рейс",
    target: "Полёт над облаками",
    hint: "Самолёт летит самостоятельно через кольца. Следите за прохождением маршрута.",
    axis: ["up", "down"],
    label: "Кольца",
  },
  rocket: {
    name: "Ракетка",
    target: "Полёт к звёздам",
    hint: "Запустите ракету и следите за дальностью полёта. Управление не требуется.",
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
// Scenic variation and free visual outcome are separate. No amount or value is used.
const SCENE_THEMES=[
 {name:"Полярный день",tint:"rgba(171,210,239,.08)",snow:"#f8feff"},
 {name:"Северное сияние",tint:"rgba(44,175,145,.13)",snow:"#bfffea"},
 {name:"Синий час",tint:"rgba(45,76,146,.19)",snow:"#c5dcff"},
 {name:"Сиреневые сумерки",tint:"rgba(129,84,177,.15)",snow:"#e8d7ff"},
 {name:"Золотой рассвет",tint:"rgba(242,167,83,.13)",snow:"#fff0cd"},
 {name:"Лунный иней",tint:"rgba(215,230,251,.13)",snow:"#f5faff"}
];
const SCENE_WEATHER=[
 {name:"Лёгкий снег",density:30,wind:18},
 {name:"Снегопад",density:64,wind:32},
 {name:"Метель",density:98,wind:54},
 {name:"Искристый иней",density:44,wind:9},
 {name:"Тихое небо",density:16,wind:5}
];
const CAMERA_VARIANTS=[-12,0,12,22];
const PARTICLE_VARIANTS=[0,13,31,59];
const LANE_VARIANTS=[-24,-12,0,12,24];
const SCENE_VARIANT_COUNT=SCENE_THEMES.length*SCENE_WEATHER.length*CAMERA_VARIANTS.length*PARTICLE_VARIANTS.length*LANE_VARIANTS.length;
function sceneVariant(code){
 let n=code;
 const theme=SCENE_THEMES[n%SCENE_THEMES.length];n=Math.floor(n/SCENE_THEMES.length);
 const weather=SCENE_WEATHER[n%SCENE_WEATHER.length];n=Math.floor(n/SCENE_WEATHER.length);
 const camera=CAMERA_VARIANTS[n%CAMERA_VARIANTS.length];n=Math.floor(n/CAMERA_VARIANTS.length);
 const particle=PARTICLE_VARIANTS[n%PARTICLE_VARIANTS.length];n=Math.floor(n/PARTICLE_VARIANTS.length);
 const lane=LANE_VARIANTS[n%LANE_VARIANTS.length];
 return {code,theme,weather,camera,particle,lane};
}
function chooseSceneVariant(previous=-1, entropy) {
 // This is a cosmetic choice only; no financial or outcome logic consumes entropy.
 const raw=entropy===undefined?crypto.getRandomValues(new Uint32Array(1))[0]:entropy;
 let code=(raw>>>0)%SCENE_VARIANT_COUNT;
 if(code===previous)code=(code+1)%SCENE_VARIANT_COUNT;
 return sceneVariant(code);
}
function freeVisualOutcome(){return crypto.getRandomValues(new Uint8Array(1))[0]%2===0?"full":"short"}
function scenicRoute(k,variant){
 return ROUTE_POINTS[k].map(([time,lane],index)=>[time,k==="cow"?0:Math.max(60,Math.min(300,lane+variant.lane*(index%2?1:-1)))]);
}
const ROUND_SECONDS = 12.65;
const motionLabels = { up: "Выше", down: "Ниже", left: "Влево", right: "Вправо" };
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
function freeScene(k) {
  const c = SCENE_CONFIG[k];
  return `<article class="challenge">
 <div class="interactive-scene" data-scene="${k}">
 <canvas width="720" height="720" aria-label="${c.name}. ${c.target}. ${c.hint}"></canvas>
 <div id="roundHud"><span id="score">0 / 6</span><div class="track" role="progressbar" aria-label="Время раунда" aria-valuemin="0" aria-valuemax="12.65" aria-valuenow="0">${"<i></i>".repeat(6)}</div><span id="time">13 с</span></div>
 <div class="scene-status" role="status" id="stageStatus" hidden></div>
 <div id="roundResult" class="round-result" role="status" aria-live="polite" hidden></div>
 </div>
 <div class="round-actions" aria-label="Управление раундом">
 <button class="primary" data-round-start disabled>Загрузка…</button>
 <div class="scene-pad auto-pad" hidden><span class="round-playing" role="status">Раунд идёт</span><button class="opt" data-pause aria-label="Пауза">${uiIcon("pause")} Пауза</button></div>
 <button class="opt" data-go="home" hidden>К играм</button>
 </div><div class="scene-details"><h2>${c.target}</h2><p>${c.hint}</p></div><div class="auto-config"><span id="sceneVariant" class="scene-variant" aria-live="polite">Погода и маршрут обновятся при запуске</span></div></article>`;
}
function mountScene(k) {
  const cow = k === "cow",
    rocket = k === "rocket",
    flight = k === "flight";
  let variant=sceneVariant(0),path=scenicRoute(k,variant),previousVariant=-1;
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
    held = null, autoMode="full";
  const reduced = reduceMotion.matches;
  const ready = Promise.all(
    [land, sprite].map((im, i) => {
      im.src = "media/" + k + (i ? "-sprite" : "-stage") + ".webp?v=33";
      return im.decode();
    }),
  );
  ready
    .then(() => {
      if (signal.aborted) return;
      state = "ready";
      action.disabled = false;
      action.textContent = "Запуск";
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
  function lockPreview(locked){
    const amount=$('#starsAmount'), choose=$('[data-select-stars]');
    if(amount)amount.disabled=locked;
    if(choose)choose.disabled=locked;
  }
  function startRound() {
    if (!["ready","paused","won","lost"].includes(state)) return;
    if (state !== "paused") {
      // Free animation only, independent of the displayed Stars input.
      autoMode=freeVisualOutcome();
      variant=chooseSceneVariant(previousVariant);previousVariant=variant.code;path=scenicRoute(k,variant);
      $("#sceneVariant").textContent=variant.theme.name+" · "+variant.weather.name+" · № "+(variant.code+1);scene.dataset.variant=String(variant.code);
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
    lockPreview(true);action.disabled=true;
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
    action.textContent = "Продолжить";action.disabled=false;
  }
  function finishRound() {
    $(".scene-details").hidden = true;
    state = autoMode === "full" ? "won" : "lost";
    scene.dataset.round = state;
    pad.hidden = status.hidden = true;
    result.hidden = action.hidden = quit.hidden = false;
    result.innerHTML = `${art(state)}<strong>${state === "won" ? "Маршрут завершён" : "Маршрут прерван"}</strong><span>${k==="rocket"?((autoMode==="full"?"100% маршрута":"0,5% маршрута")+" · Кристаллы "+hits+" из 6"):SCENE_CONFIG[k].label+" · "+hits+" из 6"}</span>`;
    action.textContent = "Повторить";action.disabled=false;lockPreview(false);
    if(!document.hidden)action.focus({ preventScroll: true });
  }
  action.onclick = startRound;
  $("[data-pause]").onclick = pause;
  document.addEventListener("keydown", (e)=>{
    if ($("dialog[open]") || (e.key!=="Escape"&&e.code!=="KeyP"))return;
    if(state==="paused")startRound();else pause();
  },{signal});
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
    // Autoplay follows a fixed, labeled scenario; no RNG, stake or payout.
    if(step<path.length){
      const [when,axis]=path[step], matches=autoMode==="full";
      if(cow){
        if(matches && t>=when-0.50 && t<when && jump<when-0.75)jump=when-0.50;
      }else if(matches && t>=when-1.10)desired=axis;
    }
    const shortDemo=autoMode==="short";
    if(shortDemo && t>=1.35){draw();finishRound();return}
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
    const xPan=clamp(rocket?-20+variant.camera*0.35:-100*camera+variant.camera*0.35,-100,0);
    ctx.drawImage(land,xPan,rocket?-100*(1-camera):-50,460,460);
    ctx.fillStyle=variant.theme.tint;ctx.fillRect(0,0,360,360);
    if (!reduced)
      for (let i = 0; i < variant.weather.density; i++) {
        const x = ((i * 173 + variant.particle*3 + 480 - ((now * variant.weather.wind * (1 + (i % 3))) % 480)) % 480) - 50;
        const y = ((i * 67 + variant.particle + now * (rocket ? 110 : 14) * (1 + (i % 3))) % 395) - 20;
        if (rocket) segment((i * 93) % 361, y, (i * 93) % 361, y + 2 + (i % 8), variant.theme.snow+"88", 0.8);
        else ellipse(x, y, 0.8 + (i % 3) * 0.45, 0.8 + (i % 3) * 0.45, variant.theme.snow+"99");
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
      // Nozzle center after the sprite's fixed rotation: (2.5, 27), in flight coordinates.
      // Shared canvas transform ensures flame and ship tilt, translate and stop together.
      if(state==="running"||state==="paused"){
        ctx.save();
        ctx.translate(2.5,27);
        const phase=reduced?0:now*37, flicker=Math.sin(phase)*4+Math.sin(phase*1.73)*2;
        const length=40+flicker;
        const plume=ctx.createLinearGradient(0,0,0,length);
        plume.addColorStop(0,"#fff8c7");plume.addColorStop(.24,"#ffdc62");
        plume.addColorStop(.62,"#ff7b32");plume.addColorStop(1,"rgba(255,73,25,0)");
        ctx.shadowColor="#ff9e38";ctx.shadowBlur=reduced?0:12;
        ctx.fillStyle=plume;
        ctx.beginPath();ctx.moveTo(-5.4,-1);ctx.bezierCurveTo(-9,9,-7,length*.64,0,length);
        ctx.bezierCurveTo(8,length*.62,9,10,5.4,-1);ctx.closePath();ctx.fill();
        ctx.shadowBlur=0;
        const core=ctx.createLinearGradient(0,-1,0,length*.7);
        core.addColorStop(0,"#b7e9ff");core.addColorStop(.24,"#fffef2");
        core.addColorStop(.6,"#fff5b4");core.addColorStop(1,"rgba(255,183,70,0)");
        ctx.fillStyle=core;ctx.beginPath();ctx.moveTo(-3.1,-1);ctx.quadraticCurveTo(-4,14,0,length*.73);
        ctx.quadraticCurveTo(4,14,3.1,-1);ctx.closePath();ctx.fill();
        if(!reduced){for(let j=0;j<7;j++){
          const age=((now*2.7+j/7)%1),sx=Math.sin(j*3.1+now*4)*(2+age*7),sy=8+age*48;
          ctx.globalAlpha=(1-age)*.7;ellipse(sx,sy,1+age,1.8,"#ffdb8e");
        }ctx.globalAlpha=1}
        ctx.restore();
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
