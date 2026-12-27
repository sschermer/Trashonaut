'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
function setup(s=0){
 const Track=require('../assets/track'),doc=Track.initial();doc.physics.friction=1;const r=new T.Run([],81,()=>{},Track.compile(doc));r.s=()=>s;r.h=x=>Math.tan(s)*x;r.launch(1);
 Object.assign(r,{x:10,y:10*Math.tan(s),vx:20,vy:0,a:s,airtime:1,next:Infinity});return r
}
function step(r,n){while(n--)r.step()}
for(let slope of [0,.34,-.38])for(let sign of [1,-1])for(let angle of [89.9,90,90.1])for(let wraps of [-3,0,4]){
 let r=setup(slope);r.a+=sign*angle*Math.PI/180+wraps*2*Math.PI;r.land();
 assert.equal(r.ended,angle>=90);assert.equal(r.ground,!r.ended)
}
for(let fall of [-5,-16,-35]){
 const r=setup();r.vy=fall;r.land();assert.equal(r.clean,1);assert.equal(r.perfect,1);assert(fall===-5?r.vx<20:r.vx>20)
}
for(let turns of [-2,-1,-.999,0,.8,1,2])for(let bad of [false,true]){
 const r=setup();r.turn=turns*2*Math.PI;r.a=bad?.9:0;r.land();
 assert.equal(r.flips,Math.floor(Math.abs(turns)));assert.equal(r.coins,r.flips*5);
 if(r.flips&&!bad)assert(r.vx<=20)
}
for(let v of [0,20]){
 const r=setup(.13);r.vx=v;r.turn=2*Math.PI;r.collect(7);r.collect(7);r.collect(6);r.a+=Math.PI;r.land();
 assert(!r.ended&&!r.ground&&!r.fx[7]&&!r.fx[6]&&r.vx>0&&r.vy>0);assert.equal(r.flips,0);
 assert.equal(r.hits[7],1);assert(Math.abs(r.a-.13-Math.PI/9)<1e-9);
 r.a+=Math.PI;r.land();assert(r.ended)
}
let bags=0;
for(let seed=1;seed<=200000;seed++)if(T.kind(T.rng(Math.imul(seed,2751883)))===7)bags++;
console.log('Airbag',bags,'/ 200000');assert(Math.abs(bags-4000)<200);
let r=setup();[0,1,0,10].forEach(k=>r.collect(k));assert.equal(r.temp,5);
r.use(1);assert.deepEqual(r.slots,[0,10,0,null]);r.use(0);r.use(2);assert.deepEqual(r.slots,[null,10,0,null]);
r.collect(1);r.collect(10);r.collect(1);assert.equal(r.slots[3],1);step(r,52);r.use(3);assert.equal(r.slots[3],null);
r.collect(1);r.collect(5);step(r,240);r.collect(5);assert.equal(r.fx[5],8);step(r,359);assert.equal(r.slots[3],1);step(r,1);assert.equal(r.slots[3],null);
r.collect(2);assert(!r.fx[2]);
r=setup();r.y=200;r.pedal('R',true);step(r,96);assert(r.w<0&&r.charge===1);
let vy=r.vy;r.pedal('R',false);assert.equal(vy,r.vy);assert.equal(r.w,0);const angle=r.a;step(r,20);assert.equal(r.a,angle);
r.pedal('L',true);step(r,60);assert(r.w>0);r.pedal('R',true);step(r,36);assert(Math.abs(r.w)<.001);
r.a=0;r.vy=-5;r.land();assert(r.ground&&r.charge>0&&!r.stored);r.pedal('R',false);assert(!r.ground&&r.vy>0);
r=setup();r.g[9]=1;r.vy=-7;r.land();assert(r.stored>0);
for(let item of [0,1,2,5,7]){
 r=setup();r.vx=0;r.land();step(r,110);
 assert(!r.ended&&r.still>.9&&!r.charge);
 r.collect(item);if(item<2)r.use(0);[1,8,1,0].forEach(k=>r.collect(k));
 step(r,9);assert(!r.ended);step(r,1);assert.equal(r.ended,item>=2);
 if(item<2)assert.equal(r.still,0)
}
r=setup(.3);r.ground=true;r.vx=.2;r.vy=.2*Math.tan(.3);step(r,100);assert(r.vx<0&&!r.still&&r.best>r.x);
const s=T.fresh();T.settle(s,r);const cash=s.cash;T.settle(s,r);assert.equal(cash,s.cash);assert.equal(s.total,Math.round(r.best));
r=setup();r.y=.1;r.vy=-190;r.vx=180;r.step();assert(r.ground&&r.y===0);
r=setup();r.vx=0;r.land();r.pickups=[{x:17,y:0,k:1}];r.collect(5);step(r,30);assert.equal(r.hits[1],1);step(r,90);assert.equal(r.hits[1],1);
// R01: even extreme impact qualifies with correct alignment; bad angle still loses speed.
for(const s of [-.5,0,.5])for(const v of [-40,-10,0,10,40]){
 const a=setup(s);a.vx=v;a.vy=-90;a.land();assert.equal(a.perfect,1);
 const b=setup(s);b.a+=.4;b.vx=v;b.vy=-90;b.land();assert.equal(b.perfect,0);assert.equal(b.clean,0)
}
// Charged jumps exchange forward energy for lift.
for(const v of [-40,-.2,0,.2,40]){
 const a=setup();a.ground=true;a.vx=v;a.vy=0;a.pedal('R',true);a.charge=1;
 a.pedal("R",false);assert(!a.ground);assert(Math.abs(a.vx)<=Math.abs(v));assert(Math.abs(a.speed**2-v*v+Math.min(10,.35*v*v)-16)<1e-6)
}
let expectedPeak;
for(const v of [0,5,50]){
 const a=setup();a.ground=true;a.vx=v;a.vy=0;a.charge=1;a.R=true;a.pedal('R',false);
 let peak=0;for(let i=0;i<78;i++){a.step();peak=Math.max(peak,a.height)}
 assert(peak>0&&peak<1.6);if(expectedPeak!==undefined)assert(peak>expectedPeak);expectedPeak=peak
}
r=setup();r.ground=true;r.vx=0;r.vy=0;r.pedal('R',true);step(r,25);assert(r.charge<1);step(r,1);assert.equal(r.charge,1);
r.pedal('R',false);assert(!r.ground&&r.vy===4);step(r,60);assert(!r.ended);
while(!r.ended){if(r.ground){r.pedal('R',true);r.charge=1;r.pedal('R',false)}r.step();assert(r.age<4)}
// R04: canvas supplies right edge; pickups are positioned beyond it and retained until passed.
r=setup();r.vx=12;r.age=5;r.next=0;r.spawnAhead=()=>310;r.x=2000;r.random=()=>.01;r.funds();
assert.equal(r.pickups.length,1);assert(r.pickups[0].x>=r.x+310);
for(const width of [860,1080,1320])for(const zoom of [1,4,10])for(const next of [zoom*.9,zoom*1.1]){
 const lead=T.spawnLead(width,zoom,next);
 for(const z of [zoom,next])assert(width*.3+lead*z>width+47);
}
console.log('Roadmap R01–R04 regression checks OK');
console.log('Contacts, turns, inventory, rescue, rollback and payout OK')

