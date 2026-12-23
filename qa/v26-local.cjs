const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const m=new Map();
const s=fs.readFileSync("app/src/02a-data.js","utf8");
m.set("chill-owner-sandbox-v24",JSON.stringify({stars:100,gram:5,points:80,models:[0],log:[{time:1,message:"+1 очко мастерства"}]}));
const c=vm.createContext({localStorage:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)},Date,console});vm.runInContext(s,c);const run=x=>vm.runInContext(x,c);
assert.equal(run("freshTestState().stars"),10);
assert.equal(run("testState.stars"),100);assert.equal(run("testState.gram"),5);assert.equal(run("'points' in testState"),false);assert.equal(run("testState.log.length"),0);
assert.equal(run("grantTestBalance('points',5)"),false);assert.equal(run("grantTestBalance('stars',5)"),true);assert.equal(run("DISPLAY_CURRENCIES.stars.value"),"0");
const app=fs.readFileSync("dist/app.js","utf8");assert(!app.includes("Очки мастерства"));assert(!app.includes("achievementResult"));assert(app.includes("Запуск бесплатный: сумма"));assert(app.includes('input id="starsAmount"'));
console.log("Demo Stars visual input, no points, migrated balances, no real balance changes passed");
