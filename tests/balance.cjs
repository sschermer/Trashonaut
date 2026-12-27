// node tests/balance.cjs 100   (5 loadouts x 6 policies x 100 seeds)
// Output per policy: mean total / mean first flight / finishes / nonstop finishes.
const T=require(process.env.ENGINE||'../assets/engine'),assert=require('node:assert/strict')
function run(f,style,seed){
 const gear=T.parts.map((_,i)=>Math.round(T.cap(i)*f))
 const r=new T.Run(gear,seed)
 r.launch(.9+.1*((seed*37)%11)/10)
 let first=null,charge=0,tick=0
 while(!r.ended&&r.age<600){
  if(style!=='idle'&&tick++%6===0){
   const landing=r.height<4&&r.vy<0
   const aim=landing?r.s(r.x+r.vx*.12):style==='fly'?.16:style==='mix'?(r.height>12?-.18:.07):0
   const delta=T.norm(aim-r.a)
   r.thrust=style==='fly'||(style==='mix'&&r.vx<39&&r.height<14)
   r.pedal('L',!r.ground&&delta>.04)
   if(r.ground){
    if(!r.R)charge=style==='mini'?.2:style==='jump'?1:style==='mix'&&r.vx>5&&
     (r.s(r.x+10)>.05||r.vx<28||r.track.at(r.x+10).event==='Schlamm')?.64:0
    r.pedal('R',charge>r.charge,!charge)
   }else r.pedal('R',delta<-.04,true)
   if(r.vx<24)r.slots.forEach((k,i)=>{if(k!=null&&(k!==10||r.ground))r.use(i)})
  }
  r.step()
  if(r.firstContact)first??=r.x
 }
 assert(Number.isFinite(r.best));if(!r.ended)console.error('timeout',f,style,r.x,r.vx,r.vy,r.ground)
 return [r.best,first??r.best]
}
const n=+(process.argv[2]||5)
for(const f of [0,.25,.5,.75,1]){
 const out=[]
 for(const mode of ['idle','roll','mini','jump','fly','mix']){
  let sum=0,air=0,wins=0,nonstop=0
  for(let i=1;i<=n;i++){
   const [x,y]=run(f,mode,i*7919)
   sum+=x;air+=y;nonstop+=y>=9100;wins+=x>=9100
  }
  out.push(mode+' '+Math.round(sum/n)+'/'+Math.round(air/n)+'/'+wins+"/"+nonstop)
 }
 console.log(f,...out)
}
