// Short local puzzles. The only shared outcome is a message on the current screen.
const directions = {
  upgrade: [
    "Сравните две модели",
    "Выберите подарок из демо-коллекции и цель. Просмотр не меняет коллекцию.",
  ],
  storm: ["Погасите вихрь", "Касайтесь льдин по порядку от 1 до 6. На всё 15 секунд."],
  manor: [
    "Запомните свет",
    "Повторите порядок, в котором загораются окна. Три этажа, на каждом на один сигнал больше.",
  ],
  mines: [
    "Найдите 21 безопасную плитку",
    "Цифра показывает число мин вокруг, включая диагонали. Флажком можно закрыть подозрительную клетку.",
  ],
  blackjack: [
    "Наберите до 21 очка",
    "Обойдите дилера без перебора. Туз даёт 1 или 11, картинки — 10. Дилер берёт до 17. Три учебные раздачи по порядку.",
  ],
  plinko: [
    "Попадите в голубой отсек",
    "Сдвиньте шарик ползунком и отпустите. Траектория зависит от точки старта.",
  ],
  merge: [
    "Соберите подарок Aurora",
    "Выберите два одинаковых подарка. Они соединятся в один по схеме внизу.",
  ],
  arena: [
    "Три точных удара",
    "Нажимайте «Удар», когда белый указатель в голубом секторе. У вас пять попыток.",
  ],
};
const rewardArt = ["case-polar", "icebox", "saturn", "bow"];
const windowNames = ["Левое", "Среднее", "Правое"];
function puzzleView(k) {
  const [label, hint] = directions[k];
  return `<article class="puzzle ${k}"><div id="board"></div>
 <div class="puzzle-readout" role="status" aria-live="polite"></div>
 <div class="actions"></div><div class="scene-details"><h2>${label}</h2><p>${hint}</p></div></article>`;
}
const btn = (key, text, cls = "primary", disabled = false) =>
  `<button class="${cls}" data-action="${key}" ${disabled ? "disabled" : ""}>${text}</button>`;
