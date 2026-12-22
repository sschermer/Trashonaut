'use strict';
// Each row is a surveyed kilometre. Values are signed crest heights in metres.
// The final control points travel with the exported document.
const Track=(()=>{
const surfaces={Beton:1,Schrott:1.13,Sand:1.28,Gummi:.92,Käse:1.05};
const shapes=['Ebene','Hügel','Senke','Rampe','Sprung','Krater','Klippe','Hang'];
const decor=['Reifen','Container','Kran','Fass','Keins'];
const events=['Funde','Ruhe','Item','Gegenwind','Rückenwind','Schutthaufen'];
const plan=[
 [0,2,-3,4,-2,3,5,-4,2,-2],
 [3,-4,6,2,-5,4,-3,7,-4,1],
 [-3,5,4,-6,8,-2,6,-5,3,4],
 [5,-6,2,7,-4,-3,9,-7,4,0],
 [4,8,-5,10,-8,6,-4,9,-6,2],
 [-5,7,3,-8,9,-3,4,-6,10,1],
 [7,-6,9,-8,3,6,-7,11,-4,2],
 [-4,8,-5,6,10,-9,4,7,-3,0]
];
function initial(){
 const modules=plan.flatMap((row,j)=>row.map((v,i)=>{
  const n=j*10+i;
  const type=!v?'Ebene':v<0?(n%2?'Senke':'Krater'):n%5===1?'Sprung':'Hügel';
  return {version:1,type,length:100,height:v,rise:0,peak:.5+(i%3-1)*.08,
   surface:j===2?'Gummi':j===4?'Schrott':n===17||n===57?'Sand':'Beton',
   decor:decor[[1,2,0,3,2,1,3,0][j]],event:[12,26,38,53,66,74].includes(n)?'Item':[24,46,68].includes(n)?'Schutthaufen':n===0?'Ruhe':'Funde',item:n===38?1:0};
 }));
 return {schema:1,id:'schrottplatz',revision:1,physics:{gravity:1,air:1,friction:1},
  sections:[0,500,1000,2000,3000,4000,5000,6500],milestones:[500,1000,2000,3000],portal:5000,finish:8000,modules}
}
function compile(doc){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 check(doc?.schema===1&&doc.id==='schrottplatz'&&Number.isSafeInteger(doc.revision),'Unbekannte Weltversion');
 check(num(doc.physics?.gravity,.01,10)&&num(doc.physics?.air,0,10)&&num(doc.physics?.friction,.01,20),'Physik ungültig');
 check(Array.isArray(doc.modules)&&doc.modules.length>0&&doc.modules.length<=400,'1 bis 400 Module erforderlich');
 check(num(doc.finish,20,40000)&&Number.isInteger(doc.finish)&&num(doc.portal,1,doc.finish),'Portal oder Ziel außerhalb der Strecke');
 check(JSON.stringify(doc.sections)===JSON.stringify([0,500,1000,2000,3000,4000,5000,6500])&&JSON.stringify(doc.milestones)==='[500,1000,2000,3000]','Abschnitte passen nicht zum Schrottplatz');
 const y=new Float64Array(doc.finish*4+1),indices=new Uint16Array(y.length),starts=[],markers=[];
 const smooth=t=>t*t*(3-2*t);
 let x=0,base=0;
 doc.modules.forEach((m,i)=>{
  const label='Modul '+(i+1);
  check(m.version===1&&shapes.includes(m.type)&&Object.keys(surfaces).includes(m.surface)&&decor.includes(m.decor)&&events.includes(m.event),label+' unbekannt');
  check(Number.isInteger(m.length)&&num(m.length,20,500)&&num(m.height,-50,50)&&num(m.rise,-50,50)&&num(m.peak,.15,.85)&&Number.isInteger(m.item)&&num(m.item,0,13),label+' ungültig');
  starts.push(x);
  for(let k=0;k<=4*m.length;k++){
   const t=k/(4*m.length),p=m.peak,u=t<p?t/p:(1-t)/(1-p);
   const v=m.type==='Ebene'||m.type==='Hang'?0:m.type==='Krater'?smooth(Math.min(1,u*1.6)):m.type==='Sprung'?smooth(u*u):m.type==='Klippe'?smooth(Math.min(1,u*2)):m.type==='Rampe'?smooth(u)**1.5:smooth(u);
   const idx=x*4+k;
   y[idx]=base+m.rise*smooth(t)+m.height*v;indices[idx]=i;
   check(idx===0||Math.abs(y[idx]-y[idx-1])<.31,label+' zu steil oder hinter Ziel');
  }
  markers.push({x:x+m.length/2,m});
  x+=m.length;base+=m.rise;
 });
 check(x===doc.finish,'Ziellänge stimmt nicht');
 const pos=x=>Math.max(0,Math.min(y.length-1,4*x)),index=x=>indices[Math.floor(pos(x))];
 function h(x){const a=pos(x),i=Math.floor(a);return y[i]+(a-i)*((y[i+1]??y[i])-y[i])}
 return {doc,starts,markers,index,h,at:x=>doc.modules[index(x)],grip:x=>surfaces[doc.modules[index(x)].surface]*doc.physics.friction}
}
return {initial,compile,official:compile(initial()),surfaces,shapes,decor,events}
})();
if(typeof module!=='undefined')module.exports=Track;
