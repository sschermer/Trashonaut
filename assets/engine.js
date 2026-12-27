'use strict';
// A fixed time step keeps launch, suspension and item checks independent of refresh rate.
const T = (() => {
const {abs,min,max,sin,cos,sqrt,floor,PI}=Math, clamp=(n,a,b)=>max(a,min(b,n))
const tracks=typeof module!=='undefined'?require('./track'):Track;
const districts=[
 [0,'Schrottplatz','Hier beginnt die Reise.','#58cfe9','#ffedb9','#74c966','#377d64'],
 [500,'Altreifenlager','Bitte sortenrein landen.','#75cfde','#fff5bc','#d5ba68','#7e8757'],
 [1000,'Containerstraße','Zweite Chance für erste Fehler.','#80cbe7','#fceabe','#66c1a8','#407974'],
 [2000,'Autopresse','Hier ruht der Grip.','#fab679','#ffeabe','#879195','#465367'],
 [3000,'Förderbandanlage','Letzte Schicht.','#e69d76','#ffdea0','#d49463','#855849'],
 [4000,'Schrottberge','Gipfel aus Altmetall.','#af8391','#ffc080','#d27642','#733f40'],
 [5000,'Krananlage','Weiter zum Käsemond!','#785897','#f99976','#fa9460','#904456'],
 [6500,'Hochofen','Noch 1.500 m bis zum Feierabend.','#403366','#ed93ac','#60f5cd','#4761a0'],[8000,'Ehrenrunde','Hinter dem Portal!','#615196','#ffd28b','#5ce5ba','#284e67']
];
const parts=[
 ['Katapult','Mehr Startschub','Weckglas-Gummi','Einmachgummi XL','Garagentor auf Krawall','Schleudersitz vom Sperrmüll','Kommunales Katapult','CERN für Kleinteile'],
 ['Räder','Weniger Rollverlust','Eiernde Rollen','Geklaute Einkaufsrollen','Bürostuhl Sport','Sommerreifen im Winter','Formel Pfand','Schweben auf Rezept'],
 ['Federung','Stärkerer Absprung','Alte Matratze','Sofa mit Vorgeschichte','Toasterfedern','Hüpfburg im Kleinformat','Sprungbrett XL','Raumzeit auf Raten'],
 ['Deckel','Weniger Luftwiderstand im Sinkflug','Klappdeckel','Einkaufstüte','Schirm vom Fundbüro','Flügel aus Bauschaum','Taube mit Pilotenschein','Engelsflügel, gebraucht'],
 ['Karosserie','Weniger Luftwiderstand','Restmüll Standard','Panzertape de luxe','Spoiler vom Mofa','Tiefergelegter Deckelrand','Tarnkappentonne','Bestochene Luftmoleküle'],
 ['Antrieb','Mehr Schub und bessere Rückgewinnung','Kalte Luft','Föhn vom Campingplatz','Frisierter Laubbläser','Turbine mit Restgarantie','Rückstoß der Bürokratie','Privater Sonnenwind'],
 ['Speicher','Mehr Energie für den Absprung','Taschenbatterie','Powerbank vom Wühltisch','Aal im Einmachglas','Mehrwegblitz','Kaffee intravenös','Blitz mit Dauerauftrag'],
 ['Stabilisator','Mehr Dämpfung beim Aufsetzen','Guter Wille','Drahtkleiderbügel','Wasserwaage mit WLAN','Libelle im Schichtdienst','Gyros ohne Zwiebeln','Schutzengel auf Abruf']
];
const archiveNames='Beamtenkaffee|Diät-Limo|Dienstreise|Rückenwind aus der Dose|Pfandmagnet|Bausparvertrag|Montagsmotivation|Luftgitarre|Steuerrückzahlung|Homöopathisches Benzin|Überstunden|Heißluft aus Berlin|Katerfrühstück|Kleingedrucktes|Ersatzblitz|Reisekostenantrag|Falscher Fünfziger|Behördenballon'.split('|');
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
archiveNames.push(...events.map(e=>e[0]));
const items=[
 ['Brandschutzbeauftragter','Für die sachgemäße Verwendung fehlt uns leider die Zeit.','Lenkbarer Schub','Löscher'],
 ['Rohrfrei','Beseitigt Verstopfungen und Bodenkontakt.','Senkrechter Druckstoß','Rohrfrei'],
 ['Schlechtwetterversicherung','Schäden durch unsachgemäße Erdannäherung ausgeschlossen.','Bremst den Fall für 5 Sekunden','Schirm'],
 ['Strom vom Nachbarn','Solange er seine Rechnung bezahlt.','Sofort schneller','Strom'],
 ['Heiße Luft aus Berlin','Seit Jahrzehnten in ausreichender Menge verfügbar.','Auftrieb','Ballon'],
 ['Pfandbeauftragter','Andere sehen Müll. Du siehst Altersvorsorge.','Zieht Funde an','Magnet'],
 ['Bandscheibenvorfall','Von neun von zehn Orthopäden abgelehnt.','Federt die nächste Landung ab','Federn'],
 ['Rundum-sorglos-Paket','Für den Fall der Fälle.','Rettet einmal bei Kopflandung','Airbag'],
 ['Flummi','Die Erdanziehung hat kurz Urlaub.','Nächster Aufprall wird zum Rückprall','Flummi'],
 ['Oma Ernas Matratze','Nur sonntags frisch bezogen.','Halbiert den nächsten unsauberen Landeverlust','Matratze'],
 ['Pfandflaschenrakete','Einweg mit Rückstoß.','1,6 s Bodenschub bis zum Absprung','Rakete'],
 ['TÜV-Plakette','Bis zur nächsten Bodenprobe gültig.','Nächste aufrechte Landung zählt als perfekt','TÜV'],
 ['Schmierseife','Sauber bis in die Radlager.','6 Sekunden 65 % weniger Rollwiderstand','Seife'],
 ['Druckbetankter Müllsack','Vorsicht beim Zuknoten.','Sofortiger Schub nach vorn und oben','Drucksack']
];
parts.push(['Rotation','Schneller drehen · mit ± dosieren'],['Känguru mit TÜV','Speichert Aufprallkraft bis zum Sprung'],
 ...items.slice(0,7).map((v,i)=>[v[3],['Längerer Schub','Kräftigerer Druckstoß','Langsamer sinken','Stärkerer Stromstoß','Längerer Auftrieb','Größerer Fangradius','Stärkerer Rücksprung'][i]]));
// Append only: existing installed upgrades and item IDs remain unchanged.
const WING=17, DRIVE=18;
const wings=[
 ['Keine Tragflächen',0,0,0],
 ['Pappflügel',1,50,.05],['Regenschirmflügel',2,45,.08],
 ['Sperrholzflügel',3,40,.09],['Segelflugtragflächen',5,35,.12],
 ['Aluminiumtragflächen',7,30,.10],['Carbontragflächen',10,25,.07]
]; // name, nominal glide ratio, half-lift reference km/h, relative mass
const drives=[
 ['Kein Flugantrieb',0,0,0,0,''],['Zwei Brieftauben',5,4,4,.04,'Navigation ohne Gewähr.'],
 ['Gänsegespann',7,5,6,.10,'Laut und erstaunlich ausdauernd.'],
 ['Akkuschrauberpropeller',7,0,7,.10,'18 Volt Selbstüberschätzung.'],
 ['Rasenmähermotor',14,0,8,.12,'Nicht während der Mittagsruhe.'],
 ['Flugzeugpropeller',18,0,10,.15,'TÜV-Termin noch offen.'],
 ['Düsentriebwerk',22,0,8,.18,'Verbrauch auf Anfrage.'],
 ['Ausrangierte Rakete',34,0,5,.20,'Rückgabe ausgeschlossen.']
]; // name, forward acceleration, body-up acceleration, seconds, relative mass, quip
parts.push(['Tragflächen','Dauerhaft · für jeden Sprung'],['Flugantrieb','Schub in der Luft halten']);
const cap=i=>i===12||i===16?0:i===WING?wings.length-1:i===DRIVE?drives.length-1:i===9?1:10;
const unlocked=(s,i)=>cap(i)>0&&(i!==DRIVE||s.owned[WING]>0);
const flightGear=g=>[clamp(g[WING]||0,0,cap(WING)),g[WING]?clamp(g[DRIVE]||0,0,cap(DRIVE)):0];
function flightValue(i,l){
 if(i===WING){const [,ratio,speed,mass]=wings[l];return l? 'Gleitklasse '+ratio+':1 · ½ bei '+speed+' km/h · +'+Math.round(mass*100)+'% Masse':'Kein Auftrieb'}
 const [,push,lift,duration,mass]=drives[l];return l? (lift?push+' vor / '+lift+' auf':push+' vor')+' m/s² · '+duration+' s · +'+Math.round(mass*100)+'% Masse':'Kein Schub'
}

const value=(i,l)=>i>=WING?flightValue(i,l):[
 (36*(1+.145*l)).toFixed(1)+' m/s', (1.55/mult(l)).toFixed(2)+' m/s² Rollverlust',
 (7+.85*l).toFixed(1)+' m/s Federziel', (100/mult(l)).toFixed(0)+' % Sinkwiderstand',(100/mult(l)).toFixed(0)+' % Luftwiderstand',
 '+'+(5*(mult(l)-1)).toFixed(1)+' % Landeschub', (100+1.8*l).toFixed(0)+' % Federkraft',(100/mult(l)).toFixed(0)+' % Aufprallhärte',
 (3/(1+.2*l)).toFixed(2)+' s pro Salto',l?'Speicher aktiv':'Ohne Speicher',
 (3+.2*l).toFixed(2)+' s', (17+l)+' m/s', (3.8-.1*l).toFixed(1)+' m/s Sinktempo',
 '+'+(11+l)+' m/s',(5+.1*l).toFixed(1)+' s', (17+2*l)+' m', (15+l)+' m/s'
][i].replace('.',',');
const badges=[
 ['Dienst nach Vorschrift','Nach dem Start nichts tun',s=>s.idle],
 ['Dosenöffner','10 Fundstücke mitnehmen',s=>s.hits.reduce((a,b)=>a+b,0)>=10],
 ['Tiefflieger','Drei gute Landungen in einer Fahrt',s=>s.clean>=3],
 ['Überflieger','30 m über dem Boden',s=>s.alt>=30],
 ['Fahrtenbuch','10 Fahrten abschließen',s=>s.runs>=10],
 ['Tonnenweise PS','Ein Bauteil auf Stufe 10',s=>s.owned.includes(10)],
 ['Ortsunkundig','Alle Schrottplatzabschnitte erreichen',s=>s.world>=districts.length-1],
 ['Fundbüro','Alle 9 Fundstücke entdecken',s=>activeItems.every(i=>s.hits[i])],
 ['Augenzeuge','Einen Airbag auslösen',s=>s.rescues>0],
 ['Fernverkehr','100 km insgesamt fahren',s=>s.total>=100000],
 ['Vollausstattung','Alle 80 Stufen kaufen',s=>s.owned.slice(0,8).every(x=>x===10)],
 ['Unzustellbar','7.250 m in einer Fahrt',s=>s.best>=7250]
];
const legacyCost=lv=>Math.round((300*Math.pow(1.72,lv))/5)*5;
const cost=lv=>[200,350,575,950,1550,2600,4450,7750,13400,22600,38000][lv];
const mult=lv=>Math.pow(4,lv/10);
const stages=['Schrottkiste','Bastlerkarre','Schrottmobil','Schrottrakete','Trashonaut','Ultimate Trashonaut'];
const stage=owned=>Math.min(5,Math.floor(5*owned.slice(0,WING).reduce((a,b)=>a+b,0)/141));
const totalLevels=parts.reduce((sum,_,i)=>sum+cap(i),0);
const milestones=[100,250,500,1000,2000,3500,5000,7500,10000];
function nextMilestone(best){return milestones.find(v=>v>best)||Math.max(15000,(Math.floor(best/5000)+1)*5000)}
function distancePay(d){let total=0,last=0;for(const [end,rate] of [[500,1],[1000,2],[2000,3],[3500,4],[5000,5],[7500,6],[10000,8],[Infinity,10]]){let segment=Math.max(0,Math.min(d,end)-last);total+=segment*rate;last=end;if(d<=end)break}return Math.round(total)}
function milestoneSum(oldBest,newBest){let n=nextMilestone(oldBest),sum=0;while(n<=newBest){sum+=n;n=nextMilestone(n)}return sum}
const partName=(i,l)=>i===WING?wings[l][0]:i===DRIVE?drives[l][0]:parts[i][2+Math.ceil(l/2)]||parts[i][0];
function zone(x){let z=0;while(z<districts.length-1&&x>=districts[z+1][0])z++;return z}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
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
const TAU=2*PI,rad=PI/180,gravity=19;
const norm=a=>Math.atan2(sin(a),cos(a));
const spawnLead=(width,z,nextZ)=>(width*.70+48)/min(z,nextZ);
const sockets=['Flug','Fahrwerk','Universal'];
const tech=[
 {name:'Schwiegermutter-Federung',at:500,slot:1,prices:[750,2000,5250,12000,28000],effect:l=>'Aufprallverlust −'+5*l+' % · Sprung −'+3*l+' %',hint:'Schont das Tempo bei unsauberen Landungen.'},
 {name:'TÜV-Verweigerer',at:1000,slot:0,prices:[2250,5000,10500,22500],effect:l=>'Landetoleranz +'+2*l+'°',hint:'Mehr Spielraum für gute Landungen. Kopf bleibt Kopf.'},
 {name:'Pfandflaschen-Turbolader',at:2000,slot:0,prices:[6500,13000,23000,40000,70000],effect:l=>'Schub +'+4*l+' %',hint:'Verstärkt Löscher und Bodenrakete.'},
 {name:'Rennsport-Mülltonne',at:3000,slot:1,prices:[11000,21000,36000,58000],effect:l=>'Rollwiderstand −'+5*l+' %',hint:'Rollt länger. Die Bremse bleibt unverändert.'}
];
const techFresh=()=>({owned:[0,0,0,0],levels:[0,0,0,0],slots:[-1,-1,-1]});
const unlockedTech=(s,i)=>max(s.milestoneBest||0,s.history?.best||0)>=tech[i].at;
function equip(s,i,j){
 const a=s.special;
 if(!tech[i]||!a.owned[i]||![tech[i].slot,2,-1].includes(j))return false;
 a.slots=a.slots.map(v=>v===i?-1:v);
 if(j>=0)a.slots[j]=i;
 return true
}
function purchase(s,i){
 const a=s.special,price=tech[i]?.prices[a.owned[i]];
 if(price==null||s.cash<price||!unlockedTech(s,i))return false;
 s.cash-=price;a.levels[i]=++a.owned[i];
 if(!a.slots.includes(i)){
  const preferred=tech[i].slot;
  if(a.slots[preferred]<0)equip(s,i,preferred);
  else if(a.slots[2]<0)equip(s,i,2)
 }
 return true
}
const manual=k=>[0,1,10].includes(k);
const activeItems=[0,1,3,4,5,7,9,10,12];
// One draw per candidate. Unassigned probability deliberately leaves a gap.
function kind(random){
 let p=random();
 for(const [id,weight] of [[7,2],[0,7],[1,7],[3,6],[4,7],[5,8],[9,9],[10,7],[12,10]])
  if((p-=weight/100)<0)return id;
 return -1
}
class Run{
 constructor(gear,seed,emit=()=>{},track=tracks.official,special=techFresh()){
  this.mods=tech.map((m,i)=>special.slots.includes(i)?clamp(special.levels[i],0,min(special.owned[i],m.prices.length)):0);
  this.boost=1+.04*this.mods[2];
  const g=parts.map((_,i)=>gear[i]||0);
  this.track=track;
  this.marker=0;this.rollStart=null;this.lastFuel=0;this.slowTime=0;this.thrust=false;this.platform=null;this.lastHook=null;
  Object.assign(this,{g,seed,emit,x:0,y:this.h(0),vx:0,vy:0,a:.43,w:0,ground:false,launched:false,
   age:0,grade:0,airtime:0,turn:0,completedTurns:0,inputs:0,L:false,R:false,charge:0,stored:0,still:0,springBudget:0,springFlight:false,
   ended:false,reason:'Fahrt abgebrochen',best:0,alt:0,top:0,clean:0,perfect:0,landingBoost:0,landings:0,
   flips:0,coins:0,rescues:0,impact:0,error:0,lastZone:0,revisions:[0,0,0,0],slots:[null,null,null,null],temp:0,
   hits:Array(items.length).fill(0),pickups:[],generated:0,random:rng(seed),frontier:0,fx:Array(items.length).fill(0),
   duration:[3+.2*g[10],.42,5,.56,5+.1*g[14],8,Infinity,Infinity,Infinity,Infinity,1.6,Infinity,6,.45],bagFlash:0,squash:0});
  const [wing,drive]=flightGear(g);
  Object.assign(this,{wing,drive,flightActive:false,engineLeft:0,detach:null,firstContact:false});
  this.next=2+2*this.random()
 }
 h(x){return this.platform?this.platform.top:this.track.h(x)}
 s(x){const h=.04;return Math.atan((this.h(x+h)-this.h(x-h))/(2*h))}
 get speed(){return Math.hypot(this.vx,this.vy)}
 get height(){return max(0,this.y-this.h(this.x))}
 launch(pull){
  if(this.launched)return;
  this.a=max(.30,this.s(0)+.06);this.launched=true;this.grade=grade(Math.round(clamp(pull,0,1)*100)/100);
  pull=Math.round(clamp(pull,0,1)*100)/100;
  const mass=1+wings[this.wing][3]+drives[this.drive][4];
  const v=36*(1+.145*this.g[0])*pull*(pull===1?1.05:1)/sqrt(mass);
  this.flightActive=this.wing>0&&pull>0;
  this.engineLeft=this.flightActive?drives[this.drive][3]:0;
  this.pull=clamp(pull,0,1);
  this.vx=v*cos(this.a);this.vy=v*sin(this.a);this.top=abs(this.vx);
  if(this.pull===0){this.a=this.s(this.x);this.ground=true;this.noLaunch=true}
 }
 pedal(side,on,cancel=false){
  if(this.ended||!this.launched||this[side]===on)return;
  if(this.noLaunch)return;
  this[side]=on;if(on)this.inputs++;
  if(!this.ground&&this.L===this.R)this.w=0;
  if(side!=='R'||on)return;
  const q=this.charge;this.charge=0;
  if(cancel||!this.ground||q<.12)return;
  // The spring supplies a small base impulse. Higher jumps consume forward kinetic energy.
  const target=(7+.85*this.g[2])*q*(1+.018*this.g[6])*(1-.03*this.mods[0]);
  // Twice the specific energy (m²/s²). Pay 5 J/kg per jump, capped near rest.
  const v=this.speed,available=v*v-min(10,.35*v*v),energy=min(available*.65,target*target*.85);
  this.springBudget=energy;
  const j=sqrt((4*q)**2+energy+(this.stored*q)**2);
  this.roll(Math.sign(this.vx)*sqrt(max(0,available-energy)),this.a);
  this.fx[10]=0;this.stored=0;this.vx-=j*sin(this.a);this.vy+=j*cos(this.a);this.springFlight=true;this.platform=null;
  if(v<.65&&!this.still)this.still=dt;
  this.ground=false;this.emit('hop','Feder los!')
 }
 collect(k){
  if(this.ended||!activeItems.includes(k))return;
  if(k===7&&this.fx[7]){this.emit('lost',k);return}
  this.hits[k]++;
  if(manual(k)){
   let i=this.slots.indexOf(null);if(i<0){i=3;this.emit('lost',this.slots[3])}
   this.revisions[i]++;this.slots[i]=k;if(i===3)this.temp=5
  }else{
   this.fx[k]=this.duration[k];
   if(k===3){
    const j=(11+this.g[13])*clamp(1-this.speed/52,0,1);
    if(this.ground)this.roll(Math.sign(this.vx||1)*(this.speed+j),this.a);
    else this.vx+=Math.sign(this.vx||1)*j
   }
   if(k===4){this.ground=false;this.platform=null}
  }
  this.emit('item',k)
 }
 locked(k){return k!=null&&this.fx[k]>0}
 use(i){
  const k=this.slots[i];
  if(k===10&&!this.ground){this.emit("soft","Rakete nur am Boden");return}
  if(!manual(k)||this.ended||this.locked(k))return;
  this.inputs++;this.fx[k]=this.duration[k];this.revisions[i]++;this.slots[i]=null;
  if(k===1){this.platform=null;this.vy+=17+this.g[11];this.ground=false;this.still=0}
  if(k===10)this.still=0;
  if(i<3&&this.slots[3]!=null){this.slots[i]=this.slots[3];this.slots[3]=null}
  this.temp=0;this.emit('use',k)
 }
 roll(v,s){this.vx=v*cos(s);this.vy=v*sin(s);this.a=s}
 land(){
  this.firstContact=true;
  const spring=this.springFlight,flightTime=this.airtime;
  const s=this.s(this.x),e=abs(norm(this.a-s)),n=max(0,this.vx*sin(s)-this.vy*cos(s));
  let v=this.vx*cos(s)+this.vy*sin(s);
  this.impact=n;this.error=e;this.y=this.h(this.x);
  const turns=this.completedTurns+floor((abs(this.turn)+1e-9)/TAU),real=this.airtime>.24;
  this.completedTurns=0;
  this.airtime=this.turn=this.w=0;this.springFlight=false;

  if(e>=PI/2-1e-12){
   if(!this.fx[7]){this.ended=true;this.reason='Kopflandung · '+Math.round(e/rad)+'°';this.emit('crash',this.reason);return}
   this.fx[7]=0;this.bagFlash=.66;this.rescues++;this.a=s+20*rad;
   this.vx=this.speed<.1?8:this.vx*.6;this.vy=5+max(0,this.vx*Math.tan(s));
   this.platform=null;this.ground=false;this.emit('bag','Airbag!');return
  }
  const hard=n/mult(this.g[7]),perfect=e<=8*rad,good=perfect||e<=(25+2*this.mods[1])*rad&&hard<=16;
  const eligible=real&&this.x>this.frontier+4;
  let recovered=0;
  if(real){
   const incoming=v;
   this.flips+=turns;this.coins+=5*turns;
   this.landings++;this.squash=good?.45:1;
   if(good&&eligible){
    this.clean++;if(perfect){this.perfect++;this.landingBoost=.65}
    
    const scale=clamp((n-5)/7,0,1)*clamp((flightTime-.35)/.65,0,1);
    const base=abs(v)*(perfect?.985:.97);
    const desired=abs(v)*(perfect?.13/(1+(abs(v)/35)**2):0)+min(abs(v),36)*.03*(mult(this.g[5])-1)+turns*4;
    const limit=sqrt(base*base+.35*n*n);
    // Only the invested part can come back, once. Exclude free spring impulse.
    if(spring)recovered=min(this.springBudget,n*n)*(perfect?.85+.01*this.g[5]:.40+.015*this.g[5]);
    v=Math.sign(v||1)*(spring?sqrt(base*base+recovered):min(base+scale*desired,limit))
   }else if(good)v*=.97;
   else v*=clamp(.97-e*.66-hard*.012,0,.72);
   if(!good&&abs(v)<abs(incoming)){
    const pad=this.fx[9]?.5:1;
    v=incoming+(v-incoming)*(1-.05*this.mods[0])*pad;
    if(this.fx[9]){this.fx[9]=0;this.emit('off',9)}
   }
   const label=good?(turns&&eligible?turns+'× Salto · +'+5*turns+' P':perfect?'TÜV bestanden!':'Gut gelandet!'):
    e>60*rad?'Achse im Urlaub!':'Das war die Bandscheibe!';
   this.emit(good?(perfect||turns&&eligible?'good':'soft'):'land',label);
   this.frontier=max(this.x,this.frontier)
  }else v*=.997;
  this.springBudget=0;
  if(this.g[9]&&real)this.stored=min(10,sqrt(max(0,n*n-recovered))*.45);
  this.roll(v,s);this.ground=true;
 }
 rolling(){return (1-.05*this.mods[3])*(this.fx[12]?.35:1)/mult(this.g[1])}
 groundStep(){
  const surface=this.track.at(this.x).event;
  const s=this.a,ice=this.platform?this.track.doc.physics.friction:this.track.grip(this.x)*(surface==='Öl'?.15:surface==='Schlamm'?1.65:1),friction=ice*(1.55*this.rolling()+(this.L&&!this.still?14*mult(this.g[1]):0));
  let v=this.vx*cos(s)+this.vy*sin(s);
  const grav=gravity*this.track.doc.physics.gravity;
  v+=(-grav*sin(s)-.0012/mult(this.g[4])*v*abs(v)-Math.sign(v)*.009/mult(this.g[4])*max(0,abs(v)-18)**2+((surface==='Förderband'&&v<42?13:0)+(this.fx[0]?16:0)+(this.fx[10]?19:0))*this.boost)*dt;
  v=Math.sign(v)*max(0,abs(v)-friction*dt);
  const dx=v*cos(s)*dt,x=this.x+dx,ns=this.s(x);
  if(this.platform&&!this.track.deck(x)){
   this.platform=null;this.ground=false;return
  }
  if(dx&&v*v*(ns-s)*cos(s)/dx < -grav*cos(s)-.2){
   this.ground=false;return
  }
  this.x=x;this.y=this.h(x);this.roll(v,ns)
 }
 // Density follows clearance gradually so a cliff cannot switch lift abruptly.
 get density(){return 1/(1+(this.height/42)**1.65)}
 flightForce(g){
  if(!this.flightActive)return [0,0];
  const [,ratio,minimum,wingMass]=wings[this.wing], [,push,up,,driveMass]=drives[this.drive];
  const speed=this.speed,mass=1+wingMass+driveMass, flow=Math.atan2(this.vy,this.vx);
  // Smooth pitch steering. Lift turns velocity without doing work.
  const forward=max(0,this.vx),ref=minimum/3.6;
  const glide=forward*forward/(forward*forward+ref*ref);
  const pitch=sin(this.a),upright=.5+.5*cos(this.a);
  const steering=1.65*pitch+.16*Math.tanh(6*pitch)-.85*sin(flow);
  const wingUse=this.springFlight?clamp(this.height/4+max(0,pitch)*4+(this.thrust&&this.engineLeft>0?1:0),0,1):1;
  const lift=wingUse*this.density*this.track.doc.physics.air*g*glide*upright*max(0,.80+.012*this.wing+steering);
  const resistance=lift/(ratio*2.35)+wingUse*(g*glide*(.08*max(0,pitch)**2+.2*(1-upright))+wingMass*.025*speed);
  let ax=-sin(flow)*lift-cos(flow)*resistance,ay=cos(flow)*lift-sin(flow)*resistance;
  if(this.thrust&&this.engineLeft>0){
   const fraction=min(1,this.engineLeft/dt);
   // Power falls at high airspeed rather than introducing an unlimited speed source.
   const throttle=Math.sqrt(this.density)*clamp(1-speed/(90+12*this.g[0]),0,1)*fraction/mass;
   // Birds help counter sink, rather than pulling the nose into a vertical climb.
   const birdLift=up*clamp(-this.vy/5,0,1);
   ax+=push*cos(this.a)*throttle;
   ay+=(push*sin(this.a)+birdLift)*throttle;
   this.engineLeft=max(0,this.engineLeft-dt);
   if(this.engineLeft<1e-8){this.engineLeft=0;this.emit('engineOff','Flugantrieb erschöpft!')}
  }
  return [ax,ay]
 }
 airStep(){
  const target=(Number(this.L)-Number(this.R))*TAU*(1+.2*this.g[8])/3;
  this.w=target?this.w+(target-this.w)*dt*10:0;
  this.a+=this.w*dt;this.turn+=this.w*dt;this.airtime+=dt;
  while(abs(this.turn)>=TAU){this.completedTurns++;this.turn-=Math.sign(this.turn)*TAU;this.emit('good',this.completedTurns+'× Salto!')}
  const dragBase=(.6+.4*this.density)*this.track.doc.physics.air*.0012/mult(this.g[4])*(this.vy<0?1/mult(this.g[3]):1),drag=dragBase*this.speed;
  const verticalDrag=this.springFlight?dragBase*abs(this.vy):drag;
  const g=gravity*this.track.doc.physics.gravity;
  const [ax,ay]=this.flightForce(g);
  const fastDrag=this.firstContact&&!this.flightActive?Math.sign(this.vx)*.009*max(0,abs(this.vx)-18)**2:0;
  const wind=this.track.at(this.x).event;
  const center=this.track.markers[this.track.index(this.x)].x;
  const field=clamp(1-this.height/26,0,1);
  const gust=wind==='Ventilator'?12*field:wind==='Magnetkran'?clamp(center-this.x,-9,9)*field:wind==='Rückenwind'?3:wind==='Gegenwind'?-3:0;
  this.vx+=(gust+((this.fx[0]?13*cos(this.a):0) )*this.boost-drag*this.vx+ax-fastDrag)*dt;
  this.vy+=((this.fx[0]?13*this.boost*sin(this.a):0)+ay+(wind==='Aufwind'?23:wind==='Magnetkran'?13:0)*field+(this.fx[4]?21.5-2.2*max(0,this.vy):0)-g-verticalDrag*this.vy)*dt;
  const steps=Math.ceil(max(1,this.speed*dt/.32));
  for(let i=0;i<steps;i++){
   const oldY=this.y,oldX=this.x;this.x+=this.vx*dt/steps;this.y+=this.vy*dt/steps;
   const deck=this.track.deck(this.x);
   if(deck){
    if(oldY>=deck.top&&this.y<=deck.top&&this.vy<=0){this.platform=deck;this.land();break}
    if(this.y>deck.top-2&&this.y<deck.top){
     this.y=deck.top-2;this.vy=-abs(this.vy)*.25;
     if(oldY<=deck.top-2||!this.track.deck(oldX)){this.vx*=.8;this.emit('clang','Träger · Tempo −20 %')}
    }
   }
   if(this.y<=this.h(this.x)&&this.vy<=this.vx*Math.tan(this.s(this.x))){this.land();break}
  }
 }
 funds(){
  if(this.age>=this.next&&!this.still&&this.x>=this.best-.5&&this.vx>2){
   const f=this.random,k=kind(f),x=this.x+max(9,this.vx*1.03,this.spawnAhead?this.spawnAhead():90);
   const y=max(this.h(x)+1.2,this.ground?this.h(x):this.y+this.vy-9.5)+(f()<.65?0:4+f()*5);
   if(k>=0&&x<this.track.doc.finish&&this.track.at(x).event==='Funde'&&(x>=2000||!manual(k))){this.pickups.push({x,y,k});this.generated++}
   this.next=this.age+2+2*f()
  }
  for(let i=this.pickups.length-1;i>=0;i--){
   const p=this.pickups[i],dx=this.x-p.x,dy=this.y-p.y,d=Math.hypot(dx,dy);
   if(d<3){this.pickups.splice(i,1);this.collect(p.k)}
   else if(this.fx[5]&&d<17+2*this.g[15]){let f=min(1,dt*42/d);p.x+=dx*f;p.y+=dy*f}
   else if(dx>240)this.pickups.splice(i,1)
  }
 }
 step(){
  if(!this.launched||this.ended)return;
  this.age+=dt;
  if(this.x>=(this.progressX||0)+1){this.progressX=this.x;this.progressAt=this.age}
  if(this.age-(this.progressAt||0)>6&&this.height<1&&this.speed<2){this.ended=true;this.reason="Festgefahren";return}
  if(this.noLaunch){this.still+=dt;if(this.still>=1-1e-9){this.ended=true;this.reason='Kein Abschuss · 1 Sekunde'}return}
  this.landingBoost=max(0,this.landingBoost-dt);this.bagFlash=max(0,this.bagFlash-dt);this.squash=max(0,this.squash-dt*3);
  if(this.R)this.charge=min(1,this.charge+dt*4.65);
  if(this.still&&!this.fx[0]&&!this.fx[10]&&this.ground&&this.speed<.32)this.roll(0,this.a);
  else if(this.ground)this.groundStep();
  if(!this.ground){this.fx[10]=0;this.platform=null;this.airStep()}
  const tr=this.track;
  while(this.marker<tr.markers.length&&tr.markers[this.marker].x<=this.x+200){
   const {x,m}=tr.markers[this.marker++];
   if(m.event==='Item'&&activeItems.includes(m.item)&&x>=this.x&&(x>=2000||!manual(m.item)))this.pickups.push({x,y:this.h(x)+1.4,k:m.item});
  }
  const i=tr.index(this.x),mark=tr.markers[i];
  if(mark.m.event==='Sprungplatte'&&this.ground&&this.best<mark.x&&this.x>=mark.x){
   this.vy+=10;this.ground=false;this.fx[10]=0;this.emit('plate','Sprungplatte!')
  }
  if(mark.m.event==='Kranhaken'&&this.lastHook!==mark&&abs(this.x-mark.x)<2.5&&abs(this.y-tr.h(mark.x)-10-5*sin(this.age*2))<2.5){
   this.lastHook=mark;this.vx*=.75;this.emit('clang','Haken · Tempo −25 %')
  }
  if(mark.m.event==='Schutthaufen'&&this.best<mark.x&&this.x>=mark.x&&this.height<2){
   this.vx*=.85;this.emit('land','Schutt · Tempo −15 %')
  }
  if(this.x>=tr.doc.finish){this.x=tr.doc.finish;this.ended=true;this.reason='Ziel erreicht!'}
  // One fill per newly reached sector, even when crossing several markers airborne.
  const sector=floor(this.x/500);
  if(!this.ground)this.rollStart=null;else if(this.rollStart===null)this.rollStart=this.x;
  if(this.drive&&this.ground&&this.x-this.rollStart>=3&&sector>this.lastFuel&&this.x>=this.best-.5){
   this.lastFuel=sector;
   const before=this.engineLeft;
   this.engineLeft=min(drives[this.drive][3],before+1.6);
   if(this.engineLeft>before)this.emit('fuel','Bodenstopp · +'+(this.engineLeft-before).toFixed(1)+' s')
  }
  this.best=max(this.best,this.x);this.alt=max(this.alt,this.height);this.top=max(this.top,abs(this.vx));
  if(this.nextGoal&&this.best>=this.nextGoal){let sum=0;while(this.best>=this.nextGoal){sum+=this.nextGoal;this.nextGoal=nextMilestone(this.nextGoal)}this.emit('milestone',sum)}
  const z=zone(this.best);if(z!==this.lastZone){this.lastZone=z;this.emit('zone',z)}
  if(this.ended)return;
  if(this.ground&&this.speed<.08)this.slowTime+=dt;else this.slowTime=0;
  if((this.still&&abs(this.vx)<.32&&!this.fx[0]&&!this.fx[10]&&!this.fx[1])||
     (this.ground&&this.speed<.08&&(this.speed<1e-8||this.slowTime>.15))){
   this.still+=dt;
   if(this.still>=1-1e-9){this.ended=true;this.reason='Stillstand · 1 Sekunde';return}
  }else this.still=0;
  if(this.temp&&(this.temp-=dt)<1e-9){this.temp=0;this.emit('lost',this.slots[3]);this.slots[3]=null}
  for(let i=0;i<this.fx.length;i++)if((i!==12||this.ground)&&this.fx[i]&&(this.fx[i]-=dt)<1e-9){
   this.fx[i]=0;if(i===0||i===2||i===4||i===5||i===10||i===12||i===13)this.emit('off',i)
  }
  this.funds()
 }
}
function fresh(){
 return {special:techFresh(),schema:4,cash:0,best:0,milestoneBest:0,runs:0,total:0,top:0,alt:0,world:0,clean:0,goodTotal:0,
  flips:0,rescues:0,idle:false,owned:parts.map(()=>0),gear:parts.map(()=>0),hits:items.map(()=>0),
  badges:[],music:true,fx:true,tips:true,history:null}
}
function earn(s){
 const newOnes=badges.filter(([name,,test])=>!s.badges.includes(name)&&test(s));
 s.badges.push(...newOnes.map(b=>b[0]));return newOnes
}
function migrate(storage){
 const read=k=>JSON.parse(storage.getItem(k)||'null');
 const current=read('trashonaut.v2.4');
 if(current){
  for(const i of [12,16]){
   const levels=clamp(current.owned[i]||0,0,10);
   for(let l=0;l<levels;l++)current.cash+=legacyCost(l);
   current.owned[i]=current.gear[i]=0
  }
  if(!current.special)current.special=techFresh();if(current.schema!==4)throw Error('Schema');for(let i=WING;i<parts.length;i++){current.owned[i]=clamp(Number.isInteger(current.owned[i])?current.owned[i]:0,0,cap(i));current.gear[i]=clamp(Number.isInteger(current.gear[i])?current.gear[i]:0,0,current.owned[i])}if(!current.owned[WING])current.owned[DRIVE]=current.gear[DRIVE]=0;current.world=zone(Math.max(current.best||0,current.history?.best||0));while(current.hits.length<items.length)current.hits.push(0);if(current.milestoneBest==null)current.milestoneBest=current.best||0;return current}
 const beta=read('trashonaut.v2'),old=beta?beta.history:read('trashonaut.v1'),s=fresh();
 if(old){
  if(!Array.isArray(old.gear)||!Array.isArray(old.hits))throw Error('1.x');
  s.history={best:old.best,alt:old.alt,top:old.top,clean:old.clean,runs:old.runs,total:old.total,
   finds:archiveNames.map((name,i)=>[name,old.hits[i]||0]).filter(v=>v[1])};
  for(let k of ['cash','music','fx','tips','idle','runs','total'])if(k in old)s[k]=old[k];
  for(let i=0;i<8;i++){s.gear[i]=old.gear[i];s.owned[i]=old.owned[i]}
  if(old.owned[2]>=7)s.owned[9]=1;
  if(old.gear[2]>=7)s.gear[9]=1;
  s.world=zone(old.best||0);
  badges.forEach(([name,,test],i)=>{
   const won=i===7?old.hits.slice(0,18).every(Boolean):i===8?old.hits.slice(18).every(Boolean):
     i===11?old.best>=7250:test({...old,world:s.world});
   if(won)s.badges.push(name)
  })
 }
 if(beta){
  for(let k of ['cash','runs','total','flips','best','alt'])s[k]=beta[k]||0;
  s.goodTotal=beta.clean||0;s.top=(beta.top||0)*3.6;s.world=max(s.world,zone(s.best));
  s.badges=[...new Set([...s.badges,...(beta.badges||[])])];
  for(let [i,k] of ['launch','wheels','spring',null,null,null,null,null,'rotation','kangaroo','fire',null,null,null,null,'magnet'].entries()){
   if(k&&beta.gear[k])s.gear[i]=s.owned[i]=beta.gear[k]
  }
  s.gear[8]=beta.gear.rotationSetting??s.owned[8];
  s.music=storage.getItem('trashonaut.beta.music')!=='false';s.fx=storage.getItem('trashonaut.beta.sound')!=='false'
 }
 s.milestoneBest=s.best||0;earn(s);return s
}
function settle(s,r){
 if(r.report)return r.report;
 const distance=Math.round(r.best),record=distance>s.best,firstWorld=s.world<districts.length-1&&r.lastZone===districts.length-1;
 if(r.best>=r.track.doc.portal)s.moonUnlocked=true;else if(!s.moonUnlocked)s.moonUnlocked=false;
 s.runs++;s.idle=s.idle||(r.ended&&r.inputs===0);s.best=max(s.best,distance);s.total+=distance;s.world=max(s.world,r.lastZone);
 s.alt=max(s.alt,Math.round(r.alt));s.top=max(s.top,Math.round(r.top*1.8));s.clean=max(s.clean,r.clean);
 s.flips+=r.flips;s.goodTotal+=r.clean;s.rescues+=r.rescues;
 r.hits.forEach((v,i)=>s.hits[i]=(s.hits[i]||0)+v);
 const awards=earn(s),distanceCoins=distancePay(distance),milestoneCoins=milestoneSum(s.milestoneBest||0,r.best),otherCoins=(r.ended?40:0)+r.clean*2+r.coins+(record&&r.ended?15:0)+awards.length*25;
 s.milestoneBest=max(s.milestoneBest||0,r.best);const payout=distanceCoins+milestoneCoins+otherCoins;
 s.cash+=payout;
 return r.report={distance,record,payout,awards,firstWorld,distanceCoins,milestoneCoins,otherCoins}
}
return {activeItems,tech,sockets,equip,purchase,unlockedTech,manual,Run,WING,DRIVE,wings,drives,unlocked,flightGear,totalLevels,limits,tension,grade,zone,dt,districts,items,parts,partName,cost,cap,value,badges,settle,fresh,migrate,clamp,rng,norm,kind,spawnLead,mult,stage,stages,nextMilestone,distancePay,milestoneSum}
})();
if(typeof module!=='undefined')module.exports=T;
