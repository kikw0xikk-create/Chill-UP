function nftCard(i) {
  const n = NFT[i];
  return `<article class="nft-card-shell"><button class="nftcard" data-nft="${i}" aria-label="${esc(n[0] + " · " + n[2])}"><div class="nft-art">${art(n[1])}</div><div class="nft-info"><strong>${n[0]}</strong><small>${n[2]}</small></div></button><button class="nft-heart icon-btn" data-favorite="${i}" aria-label="${favorites.has(i) ? "Убрать из избранного" : "В избранное"} · ${n[2]}" aria-pressed="${favorites.has(i)}">${uiIcon(favorites.has(i) ? "heartFilled" : "heart")}</button></article>`;
}

let wheelIndex=0;
function collectionWheel(){
  const entries=Object.entries(ACHIEVEMENTS), [k,a]=entries[wheelIndex];
    return `<section class="achievement-gallery"><div class="sectiontitle"><h2>Достижения</h2><small>${earnedAchievements.size} / ${entries.length}</small></div><p class="footnote">Медали за мастерство, не NFT. Очки: ${testState.points}. Без денежной стоимости.</p>
  <div class="reward-wheel" aria-label="Колесо просмотра коллекции"><div class="wheel-ring" style="--spin:${-wheelIndex*360/entries.length}deg">${entries.map(([key,item],i)=>`<button class="wheel-item" style="--a:${i*360/entries.length}deg" data-wheel-select="${i}" aria-label="${item.name}" aria-pressed="${i===wheelIndex}">${art("won")}</button>`).join("")}</div><div class="wheel-center">${art("won")}</div></div>
  <div class="wheel-readout"><button class="opt" data-wheel-step="-1" aria-label="Предыдущая карточка">${uiIcon("left")}</button><div><strong>${a.name}</strong><small>${earnedAchievements.has(k)?"Открыто":needsPerfect(k)?"Архив · только показ":(testState.progress[k]||0)+"/"+MASTERY_GOAL+" побед"}</small></div><button class="opt" data-wheel-step="1" aria-label="Следующая карточка">${uiIcon("right")}</button></div>
  <div class="achievement-list">${entries.map(([key,item])=>`<button class="achievement-row" data-go="${key}">${art("won")}<span><strong>${item.name}</strong><small>${earnedAchievements.has(key)?"Медаль получена":needsPerfect(key)?"Архив · только показ":(testState.progress[key]||0)+"/"+MASTERY_GOAL+" побед"}</small></span><b>${earnedAchievements.has(key)?"Открыто":"Закрыто"}</b></button>`).join("")}</div></section>`;
}
function market(inventory = false) {
  const tab = inventory ? "Демо-коллекция" : marketTab,
    state = activeCatalog(),
    all = NFT.map((n, i) => ({ n, i }));
  const source =
    inventory || tab === "Демо-коллекция"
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
    title(inventory ? "Демо-коллекция" : "Каталог NFT", help("О моделях")) +
    (inventory ? collectionWheel() + section("Модели из кейсов") : "") +
    (!inventory
      ? tabs(
          [
            ["Витрина", "Все"],
            ["Избранное", "Избранное"],
            ["Демо-коллекция", "Демо"],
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
 </div></div>${tab === "Демо-коллекция" ? '<p class="footnote">Демо-карточки, выбранные в кейсах или выданные в админке. Реальное владение не подтверждено.</p>' : ""}
 <div class="nftgrid">${filtered.map(({ i }) => nftCard(i)).join("")}</div>
 ${filtered.length ? "" : source.length ? empty("Ничего не найдено", 'data-market-reset="all"', "Сбросить фильтры") : empty(inventory?"В коллекции пока нет моделей":"В избранном пока пусто", inventory?'data-go="cases"':'data-market-tab="Витрина"', inventory?"К кейсам":"К моделям")}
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
