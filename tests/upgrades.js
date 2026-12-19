const assert=require('node:assert/strict'),T=require('../assets/engine'),legacy=require('./legacy.json');
let data={},storage={getItem:k=>data[k]??null};
assert.deepEqual(T.migrate(storage),T.fresh());
data['trashonaut.v1']=JSON.stringify(legacy);
let s=T.migrate(storage);
for(let k of ['cash','music','fx','total','runs','tips'])assert.equal(s[k],legacy[k]);
assert.equal(s.best+s.clean+s.top+s.alt,0);
assert.deepEqual(s.owned.slice(0,8),legacy.owned);assert.deepEqual(s.gear.slice(0,8),legacy.gear);
assert.equal(s.owned[9],1);assert.equal(s.gear[9],0);
assert.equal(s.history.best,6500);assert.equal(s.world,5);assert(s.badges.includes('Tiefflieger')&&s.badges.includes('Überflieger'));
assert.deepEqual(s.history.finds,[['Diät-Limo',5],['Göttlicher Eingriff',5]]);assert(!s.hits.some(Boolean));
s.cash=42;data['trashonaut.v2.4']=JSON.stringify(s);assert.deepEqual(T.migrate(storage),s);assert.equal(data['trashonaut.v1'],JSON.stringify(legacy));
data={'trashonaut.v2':JSON.stringify({gear:{rotation:4,rotationSetting:2,fire:3,kangaroo:1,magnet:7},cash:123,top:50,clean:7,best:600,badges:['Erste Fahrt']}),'trashonaut.beta.sound':'false'};
s=T.migrate(storage);assert.equal(s.cash,123);assert.equal(s.best,600);assert(!s.fx);assert.equal(s.top,180);
assert.equal(s.gear[8],2);assert.equal(s.owned[8],4);assert.equal(s.gear[10],3);assert.equal(s.gear[15],7);assert.equal(s.gear[9],1);
assert(s.badges.includes('Erste Fahrt'));
for(let i=0;i<T.parts.length;i++)for(let n=1;n<=T.cap(i);n++){
 assert.notEqual(T.value(i,n),T.value(i,n-1));assert(T.cost(n)>T.cost(n-1))
}
assert.equal(T.cost(0),300);
console.log('Installation, 1.x archive, beta upgrades and restart OK')
