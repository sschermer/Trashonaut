'use strict';
// A fixed time step keeps launch, suspension and item checks independent of refresh rate.
const T = (() => {
const {abs,min,max,sin,cos,sqrt,floor,PI}=Math, clamp=(n,a,b)=>max(a,min(b,n))
const districts=[
 [0,'Vorstadt','Hier wachen die Nachbarn.','#58cfe9','#ffedb9','#74c966','#377d64'],
 [360,'Gewerbepark','Jetzt auch sonntags geschlossen.','#62c3f5','#ffe6ab','#e5ad50','#b36943'],
 [740,'Landluft','Ein Duft mit Herkunftsnachweis.','#68d5de','#fff5a9','#a8cf3e','#53884e'],
 [1210,'Innenstadt','Noch 12 km bis zum Parkplatz.','#ff9883','#ffdf9a','#db8683','#874f66'],
 [1750,'Alpen','Bitte nur den markierten Absturz benutzen.','#77abe8','#f6f7ff','#efffff','#5c9bbb'],
 [2390,'Sperrgebiet','Das hier hast du nie gesehen.','#4c8da7','#ffcf80','#aebe56','#476252'],
 [3110,'Raumhafen','Abflug an Tonne 3.','#764ca2','#f99976','#fa9460','#904456'],
 [3940,'Stratosphäre','Sehr gute Aussicht. Dünne Ausreden.','#27245e','#c582f3','#dcbeff','#8367c1'],
 [4870,'Orbit','Weltraumschrott bitte trennen.','#101635','#5547a2','#aaa8d9','#554882'],
 [5900,'Parallelwelt','Hier entsorgt der Müll die Menschen.','#2c175f','#ff66ac','#60f5cd','#4761a0']
];
const parts=[
 ['Katapult','Mehr Startschub','Weckglas-Gummi','Einmachgummi XL','Garagentor auf Krawall','Schleudersitz vom Sperrmüll','Kommunales Katapult','CERN für Kleinteile'],
 ['Räder','Weniger Rollverlust','Eiernde Rollen','Geklaute Einkaufsrollen','Bürostuhl Sport','Sommerreifen im Winter','Formel Pfand','Schweben auf Rezept'],
 ['Federung','Mehr Rücksprung','Alte Matratze','Sofa mit Vorgeschichte','Toasterfedern','Hüpfburg im Kleinformat','Känguru mit TÜV','Raumzeit auf Raten'],
 ['Deckel','Länger gleiten','Klappdeckel','Einkaufstüte','Schirm vom Fundbüro','Flügel aus Bauschaum','Taube mit Pilotenschein','Engelsflügel, gebraucht'],
 ['Karosserie','Weniger Luftwiderstand','Restmüll Standard','Panzertape de luxe','Spoiler vom Mofa','Tiefergelegter Deckelrand','Tarnkappentonne','Bestochene Luftmoleküle'],
 ['Antrieb','Stärkerer Doppeltipp','Kalte Luft','Föhn vom Campingplatz','Frisierter Laubbläser','Turbine mit Restgarantie','Rückstoß der Bürokratie','Privater Sonnenwind'],
 ['Speicher','Schneller neuer Schub','Taschenbatterie','Powerbank vom Wühltisch','Aal im Einmachglas','Mehrwegblitz','Kaffee intravenös','Blitz mit Dauerauftrag'],
 ['Stabilisator','Sanftere Landungen','Guter Wille','Drahtkleiderbügel','Wasserwaage mit WLAN','Libelle im Schichtdienst','Gyros ohne Zwiebeln','Schutzengel auf Abruf']
];
// name, punchline, effect, fraction per pickup, illustration
const items=[
 ['Beamtenkaffee','Wird nach Eingang bearbeitet.','delay',.007,'cup'],
 ['Diät-Limo','Jetzt mit weniger Schwerkraft.','lift',.005,'can'],
 ['Dienstreise','Die Strecke geht auf Spesen.','range',.005,'case'],
 ['Rückenwind aus der Dose','Kann Spuren von Bohnen enthalten.','speed',.006,'can'],
 ['Pfandmagnet','Zieht auch entfernte Verwandte an.','magnet',.004,'mag'],
 ['Bausparvertrag','Der hat sich langsam gelohnt.','range',.003,'house'],
 ['Montagsmotivation','Kurz da. Schon wieder weg.','speed',.004,'bolt'],
 ['Luftgitarre','Solo in Auf-Dur.','lift',.006,'note'],
 ['Steuerrückzahlung','Wir haben uns zu deinen Gunsten verrechnet.','charge',.005,'coin'],
 ['Homöopathisches Benzin','Ein Tropfen auf drei Tankstellen.','range',.001,'drop'],
 ['Überstunden','Du darfst länger bleiben.','charge',.005,'clock'],
 ['Heißluft aus Berlin','Die Rede trägt noch eine Weile.','lift',.005,'mic'],
 ['Katerfrühstück','Macht die Dose wieder flott.','speed',.005,'fish'],
 ['Kleingedrucktes','Bindet alles im Umkreis.','magnet',.005,'case'],
 ['Ersatzblitz','Nur bei Stromausfall einstecken.','charge',.006,'bolt'],
 ['Reisekostenantrag','Zwei Meter hin, drei zurückerstattet.','delay',.007,'case'],
 ['Falscher Fünfziger','Echt anziehend für Sammler.','magnet',.004,'coin'],
 ['Behördenballon','Endlich mal ein Aufstieg.','lift',.006,'balloon']
];
const events=[
 ['Abfuhr erteilt','Zu wertvoll für den Restmüll.','truck'],
 ['Fliegender Wechsel','Der Storch liefert jetzt kontaktlos.','bird'],
 ['Amt für Aufwind','Ihre Flugbahn wurde rückwirkend genehmigt.','stamp'],
 ['Blitzmeldung','Unbekanntes Pfandobjekt gesichtet.','news'],
 ['Göttlicher Eingriff','Die Hand von oben hat sich verklickt.','cursor'],
 ['Fremdabholung','Zu frech. Erde bekommt ihn zurück.','ufo'],
 ['Abspann','Regie und Stunts: ein Waschbär.','credits'],
 ['Bitverlust','Die anderen Pixel sind im Urlaub.','bits']
];
const fx={delay:'Schub nach 2 s',lift:'3 s Auftrieb',range:'Mehr Reichweite',speed:'2 s Rückenwind',magnet:'5 s Magnet',charge:'Kürzere Ladezeit'};
const badges=[
 ['Dienst nach Vorschrift','Nach dem Start nichts tun',s=>s.idle],
 ['Dosenöffner','10 Fundstücke mitnehmen',s=>s.hits.reduce((a,b)=>a+b,0)>=10],
 ['Tiefflieger','Drei gute Landungen in einer Fahrt',s=>s.clean>=3],
 ['Überflieger','30 m über dem Boden',s=>s.alt>=30],
 ['Fahrtenbuch','10 Fahrten abschließen',s=>s.runs>=10],
 ['Tonnenweise PS','Ein Bauteil auf Stufe 10',s=>s.owned.includes(10)],
 ['Ortsunkundig','Alle zehn Welten erreichen',s=>s.best>=5900],
 ['Fundbüro','Alle 18 Fundstücke entdecken',s=>s.hits.slice(0,18).every(Boolean)],
 ['Augenzeuge','Alle 8 Sonderfälle erleben',s=>s.hits.slice(18).every(Boolean)],
 ['Fernverkehr','100 km insgesamt fahren',s=>s.total>=100000],
 ['Vollausstattung','Alle 80 Stufen kaufen',s=>s.owned.every(x=>x===10)],
 ['Unzustellbar','7.250 m in einer Fahrt',s=>s.best>=7250]
];
function fresh(){return {best:0,cash:0,runs:0,total:0,clean:0,alt:0,top:0,idle:false,owned:Array(8).fill(0),gear:Array(8).fill(0),hits:Array(26).fill(0),music:true,fx:true,tips:true}}
const cost=lv=>Math.round((55+lv*31+lv*lv*7)/5)*5;
const partName=(i,l)=>parts[i][2+Math.ceil(l/2)];
const gain=(i,l)=>[52,51,50,51,54,49,49,50][i]+l*5;
function base(g){return g.reduce((n,l,i)=>n+l*gain(i,0)+l*(l-1)*2.5,265)}
function zone(x){let z=0;while(z<9&&x>=districts[z+1][0])z++;return z}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function terrain(x){
 return 5.2*sin(x*.081)+3.4*sin(.039*x+2.7)+1.4*sin(.145*x+.8)+1.2*sin(.016*x);
}
const slope=x=>(terrain(x+.1)-terrain(x-.1))*5;
// One complete sweep takes 2.2 s. Timing is in seconds, independent of frame rate.
const limits=Object.freeze([.25,.5,.7,.86]);
function tension(seconds){
 const phase=(max(0,seconds)%2.2)/1.1;
 return 1-abs(1-phase)
}
function grade(pull){
 let level=0;
 while(level<limits.length&&pull>=limits[level])level++;
 return level
}
const dt=1/120;
class Run{
 constructor(gear,seed,emit=()=>{}){
  let b=base(gear);
  Object.assign(this,{g:[...gear],seed,emit,b,x:0,y:terrain(0),age:0,vy:21+gear[0]*.85,v:0,rolling:false,tilt:.6,
   stock:b,grade:0,launchBonus:0,launched:false,bonus:0,skill:0,clean:0,alt:0,top:0,charge:1,held:false,inputs:0,
   glide:0,comp:0,magnet:0,lift:0,wind:0,timer:0,delayed:0,heat:0,chain:0,airtime:0,lastZone:0,ended:false,
   pickups:[],scenes:[],hits:Array(26).fill(0),index:0,sceneIndex:0});
  let r=rng(seed);
  for(let x=30;x<b*1.35;x+=(24+34*r())*(1+sqrt(b/265)*.28)){
   this.pickups.push({x,y:terrain(x)+3+r()*(11+gear[0]),id:floor(r()*items.length),taken:false})
  }
  for(let x=125+r()*60;x<b*1.35;x+=265+r()*330+sqrt(b)*3){
   this.scenes.push({x,id:floor(r()*8)})
  }
 }
 launch(pull){
  if(this.launched||this.age>0)return;
  this.launched=true;
  this.grade=grade(pull);
  this.launchBonus=this.b*this.grade/100;
  this.stock+=this.launchBonus
 }
 get h(){return max(0,this.y-terrain(this.x))}
 pay(amount,field,cap){
  const n=max(0,min(amount,this.b*cap-this[field]));this.stock+=n;this[field]+=n;return n;
 }
 reward(ratio){return this.pay(this.b*ratio,'bonus',.05)}
 talent(amount){return this.pay(amount,'skill',.24)}
 item(p){
  const [name,joke,type,k]=items[p.id];
  p.taken=true;this.hits[p.id]++;
  if(type==='magnet')this.magnet=5;
  if(type==='lift')this.lift=3;
  if(type==='speed')this.wind=2;
  if(type==='charge')this.charge=min(1,this.charge+.4);
  if(type==='delay'){this.timer=2;this.delayed+=k}
  else this.reward(k);
  this.emit('item',p.id)
 }
 down(){this.held=true;this.inputs++}
 up(){
  this.held=false;
  if(this.rolling&&this.comp>.3){
   let a=slope(this.x);
   this.vy=min(43,this.v*a+(8+this.g[2]*.55)*this.comp);
   this.rolling=false;
   if(a>.12){this.talent(min(this.b*.009,6)*this.comp);this.emit('good','Absprung!')}
   else this.emit('hop')
  }
  this.comp=0
 }
 boost(){
  if(this.charge<1||this.ended)return;
  this.inputs++;this.charge=0;this.heat=1.1;
  this.vy=clamp(this.vy+9+this.g[5]*.55,9,24);this.rolling=false;
  this.talent(min(this.b*.034,9+this.g[5]*1.65)*(this.h<5?1.13:.88));this.emit('boost')
 }
 step(){
  if(this.ended)return;
  const g=this.g,d=dt;
  this.age+=d;
  for(let t of ['magnet','lift','wind','heat'])if(this[t]>0)this[t]=max(0,this[t]-d);
  if(this.timer>0&&(this.timer-=d)<=0){
    this.reward(this.delayed);this.delayed=0;this.wind=1.7;this.emit('delay')
  }
  this.charge=min(1,this.charge+d/(10.5-g[6]*.56));
  let a=slope(this.x),ground=this.rolling,cruise=14.2+sqrt(this.b)*.52+g[0]*.48;
  // Keep the opening trajectory identical. The band extends the coast
  // before the final slowdown without changing early collisions or pickups.
  let speed=cruise*(.97+.19*clamp((this.stock-this.launchBonus)/this.b,0,1)-terrain(this.x)*.011);
  if(ground)speed*=1+.011*g[1]-.19*a;
  else speed*=1+.007*g[4];
  speed*=min(1,sqrt(max(0,this.stock)/(24+this.b*.025))+.055);
  if(this.heat>0)speed*=1.35+g[5]*.015;
  if(this.wind>0)speed*=1.08;
  if(this.age<1)speed*=1.24-this.age*.24;
  let gliding=this.held&&!ground;
  this.glide+=((gliding?1:0)-this.glide)*.14;
  speed*=1-this.glide*.105;
  this.v+= (speed-this.v)*(this.age===d?1:.06);
  const dx=min(this.stock,this.v*d);
  this.x+=dx;this.stock-=dx;
  const y=terrain(this.x),s=slope(this.x);
  if(ground){
   this.comp=clamp(this.comp+(this.held?2:-4)*d,0,1);
   this.y=y;this.vy=s*this.v;
   if(!this.held&&a>s&&this.v*this.v*(a-s)/max(dx,.01)>20&&a>.03){
    this.vy=min(39,this.vy+2+g[2]*.25);this.rolling=false
   }
  }else{
   this.airtime+=d;
   const fall=this.vy<0;
   let gravity=22-(this.lift>0?4:0);
   if(gliding){
    if(fall){
     gravity*=.42-g[3]*.012;
     this.vy=max(this.vy,-(9-g[3]*.35));
     this.talent(dx*(.124-.004*g[3])*(this.glide>.96?.94:1.13));
    }else gravity*=1.34
   }
   this.vy-=gravity*d;this.y+=this.vy*d;
   if(this.y<=y){
    const impact=max(0,s*this.v-this.vy);
    const nice=this.airtime>.42&&s<-.08&&impact<17+g[7]*1.2;
    this.y=y;
    if(nice){
     this.clean++;this.chain++;this.talent(min(7,this.b*.012));this.emit('good','Sanft gelandet!')
    }else if(this.airtime>.45){this.chain=0;this.emit('land',impact)}
    let bounce=min(14,impact*(.28+g[2]*.022)*(this.held?.42:1));
    this.rolling=bounce<4.2||nice;
    this.vy=this.rolling?s*this.v:clamp(s*this.v+bounce,-25,43);
    this.airtime=0
   }
  }
  const tilt=Math.atan2(this.vy,max(6,this.v));
  this.tilt+=(tilt-this.tilt)*(.08+g[7]*.006);
  this.alt=max(this.alt,this.h);this.top=max(this.top,this.v);
  let z=zone(this.x);if(z!==this.lastZone){this.lastZone=z;this.emit('zone',z)}
  while(this.pickups[this.index]?.x<this.x-18)this.index++;
  for(let i=this.index;i<this.pickups.length&&this.pickups[i].x<this.x+18;i++){
   let p=this.pickups[i];
   if(!p.taken&&Math.hypot(p.x-this.x,p.y-this.y-3)<(this.magnet>0?17:5.25))this.item(p)
  }
  let ev=this.scenes[this.sceneIndex];
  if(ev&&this.x>=ev.x){
   this.sceneIndex++;this.hits[items.length+ev.id]++;this.reward(.006);this.emit('event',ev.id)
  }
  if(this.stock<.00001){this.stock=0;this.ended=true}
 }
}
function settle(s,r){
 const distance=Math.round(r.x),record=distance>s.best,firstWorld=s.best<5900&&distance>=5900;
 const before=badges.map(b=>!!b[2](s));
 s.runs++;s.idle=s.idle||(r.ended&&r.inputs===0);s.best=max(s.best,distance);s.total+=distance;
 s.alt=max(s.alt,Math.round(r.alt));s.top=max(s.top,Math.round(r.top*3.6));s.clean=max(s.clean,r.clean);
 r.hits.forEach((v,i)=>s.hits[i]+=v);
 const awards=badges.filter((b,i)=>!before[i]&&b[2](s));
 let payout=(r.ended?40:0)+Math.round(distance*.071)+r.clean*2+(record&&r.ended?15:0)+awards.length*25;
 s.cash+=payout;
 return {distance,record,payout,awards,firstWorld}
}
return {Run,limits,tension,grade,terrain,slope,zone,dt,districts,items,events,parts,fx,partName,cost,gain,base,badges,settle,fresh,clamp,rng}
})();
if(typeof module!=='undefined')module.exports=T;
