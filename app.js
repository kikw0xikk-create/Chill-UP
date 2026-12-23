"use strict";
const cases = [
  ["Ледяной сундук", "Зима"],
  ["Северное сияние", "Зима"],
  ["Полярный подарок", "Подарки"],
  ["Хладный кристалл", "Кристаллы"],
  ["Лунная станция", "Космос"],
  ["Арктический экспресс", "Зима"],
  ["Снежное сердце", "Подарки"],
  ["Звёздная пыль", "Космос"],
  ["Аквамарин", "Кристаллы"],
  ["Галактика", "Космос"],
  ["Aurora Promo", "Промо"],
];
const CASE_DESCRIPTIONS = [
  "Коллекция для тех, кто любит морозное утро и ледяные узоры.",
  "Подарки, вдохновлённые северным сиянием и зимним небом.",
  "Уютная подборка персонажей и зимних подарков.",
  "Холодные оттенки, природные формы и кристальные мотивы.",
  "Космическая подборка для любителей ночного неба.",
  "Зимнее путешествие среди сезонных моделей.",
  "Подарки с романтичным зимним настроением.",
  "Модели с космическим и сказочным характером.",
  "Подборка с мягкими оттенками и ледяным настроением.",
  "Пять коллекционных моделей в космической подборке.",
  "Особая подборка Chill UP в стиле Aurora.",
];
const NFT = [
  ["Plush Pepe", "tg-plush-pepe-christmas", "Christmas", "Plush Pepe"],
  ["Toy Bear", "tg-toy-bear-snowman", "Snowman", "Toy Bear"],
  ["Toy Bear", "tg-toy-bear-polar", "Polar Bear", "Toy Bear"],
  ["Snow Globe", "tg-snow-globe-winter", "Winter", "Snow Globe"],
  ["Snow Globe", "tg-snow-globe-night", "Night Snow", "Snow Globe"],
  ["Eternal Rose", "tg-eternal-rose-opal", "Opal Dream", "Eternal Rose"],
  ["Eternal Rose", "tg-eternal-rose-celestial", "Celestial Bud", "Eternal Rose"],
  ["Durov’s Cap", "tg-durovs-cap-jade", "Jade", "Durov’s Cap"],
  ["Durov’s Cap", "tg-durovs-cap-ivory", "Ivory", "Durov’s Cap"],
  ["Jelly Bunny", "tg-jelly-bunny-meat", "Meat Jelly", "Jelly Bunny"],
  ["Jelly Bunny", "tg-jelly-bunny-pinkie", "Pinkie Pie", "Jelly Bunny"],
  ["Crystal Ball", "tg-crystal-ball-bear", "Teddy Bear", "Crystal Ball"],
  ["Snow Mittens", "tg-snow-mittens-green-gloves", "Green Gloves", "Snow Mittens"],
  ["Snow Mittens", "tg-snow-mittens-new-year", "New Year", "Snow Mittens"],
  ["Snow Mittens", "tg-snow-mittens-blueberry", "Blueberry", "Snow Mittens"],
  ["Snow Mittens", "tg-snow-mittens-evergreen", "Evergreen", "Snow Mittens"],
  ["Candy Cane", "tg-candy-cane-silver-frost", "Silver Frost", "Candy Cane"],
  ["Candy Cane", "tg-candy-cane-minty-mirth", "Minty Mirth", "Candy Cane"],
  ["Candy Cane", "tg-candy-cane-blue-bliss", "Blue Bliss", "Candy Cane"],
];
const ACTIVE_MODELS = new Set([1,2,3,4,9,10,12,13,14,15,16,17,18]);
const visibleModels=()=>testState.models.filter(i=>ACTIVE_MODELS.has(i));
const credits = [
  "plush_pepe/christmas.webp",
  "toy_bear/snowman.webp",
  "toy_bear/polar_bear.webp",
  "snow_globe/winter.webp",
  "snow_globe/night_snow.webp",
  "eternal_rose/opal_dream.webp",
  "eternal_rose/celestial_bud.webp",
  "durovs_cap/jade.webp",
  "durovs_cap/ivory.webp",
  "jelly_bunny/meat_jelly.webp",
  "jelly_bunny/pinkie_pie.webp",
  "crystal_ball/teddy_bear.webp",
  "snow_mittens/green_gloves.webp",
  "snow_mittens/new_year.webp",
  "snow_mittens/blueberry.webp",
  "snow_mittens/evergreen.webp",
  "candy_cane/silver_frost.webp",
  "candy_cane/minty_mirth.webp",
  "candy_cane/blue_bliss.webp",
];
// State inherited from V20. Catalog filters remain local to each tab.
let selectedNft = 0,
  marketTab = "Витрина";
const catalogState = {};
function activeCatalog() {
  const key = page === "inventory" ? "inventory" : marketTab;
  return (catalogState[key] ??= { filter: "Все", search: "", sort: "collection" });
}
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
let casePreview = 0;
const upgradeSelection = { source: null, target: null };
let pickerMode = "source",
  pickerQuery = "",
  pickerCollection = "Все";
const demoInventory = [1, 2, 5];
// Local demo profile. Real wallet balances are independent and always zero.
const LOCAL_PROFILE_KEY="chill-local-profile-v30";
function makeLocalProfile(name,terms,adult){
 const clean=typeof name==="string"?name.trim():"";
 if(clean.length<2||clean.length>24||!terms||!adult)return null;
 return {name:clean,termsAccepted:true,adultDeclared:true,version:1};
}
function readLocalProfile(){
 try{
  const v=JSON.parse(localStorage.getItem(LOCAL_PROFILE_KEY)||"null");
  return v?.version===1&&v.termsAccepted===true&&v.adultDeclared===true?makeLocalProfile(v.name,true,true):null;
 }catch{return null}
}
let localProfile=readLocalProfile();
let authMode="register";
const TEST_KEY="chill-owner-sandbox-v24";
function freshTestState(){return {stars:10,gram:0,models:[],log:[],profileSeeded:false}}
let testState=freshTestState();
try{
 const raw=JSON.parse(localStorage.getItem(TEST_KEY)||"null");
 if(raw&&typeof raw==="object"){
   testState.profileSeeded=raw.profileSeeded===true;
   for(const k of ["stars","gram"])if(Number.isSafeInteger(raw[k])&&raw[k]>=0&&raw[k]<=1000000)testState[k]=raw[k];
   if(Array.isArray(raw.models))testState.models=[...new Set(raw.models.filter(i=>Number.isInteger(i)&&i>=0&&i<NFT.length))];
   if(Array.isArray(raw.log))testState.log=raw.log.filter(x=>x&&typeof x.message==="string"&&Number.isFinite(x.time)&&/(тест\. Stars|тест\. GRAM|Демо-карточка|Снята демо-карточка|Тестовый профиль)/.test(x.message)).slice(0,40);
 }
}catch{}
function recordTest(message){testState.log.unshift({message,time:Date.now()});testState.log=testState.log.slice(0,40);persistTestState()}
function persistTestState(){try{localStorage.setItem("chill-owner-sandbox-v24",JSON.stringify(testState))}catch{}}
function initializeProfileStars(){
 if(!localProfile||testState.profileSeeded)return false;
 testState.stars=10;testState.profileSeeded=true;recordTest("Тестовый профиль: начальные 10 игровых звёзд");return true;
}
function grantTestBalance(type,amount){
 if(!["stars","gram"].includes(type)||!Number.isSafeInteger(amount)||amount===0||Math.abs(amount)>10000)return false;
 const next=testState[type]+amount;if(next<0||next>1000000)return false;testState[type]=next;
 recordTest((amount>0?"+":"")+amount+" · "+({stars:"тест. Stars",gram:"тест. GRAM"}[type]));return true;
}
function grantModel(i,source){
 if(!Number.isInteger(i)||!ACTIVE_MODELS.has(i)||testState.models.includes(i))return false;
 testState.models.push(i);recordTest("Демо-карточка: "+NFT[i][0]+" · "+NFT[i][2]+" · "+source);return true;
}
function removeModel(i){if(!testState.models.includes(i))return false;testState.models=testState.models.filter(x=>x!==i);recordTest("Снята демо-карточка: "+NFT[i][0]);return true}
function resetSandbox(){testState=freshTestState();testState.profileSeeded=!!localProfile;recordTest("Тестовый профиль сброшен")}
let favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem("chill-favorites") || "[]");
  if (Array.isArray(saved))
    favorites = new Set(saved.filter((i) => Number.isInteger(i) && i >= 0 && i < NFT.length));
} catch {}
const DISPLAY_CURRENCIES = Object.freeze({
  gram: Object.freeze({ label: "GRAM", name: "GRAM", value: "0", icon: "gram" }),
  stars: Object.freeze({ label: "Stars", name: "Telegram Stars", value: "0", icon: "star" }),
});
const CASE_POOLS = [
  [1, 2, 3, 12, 13],
  [4, 14, 15, 16, 18],
  [1, 2, 9, 10, 3],
  [16, 18, 14, 13, 17],
  [4, 18, 14, 16, 10],
  [13, 1, 3, 12, 15],
  [10, 9, 17, 2, 13],
  [4, 14, 16, 18, 3],
  [17, 18, 12, 14, 16],
  [3, 4, 13, 15, 18],
  [1, 2, 10, 13, 16],
];
const G = [
  ["cow", "Коровка", "Аркады"],
  ["rocket", "Ракетка", "Аркады"],
  ["flight", "Рейс", "Аркады"],
  ["upgrade", "Апгрейд", "Коллекции"],
  ["cases", "Кейсы", "Коллекции"],
  ["storm", "Шторм", "Аркады"],
  ["manor", "Особняк", "Логика"],
  ["mines", "Мины", "Логика"],
  ["blackjack", "Блэкджек", "Логика"],
  ["plinko", "Plinko", "Аркады"],
  ["merge", "Gift Merge", "Коллекции"],
  ["arena", "Арена", "Аркады"],
];
let page = "home",
  filter = "Все",
  query = "",
  selectedCase = 0,
  gameFilter = "Все",
  displayCurrency = "gram";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
