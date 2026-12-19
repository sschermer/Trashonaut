'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
function setup(s=0){
 const r=new T.Run([],81);r.s=()=>s;r.h=x=>Math.tan(s)*x;r.launch(1);
 Object.assign(r,{x:10,y:10*Math.tan(s),vx:20,vy:0,a:s,airtime:1,next:Infinity});return r
}
function step(r,n){while(n--)r.step()}
for(let slope of [0,.34,-.38])for(let sign of [1,-1])for(let angle of [89.9,90,90.1])for(let wraps of [-3,0,4]){
 let r=setup(slope);r.a+=sign*angle*Math.PI/180+wraps*2*Math.PI;r.land();
 assert.equal(r.ended,angle>=90);assert.equal(r.ground,!r.ended)
}
for(let fall of [-5,-16,-35]){
 const r=setup();r.vy=fall;r.land();assert.equal(r.clean,fall>=-16?1:0);assert.equal(r.perfect,fall===-5?1:0);
 if(fall===-5)assert(r.vx>20);else assert(r.vx<20)
}
for(let turns of [-2,-1,-.999,0,.8,1,2])for(let bad of [false,true]){
 const r=setup();r.turn=turns*2*Math.PI;r.a=bad?.9:0;r.land();
 assert.equal(r.flips,bad?0:Math.floor(Math.abs(turns)));assert.equal(r.coins,r.flips*5);
 if(r.flips)assert(r.vx>21.8)
}
for(let v of [0,20]){
 const r=setup(.13);r.vx=v;r.turn=2*Math.PI;r.collect(7);r.collect(7);r.collect(6);r.a+=Math.PI;r.land();
 assert(!r.ended&&!r.ground&&!r.fx[7]&&r.fx[6]&&r.vx>0&&r.vy>0);assert.equal(r.flips,0);
 assert.equal(r.hits[7],1);assert(Math.abs(r.a-.13-Math.PI/9)<1e-9);
 r.a+=Math.PI;r.land();assert(r.ended)
}
let bags=0;
for(let seed=1;seed<=200000;seed++)if(T.kind(T.rng(Math.imul(seed,2751883)))===7)bags++;
console.log('Airbag',bags,'/ 200000');assert(Math.abs(bags-4000)<200);
let r=setup();[0,1,0,2].forEach(k=>r.collect(k));assert.equal(r.temp,5);
r.use(1);assert.deepEqual(r.slots,[0,2,0,null]);r.use(0);r.use(2);assert.deepEqual(r.slots,[null,2,0,null]);
r.collect(1);r.collect(2);r.collect(1);assert.equal(r.slots[3],1);step(r,52);r.use(3);assert.equal(r.slots[3],null);
r.collect(1);r.collect(5);step(r,240);r.collect(5);assert.equal(r.fx[5],8);step(r,359);assert.equal(r.slots[3],1);step(r,1);assert.equal(r.slots[3],null);
r.use(1);assert(r.fx[2]);r.close();assert(!r.fx[2]);
r=setup();r.y=200;r.pedal('R',true);step(r,96);assert(r.w<0&&r.charge===1);
let vy=r.vy;r.pedal('R',false);assert.equal(vy,r.vy);assert(r.w<0);step(r,20);assert(r.w<0);
r.pedal('L',true);step(r,60);assert(r.w>0);r.pedal('R',true);step(r,36);assert(Math.abs(r.w)<.001);
r.a=0;r.vy=-5;r.land();assert(r.ground&&r.charge>0&&!r.stored);r.pedal('R',false);assert(!r.ground&&r.vy>0);
r=setup();r.g[9]=1;r.vy=-7;r.land();assert(r.stored>0);
for(let item of [0,1,2,5,7]){
 r=setup();r.vx=0;r.land();r.charge=.9;r.pedal('R',true);step(r,350);
 assert(!r.ended&&r.still>2.9&&!r.charge);r.pedal('R',false);assert(r.ground);
 r.collect(item);if(item<3)r.use(0);[1,2,1,0].forEach(k=>r.collect(k));
 step(r,9);assert(!r.ended);step(r,1);assert.equal(r.ended,item>=2);
 if(item<2)assert.equal(r.still,0)
}
r=setup(.3);r.ground=true;r.vx=.2;r.vy=.2*Math.tan(.3);step(r,100);assert(r.vx<0&&!r.still&&r.best>r.x);
const s=T.fresh();T.settle(s,r);const cash=s.cash;T.settle(s,r);assert.equal(cash,s.cash);assert.equal(s.total,Math.round(r.best));
r=setup();r.y=.1;r.vy=-190;r.vx=180;r.step();assert(r.ground&&r.y===0);
r=setup();r.vx=0;r.land();r.pickups=[{x:17,y:0,k:1}];r.collect(5);step(r,30);assert.equal(r.hits[1],1);step(r,90);assert.equal(r.hits[1],1);
console.log('Contacts, turns, inventory, rescue, rollback and payout OK')
