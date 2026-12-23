const assert = require("node:assert/strict");
const { run, snap } = require("./browser.cjs");
const targets = {
  cow: [0, 0, 0, 0, 0, 0],
  flight: [105, 257, 156, 246, 100, 220],
  rocket: [75, 273, 160, 290, 197, 74],
};
const times = [2400, 4600, 6600, 8500, 10300, 12000];
const delay = (ms) => new Promise((r) => setTimeout(r, Math.max(ms, 0)));
run(async ({ page, url }) => {
  await Promise.all(
    Object.entries(targets).map(async ([name, route]) => {
      const p = await page();
      await p.goto(url + "#" + name);
      const start = p.locator("[data-round-start]"),
        stage = p.locator("canvas");
      const prefix = "rounds/" + name;
      await start.tap();
      await p.waitForTimeout(410);
      await p.locator("[data-pause]").tap();
      assert.equal(await p.locator(".interactive-scene").getAttribute("data-round"), "paused");
      await snap(p, prefix + "-paused");
      await start.tap();

      const b = await stage.boundingBox();
      for (const [i, lane] of route.entries()) {
        const at = times[i] - (name === "cow" ? 500 : 1120);
        await p.waitForFunction(
          (t) => Number(document.querySelector(".track").getAttribute("aria-valuenow")) >= t,
          at / 1000,
        );
        if (name === "cow") await p.touchscreen.tap(b.x + b.width * 0.5, b.y + b.height * 0.56);
        else
          await p.touchscreen.tap(
            b.x + b.width * (name === "flight" ? 0.66 : lane / 360),
            b.y + b.height * (name === "rocket" ? 0.55 : lane / 360),
          );
        if (i === 2) {
          await delay(name === "cow" ? 365 : 660);
          await snap(p, prefix + "-active");
        }
      }
      const result = p.locator("#roundResult");
      await result.waitFor({ state: "visible", timeout: 5500 });
      const won = await result.innerText();
      console.log(name, won.replaceAll("\n", " "));
      assert.match(won, /Победа/);
      await snap(p, prefix + "-won");
      await start.tap();
      assert.equal(await p.locator("#score").innerText(), "0 / 6");
      assert.equal(await result.isVisible(), false);
      await result.waitFor({ state: "visible", timeout: 20000 });
      const lost = await result.innerText();
      console.log(name, lost.replaceAll("\n", " "));
      assert.match(lost, /Поражение/);
      await snap(p, prefix + "-lost");
      await start.tap();
      await p.locator("[data-motion]").first().tap();
      await p.keyboard.press(name === "rocket" ? "ArrowLeft" : "ArrowUp");
      assert.equal(await p.locator("#score").innerText(), "0 / 6");
      await p.locator("[data-back]").first().tap();
      await p.waitForSelector(".grid");
      await p.close();
    }),
  );
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
