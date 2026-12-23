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
];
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
// Non-transferable local achievements, not actual gifts or money.
const ACHIEVEMENTS = Object.freeze({
  cow: {name:"Снежная трасса", model:0, goal:"Победите в Коровке"},
  flight: {name:"Северный пилот", model:3, goal:"Победите в Рейсе"},
  rocket: {name:"Звёздный капитан", model:4, goal:"Победите в Ракетке"},
  storm: {name:"Укротитель шторма", model:6, goal:"Завершите Шторм"},
  manor: {name:"Хранитель особняка", model:7, goal:"Завершите Особняк"},
  merge: {name:"Мастер Aurora", model:10, goal:"Соберите Aurora в Gift Merge"},
  arena: {name:"Точный удар", model:11, goal:"Завершите Арену"}
});
const earnedAchievements = new Set();
try {
  const saved = JSON.parse(localStorage.getItem("chill-achievements") || "[]");
  if (Array.isArray(saved)) saved.filter(k => Object.hasOwn(ACHIEVEMENTS, k)).forEach(k => earnedAchievements.add(k));
} catch {}
function awardAchievement(k, won) {
  if (!won || !Object.hasOwn(ACHIEVEMENTS,k)) return null;
  const fresh=!earnedAchievements.has(k);
  if(fresh){
    earnedAchievements.add(k);
    try { localStorage.setItem("chill-achievements", JSON.stringify([...earnedAchievements])); } catch {}
  }
  return {fresh, ...ACHIEVEMENTS[k]};
}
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
  [1, 2, 3, 4, 0],
  [4, 6, 7, 10, 11],
  [1, 2, 9, 10, 3],
  [11, 7, 8, 6, 5],
  [0, 4, 6, 11, 8],
  [7, 8, 1, 3, 0],
  [5, 6, 10, 9, 2],
  [4, 11, 0, 8, 6],
  [7, 8, 11, 5, 3],
  [3, 4, 11, 7, 8],
  [0, 2, 5, 6, 9],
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