/* ───────── эффекты и анимации ───────── */

const EASE = {
  lin: (t) => t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  out5: (t) => 1 - Math.pow(1 - t, 5),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => {
    const c = 1.70158;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
  el: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * 2.0944) + 1),
};
// анимация по кадрам; возвращает функцию остановки. Игровые твины гасятся при выходе из игры.
function tween(o) {
  if (reduceMotion.matches) {
    o.step(1, 1);
    o.done && o.done();
    return () => {};
  }
  const t0 = performance.now();
  let id = 0,
    off = false;
  const f = (now) => {
    if (off) return;
    const t = Math.min(1, (now - t0) / o.dur);
    o.step((o.ease || EASE.out3)(t), t);
    if (t < 1) id = requestAnimationFrame(f);
    else o.done && o.done();
  };
  id = requestAnimationFrame(f);
  return () => {
    off = true;
    cancelAnimationFrame(id);
  };
}

let stopReel = null;
function enterModel(el, direction) {
  stopReel?.();
  if (!el || reduceMotion.matches) return;
  stopReel = tween({
    dur: 325,
    ease: EASE.out3,
    step(f) {
      el.style.transform =
        "translateX(" + Math.sign(direction) * (1 - f) * 49 + "px) scale(" + (0.72 + 0.28 * f) + ")";
      el.style.opacity = String(0.3 + 0.7 * f);
    },
    done() {
      el.removeAttribute("style");
      stopReel = null;
    },
  });
}

const UI_ICONS = {
  book: '<path d="M12 5c-2-2-5-3-9-2v16c4-1 7 0 9 2 2-2 5-3 9-2V3c-4-1-7 0-9 2Zm0 0v16"/><path d="M6 7h3m-3 4h3m6-4h3m-3 4h3"/>',
  heart:
    '<path d="M20.8 8.6c0 4.7-8.8 10-8.8 10S3.2 13.3 3.2 8.6a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>',
  heartFilled:
    '<path fill="currentColor" d="M20.8 8.6c0 4.7-8.8 10-8.8 10S3.2 13.3 3.2 8.6a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>',
  shield: '<path d="M12 3 21 6v5c0 5.2-4 8.7-9 10-5-1.3-9-4.8-9-10V6l9-3Z"/><path d="m8 12 3 3 5-6"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.3 2.7c-1.3.8-1.3 1.2-1.3 2.3m0 3h.01"/>',
  history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M4 5v4h4"/>',
  deposit: '<rect x="3" y="12" width="18" height="9" rx="2"/><path d="M12 3v11m-4-4 4 4 4-4"/>',
  withdraw: '<rect x="3" y="12" width="18" height="9" rx="2"/><path d="M12 14V3m-4 4 4-4 4 4"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-6 5h4v3h-4z"/>',
  palette:
    '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.5 2 2 0 0 1 1.4-3.5H18c2 0 3-1.4 3-3a9 9 0 0 0-9-8Z"/><path d="M7.5 10h.01M10 6.5h.01m5 1h.01m3 3h.01"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 17 6-5 4 4 3-3 5 4"/>',
  cases:
    '<rect x="3" y="8" width="18" height="13" rx="2.5"/><path d="M3 12h18M8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M10 12v3h4v-3"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4.5l3 3 3-3M9 19.5l3-3 3 3M5 10l4.1-1.1L8 4.8M16 19.2l-1.1-4.1L19 14M5 14l4.1 1.1L8 19.2M16 4.8l-1.1 4.1L19 10"/>',
  crystal: '<path d="m12 2 8 7-8 13L4 9l8-7Z M4 9h16M8 9l4 13 4-13M8 9l4-7 4 7"/>',
  spark: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>',
  dot: '<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
};
function uiIcon(name) {
  if (RASTER_ICONS[name])
    return (
      '<img class="ui-icon ui-' +
      name +
      ' icon-raster" src="media/icon-' +
      RASTER_ICONS[name] +
      '.webp?v=33" alt="" aria-hidden="true" decoding="async">'
    );
  return (
    '<svg class="ui-icon ui-' +
    name +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    UI_ICONS[name] +
    "</svg>"
  );
}
const RASTER_ICONS = { gram: "gram", star: "star" };
Object.assign(UI_ICONS, {
  game: '<path d="M7 6h10c3 0 4 3 5 10 0 3-2.6 4-4.5 2l-2.3-2.5H8.8L6.5 18C4.6 20 2 19 2 16 3 9 4 6 7 6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/>',
  profile: '<circle cx="12" cy="8" r="4.25"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2.4"/><rect x="13" y="13" width="8" height="8" rx="2.4"/><rect x="3" y="13" width="8" height="8" rx="2.4"/><path d="M17 2q.6 4.5 5 5-4.4.5-5 5-.6-4.5-5-5 4.4-.5 5-5Z"/>',
  moon: '<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 3v6m-3-3h6"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  play: '<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  refresh: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  telegram:
    '<path fill="currentColor" stroke="none" d="M21.9 4.8 19 19.2c-.2 1.1-.9 1.5-2 1l-6-4.4 6.1-7.1c.3-.4 0-.6-.4-.3l-9.2 6-5.2-1.6c-1.1-.3-1.2-1 .2-1.6l18-7c.9-.4 1.6-.1 1.4.6Z"/>',
});

