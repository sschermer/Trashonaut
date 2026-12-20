'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
const {WING,DRIVE}=T;
let s=T.fresh();
assert(!T.unlocked(s,DRIVE));s.owned[WING]=1;assert(T.unlocked(s,DRIVE));
s.cash=812;s.best=1200;s.gear[0]=4;s.owned[0]=7;s.badges=['Probe'];
let old=JSON.parse(JSON.stringify(s));old.gear.length=old.owned.length=17;
const migrated=T.migrate({getItem:k=>k==='trashonaut.v2.4'?JSON.stringify(old):null});
assert.deepEqual(migrated.owned.slice(0,17),old.owned);assert.deepEqual(migrated.gear.slice(0,17),old.gear);
assert.equal(migrated.cash,812);assert.equal(migrated.best,1200);assert.deepEqual(migrated.badges,['Probe']);
assert.deepEqual(migrated.owned.slice(17),[0,0]);assert.deepEqual(migrated.gear.slice(17),[0,0]);
function rig(w,d,cat=0){
 const g=[];g[WING]=w;g[DRIVE]=d;g[0]=cat;
 const events=[],r=new T.Run(g,42,(kind)=>events.push(kind));r.h=()=>0;r.s=()=>0;r.next=Infinity;r.launch(1);
 return {r,events}
}
for(let w=0;w<=6;w++)for(let d=0;d<=7;d++){
 const {r,events}=rig(w,d);
 assert.equal(r.flightActive,!!w);assert.equal(r.drive,w?d:0);
 if(w){r.y=1000;r.vx=30;r.vy=-4;r.a=Math.atan2(r.vy,r.vx)+.14;
  const left=r.engineLeft;const [ax,ay]=r.flightForce(19);
  assert(Number.isFinite(ax+ay));assert(!r.stall);if(!d)assert(ax*r.vx+ay*r.vy<=1e-8);
  if(d){assert(r.engineLeft<left);const count=Math.ceil(left/T.dt)+1;for(let i=0;i<count;i++)r.flightForce(19);assert.equal(r.engineLeft,0);assert.equal(events.filter(x=>x==='engineOff').length,1)}
  r.a=Math.PI;r.flightForce(19);assert(r.stall);r.collect(7);
  r.land();assert(!r.ended);assert(!r.flightActive);assert.equal(r.engineLeft,0);assert(r.detach);
  assert.equal(events.filter(x=>x==='detach').length,1);assert.deepEqual(r.flightForce(19),[0,0]);r.a=0;r.land();assert.equal(events.filter(x=>x==='detach').length,1)
 }
}
const zero=rig(0,0).r;assert(!zero.flightActive);
const g=[];g[WING]=5;g[DRIVE]=7;const noPull=new T.Run(g,42);noPull.launch(0);assert(!noPull.flightActive&&noPull.engineLeft===0);
// Straight flight, controlled angle of attack; compare several launcher levels.
const distances=[];
for(let cat of [0,5,10]){
 let row=[];
 for(let w=0;w<=6;w++){
  let {r}=rig(w,0,cat);
  while(!r.firstContact&&r.age<90){if(w)r.a=Math.atan2(r.vy,r.vx)+.14;r.step();assert(Number.isFinite(r.x+r.y+r.speed))}
  assert(r.firstContact);row.push(Math.round(r.best))
 }
 distances.push(row);assert(row.every((v,i)=>!i||v>row[i-1]));
}
console.table(distances);console.log('Flight unlock, save, aerodynamic energy, finite motors, first contact, airbag and gliding OK');

for(let cat of [0,5,10]){
 const row=[];
 for(let d=0;d<=7;d++){
  const {r}=rig(6,d,cat);
  while(!r.firstContact&&r.age<90){r.a=Math.atan2(r.vy,r.vx)+.14;r.step();assert(Number.isFinite(r.x+r.y+r.speed))}
  assert(r.firstContact);row.push(Math.round(r.best))
 }
 assert(row.slice(1).every(v=>v>row[0]));console.log('Antriebe, Katapult',cat,row)
}
// Fixed initial dive, first with glide only, then with jet assistance.
function recover(d){
 const {r}=rig(6,d);r.y=500;r.vx=4;r.vy=-3;r.a=Math.atan2(-3,4)+.14;
 r.step();assert.equal(r.stallReason,'Zu langsam');
 let prior=0,partial=false;
 for(let i=0;i<140;i++){
  r.a=Math.atan2(r.vy,r.vx)+.14;r.step();
  assert(r.flowRecovery>=prior);prior=r.flowRecovery;
  if(prior>0&&prior<1)partial=true;
 }
 assert(partial&&r.flowRecovery===1&&!r.stall&&r.speed>5);
 const speed=r.speed;
 for(const angle of [.56,-.56]){
  r.a=Math.atan2(r.vy,r.vx)+angle;r.flightForce(19);
  assert(r.stall&&r.flowRecovery===0);
  r.a=Math.atan2(r.vy,r.vx)+.14;r.flightForce(19);assert(!r.stall);
 }
 return speed
}
assert(recover(6)>recover(0));
const jet=rig(6,6).r;jet.vx=55;jet.vy=-20;jet.a=Math.atan2(-20,55)+.14;
jet.flightForce(19);assert(!jet.stall);
jet.a=.3;jet.flightForce(19);assert.equal(jet.stallReason,'Nase zu hoch');
console.log('Dive, jet, gradual recovery and renewed stall OK');
