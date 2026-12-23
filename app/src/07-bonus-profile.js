const rules = {
  "О кейсах":
    "В каждом кейсе пять моделей Telegram. Листайте их свайпом, стрелками или выберите модель из списка. Нажмите на название под изображением, чтобы открыть карточку. Кейсы нельзя купить или выиграть.",
  "О моделях":
    "Здесь собраны публичные изображения Telegram Gifts. Во вкладке «Демо» лежат три примера для Апгрейда. Избранное хранится на этом устройстве. Торговля и передача подарков отключены.",
  "Гостевой доступ":
    "Это макет входа через Telegram. Проверка аккаунта и подключение кошелька недоступны. На устройстве сохраняются только выбранная тема и избранное.",
  "О Chill UP":
    "Версия 21. Бесплатные игры и просмотр коллекций. Здесь нет ставок, списаний, пополнения и вывода средств. Результаты игр не меняют баланс.",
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
function account() {
  return (
    title("Профиль", help("О Chill UP")) +
    `<div class="account-grid"><section>
 <div class="account-banner">${art("fox")}<div><h2>Гость</h2><small>Без авторизации</small></div><button class="icon-btn" data-info="Гостевой доступ" aria-label="Гостевой доступ">${uiIcon("info")}</button></div>
 ${shortcut("telegram", "Вход через Telegram", "Макет авторизации", 'data-go="auth"')}
 ${section("Оформление")}${themePicker()}</section><section>
 ${section("Коллекция")}<div class="list">${shortcut("heart", "Избранное", String(favorites.size), "data-open-favorites")}${shortcut("grid", "Демо-коллекция", "3 модели", 'data-go="inventory"')}</div>
 ${section("Аккаунт")}<div class="list">${shortcut("wallet", "Кошелёк", "", 'data-go="wallet"')}${shortcut("history", "История операций", "", 'data-go="history"')}</div></section></div>`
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
      `<div class="narrow"><div class="panel empty">${art("fox")}<h2>Гостевой доступ</h2><p>${rules["Гостевой доступ"]}</p><button disabled class="opt">${uiIcon("telegram")}Вход недоступен</button><button class="primary" data-back>Продолжить как гость</button></div></div>`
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
