'use strict';
const assert=require('node:assert/strict'),T=require('../assets/engine');
for(const [x,p] of [[0,0],[250,250],[500,500],[1000,1500],[2000,4500],[5000,18000],[10000,53000],[12000,73000]])assert.equal(T.distancePay(x),p);
assert.equal(T.milestoneSum(0,1000),1850);assert.equal(T.milestoneSum(1000,1000),0);assert.equal(T.milestoneSum(1000,2500),2000);
assert.equal(T.mult(0),1);assert.equal(T.mult(5),2);assert.equal(T.mult(10),4);
for(const [x,z] of [[0,0],[500,1],[1000,2],[2000,3],[3000,4],[4000,5],[5000,6],[6500,7],[10000,8],[20000,8]])assert.equal(T.zone(x),z);
assert.equal(T.stage(Array(17).fill(0)),0);assert.equal(T.stage(T.parts.map((_,i)=>T.cap(i))),5);
const r=new T.Run([],1);for(const d of [500,1000,2000,3500,5000,7500,10000])assert(Math.abs(r.h(d-.001)-r.h(d+.001))<.1);
let old=T.fresh();old.best=1100;old.cash=500;old.world=4;delete old.milestoneBest;let data={'trashonaut.v2.4':JSON.stringify(old)};
const s=T.migrate({getItem:k=>data[k]||null});assert.equal(s.cash,500);assert.equal(s.world,2);assert.equal(s.milestoneBest,1100);
const run=new T.Run([],11);run.best=2500;run.lastZone=T.zone(run.best);run.ended=true;
const report=T.settle(s,run);assert.equal(report.milestoneCoins,2000);assert.equal(report.distanceCoins,6500);let cash=s.cash;
assert.equal(T.settle(s,run),report);assert.equal(s.cash,cash);
const run2=new T.Run([],12);run2.best=2500;run2.lastZone=T.zone(run2.best);assert.equal(T.settle(s,run2).milestoneCoins,0);
console.log('Economy, migration, milestones, eight zones and development stages OK');

old.hits=Array(8).fill(1);data['trashonaut.v2.4']=JSON.stringify(old);assert.equal(T.migrate({getItem:k=>data[k]||null}).hits.length,14);
