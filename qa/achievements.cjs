const assert=require("node:assert/strict");
const {run,snap}=require("./browser.cjs");
run(async({page,url})=>{
  const p=await page(390);
  await p.goto(url+"#merge");
  const play=async()=>{for(const n of [2,3,5,2,5,1,4,4,5])await p.locator('[data-index="'+n+'"]').tap()};
  await play();
  assert.match(await p.locator(".puzzle-readout").innerText(),/Открыто достижение/);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("chill-achievements"))),["merge"]);
  await snap(p,"v22/merge-earned");
  await p.locator('[data-action="restart"]').tap();
  await play();
  assert.match(await p.locator(".puzzle-readout").innerText(),/Уже в коллекции/);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("chill-achievements"))),["merge"]);
  await p.goto(url+"#inventory");
  await p.locator(".reward-wheel").waitFor();
  assert.match(await p.locator(".achievement-gallery").innerText(),/1 \/ 7/);
  await snap(p,"v22/inventory");
  for(let i=0;i<5;i++)await p.getByRole("button",{name:"Следующая карточка"}).tap();
  assert.match(await p.locator(".wheel-readout").innerText(),/Мастер Aurora/);
  assert.match(await p.locator(".wheel-readout").innerText(),/Открыто/);
  await snap(p,"v22/wheel-earned");
  await p.reload();
  assert.match(await p.locator(".achievement-gallery").innerText(),/1 \/ 7/);
  await p.goto(url+"#wallet");
  assert.match(await p.locator(".wallet-card").innerText(),/0/);
  for(const w of [320,375,390,430]){
    await p.setViewportSize({width:w,height:844});await p.goto(url+"#inventory");
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    const box=await p.locator(".nav").boundingBox();assert(box.x>=0&&box.x+box.width<=w+1);
    await snap(p,"v22/mobile-"+w);
  }
  console.log("Achievement once-only, persistence, wallet zero, wheel and mobile widths passed");
});
