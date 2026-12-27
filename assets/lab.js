(()=>{
 const root=document.createElement('section'),$=id=>root.querySelector('#'+id);
 document.body.append(root);
 root.id='studio';root.hidden=true;
 root.innerHTML=`<style>
 #studio{position:fixed;inset:0;overflow:auto;background:#122137;color:#fffbeb;font:14px system-ui;padding:9px 14px;z-index:5}
 #studio * ,#studio{touch-action:pan-y;box-sizing:border-box}
 #studio h3{margin:5px 0;color:#55e2bf;font-size:15px}
 #studio button,#studio input,#studio select{color:#fff8dc;background:#2c4360;border:1px solid #58758b;font:15px system-ui;border-radius:8px;min-height:37px;padding:5px 9px;margin:3px;touch-action:manipulation}
 #studio button.primary{background:#ffcf42;color:#17233a;font-weight:bold}
 #studio button:active{background:#159a85}
 #studio input{width:80px;user-select:text;-webkit-user-select:text}
 #studio select{max-width:245px} #studio label{flex-wrap:wrap;gap:4px;margin-bottom:5px;display:inline-flex;align-items:center;margin-right:8px;color:#c5d4e4}
 #studio canvas{width:100%;height:100px;border-radius:9px;background:#1a304a}
 #studio header{position:sticky;top:-9px;background:#122137;z-index:1;padding:3px 0}
 #studio output{display:block;color:#ffcf42;font-size:13px}
 #studio details{padding:7px 0;border-top:1px solid #344d68;margin-top:8px}
 #studio summary{font-weight:bold;padding:6px;color:#59dfbe}
 #studio input[type=range]{width:45%;touch-action:none}
 </style>
 <header><b> SCHROTTPLATZ</b> <button id="leave">Schließen</button>
 <button id="undo">↶</button><button id="redo">↷</button>
 <button id="load">Import</button><button id="export" class="primary">JSON exportieren</button>
 <button id="drive">Testflug</button><button id="auto">Automatik</button>
 <output id="msg"></output></header>
 <canvas id="profile" width="1280" height="180"></canvas>
 <button id="prev">◀</button><input id="seek" type="range" min="0"><button id="next">▶</button>
 <button id="minus">−</button><button id="plus">+</button><button id="all">Übersicht</button>
 <button id="jump">Teststart hier setzen</button>
 <h3 id="title"></h3><div id="fields"></div>
 <button id="insert">+ Neu</button><button id="copy">Kopieren</button><button id="delete">Löschen</button>
 <button id="left">← Verschieben</button><button id="right">Verschieben →</button><button id="mirror">Spiegeln</button>
 <button id="flat">Glätten</button><button id="checkpoint">Zwischenstand sichern</button><button id="restore">Stand laden</button>
 <details><summary>Teststart und Ausrüstung</summary><div id="startFields"></div>
 <button id="own">Meine Stufen</button><button id="full">Vollausstattung</button><button id="zero">Grundmodell</button>
 <button id="half">Halbe Stufen</button>
 <h3>Werkstatt</h3><div id="gear"></div>
 <h3>Sondertechnik · bis zu drei aktive Teile</h3><div id="special"></div><h3>Startitems</h3><div id="items"></div></details>
 <details><summary>Weltphysik und Portal</summary><p>Diese Werte gelten für Testfahrten und den Export. Der Spielstand bleibt unverändert.</p><div id="world"></div>
 <button id="reset">Original laden</button></details>
 <details id="analysis"><summary>Fahrbericht · Flugbahn und Tempo</summary>
 <div id="stats"></div><canvas id="graph" width="1280" height="180"></canvas>
 <button id="log">Bericht speichern</button></details>`;
 const encode=JSON.stringify,clone=v=>JSON.parse(encode(v)),key='trashonaut.editor';
 let doc=Track.initial(),tr=Track.official,idx=0,span=800,from=0,to=0,history=[],redo=[],last=null;
 const setup={special:clone(save.special),custom:0,power:100,x:0,height:0,vx:45,vy:16,angle:20,seed:123,gear:save.gear.slice(),items:[-1,-1,-1]};
 const say=v=>$('msg').textContent=v;
 const safe=fn=>()=>{try{fn()}catch(e){say(e.message)}};
 const on=(id,fn)=>$(id).onclick=safe(fn);
 function field(container,title,val,options,change){
  const label=document.createElement('label'),input=document.createElement(options?'select':'input');
  label.textContent=title;
  if(options)for(const [v,name] of options)input.add(new Option(name,v));
  else{input.type='text';input.inputMode=title.startsWith("Wölbung")||title.startsWith("Anstieg")||title.startsWith("Winkel")||title.startsWith("v")?"text":"decimal"}
  input.value=val;
  input.onchange=()=>{try{const raw=String(input.value).trim().replace(',','.');
   if(!raw||(typeof val==='number'&&!Number.isFinite(+raw)))throw Error('Ungültige Eingabe');
   change(typeof val==='number'?+raw:input.value)}catch(e){render();say(e.message)}};
  label.append(input);$(container).append(label)
 }
 function set(next,index=idx){
  const compiled=Track.compile(next);
  localStorage.setItem(key,encode(next));
  doc=next;tr=compiled;idx=clamp(index,0,doc.modules.length-1);
  last=null;$('analysis').open=false;
  render()
 }
 function edit(fn){
  const next=clone(doc),prior=[doc,idx],i=fn(next.modules,next);
  next.finish=next.modules.reduce((n,m)=>n+m.length,0);next.revision++;
  set(next,i??idx);history.push(prior);if(history.length>60)history.shift();redo=[]
 }
 function replace(next){const prior=[doc,idx];set(next,0);history.push(prior);redo=[]}
 function move(a,b){if(a.length){b.push([doc,idx]);set(...a.pop())}}
 function show(i){idx=clamp(i,0,doc.modules.length-1);render()}
 function chart(){
  const ctx=$('profile').getContext('2d'),width=min(span,doc.finish);
  from=clamp(tr.markers[idx].x-width/2,0,doc.finish-width);to=from+width;
  const X=x=>(x-from)*1280/width;
  let lo=Infinity,hi=-Infinity;
  for(let j=0;j<=1280;j++){const v=tr.h(from+j*width/1280);lo=min(lo,v);hi=max(hi,v)}
  const Y=v=>135-(v-lo)*95/max(12,hi-lo);
  ctx.clearRect(0,0,1280,180);
  for(let i=tr.index(from);i<=tr.index(to);i++){
   const x=X(tr.starts[i]),m=doc.modules[i];ctx.fillStyle=i===idx?'#886635':i%2?'#253f58':'#20374d';
   ctx.fillRect(x,0,1280*m.length/width,180);
   ctx.font='19px sans-serif';ctx.fillStyle='#ffebba';
   if(width<2200||i%5===0)ctx.fillText(tr.starts[i]+' m',x+3,171);
   const w=1280*m.length/width;
   if(w>75)ctx.fillText((i+1)+' · '+m.type,x+4,23,w-8);
   if(w>100&&m.event!=='Funde')ctx.fillText(m.event,x+4,146,w-8)
  }
  ctx.beginPath();for(let j=0;j<=1280;j++)ctx.lineTo(j,Y(tr.h(from+j*width/1280)));
  ctx.strokeStyle='#55f1be';ctx.lineWidth=4;ctx.stroke();
  for(const [x,col] of [[doc.portal,'#f8c64e'],[setup.custom?setup.x:0,'white']]){ctx.fillStyle=col;ctx.fillRect(X(x),0,4,144)}
 }
 const list=a=>a.map(v=>[v,v]);
 function render(){
  const m=doc.modules[idx];
  $('seek').max=doc.modules.length-1;$('seek').value=idx;
  $('title').textContent='Modul '+(idx+1)+' / '+doc.modules.length+'   ·   '+tr.starts[idx]+'–'+(tr.starts[idx]+m.length)+' m   ·   Ziel '+doc.finish+' m';
  say('Entwurf '+doc.revision+'  ·  Portal '+doc.portal+' m  ·  Teststart '+(setup.custom?setup.x:0)+' m  ·  Grün = Gelände, Weiß = Start');
  const worldInputs=$('world').querySelectorAll('input');
  for(const id of ['fields','gear','special','items','startFields'])$(id).replaceChildren();
  for(const [k,name,opts] of [['type','Form',list(Track.shapes)],['length','Länge m'],['height','Wölbung m'],['rise','Anstieg m'],['peak','Scheitel 0,15–0,85'],['surface','Belag',list(Object.keys(Track.surfaces))],['decor','Deko',list(Track.decor)],['event','Zone',list(Track.events)],['item','Fund',T.activeItems.map(i=>[i,T.items[i][0]])]]){
   if(k==='item'&&m.event!=='Item')continue;
   field('fields',name,m[k],opts,v=>edit(a=>{
    const b=a[idx];b[k]=v;
    if(k==='type'){
     b.height=({Ebene:0,Hügel:5,Senke:-5,Rampe:6,Sprung:5,Krater:-6,Klippe:7,Hang:0})[v];
     b.rise=v==='Hang'?6:0;b.peak=v==='Rampe'?.7:.5
    }
   }))
  }
  if(worldInputs.length){
   [doc.physics.gravity,doc.physics.air,doc.physics.friction,doc.portal].forEach((v,i)=>worldInputs[i].value=v)
  }else{
  for(const [k,n] of [['gravity','Gravitation 0,01–10'],['air','Luftdichte 0–10'],['friction','Reibung 0,01–20']])field('world',n,doc.physics[k],null,v=>edit((a,d)=>{d.physics[k]=v}));
  field('world','Portal m',doc.portal,null,v=>edit((a,d)=>{d.portal=v}));
  }
  field('startFields','Start',setup.custom,[[0,'Katapult'],[1,'Freier Start']],v=>{setup.custom=v;render()});
  field('startFields','Zufallswert',setup.seed,null,v=>{if(!Number.isInteger(v)||v<0||v>2147483647)throw Error('Ungültiger Zufallswert');setup.seed=v});
  if(!setup.custom)field('startFields','Spannung %',setup.power,null,v=>{if(v<1||v>100)throw Error('1 bis 100 %');setup.power=v});
  else for(const [k,n,lo,hi] of [['x','Meter',0,doc.finish-1],['height','Höhe',0,500],['vx','vx m/s',-80,220],['vy','vy m/s',-100,150],['angle','Winkel °',-180,180]])field('startFields',n,setup[k],null,v=>{
   if(!(v>=lo&&v<=hi))throw Error(n+' außerhalb '+lo+' bis '+hi);setup[k]=v;render()
  });
  T.parts.forEach((part,i)=>T.cap(i)&&field('gear',part[0],setup.gear[i],Array.from({length:T.cap(i)+1},(_,n)=>[n,n]),v=>{
   setup.gear[i]=v;
   if(i===T.WING&&!v)setup.gear[T.DRIVE]=0;
   if(i===T.DRIVE&&v&&!setup.gear[T.WING])setup.gear[T.WING]=1;
   render()
  }));
  const a=setup.special;
  T.sockets.forEach((name,j)=>{
   const choices=T.tech.map((m,i)=>[i,m.name]).filter(([i])=>j===2||T.tech[i].slot===j);
   field('special',name,a.slots[j],[[-1,'Leer'],...choices],i=>{
    if(i<0)a.slots[j]=-1;
    else{a.owned[i]=T.tech[i].prices.length;a.levels[i] ||= a.owned[i];T.equip(setup,i,j)}
    render()
   });
   const i=a.slots[j];
   if(i>=0)field('special','Stufe',a.levels[i],Array.from({length:T.tech[i].prices.length+1},(_,l)=>[l,l]),l=>{a.owned[i]=T.tech[i].prices.length;a.levels[i]=l})
  });
  setup.items.forEach((v,i)=>field('items','Slot '+(i+1),v,[[-1,'Leer'],...T.items.map((_,i)=>i).filter(T.manual).map(n=>[n,T.items[n][0]])],v=>setup.items[i]=v));
  chart()
 }
 on('leave',()=>{root.hidden=true;go('home')});
 on('undo',()=>move(history,redo));on('redo',()=>move(redo,history));
 on('prev',()=>show(idx-1));on('next',()=>show(idx+1));
 $('seek').oninput=e=>show(+e.target.value);
 $('profile').onclick=e=>show(tr.index(from+e.offsetX/e.target.clientWidth*(to-from)));
 on('minus',()=>{span=min(doc.finish,span*2);chart()});on('plus',()=>{span=max(100,span/2);chart()});
 on('all',()=>{span=doc.finish;chart()});
 on('jump',()=>{setup.custom=1;setup.x=tr.starts[idx];render()});
 on('insert',()=>edit(a=>{a.splice(idx+1,0,Track.initial().modules[0]);return idx+1}));
 on('copy',()=>edit(a=>{a.splice(idx+1,0,clone(a[idx]));return idx+1}));
 on('delete',()=>edit(a=>{a.splice(idx,1)}));
 for(const [id,d] of [['left',-1],['right',1]])on(id,()=>edit(a=>{const i=clamp(idx+d,0,a.length-1);a.splice(i,0,a.splice(idx,1)[0]);return i}));
 on('mirror',()=>edit(a=>{a[idx].peak=1-a[idx].peak;a[idx].rise*=-1}));
 on('flat',()=>edit(a=>{a[idx].height*=.75;a[idx].rise*=.75;a[idx].peak=.5}));
 on('checkpoint',()=>{localStorage.setItem(key+'.backup',encode(doc));say('Zwischenstand gesichert')});
 on('restore',()=>replace(JSON.parse(localStorage.getItem(key+'.backup')||localStorage.getItem('track.draft.1.backup'))));
 on('reset',()=>replace(Track.initial()));
 on('load',()=>TrackFiles.openFile());on('export',()=>TrackFiles.saveFile(encode(doc),false));
 window.trackImport=raw=>safe(()=>{replace(JSON.parse(raw));say('Welt geladen · '+doc.finish+' m')})();
 for(const id of ['own','zero','full','half'])on(id,()=>{setup.gear=T.parts.map((_,i)=>id==='own'?save.gear[i]:id==='full'?T.cap(i):id==='half'?Math.ceil(T.cap(i)/2):0);
  const levels=T.tech.map(m=>id==='full'?m.prices.length:id==='half'?Math.ceil(m.prices.length/2):0);
  setup.special=id==='own'?clone(save.special):{owned:levels.slice(),levels,slots:id==='zero'?[-1,-1,-1]:[1,3,2]};
  setup.items=[-1,-1,-1];render()});
 function test(auto){
  if(setup.custom&&setup.x>=doc.finish)throw Error('Start hinter Ziel');
  const car=new T.Run(setup.gear,setup.seed,auto?()=>{}:eventMsg,tr,setup.special);
  car.launch(setup.custom?1:setup.power/100);
  if(setup.custom)
  Object.assign(car,{x:setup.x,best:setup.x,y:tr.h(setup.x)+setup.height,vx:setup.vx,vy:setup.vy,top:abs(setup.vx),a:setup.angle*PI/180,lastZone:T.zone(setup.x),marker:tr.index(setup.x)});
  car.slots.splice(0,3,...setup.items.map(v=>v<0?null:v));
  const trace=[],contacts=[];
  let tick=0;
  const land=car.land.bind(car);
  car.land=()=>{
   const before=car.speed;land();
   contacts.push({x:car.x,errorDeg:car.error*180/PI,impact:car.impact,lossPerKg:(before**2-car.speed**2)/2})
  };
  function record(){
   if(tick++%12===0&&trace.length<6000)trace.push([car.age,car.x,car.y,car.vx,car.vy,car.a,car.h(car.x)]);
   if(car.age>=600){car.ended=true;car.reason='Testlimit'}
  }
  function done(){
   if(!auto){go('home');r=null;root.hidden=false}
   last={schema:1,id:doc.id,revision:doc.revision,world:doc,setup:clone(setup),auto,end:car.reason,best:car.best,seconds:car.age,contacts,columns:['seconds','x','y','vx','vy','angleRad','ground'],trace};
   $('analysis').open=true;
   const hit=contacts[0];
   $('stats').textContent=car.reason+' · '+round(car.best)+' m · '+contacts.length+' Kontakte'+(hit?' · erster Winkelfehler '+round(hit.errorDeg)+'° · Verlust '+round(hit.lossPerKg)+' J/kg':'')+' · Türkis Gelände, Gelb Flug, Weiß Tempo';
   const g=$('graph').getContext('2d');g.clearRect(0,0,1280,180);
   const lo=min(0,...trace.map(a=>a[6])),hi=max(10,...trace.map(a=>a[2])),top=max(1,...trace.map(a=>abs(a[3])));
   for(const [col,k] of [['#55e2bf',6],['#ffcf42',2],['white',3]]){
    g.beginPath();trace.forEach((v,i)=>g.lineTo(1280*i/max(1,trace.length-1),170-155*(k===3?abs(v[k])/top:(v[k]-lo)/(hi-lo))));g.lineWidth=3;g.strokeStyle=col;g.stroke()
   }
   $('analysis').scrollIntoView();say('Test beendet · '+round(car.best)+' m')
  }
  record();
  if(auto){
   while(!car.ended){
    if(!car.ground){
     const aim=car.height<6&&car.vy<0?car.s(car.x+car.vx*.12):car.wing?0:Math.atan2(car.vy,car.vx)+.14;
     const delta=T.norm(aim-car.a);car.pedal('L',delta>.03);car.pedal('R',delta<-.03,true)
    }else{car.pedal('L',false);car.pedal('R',false,true)}
    if(car.vx<18&&tick%120===0){const slot=car.slots.findIndex(v=>v!=null);if(slot>=0)car.use(slot)}
    car.step();record()
   }
   done()
  }else{
   start(tr);root.hidden=true;r=car;r.lab={done,record};camY=tr.h(car.x);zoom=nextZoom();firedAt=t-1;go('play')
  }
 }
 on('auto',()=>test(true));on('drive',()=>test(false));
 on('log',()=>{if(!last)throw Error('Zuerst Test fahren');TrackFiles.saveFile(encode(last),true)});
 window.openLab=()=>{root.hidden=false;root.scrollTop=0;render()};
 const oldBack=window.gameBack;
 window.gameBack=()=>{if(root.hidden)return oldBack();root.hidden=true;go('home');return true};
 let taps=0,lastTap=0;
 window.labTap=()=>{const now=performance.now();if(now-lastTap>1400)taps=0;lastTap=now;if(++taps===5){taps=0;window.openLab()}};
 for(const k of [key,'track.draft.1']){
  try{const raw=localStorage.getItem(k);if(raw){set(JSON.parse(raw));break}}catch{}
 }
})();
