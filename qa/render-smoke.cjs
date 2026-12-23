// Execute all template routes against a minimal inert DOM fixture.
// This is a deterministic application smoke test, not a graphics/browser QA test.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
const elements=new Map(), listeners={};
function element(selector){if(!elements.has(selector))elements.set(selector,{innerHTML:'',textContent:'',hidden:true,dataset:{},style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},removeAttribute(){},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false}});return elements.get(selector)}
const local=new Map();
const doc={querySelector:element,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener:(name,fn)=>listeners[name]=fn};
const history={state:null,pushState(state,_title,url){this.state=state;ctx.location.hash=url}};
const ctx=vm.createContext({document:doc,window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},location:{hash:'#home'},history,matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout(){},setInterval:()=>2,clearInterval(){},console});
vm.runInContext(src,ctx,{filename:'app.js'});
const read=()=>element('#app').innerHTML;
const run=code=>vm.runInContext(code,ctx);
const click=(dataset,attributes=[])=>listeners.click({target:{closest:()=>({dataset,hasAttribute:k=>attributes.includes(k)})}});
const routes=['case/9','case/10','home','upgrade','cow','rocket','storm','flight','manor','mines','blackjack','plinko','merge','arena','cases','case/0','case/8','market','inventory','nft/0','nft/11','tasks','bonuses','profile','wallet'];
for(const route of routes){
 ctx.location.hash='#'+route;history.state=null;run('applyRoute()');
 const html=read();assert(html.includes('class="screen"'),route+': screen');
 assert(!html.includes('undefined'),route+': template undefined');
 const assets=[...html.matchAll(/src="media\/([^"]+)"/g)].map(m=>m[1].split('?')[0]);for(const a of assets)assert(fs.existsSync(path.join(__dirname,'../dist/media',a)),route+': missing '+a);
}
run("go('profile',false)");assert.match(read(),/Демо-профиль/);assert.match(read(),/data-open-favorites/);
click({},['data-open-favorites']);assert.equal(ctx.location.hash,'#market');assert.match(read(),/Избранное/);
run("go('wallet',false)");assert.equal((read().match(/<button[^>]+disabled/g)||[]).length,2);assert.match(read(),/Операций нет/);assert.match(read(),/currency-value">0</);assert(!read().includes("1 000"));
run("go('tasks',false)");assert.equal((read().match(/class="panel guide-row"/g)||[]).length,4);
run("go('bonuses',false)");assert.equal((read().match(/class="nftcard nft-reference"/g)||[]).length,4);
click({nft:'3'});assert.equal(ctx.location.hash,'#nft/3');assert.equal(history.state.nftReturn,'bonuses');run('applyRoute()');click({nftBack:''});assert.equal(ctx.location.hash,'#bonuses');
run("go('profile',false)");click({themeChoice:'frost'});assert.equal(doc.documentElement.dataset.theme,'frost');assert.equal(local.get('chill-theme'),'frost');
click({themeChoice:'aurora'});assert.equal(doc.documentElement.dataset.theme,'aurora');
console.log('Route template smoke:',routes.length,'routes; profile, wallet, seasonal model return, guide, favorite shortcut and theme passed.');

// Regression: every category uses a normal two-column tile; only the all-games hero spans.
run("go('home',false)");
for(const category of ['Все','Коллекция','Аркада','Поле','Карты','Символы','Приключение']){
 run('gameFilter='+JSON.stringify(category)+';render(false)');
 const html=read();const count=(html.match(/class="tile /g)||[]).length;
 assert.match(html,new RegExp(count+' из 12 режимов'));
 assert.equal((html.match(/class="tile featured"/g)||[]).length,category==='Все'?1:0);
}
const index=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
assert.equal((index.match(/class="ui-icon nav-art"/g)||[]).length,5);
assert(!/<button data-go="(?:home|cases|market|bonuses|profile)"><span>/.test(index));
console.log('All 7 game filters and static navigation icons passed.');

run("go('profile',false)");for(const name of ['book','heart','shield','eye','info'])assert.match(read(),new RegExp('ui-'+name));
run("go('wallet',false)");for(const name of ['gram','star','deposit','withdraw','history'])assert.match(read(),new RegExp('ui-'+name));
run("go('tasks',false)");for(const name of ['palette','image','cases','wallet'])assert.match(read(),new RegExp('ui-'+name));
run("go('market',false)");assert.match(read(),/ui-search/);assert.match(read(),/ui-heart/);
run("go('home',false)");assert.match(read(),/tile-desc/);
for(const route of routes){ctx.location.hash='#'+route;history.state=null;run('applyRoute()');assert(!read().includes('undefined'),route+': icon undefined')}
console.log('V12 icon paths and all dynamic templates passed.');

run("go('upgrade',false)");assert.match(read(),/class="upgrade-studio"/);assert.match(read(),/data-demo disabled/);
run("upgradeSelection.source=1;upgradeSelection.target=4;render(false)");
assert.match(read(),/comparison-source/);assert.match(read(),/comparison-target/);assert(!read().includes('data-demo disabled'));
assert.equal((read().match(/ data-demo /g)||[]).length,1);
run("go('cow',false)");assert.match(read(),/interactive-scene/);assert.match(read(),/Сбросить положение/);assert.equal((read().match(/ data-demo /g)||[]).length,1);
console.log('V14 preview model selection and single in-scene action passed.');

run("go('wallet',false)");assert.match(read(),/data-currency="gram"/);assert.match(read(),/data-currency="stars"/);
assert.equal((read().match(/currency-value">0</g)||[]).length,3);assert.match(element('#headerBalance').innerHTML,/currency-value">0/);
click({currency:'stars'});assert.match(read(),/wallet-currencies currency-stars/);assert.equal(local.get('chill-currency'),'stars');
assert.equal((read().match(/currency-value">0</g)||[]).length,3);
run("go('profile',false)");assert.equal((read().match(/currency-value">0</g)||[]).length,2);
run("go('home',false)");assert(!element('#headerBalance').innerHTML.includes('1 000'));
console.log('V16 two zero balances, display selection, wallet and profile passed.');

run("go('home',false)");assert.match(read(),/Галактический кейс/);assert.match(read(),/Aurora Promo/);assert.match(read(),/featured-cases/);
click({case:'9'});assert.match(read(),/Галактический кейс/);assert.match(read(),/Покупка недоступна/);
run("go('cases',false)");assert.match(read(),/11 из 11 наборов/);click({filter:'Промо'});assert.match(read(),/Aurora Promo/);assert.match(read(),/1 из 11 наборов/);
run("go('wallet',false)");assert.match(read(),/media\/icon-gram.webp/);assert.match(read(),/media\/icon-star.webp/);
console.log('V17 generated icons and two new curated cases passed.');
for(const k of ['cow','rocket','flight']){
 run('go('+JSON.stringify(k)+',false)');
 assert.match(read(),/data-motion="left"/);assert.match(read(),/data-motion="right"/);
 assert(!read().includes('Размер макета'));
 const initial=run('scenePosition.x');run("direction('right')");assert(run('scenePosition.x')>initial);
 run("moveScene(1000,-1000,true)");assert.equal(run('scenePosition.x'),run('SCENE_CONFIG[page].maxX'));assert.equal(run('scenePosition.y'),run('SCENE_CONFIG[page].minY'));
 run('resetFreeScene(page)');const x=run('scenePosition.x');run("opts[page+'Темп']='Медленно';direction('right')");const slow=run('scenePosition.x')-x;
 run('resetFreeScene(page)');run("opts[page+'Темп']='Быстро';direction('right')");assert(run('scenePosition.x')-x>slow);
}
console.log('V19 direct scene movement, bounded coordinates, speed settings and removal of dummy controls passed.');
for(const k of ['cow','rocket','flight']){
 run('go('+JSON.stringify(k)+',false)');assert.match(read(),/data-round-start/);assert.match(read(),/id="roundResult"/);
 run('startRound()');assert.equal(run('round.state'),'running');
 run('moveScene(...ROUTE_POINTS[page][0],true);checkRound()');assert.equal(run('round.step'),1);
 run('moveScene(...ROUTE_POINTS[page][1],true);checkRound();moveScene(...ROUTE_POINTS[page][2],true);checkRound()');assert.equal(run('round.state'),'won');
 assert.match(element('#roundResult').innerHTML,/Победа!/);
 run('startRound();finishRound(false)');assert.equal(run('round.state'),'lost');assert.match(element('#roundResult').innerHTML,/Поражение/);
 run('startRound();round.deadline=0;checkRound()');assert.equal(run('round.state'),'lost');
}
console.log('V20 three skill routes: real success, loss, expiration and reset states checked.');
