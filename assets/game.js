'use strict';
const key='trashonaut.v1';
let save=T.fresh(),persistent=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(key)||'{}'))}catch(e){persistent=false}
function store(){try{localStorage.setItem(key,JSON.stringify(save));persistent=true}catch(e){persistent=false}}
let state='home',returnTo='home',r=null,report=null,selected=0,page=0,detail=0,
 buttons=[],touch=null,lastTap=-1,acc=0,prior=0,fade=0,notice='',noticeAt=-10,scale=1;
function resize(){
 let w=innerWidth,h=innerHeight;W=clamp(round(H*w/h),860,1320);
 let ratio=min(w/W,h/H);scale=min(2.15,devicePixelRatio*ratio);
 canvas.width=round(W*scale);canvas.height=round(H*scale);
 canvas.style.width=W*ratio+'px';canvas.style.height=H*ratio+'px';
 c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round'
}
addEventListener('resize',resize);resize();
function go(next){state=next;touch=null;lastTap=-1;fade=.13;acc=0;buttons=[]}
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
function emblem(x,y){purse(x,y);box(x+142,y,166,40,22,ink);star(x+164,y+19,13,gold,null);text(save.best+' m',x+235,y+21,22,white,'center',105)}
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
 if(save.owned.some(l=>l<10&&T.cost(l)<=save.cash))oval(mx+u*.05-12,392,9,9,orange,ink,3);
 let next=T.districts[T.zone(save.best)+1];
 if(save.best>0){
  const goal=next?next[1]+' bei '+next[0]+' m':save.best<7250?'Endspurt  •  7.250 m':'Alle Welten erreicht!';
  box(rx-136,463,272,46,16,ink);text(goal,rx,487,20,cream,'center',255)
 }else sticker(rx,483,.95,'Nr. 01  •  Restmüll',cream)
}
function shop(){selected=save.owned.findIndex(l=>l<10&&T.cost(l)<=save.cash);if(selected<0)selected=0;go('shop')}
function buy(){
 let i=selected,l=save.owned[i];if(l>=10||save.cash<T.cost(l))return;
 save.cash-=T.cost(l);save.owned[i]++;save.gear[i]=l+1;store();audio.play('buy');tell('Eingebaut!  '+T.partName(i,l+1))
}
function workshop(){
 menuScreen('Werkstatt');
 const w=W*.54-21,cw=(w-14)/2,xx=W*.54+19,rw=W-xx-24;
 for(let i=0;i<8;i++){
  const x=23+i%2*(cw+10),y=93+floor(i/2)*93,l=save.owned[i],active=i===selected;
  hot(x,y,cw,81,()=>{selected=i});
  box(x,y+4,cw,81,14,'#101929');
  box(x,y,cw,81,14,active?gold:cream,ink,3);
  partIcon(i,x+28,y+30,.99);
  text(T.parts[i][0],x+52,y+25,21,ink,'left',cw-67);
  let cost=l===10?'Max.':T.cost(l)+' P';
  text('Stufe '+save.gear[i],x+52,y+47,15,ink,'left');
  text(cost,x+cw-12,y+47,16,l===10||save.cash>=T.cost(l)?'#08755e':'#955038','right');
  let dx=(cw-24)/10;
  for(let n=0;n<10;n++)box(x+12+n*dx,y+62,dx-3,8,3,n<save.gear[i]?ink:n<l?'#459396':'#17233830')
 }
 const i=selected,l=save.owned[i],lv=save.gear[i],x=xx+rw/2;
 box(xx,93,rw,359,18,'#d7f3ee',ink,4);
 box(xx+10,103,rw-20,137,12,'#9bdbd6');
 oval(x,223,74,7,'#18253936');racer(x,222,.53,-.06,save.gear,0,false,0,t);
 text(T.partName(i,lv),x,262,24,ink,'center',rw-24);
 text(T.parts[i][1],x,288,18,'#335473','center',rw-28,'',2,true);
 if(l>0){
  button(xx+16,307,47,37,'–',lv>0?()=>{save.gear[i]--;store()}:null,cream,22);
  button(xx+rw-63,307,47,37,'+',lv<l?()=>{save.gear[i]++;store()}:null,cream,22);
 }
 text('Montiert: '+lv+' von '+l,x,328,18,ink,'center',rw-137);
 if(l<10){
  text('Nächste Stufe: +'+T.gain(i,l)+' m Basis',x,371,19,'#20534e','center',rw-24);
  button(xx+13,391,rw-26,46,'Kaufen & einbauen  ·  '+T.cost(l)+' P',save.cash>=T.cost(l)?buy:null,gold,20)
 }else text('Komplett ausgebaut!',x,399,24,'#117663');
 text('Basisweite  '+T.base(save.gear)+' m',23,495,22,cream,'left',w*.56);
 button(xx,469,rw,48,'Abflug!',start,gold,24);
 button(23+w*.6,469,w*.39-4,48,'Album',album,cream,20)
}
function album(){page=0;detail=save.hits.slice(0,18).findIndex(n=>n>0);if(detail<0)detail=0;go('album')}
function journal(){
 menuScreen('Sammelalbum');
 const tab=(W-58)/4;
 ['Fundstücke','Sonderfälle','Abzeichen','Statistik'].forEach((n,i)=>button(20+i*(tab+6),86,tab,43,n,()=>{
  page=i;detail=i<2?max(0,save.hits.slice(i?18:0,i?26:18).findIndex(v=>v>0)):0
 },i===page?gold:cream,20));
 if(page<2){
  let list=page?T.events:T.items,offset=page?18:0,cols=page?4:6,rows=list.length/cols;
  let gap=(W*.54-20)/cols,dh=278/rows,w=W*.46-31,xx=W*.54+10,x=xx+w/2;
  for(let j=0;j<list.length;j++){
   let bx=19+j%cols*gap,by=168+floor(j/cols)*dh,cx=bx+(gap-8)*.5,cy=by+(dh-9)*.5;
   hot(bx,by,gap-8,dh-9,()=>{detail=j});
   box(bx,by,gap-8,dh-9,13,detail===j?gold:'#f9f4d9',ink,3);
   if(save.hits[j+offset]){
    if(page)sceneIcon(j,cx,cy,.57);else token(j,cx,cy,1.33)
   }else text('?',cx,cy,34,'#90968c');
  }
  text(save.hits.slice(offset,offset+list.length).filter(Boolean).length+' / '+list.length+' entdeckt',W*.27,477,22,cream);
  box(xx,168,w,319,17,cream,ink,3);
  let [n,joke,type]=list[detail],count=save.hits[detail+offset];
  if(count){
   if(page)sceneIcon(detail,x,242,1.04);else token(detail,x,242,2.1);
   text(n,x,324,26,ink,'center',w-32);text(joke,x,360,17,ink,'center',w-35,'',1,true);
   text(page?'Kleiner Schub':T.fx[type],x,401,21,'#14806b');
   text(count+'× entdeckt',x,451,19,ink)
  }else{
   text('?',x,265,80,'#859393');text('Noch unbekannt',x,344,26);text('Die Akte bleibt vorerst geschlossen.',x,381,18,ink,'center',w-30)
  }
 }else if(page===2){
  let w=(W-66)/3;
  T.badges.forEach(([n,desc,won],i)=>{
   let x=22+i%3*(w+11),y=155+floor(i/3)*89;
   box(x,y,w,79,12,won(save)?gold:'#39536b');
   star(x+27,y+37,16,won(save)?cream:'#83a3b5');
   text(n,x+51,y+26,21,won(save)?ink:cream,'left',w-63);
   text(desc,x+51,y+53,16,won(save)?ink:'#b7d5de','left',w-63,'',1,true)
  })
 }else{
  let stats=[['Rekord',save.best+' m'],['Gesamtstrecke',(save.total/1000).toFixed(2).replace('.',',')+' km'],['Fahrten',save.runs],['Spitzentempo',save.top+' km/h'],['Flughöhe',save.alt+' m'],['Beste Landungen pro Fahrt',save.clean],['Gekaufte Stufen',save.owned.reduce((a,b)=>a+b)+'/80'],['Funde',save.hits.reduce((a,b)=>a+b)],['Weiteste Welt',T.districts[T.zone(save.best)][1]]];
  let w=(W-68)/3;
  stats.forEach(([n,v],i)=>{
   let x=22+i%3*(w+12),y=159+floor(i/3)*114;
   box(x,y,w,101,15,'#345069');text(n,x+w/2,y+26,19,cream,'center',w-24);text(v,x+w/2,y+66,31,gold,'center',w-25)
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
 text('Spielstand und Einstellungen werden auf diesem Gerät gespeichert.',x,431,18,cream,'center',W-70,'',1,true);
 text('Trashonaut   •   1.1.0    /    Schrift: Lilita One von Juan Montoreano (OFL)',x,478,16,fog)
}
function help(){
 menuScreen('Flugschule');
 const rows=[
 ['01','Gummiband spannen','Halten und im grünen Feld loslassen. Bis zu 4 % extra!'],
 ['02','Halten im Sinkflug','Der Deckel bremst den Fall und verlängert die Fahrt.'],
 ['03','Am Boden halten, loslassen','Spanne die Feder. Löse sie kurz vor der Kuppe.'],
 ['04','Doppeltippen','Gibt Schub bei vollem Blitz. Bodennah bringt er mehr.'],
 ['05','Pfand verdienen','Jede Fahrt bringt Pfand. Rüste damit die Tonne auf.']
 ];
 rows.forEach(([j,label,desc],i)=>{
  let y=89+i*71;box(32,y,W-64,60,12,'#35516b');
  text(j,67,y+31,23,aqua);text(label,108,y+31,21,gold,'left',W*.291);text(desc,W*.441,y+31,17,white,'left',W*.559-50,'',1,true)
 });
 button(W/2-170,458,340,52,returnTo==='pause'?'Zurück zur Pause':'Abflug!',returnTo==='pause'?back:start,gold,24)
}

const pixels=document.createElement('canvas'), tiny=pixels.getContext('2d',{alpha:false});
let burst=[],banner=null,sc=null,tag=null,zoneMsg=null,zoom=8,camY=0,doneAt=0,flyY=0,finalDrop=0,bestPassed=false;
function sceneIcon(id,x,y,k){
 at(x,y,k);
 switch(id){
 case 0:
  box(-53,-27,66,47,5,aqua,ink,4);box(12,-16,35,36,5,gold,ink,4);
  box(23,-11,19,15,2,'#91dbe8',ink,3);text('MÜLL',-20,-2,18);
  for(let i of [-32,30]){oval(i,23,11,11,ink);oval(i,23,5,5,cream)}break;
 case 1:
  p('M-42 5 Q-42 -19 -9 -6 L12 -14 Q11 -39 31 -27 Q42 -18 25 -10 L52 -2 23 -4 Q1 21 -42 5Z',cream,ink,3);
  p('M-8 0 Q-38 -6 -37 -34 L-15 -19 -18 -34 Q8 -18 0 0Z',white,ink,3);oval(23,-20,3,3,ink);
  line(-33,8,-54,20,orange);line(-26,8,-46,24,orange);break;
 case 2:
  at(0,0,1,-.28);box(-49,-24,98,48,5,cream,orange,5);text('ERLAUBT',0,1,21,orange);end();break;
 case 3:
  box(-51,-28,102,57,7,ink);box(-46,-22,91,38,5,'#ff5531');text('LIVE',0,-2,30,white);line(-28,22,12,22,cream,4);break;
 case 4:
  p('M-25 -40 L26 2 4 5 18 29 3 37 -9 12 -23 27Z',white,ink,4);break;
 case 5:
  oval(0,-8,30,26,aqua,ink,4);oval(0,-12,14,15,'#68d54a',ink,3);
  for(let s of [-1,1])oval(6*s,-12,3,5,ink);
  oval(0,6,56,15,'#aba8f2',ink,4);for(let n=-36;n<=36;n+=18)oval(n,6,5,5,gold,ink,2);break;
 case 6:
  box(-45,-31,90,64,3,ink);for(let i=-38;i<=37;i+=12){box(i,-27,6,6,1,cream);box(i,22,6,6,1,cream)}
  text('ENDE?',0,0,25,cream);break;
 case 7:
  for(let [j,row] of ['1000001','0111110','1101011','1111111','0101010','1000001'].entries()){
   for(let i=0;i<7;i++)if(row[i]==='1')box(i*11-38,j*11-33,11,11,0,aqua,ink,1)
  }
 }
 end()
}
function shower(col,num,kind){
 for(let i=0;i<num;i++)burst.push({u:0,v:0,dx:-45-Math.random()*210,dy:Math.random()*180-155,life:.45+Math.random()*.38,color:col,kind})
}
function eventMsg(kind,n){
 const tm=r.age;
 if(kind!=='land'||n>8)audio.play(kind);
 if(kind==='item'){
  banner={id:n,tm};shower(gold,8,true)
 }else if(kind==='event'){
  sc={id:n,tm};shower(aqua,12,true)
 }else if(kind==='zone')zoneMsg={id:n,tm};
 else if(kind==='good'||kind==='delay'||kind==='boost'){
  tag={label:kind==='good'?n:kind==='delay'?'Kaffee wirkt!':'Schuuub!',tm};
  shower(kind==='boost'?orange:cream,10,true)
 }else if(kind==='land'&&n>8)shower(cream,7,false)
}
function finish(){
 if(!r||report)return;
 report=T.settle(save,r);store();
 go(r.ended?'landing':'result');doneAt=t;flyY=r.h;finalDrop=flyY;
 audio.play(report.record?'record':'end')
}
function update(dt){
 if(state==='launch'){animateLaunch();return}
 if(state==='landing'){
  const f=(t-doneAt)/.76;
  finalDrop=max(0,flyY*(1-f*f));
  if(f>=1){go('result');if(flyY>3)audio.play('land')}
  return
 }
 if(state!=='play')return;
 acc+=dt;
 while(acc>=T.dt&&!r.ended){
  r.step();acc-=T.dt;
  let target=clamp(11.4-.066*r.v,4.2,9.3);
  zoom+=(min(target,227/(r.h+6))-zoom)*.043;
  camY+=(T.terrain(r.x)-camY)*.046;
  if(save.best>0&&!bestPassed&&r.x>save.best+.5){
   bestPassed=true;tag={label:'Neuer Rekord!',tm:r.age};shower(gold,18,true)
  }
 }
 for(let v of burst){v.life-=dt;v.u+=dt*v.dx;v.v+=dt*v.dy;v.dy+=dt*240}
 burst=burst.filter(v=>v.life>0);
 if(r.ended)finish()
}
function playfield(){
 const z=r.lastZone,dist=T.districts[z],age=r.age,rx=W*.286,ground=T.terrain(r.x),
   h=r.ended?finalDrop:r.h,level=405+clamp((camY-ground)*zoom,-30,37),ry=max(137,level-h*zoom),
   sy=ry+(h+ground)*zoom,scroll=r.x*zoom-rx,rs=clamp(.22+.029*zoom,.278,.49);
 const curve=x=>sy-T.terrain((scroll+x)/zoom)*zoom;
 sky(z,r.x*5,level-48);
 // Record flag and metre posts are anchored to the same curve as the wheels.
 for(let i=ceil((scroll/zoom)/100);i*100*zoom<scroll+W+36;i++){
  if(i<1)continue;
  const x=i*100*zoom-scroll,y=curve(x);
  line(x,y,x,y-64,ink,6);box(x-37,y-76,74,28,5,cream,ink,3);
  text(i*100+' m',x,y-61,16,ink,'center',67)
 }
 if(save.best>0){
  let x=save.best*zoom-scroll,y=curve(x);
  if(x>-100&&x<W+50){line(x,y-128,x,y,ink,5);box(x-3,y-128,84,31,3,gold,ink,3);text('BESTE',x+39,y-111,18)}
 }
 if(r.x<75){
  let x=-scroll-53,y=curve(x);
  at(x,y,.88);line(-15,0,-15,-76,ink,13);line(-15,-74,-37,-113,ink,11);line(-15,-74,9,-113,ink,11);
  line(-37,-113,9,-113,metal[ceil(r.g[0]/2)],6);sticker(-49,-36,.69,'LOS GEHT’S');end()
 }
 road(z,scroll,curve);
 for(let i=r.index;i<r.pickups.length;i++){
  const m=r.pickups[i],x=m.x*zoom-scroll,y=sy-m.y*zoom;
  if(x>W+24)break;if(m.taken||y<50)continue;
  let a=sin(t*3+i);oval(x,y,26+a*2,26+a*2,'#ffffce6b');token(m.id,x,y+a*2,.96);glint(x+15,y-15,4+a*2)
 }
 let evt=sc&&(age-sc.tm<2.8)?sc.id:-1;
 if(evt>=0){
  let f=(age-sc.tm)/2.8,ax=rx+160+sin(f*6)*63,ay=155+cos(t*3)*9;
  if(evt===5){ax=rx;ay=max(104,ry-182);c.beginPath();c.moveTo(ax-14,ay+6);c.lineTo(rx-61,ry);c.lineTo(rx+61,ry);c.lineTo(ax+14,ay+6);paint('#99ffcb88')}
  if(evt===0){ax=W*(1-f*1.2);ay=curve(ax)-31}
  if(evt===1){ax=W*f;ay=150+sin(f*11)*33}
  if(evt===4){ax=rx+130-80*sin(f*PI);ay=ry-94}
  if(evt===6){ax=rx+226;ay=290-f*203}
  sceneIcon(evt,ax,ay,.92+sin(f*PI)*.16)
 }
 oval(rx,curve(rx)+4,43*max(.42,1-h*.035),6,'#1c243c55');
 for(let v of burst)if(v.kind)glint(rx+v.u,ry+v.v-27,v.life*10,v.color);else oval(rx+v.u,ry+v.v,7*v.life,6*v.life,v.color);
 if(r.magnet>0)oval(rx,ry-31,68+sin(t*6)*5,68+sin(t*6)*5,'#6dffdb28',aqua,2);
 if(r.wind>0||r.heat>0)for(let i=0;i<7;i++){
  let x=rx-60-((t*396+i*154)%130);line(x,ry-12*i,x-34,ry-12*i,cream,2.4)
 }
 racer(rx,ry-2,rs,-r.tilt*.73*(r.ended?0:1),r.g,r.glide,r.heat>0&&!r.ended,r.ended?2:r.vy<-14||r.heat>0?1:0,r.x*.6,r.comp*10);
 if(evt===7){
  const pix=8;
  if(pixels.width!==ceil(W/pix)||pixels.height!==ceil(H/pix)){
   pixels.width=ceil(W/pix);pixels.height=ceil(H/pix)
  }
  tiny.drawImage(canvas,0,0,pixels.width,pixels.height);
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(pixels,0,0,W,H);c.restore()
 }
 if(evt===3){
  box(22,151,98,33,6,'#ed332a');oval(41,168,6,6,sin(t*8)>0?white:orange);
  text('LIVE',80,168,21,white);text('TONNE BRICHT AUS',139,169,21,white,'left',244,ink,4)
 }
 if(evt===6){
  const y=347-(age-sc.tm)*76;
  text('Eine Produktion von',rx+226,y,18,cream,'center',212,ink,4);
  text('TONNE & SOHN',rx+226,y+25,23,gold,'center',200,ink,4)
 }
 if(tag&&age-tag.tm<1.04)text(tag.label,rx,ry-98-23*(age-tag.tm),22,gold,'center',230,ink,5);
 if(banner&&age-banner.tm<2.1){
  let [n,desc,kind]=T.items[banner.id],w=min(W*.40,398);
  box(W-w-20,91,w,72,16,'#192438ed');token(banner.id,W-w+13,126,1.05);
  text(n,W-w+44,113,20,gold,'left',w-81);
  text(desc,W-w+44,140,16,white,'left',w-78,'',1,true)
 }
 if(evt>=0||zoneMsg&&age-zoneMsg.tm<2.6){
  const [title,joke]=evt>=0?T.events[evt]:T.districts[z].slice(1);
  let w=min(431,W*.47);box(W-w-25,H-99,w,75,13,cream,ink,3);
  text(title,W-w/2-25,H-75,23,'#a23823','center',w-23);
  text(joke,W-w/2-25,H-46,17,ink,'center',w-23,'',1,true)
 }
 // Instruments
 box(18,16,231,65,16,ink);
 text(round(r.x)+' m',36,42,30,gold,'left',119);
 text(round(r.v*3.6)+' km/h',234,43,17,cream,'right',82);
 box(35,63,198,7,3,'#53627a');box(35,63,max(1,198*min(1,r.stock/r.b)),7,3,aqua);
 let e=save.best>r.x?'Bestweite '+save.best+' m':('Höhe  '+round(h)+' m');
 box(18,88,209,33,13,'#192438dd');text(e,122,105,17,cream,'center',193);
 let zoneWidth=min(335,W-536);
 box((W-zoneWidth)/2,16,zoneWidth,47,16,ink);text(String(z+1).padStart(2,'0')+'   /   '+dist[1],W/2,40,22,white,'center',zoneWidth-25);
 box(W-239,16,148,63,16,ink);bolt(W-215,47,.85,r.charge>=1?gold:fog);
 text(r.charge>=1?'Doppeltipp':ceil((1-r.charge)*(10.5-r.g[6]*.56))+' s',W-155,39,17,cream,'center',94);
 box(W-196,57,89,6,3,'#53627a');box(W-196,57,max(1,89*r.charge),6,3,gold);
 button(W-74,18,53,52,'',pause,cream,0,(x,y)=>{box(x-10,y-11,7,22,2,ink);box(x+3,y-11,7,22,2,ink)});
 if(r.held&&r.rolling){box(rx-34,ry+21,68,9,4,ink);box(rx-32,ry+23,max(.1,64*r.comp),5,2,gold)}
 let info=r.magnet>0?'Magnet':r.wind>0?'Rückenwind':r.lift>0?'Auftrieb':r.timer>0?'Wird bearbeitet …':'';
 if(!info&&save.tips&&age<9)info=age<3?'Im Sinkflug halten':age<6?'Bergauf loslassen':'Doppeltipp für Schub';
 if(info){box(18,H-68,244,45,13,ink);text(info,140,H-44,19,cream)}
}
function pause(){
 if(state!=='play')return;r.held=false;r.comp=0;go('pause');audio.sleep()
}
function resume(){audio.wake();go('play')}
function pauseScreen(){
 playfield();buttons=[];c.fillStyle='#0c1528a8';c.fillRect(0,0,W,H);
 const x=W/2;
 box(x-259,43,518,451,25,cream,ink,5);text('Boxenstopp',x,98,45);
 text(round(r.x)+' m   •   '+T.districts[r.lastZone][1],x,145,22);
 button(x-209,184,418,63,'Weiter',resume,gold,30);
 button(x-209,269,202,56,'Flugschule',()=>{returnTo='pause';go('help')},aqua,21);
 button(x+7,269,202,56,'Einstellungen',()=>{returnTo='pause';go('settings')},aqua,21);
 button(x-209,349,418,53,'Fahrt beenden',finish,cream,23);
 text('Die Strecke zählt. Die Zielprämie entfällt.',x,449,18,'#526976')
}
const quips=['Das war so nicht mit dem TÜV abgesprochen.','Der Deckel hat alles gegeben.','Restmüll mit Fernweh.','Die Versicherung möchte das Video sehen.','So nah war der Boden noch nie.','Die Nachbarn sammeln Unterschriften.','Das Protokoll riecht nach Banane.'];
function results(){
 sky(r.lastZone,r.x*6,385);c.fillStyle='#15233887';c.fillRect(0,0,W,H);
 let w=min(860,W-61),x=W/2,l=x-w/2;
 box(l,34,w,463,24,cream,ink,5);
 let cx=l+w*.278;
 oval(cx,329,113,13,'#15243821');racer(cx,322,.91,-.12,r.g,0,false,report.record?0:2,2);
 sticker(cx,95,1.28,report.firstWorld?'WELTENBUMMLER!':report.record?'NEUER REKORD!':'FEIERABEND',report.record?gold:aqua);
 text(report.firstWorld?'Alle 10 Welten entdeckt!':report.awards.length?'Abzeichen: '+report.awards[0][0]:quips[(save.runs-1)%quips.length],cx,370,19,ink,'center',w*.49);
 const u=l+w*.52,v=l+w-36;
 text(report.distance+' m',u,109,58,ink,'left',v-u);
 text(T.districts[r.lastZone][1]+'    /    '+round(r.top*3.6)+' km/h',u,162,20,'#357279','left',v-u);
 // Round cumulative distances so all rows add up to the displayed score.
 const afterLaunch=round(r.launchBonus),afterSkill=round(r.launchBonus+r.skill);
 const launchRow=['Gummiband ('+r.grade+' %)','+'+afterLaunch+' m'];
 const numbers=r.ended?[
  ['Basisweite',r.b+' m'],launchRow,['Fahrtechnik','+'+(afterSkill-afterLaunch)+' m'],
  ['Funde & Zufall','+'+(report.distance-r.b-afterSkill)+' m']
 ]:[['Vorzeitig beendet',''],launchRow,['Funde',r.hits.reduce((a,b)=>a+b)],['Restweite',round(r.stock)+' m']];
 for(let [i,[lab,val]]of numbers.entries()){
  text(lab,u,199+i*30,21,ink,'left');text(val,v,199+i*30,21,ink,'right')
 }
 line(u,308,v,308,'#c7c3ac',2);
 coin(u+17,350,1.1);text('+'+report.payout+' Pfand',u+45,351,26,'#167361','left',v-u-45);
 button(l+22,410,w*.21,57,'Menü',()=>go('home'),cream,22);
 button(l+w*.21+34,410,w*.33,57,'Werkstatt',shop,aqua,24);
 button(l+w*.54+46,410,w*.46-68,57,'Nochmal!',start,gold,26)
}
function back(){
 if(state==='home')return false;
 if(state==='play')pause();
 else if(state==='launch'){unhook();go('home')}
 else if(state==='pause')resume();
 else if(state==='settings'||state==='help'){go(returnTo);if(returnTo==='pause')audio.sleep()}
 else if(state!=='landing')go('home');
 return true
}
window.gameBack=back;
function cancelInput(){
 touch=null;lastTap=-1;
 if(state==='launch')unhook();
 if(state==='play'){r.held=false;r.comp=0}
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
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();if(touch||e.button!==0||state==='landing'||(state==='launch'&&firedAt!==null))return;
 audio.wake();
 const {x,y}=point(e),b=hit(x,y);
 touch={id:e.pointerId,x,y,button:b,at:t};
 canvas.setPointerCapture(e.pointerId);
 if(state==='launch'&&!b)windUp(e.timeStamp);
 if(state==='play'&&!b){
  if(lastTap>0&&t-lastTap<.32){r.boost();lastTap=-1;touch.double=true}
  r.down()
 }
});
canvas.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return;
 let last=touch;touch=null;
 const {x,y}=point(e),b=last.button;
 if(b){
  if(x>=b.x-6&&x<=b.x+b.w+6&&y>=b.y-6&&y<=b.y+b.h+6){audio.play('tap');b.fn()}
 }else if(state==='launch'){
  releaseBand(e.timeStamp)
 }else if(state==='play'){
  r.up();if(!last.double&&t-last.at<.22)lastTap=t
 }
});
for(const type of ['pointercancel','lostpointercapture']){
 canvas.addEventListener(type,e=>{if(touch&&touch.id===e.pointerId)cancelInput()})
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function draw(){
 buttons=[];
 switch(state){
 case 'home':home();break;case 'shop':workshop();break;case 'album':journal();break;
 case 'help':help();break;case 'settings':settings();break;case 'pause':pauseScreen();break;
 case 'launch':launcher();break;
 case 'play':case 'landing':playfield();break;case 'result':results();break
 }
 if((t-noticeAt<1.55&&state==='shop')||!persistent){
  box(W/2-205,19,410,50,16,ink);text(persistent?notice:'Spielstand kann nicht gespeichert werden',W/2,45,19,gold,'center',389)
 }
 if(fade>0){c.fillStyle='rgba(25,36,56,'+fade*3+')';c.fillRect(0,0,W,H)}
}
function frame(now){
 const interval=state==='launch'||state==='play'||state==='landing'?0:state==='home'||state==='shop'?30:65;
 if(now-prior<interval&&!touch&&fade<=0&&buttons.length>0){requestAnimationFrame(frame);return}
 const dt=clamp((now-prior)*.001,0,.085);prior=now;t+=dt;fade-=dt;
 update(dt);audio.tick();draw();requestAnimationFrame(frame)
}
document.fonts.load('24px Lilita').catch(()=>{}).then(()=>requestAnimationFrame(frame));