function mountPuzzle(k) {
  const board = $("#board"),
    read = $(".puzzle-readout"),
    actions = $(".actions");
  let dead = false,
    frame = 0;
  const handlers = {},
    timeouts = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => {
      timeouts.delete(id);
      if (!dead) fn();
    }, ms);
    timeouts.add(id);
  }
  function animate(fn) {
    frame = requestAnimationFrame((ms) => {
      if (!dead && fn(ms) !== false) animate(fn);
    });
  }
  function click(e) {
    const b = e.target.closest("button[data-action]");
    if (!b || b.disabled) return;
    handlers[b.dataset.action]?.(b);
  }
  board.onclick = actions.onclick = click;
  function output(s, tone = "") {
    read.dataset.tone = tone;
    read.textContent = s;
  }
  function finish(won, reason, restart = "Ещё раз") {
    const verdict = won === null ? "Ничья" : won ? "Победа" : "Поражение";
    read.dataset.tone = won === null ? "" : won ? "good" : "bad";
    read.classList.add("finished");
    read.innerHTML =
      (won === null ? "" : art(won ? "won" : "lost")) +
      "<div><strong>" +
      verdict +
      "</strong><small>" +
      esc(reason) +
      "</small></div>"+achievementResult(k,won===true);
    $(".puzzle .scene-details").hidden = true;
    actions.innerHTML = btn("restart", restart) + btn("home", "К играм", "opt");
    board.querySelectorAll("button").forEach((el) => (el.disabled = true));
  }
  handlers.home = () => go("home");
  handlers.restart = () => render(false);
  const tools = { board, actions, handlers, output, finish, later, animate };
  const makers = {
    upgrade: upgradeDemo,
    storm: stormDemo,
    manor: manorDemo,
    mines: minesDemo,
    blackjack: cardDemo,
    merge: mergeDemo,
    plinko: plinkoDemo,
    arena: arenaDemo,
  };
  makers[k](tools);
  return () => {
    dead = true;
    cancelAnimationFrame(frame);
    timeouts.forEach(clearTimeout);
  };
}
function upgradeDemo({ board, actions, output, handlers }) {
  const { source: a, target: b } = upgradeSelection,
    ready = a !== null && b !== null;
  board.innerHTML = `<div class="upgrade-studio">${art("upgrade", "source-bg")}<div class="compare">${ready ? art(NFT[a][1]) : ""}</div></div><div class="pair upchoices">${upgradeCard("source")}${upgradeCard("target")}</div>`;
  actions.innerHTML =
    btn("compare", "Показать переход", "primary", !ready) +
    (a !== null || b !== null ? btn("clear", "Сбросить", "opt") : "");
  let target = false;
  handlers.compare = (bttn) => {
    target = !target;
    const item = NFT[target ? b : a],
      model = $(".compare");
    model.innerHTML = art(item[1]);
    if (!reduceMotion.matches)
      model.animate(
        [
          { transform: "scale(.42) rotate(-18deg)", opacity: 0.2, filter: "brightness(3)" },
          { transform: "scale(1.11)", offset: 0.74 },
          { transform: "scale(1)" },
        ],
        { duration: 560, easing: "ease-out" },
      );
    bttn.textContent = target ? "К исходной модели" : "Показать переход";
    output(item[0] + " · " + item[2]);
  };
  handlers.clear = () => {
    upgradeSelection.source = null;
    upgradeSelection.target = null;
    render(false);
  };
  if (ready) output(NFT[a][0] + " · " + NFT[a][2]);
}
function stormDemo({ board, actions, output, handlers, finish, animate }) {
  let next = 1,
    active = false,
    t = 0,
    last = 0,
    ended = false;
  board.innerHTML = `<div class="whirl"></div>${[4, 1, 6, 3, 5, 2].map((n) => `<button class="floe" data-action="floe" data-n="${n}" aria-label="Льдина ${n}" disabled>${n}</button>`).join("")}<span id="seconds">15</span>`;
  const orbs = [...board.querySelectorAll("button")];
  function setPositions() {
    orbs.forEach((b, i) => {
      const a = (i * Math.PI) / 3 + (reduceMotion.matches ? 0 : t * 0.39);
      b.style.left = 50 + 34 * Math.cos(a) + "%";
      b.style.top = 50 + 34 * Math.sin(a) + "%";
    });
  }
  setPositions();
  actions.innerHTML = btn("storm", "Начать");
  handlers.storm = () => {
    active = true;
    actions.innerHTML = btn("restart", "Начать заново", "opt");
    orbs.forEach((b) => (b.disabled = false));
    board.classList.add("spinning");
    output("Следующая льдина · 1");
    animate((ms) => {
      if (ended) return false;
      if (last && !document.hidden) t += Math.min(0.1, (ms - last) / 1000);
      last = ms;
      setPositions();
      $("#seconds").textContent = Math.ceil(Math.max(0, 15 - t));
      if (t >= 15) {
        ended = true;
        board.classList.remove("spinning");
        finish(false, next - 1 + " из 6");
        return false;
      }
    });
  };
  handlers.floe = (b) => {
    if (!active || ended) return;
    if (+b.dataset.n !== next) {
      output("Нужна льдина " + next, "bad");
      return;
    }
    b.classList.add("melt");
    b.disabled = true;
    next++;
    if (next > 6) {
      ended = true;
      $("#seconds").innerHTML = uiIcon("check");
      board.classList.remove("spinning");
      finish(true, "Вихрь остановлен");
    } else output("Следующая льдина · " + next);
  };
}
function manorDemo({ board, actions, output, handlers, finish, later }) {
  const plans = [
    [0, 2, 1],
    [2, 1, 2, 0],
    [1, 0, 2, 0, 1],
  ];
  let level = 0,
    count = 0,
    open = false;
  board.innerHTML = `<div class="floor">${[0, 1, 2].map((i) => `<button class="window" data-action="window" aria-label="${windowNames[i]} окно" data-window="${i}" disabled><span></span></button>`).join("")}</div>`;
  const windows = [...board.querySelectorAll("button")];
  function play() {
    open = false;
    count = 0;
    actions.innerHTML = "";
    windows.forEach((x) => (x.disabled = true));
    output("Этаж " + (level + 1) + " · Запоминайте");
    plans[level].forEach((w, i) => {
      later(() => windows[w].classList.add("lit"), 300 + i * 730);
      later(() => windows[w].classList.remove("lit"), 830 + i * 730);
    });
    later(
      () => {
        open = true;
        windows.forEach((x) => (x.disabled = false));
        output("Ваш ход · 0 из " + plans[level].length);
        actions.innerHTML = btn("watch", "Повторить подсказку", "opt");
      },
      300 + plans[level].length * 730,
    );
  }
  actions.innerHTML = btn("watch", "Зажечь окна");
  handlers.watch = play;
  handlers.window = (b) => {
    if (!open) return;
    if (+b.dataset.window !== plans[level][count]) {
      open = false;
      b.classList.add("wrong");
      windows[plans[level][count]].classList.add("lit");
      finish(false, "Этаж " + (level + 1));
      return;
    }
    b.classList.remove("lit");
    void b.offsetWidth;
    b.classList.add("lit");
    later(() => b.classList.remove("lit"), 240);
    count++;
    output("Ваш ход · " + count + " из " + plans[level].length);
    if (count === plans[level].length) {
      open = false;
      windows.forEach((x) => (x.disabled = true));
      level++;
      if (level === plans.length) {
        finish(true, "Все этажи пройдены");
        return;
      }
      actions.innerHTML = "";
      output("Верно! Этаж " + level + " пройден", "good");
      later(play, 900);
    }
  };
}
function minesDemo({ board, actions, handlers, finish, output }) {
  const mines = new Set([1, 9, 15, 23]),
    opened = new Set(),
    flags = new Set();
  let marking = false,
    ended = false;
  const neighbors = (i) =>
    Array.from({ length: 25 }, (_, j) => j).filter(
      (j) =>
        j !== i &&
        Math.abs((j % 5) - (i % 5)) <= 1 &&
        Math.abs(Math.floor(j / 5) - Math.floor(i / 5)) <= 1,
    );
  function clear(i) {
    if (opened.has(i) || flags.has(i) || mines.has(i)) return;
    opened.add(i);
    if (!neighbors(i).some((n) => mines.has(n))) neighbors(i).forEach(clear);
  }
  function paint() {
    board.innerHTML = Array.from({ length: 25 }, (_, i) => {
      const count = neighbors(i).filter((j) => mines.has(j)).length;
      const state =
        ended && mines.has(i) ? "bomb" : opened.has(i) ? "open" : flags.has(i) ? "flagged" : "closed";
      const content =
        state === "open"
          ? count || ""
          : state === "bomb"
            ? art("mines")
            : state === "flagged"
              ? '<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h2v20H5zm2 1 13 4-13 6z"/></svg>'
              : uiIcon("snow");
      const desc = { open: "Рядом мин " + count, bomb: "Мина", flagged: "Флаг", closed: "Закрыта" }[
        state
      ];
      return `<button data-action="tile" data-tile="${i}" class="${state} count-${count}" aria-label="${Math.floor(i / 5) + 1}, ${(i % 5) + 1}. ${desc}" ${ended || state === "open" ? "disabled" : ""}>${content}</button>`;
    }).join("");
    actions.innerHTML =
      `<div class="strip">${["Открыть", "Флажок"].map((x, i) => `<button class="chip" data-action="mode" data-mark="${i}" aria-pressed="${marking === !!i}">${x}</button>`).join("")}</div>` +
      btn("restart", uiIcon("refresh") + '<span class="sr-only">Сначала</span>', "opt");
    output(`Открыто ${opened.size} из 21 · Флаги ${flags.size}/4`);
  }
  clear(12);
  clear(0);
  paint();
  handlers.mode = (b) => {
    marking = b.dataset.mark === "1";
    paint();
  };
  handlers.tile = (b) => {
    if (ended) return;
    const i = +b.dataset.tile;
    if (marking) {
      if (flags.has(i)) flags.delete(i);
      else if (flags.size === 4) {
        output("Все четыре флажка уже на поле");
        return;
      } else flags.add(i);
      paint();
      return;
    }
    if (flags.has(i)) {
      output("Сначала снимите флажок");
      return;
    }
    if (mines.has(i)) {
      ended = true;
      paint();
      finish(false, "Открыта мина");
      return;
    }
    clear(i);
    ended = opened.size === 21;
    paint();
    if (ended) finish(true, "Поле расчищено");
  };
}
const deals = [
  { hand: [8, 5], dealer: [10, 7], stock: [7, 4, 9] },
  { hand: [10, 9], dealer: [9, 7], stock: [8, 4, 3] },
  { hand: [1, 6], dealer: [10, 8], stock: [4, 8, 2] },
];
let dealNumber = 0;
function cardDemo({ board, actions, output, handlers, finish }) {
  const hand = deals[dealNumber].hand.slice(),
    dealer = deals[dealNumber].dealer.slice(),
    deck = deals[dealNumber].stock.slice();
  const total = (a) => {
    const sum = a.reduce((s, n) => s + n, 0);
    return sum + (a.includes(1) && sum <= 11 ? 10 : 0);
  };
  const spade =
    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1C9 5 2 9 2 14a5 5 0 0 0 8.6 3.4C10.7 20 9 21 8 22h8c-1-1-2.7-2-2.6-4.6A5 5 0 0 0 22 14C22 9 15 5 12 1Z"/></svg>';
  function cards(a, hide = false) {
    return a
      .map((n, i) =>
        hide && i === 1
          ? '<div class="playing facedown" aria-label="Закрытая карта"></div>'
          : `<div class="playing suit-${i % 2}"><b>${n === 1 ? "A" : n}</b>${i % 2 ? uiIcon("heartFilled") : spade}</div>`,
      )
      .join("");
  }
  function paint(open = false) {
    board.innerHTML = `<div class="hand"><span>Дилер · ${open ? total(dealer) : dealer[0]}</span><div>${cards(dealer, !open)}</div></div><div class="felt-line"></div><div class="hand"><div>${cards(hand)}</div><span>Ваши карты · ${total(hand)}</span></div>`;
  }
  function stop() {
    if (total(hand) <= 21) while (total(dealer) < 17 && deck.length) dealer.push(deck.shift());
    const me = total(hand),
      other = total(dealer);
    paint(true);
    finish(
      me > 21 ? false : other > 21 ? true : me === other ? null : me > other,
      me + " против " + other,
      "Новая раздача",
    );
  }
  paint();
  output("Раздача " + (dealNumber + 1) + " из 3");
  actions.innerHTML = btn("take", "Ещё карту") + btn("stand", "Хватит", "opt");
  handlers.take = () => {
    hand.push(deck.shift());
    if (total(hand) >= 21 || !deck.length) stop();
    else paint();
  };
  handlers.stand = stop;
  handlers.restart = () => {
    dealNumber = (dealNumber + 1) % deals.length;
    render(false);
  };
}
function mergeDemo({ board, actions, output, handlers, finish }) {
  let items = [0, 1, 0, 0, 1, 0],
    selected = -1,
    merges = 0;
  function paint() {
    board.innerHTML =
      '<div class="merge-grid">' +
      items
        .map((n, i) =>
          n === null
            ? "<div></div>"
            : `<button data-action="combine" data-index="${i}" aria-label="Подарок уровня ${n + 1}" aria-pressed="${i === selected}">${art(rewardArt[n])}</button>`,
        )
        .join("") +
      '</div><div class="recipe">' +
      rewardArt.map((x) => art(x)).join(uiIcon("right")) +
      "</div>";
  }
  paint();
  output("Соединено пар · 0 из 5");
  actions.innerHTML = btn("restart", "Начать заново", "opt");
  handlers.combine = (b) => {
    const i = +b.dataset.index;
    if (i === selected) {
      selected = -1;
      output("Выберите два одинаковых подарка");
    } else if (selected < 0) {
      selected = i;
      output("Теперь выберите пару");
    } else if (items[i] !== items[selected]) {
      output("Эти подарки разные", "bad");
      return;
    } else {
      items[i]++;
      items[selected] = null;
      selected = -1;
      merges++;
      output("Соединено пар · " + merges + " из 5", "good");
    }
    paint();
    if (items[i] === 3) {
      board.innerHTML = art("bow", "merged-final");
      finish(true, "Подарок Aurora собран");
    }
  };
}
function arenaDemo({ board, actions, handlers, output, finish, animate }) {
  const zones = [110, 285, 35, 182, 320];
  let start = 0,
    attempt = 0,
    hits = 0,
    angle = 0,
    active = false;
  board.innerHTML = `<div class="dial"><div class="pointer"></div><div class="medal">${art("arena")}</div></div>`;
  const dial = $(".dial"),
    pointer = $(".pointer");
  const zone = () => dial.style.setProperty("--from", zones[attempt] - 36 + "deg");
  zone();
  function move(ms) {
    if (!active) return false;
    if (!start) start = ms;
    angle = ((ms - start) * (0.117 + attempt * 0.012)) % 360;
    pointer.style.transform = "rotate(" + angle + "deg)";
  }
  actions.innerHTML = btn("arena", "На арену");
  handlers.arena = () => {
    active = true;
    output("Попадания · 0 из 3");
    actions.innerHTML = btn("strike", "Удар");
    animate(move);
  };
  handlers.strike = () => {
    if (!active) return;
    const good = Math.abs(((angle - zones[attempt] + 540) % 360) - 180) <= 36;
    attempt++;
    if (good) hits++;
    if (hits >= 3 || attempt === 5) {
      active = false;
      finish(hits >= 3, hits + " из " + attempt + " ударов");
      return;
    }
    output(
      (good ? "Точно" : "Мимо") + " · " + hits + " из 3 · Осталось " + (5 - attempt),
      good ? "good" : "bad",
    );
    start = 0;
    angle = 0;
    zone();
  };
}

