'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine'),Track=require('../assets/track');
const a=new T.Run([],1),b=new T.Run([],999);
const exported=JSON.stringify(Track.initial());
const imported=Track.compile(JSON.parse(exported));
assert.equal(JSON.stringify(imported.doc),exported);
for(let x=0;x<=8000;x+=.25){
 assert.equal(a.h(x),b.h(x));assert.equal(imported.h(x),a.h(x));
 assert(Number.isFinite(a.s(x)));assert(Math.abs(a.s(x))<.9);
}
for(const k of ['version','length','surface','type','item','event','height']){
 const invalid=Track.initial();invalid.modules[0][k]=null;
 assert.throws(()=>Track.compile(invalid))
}
const s=T.fresh();
a.best=4999.9;T.settle(s,a);assert.equal(s.moonUnlocked,false);
b.launch(1);b.x=4999.99;b.y=100;b.step();assert(!b.ended&&b.best>=5000&&!b.ground);
T.settle(s,b);assert.equal(s.moonUnlocked,true);
const finish=new T.Run([],1);finish.launch(1);finish.x=7999.99;finish.y=100;finish.step();
assert.equal(finish.best,8000);assert(finish.ended);
const old=T.fresh();old.best=5100;old.moonUnlocked=true;
assert(T.migrate({getItem:()=>JSON.stringify(old)}).moonUnlocked);
console.log('Fixed geometry, JSON, airborne portal and finish OK')

for(const physics of [{gravity:.01,air:0,friction:.01},{gravity:10,air:10,friction:20},{gravity:1,air:1,friction:3.5}]){const d=Track.initial();d.physics=physics;const tr=Track.compile(JSON.parse(JSON.stringify(d)));assert.deepEqual(tr.doc.physics,physics);assert.equal(tr.grip(0),physics.friction);const run=new T.Run([],1,()=>{},tr);assert.equal(run.track,tr);}
