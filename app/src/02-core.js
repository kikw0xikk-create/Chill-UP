const app = document.querySelector("#view");
let theme = "aurora";
try {
  theme = localStorage.getItem("chill-theme") === "frost" ? "frost" : "aurora";
} catch {}
document.documentElement.dataset.theme = theme;
function art(name, cls = "") {
  return (
    '<img class="' +
    cls +
    '" src="media/' +
    name +
    ".webp" +
    (name.startsWith("tg-") ? "" : "?v=26") +
    '" alt="" decoding="async" loading="eager">'
  );
}
function balanceToken(key, cls = "") {
  const c = DISPLAY_CURRENCIES[key];
  return (
    '<span class="currency-token currency-' +
    key +
    " " +
    cls +
    '">' +
    uiIcon(c.icon) +
    '<span class="currency-value">' +
    c.value +
    '</span><span class="currency-name">' +
    c.label +
    "</span></span>"
  );
}
function shortcut(icon, title, subtitle, attrs) {
  return (
    '<button class="panel shortcut" ' +
    attrs +
    '><span class="shortcut-icon" aria-hidden="true">' +
    uiIcon(icon) +
    '</span><span class="shortcut-text"><strong>' +
    title +
    "</strong><small>" +
    subtitle +
    '</small></span><span class="shortcut-arrow" aria-hidden="true">' +
    uiIcon("right") +
    "</span></button>"
  );
}
const dialog = document.querySelector("#dialog");
function info(t, body) {
  document.querySelector("#dialogTitle").textContent = t;
  document.querySelector("#dialogText").textContent = body;
  showDialog(dialog);
}
let timer;
function toast(t) {
  let x = document.querySelector("#toast");
  x.textContent = t;
  x.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (x.hidden = true), 2400);
}

const $ = (s, r = document) => r.querySelector(s);
const nav = [
  ["home", "Игры", "game"],
  ["cases", "Кейсы", "cases"],
  ["market", "NFT", "grid"],
  ["wallet", "Кошелёк", "wallet"],
  ["profile", "Профиль", "profile"],
];
$(".nav").innerHTML = nav
  .map(
    ([route, label, icon]) =>
      `<button data-go="${route}" data-act="tab" data-id="${route === "home" ? "games" : route}">${uiIcon(icon)}${label}</button>`,
  )
  .join("");

function updateHeaderBalance() {
  const el = $("#headerBalance");
  el.innerHTML = [displayCurrency, displayCurrency === "gram" ? "stars" : "gram"]
    .map((k) => balanceToken(k))
    .join("");
  el.setAttribute("aria-label", "Кошелёк, 0 GRAM, 0 Telegram Stars");
}
function paintTheme() {
  document.documentElement.dataset.theme = theme;
  $("#switchTheme").innerHTML = uiIcon(theme === "aurora" ? "snow" : "moon");
  $("#switchTheme").setAttribute(
    "aria-label",
    "Включить " + (theme === "aurora" ? "Frost" : "Aurora Glass"),
  );
  $("meta[name=theme-color]").content = theme === "aurora" ? "#0c1327" : "#edf6ff";
  document
    .querySelectorAll("[data-theme-choice]")
    .forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.themeChoice === theme)));
}
function title(name, extra = "") {
  return `<div class="page-title"><button class="icon-btn" data-back aria-label="Назад">${uiIcon("left")}</button><h1>${name}</h1>${extra}</div>`;
}
const section = (label, aside = "") => `<div class="sectiontitle"><h2>${label}</h2>${aside}</div>`;
function gameTile(g) {
  return `<button class="tile" data-go="${g[0]}" aria-label="${g[1]}">${art(g[0], "card-image")}<strong>${g[1]}</strong></button>`;
}
function starsPreview(){
 return `<section class="stars-preview panel" aria-label="Демонстрационный макет Stars"><div class="stars-preview-head"><strong>${uiIcon("star")} Stars</strong><small>Демо-баланс: ${testState.stars}</small></div><label for="starsAmount">Сумма в Stars · визуальный макет</label><div class="stars-preview-row"><input id="starsAmount" type="number" inputmode="numeric" min="1" max="10000" value="10" aria-label="Сумма Stars"><button class="opt" disabled>Ставка недоступна</button></div><small>Демонстрационный запуск бесплатный, сумма не списывается и не влияет на результат.</small></section>`;
}
function visibleGames() {
  return G.filter((g) => gameFilter === "Все" || gameFilter === g[2]);
}
const tabs = (items, key, active) =>
  `<div class="strip">${items.map(([id, label]) => `<button class="chip" data-${key}="${id}" aria-pressed="${active === id}">${label}</button>`).join("")}</div>`;
function home() {
  return `<button class="hero" data-case="0"><img src="media/winter.webp" fetchpriority="high" alt=""><span class="hero-copy"><span class="kicker">СЕЗОННАЯ ПОДБОРКА</span><strong>Зимние NFT</strong><span class="white-btn">Смотреть ${uiIcon("right")}</span></span></button>
${section("Игры", '<span class="free">' + uiIcon("game") + " Бесплатно</span>")}
${tabs(
  ["Все", "Аркады", "Логика", "Коллекции"].map((x) => [x, x]),
  "game-filter",
  gameFilter,
)}
<div class="grid">${visibleGames().map(gameTile).join("")}</div><div class="pair collect-home-links"><button class="opt collection-home" data-go="cases">${uiIcon("grid")} 11 кейсов</button><button class="opt collection-home" data-go="inventory">${uiIcon("grid")} Коллекция · ${testState.models.length}</button></div>`;
}
const empty = (msg, attrs, cta) =>
  `<div class="panel empty">${uiIcon("search")}<h3>${msg}</h3><button class="opt" ${attrs}>${cta}</button></div>`;
function searchBar(id, label, value, key) {
  return `<div class="search-wrap">${uiIcon("search")}<input autocomplete="off" class="search" id="${id}" placeholder="${label}" aria-label="${label}" value="${esc(value)}"><button data-${key}="search" class="icon-btn" aria-label="Очистить поиск" ${value ? "" : "hidden"}>${uiIcon("close")}</button></div>`;
}
const select = (id, label, choices, value) =>
  `<select id="${id}" aria-label="${label}">${choices.map(([v, t]) => `<option value="${v}" ${value === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
