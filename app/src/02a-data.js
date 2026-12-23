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
