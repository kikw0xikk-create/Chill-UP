const { chromium, webkit } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http");
const dir = path.resolve(__dirname, "../dist");
const out = path.resolve(__dirname, "../frontend_screenshots");
const types = {
  ".html": "text/html; charset=utf-8",
  ".webp": "image/webp",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css",
  ".woff2": "font/woff2",
};
async function run(test) {
  const server = http.createServer((req, res) => {
    let pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/") pathname = "/index.html";
    const target = path.resolve(dir, "." + pathname);
    if (!target.startsWith(dir + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader("content-type", types[path.extname(target)] || "application/octet-stream");
    fs.createReadStream(target).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = process.env.QA_URL || "http://127.0.0.1:" + server.address().port + "/index.html";
  let browser;
  const errors = [];
  try {
    const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
    const options = process.env.BROWSER_BIN ? { executablePath: process.env.BROWSER_BIN } : {};
    if (process.env.QA_URL && process.env.HTTPS_PROXY)
      options.proxy = { server: process.env.HTTPS_PROXY };
    browser = await engine.launch(options);
    console.log(engine.name(), browser.version(), url.split("#")[0]);
    async function page(width = 390, height = 844) {
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: width < 600,
        isMobile: width < 600,
        locale: "ru-RU",
        ignoreHTTPSErrors: !!process.env.QA_PROXY_CA,
      });
      p.setDefaultTimeout(5000);
      p.on("pageerror", (e) => errors.push(p.url() + " " + e.message));
      p.on("console", (e) => {
        if (e.type() === "error") errors.push(p.url() + " " + e.text());
      });
      p.on("response", (resp) => {
        if (resp.status() >= 400) errors.push(resp.url() + " " + resp.status());
      });
      p.on("requestfailed", (req) => {
        if (!req.failure().errorText.includes("ABORTED"))
          errors.push(req.url() + " " + req.failure().errorText);
      });
      return p;
    }
    await test({ page, url, errors });
    if (errors.length) throw Error(errors.slice(0, 8).join("\n"));
    console.log("No console, runtime, network or HTTP errors");
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
async function snap(p, name, fullPage = false) {
  if (process.env.QA_NO_SHOTS) return;
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.decode()));
  });
  await p.screenshot({
    path: path.join(out, name + ".jpg"),
    quality: 90,
    fullPage,
    animations: "disabled",
  });
}
module.exports = { run, snap, out };