function plinkoDemo({ board, actions, handlers, output, finish, animate }) {
  board.innerHTML =
    '<canvas width="720" height="720" aria-label="Поле Plinko из восьми рядов, цель в центре"></canvas>';
  const ctx = board.querySelector("canvas").getContext("2d");
  const pegs = [];
  for (let row = 0; row < 8; row++) {
    for (let x = row % 2 ? 36 : 18; x <= 342; x += 36) pegs.push([x, 58 + row * 32]);
  }
  let x = 180,
    y = 19,
    vx = 0,
    vy = 0,
    dropped = false;
  const radius = 9;
  function ball(x, y, r, light, dark) {
    const g = ctx.createRadialGradient(x - 0.3 * r, y - 0.5 * r, 0.1 * r, x, y, r);
    g.addColorStop(0, "white");
    g.addColorStop(0.38, light);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function paint() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 360, 360);
    for (const [px, py] of pegs) ball(px, py, 4.7, "#adceff", "#4c7fc3");
    for (let j = 0; j < 7; j++) {
      ctx.fillStyle = j === 3 ? "#3ae7fc" : "#bacbf733";
      ctx.beginPath();
      ctx.roundRect((j * 360) / 7 + 2, 314, 360 / 7 - 4, 38, 7);
      ctx.fill();
    }
    ball(x, y, radius, "#ffb3e4", "#ce167b");
  }
  function step(dt) {
    vy += 770 * dt;
    x += vx * dt;
    y += vy * dt;
    if (x < radius || x > 360 - radius) {
      x = clamp(x, radius, 360 - radius);
      vx *= -0.71;
    }
    for (const [px, py] of pegs) {
      const dx = x - px,
        dy = y - py,
        dist = Math.hypot(dx, dy);
      if (dist > radius + 4.7 || dist === 0) continue;
      const nx = dx / dist,
        ny = dy / dist,
        vn = nx * vx + ny * vy;
      x = px + nx * 13.71;
      y = py + ny * 13.71;
      if (vn < 0) {
        vx -= 1.54 * vn * nx;
        vy -= 1.54 * vn * ny;
        vx *= 0.965;
      }
      // A perfectly centered ball needs a small, consistent lateral impulse.
      if (Math.abs(vx) < 8) vx = x <= 180 ? 24 : -24;
    }
  }
  actions.innerHTML =
    '<input type="range" min="18" max="342" value="180" aria-label="Точка старта">' +
    btn("drop", "Отпустить");
  const slider = actions.querySelector("input");
  slider.oninput = () => {
    x = +slider.value;
    paint();
  };
  handlers.drop = () => {
    if (dropped) return;
    dropped = true;
    slider.disabled = true;
    actions.querySelector("button").disabled = true;
    let last = 0,
      elapsed = 0,
      buffer = 0;
    animate((ms) => {
      if (last) buffer += Math.min(0.08, (ms - last) / 1000);
      last = ms;
      while (buffer >= 1 / 240 && y < 329) {
        step(1 / 240);
        buffer -= 1 / 240;
        elapsed += 1 / 240;
      }
      paint();
      if (y >= 329 || elapsed >= 15) {
        const bin = Math.floor((x * 7) / 360);
        finish(y >= 329 && bin === 3, y >= 329 ? "Отсек " + (bin + 1) + " из 7" : "Шар застрял");
        return false;
      }
    });
  };
  paint();
}