// R14–R17
r=setup();r.y=1000;r.g[8]=10;r.pedal('L',true);step(r,150);assert(r.completedTurns>=1);r.a=0;r.land();assert(r.flips>=1);
r=setup();r.y=1000;r.collect(2);step(r,601);assert.equal(r.fx[2],0);
for(const k of [2,6,8,11,13]){r=setup();r.collect(k);assert(!r.hits[k]&&!r.fx[k]&&!r.slots.includes(k))}

for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){const r=setup();r.y=1000;r.a=a;r.vx=r.vy=0;r.fx[0]=1;r.airStep();const g=9.81;assert(Math.abs(r.vx-13*Math.cos(a)*T.dt)<1e-8);}
r=setup();r.land();assert(r.landingBoost>0);

// Repeated spring hops on flat terrain must lose speed.
for(const q of [.15,.25,.5,1]){
 const r=setup();r.ground=true;r.vx=20;r.vy=0;r.a=0;r.funds=()=>{};
 let hops=0;while(!r.ended&&r.age<180){
  if(r.ground&&r.vx>.32){r.pedal('R',true);r.charge=q;r.pedal('R',false);hops++}
  r.a=0;r.step();assert(r.vx<=20+1e-8);
 }
 assert(r.ended&&hops>0);
}
console.log('Repeated spring hops lose speed and terminate');
function landing(angle){
 const a=setup();Object.assign(a,{ground:true,vx:25,vy:0,x:20,R:true,charge:1});
 a.pedal('R',false);const budget=a.springBudget,base=a.vx;
 a.vy=-12;a.a=angle;a.airtime=1;a.land();
 return (a.speed**2-(base*(angle===0?.985:.97))**2)/budget
}
assert(Math.abs(landing(0)-.85)<1e-8);
assert(Math.abs(landing(.2)-.40)<1e-8);
assert(landing(.9)<0);
