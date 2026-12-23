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
