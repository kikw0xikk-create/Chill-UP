const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('app/src/04-games2.js','utf8');
const dial={style:{setProperty(){}}},pointer={style:{transform:''}};
const ctx=vm.createContext({$:q=>q==='.dial'?dial:pointer,art:()=>''});
vm.runInContext(s+';this.mountArena=arenaDemo;',ctx);
function round(){
  let frame,result,outputs=[];
  const handlers={};
  ctx.mountArena({board:{},actions:{},handlers,output:s=>outputs.push(s),finish:(won,reason)=>result={won,reason},animate:f=>frame=f});
  handlers.arena();
  return {handlers,frame,outputs,result:()=>result};
}
const r=round();
const angle=()=>Number(pointer.style.transform.match(/rotate\((.*)deg\)/)[1]);
let t=1000;
const zones=[110,285,35];
for(let i=0;i<3;i++){
  const base=(0.117+i*.012);
  r.frame(t);r.frame(t+100);
  assert(Math.abs(angle()-base*3*100)<1e-8,'3x rotation on attempt '+(i+1));
  r.frame(t+zones[i]/(base*3));
  assert(Math.abs(angle()-zones[i])<1e-8);
  r.handlers.strike();t+=2000;
}
assert.deepEqual(r.result(),{won:true,reason:'3 из 3 ударов'});
const loss=round();
for(let i=0;i<5;i++){
  t+=2000;loss.frame(t);
  const target=([110,285,35,182,320][i]+180)%360;
  loss.frame(t+target/((0.117+i*.012)*3));loss.handlers.strike();
}
assert.deepEqual(loss.result(),{won:false,reason:'0 из 5 ударов'});
assert(!s.includes('grantTestBalance('));
console.log('Arena 3x rotation on all tested attempts, 3/5 victory, five-miss loss, no credits awarded.');