const IP = {
  gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1.2"/><path d="M5 12.5v8h14v-8M12 8.5v12"/><path d="M12 8.5c-1-2.8-4.6-4.4-5.3-2.3-.6 1.8 2.6 2.3 5.3 2.3zM12 8.5c1-2.8 4.6-4.4 5.3-2.3.6 1.8-2.6 2.3-5.3 2.3z"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  heart:
    '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  gem: '<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9.6 4 8.2 9 12 20l3.8-11-1.4-5"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.8 4.8 12 7l2.2-2.2M9.8 19.2 12 17l2.2 2.2"/>',
  wallet:
    '<path d="M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2H16"/><circle cx="16.5" cy="13.5" r="1.2"/>',
};
Object.assign(UI_ICONS, {
  cases: IP.gift,
  wallet: IP.wallet,
  snow: IP.snow,
  heart: IP.heart,
  history: IP.clock,
  game: '<path d="M7 9h10a5 5 0 0 1 4.9 6l-.6 2.6a2.4 2.4 0 0 1-4.2 1L15.5 17h-7l-1.6 1.6a2.4 2.4 0 0 1-4.2-1L2.1 15A5 5 0 0 1 7 9Z"/><path d="M8 12v3M6.5 13.5h3M15.6 12.6h.01M17.6 14.6h.01"/>',
  profile: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
});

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
    (name.startsWith("tg-") ? "" : "?v=33") +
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
  el.innerHTML = `<span class="header-game-label">Игровые</span><span class="currency-token currency-stars">${uiIcon("star")}<span class="currency-value">${testState.stars}</span></span>`;
  el.setAttribute("aria-label", "Игровые звёзды, "+testState.stars+". Открыть кошелёк");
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
let starsPreviewAmount=10;
function starsPreview(){
 return `<section class="stars-preview panel" aria-label="Выбор количества игровых звёзд"><div class="stars-preview-head"><strong>${uiIcon("star")} Игровые звёзды</strong><small>Баланс: ${testState.stars}</small></div><label for="starsAmount">Количество</label><div class="stars-preview-row"><input id="starsAmount" type="number" inputmode="numeric" min="1" max="10000" value="${starsPreviewAmount}" aria-label="Выбор количества игровых звёзд"><button class="opt" data-select-stars>Выбрать</button></div><output id="starsSelection" aria-live="polite">Выбрано: ${starsPreviewAmount} Stars</output><small>Запуск бесплатный: сумма не списывается и не влияет на исход.</small></section>`;
}
const ATMOSPHERE_OPTIONS={wallpaper:[["default","По теме"],["winter","Зимний лес"],["sky","Северное небо"],["space","Космос"]],particle:[["off","Нет"],["snow","Снег"],["crystal","Иней"],["glow","Сияние"]],intensity:[["low","Мало"],["medium","Средне"],["high","Много"]]};
let atmosphere={wallpaper:"default",particle:"snow",intensity:"medium"};
try{const saved=JSON.parse(localStorage.getItem("chill-atmosphere")||"{}");for(const k of Object.keys(ATMOSPHERE_OPTIONS))if(ATMOSPHERE_OPTIONS[k].some(x=>x[0]===saved[k]))atmosphere[k]=saved[k]}catch{}
function paintAtmosphere(){
 for(const [k,v] of Object.entries(atmosphere))document.documentElement.dataset[k]=v;
 let layer=document.querySelector("#ambientParticles");if(!layer){layer=document.createElement("div");layer.id="ambientParticles";layer.className="ambient-particles";layer.setAttribute("aria-hidden","true");document.body.prepend(layer)}
 const count=atmosphere.particle==="off"?0:({low:7,medium:14,high:24}[atmosphere.intensity]);
 layer.innerHTML=Array.from({length:count},(_,i)=>`<i style="--x:${(i*37+7)%100}%;--y:${(i*53+13)%100}%;--s:${2+i%4}px;--d:${9+i%7}s;--delay:-${(i*3)%17}s"></i>`).join("");
}
function visibleGames() {
  return G.filter((g) => gameFilter === "Все" || gameFilter === g[2]);
}
const tabs = (items, key, active) =>
  `<div class="strip">${items.map(([id, label]) => `<button class="chip" data-${key}="${id}" aria-pressed="${active === id}">${label}</button>`).join("")}</div>`;
function home() {
  return `<button class="hero" data-case="0"><img src="media/winter.webp" fetchpriority="high" alt=""><span class="hero-copy"><span class="kicker">СЕЗОННАЯ ПОДБОРКА</span><strong>Зимние NFT</strong><span class="white-btn">Смотреть ${uiIcon("right")}</span></span></button>
<p class="footnote app-intro">Зимние мини-игры, коллекции подарков и собственная атмосфера.</p>
${section("Игры", '<span class="free">' + uiIcon("game") + " Бесплатно</span>")}
${tabs(
  ["Все", "Аркады", "Логика", "Коллекции"].map((x) => [x, x]),
  "game-filter",
  gameFilter,
)}
<div class="grid">${visibleGames().map(gameTile).join("")}</div><div class="pair collect-home-links"><button class="opt collection-home" data-go="cases">${uiIcon("grid")} 11 кейсов</button><button class="opt collection-home" data-go="inventory">${uiIcon("grid")} Коллекция · ${visibleModels().length}</button></div>`;
}
const empty = (msg, attrs, cta) =>
  `<div class="panel empty">${uiIcon("search")}<h3>${msg}</h3><button class="opt" ${attrs}>${cta}</button></div>`;
