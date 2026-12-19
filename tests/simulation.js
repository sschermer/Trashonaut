const T=require('../assets/engine'),assert=require('node:assert/strict');
let rows=[];
for(let level of [0,5,10])for(let style of ['idle','items','pilot','spam']){
 let data=[],times=[],hits=0,count=0,timeout=0;
 for(let i=1;i<=100;i++){
  const g=T.parts.map((_,j)=>Math.min(level,T.cap(j)));
  const r=new T.Run(g,Math.imul(i,2751883));r.launch(.95);
  while(!r.ended&&r.age<2400){
   if(style!=='idle'&&style!=='spam'){
    r.slots.forEach((k,i)=>{if(k===0||k===1&&r.speed<6||k===2&&r.vy< -9)r.use(i)});
    if(r.fx[2]&&r.height<2)r.close();
    if(style==='pilot'&&!r.ground){
     let a=T.norm(r.a-r.s(r.x+r.vx*Math.min(.65,r.height/Math.max(1,-r.vy)))+.12*r.w);
     r.pedal('L',a<-.085);r.pedal('R',a>.085)
    }else if(r.ground){r.pedal('L',false);r.pedal('R',false,true)}
   }
   if(style==='spam')r.pedal('R',r.age%.26<.2);
   r.step();assert(Number.isFinite(r.x+r.y+r.a+r.speed))
  }
  if(!r.ended)timeout++;
  data.push(Math.round(r.best));times.push(r.age);hits+=r.hits.reduce((a,b)=>a+b);count+=r.generated
 }
 data.sort((a,b)=>a-b);rows.push({level,style,p10:data[10],median:data[50],p90:data[90],max:data.at(-1),seconds:Math.round(times.reduce((a,b)=>a+b)/100),longest:Math.ceil(Math.max(...times)),collected:count?Math.round(hits/count*100):0,timeout})
}
console.table(rows);assert(!rows.some(r=>r.timeout));assert(rows[8].median>rows[0].median)
