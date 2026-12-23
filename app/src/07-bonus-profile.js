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
function misc(p) {
  if (p === "wallet")
    return (
      title("Кошелёк", help("О Chill UP")) +
      `<div class="narrow"><section class="wallet-card ${displayCurrency}"><small>Telegram / GRAM</small><strong>0</strong><b>${DISPLAY_CURRENCIES[displayCurrency].name}</b>${art("icon-" + DISPLAY_CURRENCIES[displayCurrency].icon)}</section>
 ${currencyPicker()}<section class="panel game-wallet"><h3>Игровой баланс</h3><div>${uiIcon("star")} <strong>${testState.stars}</strong> игровых звёзд</div><small>Внутренние звёзды не являются Telegram Stars, не имеют денежной стоимости и не переводятся.</small></section>${shortcut("history", "История операций", "", 'data-go="history"')}<p class="footnote">Пополнение, вывод и переводы отключены.</p></div>`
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
