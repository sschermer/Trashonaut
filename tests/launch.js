'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
for(const [time,level] of [[0,0],[.35,1],[.6,2],[.86,3],[1.1,4],[1.32,3],[1.6,2],[1.9,1],[2.2,0]])
 for(const cycle of [0,1,7])assert.equal(T.grade(T.tension(time+2.2*cycle)),level);
for(const level of [0,2,5,8,10])for(const pull of [0,.1,.25,.5,.75,1]){
 const r=new T.Run(Array(8).fill(level),81);r.launch(pull);
 assert(Math.abs(r.speed-36*(1+.145*level)*pull*(pull===1?1.05:1))<1e-8);
}
for(let seed=0;seed<100;seed++){const r=new T.Run([],seed);r.launch(0);for(let n=0;n<120&&!r.ended;n++)r.step();assert(r.ended&&r.best===0&&r.x===0)}
console.log('Continuous launch, zero speed and upgrade scaling OK')

for(let i=0;i<=100;i++){const r=new T.Run([],81);r.launch(i/100);assert(Math.abs(r.speed-36*i/100*(i===100?1.05:1))<1e-8)}
