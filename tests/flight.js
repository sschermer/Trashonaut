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
 if(w){r.y=1000;r.vx=30;r.vy=-4;r.a=0;
  const left=r.engineLeft;r.flightForce(19);assert.equal(r.engineLeft,left);r.thrust=true;const [ax,ay]=r.flightForce(19);
  assert(Number.isFinite(ax+ay));if(!d)assert(ax*r.vx+ay*r.vy<=1e-8);
  if(d){assert(r.engineLeft<left);const count=Math.ceil(left/T.dt)+1;for(let i=0;i<count;i++)r.flightForce(19);assert.equal(r.engineLeft,0);assert.equal(events.filter(x=>x==='engineOff').length,1)}
  r.a=Math.PI;r.flightForce(19);assert(Number.isFinite(r.speed));r.collect(7);
  r.land();assert(!r.ended&&r.flightActive&&!r.detach);assert.equal(r.engineLeft,0);r.a=0;r.land();assert(r.flightActive)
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
  while(!r.firstContact&&r.age<90){if(w)r.a=0;r.step();assert(Number.isFinite(r.x+r.y+r.speed))}
  assert(r.firstContact);row.push(Math.round(r.best))
 }
 distances.push(row);assert(row.every((v,i)=>!i||v>row[i-1]));
}
console.table(distances);console.log('Flight unlock, save, aerodynamic energy, finite motors, first contact, airbag and gliding OK');

for(let cat of [0,5,10]){
 const row=[];
 for(let d=0;d<=7;d++){
  const {r}=rig(6,d,cat);r.thrust=true;
  while(!r.firstContact&&r.age<90){r.a=0;r.step();assert(Number.isFinite(r.x+r.y+r.speed))}
  assert(r.firstContact);row.push(Math.round(r.best))
 }
 assert(row.slice(1).every(v=>v>row[0]));console.log('Antriebe, Katapult',cat,row)
}
function glide(angle,v=40){
 const {r}=rig(3,2);Object.assign(r,{vx:v,vy:0,y:10,a:angle});
 for(let i=0;i<120;i++)r.step();
 return r
}
const up=glide(.16),high=glide(.6),flat=glide(0),down=glide(-.65);
console.log([up,high,flat,down].map(r=>[r.y,r.vx]));
assert(high.y>up.y&&up.y>10&&high.vx<up.vx&&up.vx<flat.vx);
assert(down.y<flat.y&&down.speed>40&&glide(.3,3).y<10);
for(const v of [3,11,15,40]){
 const r=glide(0);r.vx=v;r.vy=0;
 let prev;
 for(let i=-320;i<=320;i++){
  r.a=i/100;const [ax,ay]=r.flightForce(19);
  assert(ax*v<=0&&Number.isFinite(ay));
  if(prev!==undefined)assert(Math.abs(ay-prev)<1);
  prev=ay
 }
}
// Passing several markers in a single flight never banks extra fills.
{
 const {r}=rig(3,2);r.engineLeft=0;r.x=1499.9;r.y=200;r.vy=0;r.vx=30;
 r.step();assert.equal(r.engineLeft,0);assert(r.density<.1);
 r.y=0;r.a=0;r.land();r.step();assert.equal(r.engineLeft,0);
 for(let i=0;i<20;i++)r.step();
 assert.equal(r.engineLeft,1.6);assert.equal(r.lastFuel,3);
 r.engineLeft=0;r.x=1499;r.step();r.x=1501;r.step();assert.equal(r.engineLeft,0);
}
