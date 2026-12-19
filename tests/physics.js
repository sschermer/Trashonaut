'use strict';
const assert=require("node:assert/strict"), T=require("../assets/engine");
function simulate(lvl,seed,style,miss=-1){
 const r=new T.Run(Array(8).fill(lvl),seed);
 if(miss>=0)r.pickups[miss].taken=true;
 if(style==='empty'){r.pickups=[];r.scenes=[]}
 while(!r.ended){
  if(style==='active'){
   const glide=!r.rolling&&r.vy<0;
   if(glide&&!r.held)r.down();else if(!glide&&r.held)r.up();
   if(r.charge===1)r.boost()
  }
  r.step();
  if(!(r.age<250&&Number.isFinite(r.x+r.y+r.v)))throw Error('Fahrt hängt')
 }
 assert(Math.abs(r.b+r.skill+r.bonus-r.x)<.001);
 assert(r.bonus<=r.b*.05+.001&&r.skill<=r.b*.24+.001);
 assert(r.h>=0);
 return r
}
for(let i=0;i<8;i++){
 const a=Array(8).fill(0);
 for(let l=0;l<10;l++){const x=T.base(a);a[i]++;assert.equal(T.base(a)-x,T.gain(i,l))}
}
let runs=0,skipWorst=0, all=[];
for(let lvl of [0,2,5,8,10]){
 let idle=[],active=[],missed=[];
 for(let i=0;i<20;i++){
  const seed=Math.imul(i+1,2751883);
  const a=simulate(lvl,seed,'idle'),b=simulate(lvl,seed,'active');
  const ids=b.pickups.map((p,j)=>p.taken?j:-1).filter(j=>j>=0);
  const m=simulate(lvl,seed,'active',ids[i%ids.length]);
  idle.push(a.x);active.push(b.x);missed.push(m.x);
  skipWorst=Math.max(skipWorst,100*(b.x-m.x)/b.x);
  runs+=3
 }
 const mean=a=>Math.round(a.reduce((x,y)=>x+y)/a.length);
 assert(mean(active)>mean(idle));assert(mean(missed)>mean(idle));
 assert(new Set(active.map(Math.round)).size>1);
 all.push({level:lvl,base:T.base(Array(8).fill(lvl)),idle:mean(idle),active:mean(active),oneSkipped:mean(missed),best:Math.round(Math.max(...active))})
}
console.table(all);
console.log(runs,'simulations. Largest observed decrease after skipping one pickup:',skipWorst.toFixed(2)+'%');
const s=T.fresh(),r=simulate(0,151,'idle');
T.settle(s,r);assert(s.cash>=T.cost(0));assert.equal(s.runs,1);assert(s.idle)

