const rules = {
  "О кейсах":
    "В каждом кейсе пять моделей Telegram. Листайте их свайпом, стрелками или выберите модель из списка. Нажмите на название под изображением, чтобы открыть карточку. В закрытом тесте выбранную модель можно добавить в демо-коллекцию; это не передача NFT.",
  "О моделях":
    "Здесь собраны публичные изображения Telegram Gifts. Во вкладке «Демо» лежат три примера для Апгрейда. Избранное хранится на этом устройстве. Торговля и передача подарков отключены.",
  "Гостевой доступ":
    "Без настройки сервера доступен гостевой режим. Telegram Login проверяет личность на сервере; оплата и подключение кошелька отключены.",
  "О Chill UP":
    "Версия 28. Бесплатные игры и просмотр коллекций. Здесь нет ставок, списаний, пополнения и вывода средств. Результаты игр не меняют баланс.",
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
 <div class="account-banner">${art("fox")}<div><h2>${esc(authUser?.name || "Гость")}</h2><small>${authUser?"Telegram · личность подтверждена":"Без авторизации"}</small></div><button class="icon-btn" data-info="Гостевой доступ" aria-label="Гостевой доступ">${uiIcon("info")}</button></div>
 ${authUser?shortcut("telegram","Гостевой режим","Выйти",'data-auth-logout'):shortcut("telegram","Вход через Telegram",authConfig.oauth||authConfig.mini?"Вход или регистрация":"Сервер не подключён",'data-go="auth"')}
 ${section("Оформление")}${themePicker()}${atmospherePicker()}</section><section>
 ${section("Коллекция")}<div class="list">${shortcut("heart", "Избранное", String(favorites.size), "data-open-favorites")}${shortcut("grid", "Демо-коллекция", testState.models.length+" моделей", 'data-go="inventory"')}</div>
 ${section("Демо-стенд")}<div class="list">${shortcut("grid","Демо-админка","Локальный тестовый профиль",'data-go="admin"')}</div>${section("Аккаунт")}<div class="list">${shortcut("wallet", "Кошелёк", "", 'data-go="wallet"')}${shortcut("history", "История операций", "", 'data-go="history"')}</div></section></div>`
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
function misc(p) {
  if (p === "wallet")
    return (
      title("Кошелёк", help("О Chill UP")) +
      `<div class="narrow"><section class="wallet-card ${displayCurrency}"><small>Демо-баланс</small><strong>0</strong><b>${DISPLAY_CURRENCIES[displayCurrency].name}</b>${art("icon-" + DISPLAY_CURRENCIES[displayCurrency].icon)}</section>
 ${currencyPicker()}${shortcut("history", "История операций", "", 'data-go="history"')}<p class="footnote">Пополнение, вывод и переводы отключены.</p></div>`
    );
  if (p === "history")
    return (
      title("История операций") +
      `<div class="narrow"><div class="panel empty">${art("icon-history")}<h2>Операций нет</h2><p>Игры и просмотр коллекций не меняют баланс.</p></div></div>`
    );
  if (p === "auth")
    return (
      title("Вход через Telegram") +
      `<div class="narrow"><div class="panel empty">${art("fox")}<h2>${authUser?"Ваш аккаунт Telegram":"Вход или регистрация"}</h2><p>${authUser?esc(authUser.name):authConfig.oauth||authConfig.mini?"Войдите через Telegram: мы проверим вашу личность на сервере. Телефон не запрашиваем.":rules["Гостевой доступ"]}</p>${authError?'<p role="alert" class="footnote">'+esc(authError)+'</p>':""}${authUser?'<button class="primary" data-auth-logout>Выйти</button>':'<button class="primary" data-auth-login '+((authConfig.oauth||(authConfig.mini&&window.Telegram?.WebApp?.initData))?"":"disabled")+'>'+uiIcon("telegram")+'Войти через Telegram</button><button class="opt" data-back>Продолжить как гость</button>'}</div></div>`
    );
  if (p === "tasks")
    return (
      title("Гид") +
      `<div class="list">${shortcut("game", "Игры", "", 'data-go="home"')}${shortcut("cases", "Кейсы", "", 'data-go="cases"')}${shortcut("grid", "Модели Telegram", "", 'data-go="market"')}</div>`
    );
  return (
    title("Зимняя витрина") + '<div class="nftgrid">' + [1, 2, 3, 4].map(nftCard).join("") + "</div>"
  );
}
