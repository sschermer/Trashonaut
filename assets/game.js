'use strict';
let save,persistent=true;
try{save=T.migrate(localStorage)}catch(e){persistent=false;save=T.fresh()}
function store(){
 if(!persistent)return;
 try{localStorage.setItem('trashonaut.v2.4',JSON.stringify(save))}catch(e){persistent=false}
}
if(save.moonUnlocked==null&&Math.max(save.best,save.history?.best||0)>=Track.official.doc.portal)save.moonUnlocked=true;
store();
const fingers=new Map();
let state='home',returnTo='home',r=null,report=null,selected=0,page=0,detail=0,
 buttons=[],touch=null,acc=0,prior=0,fade=0,notice='',noticeAt=-10,scale=1;
function resize(){
 let w=innerWidth,h=innerHeight;W=clamp(round(H*w/h),860,1320);
 let ratio=min(w/W,h/H);scale=min(2.15,devicePixelRatio*ratio);
 canvas.width=round(W*scale);canvas.height=round(H*scale);
 canvas.style.width=W*ratio+'px';canvas.style.height=H*ratio+'px';
 c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round'
}
addEventListener('resize',resize);resize();
function go(next){previousView=null;state=next;touch=null;fingers.clear();fade=.13;acc=0;buttons=[]}
function tell(msg){notice=msg;noticeAt=t}
function hot(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function hit(x,y){return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function button(x,y,w,h,label,fn,col=cream,size=23,symbol){
 const down=touch&&touch.button&&touch.button.x===x&&touch.button.y===y;
 if(fn)hot(x,y,w,h,fn);
 at(x,y+(down?4:0));box(0,down?1:5,w,h,15,ink,ink,3);
 box(0,0,w,h,15,fn?col:'#9db0b5',ink,3.8);
 box(7,4,w-14,4,2,'#ffffff60');
 if(symbol)symbol(label?32:w/2,h/2);
 if(label)text(label,w/2+(symbol?16:0),h/2+1,size,ink,'center',w-(symbol?63:24));
 end()
}
function arrow(x,y,dir=1){at(x,y);c.scale(dir,1);p('M-6 -11 L6 0 -6 11',null,ink,6);end()}
function purse(x,y){box(x,y,132,40,20,ink);coin(x+20,y+19,.92);text(save.cash,x+83,y+21,22,gold,'center',80)}
function emblem(x,y){purse(x,y);box(x+142,y,166,40,22,ink);star(x+164,y+19,13,gold,null);text(round(save.best)+' m',x+235,y+21,22,white,'center',105)}
function menuScreen(title){
 c.fillStyle=gradient(0,H,'#25425b','#131f36');c.fillRect(0,0,W,H);
 for(let i=-1;i<W/36+1;i++)for(let j=0;j<16;j++)oval(i*36+j%2*18,j*36,1.8,1.8,'#ffffff12');
 button(24,18,59,48,'',back,cream,0,(x,y)=>arrow(x,y,-1));
 text(title,104,45,34,cream,'left',W-455);
 emblem(W-332,23)
}
function home(){
 sky(0,t*6,386,true);
 let mx=W*.30;
 let floorY=x=>429+.041*(x-W*.72)+9*sin(x/147);
 for(let i=0;i<7;i++)tree(W-205+i*49,423,.76+i*.06,0);
 road(0,0,floorY);
 let rx=W*.755,ry=floorY(rx);
 oval(rx,ry+3,145,16,'#19243855');
 let s=1.48;
 at(rx-17,ry-179);
 for(let j=0;j<19;j++){let a=j*.33+t*.04;
 line(127*sin(a),127*cos(a),206*sin(a),206*cos(a),'#fff9bd66',12)}
 end();
 racer(rx,ry-7+sin(t*3)*3,s,.075+sin(t*2)*.025,save.gear,0,false,0,.2,sin(t*4)*2);
 for(let [x,y,j] of [[-176,-290,0],[130,-253,1],[142,-146,3],[-126,-345,2]])glint(rx+x,ry+y,9+4*sin(3*t+j),cream);
 at(mx,162,clamp(W/1100,.76,1.11),-.085);
 const logo=(dy,col,stroke,w)=>{text('TRASH',-112,dy,101,col||cream,'center',276,stroke,w);text('ONAUT',139,dy,101,col||gold,'center',234,stroke,w)};
 logo(8,ink,ink,16);logo(0,null,ink,14);logo(0,null,'',0);
 box(-184,55,368,35,8,ink);text('VOM RESTMÜLL ZUR RAUMFAHRT',0,73,21,cream);end();
 emblem(26,22);
 button(W-148,17,54,46,'',()=>{returnTo='home';go('help')},cream,0,(x,y)=>text('?',x,y+1,31));
 button(W-80,17,54,46,'',()=>{returnTo='home';go('settings')},cream,0,(x,y)=>gearIcon(x,y,.93,ink));
 let u=min(W*.433,454);
 button(mx-u/2,292,u,75,save.runs?'Wieder abheben':'Abflug!',start,gold,36,(x,y)=>{at(x+7,y,1.13);p('M-9 -14 L13 0 -9 14Z',ink,ink,3);end()});
 button(mx-u/2,388,u*.55-6,57,'Werkstatt',shop,aqua,23,(x,y)=>partIcon(2,x,y,.81));
 button(mx+u*.05+6,388,u*.45-6,57,'Album',album,cream,23,(x,y)=>star(x-3,y,13));
 if(save.owned.some((l,i)=>T.unlocked(save,i)&&l<T.cap(i)&&T.cost(l)<=save.cash))oval(mx+u*.05-12,392,9,9,orange,ink,3);
 text('↓  Für Updates herunterziehen',W/2,40,17,ink,'center',W-685);
 if(touch&&touch.y<84&&touch.dy>10)sticker(W/2,83,1.3,touch.dy>72?'Loslassen!':'Weiter ziehen',aqua);
 let next=T.nextMilestone(save.milestoneBest||0);
 if(save.best>0){
  const goal=save.moonUnlocked?'Käsemond · freigeschaltet':next>=5000?'Portal bei '+Track.official.doc.portal.toLocaleString('de-DE')+' m':'Nächstes Ziel: '+next+' m';
  box(rx-136,463,272,46,16,ink);text(goal,rx,487,20,cream,'center',255)
 }else sticker(rx,483,.95,'Ziel: 100 m',cream)
 text(T.stages[T.stage(save.owned)],rx,433,18,cream,'center',255,ink,4)
}
function shop(){selected=save.owned.findIndex((l,i)=>T.unlocked(save,i)&&l<T.cap(i)&&T.cost(l)<=save.cash);if(selected<0)selected=0;go('shop')}
function buy(){
 let i=selected,l=save.owned[i];if(!T.unlocked(save,i)||l>=T.cap(i)||save.cash<T.cost(l))return;
 const oldStage=T.stage(save.owned);save.cash-=T.cost(l);save.owned[i]++;save.gear[i]=l+1;store();audio.play('buy');tell(T.stage(save.owned)>oldStage?'Neue Stufe: '+T.stages[T.stage(save.owned)]:'Eingebaut!  '+T.partName(i,l+1))
}
let branch=0;
let shopInfo=null;
const explanations=[
 ['Erhöht das Tempo beim Abschuss.','Flügel und Motor erhöhen das Startgewicht.','Bei exakt 100 % gibt es 5 % Extraschub.'],
 ['Verringert den Rollverlust am Boden.','Hilft besonders auf Sand und Schrott.','Das linke Pedal bremst kräftiger.'],
 ['Erhöht die Sprungkraft bei gleicher Ladung.','Jeder Absprung kostet einen Grundbetrag.','Höhere Sprünge binden mehr Vorwärtsenergie.','Parallel zum Hang landen holt am meisten zurück.'],
 ['Senkt den Luftwiderstand beim Sinken.','Du behältst im Sinkflug mehr Tempo.','Die Tragflächen erzeugen weiterhin Widerstand.'],
 ['Senkt den Luftwiderstand im gesamten Flug','und den Fahrtwind am Boden.','Der Rollverlust hängt von den Rädern ab.'],
 ['Erhöht den möglichen Schub bei guter Landung.','Flugdauer und Aufprall begrenzen den Effekt.','Je Stufe holst du bei Federsprüngen mehr zurück.','Perfekt +1, gut +1,5 Prozentpunkte je Stufe.'],
 ['Verstärkt den Impuls der gespannten Feder.','Bei wenig Tempo ist die Sprungkraft begrenzt.','Für kleine Sprünge früher loslassen.'],
 ['Dämpft die gewertete Härte des Aufpralls.','Das erleichtert gute Landungen bei hohem Falltempo.','Eine Kopflandung bleibt gefährlich.'],
 ['Erhöht die Drehgeschwindigkeit in der Luft.','Loslassen beendet die Drehung sofort.','Mit Minus lässt sich die Steuerung feiner dosieren.'],
 ['Speichert nach einer Landung einen Teil','der übrigen Aufprallenergie für den nächsten Sprung.','Stärkeres Spannen nutzt mehr vom Vorrat.'],
 ['Verlängert den Schub des Feuerlöschers.','Im Flug bestimmt die Nase die Schubrichtung.','Am Boden beschleunigst du entlang der Strecke.'],
 ['Verstärkt den senkrechten Druckstoß.','Auch in der Luft per Item-Slot auslösbar.','Bei schnellem Sinken bremst er zuerst den Fall.'],
 null,
 ['Verstärkt den sofortigen Temposchub beim Fund.','Je schneller du bist, desto kleiner ist der Bonus.','Bei hohem Tempo entfällt er ganz.'],
 ['Verlängert den Auftrieb der Ballons.','Die Wirkung beginnt beim Einsammeln.','Sie hilft auch bei geringer Vorwärtsfahrt.'],
 ['Vergrößert den Fangradius des Magneten.','Er zieht nahe Funde acht Sekunden lang an.','Die Zahl der Funde bleibt gleich.'],
 null,
 ['Bleiben nach der Landung montiert.','Höhere Stufen gleiten schon bei weniger Tempo.','Waagerecht gleiten, Nase hoch zum Steigen.','Tief fliegen. In der Höhe lässt der Auftrieb nach.','Flach springen hält die Flügel zunächst zurück.'],
 ['Benötigt montierte Tragflächen.','In der Luft SCHUB halten, zum Sparen loslassen.','Die Stufen ändern Kraft, Laufzeit und Gewicht.','Ab 500 m je Abschnitt einmal 3 m rollen.','Das gibt bis zu 1,6 s zurück. Kein Nachholen.']
];
const specialInfo=[
 ['Verringert den Tempoverlust bei harten Landungen.','Dafür wird die Feder pro Stufe 3 % schwächer.'],
 ['Erweitert den Winkel für gute Landungen.','Perfekt bleibt bei höchstens 8° Abweichung.','Bei Kopflandung hilft nur der Airbag.'],
 ['Verstärkt Feuerlöscher und Bodenrakete.','Auch das Förderband beschleunigt stärker.','Der Flugantrieb bleibt unverändert.'],
 ['Reduziert den Rollverlust auf jedem Untergrund.','Die Bremse bleibt gleich stark.','Wirkt zusätzlich zu Rädern und Schmierseife.']
];
function infoIcon(x,y,title,lines){
 button(x,y,42,40,'i',()=>{shopInfo={title,lines}},aqua,26)
}
function drawShopInfo(){
 buttons=[];
 const w=min(700,W-60),x=(W-w)/2;
 box(0,0,W,H,0,'#091627bf');
 box(x,92,w,356,23,cream,ink,4);
 text(shopInfo.title,W/2,138,31,ink,'center',w-50);
 shopInfo.lines.forEach((s,i)=>text(s,W/2,196+37*i,21,ink,'center',w-48,'',1,true));
 button(W/2-105,366,210,52,'Schließen',()=>{shopInfo=null},gold,22)
}
function specialShop(){
 const a=save.special,i=branch,m=T.tech[i],l=a.owned[i],level=a.levels[i],mounted=a.slots.indexOf(i),ok=T.unlockedTech(save,i);
 const w=W*.50-30,left=23,right=W*.50+8,rw=W-right-22,x=right+rw/2;
 const change=fn=>()=>{fn();store()};
 button(left,90,w,43,'‹  Zurück zur Werkstatt',()=>{selected=0},cream,19);
 T.tech.forEach((v,j)=>{
  const y=145+j*75,active=i===j,slot=a.slots.indexOf(j);
  box(left,y,w,65,13,active?gold:cream,ink,3);
  hot(left,y,w,65,()=>{branch=j});
  token([9,11,10,12][j],left+33,y+32,.95);
  text(v.name,left+65,y+21,21,ink,'left',w-78);
  const label=!T.unlockedTech(save,j)?'Ab '+v.at+' m':slot<0?'Nicht montiert':T.sockets[slot]+' · Stufe '+a.levels[j];
  text(label,left+65,y+45,16,'#27536a','left',w-181);
  text(a.owned[j]+' / '+v.prices.length,left+w-16,y+45,17,ink,'right')
 });
 button(left,461,w,49,'Abflug!',start,gold,23);
 box(right,90,rw,422,19,cream,ink,4);
 text(m.name,x,118,24,ink,'center',rw-124);
 infoIcon(right+rw-53,98,m.name,specialInfo[i]);
 text(m.hint,x,145,16,'#34536a','center',rw-20);
 text('Aktiv '+(mounted<0?0:level)+' · '+m.effect(mounted<0?0:level),x,176,18,ink,'center',rw-24);
 text('Gekauft '+l+' · '+m.effect(l),x,200,16,'#34536a','center',rw-24);
 button(right+15,218,54,39,'−',level>0?change(()=>a.levels[i]--):null,aqua,23);
 button(right+rw-69,218,54,39,'+',level<l?change(()=>a.levels[i]++):null,aqua,23);
 text('Einstellung '+level+' / '+l,x,238,18,ink,'center',rw-150);
 text(l===m.prices.length?'Komplett ausgebaut':'Nächste Stufe · '+m.effect(l+1),x,280,17,'#156858','center',rw-20);
 const price=m.prices[l],canBuy=ok&&price&&save.cash>=price;
 button(right+14,299,rw-28,45,!ok?'Ab '+m.at+' m · '+price+' P':price?'Kaufen · '+price+' P':'Maximum',canBuy?change(()=>{T.purchase(save,i);audio.play('buy')}):null,gold,20);
 text('Platz antippen zum Einsetzen, Ersetzen oder Ablegen',x,368,15,ink,'center',rw-24);
 const sw=(rw-34)/3;
 T.sockets.forEach((name,j)=>{
  const k=a.slots[j],bx=right+11+j*(sw+6),eligible=j===2||j===m.slot;
  box(bx,388,sw,105,12,k===i?aqua:eligible?'#c5e1e4':'#c3c6c7',ink,2);
  if(l&&eligible)hot(bx,388,sw,105,change(()=>T.equip(save,i,k===i?-1:j)));
  text(name,bx+sw/2,406,17,ink,'center',sw-8);
  if(k>=0)token([9,11,10,12][k],bx+sw/2,440,.83);
  text(k<0?(eligible?'Frei':'Unpassend'):['Federung','TÜV','Turbo','Rennsport'][k]+' '+a.levels[k],bx+sw/2,475,16,ink,'center',sw-8)
 })
}
function workshop(){
 menuScreen(selected===-1?'Schrottplatz-Technik':'Werkstatt');
 if(selected===-1)return specialShop();
 const w=W*.54-21,cw=(w-14)/2,xx=W*.54+19,rw=W-xx-24;
 const tab=selected<8?0:selected<10?1:selected<T.WING?2:3,offset=[0,8,10,T.WING][tab];
 for(let j=0;j<4;j++)button(23+j*w/4,88,w/4-6,43,['Tonne','Extras','Items','Flug'][j],()=>{selected=[0,8,10,T.WING][j]},j===tab?gold:aqua,20);
 for(let j=0;j<[8,2,5,2][tab];j++){
  const i=tab===2?[10,11,13,14,15][j]:offset+j;
  const x=23+j%2*(cw+10),y=149+floor(j/2)*78,l=save.owned[i],active=i===selected;
  hot(x,y,cw,69,()=>{selected=i});
  box(x,y+4,cw,69,14,'#101929');
  box(x,y,cw,69,14,active?gold:cream,ink,3);
  if(i>=T.WING)flightIcon(i,x+27,y+28,.9);else if(i>=10)token(i-10,x+27,y+28,.88);else partIcon(i===9?2:i===8?7:i,x+28,y+30,.99);
  text(T.parts[i][0],x+52,y+25,21,ink,'left',cw-67);
  let cost=!T.unlocked(save,i)?'Gesperrt':l===T.cap(i)?'Max.':T.cost(l)+' P';
  text('Stufe '+save.gear[i]+'/'+l,x+52,y+47,15,ink,'left');
  text(cost,x+cw-12,y+47,16,l===T.cap(i)||save.cash>=T.cost(l)?'#08755e':'#955038','right');
  let dx=(cw-24)/T.cap(i);
  for(let n=0;n<T.cap(i);n++)box(x+12+n*dx,y+56,dx-3,6,3,n<save.gear[i]?ink:n<l?'#459396':'#17233830')
 }
 if(tab===3){
  text('Flügel bleiben nach der Landung montiert',23,329,19,cream,'left',w-8);
  text('Ab 500 m je Abschnitt 3 m rollen für +1,6 s.',23,359,17,fog,'left',w-8);
  if(!save.gear[T.WING]&&save.owned[T.DRIVE])text('Ohne montierte Flügel bleibt der Antrieb aus.',23,391,16,gold,'left',w-8);
 }
 const i=selected,l=save.owned[i],lv=save.gear[i],x=xx+rw/2;
 box(xx,93,rw,359,18,'#d7f3ee',ink,4);
 box(xx+10,103,rw-20,91,12,'#9bdbd6');
 oval(x,183,74,7,'#18253936');
 if(i>=T.WING){
  racer(x,183,.30,-.06,save.gear,0,false,0,t);
  const preview=save.gear.slice();preview[i]=lv||1;if(i===T.DRIVE)preview[T.WING]=preview[T.WING]||1;
  flightRig(x,183,.30,-.06,...T.flightGear(preview),false,0);
 }else if(i>=10)token(i-10,x,145,1.8);else racer(x,183,.36,-.06,save.gear,0,false,0,t);
 infoIcon(xx+rw-59,110,T.parts[i][0],explanations[i]);
 text(T.partName(i,lv),x,213,24,ink,'center',rw-24);
 text(i===T.DRIVE&&lv?T.drives[lv][5]:T.parts[i][1],x,239,17,'#335473','center',rw-28,'',2,true);
 if(l>0){
  button(xx+16,307,47,37,'–',lv>0?()=>{save.gear[i]--;store()}:null,cream,22);
  button(xx+rw-63,307,47,37,'+',lv<l?()=>{save.gear[i]++;store()}:null,cream,22);
 }
 text('Aktiv '+lv+': '+T.value(i,lv),x,271,17,ink,'center',rw-24);
 text('Gekauft '+l+': '+T.value(i,l),x,291,17,ink,'center',rw-24);
 text('Montiert: '+lv+' von '+l,x,328,18,ink,'center',rw-137);
 if(!T.unlocked(save,i)){text('Erst Tragflächen kaufen!',x,399,23,'#955038','center',rw-24)}else if(l<T.cap(i)){
  text('Nächste Stufe '+(l+1)+': '+T.value(i,l+1),x,371,19,'#20534e','center',rw-24);
  button(xx+13,391,rw-26,46,'Kaufen & einbauen  ·  '+T.cost(l)+' P',save.cash>=T.cost(l)?buy:null,gold,20)
 }else text('Komplett ausgebaut!',x,399,24,'#117663');
 button(xx,469,rw,48,'Abflug!',start,gold,24);
 button(23,469,w*.59-5,48,'Schrottplatz-Technik',()=>{selected=-1},aqua,19);
 button(23+w*.6,469,w*.39-4,48,'Album',album,cream,20)
}
function album(){page=0;detail=T.activeItems.find(i=>save.hits[i]>0)??0;if(detail<0)detail=0;go('album')}
function journal(){
 menuScreen('Sammelalbum');
 const tab=(W-58)/4;
 ['Fundstücke','Archiv 1.x','Abzeichen','Statistik'].forEach((n,i)=>button(20+i*(tab+6),86,tab,43,n,()=>{
  page=i;detail=0
 },i===page?gold:cream,20));
 if(page===1){
  const h=save.history;
  if(!h){text('Keine früheren Fahrten gespeichert.',W/2,300,27,cream);return}
  const entries=[['Bestweite',h.best+' m'],['Flughöhe',h.alt+' m'],['Tempo',h.top+' km/h'],['Gute Landungen',h.clean],['Fahrten',h.runs],['Strecke',h.total+' m'],...h.finds];
  const pages=ceil(entries.length/12);
  for(let [i,[name,count]] of entries.slice(detail*12,detail*12+12).entries()){
   const w=(W-60)/2,x=24+i%2*(w+12),y=149+floor(i/2)*51;
   box(x,y,w,44,10,'#345069');text(name,x+14,y+23,19,cream,'left',w*.63);text(count,x+w-14,y+23,20,gold,'right',w*.3)
  }
  if(pages>1)button(W/2-127,463,254,45,'Weiter   '+(detail+1)+' / '+pages,()=>detail=(detail+1)%pages,aqua)
 }else if(page===0){
  let list=T.items,offset=0,cols=3,rows=3;
  let gap=(W*.54-20)/cols,dh=278/rows,w=W*.46-31,xx=W*.54+10,x=xx+w/2;
  for(let j=0;j<T.activeItems.length;j++){const id=T.activeItems[j];
   let bx=19+j%cols*gap,by=168+floor(j/cols)*dh,cx=bx+(gap-8)*.5,cy=by+(dh-9)*.5;
   hot(bx,by,gap-8,dh-9,()=>{detail=id});
   box(bx,by,gap-8,dh-9,13,detail===id?gold:'#f9f4d9',ink,3);
   if(save.hits[id]){
    token(id,cx,cy,1.33)
   }else text('?',cx,cy,34,'#90968c');
  }
  text(T.activeItems.filter(i=>save.hits[i]).length+' / '+T.activeItems.length+' entdeckt',W*.27,477,22,cream);
  box(xx,168,w,319,17,cream,ink,3);
  let [n,joke,type]=list[detail],count=save.hits[detail+offset];
  if(count){
   token(detail,x,242,2.1);
   text(n,x,324,26,ink,'center',w-32);text(joke,x,360,17,ink,'center',w-35,'',1,true);
   text(type,x,401,21,'#14806b','center',w-26);
   text((T.manual(detail)?'Antippen':'Automatisch')+'  ·  '+count+'× entdeckt',x,451,19,ink)
  }else{
   text('?',x,265,80,'#859393');text('Noch unbekannt',x,344,26);text('Die Akte bleibt vorerst geschlossen.',x,381,18,ink,'center',w-30)
  }
 }else if(page===2){
  let w=(W-66)/3;
  const extra=save.badges.filter(n=>!T.badges.some(b=>b[0]===n));
  if(extra.length)text(extra.join('  ·  '),W/2,519,16,aqua,'center',W-50);
  T.badges.forEach(([n,desc,won],i)=>{
   let x=22+i%3*(w+11),y=155+floor(i/3)*89;
   box(x,y,w,79,12,save.badges.includes(n)?gold:'#39536b');
   star(x+27,y+37,16,save.badges.includes(n)?cream:'#83a3b5');
   text(n,x+51,y+26,21,save.badges.includes(n)?ink:cream,'left',w-63);
   text(desc,x+51,y+53,16,save.badges.includes(n)?ink:'#b7d5de','left',w-63,'',1,true)
  })
 }else{
  let stats=[['Rekord',round(save.best)+' m'],['Gesamtstrecke',(save.total/1000).toFixed(2).replace('.',',')+' km'],['Fahrten',save.runs],['Spitzentempo',round(save.top)+' km/h'],['Flughöhe',round(save.alt)+' m'],['Beste Landungen pro Fahrt',save.clean],['Gekaufte Stufen',(save.owned.reduce((a,b)=>a+b)+save.special.owned.reduce((a,b)=>a+b))+'/'+(T.totalLevels+18)],['Funde',save.hits.reduce((a,b)=>a+b)],['Weitester Abschnitt',T.districts[save.world][1]],['Saltos',save.flips],['Gute Landungen',save.goodTotal],['Airbagrettungen',save.rescues]];
  let w=(W-68)/3;
  stats.forEach(([n,v],i)=>{
   let x=22+i%3*(w+12),y=159+floor(i/3)*93;
   box(x,y,w,84,15,'#345069');text(n,x+w/2,y+26,19,cream,'center',w-24);text(v,x+w/2,y+57,28,gold,'center',w-25)
  })
 }
}
function settings(){
 menuScreen('Einstellungen');
 const x=W/2,w=min(660,W-90);
 ['Musik','Soundeffekte','Fahrhinweise'].forEach((n,i)=>{
  let k=['music','fx','tips'][i],y=110+i*95;
  box(x-w/2,y,w,80,14,cream,ink,3);text(n,x-w/2+24,y+41,25,ink,'left');
  button(x+w/2-156,y+13,138,50,save[k]?'An':'Aus',()=>{save[k]=!save[k];audio.sync();store();if(save[k])audio.play('item')},save[k]?aqua:'#bec9cd',22)
 });
 if(returnTo!=='pause')button(x-190,403,380,49,'Spielstand zurücksetzen',()=>go('reset'),orange,22);
 if(returnTo==='home'&&window.labTap)buttons.push({x:x-245,y:456,w:490,h:56,fn:window.labTap});
 text('Trashonaut   •   3.1.0-beta.1    /    Schrift: Lilita One von Juan Montoreano (OFL)',x,478,16,fog)
}
function resetScreen(){
 menuScreen('Spielstand zurücksetzen');
 const x=W/2;
 box(x-310,125,620,270,20,cream,ink,4);
 text('Wirklich von vorne beginnen?',x,170,30,ink);
 text('Upgrades, Guthaben, Rekorde und Statistiken',x,221,22,ink);
 text('werden unwiderruflich gelöscht.',x,252,22,ink);
 text('Musik, Sound und Fahrhinweise bleiben erhalten.',x,295,19,ink);
 button(x-280,327,260,52,'Abbrechen',()=>go('settings'),aqua,22);
 button(x+20,327,260,52,'Alles löschen',resetProgress,orange,22)
}
function resetProgress(){
 const next=T.fresh();
 for(const k of ['music','fx','tips'])next[k]=save[k];
 try{localStorage.setItem('trashonaut.v2.4',JSON.stringify(next))}catch(e){go('home');tell('Spielstand konnte nicht gelöscht werden');return}
 save=next;r=null;report=null;selected=page=detail=0;audio.sync();go('home');tell('Spielstand zurückgesetzt')
}
function help(){
 menuScreen('Flugschule');
 const rows=[
 ['01','Halten und loslassen','Je weiter rechts, desto schneller. 100 %: +5 % Schub!'],
 ['02','Am Boden','Links bremst. Rechts halten, zum Federsprung loslassen.'],
 ['03','In der Luft','Links dreht zurück, rechts vor. Loslassen oder beide stoppt sofort. Waagerecht gleiten.'],
 ['04','Räder parallel zum Hang','Bis 8° perfekt! Saltos geben Pfand. Ab 90° hilft nur der Airbag.'],
 ['05','Items unten antippen','Schub halten zum Fliegen. Rakete nur am Boden. 1 s nach Stopp!']
 ];
 rows.forEach(([j,label,desc],i)=>{
  let y=89+i*71;box(32,y,W-64,60,12,'#35516b');
  text(j,67,y+31,23,aqua);text(label,108,y+31,21,gold,'left',W*.291);text(desc,W*.441,y+31,17,white,'left',W*.559-50,'',1,true)
 });
 button(W/2-170,458,340,52,returnTo==='pause'?'Zurück zur Pause':'Abflug!',returnTo==='pause'?back:start,gold,24)
}

let burst=[],messages=[],tag=null,zoom=9,camY=0,doneAt=0,bestPassed=false;
function shower(col,num,kind){
 for(let i=0;i<num;i++)burst.push({u:0,v:0,dx:-45-Math.random()*210,dy:Math.random()*180-155,life:.45+Math.random()*.38,color:col,kind})
}
function eventMsg(kind,n){
 const tm=r.age;
 if(kind==='detach'||kind==='engineOff'){
  audio.play(kind);messages.unshift({label:n,tm,k:null});messages.length=min(messages.length,3);shower(cream,12,true);return
 }
 if(kind==='milestone'){audio.play('record');messages.unshift({label:'Meilenstein  +'+n+' P',tm,k:null});messages.length=min(messages.length,3);shower(gold,15,true);return}
 if(['item','use','lost','off','zone'].includes(kind)){
  const item=T.items[n],auto=!T.manual(n),action=kind==='lost'?'Verfallen':kind==='off'?'Beendet':kind==='use'||auto?'Aktiv':'Gefunden';
  const sound=['fire','pop','umbrella','power','balloon','magnet','spring','item','spring','pad','bottle','stamp','soap','sack'][n];
  audio.play(kind==='zone'?'zone':kind==='off'||kind==='lost'?'off':kind==='use'||auto?sound:'item');
  const label=kind==='zone'?T.districts[n][2]:action+' · '+item[3];
  messages.unshift({label,tm,k:kind==='zone'?null:n});
  messages.length=min(messages.length,3);
  if(kind==='item')shower(gold,8,true);
  return
 }
 audio.play(kind);
 const col=kind==='good'||kind==='soft'?aqua:kind==='land'||kind==='crash'?orange:gold;
 tag={label:n,tm,col};shower(col,kind==='soft'?4:15,true)
}
function finish(){
 if(!r||report)return;
 if(r.lab){r.lab.done();return}
 report=T.settle(save,r);store();go(r.ended?'landing':'result');doneAt=t;
 audio.play(report.record?'record':'end')
}
function nextZoom(){
 const target=min(clamp(11.5-.085*abs(r.vx),4,10),208/(r.height+3));
 return zoom+(target-zoom)*(target<zoom?.095:.041)
}
let previousView=null,frameStats={count:0,sum:0,max:0,slow:0};
function viewState(){return {x:r.x,y:r.y,a:r.a,zoom,camY}}
function update(dt){
 if(state==='launch'){animateLaunch();if(state==='launch')return}
 if(state==='landing'){if(t-doneAt>.84)go('result');return}
 if(state!=='play')return;
 acc+=dt;
 while(acc>=T.dt&&!r.ended){
  previousView=viewState();
  r.spawnAhead=()=>T.spawnLead(W,zoom,nextZoom());
  const oldBest=r.best;
  r.step();
  if(!r.lab&&oldBest<3000)for(const tech of T.tech)if(oldBest<tech.at&&r.best>=tech.at&&!T.unlockedTech(save,T.tech.indexOf(tech))){
   messages.unshift({label:'Neu · '+tech.name,tm:r.age,k:null});audio.play('buy')
  }
  if(r.lab)r.lab.record();
  else if(!save.moonUnlocked&&r.best>=r.track.doc.portal){save.moonUnlocked=true;store();audio.play('record');shower(gold,26,true)}
  acc-=T.dt;
  zoom=nextZoom();
  camY+=(r.h(r.x)-camY)*.046;
  if(!r.lab&&save.best>0&&!bestPassed&&r.best>save.best+.5){
   bestPassed=true;messages.unshift({label:'Neuer Rekord!',tm:r.age,k:null});shower(gold,18,true)
  }
 }
 for(let v of burst){v.life-=dt;v.u+=dt*v.dx;v.v+=dt*v.dy;v.dy+=dt*240}
 burst=burst.filter(v=>v.life>0);
 if(r.ended)finish()
}
function ring(x,y,radius,ratio,col){
 c.beginPath();c.arc(x,y,radius,-PI/2,-PI/2+2*PI*ratio);paint(null,col,5)
}
function slotPos(i){return [W/2+(i===3?0:i-1)*86,i===3?389:476]}
function instruments(){
 const z=r.lastZone;
 box(18,16,231,65,16,ink);
 text(round(r.best)+' m',33,39,28,gold,'left',112);
 c.save();c.globalAlpha=.55;text(round(abs(r.vx)*1.8)+' km/h',W*.57,210,56,white,'center',W*.38,ink,5);c.restore();
 if(r.drive&&floor(r.x/500)>r.lastFuel&&r.engineLeft<T.drives[r.drive][3]){
  box(W-218,238,202,36,12,ink);
  text('Tanken · '+(r.rollStart==null?3:ceil(clamp(3-r.x+r.rollStart,0,3)))+' m rollen',W-117,256,17,aqua)
 }
 if(r.drive&&r.engineLeft>0){
  box(W-207,286,180,62,18,r.thrust?gold:ink,aqua,3);
  text('SCHUB  '+r.engineLeft.toFixed(1)+' s',W-117,317,21,r.thrust?ink:aqua)
 }
 if(r.flightActive&&!r.ground){
  const y=260,deg=T.norm(r.a)*180/PI;
  const status=r.vy>1?'Steigen':r.vy< -3?'Sinken':'Gleiten';
  const color=abs(deg)>35?gold:aqua;
  box(W/2-127,y,254,r.drive?51:30,12,'#192438e6');
  text(status+'   '+(deg>0?'+':'')+deg.toFixed(1).replace('.',',')+'°',W/2,y+15,18,color,'center',242);
  if(r.drive){const ratio=r.engineLeft/T.drives[r.drive][3];box(W/2-89,y+30,178,11,5,'#506372');if(ratio>0)box(W/2-89,y+30,178*ratio,11,5,gold);text(r.engineLeft.toFixed(1)+' s',W/2,y+36,13,white,'center',120,ink,3)}
 }
 const angle=T.norm(r.a-r.s(r.x))*180/PI;
 text('Höhe '+round(r.height)+' m',33,64,16,cream,'left',105);
 text('Hang '+round(angle)+'°',234,64,16,abs(angle)>=90?orange:aqua,'right',98);
 const width=min(310,W-538);
 box((W-width)/2,16,width,47,16,ink);text(String(z+1).padStart(2,'0')+'   /   '+T.districts[z][1],W/2,40,22,white,'center',width-25);
 button(W-74,18,53,52,'',pause,cream,0,(x,y)=>{box(x-10,y-11,7,22,2,ink);box(x+3,y-11,7,22,2,ink)});
 let active=0;
 r.fx.forEach((v,i)=>{
  if(!v)return;
  const x=W-119-(active%3)*57,y=45+floor(active/3)*57;active++;
  oval(x,y,27,27,ink);token(i,x,y,.91);
  ring(x,y,23,isFinite(v)?v/r.duration[i]:1,aqua);

 });
 for(let [i,m] of messages.slice(0,3).entries()){
  if(r.age-m.tm>2)continue;
  const x=W-251,y=88+max(0,ceil(active/3)-1)*57+i*39;
  box(x,y,228,35,13,'#192438ed');
  if(m.k!==null)token(m.k,x+19,y+17,.68);
  text(m.label,x+39,y+18,18,cream,'left',177)
 }
 if(r.still||r.ended){
  box(W/2-162,83,324,52,16,ink,orange,3);
  text(r.ended?r.reason:'Weiterkommen!   '+max(0,1-r.still).toFixed(1).replace('.',',')+' s',W/2,110,24,gold)
 }
 for(let i=0;i<4;i++){
  const k=r.slots[i],[x,y]=slotPos(i);
  if(i===3&&k==null)continue;
  box(x-38,y-37,76,78,18,ink,ink,3);
  box(x-36,y-38,72,74,16,k==null?'#38536b':r.locked(k)?fog:cream,ink,3);
  if(k==null)text(i+1,x,y,23,fog);
  else{
   token(k,x,y-9,.93);text(T.items[k][3],x,y+21,15,ink);
   if(r.locked(k)){box(x-33,y-18,66,23,6,ink);text('Aktiv',x,y-6,16,gold)}
   if(i===3){oval(x+36,y-21,17,17,ink);ring(x+36,y-21,15,r.temp/5,gold);text(ceil(r.temp),x+36,y-20,16,white)}
  }
 }
 pedal('L');pedal('R');
 if(r.stored)text('Känguru bereit',W-110,390,19,gold,'center',167,ink,5)
}
function drawTrack(track,scroll,curve,k){
 const lastIndex=track.index((scroll+W+130)/k);
 for(let i=track.index((scroll-130)/k);i<=lastIndex;i++){
  const mark=track.markers[i],m=mark.m,x=mark.x*k-scroll,y=curve(x);
  const e=m.event;
  if(mark.deck){
   const {left,right,top}=mark.deck,a=left*k-scroll,b=right*k-scroll;
   const roof=y-(top-track.h(mark.x))*k,shade=e==='Tunnel'?'#435469':'#b46238';
   if(e==='Tunnel')box(a,roof,b-a,Math.max(k*8,y-roof+20),0,'#10192877');
   for(const u of [a+6,b-6])line(u,roof,u,curve(u),shade,8);
   box(a,roof,b-a,Math.max(5,k*1.6),2,shade,ink,2);
   for(let u=a;u<b-16;u+=28)line(u,roof+2,u+14,roof+2,gold,3);
   sticker(a+20,roof-28,.65,e,gold)
  }else if(['Magnetkran','Kranhaken'].includes(e)){
   const h=e==='Kranhaken'?10+5*sin(r.age*2):15;
   line(x-44,y,x-44,y-23*k,ink,8);line(x-50,y-23*k,x+14,y-23*k,gold,7);
   line(x,y-23*k,x,y-h*k,ink,3);oval(x,y-h*k,10,10,orange,ink,3);
   sticker(x,y-24*k,.6,e,gold)
  }else if(['Aufwind','Ventilator','Förderband','Öl','Schlamm','Sprungplatte'].includes(e)){
   const color=e==='Schlamm'?'#b47746':e==='Öl'?'#875bd7':e==='Sprungplatte'?gold:aqua;
   const half=e==='Sprungplatte'?18:m.length*k*.5;
   for(let u=max(-30,x-half);u<min(W+25,x+half);u+=14){
    line(u,curve(u)-3,u+12,curve(u+12)-3,color,6);
    if(e==='Aufwind'||e==='Ventilator'||e==='Förderband')
     text(e==='Aufwind'?'↑':'›',u,curve(u)-18-(e==='Förderband'?0:(r.age*55+u)%76),20,color,'center',19,ink,2)
   }
   sticker(x,y-105,.66,e,color)
  }
  if(m.decor!=='Keins'){
   at(x+35,curve(x+35)+3,.7);
   if(m.decor==='Reifen')for(let j=0;j<3;j++)oval(j*23,-17-j%2*26,18,18,'#546476',ink,9);
   if(m.decor==='Container'){box(-46,-43,92,44,4,'#478e89',ink,4);for(let n=-35;n<45;n+=15)line(n,-39,n,-6,ink,3)}
   if(m.decor==='Fass'){box(-17,-47,34,48,7,orange,ink,4);line(-16,-25,16,-25,cream,6)}
   if(m.decor==='Kran'){line(0,0,0,-125,ink,12);line(-54,-120,48,-120,gold,10);line(-48,-120,-48,-72,ink,3);oval(-48,-68,9,9,orange,ink,4)}
   end()
  }
  if(m.event==='Schutthaufen'){
   for(let j=-2;j<=2;j++)oval(x+j*8,y-4,9,17-5*abs(j),'#b27550',ink,2);
   sticker(x-45,y-78,.61,'Schutt −15 %',orange)
  }else if(m.event.endsWith('wind'))sticker(x,y-90,.7,m.event,aqua);
  if(m.surface!=='Beton')sticker(x+56,y-54,.52,m.surface,cream)
 }
 for(const [pos,label] of [[track.doc.portal,'KÄSEMOND'],[track.doc.finish,'ZIEL']]){
  const x=pos*k-scroll;if(x< -100||x>W+100)continue;
  const y=clamp(curve(x),206,490);
  oval(x,y-70,47,83,'#68e0db55',ink,14);oval(x,y-70,47,83,null,aqua,7);
  for(let j=0;j<8;j++)glint(x+47*cos(t+j*.785),y-70+83*sin(t+j*.785),6,gold);
  sticker(x,y-169,1,label,gold)
 }
}
function playfield(){
 const f=state==='play'&&previousView?clamp(acc/T.dt,0,1):1,prev=previousView||viewState();
 const mix=(a,b)=>a+(b-a)*f,px=mix(prev.x,r.x),py=mix(prev.y,r.y),pa=mix(prev.a,r.a),pz=mix(prev.zoom,zoom),pc=mix(prev.camY,camY);
 const z=r.lastZone,ground=r.h(px),h=max(0,py-ground);
 const q=launchBlend(),v=1-q,displayZoom=pz*(1+v),rx=W*.30+W*.10*v;
 const level=375+clamp((pc-ground)*pz,-25,19)+45*v;
 const ry=max(168,level-h*displayZoom),sy=ry+py*displayZoom,scroll=px*displayZoom-rx,rs=clamp(.24+.025*zoom,.32,.49)*(1+v);
 const offset=launchOffset()*v;
 const samples=new Map();
 const curve=x=>{if(!samples.has(x))samples.set(x,sy-r.track.h((scroll+x)/displayZoom)*displayZoom);return samples.get(x)};
 sky(z,px*5,level-48);
 for(let i=max(1,ceil(scroll/displayZoom/100));i*100*displayZoom<scroll+W+36;i+=max(1,ceil(104/(displayZoom*100)))){
  const x=i*100*displayZoom-scroll,y=curve(x);
  line(x,y,x,y-64,ink,5);box(x-37,y-76,74,28,5,cream,ink,3);text(i*100+(i%5?' m':' TANK'),x,y-61,16,ink,'center',67)
 }
 if(save.best>0){
  let x=save.best*displayZoom-scroll,y=curve(x);
  if(x>-100&&x<W+50){line(x,y-128,x,y,ink,5);box(x-3,y-128,84,31,3,gold,ink,3);text('BESTE',x+39,y-111,18)}
 }
 drawTrack(r.track,scroll,curve,displayZoom);
 road(z,scroll,curve,displayZoom);
 if(r.lab)text('TESTFAHRT',W/2,135,18,gold,'center',165,ink,4);
 drawLaunchFork(-scroll,curve,displayZoom);
 for(const m of r.pickups){
  const x=m.x*displayZoom-scroll,y=sy-m.y*displayZoom-26;
  if(x>W+30||x< -30)continue;
  if(r.fx[5]&&Math.hypot(m.x-r.x,m.y-r.y)<17+2*r.g[15])line(x,y,rx,ry-26,aqua,4);
  oval(x,y,27+sin(t*6)*2,27+sin(t*6)*2,'#ffffceaa');token(m.k,x,y,1);glint(x+16,y-16,6+sin(t*7)*2)
 }
 oval(rx,curve(rx)+4,43*max(.42,1-h*.035),6,'#1c243c55');
 for(let v of burst)glint(rx+v.u,ry+v.v-27,v.life*11,v.color);
 if(!r.ground&&h>1){
  const y=curve(rx),a=r.s(r.x);
  line(rx-32*cos(a),y+32*sin(a),rx+32*cos(a),y-32*sin(a),aqua,6)
 }
 racer(rx+offset,ry-2,rs,-pa,r.g,0,false,r.ended?2:r.vy< -14||r.fx[0]?1:0,px*.6,r.charge*10+r.squash*21);
 if(r.flightActive||state==='launch')flightRig(rx+offset,ry-2,rs,-pa,r.wing,r.drive,r.thrust&&!r.ground&&r.engineLeft>0,0);
 if(r.detach&&r.age-r.detach.age<1.6){
  const d=r.detach,a=r.age-d.age,px=d.x*displayZoom-scroll+d.vx*.6*a*displayZoom,py=sy-d.y*displayZoom+55*a*a;
  flightRig(px,py,rs,-d.a+a*3,r.wing,r.drive,false,a);
 }
 rig(r,rx+offset,ry-2,rs);
 if(tag&&r.age-tag.tm<1.17){
  const y=ry<230?ry+65:ry-122-17*(r.age-tag.tm);
  text(tag.label,rx,y,23,tag.col||gold,'center',250,ink,6)
 }
 if(state!=='launch'&&firedAt!==null&&r.age<2&&!r.still&&!r.ended){const label=r.pull===1?'100 % · Perfekt! +5 % Schub':Math.round(r.pull*100)+' %';box(W/2-210,75,420,54,14,ink);text(label,W/2,102,28,gold,'center',400)}
 if(state!=='launch'){c.save();c.globalAlpha=q;instruments();c.restore()}
}
function pause(){
 if(state!=='play')return;r.thrust=false;r.pedal("L",false,true);r.pedal("R",false,true);go('pause');audio.sleep()
}
function resume(){audio.wake();go('play')}
function pauseScreen(){
 playfield();buttons=[];c.fillStyle='#0c1528a8';c.fillRect(0,0,W,H);
 const x=W/2;
 box(x-259,43,518,451,25,cream,ink,5);text('Boxenstopp',x,98,45);
 text(round(r.best)+' m   •   '+T.districts[r.lastZone][1],x,145,22);
 button(x-209,184,418,63,'Weiter',resume,gold,30);
 button(x-209,269,202,56,'Flugschule',()=>{returnTo='pause';go('help')},aqua,21);
 button(x+7,269,202,56,'Einstellungen',()=>{returnTo='pause';go('settings')},aqua,21);
 button(x-209,349,418,53,'Fahrt beenden',finish,cream,23);
 text(r.lab?'Testfahrt · kein Pfand oder Rekord':'Die Strecke zählt. Die Zielprämie entfällt.',x,449,18,'#526976')
}
const quips=['Das war so nicht mit dem TÜV abgesprochen.','Der Deckel hat alles gegeben.','Restmüll mit Fernweh.','Die Versicherung möchte das Video sehen.','So nah war der Boden noch nie.','Die Nachbarn sammeln Unterschriften.','Das Protokoll riecht nach Banane.'];
function results(){
 sky(r.lastZone,r.x*6,385);c.fillStyle='#15233887';c.fillRect(0,0,W,H);
 let w=min(860,W-61),x=W/2,l=x-w/2;
 box(l,34,w,463,24,cream,ink,5);
 let cx=l+w*.278;
 oval(cx,329,113,13,'#15243821');racer(cx,322,.91,-.12,r.g,0,false,report.record?0:2,2);
 sticker(cx,95,1.28,report.firstWorld?'WELTENBUMMLER!':report.record?'NEUER REKORD!':'FEIERABEND',report.record?gold:aqua);
 text(report.firstWorld?'Alle Abschnitte entdeckt!':report.awards.length?'Abzeichen: '+report.awards[0][0]:quips[(save.runs-1)%quips.length],cx,370,19,ink,'center',w*.49);
 const u=l+w*.52,v=l+w-36;
 text(report.distance+' m',u,109,58,ink,'left',v-u);
 text(T.districts[r.lastZone][1]+'    /    '+round(r.top*1.8)+' km/h',u,162,20,'#357279','left',v-u);
 const numbers=[[r.reason,''],['Landungen · davon gut',r.landings+' / '+r.clean],['Saltos',r.flips+'   (+'+r.coins+' P)'],['Meilensteine','+'+report.milestoneCoins+' P']];
 for(let [i,[lab,val]]of numbers.entries()){
  text(lab,u,199+i*30,21,ink,'left');text(val,v,199+i*30,21,ink,'right')
 }
 line(u,308,v,308,'#c7c3ac',2);
 coin(u+17,337,1.1);text('+'+report.payout+' Pfand',u+45,338,24,'#167361','left',v-u-45);
 text('Strecke '+report.distanceCoins+'  ·  Sonstiges '+report.otherCoins,u,369,16,ink,'left',v-u);
 button(l+22,410,w*.21,57,'Menü',()=>go('home'),cream,22);
 button(l+w*.21+34,410,w*.33,57,'Werkstatt',shop,aqua,24);
 button(l+w*.54+46,410,w*.46-68,57,'Nochmal!',start,gold,26)
}
function back(){
 if(shopInfo){shopInfo=null;return true}
 if(state==='home')return false;
 if(state==='play')pause();
 else if(state==='launch'){unhook();go('home')}
 else if(state==='pause')resume();
 else if(state==='reset')go('settings');
 else if(state==='settings'||state==='help'){go(returnTo);if(returnTo==='pause')audio.sleep()}
 else if(state!=='landing')go('home');
 return true
}
window.gameBack=back;
function cancelInput(){
 touch=null;fingers.clear();
 if(state==='launch')unhook();
 if(state==='play'){r.thrust=false;r.pedal("L",false,true);r.pedal("R",false,true)}
}
window.sleepGame=()=>{
 cancelInput();
 // A release already committed the shot. Resume it from pause after a focus change.
 if(state==='launch'&&firedAt!==null)go('play');
 pause();audio.sleep()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleepGame()});
addEventListener('blur',sleepGame);
function point(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)/b.width*W,y:(e.clientY-b.top)/b.height*H}
}
function control(x,y){
 if(r.drive&&r.engineLeft>0&&x>W-217&&y>=275&&y<=358)return 'motor';
 if(y>364&&x<min(W*.26,252))return 'L';
 if(y>364&&x>W-min(W*.26,252))return 'R';
 for(let i=0;i<4;i++){
  const [u,v]=slotPos(i);
  if(abs(x-u)<42&&abs(y-v)<42&&r.slots[i]!=null)return i
 }
 return null
}
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();if(e.button!==0||state==='landing'||(state==='launch'&&firedAt!==null))return;
 audio.wake();
 const {x,y}=point(e),b=hit(x,y),id=e.pointerId;
 if(state==='play'){
  const k=control(x,y);
  if(k===null&&!b)return;
  const key=k??('b'+b.x+','+b.y);
  if([...fingers.values()].some(f=>f.key===key))return;
  fingers.set(id,{key,b,k,item:r.slots[k],stamp:r.revisions[k]});
  canvas.setPointerCapture(id);
  if(k==='motor')r.thrust=true;else if(k==='L'||k==='R')r.pedal(k,true);
  return
 }
 if(touch)return;
 touch={id,x,y,button:b,dy:0};
 canvas.setPointerCapture(id);
 if(state==='launch'&&!b)windUp(e.timeStamp)
});
canvas.addEventListener('pointermove',e=>{
 if(touch&&touch.id===e.pointerId)touch.dy=point(e).y-touch.y
});
canvas.addEventListener('pointerup',e=>{
 const {x,y}=point(e),id=e.pointerId,f=fingers.get(id);
 if(f){
  fingers.delete(id);
  if(state!=='play')return;
  const {k,b,item,stamp}=f;
  if(k==='motor')r.thrust=false;else if(k==='L'||k==='R')r.pedal(k,false);
  else if(b){if(hit(x,y)?.x===b.x&&hit(x,y)?.y===b.y)b.fn()}
  else if(control(x,y)===k&&item===r.slots[k]&&stamp===r.revisions[k])r.use(k);
  return
 }
 if(!touch||touch.id!==id)return;
 let last=touch;touch=null;
 const b=last.button;
 if(state==='home'&&last.y<84&&y-last.y>=72&&abs(x-last.x)<y-last.y){
  if(window.TrashUpdates)TrashUpdates.check();else tell('Updates gibt es in der Android-App')
 }else if(b){
  if(x>=b.x-6&&x<=b.x+b.w+6&&y>=b.y-6&&y<=b.y+b.h+6){audio.play('tap');b.fn()}
 }else if(state==='launch')releaseBand(e.timeStamp)
});
for(const type of ['pointercancel','lostpointercapture']){
 canvas.addEventListener(type,e=>{
  const f=fingers.get(e.pointerId);
  if(f){
   fingers.delete(e.pointerId);
   if(f.k==='motor')r.thrust=false;else if(f.k==='L'||f.k==='R')r.pedal(f.k,false,true)
  }
  if(touch&&touch.id===e.pointerId)cancelInput()
 })
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function draw(){
 buttons=[];
 switch(state){
 case 'home':home();break;case 'shop':workshop();if(shopInfo)drawShopInfo();break;case 'album':journal();break;
 case 'help':help();break;case 'settings':settings();break;case 'reset':resetScreen();break;case 'pause':pauseScreen();break;
 case 'launch':launcher();break;
 case 'play':case 'landing':playfield();break;case 'result':results();break
 }
 if((t-noticeAt<1.55&&(state==='shop'||state==='home'))||!persistent){
  box(W/2-205,19,410,50,16,ink);text(persistent?notice:'Spielstand kann nicht gespeichert werden',W/2,45,19,gold,'center',389);
  if(notice.startsWith('Neue Stufe:'))for(let i=0;i<5;i++)glint(W/2-190+i*95,16+sin(t*12+i)*6,6+sin(t*9+i)*3,gold)
 }
 if(fade>0){c.fillStyle='rgba(25,36,56,'+fade*3+')';c.fillRect(0,0,W,H)}
}
function frame(now){
 const interval=state==='launch'||state==='play'||state==='landing'?0:state==='home'||state==='shop'?30:65;
 if(now-prior<interval&&!touch&&fade<=0&&buttons.length>0){requestAnimationFrame(frame);return}
 if(state==='play'&&prior){const ms=now-prior;frameStats.count++;frameStats.sum+=ms;frameStats.max=max(frameStats.max,ms);if(ms>20)frameStats.slow++}
 const dt=clamp((now-prior)*.001,0,.085);prior=now;if(state!=='pause')t+=dt;fade-=dt;
 update(dt);audio.tick();draw();requestAnimationFrame(frame)
}
document.fonts.load('24px Lilita').catch(()=>{}).then(()=>requestAnimationFrame(frame));