function searchBar(id, label, value, key) {
  return `<div class="search-wrap">${uiIcon("search")}<input autocomplete="off" class="search" id="${id}" placeholder="${label}" aria-label="${label}" value="${esc(value)}"><button data-${key}="search" class="icon-btn" aria-label="Очистить поиск" ${value ? "" : "hidden"}>${uiIcon("close")}</button></div>`;
}
const select = (id, label, choices, value) =>
  `<select id="${id}" aria-label="${label}">${choices.map(([v, t]) => `<option value="${v}" ${value === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;

function caseArt(i) {
  return [
    "icebox",
    "case-aurora",
    "case-polar",
    "case-amethyst",
    "saturn",
    "case-express",
    "case-heart",
    "case-sky",
    "case-aqua",
    "case-moon",
    "bow",
  ][i % 11];
}
function casePool() {
  return CASE_POOLS[selectedCase] ?? CASE_POOLS[0];
}
function caseIndex() {
  let pool = casePool();
  return ((casePreview % pool.length) + pool.length) % pool.length;
}
function caseCurrent() {
  return NFT[casePool()[caseIndex()]];
}
function casePosition() {
  return caseIndex() + 1 + " / " + casePool().length;
}
function shiftPreview(delta) {
  if (!delta) return;
  casePreview += delta;
  const reel = document.querySelector("#caseReel");
  if (reel) {
    reel.innerHTML = reelHtml();reel.dataset.opened="false";
    const x = reel.querySelector(".center");
    enterModel(x, delta);
  }
  const model = document.querySelector("#caseModelLabel");
  if (model) {
    const item = caseCurrent();
    model.textContent = item[0] + " · " + item[2];
  }
  const claim=document.querySelector("#caseClaim");if(claim){claim.hidden=true;claim.disabled=testState.models.includes(casePool()[caseIndex()]);claim.textContent=claim.disabled?"Карточка сохранена":"Сохранить карточку"}
  const opening=document.querySelector("#caseOpen");if(opening){opening.textContent="Открыть кейс";opening.disabled=false}
  const reveal=document.querySelector("#caseReveal");if(reveal)reveal.textContent="";
  const pos = document.querySelector("#casePosition");
  if (pos) pos.textContent = casePosition();
  const detail = document.querySelector("#currentModel");
  if (detail) detail.dataset.nft = String(casePool()[caseIndex()]);
  document
    .querySelectorAll("[data-case-position]")
    .forEach((el, i) => el.setAttribute("aria-pressed", String(i === caseIndex())));
}
function upgradeCard(side) {
  let idx = upgradeSelection[side],
    item = idx === null ? null : NFT[idx],
    name = side === "source" ? "Из коллекции" : "Цель";
  return (
    '<div class="upgrade-choice"><button class="upgrade-select" data-picker="' +
    side +
    '" aria-label="Выбор модели. ' +
    name +
    '">' +
    (item
      ? art(item[1]) + "<strong>" + item[0] + "</strong><small>" + item[2] + "</small>"
      : '<span class="plus-nft">' +
        uiIcon("plus") +
        "</span><strong>" +
        name +
        "</strong><small>Выбрать</small>") +
    "</button>" +
    (item
      ? '<button class="clear-nft" data-clear-nft="' +
        side +
        '" aria-label="Убрать выбранный NFT">' +
        uiIcon("close") +
        "</button>"
      : "") +
    "</div>"
  );
}
const picker = document.querySelector("#nftPicker");
function renderPicker() {
  let source =
      pickerMode === "source"
        ? visibleModels()
        : [...ACTIVE_MODELS].filter((i) => i !== upgradeSelection.source),
    matches = source.filter(
      (i) =>
        (pickerCollection === "Все" || NFT[i][3] === pickerCollection) &&
        (NFT[i][0] + " " + NFT[i][2]).toLowerCase().includes(pickerQuery.toLowerCase()),
    );
  document.querySelector("#pickerHeading").textContent =
    pickerMode === "source" ? "Мои карточки" : "Выберите модель цели";
  document.querySelector("#pickerFilters").innerHTML = ["Все", ...new Set(source.map((i) => NFT[i][3]))]
    .map(
      (x) =>
        '<button class="chip ' +
        (pickerCollection === x ? "active" : "") +
        '" data-picker-filter="' +
        x +
        '" aria-pressed="' +
        (pickerCollection === x) +
        '">' +
        x +
        "</button>",
    )
    .join("");
  document.querySelector("#pickerList").innerHTML =
    matches
      .map(
        (i) =>
          '<button class="nftcard picker-item" data-picker-item="' +
          i +
          '" aria-label="Выбрать ' +
          NFT[i][0] +
          " · " +
          NFT[i][2] +
          '"><div class="nft-art">' +
          art(NFT[i][1]) +
          '</div><div class="nft-info"><strong>' +
          NFT[i][0] +
          "</strong><small>" +
          NFT[i][2] +
          "</small></div></button>",
      )
      .join("") || '<p class="footnote">Ничего не найдено</p>';
}
function openPicker(side) {
  pickerMode = side;
  pickerQuery = "";
  pickerCollection = "Все";
  document.querySelector("#pickerSearch").value = "";
  renderPicker();
  showDialog(picker);
  picker.scrollTop = 0;
}
function caseCatalog() {
  const groups = ["Все", ...new Set(cases.map((c) => c[1]))];
  const shown = [0, 4, 9, 10, 1, 2, 3, 5, 6, 7, 8].filter(
    (i) =>
      (filter === "Все" || cases[i][1] === filter) &&
      cases[i].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    title("Кейсы", help("О кейсах")) +
    `<div class="toolbar">${searchBar("caseSearch", "Поиск кейса", query, "case-reset")}${select(
      "caseFilter",
      "Тема кейса",
      groups.map((x) => [x, x === "Все" ? "Все темы" : x]),
      filter,
    )}</div>
 <div class="casegrid">${shown.map((i) => `<button class="case" data-case="${i}"><span class="caseart style-${i}">${art(caseArt(i))}</span><strong>${cases[i][0]}</strong><small>${cases[i][1]} · ${CASE_POOLS[i].length} моделей</small></button>`).join("")}</div>
 ${shown.length ? "" : empty("Подборок не найдено", 'data-case-reset="all"', "Сбросить фильтры")}`
  );
}
function reelHtml() {
  const pool = casePool(),
    i = caseIndex();
  return [-1, 0, 1]
    .map((delta) =>
      art(
        NFT[pool[(i + delta + pool.length) % pool.length]][1],
        "reel-item" + (!delta ? " center" : ""),
      ),
    )
    .join("")+art(caseArt(selectedCase),"case-cover");
}
function openCasePreview(){
 const reel=$("#caseReel");if(!reel||reel.dataset.opened==="true")return;reel.dataset.opened="true";
 $("#caseOpen").textContent="Кейс открыт";$("#caseOpen").disabled=true;
 $("#caseReveal").textContent=caseCurrent()[0]+" · "+caseCurrent()[2];
 const claim=$("#caseClaim");claim.hidden=false;
}
function caseDetail() {
  let c = cases[selectedCase],
    pool = casePool(),
    item = caseCurrent();
  return (
    title(c[0], help("О кейсах")) +
    `<div class="showroom"><div class="reel-wrap"><p class="footnote case-description">${CASE_DESCRIPTIONS[selectedCase]} Выберите модель из состава и откройте кейс бесплатно.</p>
 <div class="reel-frame">
 <button class="icon-btn" data-reel="-1" aria-label="Предыдущая модель">${uiIcon("left")}</button>
 <div class="case-reel" id="caseReel" data-opened="false">${reelHtml()}</div>
 <button class="icon-btn" data-reel="1" aria-label="Следующая модель">${uiIcon("right")}</button></div>
 <button id="currentModel" data-nft="${pool[caseIndex()]}"><span id="caseModelLabel" aria-live="polite">${item[0]} · ${item[2]}</span>${uiIcon("right")}</button>
 <small id="casePosition">${casePosition()}</small><button class="primary" id="caseOpen" data-case-open>Открыть кейс</button><small id="caseReveal" aria-live="polite"></small><button class="opt" hidden data-case-claim id="caseClaim" ${testState.models.includes(pool[caseIndex()])?"disabled":""}>${testState.models.includes(pool[caseIndex()])?"Карточка сохранена":"Сохранить карточку"}</button></div>
 <section>${section("Состав кейса")}<div class="list pool">${pool.map((n, j) => `<button data-case-position="${j}" aria-pressed="${j === caseIndex()}">${art(NFT[n][1])}<strong>${NFT[n][0]}</strong><small>${NFT[n][2]}</small>${uiIcon("eye")}</button>`).join("")}</div><p class="footnote">Открытие бесплатное: выбранная карточка появится на экране. Карточка не является NFT в вашем кошельке.</p></section></div>`
  );
}
function bindReel() {
  const reel = $("#caseReel");
  let start;
  reel.onpointerdown = (e) => {
    start = e.clientX;
    reel.setPointerCapture(e.pointerId);
  };
  reel.onpointermove = (e) => {
    if (!reel.hasPointerCapture(e.pointerId) || reduceMotion.matches) return;
    reel.style.transform = "translateX(" + clamp((e.clientX - start) * 0.28, -25, 25) + "px)";
  };
  reel.onlostpointercapture = () => {
    reel.style.transform = "";
  };
  reel.onpointerup = (e) => {
    const d = e.clientX - start;
    if (Math.abs(d) > 24) shiftPreview(d > 0 ? -1 : 1);
  };
}

function nftCard(i) {
  const n = NFT[i];
  return `<article class="nft-card-shell"><button class="nftcard" data-nft="${i}" aria-label="${esc(n[0] + " · " + n[2])}"><div class="nft-art">${art(n[1])}</div><div class="nft-info"><strong>${n[0]}</strong><small>${n[2]}</small></div></button><button class="nft-heart icon-btn" data-favorite="${i}" aria-label="${favorites.has(i) ? "Убрать из избранного" : "В избранное"} · ${n[2]}" aria-pressed="${favorites.has(i)}">${uiIcon(favorites.has(i) ? "heartFilled" : "heart")}</button></article>`;
}

function market(inventory = false) {
  const tab = inventory ? "Мои карточки" : marketTab,
    state = activeCatalog(),
    all = NFT.map((n, i) => ({ n, i })).filter(x=>ACTIVE_MODELS.has(x.i));
  const source =
    inventory || tab === "Мои карточки"
      ? all.filter((x) => testState.models.includes(x.i))
      : tab === "Избранное"
        ? all.filter((x) => favorites.has(x.i))
        : all;
  const collections = ["Все", ...new Set(source.map(({ n }) => n[3]))];
  if (!collections.includes(state.filter)) state.filter = "Все";
  const filtered = source.filter(
    ({ n }) =>
      (state.filter === "Все" || n[3] === state.filter) &&
      (n[0] + " " + n[2]).toLocaleLowerCase().includes(state.search.trim().toLocaleLowerCase()),
  );
  if (state.sort === "az")
    filtered.sort((a, b) => (a.n[0] + " " + a.n[2]).localeCompare(b.n[0] + " " + b.n[2]));
  if (state.sort === "favorites")
    filtered.sort((a, b) => Number(favorites.has(b.i)) - Number(favorites.has(a.i)) || a.i - b.i);

  return (
    title(inventory ? "Мои карточки" : "Каталог NFT", help("О моделях")) +
    (inventory ? section("Сохранённые модели") : "") +
    (!inventory
      ? tabs(
          [
            ["Витрина", "Все"],
            ["Избранное", "Избранное"],
            ["Мои карточки", "Мои"],
          ],
          "market-tab",
          tab,
        )
      : "") +
    `<div class="catalog-toolbar">${searchBar("marketSearch", "Найти подарок или модель", state.search, "market-reset")}<div class="pair">
 ${select(
   "marketFilter",
   "Коллекция",
   collections.map((x) => [x, x === "Все" ? "Все коллекции" : x]),
   state.filter,
 )}
 ${select(
   "marketSort",
   "Сортировка",
   [
     ["collection", "По коллекции"],
     ["az", "По алфавиту"],
     ["favorites", "Избранные выше"],
   ],
   state.sort,
 )}
 </div></div>${tab === "Мои карточки" ? '<p class="footnote">Здесь хранятся карточки на этом устройстве, а не принадлежащие вам NFT.</p>' : ""}
 <div class="nftgrid">${filtered.map(({ i }) => nftCard(i)).join("")}</div>
 ${filtered.length ? "" : source.length ? empty("Ничего не найдено", 'data-market-reset="all"', "Сбросить фильтры") : empty(inventory?"В коллекции пока нет моделей":"Карточек пока нет", inventory?'data-go="cases"':'data-market-tab="Витрина"', inventory?"К кейсам":"К моделям")}
 <p class="footnote">Графика авторов Telegram Gifts · <a target="_blank" rel="noopener noreferrer" href="https://github.com/ssamy2/TelegramGiftsAssests">ssamy2 / TelegramGiftsAssests</a></p>`
  );
}
function nftDetail() {
  const n = NFT[selectedNft],
    liked = favorites.has(selectedNft);
  return (
    title(n[0]) +
    `<div class="showroom"><div class="exhibit">${art(n[1])}</div><section class="detail">
 <small>Telegram Gift</small><h2>${n[2]}</h2>
 <button class="primary" data-favorite="${selectedNft}" aria-pressed="${liked}">${uiIcon(liked ? "heartFilled" : "heart")}${liked ? "В избранном" : "В избранное"}</button>
 <p class="footnote">Публичная модель. Права на изображение принадлежат авторам подарка. Торговля отключена.</p>
 <a class="source" href="https://github.com/ssamy2/TelegramGiftsAssests/blob/main/models/${credits[selectedNft]}" target="_blank" rel="noopener noreferrer">ssamy2 / TelegramGiftsAssests ${uiIcon("external")}</a></section></div>`
  );
}

const rules = {
  "О кейсах":
    "В каждом кейсе пять моделей Telegram Gifts. Листайте их свайпом или стрелками, откройте понравившуюся модель и сохраните её карточку. Реальные NFT не передаются.",
  "О моделях":
    "В каталоге представлены публичные модели Telegram Gifts. Сохраняйте любимые карточки и сравнивайте модели. Избранное хранится на этом устройстве. Торговля и передача NFT отключены.",
  "Гостевой доступ":
    "Без настройки сервера доступен гостевой режим. Telegram Login проверяет личность на сервере; оплата и подключение кошелька отключены.",
  "Правила использования": "Chill UP — бесплатные игры и просмотр карточек. Денежных операций, ставок и передачи NFT нет. Никнейм, настройки и тестовые данные хранятся в этом браузере. Вход через Telegram требует подключения сервера. Подтверждение 18+ является самостоятельным заявлением, а не проверкой возраста.",
  "О Chill UP":
    "Chill UP — зимние мини-игры, коллекции Telegram Gifts и персональное оформление. Выбирайте обои, частицы и тему в профиле. Выбирайте любимые мини-игры и собирайте карточки.",
};
function help(t) {
  return `<button class="icon-btn" data-info="${t}" aria-label="${t}">${uiIcon("info")}</button>`;
}
function themePicker() {
  return `<div class="pair theme-choices">${[
    ["aurora", "Aurora Glass"],
    ["frost", "Frost"],
  ]
    .map(
      ([key, name]) =>
        `<button data-theme-choice="${key}" aria-pressed="${key === theme}"><span></span>${name}${uiIcon("check")}</button>`,
    )
    .join("")}</div>`;
}
function atmospherePicker(){
 const labels={wallpaper:"Обои",particle:"Частицы",intensity:"Интенсивность"};
 return `<div class="atmosphere-panel panel"><h3>Атмосфера</h3>${Object.entries(ATMOSPHERE_OPTIONS).map(([k,opts])=>`<div><h4>${labels[k]}</h4><div class="atmosphere-options">${opts.map(([key,name])=>`<button class="atmosphere-option ${k==="wallpaper"?"wall-thumb":""}" data-atmosphere="${k}" data-choice="${key}" aria-pressed="${atmosphere[k]===key}">${k==="wallpaper"?'<span class="wall-preview wall-'+key+'"></span>':""}${name}</button>`).join("")}</div></div>`).join("")}</div>`;
}
function account() {
  return (
    title("Профиль", help("О Chill UP")) +
    `<div class="account-grid"><section>
 <div class="account-banner">${art("fox")}<div><h2>${esc(authUser?.name || localProfile?.name || "Гость")}</h2><small>${authUser?"Telegram · личность подтверждена":"Локальный профиль"}</small></div><button class="icon-btn" data-info="Гостевой доступ" aria-label="Гостевой доступ">${uiIcon("info")}</button></div>
 ${authUser?shortcut("telegram","Гостевой режим","Выйти",'data-auth-logout'):shortcut("telegram","Вход через Telegram",authConfig.oauth||authConfig.mini?"Вход или регистрация":"Сервер не подключён",'data-go="auth"')}
 ${section("Оформление")}${themePicker()}${atmospherePicker()}</section><section>
 ${section("Коллекция")}<div class="list">${shortcut("heart", "Избранное", String([...favorites].filter(i=>ACTIVE_MODELS.has(i)).length), "data-open-favorites")}${shortcut("grid", "Мои карточки", visibleModels().length+" моделей", 'data-go="inventory"')}</div>
 ${section("Локальные настройки")}<div class="list">${shortcut("grid","Локальные данные","На этом устройстве",'data-go="admin"')}</div>${section("Информация")}<div class="list">${shortcut("info","О приложении","Возможности и правила",'data-info="О Chill UP"')}</div>${section("Аккаунт")}<div class="list">${shortcut("wallet", "Кошелёк", "", 'data-go="wallet"')}${shortcut("history", "История операций", "", 'data-go="history"')}</div></section></div>`
  );
}
function currencyPicker() {
  return `<div class="pair currency-picker">${Object.keys(DISPLAY_CURRENCIES)
    .map(
      (key) =>
        `<button data-currency="${key}" aria-pressed="${key === displayCurrency}">${balanceToken(key)}${uiIcon("check")}</button>`,
    )
    .join("")}</div>`;
}
function onboarding(){
 const isRegister=authMode==="register";
 const canLogin=!!(authConfig.oauth||(authConfig.mini&&window.Telegram?.WebApp?.initData));
 return `<div class="onboarding-wrap"><section class="panel onboarding-panel">${art("fox","onboarding-art")}<h1>Chill UP</h1><p>Создайте профиль или войдите в свой аккаунт.</p>
 <div class="pair auth-tabs" role="group" aria-label="Вход или регистрация"><button class="opt" data-auth-mode="register" aria-pressed="${isRegister}">Регистрация</button><button class="opt" data-auth-mode="login" aria-pressed="${!isRegister}">Вход</button></div>
 ${isRegister?`<form id="localRegistration"><label class="auth-field">Никнейм<input id="registerName" name="nickname" autocomplete="nickname" placeholder="Например, SnowFox" required minlength="2" maxlength="24"></label><label class="auth-check"><input id="acceptTerms" type="checkbox" required>Принимаю правила использования</label><button class="auth-link" type="button" data-info="Правила использования">Читать правила</button><label class="auth-check"><input id="acceptAge" type="checkbox" required>Подтверждаю, что мне исполнилось 18 лет</label><button type="submit" class="primary">Создать профиль</button><p class="footnote">Профиль сохранится только на этом устройстве. Проверка личности и возраста не проводится.</p></form>`:`<div class="auth-login"><p>${canLogin?"Войдите в аккаунт через Telegram.":"Сервер входа через Telegram пока не подключён."}</p>${canLogin?'<label class="auth-check"><input id="loginTerms" type="checkbox">Принимаю правила использования</label><button class="auth-link" data-info="Правила использования">Читать правила</button><label class="auth-check"><input id="loginAge" type="checkbox">Подтверждаю, что мне исполнилось 18 лет</label>':""}<button class="primary" data-auth-login ${canLogin?"":"disabled"}>${uiIcon("telegram")} Войти через Telegram</button>${localProfile?'<button class="opt" data-go="home">Продолжить на этом устройстве</button>':""}<button class="auth-link" data-auth-mode="register">Нет профиля? Зарегистрироваться</button></div>`}
 </section></div>`;
}
// Local, clearly marked example only. Never creates a payout or a payment claim.
let receiptExample=null;
function receiptExampleView(){
 const r=receiptExample;
 return `<section class="panel receipt-example-panel"><h3>Образец заявки</h3><p class="footnote">Макет карточки для проверки оформления. Запрос не отправляется, выплата не создаётся.</p>
 <label for="receiptExampleAmount">Игровые звёзды (пример)</label><div class="pair"><input id="receiptExampleAmount" type="number" inputmode="numeric" min="1" max="10000" value="${r?.amount??100}"><button class="opt" data-receipt-example>Предпросмотр</button></div>
 ${r?`<div class="receipt-example" role="status"><b class="receipt-watermark">ОБРАЗЕЦ · НЕ ПЛАТЁЖ</b><strong>${r.amount} игровых звёзд</strong><dl><dt>Никнейм</dt><dd>${esc(r.name)}</dd><dt>Telegram ID</dt><dd>Не подтверждён</dd><dt>ID образца</dt><dd>${r.id}</dd><dt>Статус</dt><dd>Не отправлена</dd></dl><button class="opt" data-receipt-download>Скачать образец PNG</button></div>`:""}
 <small>Настоящее подтверждение возможно только после проверки операции сервером.</small></section>`;
}
function createReceiptExample(){
 const amount=Number($("#receiptExampleAmount")?.value);
 if(!Number.isSafeInteger(amount)||amount<1||amount>10000){toast("Введите число от 1 до 10 000");return}
 const entropy=crypto.getRandomValues(new Uint32Array(2));
 receiptExample={amount,name:localProfile?.name||"Гость",id:"EXAMPLE-"+Array.from(entropy).map(x=>x.toString(16).padStart(8,"0")).join("").slice(0,12).toUpperCase()};
 render(false);
}
function downloadReceiptExample(){
 if(!receiptExample)return;
 const r=receiptExample,canvas=document.createElement("canvas");canvas.width=900;canvas.height=760;
 const ctx=canvas.getContext("2d");if(!ctx)return;
 const g=ctx.createLinearGradient(0,0,900,760);g.addColorStop(0,"#0e2037");g.addColorStop(1,"#243b5a");
 ctx.fillStyle=g;ctx.fillRect(0,0,900,760);
 ctx.fillStyle="#f1f8ff";ctx.font="bold 42px sans-serif";ctx.fillText("Chill UP",50,72);
 ctx.fillStyle="#ffd1a3";ctx.font="bold 32px sans-serif";ctx.fillText("ОБРАЗЕЦ · НЕ ПЛАТЁЖ",50,138);
 ctx.fillStyle="#b9eff7";ctx.font="bold 46px sans-serif";ctx.fillText(r.amount+" игровых звёзд",50,230);
 ctx.fillStyle="#edf6ff";ctx.font="28px sans-serif";
 const rows=["Никнейм: "+r.name,"Telegram ID: не подтверждён","ID образца: "+r.id,"Статус: не отправлена"];
 rows.forEach((v,i)=>ctx.fillText(v,50,300+i*65,800));
 ctx.fillStyle="#ffd1a3";ctx.font="bold 27px sans-serif";ctx.fillText("НЕ ПОДТВЕРЖДАЕТ ВЫПЛАТУ",50,610);
 ctx.fillStyle="#e1eaf6";ctx.font="22px sans-serif";ctx.fillText("Локальная демонстрация. Запрос не отправлен.",50,658,800);
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="chill-up-example-"+r.id+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)},"image/png");
}
function misc(p) {
  if (p === "wallet")
    return (
      title("Кошелёк", help("О Chill UP")) +
      `<div class="narrow"><section class="wallet-card ${displayCurrency}"><small>Telegram / GRAM</small><strong>0</strong><b>${DISPLAY_CURRENCIES[displayCurrency].name}</b>${art("icon-" + DISPLAY_CURRENCIES[displayCurrency].icon)}</section>
 ${currencyPicker()}<section class="panel game-wallet"><h3>Игровой баланс</h3><div>${uiIcon("star")} <strong>${testState.stars}</strong> игровых звёзд</div><small>Внутренние звёзды не являются Telegram Stars, не имеют денежной стоимости и не переводятся.</small></section>${receiptExampleView()}${shortcut("history", "История операций", "", 'data-go="history"')}<p class="footnote">Пополнение, вывод и переводы отключены.</p></div>`
    );
  if (p === "history")
    return (
      title("История операций") +
      `<div class="narrow"><div class="panel empty">${art("icon-history")}<h2>Операций нет</h2><p>Игры и просмотр коллекций не меняют баланс.</p></div></div>`
    );
  if (p === "auth")
    return localProfile||authUser ? (
      title("Вход через Telegram") +
      `<div class="narrow"><div class="panel empty">${art("fox")}<h2>${authUser?"Ваш аккаунт Telegram":"Вход или регистрация"}</h2><p>${authUser?esc(authUser.name):authConfig.oauth||authConfig.mini?"Войдите через Telegram: мы проверим вашу личность на сервере. Телефон не запрашиваем.":rules["Гостевой доступ"]}</p>${authError?'<p role="alert" class="footnote">'+esc(authError)+'</p>':""}${authUser?'<button class="primary" data-auth-logout>Выйти</button>':'<button class="primary" data-auth-login '+((authConfig.oauth||(authConfig.mini&&window.Telegram?.WebApp?.initData))?"":"disabled")+'>'+uiIcon("telegram")+'Войти через Telegram</button><button class="opt" data-back>Вернуться в профиль</button>'}</div></div>`
    ) : onboarding();
  if (p === "tasks")
    return (
      title("Гид") +
      `<div class="list">${shortcut("game", "Игры", "", 'data-go="home"')}${shortcut("cases", "Кейсы", "", 'data-go="cases"')}${shortcut("grid", "Модели Telegram", "", 'data-go="market"')}</div>`
    );
  return (
    title("Зимняя витрина") + '<div class="nftgrid">' + [1, 2, 3, 4].map(nftCard).join("") + "</div>"
  );
}

