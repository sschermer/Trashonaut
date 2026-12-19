// Pair each equipment change with identical item seeds on either side.
const assert=require("node:assert/strict");
const T=require("../assets/engine");
const seeds=[768212,89172645,1712765432,101432134,95123855,502831];
function mean(g,active){
 let sum=0;
 for(const seed of seeds){
  const r=new T.Run(g,seed);
  while(!r.ended){
   if(active){
    r.held=!r.rolling&&r.vy<0;
    if(r.charge===1) r.boost()
   }
   r.step()
  }
  sum+=r.x
 }
 return sum/seeds.length
}
for(const active of [false,true]){
 let prices=[],g=Array(8).fill(0),last=mean(g,active),worst=1000,best=0;
 for(let l=0;l<10;l++)for(let i=0;i<8;i++){
  prices.push(T.cost(g[i]++));
  const n=mean(g,active),delta=n-last;
  if(delta<=0)console.log(T.parts[i][0],l+1,delta);
  worst=Math.min(delta,worst);best=Math.max(delta,best);
  last=n
 }
 console.log(active?"With input":"Autonomous", "mean improvement per stage from",worst.toFixed(1),"to",best.toFixed(1),"m. Total cost",prices.reduce((a,b)=>a+b));
 assert(worst>0)
}
