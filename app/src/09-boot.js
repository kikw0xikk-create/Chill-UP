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