// Public demo sandbox: no privileged server access.
// It operates on synthetic values in the current browser, never user accounts.
function adminView(){
 const dataRows=testState.log.map(x=>`<li><span>${esc(x.message)}</span><small>${new Date(x.time).toLocaleString("ru-RU")}</small></li>`).join("")||"<li>Нет записей</li>";
 const models=[...ACTIVE_MODELS].map(i=>[NFT[i],i]).map(([n,i])=>`<option value="${i}">${esc(n[0]+" · "+n[2])}</option>`).join("");
 return title("Локальная панель")+
 `<section class="admin-profile panel"><div><h2>Локальный профиль</h2><p>Локальная панель тестирования, без доступа к серверу. Данные хранятся отдельно в браузере каждого посетителя. Ни одной реальной валюты, ставки, оплаты или передачи NFT.</p></div><div class="admin-stats"><div><small>Игровые звёзды</small><strong>${testState.stars}</strong></div><div><small>Локальные GRAM</small><strong>${testState.gram}</strong></div></div></section>
 <div class="admin-grid"><section class="panel admin-card"><h2>Изменить игровой баланс</h2><label>Валюта<select id="adminCurrency"><option value="stars">Игровые звёзды</option><option value="gram">Локальные GRAM</option></select></label><label>Количество<input id="adminAmount" type="number" inputmode="numeric" min="1" max="10000" value="100"></label><div class="pair"><button class="primary" data-admin-action="plus">Начислить</button><button class="opt" data-admin-action="minus">Списать</button></div><p class="footnote">Внутренние единицы без денежной стоимости.</p></section>
 <section class="panel admin-card"><h2>Мои карточки</h2><label>Модель<select id="adminModel">${models}</select></label><div class="pair"><button class="primary" data-admin-action="gift">Добавить</button><button class="opt" data-admin-action="remove-gift">Убрать</button></div><div class="admin-models">${visibleModels().map(i=>art(NFT[i][1])).join("")||'<p class="footnote">Пока пусто</p>'}</div><button class="opt" data-go="inventory">Вся коллекция · ${visibleModels().length}</button></section>
 <section class="panel admin-card"><h2>Тест запуска ракеты</h2><p class="footnote">Сам выбери сценарий полёта. Это проверка анимации, не случайная ставка.</p><div class="admin-rocket"><div class="admin-rocket-track">${art("rocket-sprite")}</div><strong id="flightResult">0%</strong></div><label>Дистанция<select id="flightDistance"><option value="0.5">0,5% — короткий полёт</option><option value="35">35% — средний</option><option value="100">100% — полный маршрут</option></select></label><button class="primary" data-admin-action="flight">Запуск</button><p class="footnote" id="flightNote">Готов к просмотру</p></section>
</div>
 <section class="panel admin-card"><div class="sectiontitle"><h2>Журнал тестов</h2><button class="opt" data-admin-action="export">Экспорт</button></div><ul class="admin-log">${dataRows}</ul><button class="opt admin-danger" data-admin-action="reset">Сбросить тестовые данные</button></section>`;
}
function handleAdminAction(action,button){
 if(page!=="admin")return;
 let ok=false;
 if(action==="plus"||action==="minus"){const type=$('#adminCurrency').value,amount=Number($('#adminAmount').value);ok=Number.isSafeInteger(amount)&&amount>0&&grantTestBalance(type,action==="plus"?amount:-amount)}
 else if(action==="gift")ok=grantModel(Number($('#adminModel').value),"ручной тест");
 else if(action==="remove-gift")ok=removeModel(Number($('#adminModel').value));
 else if(action==="reset"){if(!window.confirm("Сбросить только локальные тестовые балансы, карточки?"))return;resetSandbox();ok=true}
 else if(action==="export"){
   const url=URL.createObjectURL(new Blob([JSON.stringify({notice:"Локальный профиль без денежных операций",...testState},null,2)],{type:"application/json"}));
   const a=document.createElement("a");a.href=url;a.download="chill-up-test-log.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }else if(action==="flight"){
   let end=Number($('#flightDistance').value);if(![0.5,35,100].includes(end))return;
   const node=$('.admin-rocket-track'),label=$('#flightResult'),note=$('#flightNote');
   const duration=reduceMotion.matches?0:1800;button.disabled=true;const start=performance.now();
   function frame(now){if(!node.isConnected)return;const t=duration?Math.min(1,(now-start)/duration):1;const p=end*t;node.style.setProperty("--distance",Math.min(92,p)+"%");label.textContent=p.toFixed(1)+"%";if(t<1)requestAnimationFrame(frame);else{button.disabled=false;note.textContent="Тест завершён: "+end.toLocaleString("ru-RU")+"% · без выигрыша и списания"}}
   requestAnimationFrame(frame);return;
 }
 if(ok){render(false);toast("Тестовые данные обновлены")}else toast("Операция недоступна: проверь сумму или модель");
}

