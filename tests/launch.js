'use strict';
const assert=require('node:assert/strict');
const T=require('../assets/engine');

for(const [time,level] of [[0,0],[.35,1],[.6,2],[.86,3],[1.1,4],[1.32,3],[1.6,2],[1.9,1],[2.2,0]]){
 for(const cycle of [0,1,7]){
  assert.equal(T.grade(T.tension(time+2.2*cycle)),level);
 }
}
for(const [i,edge] of T.limits.entries()){
 assert.equal(T.grade(edge-1e-8),i);
 assert.equal(T.grade(edge),i+1);
}

for(let l of [0,2,5,8,10])for(let i=1;i<=40;i++){
 let base;
 for(let [tier,pull] of [0,.3,.5,.75,1].entries()){
  const r=new T.Run(Array(8).fill(l),Math.imul(i,2751883));
  for(let n=0;n<500;n++)r.step();
  assert.equal(r.age,0);assert.equal(r.x,0);assert.equal(r.speed,0);
  r.launch(pull);r.launch(1);
  assert.equal(r.grade,tier);assert.equal(r.charge,0);
  if(!tier)base=r.speed;
  assert(Math.abs((r.speed/base)**2-1-tier*.01)<1e-10);
  r.step();assert(r.x>0)
 }
}
console.log('1,000 launch and energy checks OK')
