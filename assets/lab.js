'use strict';
(()=>{
let count=0,last=0,doc=Track.initial(),panel=null,selected=0,history=[],future=[],reportData=null;
const clone=x=>JSON.parse(JSON.stringify(x));
try{const d=JSON.parse(localStorage.getItem('trashonaut.editor'));Track.compile(d);doc=d}catch{}
function persist(){localStorage.setItem('trashonaut.editor',JSON.stringify(doc))}
function change(fn){const next=clone(doc);fn(next);next.finish=next.modules.reduce((a,m)=>a+m.length,0);Track.compile(next);history.push(clone(doc));future=[];doc=next;persist()}
function show(){
 if(panel)panel.remove();
 panel=document.createElement('div');panel.style='position:fixed;inset:0;overflow:auto;touch-action:pan-y;background:#203349;color:white;padding:16px;font:16px sans-serif;z-index:10';
 document.body.append(panel);
 const add=(tag,txt,parent=panel)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
 const msg=add('p','');const safe=fn=>()=>{try{fn()}catch(e){msg.textContent=e.message}};
 const btn=(name,fn)=>{const b=add('button',name);b.style='padding:10px;margin:4px;touch-action:auto';b.onclick=safe(fn);return b};
 const field=(name,value,fn)=>{const l=add('label',name+' ');l.style='display:inline-block;margin:8px';const i=add('input','',l);i.value=value;i.style='width:90px;padding:8px;touch-action:auto;user-select:text';i.inputMode='decimal';i.onchange=()=>{try{const raw=i.value.trim().replace(',','.');if(!raw||!Number.isFinite(Number(raw)))throw Error('Ungültige Zahl');fn(Number(raw));msg.textContent='Gespeichert'}catch(e){msg.textContent=e.message;i.value=value}}};
 add('h2','Streckeneditor – Schrottplatz');
 btn('Schließen',()=>{panel.remove();panel=null});
 btn('Speichern',()=>{persist();msg.textContent='Gespeichert'});
 btn('JSON exportieren',()=>{persist();TrackFiles.saveFile(JSON.stringify(doc),false)});
 btn('JSON importieren',()=>TrackFiles.openFile());
 btn('Undo',()=>{if(history.length){future.push(clone(doc));doc=history.pop();persist();show()}});
 btn('Redo',()=>{if(future.length){history.push(clone(doc));doc=future.pop();persist();show()}});
 add('h3','Weltphysik und Portal');
 for(const [k,n] of [['gravity','Gravitation (0,01–10)'],['air','Luftdichte (0–10)'],['friction','Reibung (0,01–20)']])field(n,doc.physics[k],v=>change(d=>d.physics[k]=v));
 field('Portal (m)',doc.portal,v=>change(d=>d.portal=v));
 add('h3','Streckenmodule');
 const sel=add('select','');sel.style='max-width:95%;padding:8px;touch-action:auto';
 selected=Math.min(selected,doc.modules.length-1);let x=0;
 doc.modules.forEach((m,j)=>{const o=add('option',j+1+' · '+x+' m · '+m.type,sel);o.value=j;x+=m.length});sel.value=selected;sel.onchange=()=>{selected=Number(sel.value);show()};
 const m=doc.modules[selected];
 for(const [k,n] of [['length','Länge'],['height','Höhe'],['rise','Anstieg'],['peak','Scheitel'],['item','Item']])field(n,m[k],v=>change(d=>d.modules[selected][k]=v));
 for(const [k,values] of [['type',Track.shapes],['surface',Object.keys(Track.surfaces)],['decor',Track.decor],['event',Track.events]]){const l=add('label',k+' ');const s=add('select','',l);s.style='padding:8px;touch-action:auto';values.forEach(v=>{const o=add('option',v,s);o.value=v});s.value=m[k];s.onchange=safe(()=>change(d=>d.modules[selected][k]=s.value))}
 btn('Kopieren',()=>{change(d=>d.modules.splice(selected+1,0,clone(m)));selected++;show()});
 btn('Löschen',()=>{change(d=>d.modules.splice(selected,1));show()});
 for(const dir of [-1,1])btn(dir<0?'Nach vorne':'Nach hinten',()=>{const j=selected+dir;if(j<0||j>=doc.modules.length)return;change(d=>{[d.modules[j],d.modules[selected]]=[d.modules[selected],d.modules[j]]});selected=j;show()});
 btn('Spiegeln',()=>{change(d=>{const a=d.modules[selected];a.peak=1-a.peak;a.rise=-a.rise});show()});
 add('h3','Testfahrt');
 btn('Testfahrt starten',()=>{const track=Track.compile(clone(doc));persist();panel.remove();panel=null;start(track);r.lab={record(){},done(){reportData={physics:clone(track.doc.physics),distance:r.best,time:r.age};go('home');show()}}});
 btn('Fahrbericht exportieren',()=>{if(!reportData)throw Error('Keine abgeschlossene Testfahrt');TrackFiles.saveFile(JSON.stringify(reportData),true)});
}
window.trackImport=raw=>{try{const next=JSON.parse(raw);Track.compile(next);history.push(clone(doc));future=[];doc=next;persist();show()}catch(e){alert(e.message)}};
window.openLab=show;
window.labTap=()=>{const now=performance.now();if(now-last>1400)count=0;last=now;if(++count>=5){count=0;show()}};
})();
