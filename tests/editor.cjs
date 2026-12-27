const vm=require('vm'),fs=require('fs'),assert=require('assert');
const noop=()=>{},ctx=new Proxy({measureText:()=>({width:20}),createLinearGradient:()=>({addColorStop:noop})},{get:(obj,k)=>obj[k]||noop});
const elements={};
function el(){return {style:{},querySelectorAll:()=>[],addEventListener:noop,getContext:()=>ctx,querySelector:s=>elements[s]??=el(),append:noop,scrollIntoView:noop,replaceChildren:noop,add:noop}}
const env={console,innerWidth:960,innerHeight:480,devicePixelRatio:1,Path2D:class{},Option:class{},document:{body:el(),createElement:el,querySelector:el,fonts:{load:async()=>{}},addEventListener:noop},addEventListener:noop,requestAnimationFrame:noop,localStorage:{getItem:()=>null,setItem:noop},TrackFiles:{saveFile:(s,b)=>{env[b?'log':'doc']=s},openFile:()=>env.trackImport(env.doc)},assert};
env.window=env;vm.createContext(env);
const run=s=>vm.runInContext(s,env);
for(const n of ['track','engine','art','sound','launch','game'])run(fs.readFileSync('assets/'+n+'.js','utf8'));
run(fs.readFileSync('assets/lab.js','utf8'));
run('const before=JSON.stringify(save);openLab()');
for(const id of ['next','copy','mirror','right','undo','redo','export','delete','load','export','auto','log','full','drive']){
 elements['#'+id].onclick();console.log(id,elements['#msg'].textContent)
}
run(`assert.equal(JSON.parse(doc).finish,9200);assert(JSON.parse(log).best>0);assert(r.lab);assert(r.g.every((v,i)=>v===T.cap(i)));assert.equal(r.mods.filter(Boolean).length,3);update(.06);draw();pause();finish();assert.equal(before,JSON.stringify(save));start();r.launch(1);go('play');for(const x of [0,500,1300,2200,3200,4100,5001,6800,7999]){r.x=x;r.y=r.h(x)+3;r.lastZone=T.zone(x);draw()}`)
run(`shop();selected=-1;for(branch=0;branch<4;branch++)draw();branch=0;album();draw();start();r.launch(1);go('play');for(let k=9;k<14;k++){r.collect(k);if(T.manual(k))r.use(r.slots.indexOf(k));draw()}assert(r.fx[9]>0&&r.fx[12]>0&&!r.fx[11]&&!r.fx[13]&&r.slots.includes(10))`)
run(`shop();for(const i of T.parts.keys()){if(!T.cap(i))continue;selected=i;draw();buttons.find(b=>b.w===42&&b.h===40).fn();draw();assert(shopInfo.lines.length);assert.equal(buttons.length,1);back();assert(!shopInfo)}
selected=-1;for(branch=0;branch<4;branch++){draw();buttons.find(b=>b.w===42&&b.h===40).fn();draw();buttons[0].fn();assert(!shopInfo)}`)
