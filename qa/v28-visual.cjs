const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('app/src/03-games1.js','utf8');
let x=0;const c=vm.createContext({crypto:{getRandomValues(a){a[0]=x++;return a}},Uint8Array,Uint32Array});vm.runInContext(s+';this.result=freeVisualOutcome;',c);
assert.equal(c.result(),'full');assert.equal(c.result(),'short');
assert(!s.includes('amount.value'));assert(!s.includes('starsPreviewAmount'));assert(s.includes('amount.disabled=locked'));assert(!s.includes('achievementResult('));assert(!s.includes('grantTestBalance('));assert(!s.includes('id="autoScenario"'));
const app=fs.readFileSync('dist/app.js','utf8');assert(app.includes('data-select-stars'));assert(app.includes('chill-atmosphere'));assert(app.includes('сумма не списывается и не влияет на исход'));
console.log("Free independent visual outcomes and local atmosphere controls validated.");
