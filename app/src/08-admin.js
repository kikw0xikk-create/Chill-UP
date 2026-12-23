// Public demo sandbox: no privileged server access.
// It operates on synthetic values in the current browser, never user accounts.
function adminView(){
 const dataRows=testState.log.map(x=>`<li><span>${esc(x.message)}</span><small>${new Date(x.time).toLocaleString("ru-RU")}</small></li>`).join("")||"<li>Нет записей</li>";
 const models=NFT.map((n,i)=>`<option value="${i}">${esc(n[0]+" · "+n[2])}</option>`).join("");
 return title("Админ-панель",'<span class="game-tag">ДЕМО-СТЕНД</span>')+
 `<section class="admin-profile panel"><div><h2>Локальный тестовый профиль</h2><p>Открытая демо-панель, не админ-доступ к серверу. Данные хранятся отдельно в браузере каждого посетителя. Ни одной реальной валюты, ставки, оплаты или передачи NFT.</p></div><div class="admin-stats"><div><small>Тест. Stars</small><strong>${testState.stars}</strong></div><div><small>Тест. GRAM</small><strong>${testState.gram}</strong></div><div><small>Очки мастерства</small><strong>${testState.points}</strong></div></div></section>
 <div class="admin-grid"><section class="panel admin-card"><h2>Изменить тестовый баланс</h2><label>Валюта<select id="adminCurrency"><option value="stars">Тестовые Stars</option><option value="gram">Тестовые GRAM</option><option value="points">Очки мастерства</option></select></label><label>Количество<input id="adminAmount" type="number" inputmode="numeric" min="1" max="10000" value="100"></label><div class="pair"><button class="primary" data-admin-action="plus">Начислить</button><button class="opt" data-admin-action="minus">Списать</button></div><p class="footnote">Изолированный тестовый баланс, не используется как ставка.</p></section>
 <section class="panel admin-card"><h2>Демо-коллекция</h2><label>Модель<select id="adminModel">${models}</select></label><div class="pair"><button class="primary" data-admin-action="gift">Добавить</button><button class="opt" data-admin-action="remove-gift">Убрать</button></div><div class="admin-models">${testState.models.map(i=>art(NFT[i][1])).join("")||'<p class="footnote">Пока пусто</p>'}</div><button class="opt" data-go="inventory">Вся коллекция · ${testState.models.length}</button></section>
 <section class="panel admin-card"><h2>Тест запуска ракеты</h2><p class="footnote">Сам выбери сценарий полёта. Это проверка анимации, не случайная ставка.</p><div class="admin-rocket"><div class="admin-rocket-track">${art("rocket-sprite")}</div><strong id="flightResult">0%</strong></div><label>Дистанция<select id="flightDistance"><option value="0.5">0,5% — короткий полёт</option><option value="35">35% — средний</option><option value="100">100% — полный маршрут</option></select></label><button class="primary" data-admin-action="flight">Запуск</button><p class="footnote" id="flightNote">Готов к просмотру</p></section>
 <section class="panel admin-card"><h2>Мастерство</h2><p class="footnote">Три успешных прохождения для ручных головоломок. Автоматические сцены — только просмотр, старые аркадные медали сохранены.</p><div class="admin-progress">${Object.entries(ACHIEVEMENTS).map(([k,a])=>`<div><strong>${a.name}</strong><small>${testState.progress[k]||0}/${MASTERY_GOAL}${earnedAchievements.has(k)?" · медаль":needsPerfect(k)?" · архив":""}</small><progress max="${MASTERY_GOAL}" value="${testState.progress[k]||0}"></progress></div>`).join("")}</div></section></div>
 <section class="panel admin-card"><div class="sectiontitle"><h2>Журнал тестов</h2><button class="opt" data-admin-action="export">Экспорт</button></div><ul class="admin-log">${dataRows}</ul><button class="opt admin-danger" data-admin-action="reset">Сбросить тестовые данные</button></section>`;
}
function handleAdminAction(action,button){
 if(page!=="admin")return;
 let ok=false;
 if(action==="plus"||action==="minus"){const type=$('#adminCurrency').value,amount=Number($('#adminAmount').value);ok=Number.isSafeInteger(amount)&&amount>0&&grantTestBalance(type,action==="plus"?amount:-amount)}
 else if(action==="gift")ok=grantModel(Number($('#adminModel').value),"ручной тест");
 else if(action==="remove-gift")ok=removeModel(Number($('#adminModel').value));
 else if(action==="reset"){if(!window.confirm("Сбросить только локальные тестовые балансы, карточки и прогресс?"))return;resetSandbox();ok=true}
 else if(action==="export"){
   const url=URL.createObjectURL(new Blob([JSON.stringify({notice:"Локальный демо-профиль без денежных операций",...testState},null,2)],{type:"application/json"}));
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
