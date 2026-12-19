'use strict';
// A little plucked shuffle. The melody, accompaniment and effects are synthesized locally.
const audio=(()=>{
 let ac,music,effects,next=0,beat=0,paused=true;
 function sync(){
  if(!ac)return;
  music.gain.setTargetAtTime(save.music?.22:0,ac.currentTime,.018);
  effects.gain.setTargetAtTime(save.fx?.38:0,ac.currentTime,.01)
 }
 function wake(){
  if(!window.AudioContext)return;
  if(!ac){
   ac=new AudioContext();
   music=ac.createGain();music.connect(ac.destination);
   effects=ac.createGain();effects.connect(ac.destination);sync()
  }
  paused=false;if(ac.state==='suspended')ac.resume().catch(()=>{});
 }
 function sleep(){paused=true;if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}
 function tone(f,h,len,amp,wave='sine',bus=effects,at=ac.currentTime){
  let o=ac.createOscillator(),v=ac.createGain();
  o.type=wave;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(h,at+len);
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(amp,at+.008);
  v.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(v);v.connect(bus);o.start(at);o.stop(at+len+.01)
 }
 function play(id){
  if(!ac||paused||!save.fx)return;
  if(id==='wind'){tone(95,174,.22,.21,'triangle');return}
  if(id.startsWith('tension')){
   const f=[0,196,247,294,392][Number(id.slice(-1))];
   tone(f*.88,f,.12,.19,'triangle');
   if(id==='tension4')tone(784,784,.23,.18);
   return
  }
  if(id==='twang'){
   tone(580,72,.25,.52,'triangle');tone(275,65,.4,.32);
   tone(160,295,.18,.23,'sine',effects,ac.currentTime+.085);return
  }
  const sets={tap:[360,570,.09],item:[710,1200,.18],boost:[75,650,.55],hop:[140,470,.21],land:[106,31,.14],good:[465,930,.23],delay:[410,820,.35],event:[290,650,.46],zone:[344,970,.28],start:[124,620,.43],buy:[688,1376,.2],end:[280,75,.39],record:[523,530,.32]};
  let a=sets[id]||sets.tap;
  tone(...a,.45,'triangle');
  if(['buy','record','event','zone','start'].includes(id)) [0,4,7,12].forEach((n,j)=>{
   let f=(id==='record'?392:294)*2**(n/12);
   tone(f,f,.21,.23,'sine',effects,ac.currentTime+.09*j)
  })
 }
 function tick(){
  if(!ac||paused||!save.music||ac.state!=='running')return;
  next=max(next,ac.currentTime);
  while(next<ac.currentTime+.10){
   let i=beat%16,bar=floor(beat/16)%8,root=[0,5,0,7,9,5,7,0][bar];
   let f=130.813*2**(root/12),third=root===9?3:4;
   if(i%4===0)tone(f*(i===8?1.5:1),f*.98,.29,.45,'triangle',music,next);
   if(i%4===2)for(let note of [third,7,12]){
    let freq=f*2**(note/12);tone(freq,freq,.12,.105,'triangle',music,next)
   }
   if(i%4===0)tone(i%8===0?142:260,52,.12,.32,'sine',music,next);
   let n=(bar%2?[7,-1,third,0,-1,-1,7,-1,12,-1,-1,9,7,-1,-1,-1]:[0,-1,third,-1,7,-1,12,7,-1,third,-1,7,9,-1,7,-1])[i];
   if(n>=0){let hz=2*f*2**(n/12);tone(hz,hz*.995,.26,.24,'sine',music,next)}
   next+=i%2?.119:.164;beat++
  }
 }
 return {tick,wake,sleep,sync,play}
})();