// Only the same-origin authentication server enables network requests.
const authEnabled=document.querySelector('meta[name="chill-auth"]')?.content==="enabled";
let authUser=null,authConfig={oauth:false,mini:false},authBusy=false,authError=new URLSearchParams(location.search).get("auth")==="failed"?"Вход не завершён. Попробуйте ещё раз.":"";
function authRender(){if(page==="auth"||page==="profile")render(false)}
async function loadAuth(){
 if(!authEnabled)return;
 try{const response=await fetch("/auth/session",{credentials:"same-origin",cache:"no-store"});
 if(!response.ok)throw Error();const result=await response.json();authUser=result.user||null;authConfig={oauth:!!result.oauth,mini:!!result.mini};}
 catch{authError="Сервер авторизации недоступен."}
 if(authUser&&document.body.classList.contains("onboarding"))go("profile");else authRender();
}
async function authLogin(){
 if(!authEnabled||authBusy)return;
 if(!localProfile&&!authUser&&(!$("#loginTerms")?.checked||!$("#loginAge")?.checked)){toast("Подтвердите правила и возраст");return}
 authBusy=true;authError="";
 try{
 const initData=window.Telegram?.WebApp?.initData;
 if(authConfig.mini&&initData){const r=await fetch("/auth/miniapp",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({initData})});if(!r.ok)throw Error();authUser=(await r.json()).user;go("profile");}
 else if(authConfig.oauth){location.assign("/auth/login");}
 }catch{authError="Не удалось войти. Откройте Mini App заново или проверьте соединение.";authRender()}finally{authBusy=false}
}
async function authLogout(){
 if(!authEnabled||authBusy)return;authBusy=true;
 try{const r=await fetch("/auth/logout",{method:"POST",credentials:"same-origin"});if(!r.ok)throw Error();authUser=null;go("profile")}
 catch{authError="Не удалось выйти. Попробуйте ещё раз.";authRender()}finally{authBusy=false}
}
// Route and dialog entries share browser history, including Telegram's BackButton.
let stopScene = null;
let nextAfterRegister="home";
function render(scroll = true) {
  stopScene?.();
  stopReel?.();
  stopReel = null;
  stopScene = null;
  updateHeaderBalance();
  const active =
    page === "caseDetail"
      ? "cases"
      : page === "nftDetail"
        ? "market"
        : page === "history"
          ? "wallet"
          : ["inventory", "auth", "tasks", "bonuses", "admin"].includes(page)
            ? "profile"
            : nav.some((x) => x[0] === page)
              ? page
              : "home";
  document.querySelectorAll(".nav button").forEach((b, index) => {
    if (b.dataset.go === active) $("#nav").style.setProperty("--i", String(index));
    if (b.dataset.go === active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  const html =
    page === "home"
      ? home()
      : page === "cases"
        ? caseCatalog()
        : page === "caseDetail"
          ? caseDetail()
          : page === "admin"
            ? adminView()
            : page === "profile"
            ? account()
            : page === "market"
              ? market(false)
              : page === "inventory"
                ? market(true)
                : page === "nftDetail"
                  ? nftDetail()
                  : ["wallet", "history", "auth", "tasks", "bonuses"].includes(page)
                    ? misc(page)
                    : game(page);
  app.innerHTML = '<section class="screen">' + html + "</section>";
  document.body.dataset.page = page;
  if (page === "caseDetail") bindReel();
  if (typeof mountGame === "function" && G.some((g) => g[0] === page) && page !== "cases")
    stopScene = mountGame(page);
  if (scroll) {
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }
  syncBack();
}
// An optional host bridge only. Guest mode never reads credentials or initData.
const tg = window.Telegram?.WebApp;
function syncBack() {
  const back = tg?.BackButton;
  if (back) {
    if (page === "home" && !$("dialog[open]")) back.hide();
    else back.show();
  }
}
function showDialog(d) {
  history.pushState({ ...history.state, modal: d.id }, "", location.href);
  d.showModal();
  syncBack();
}
function closeDialog() {
  const d = $("dialog[open]");
  if (!d) return;
  d.close();
  if (history.state?.modal) history.back();
  syncBack();
}
for (const d of [dialog, picker]) {
  d.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialog();
  });
  d.addEventListener("click", (e) => {
    if (e.target === d && e.clientX !== 0) {
      let r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeDialog();
    }
  });
}
function routeFor(p) {
  return p === "caseDetail" ? "case/" + selectedCase : p === "nftDetail" ? "nft/" + selectedNft : p;
}
function go(p, write = true) {
  if(!localProfile&&!authUser&&p!=="auth"){nextAfterRegister=p;p="auth";write=false;}
  if(p==="auth"&&!localProfile&&!authUser)document.body.classList.add("onboarding");
  else document.body.classList.remove("onboarding");
  $("#toast").hidden = true;
  clearTimeout(timer);
  if (write) {
    const h = "#" + routeFor(p);
    if (location.hash !== h) {
      history.replaceState({ ...history.state, y: scrollY, preview: casePreview }, "", location.href);
      history.pushState({ chill: true, previous: page }, "", h);
    }
  }
  page = p;
  render();
}
function back() {
  if(!localProfile&&!authUser&&!$("dialog[open]"))return;
  if ($("dialog[open]")) {
    closeDialog();
    return;
  }
  if (history.state?.chill && history.state.previous) {
    history.back();
    return;
  }
  const parent =
    {
      caseDetail: "cases",
      nftDetail: "market",
      inventory: "profile",
      admin: "profile",
      auth: "profile",
      history: "wallet",
      tasks: "profile",
    }[page] || "home";
  history.replaceState({ chill: true }, "", "#" + parent);
  go(parent, false);
}
function applyRoute() {
  let h = location.hash.slice(1),
    m = h.match(/^case\/(\d+)$/),
    n = h.match(/^nft\/(\d+)$/);
  if (m && Number(m[1]) < cases.length) {
    selectedCase = Number(m[1]);
    casePreview = history.state?.preview || 0;
    go("caseDetail", false);
  } else if (n && ACTIVE_MODELS.has(Number(n[1]))) {
    selectedNft = Number(n[1]);
    go("nftDetail", false);
  } else {
    const valid = [
      "home",
      "cases",
      "tasks",
      "bonuses",
      "profile",
      "wallet",
      "history",
      "auth",
      "market",
      "inventory",
      "admin",
      ...G.map((x) => x[0]),
    ];
    go(valid.includes(h) ? h : "home", false);
  }
  if (history.state?.y) window.scrollTo(0, history.state.y);
}
document.addEventListener("keydown", (e) => {
  if (page === "caseDetail" && !$("dialog[open]") && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    shiftPreview(e.key === "ArrowRight" ? 1 : -1);
  }
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, #logo");
  if (b?.id === "logo") e.preventDefault();
  if (!b || b.disabled) return;
  const d = b.dataset;
  if(d.caseOpen!==undefined){openCasePreview();return}
  if(d.caseClaim!==undefined){if($("#caseReel")?.dataset.opened!=="true")return;const i=casePool()[caseIndex()];if(grantModel(i,"кейс "+cases[selectedCase][0])){toast("Карточка сохранена");b.disabled=true;b.textContent="Карточка сохранена"}return}
  if(d.adminAction){handleAdminAction(d.adminAction,b);return}
  if(d.receiptExample!==undefined&&page==="wallet"){createReceiptExample();return}
  if(d.receiptDownload!==undefined&&page==="wallet"){downloadReceiptExample();return}
  if(d.selectStars!==undefined){const n=Number($("#starsAmount").value);if(!Number.isSafeInteger(n)||n<1||n>10000){toast("Введите сумму от 1 до 10 000");return}starsPreviewAmount=n;$("#starsSelection").textContent="Выбрано: "+n+" Stars";return}
  if(d.atmosphere){const k=d.atmosphere,v=d.choice;if(ATMOSPHERE_OPTIONS[k]?.some(x=>x[0]===v)){atmosphere[k]=v;try{localStorage.setItem("chill-atmosphere",JSON.stringify(atmosphere))}catch{}paintAtmosphere();document.querySelectorAll("[data-atmosphere]").forEach(el=>el.setAttribute("aria-pressed",String(atmosphere[el.dataset.atmosphere]===el.dataset.choice)));}return}
  if(d.authMode){authMode=d.authMode==="login"?"login":"register";render(false);return}
  if(d.authLogin!==undefined){authLogin();return}
  if(d.authLogout!==undefined){authLogout();return}
  if (d.back !== undefined) {
    back();
    return;
  }
  if (d.go) {
    go(d.go);
    return;
  }
  if (d.currency && Object.hasOwn(DISPLAY_CURRENCIES, d.currency)) {
    displayCurrency = d.currency;
    render(false);
    $('[data-currency="' + displayCurrency + '"]').focus({ preventScroll: true });
    return;
  }
  if (d.themeChoice || d.switchTheme !== undefined) {
    theme = d.themeChoice || (theme === "aurora" ? "frost" : "aurora");
    try {
      localStorage.setItem("chill-theme", theme);
    } catch {}
    paintTheme();
    return;
  }
  if (d.nft !== undefined && ACTIVE_MODELS.has(Number(d.nft))) {
    selectedNft = Number(d.nft);
    go("nftDetail");
    return;
  }
  if (d.close !== undefined) {
    closeDialog();
    return;
  }
  if (d.info) {
    info(d.info, rules[d.info]);
    return;
  }

  if (b.dataset.favorite !== undefined) {
    const i = Number(b.dataset.favorite);
    if (favorites.has(i)) favorites.delete(i);
    else favorites.add(i);
    try {
      localStorage.setItem("chill-favorites", JSON.stringify([...favorites]));
    } catch {}
    render(false);
    document.querySelector('[data-favorite="' + i + '"]')?.focus({ preventScroll: true });
    toast(favorites.has(i) ? "Модель добавлена в избранное" : "Модель убрана из избранного");
    return;
  }
  if (b.hasAttribute("data-open-favorites")) {
    marketTab = "Избранное";
    delete catalogState[marketTab];
    go("market");
    return;
  }
  if (b.dataset.marketTab) {
    marketTab = b.dataset.marketTab;
    render(false);
    document.querySelector('[data-market-tab="' + marketTab + '"]')?.focus();
    return;
  }
  if (b.dataset.marketReset) {
    const state = activeCatalog();
    state.search = "";
    if (b.dataset.marketReset === "all") {
      state.filter = "Все";
      state.sort = "collection";
    }
    render(false);
    document.querySelector("#marketSearch")?.focus();
    return;
  }
  if (b.dataset.picker) {
    openPicker(b.dataset.picker);
    return;
  }
  if (b.dataset.pickerClose !== undefined) {
    closeDialog();
    return;
  }
  if (b.dataset.pickerFilter) {
    pickerCollection = b.dataset.pickerFilter;
    renderPicker();
    return;
  }
  if (b.dataset.pickerItem !== undefined) {
    upgradeSelection[pickerMode] = Number(b.dataset.pickerItem);
    if (pickerMode === "source" && upgradeSelection.source === upgradeSelection.target)
      upgradeSelection.target = null;
    closeDialog();
    render(false);
    document.querySelector("[data-picker=" + pickerMode + "]")?.focus();
    return;
  }
  if (b.dataset.clearNft) {
    upgradeSelection[b.dataset.clearNft] = null;
    render(false);
    return;
  }
  if (b.dataset.clearUpgrade !== undefined) {
    upgradeSelection.source = null;
    upgradeSelection.target = null;
    render(false);
    return;
  }
  if (b.dataset.casePosition !== undefined) {
    shiftPreview(Number(b.dataset.casePosition) - caseIndex());
    return;
  }
  if (b.dataset.reel) {
    shiftPreview(Number(b.dataset.reel));
    return;
  }
  if (b.dataset.gameFilter) {
    gameFilter = b.dataset.gameFilter;
    render(false);
    return;
  }
  if (b.dataset.caseReset) {
    query = "";
    if (b.dataset.caseReset === "all") filter = "Все";
    render(false);
    document.querySelector("#caseSearch")?.focus();
    return;
  }
  if (b.dataset.case !== undefined) {
    selectedCase = Number(b.dataset.case);
    casePreview = 0;
    go("caseDetail");
    return;
  }
});
// Keep the input and on-screen keyboard mounted when filtering.
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "pickerSearch") {
    pickerQuery = el.value;
    renderPicker();
    return;
  }
  if (el.id !== "marketSearch" && el.id !== "caseSearch") return;
  if (el.id === "marketSearch") activeCatalog().search = el.value;
  else query = el.value;
  const toolbar = el.closest(".toolbar,.catalog-toolbar");
  el.nextElementSibling.hidden = !el.value;
  for (let child of [...toolbar.parentElement.children])
    if (child !== toolbar && toolbar.compareDocumentPosition(child) & 4) child.remove();
  const template = document.createElement("template");
  template.innerHTML = page === "cases" ? caseCatalog() : market(page === "inventory");
  let sibling = template.content.querySelector(".toolbar,.catalog-toolbar").nextElementSibling;
  while (sibling) {
    const next = sibling.nextElementSibling;
    toolbar.parentNode.append(sibling);
    sibling = next;
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "marketSort") activeCatalog().sort = el.value;
  else if (el.id === "marketFilter") activeCatalog().filter = el.value;
  else if (el.id === "caseFilter") filter = el.value;
  else return;
  render(false);
  $("#" + el.id).focus({ preventScroll: true });
});
$(".skip-link").addEventListener("click", (e) => {
  e.preventDefault();
  app.focus({ preventScroll: true });
  app.scrollIntoView({ block: "start" });
});
history.scrollRestoration = "manual";
window.addEventListener("popstate", () => {
  if ($("dialog[open]")) {
    $("dialog[open]").close();
    syncBack();
    return;
  }
  if (history.state?.modal) {
    const d = document.getElementById(history.state.modal);
    if (d?.tagName === "DIALOG") d.showModal();
    syncBack();
    return;
  }
  if (location.hash === "#" + routeFor(page)) return;
  applyRoute();
});
tg?.BackButton?.onClick(back);

function game(k) {
  const g = G.find((x) => x[0] === k),
    arcade = !!SCENE_CONFIG[k];
  return `<div class="gamegrid">${title(g[1])}${starsPreview()}${arcade ? freeScene(k) : puzzleView(k)}</div>`;
}
function mountGame(k) {
  return SCENE_CONFIG[k] ? mountScene(k) : mountPuzzle(k);
}

document.addEventListener("submit",e=>{
  if(e.target.id!=="localRegistration")return;
  e.preventDefault();
  const profile=makeLocalProfile($("#registerName").value,$("#acceptTerms").checked,$("#acceptAge").checked);
  if(!profile){toast("Введите никнейм и подтвердите оба пункта");return}
  try{localStorage.setItem(LOCAL_PROFILE_KEY,JSON.stringify(profile));}catch{toast("Не удалось сохранить профиль в браузере");return}
  localProfile=profile;initializeProfileStars();
  go(nextAfterRegister==="auth"?"home":nextAfterRegister);
});
initializeProfileStars();
paintTheme();
paintAtmosphere();
applyRoute();
tg?.ready?.();
loadAuth();
