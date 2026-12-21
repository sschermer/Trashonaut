'use strict';
// A separate wind-up and recoil keep the clock, pickups and boost idle until release.
let pull=0, firedAt=null, drawSince=null, bandTier=-1;
function start(track=Track.official){
 go('launch');report=null;burst=[];messages=[];tag=null;bestPassed=false;
 r=new T.Run(save.gear,Math.floor(Math.random()*4294967296),eventMsg,track,save.special);
 r.nextGoal=T.nextMilestone(save.milestoneBest||0);zoom=9;camY=r.y;pull=0;firedAt=drawSince=null;bandTier=-1
}
function windUp(time){
 if(firedAt!==null)return;
 drawSince=time;pull=0;bandTier=0;audio.play('wind')
}
function releaseBand(time){
 if(drawSince===null||firedAt!==null)return;
 pull=Math.round(T.tension((time-drawSince)/1000)*100)/100;
 drawSince=null;firedAt=t;
 r.launch(pull);audio.play('twang');go('play');fade=0;
 tag={label:r.grade?grades[r.grade]:'Abflug!',tm:0};
 shower(r.grade===4?gold:cream,r.grade===4?25:10,true);audio.play('start')
}
function unhook(){
 if(firedAt===null){drawSince=null;pull=0;bandTier=-1}
}
const grades=['Noch locker …','Ordentlich!','Gut!','Sehr gut!','Perfekt!'];
function animateLaunch(){
 if(drawSince!==null){
  pull=T.tension((performance.now()-drawSince)/1000);
  const tier=T.grade(pull);
  if(tier>bandTier)audio.play('tension'+tier);
  bandTier=tier
 }
}
function launchBlend(){
 if(firedAt===null)return state==='launch'?0:1;
 const u=clamp((t-firedAt)/.65,0,1);return u*u*(3-2*u)
}
function launchOffset(){return -W*.12*pull}
function drawLaunchFork(origin,curve,z){
 const k=z/18,post=origin+38*k,base=curve(post),tint=r.g[0]?metal[ceil(r.g[0]/2)]:'#e49853';
 if(post< -160*k||post>W+160*k)return;
 for(const side of [-1,1]){
  const x=post+side*35*k,y=base-(side<0?145:175)*k;
  line(post,base,x,y,ink,27*k);line(post,base,x,y,tint,19*k);
  const q=launchBlend(),tail=origin+launchOffset()*(1-q)-30*k;
  const ty=curve(origin)-45*k;
  line(x,y,tail+(post-tail)*q,ty+(base-155*k-ty)*q,ink,13*k);
  line(x,y,tail+(post-tail)*q,ty+(base-155*k-ty)*q,orange,8*k)
 }
}
function launcher(){
 const ready=drawSince!==null,tier=T.grade(pull),perfect=tier===4,lv=r.g[0];
 playfield();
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
