const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app/src/03-games1.js','utf8');
const c=vm.createContext({});vm.runInContext(src+';this.v=sceneVariant;this.pick=chooseSceneVariant;this.route=scenicRoute;this.n=SCENE_VARIANT_COUNT;',c);
assert.equal(c.n,2400);const seen=new Set();for(let i=0;i<c.n;i++){const a=c.v(i);seen.add(JSON.stringify([a.theme.name,a.weather.name,a.camera,a.particle,a.lane]));const p=c.route("rocket",a);assert.equal(p.length,6);assert(p.every(x=>x[1]>=60&&x[1]<=300));}assert.equal(seen.size,c.n);
assert.notEqual(c.pick(3,3).code,3);
assert(src.includes('state = autoMode === "full" ? "won" : "lost"'));
assert(!src.includes('achievementResult('));
console.log("2400 distinct visual combinations, valid route bounds, no outcome or prize randomization.");
