// Real browser sweep of the existing deep links, including all cases and public models.
const assert = require("node:assert/strict");
const { run, snap } = require("./browser.cjs");
const modes = [
  "cow",
  "flight",
  "rocket",
  "upgrade",
  "storm",
  "manor",
  "mines",
  "blackjack",
  "plinko",
  "merge",
  "arena",
];
const routes = [
  "home",
  "cases",
  "market",
  "profile",
  "auth",
  "wallet",
  "history",
  "inventory",
  "tasks",
  "bonuses",
  ...modes,
  ...Array.from({ length: 11 }, (_, i) => "case/" + i),
  ...Array.from({ length: 12 }, (_, i) => "nft/" + i),
];
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [1280, 900],
];
const started = Date.now();
run(async ({ page, url }) => {
  const failures = [];
  let tested = 0,
    pics = 0;
  const audit = async (p, width, route, theme) => {
    const problems = await p.evaluate(
      async ({ route, width, theme }) => {
        const errors = [],
          one = (s) => document.querySelector(s),
          all = (s) => [...document.querySelectorAll(s)];
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((im) => im.decode().catch(() => errors.push("decode " + im.src))),
        );
        if (all("img").some((i) => !i.complete || !i.naturalWidth)) errors.push("broken image");
        if (
          !one(".screen") ||
          one("main").innerText.length < 4 ||
          /undefined|NaN|\x24\{/.test(one("main").innerText)
        )
          errors.push("template");
        if (document.documentElement.dataset.theme !== theme) errors.push("theme");
        if (document.documentElement.scrollWidth > width + 1 || innerWidth > width + 1)
          errors.push("overflow " + innerWidth);
        if (all(".nav [aria-current=page]").length !== 1) errors.push("nav selection");
        if (
          all("#headerBalance .currency-value").length !== 2 ||
          all(".currency-value").some((e) => e.textContent !== "0")
        )
          errors.push("nonzero");
        if (route === "home" && all(".tile").length !== 12) errors.push("games");
        if (route === "cases" && all("button.case").length !== 11) errors.push("cases");
        if (route.startsWith("case/") && all(".pool button").length !== 5) errors.push("pool");
        if (route === "market" && all(".nftcard").length !== 12) errors.push("models");
        const nav = one(".nav").getBoundingClientRect();
        const maxScroll = document.documentElement.scrollHeight - innerHeight;
        for (let el of all(
          ".grid,.casegrid,.nftgrid,.strip,.scene-pad,.actions,.nav,.toolbar,.pair,.gamegrid,.panel,.top,.page-title,.catalog-toolbar,main button,nav button,header button,main select",
        )) {
          const r = el.getBoundingClientRect();
          if (!r.width || el.closest("dialog:not([open])")) continue;
          const id = el.getAttribute("class") || el.tagName;
          if (r.left < -1 || r.right > width + 1)
            errors.push("bounds " + id + " " + Math.round(r.right));
          if (
            el.scrollWidth > el.clientWidth + 2 &&
            !el.matches(".tile,.case,.nftcard,.window,.playing,.upgrade-studio,.hero")
          )
            errors.push("content " + id + " " + el.scrollWidth + "/" + el.clientWidth);
          if (
            el.matches("main button,main select,main input") &&
            r.bottom + scrollY - maxScroll > nav.top + 1
          )
            errors.push("under nav " + id);
          if (el.matches(".grid,.casegrid,.nftgrid,.nav,.strip,.pair,.toolbar,.actions")) {
            let cards = [...el.children].map((c) => c.getBoundingClientRect()).filter((b) => b.width);
            for (let [i, a] of cards.entries())
              for (let b of cards.slice(i + 1))
                if (
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.8 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.8
                )
                  errors.push("overlap " + id);
          }
        }
        return [...new Set(errors)];
      },
      { width, route, theme },
    );
    tested++;
    if (problems.length) {
      failures.push({ width, route, theme, problems });
      if (failures.length <= 18) console.log(failures.at(-1));
    }
  };
  async function size([width, height]) {
    const p = await page(width, height);
    await p.goto(url + "#home");
    await p.locator(".grid").waitFor();
    for (const theme of ["aurora", "frost"]) {
      if ((await p.locator("html").getAttribute("data-theme")) !== theme)
        await p.locator("#switchTheme").click();
      await p.waitForTimeout(240);
      for (const route of routes) {
        if (!p.url().endsWith("#" + route)) await p.goto(url + "#" + route);
        const key = route.startsWith("case/")
          ? "caseDetail"
          : route.startsWith("nft/")
            ? "nftDetail"
            : route;
        await p.locator('body[data-page="' + key + '"]').waitFor();
        if (["cow", "rocket", "flight"].includes(route))
          await p.locator("[data-round-start]:enabled").waitFor();
        await audit(p, width, route, theme);
        if (
          width === 390 ||
          route === "home" ||
          (width === 1280 &&
            ["market", "case/10", "profile", "rocket", "wallet", "cases"].includes(route)) ||
          (width === 320 && ["cow", "market", "profile", "mines"].includes(route))
        ) {
          const label = theme + "/" + width + "-" + route.replace("/", "-");
          await snap(p, label);
          pics++;
          if (width === 390 && ["market", "profile", "cases"].includes(route)) {
            await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
            await snap(p, label + "-bottom");
            pics++;
          }
        }
      }
      console.log(width, theme, routes.length, "routes");
    }
    if (width <= 430) {
      await p.evaluate(() => {
        for (const [k, v] of [
          ["safe-area-inset-top", 27],
          ["content-safe-area-inset-top", 23],
          ["safe-area-inset-bottom", 33],
        ])
          document.documentElement.style.setProperty("--tg-" + k, v + "px");
      });
      for (const route of ["home", "profile", "cow", "wallet", "case/4"]) {
        await p.goto(url + "#" + route);
        await p.waitForTimeout(70);
        await audit(p, width, route, "frost");
        if (width === 390 && ["home", "cow"].includes(route)) await snap(p, "safe-area/" + route);
      }
    }
    await p.close();
  }
  for (let i = 0; i < sizes.length; i += 2) await Promise.all(sizes.slice(i, i + 2).map(size));
  console.log({
    tested,
    failures: failures.length,
    pics,
    seconds: Math.round((Date.now() - started) / 1000),
  });
  assert.equal(failures.length, 0);
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
