'use strict';
// A separate wind-up and recoil keep the clock, pickups and boost idle until release.
let pull=0, firedAt=null, drawSince=null, bandTier=-1;
function start(){
 go('launch');report=null;burst=[];messages=[];tag=null;bestPassed=false;
 r=new T.Run(save.gear,Math.floor(Math.random()*4294967296),eventMsg);
 r.nextGoal=T.nextMilestone(save.milestoneBest||0);zoom=9;camY=r.y;pull=0;firedAt=drawSince=null;bandTier=-1
}
function windUp(time){
 if(firedAt!==null)return;
 drawSince=time;pull=0;bandTier=0;audio.play('wind')
}
function releaseBand(time){
 if(drawSince===null||firedAt!==null)return;
 pull=T.tension((time-drawSince)/1000);
 drawSince=null;firedAt=t;
 r.launch(pull);audio.play('twang')
}
function unhook(){
 if(firedAt===null){drawSince=null;pull=0;bandTier=-1}
}
const grades=['Noch locker …','Ordentlich!','Gut!','Sehr gut!','Perfekt!'];
function recoilDuration(){return r.grade===4?.46:.28}
function animateLaunch(){
 if(drawSince!==null){
  pull=T.tension((performance.now()-drawSince)/1000);
  const tier=T.grade(pull);
  if(tier>bandTier)audio.play('tension'+tier);
  bandTier=tier
 }
 if(firedAt!==null&&t-firedAt>=recoilDuration()){
  go('play');fade=0;
  tag={label:r.grade?grades[r.grade]:'Abflug!',tm:0};
  shower(r.grade===4?gold:cream,r.grade===4?25:10,true);audio.play('start')
 }
}
function launcher(){
 const fired=firedAt!==null,ready=drawSince!==null;
 const phase=fired?clamp((t-firedAt)/recoilDuration(),0,1):0;
 const tier=T.grade(pull),perfect=tier===4,lv=r.g[0],hardware=ceil(lv/2);
 const tint=hardware?metal[hardware]:'#e49853',rubber=perfect?aqua:orange;
 // Follow the cradle through the fork, then pull the camera back to racing scale.
 const slide=clamp((phase-.27)/.73,0,1),ease=slide*slide*(3-2*slide);
 const snap=sin(min(1,phase/.7)*PI/2)**2;
 const rx=W*.30,post=W*.455*(1-ease)+(rx-68)*ease,k=1-.519*ease;
 const stretch=pull*(1-snap);
 const x=post-W*(.086+.15*pull)*(1-snap)+68*snap;
 const y=337+47*stretch+36*ease-25*sin(PI*snap);
 const tilt=-.08-.155*stretch-.358*snap;
 const shake=ready?sin(t*52)*pull**5*2:0;
 sky(0,0,357);
 const curve=u=>(420+8*sin(u*.008))*(1-ease)+(375+(r.y-r.h((u-rx)/zoom))*zoom)*ease;
 road(0,-rx*ease,curve);
 const baseY=curve(post);
 oval(post,baseY,103*k,12*k,'#15243860');
 // A reinforced fork, with a different finish and extra clamps for upgraded launchers.
 function beam(x1,y1,x2,y2){
  line(x1,y1,x2,y2,ink,34*k);line(x1,y1,x2,y2,tint,25*k);
  line(x1-6*k,y1,x2-6*k,y2,'#fff7c77a',5*k)
 }
 function fork(side){
  const u=post+side*45*k,v=baseY-(side<0?153:185)*k;
  beam(post,baseY-52*k,u,v);
  at(u,v,k);box(-19,-18,38,53,8,ink);box(-14,-12,28,40,4,'#58697d');
  for(let i=0;i<2+floor(hardware/2);i++)line(-15,22-i*8,15,22-i*8,gold,4);
  end();return [u,v]
 }
 function band([a,b],behind){
  const free=clamp((phase-.45)/.25,0,1);
  const tail=x-54*k+shake,ty=y-49*k;
  const u=tail+(post-tail)*free+18*k*sin(free*PI);
  const v=ty+(baseY-166*k-ty)*free;
  line(a,b,u,v,ink,18*k);line(a,b,u,v,behind?'#ae4135':rubber,11*k);
  line(a,b-2*k,u,v-2*k,'#fff5b480',3*k);
  oval(a,b,10*k,10*k,cream,ink,3*k);oval(a,b,4*k,4*k,ink)
 }
 beam(post,baseY,post,baseY-55*k);
 band(fork(1),true);
 const near=fork(-1);
 at(post,baseY,k);box(-76,-16,152,24,7,ink);box(-69,-12,138,13,4,tint);
 for(let i=-1;i<=1;i++)oval(i*52,-6,4,4,ink);end();
 racer(x+shake,y,k,tilt,r.g,0,false,(fired||pull>.76)?1:0,0,sin(t*5)*1.5);
 flightRig(x+shake,y,k,tilt,r.wing,r.drive,fired&&r.engineLeft>0);
 band(near,false);
 if(perfect){
  for(let j=0;j<6;j++)glint(x+cos(j*1.13)*121*k,y-116*k+sin(j*1.13)*124*k,8+sin(t*10+j)*3);
 }
 if(fired){
  if(phase>.25){
   at(W*.69,203-66*phase,.75+.35*sin(phase*PI),-.13);
   text(perfect?'PLÖÖÖNG!':'PLÖNG!',0,0,61,perfect?gold:cream,'center',320,ink,9);end()
  }
  return
 }
 button(23,18,57,47,'',back,cream,0,(x,y)=>arrow(x,y,-1));
 box(92,20,260,44,16,ink);text('Stufe '+lv+'   /   '+T.partName(0,lv),222,43,20,cream,'center',232);
 const w=min(462,W*.419),u=W*.748-w/2,mid=u+w/2;
 box(u,101,w,249,21,ink);
 box(u,95,w,249,21,cream,ink,4);
 text(ready?grades[tier]:'Gummiband',mid,141,37,ink,'center',w-44);
 text(ready?'Je weiter rechts, desto schneller':'Zeitpunkt bestimmt die Geschwindigkeit',mid,181,21,'#156451');
 const left=u+25,span=w-50;
 box(left-4,212,span+8,43,12,ink);
 const edges=[0,...T.limits,1];
 for(let j=0;j<5;j++){
  const a=left+span*edges[j],width=span*(edges[j+1]-edges[j]);
  box(a,216,width-2,35,6,['#ccd5dd','#ff9365','#ffc04b',gold,aqua][j]);
  if(j===4)star(a+width/2-1,233,10,cream);

 }
 at(left+pull*span,233);box(-4,-24,8,48,3,cream,ink,3);
 p('M-11 -34 H11 L0 -20Z',ink,ink,2);end();
 text(perfect?'Jetzt loslassen!':'Im grünen Feld loslassen!',mid,299,25,ink,'center',w-32);
 box(W/2-243,457,486,56,19,perfect?aqua:gold,ink,4);
 text(ready?(perfect?'Mehr hält das Gummi nicht aus!':'Halten, bis der Zeiger im Grün ist'):'Zum Spannen gedrückt halten',W/2,486,26,ink)
}

