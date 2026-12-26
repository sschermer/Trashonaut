'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine'),Track=require('../assets/track');
const a=new T.Run([],1),b=new T.Run([],999);
const exported=JSON.stringify(Track.initial());
const imported=Track.compile(JSON.parse(exported));
assert.equal(JSON.stringify(imported.doc),exported);
for(let x=0;x<=9100;x+=.25){
 assert.equal(a.h(x),b.h(x));assert.equal(imported.h(x),a.h(x));
 assert(Number.isFinite(a.s(x)));assert(Math.abs(a.s(x))<.9);
}
for(const k of ['version','length','surface','type','item','event','height']){
 const invalid=Track.initial();invalid.modules[0][k]=null;
 assert.throws(()=>Track.compile(invalid))
}
const s=T.fresh();
a.best=7999.9;T.settle(s,a);assert.equal(s.moonUnlocked,false);
b.launch(1);b.x=7999.99;b.y=100;b.step();assert(!b.ended&&b.best>=8000&&!b.ground);
T.settle(s,b);assert.equal(s.moonUnlocked,true);
const finish=new T.Run([],1);finish.launch(1);finish.x=9099.99;finish.y=100;finish.step();
assert.equal(finish.best,9100);assert(finish.ended);
const old=T.fresh();old.best=5100;old.moonUnlocked=true;
assert(T.migrate({getItem:()=>JSON.stringify(old)}).moonUnlocked);
console.log('Fixed geometry, JSON, airborne portal and finish OK')

for(const physics of [{gravity:.01,air:0,friction:.01},{gravity:10,air:10,friction:20},{gravity:1,air:1,friction:3.5}]){const d=Track.initial();d.physics=physics;const tr=Track.compile(JSON.parse(JSON.stringify(d)));assert.deepEqual(tr.doc.physics,physics);assert.equal(tr.grip(0),physics.friction);const run=new T.Run([],1,()=>{},tr);assert.equal(run.track,tr);}
for(const mark of Track.official.markers.filter(m=>m.deck)){
 const {x,deck}=mark;
 const r=new T.Run([],1);r.launch(1);
 Object.assign(r,{x,y:deck.top+.5,vx:15,vy:-90,a:0});
 r.step();assert.equal(r.platform,deck);assert(r.ground);
 Object.assign(r,{platform:null,ground:false,y:deck.top-2.1,vy:40});
 r.step();assert(r.vy<0&&r.y<=deck.top-2);
 Object.assign(r,{y:r.h(x)+1,vy:0});r.step();assert(r.y<deck.top-2&&r.vx>0)
}
const legacyGear=T.fresh();legacyGear.cash=23;legacyGear.owned[12]=2;legacyGear.owned[16]=1;
function reload(s){return T.migrate({getItem:()=>JSON.stringify(s)})}
assert.equal(reload(reload(legacyGear)).cash,23+2*T.cost(0)+T.cost(1));
