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

// Replay five launch grades with identical items, terrain and control strategy.
let runs=0,comparisons=0;
for(const level of [0,2,5,8,10]){
 for(const active of [false,true]){
  for(let k=1;k<=20;k++){
   let previous=-1,firstFlight;
   for(const [tier,pull] of [0,.3,.5,.75,1].entries()){
    const r=new T.Run(Array(8).fill(level),Math.imul(k,2751883));
    r.launch(pull);
    r.launch(1); // Duplicate release must not stack or change the grade.
    assert.equal(r.grade,tier);
    assert.equal(r.stock,r.b+r.b*tier/100);
    assert.equal(r.charge,1);
    assert.equal(r.age,0);
    assert.equal(r.inputs,0);
    for(let i=0;i<120;i++)r.step();
    if(!tier)firstFlight=[r.x,r.y,r.v];
    else assert([r.x,r.y,r.v].every((v,i)=>Math.abs(v-firstFlight[i])<1e-8));
    while(!r.ended){
     if(active){
      r.held=!r.rolling&&r.vy<0;
      if(r.charge===1)r.boost()
     }
     r.step();
     if(r.age>250)throw Error('Fahrt hängt')
    }
    assert(Math.abs(r.b+r.launchBonus+r.skill+r.bonus-r.x)<.001);
    if(tier){
     assert(r.x>previous,'Weite bei Stufe '+level+', Zufallsfolge '+k+', Bonus '+tier);
     comparisons++;
    }
    previous=r.x;
    runs++;
   }
  }
 }
}
console.log(runs,'Fahrten,',comparisons,'Vergleiche benachbarter Startboni bestanden.');
