const assert = require("node:assert/strict");
const { run, snap } = require("./browser.cjs");
run(async ({ page, url }) => {
  const p = await page(),
    l = (s) => p.locator(s),
    tap = (s) => l(s).first().tap();
  const enter = async (name) => {
    await p.goto(url + "#" + name);
    await l('body[data-page="' + name + '"] #board').waitFor();
  };
  const shot = (name) => snap(p, "puzzles/" + name);
  const check = async (re) => assert.match(await l(".puzzle-readout").innerText(), re);
  const action = (n) => tap('[data-action="' + n + '"]');
  const win = async (name) => {
    await check(/Победа/);
    await shot(name + "-won");
  };
  const loss = async (name) => {
    await check(/Поражение/);
    await shot(name + "-lost");
  };
  await enter("mines");
  await tap('[data-mark="1"]');
  await tap('[data-tile="1"]');
  await check(/Флаги 1/);
  await shot("mines-flag");
  await tap('[data-mark="0"]');
  await tap('[data-tile="1"]');
  await check(/снимите/);
  await action("restart");
  await tap('[data-tile="1"]');
  await loss("mines");
  await action("restart");
  for (const n of [0, 2, 3, 4, 5, 10, 14, 19, 20, 21, 22, 24]) {
    const cell = l('[data-tile="' + n + '"]');
    if (await cell.isEnabled()) await cell.tap();
  }
  await win("mines");
  await enter("blackjack");
  await action("take");
  await action("stand");
  await win("blackjack");
  await action("restart");
  await action("take");
  await loss("blackjack");
  await action("restart");
  await action("take");
  await win("blackjack-ace");
  await enter("merge");
  await tap('[data-index="0"]');
  await tap('[data-index="1"]');
  await check(/разные/);
  for (const n of [2, 3, 5, 2, 5, 1, 4, 4, 5]) await tap('[data-index="' + n + '"]');
  await win("merge");
  await action("restart");
  assert.equal(await l(".merge-grid button").count(), 6);
  console.log("Mines, blackjack and merge");
  await enter("plinko");
  for (const [x, expected] of [
    [180, "lost"],
    [22, "won"],
  ]) {
    const slider = l("input[type=range]");
    if (x !== 180) {
      await slider.press("Home");
      for (let i = 18; i < x; i++) await slider.press("ArrowRight");
    }
    assert.equal(await slider.inputValue(), String(x));
    await action("drop");
    await p.waitForTimeout(510);
    await shot("plinko-active-" + x);
    await l("[data-action=restart]").waitFor({ timeout: 17000 });
    if (expected === "won") await win("plinko");
    else await loss("plinko");
    await action("restart");
  }
  await enter("storm");
  await action("storm");
  async function ice(n) {
    const box = await l('[data-n="' + n + '"]').boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  }
  await ice(3);
  await check(/Нужна/);
  for (let n = 1; n <= 6; n++) await ice(n);
  await win("storm");
  await action("restart");
  await action("storm");
  await l("[data-action=home]").waitFor({ timeout: 22000 });
  await loss("storm");
  await enter("arena");
  await action("arena");
  for (let i = 0; i < 5; i++) await action("strike");
  await loss("arena");
  await action("restart");
  await action("arena");
  for (const target of [110, 285, 35]) {
    await p.waitForFunction((t) => {
      const el = document.querySelector(".pointer");
      const a = parseFloat(el.style.transform.slice(7));
      return a >= t - 14 && a <= t + 10;
    }, target);
    await action("strike");
  }
  await win("arena");
  console.log("Plinko, Storm and Arena");
  await enter("manor");
  await action("watch");
  await p.waitForTimeout(505);
  await shot("manor-lit");
  await l('[data-window="0"]:enabled').waitFor();
  await tap('[data-window="1"]');
  await loss("manor");
  await action("restart");
  await action("watch");
  for (const seq of [
    [0, 2, 1],
    [2, 1, 2, 0],
    [1, 0, 2, 0, 1],
  ]) {
    await l('[data-window="0"]:enabled').waitFor({ timeout: 8000 });
    for (const i of seq) await tap('[data-window="' + i + '"]');
  }
  await win("manor");
  console.log("Manor memory sequence");
  await p.close();
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
