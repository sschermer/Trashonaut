'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
const s=T.fresh();
assert.equal(T.items.length,14);
assert.equal(T.tech.reduce((n,m)=>n+m.prices.length,0),18);
const old=T.fresh();delete old.special;old.hits=[1,2,3,4,5,6,7,8,9];old.milestoneBest=3400;old.cash=8100;
const read=o=>T.migrate({getItem:k=>k==='trashonaut.v2.4'?JSON.stringify(o):null});
const upgraded=read(old);
assert.deepEqual(upgraded.hits,[...old.hits,0,0,0,0,0]);assert.equal(upgraded.cash,8100);
for(const [i,m] of T.tech.entries()){
 s.milestoneBest=m.at-.1;s.cash=999999;assert(!T.purchase(s,i));
 s.milestoneBest=m.at;s.cash=m.prices[0]-1;assert(!T.purchase(s,i));
 s.cash=999999;
 for(const cost of m.prices){const before=s.cash;assert(T.purchase(s,i));assert.equal(s.cash,before-cost)}
 assert(!T.purchase(s,i))
}
assert.deepEqual(s.special.slots,[1,0,2]);assert(!T.equip(s,3,0));assert(T.equip(s,3,2));assert(T.equip(s,3,1));
assert.deepEqual(s.special.slots,[1,3,-1]);T.equip(s,0,2);
assert.deepEqual(read(s).special,s.special);
function run(state=s){
 const r=new T.Run([],22,()=>{},undefined,state.special);r.launch(1);
 r.h=()=>0;r.s=()=>0;r.next=Infinity;r.x=20;r.y=1;r.airtime=1;r.vx=20;r.vy=-6;r.a=.8;return r
}
const base=run(T.fresh()),soft=run(),pad=run();pad.collect(9);
for(const r of [base,soft,pad])r.land();
assert(Math.abs(20-soft.vx-(20-base.vx)*.75)<1e-8);
assert(Math.abs(20-pad.vx-(20-soft.vx)*.5)<1e-8);assert(!pad.fx[9]);
assert.equal(soft.rolling(),.8);soft.collect(12);assert(Math.abs(soft.rolling()-.28)<1e-8);
soft.pedal('R',true);soft.charge=1;soft.pedal('R',false);assert.equal(soft.vy,8.5);
const good=run();good.a=.55;good.land();assert.equal(good.clean,1);
const sticker=run();sticker.collect(11);sticker.land();assert.equal(sticker.perfect,1);assert(!sticker.fx[11]);
const crash=run();crash.collect(11);crash.a=Math.PI;crash.land();assert(crash.ended);
T.equip(s,2,0);
for(const k of [10,13]){
 const r=run();r.ground=true;r.y=r.vx=r.vy=r.a=0;r.still=2.95;
 r.collect(k);assert.equal(r.slots[0],k);r.use(0);assert(r.fx[k]);r.step();assert(!r.still&&r.vx>0);
 assert.equal(r.boost,1.2);
 for(let i=0;i<200;i++)r.step();assert.equal(r.fx[k],0)
}
s.special.levels[2]=2;assert.equal(run().boost,1.08);T.equip(s,2,-1);assert.equal(run().boost,1);
console.log('18 levels, economy, loadout, legacy save, landings and five new items OK')
const hash=require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(require.resolve('../assets/track'))).digest('hex');
assert.equal(hash,'c27f02e1047b5dfb88f1e98ff28d8d585c39e3ec912562c3e2ab596870f934c8');
