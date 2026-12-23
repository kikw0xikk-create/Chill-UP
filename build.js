// Guest edition of Chill Up's modular build. Never bundle server recordings or account data.
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const ROOT = __dirname,
  SRC = path.join(ROOT, "app", "src"),
  PUB = path.join(ROOT, "dist");
const PARTS = [
  "02a-data.js",
  "02b-fx.js",
  "02c-icons.js",
  "02-core.js",
  "05-games3.js",
  "06-market.js",
  "07-bonus-profile.js",
  "08-admin.js",
  "09-boot.js",
];
const read = (f) => fs.readFileSync(path.join(SRC, f), "utf8");
const app = read("01-head.html");
const logo = app.match(/<a class="logo"[^>]*>\s*(<svg[\s\S]*?<\/svg>)/)[1];
const scripts = {
  "app.js": '"use strict";\n' + PARTS.map(read).join("\n"),
  "arcade.js": read("03-games1.js"),
  "puzzles.js": read("04-games2.js"),
};
for (const [filename, js] of Object.entries(scripts)) new vm.Script(js, { filename });
fs.mkdirSync(PUB, { recursive: true });
for (const [filename, content] of Object.entries({
  ...scripts,
  "index.html": app,
  "style.css": read("style.css"),
  "favicon.svg": logo.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ') + "\n",
}))
  fs.writeFileSync(path.join(PUB, filename), content);
// The preview and public entry point load the exact release files, including file:// previews.
const launch = (prefix) =>
  '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Chill UP</title><script>location.replace("' +
  prefix +
  'dist/index.html?v=25"+location.hash)</script><a href="' +
  prefix +
  'dist/index.html">Chill UP</a></html>\n';
fs.mkdirSync(path.join(ROOT, "public"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "preview.html"), launch("./"));
fs.writeFileSync(path.join(ROOT, "public", "app.html"), launch("../"));
console.log("Chill UP V25 · dist/index.html");
