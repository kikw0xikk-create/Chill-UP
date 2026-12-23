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
