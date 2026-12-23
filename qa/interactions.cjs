const assert = require("node:assert/strict");
const { run, snap } = require("./browser.cjs");
run(async ({ page, url }) => {
  const p = await page();
  const l = (s) => p.locator(s),
    click = (s) => l(s).first().click(),
    shot = (name) => snap(p, "flows/" + name);
  const go = async (path) => {
    await p.goto(url + "#" + path);
    await p.waitForSelector('body[data-page="' + path + '"]');
  };
  const route = async (path) => p.locator('body[data-page="' + path + '"]').waitFor();
  const nav = async (path) => {
    await click('.nav [data-go="' + path + '"]');
    await route(path);
  };
  const back = async (path) => {
    await click(".page-title [data-back]");
    await route(path);
  };
  const count = async (s, n) => assert.equal(await l(s).count(), n, s);
  const text = async (s, pattern) => assert.match(await l(s).first().innerText(), pattern);
  await go("home");
  for (const [name, n] of [
    ["Аркады", 6],
    ["Логика", 3],
    ["Коллекции", 3],
    ["Все", 12],
  ]) {
    await click('[data-game-filter="' + name + '"]');
    await count(".tile", n);
    await count('[data-game-filter="' + name + '"][aria-pressed=true]', 1);
  }
  await click(".hero");
  await route("caseDetail");
  await back("home");
  for (const name of [
    "cow",
    "rocket",
    "flight",
    "upgrade",
    "cases",
    "storm",
    "manor",
    "mines",
    "blackjack",
    "plinko",
    "merge",
    "arena",
  ]) {
    await click('.tile[data-go="' + name + '"]');
    await route(name);
    await back("home");
  }
  console.log("12 cards, 4 filters, back and seasonal banner");
  await nav("cases");
  await l("#caseFilter").selectOption({ label: "Космос" });
  await count(".case", 3);
  await l("#caseSearch").fill("Лун");
  await count(".case", 1);
  await l("#caseSearch").fill("test<>");
  await count(".case", 0);
  await click("[data-case-reset=all]");
  await count(".case", 11);
  await click('[data-case="10"]');
  await route("caseDetail");
  await click('[data-reel="-1"]');
  await text("#casePosition", /5 \/ 5/);
  await click('[data-reel="1"]');
  await text("#casePosition", /1 \/ 5/);
  await click('[data-case-position="3"]');
  await text("#casePosition", /4 \/ 5/);
  await p.keyboard.press("ArrowLeft");
  await text("#casePosition", /3 \/ 5/);
  let rect = await l("#caseReel").boundingBox();
  await p.mouse.move(rect.x + rect.width * 0.78, rect.y + 50);
  await p.mouse.down();
  await p.mouse.move(rect.x + rect.width * 0.2, rect.y + 55, { steps: 6 });
  await p.mouse.up();
  await text("#casePosition", /4 \/ 5/);
  await shot("case-selection");
  let label = await l("#caseModelLabel").innerText();
  await click("#currentModel");
  await route("nftDetail");
  assert.equal((await l("h1").innerText()) + " · " + (await l(".detail h2").innerText()), label);
  await back("caseDetail");
  await text("#casePosition", /4 \/ 5/);
  await back("cases");
  await click("[data-info]");
  await l("#dialog[open]").waitFor();
  await shot("case-info");
  await p.goBack();
  await l("#dialog[open]").waitFor({ state: "hidden" });
  await route("cases");
  console.log("Cases, search, empty state, wraparound, arrows, swipe, deep link, dialog");
  await nav("market");
  await l("#marketFilter").selectOption({ label: "Toy Bear" });
  await count(".nftcard", 2);
  await l("#marketSearch").fill("pol");
  await count(".nftcard", 1);
  await shot("filtered-model");
  await l("#marketSearch").fill("zzz");
  await count(".nftcard", 0);
  await shot("nothing-found");
  await click("[data-market-reset=all]");
  await count(".nftcard", 12);
  await l("#marketSort").selectOption("az");
  await text(".nftcard strong", /Crystal Ball/);
  await click('[data-favorite="4"]');
  await l("#marketSort").selectOption("favorites");
  await text(".nftcard small", /Night Snow/);
  await click('[data-market-tab="Избранное"]');
  await count(".nftcard", 1);
  await shot("favorites");
  await click('[data-nft="4"]');
  await route("nftDetail");
  await count("[data-favorite][aria-pressed=true]", 1);
  await click("[data-favorite]");
  await back("market");
  await count(".nftcard", 0);
  await click('[data-market-tab="Демо-коллекция"]');
  await count(".nftcard", 3);
  await click('[data-favorite="1"]');
  await click("[data-info]");
  await shot("source-info");
  await click("[data-close]");
  await p.waitForTimeout(140);
  await nav("profile");
  await click("[data-theme-choice=frost]");
  await count("html[data-theme=frost]", 1);
  await click("[data-go=auth]");
  await route("auth");
  await count(".empty button:disabled", 1);
  await click(".empty [data-back]");
  await route("profile");
  await click("[data-open-favorites]");
  await route("market");
  await count(".nftcard", 1);
  await click("#headerBalance");
  await route("wallet");
  await click("[data-currency=stars]");
  await text(".wallet-card", /Telegram Stars/);
  await shot("stars");
  await click("[data-go=history]");
  await route("history");
  await text(".empty", /Операций нет/);
  await back("wallet");
  await p.reload();
  await route("wallet");
  assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).sort()), [
    "chill-favorites",
    "chill-theme",
  ]);
  await count("html[data-theme=frost]", 1);
  await text(".wallet-card", /GRAM/);
  assert.deepEqual(await l(".currency-value").allTextContents(), ["0", "0", "0", "0"]);
  await nav("market");
  await click('[data-market-tab="Избранное"]');
  await count(".nftcard", 1);
  await click("#switchTheme");
  await count("html[data-theme=aurora]", 1);
  console.log(
    "Search, collection, sorting, favorites, storage whitelist, themes, guest and both zero balances",
  );
  await go("upgrade");
  await count("[data-action=compare]:disabled", 1);
  await click("[data-picker=source]");
  await count("[data-picker-item]", 3);
  await shot("source-picker");
  await p.keyboard.press("Escape");
  await l("#nftPicker[open]").waitFor({ state: "hidden" });
  await p.waitForTimeout(160);
  await click("[data-picker=source]");
  await click('[data-picker-item="1"]');
  await p.waitForTimeout(180);
  await click("[data-picker=target]");
  await count("[data-picker-item]", 11);
  await click('[data-picker-filter="Jelly Bunny"]');
  await count("[data-picker-item]", 2);
  await l("#pickerSearch").fill("pinkie");
  await count("[data-picker-item]", 1);
  await shot("target-picker");
  await click('[data-picker-item="10"]');
  await p.waitForTimeout(190);
  await click("[data-action=compare]");
  await text(".puzzle-readout", /Pinkie Pie/);
  await shot("upgrade-target");
  await click("[data-action=compare]");
  await text(".puzzle-readout", /Snowman/);
  await click("[data-clear-nft=source]");
  await count("[data-action=compare]:disabled", 1);
  await click("[data-action=clear]");
  await count(".plus-nft", 2);
  console.log("Picker, search, exclusion, cancel, transitions, clear");
  await p.close();
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
