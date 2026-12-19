'use strict';
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
let W=1080,H=540,t=0;
const ink='#192438',cream='#fff8dc',gold='#ffd43e',orange='#ff6940',aqua='#43e2bc',white='#ffffff',fog='#94b3c4';
const {sin,cos,PI,max,min,abs,sqrt,floor,ceil,round}=Math;
const {clamp,rng}=T;
const at=(x,y,k=1,a=0)=>{c.save();c.translate(x,y);c.scale(k,k);c.rotate(a)},end=()=>c.restore();
function paint(fill,stroke,l=3,path){
 if(fill){c.fillStyle=fill;path?c.fill(path):c.fill()}
 if(stroke){c.lineWidth=l;c.strokeStyle=stroke;path?c.stroke(path):c.stroke()}
}
const paths=new Map();
function p(s,f,o=ink,w=4){if(!paths.has(s))paths.set(s,new Path2D(s));paint(f,o,w,paths.get(s))}
function box(x,y,w,h,r,f,o,l){
 r=min(h/2,w/2,r);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();paint(f,o,l)
}
function oval(x,y,w,h,f,o,l){c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);paint(f,o,l)}
function line(x,y,u,v,col=ink,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,col,w)}
function text(str,x,y,size,color=ink,align='center',limit=1300,stroke='',l=3,body=false){
 c.font=body?'bold '+size+'px Arial,sans-serif':size+'px Lilita, sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.strokeText(str,x,y,limit)}
 c.fillStyle=color;c.fillText(str,x,y,limit)
}
function gradient(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function star(x,y,r,col=gold,stroke=ink){
 at(x,y,r/20);p('M0 -21 L6 -7 21 -5 10 5 13 20 0 13 -13 20 -10 5 -21 -5 -6 -7Z',col,stroke,3);end()
}
function glint(x,y,r,col=cream){at(x,y,r/10);p('M0 -13 Q1 0 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 0 0 -13',col,null);end()}
function coin(x,y,k=1){
 at(x,y,k);oval(0,2,14,14,'#dc7624',ink,2.7);oval(0,-1,14,14,gold,ink,2.7);oval(0,-1,10,10,null,'#ed952b',2);
 text('P',0,0,17,ink);line(-9,-7,-5,-10,cream,2);end()
}
function bolt(x,y,k=1,f=gold){at(x,y,k);p('M0 -19 L-14 3 -2 2 -7 20 15 -5 4 -4 10 -19Z',f,ink,3);end()}
function gearIcon(x,y,k,col=cream){
 at(x,y,k);for(let i=0;i<8;i++){c.rotate(PI/4);box(-3,-16,6,9,1,col)}
 oval(0,0,12,12,col);oval(0,0,5,5,cream);end()
}
function partIcon(i,x,y,k=1){
 at(x,y,k);
 if(i===0){p('M-13 -13 L0 1 13 -13 M0 1 L0 16',null,ink,8);line(-13,-12,13,-12,orange,4)}
 if(i===1){oval(0,0,16,16,ink);oval(0,0,10,10,'#b8d5dc');oval(0,0,5,5,ink)}
 if(i===2){p('M0 -17 L-11 -12 11 -7 -11 -2 11 3 -11 8 11 13 0 17',null,ink,4)}
 if(i===3){p('M-17 8 L-11 -1 16 -12 17 -4 -13 11Z',aqua,ink,3);line(7,-11,0,-13)}
 if(i===4){p('M-12 -14 H12 L10 15 H-10Z',aqua,ink,3);star(0,0,7)}
 if(i===5){p('M-9 10 Q-11 -10 15 -16 Q16 6 -5 11Z',cream,ink,3);oval(5,-5,4,4,orange,ink,2);line(-9,11,-14,16,orange,4)}
 if(i===6){box(-14,-10,26,20,3,aqua,ink,3);line(14,-4,14,4,ink,4);bolt(-1,0,.53)}
 if(i===7){line(0,3,0,15,ink,5);oval(0,0,16,5,orange,ink,3);oval(0,0,5,5,cream,ink,3)}
 end()
}
function raccoon(mood){
 // Ear tufts, face, mask and flying goggles
 for(let side of [-1,1]){
  at(0,0);c.scale(side,1);
  p('M26 -30 Q42 -64 55 -55 Q67 -47 51 -13Z','#8193a1',ink,5);
  p('M37 -32 Q48 -52 54 -48 L49 -23Z','#ff9884',ink,3);end()
 }
 p('M-50 -9 Q-46 -38 -17 -41 L-29 -51 Q-11 -50 -3 -46 L-8 -56 Q10 -52 19 -41 Q45 -38 51 -6 L63 2 56 4 65 15 55 14 Q46 42 3 43 Q-38 44 -55 20 L-66 20 -59 9 -67 8Z','#91a3b2',ink,5);
 p('M-58 10 Q-46 17 -29 3 Q-15 -4 1 6 Q17 -6 33 4 Q46 13 57 8 Q43 39 5 40 Q-36 43 -58 10',cream,null);
 for(let side of [-1,1]){
  at(0,0);c.scale(side,1);
  p('M1 1 Q13 -22 38 -10 L54 1 Q42 23 19 23 Q10 23 1 11Z','#233044',ink,2);
  if(mood===2||t%4.8<.105)p('M10 7 Q19 -1 29 6',null,cream,4);
  else{
   oval(19,3,11,mood===1?15:12,white);
   oval(20+side*3,3,5.9,8,ink);oval(21+side*3,0,2,2,white);
   if(mood===0)line(7,-8,26,-14,ink,4)
  }
  oval(39,16,6,2.8,'#ff977d');end()
 }
 oval(2,20,20,12,cream);
 if(mood===1){oval(2,28,8,8,ink);oval(3,31,5,3,'#ec7568')}
 else {p('M-8 22 Q1 28 16 19 Q10 36 -1 31Z',ink,ink,2);p('M6 24 L12 22 9 27Z',white,null)}
 p('M-8 13 Q-7 7 11 10 Q16 13 5 20 Q0 23 -8 13Z',ink,null);
 oval(0,13,3,1.3,white);
 at(-2,-28,1,-.07);
 box(-55,-5,110,12,5,'#aa4a2d',ink,3);
 for(let sx of [-21,21]){
  at(sx,0,1,sx*.006);box(-20,-14,40,28,10,gold,ink,4);box(-15,-10,30,19,7,'#33618a',ink,2.8);
  p('M-13 3 L-5 -8 H6 L-6 7 H-11Z','#91e9ee',null);line(2,6,11,-5,'#9de9ed',2);end()
 }
 end()
}
const metal=['#20c7ab','#6ee38a','#53c8f3','#ff9e38','#c48aff','#ffce32'];
function racer(x,y,k,ang,g,glide=0,boost=false,mood=0,spin=0,bob=0){
 at(x,y,k,ang);
 const tier=i=>ceil(g[i]/2),teal=metal[tier(4)];
 at(-48,-81,1,-.12+sin(7*t)*.1);
 p('M0 10 C-94 24 -118 -68 -84 -72 C-51 -77 -62 -22 2 -23Z','#a0afba',ink,5);
 p('M-94 -54 Q-84 -39 -57 -48 Q-77 -86 -94 -67Z M-86 -27 Q-72 -19 -45 -33 L-31 -26 Q-54 -7 -74 -12Z M-47 4 Q-25 -5 -24 -24 L-7 -22 -12 9Z','#293547',null);
 end();
 if(boost||g[5]){
  at(-63,-50);
  if(boost){p('M-10 -14 Q-39 -25 -82 -10 L-68 -5 -114 7 Q-65 19 -11 13Z',orange,ink,3);oval(-38,1,29+sin(t*43)*8,8,gold)}
  box(-17-g[5]*2,-14,45+g[5]*2,28,6,metal[tier(5)],ink,4);
  box(-22-g[5]*2,-17,9,34,3,'#647791',ink,4);end()
 }
 if(g[7]){at(-53,-115,1,-.53);line(0,0,0,-57,ink,5);at(0,-58,1,t*4);oval(0,0,13+g[7],5,metal[tier(7)],ink,3);oval(0,0,5,5,cream,ink,3);end();end()}
 for(let s of [-1,1]){
  let size=17+tier(1)*1.3;
  at(s*42,-size);
  if(g[2]){line(0,0,0,-29,ink,12);for(let i=1;i<=4;i++)line(-8,-i*6,8,-i*6-3,metal[tier(2)],3)}
  at(0,0,1,spin);
  oval(0,0,size,size,'#354159',ink,4);oval(0,0,size*.62,size*.62,g[1]?metal[tier(1)]:'#9eb9c4',ink,3);
  oval(0,0,4,4,ink);line(-6,-4,-1,-7,cream,2.3);end();end()
 }
 at(0,bob-g[2]*.75);
 at(-63,-107,1,-1.96+glide*.54);
 box(-12,-5,121+g[3]*3,13,5,g[3]?metal[tier(3)]:teal,ink,4);
 box(74,-11,26,6,2,'#35717a',ink,3);
 if(glide>.1){p('M20 6 L109 6 80 28 36 23Z',cream,ink,3);line(48,9,51,23,orange,4)}
 end();
 at(5,-150+sin(t*6)*2,1,ang*-.32);
 at(-16,39,1,sin(11*t)*.07);
 p('M0 0 Q-41 18 -86 -3 L-78 -12 -109 -21 Q-74 -32 -44 -23 Q-21 -12 -1 -19Z','#ff4c34',ink,4);
 line(-73,-17,-51,-13,gold,5);end();
 box(-36,29,76,23,10,orange,ink,4);
 raccoon(mood);end();
 p('M-65 -103 H65 L53 -24 Q53 -19 44 -19 H-44 Q-53 -19 -53 -25Z',teal,ink,5);
 p('M-61 -99 H-31 L-25 -23 H-49Z M-28 -99 H-18 L-14 -23 H-21Z','#ffffff41',null);
 p('M-60 -92 H60 L49 -24 H36 L42 -79 H-58Z','#14274247',null);
 box(-71,-112,142,18,6,teal,ink,5);line(-58,-107,28,-107,'#ffffff8a',3);
 for(let s of [-1,1]){
  at(39*s,-111);oval(0,0,13,10,'#303a4d',ink,3);line(-5,0,-5,6,'#697c90',2);line(2,0,2,7,'#697c90',2);end()
 }
 at(3,-58,1,-.13);oval(0,0,26,24,cream,ink,3);bolt(0,0,1,orange);end();
 if(g[6]){box(-57,-76,14,37,4,ink);for(let j=0;j<tier(6);j++)box(-54,-47-j*6,8,4,1,gold)}
 if(g[0]){at(51,-65,1,-.1);box(0,0,7+tier(0)*2,29,2,metal[tier(0)],ink,3);end()}
 end();end()
}
function token(id,x,y,k=1){
 const sym=T.items[id][4];
 at(x,y,k);oval(0,1,19,19,'#ffae22',ink,2.5);oval(0,-1,17,17,cream,ink,1.5);
 if(sym==='cup'||sym==='can'){
  if(sym==='cup')oval(7,-1,5,5,null,ink,3);
  box(-8,-10,15,21,3,sym==='cup'?orange:aqua,ink,2.5);line(-8,-7,7,-7,ink,2);star(0,1,5,gold,null)
 }else if(sym==='coin')coin(0,0,.8);
 else if(sym==='bolt')bolt(0,0,.64);
 else if(sym==='clock'){oval(0,0,11,11,white,ink,2);line(0,-6,0,1);line(0,1,6,4)}
 else if(sym==='mag'){p('M-7 -7 V3 C-7 13 7 13 7 3 V-7',null,ink,8);p('M-7 -7 V3 C-7 13 7 13 7 3 V-7',null,orange,4)}
 else if(sym==='house')p('M-12 0 L0 -11 12 0 H9 V10 H-9 V0Z',orange,ink,2);
 else if(sym==='drop')p('M0 -13 C-27 18 27 18 0 -13Z','#4acbff',ink,2);
 else if(sym==='note'){p('M-5 5 V-8 L8 -11 V3',null,ink,3);oval(-8,7,5,4,ink);oval(5,5,5,4,ink)}
 else if(sym==='case'){box(-4,-9,8,6,2,cream,ink,2);box(-11,-5,22,14,3,orange,ink,2);line(-11,0,11,0,ink,2)}
 else if(sym==='fish'){oval(-3,0,9,6,aqua,ink,2);p('M5 0 L11 -6 V6Z',orange,ink,2);oval(-6,-1,2,2,ink)}
 else{line(0,0,0,11);oval(0,-4,7,8,orange,ink,2);glint(-2,-7,3)}
 end()
}

function cloud(x,y,k){
 at(x,y,k);p('M-80 14 C-92 -1 -72 -17 -56 -12 C-55 -37 -24 -48 -8 -33 C4 -72 67 -49 58 -13 Q83 -21 90 5 Q110 1 113 14Z','#ffffffbd',null);
 box(-104,22,101,6,3,'#ffffffaa');box(12,21,29,6,3,'#ffffffaa');end()
}
const treeInk='#274456';
function tree(x,y,k,z){
 at(x,y,k);let hi=z===4?'#f8ffff':z===3?'#ffc645':'#99de4c',lo=z===3?'#ed7151':'#3aa360';
 box(-5,-52,10,57,3,'#99624d',treeInk,2);
 if(z===4||z===5){
  p('M0 -105 L-25 -60 -16 -61 -33 -30 30 -30 16 -62 24 -60Z',lo,treeInk,2);
  p('M0 -105 L-25 -59 -8 -64 1 -58 12 -65 23 -61Z',hi,treeInk,2)
 }else{
  p('M-23 -26 C-50 -30 -42 -62 -30 -66 C-33 -112 24 -117 26 -75 Q49 -71 38 -44 Q35 -13 3 -24Z',lo,treeInk,2);
  p('M-29 -48 Q-44 -52 -28 -64 C-30 -105 20 -113 24 -74 Q31 -60 7 -59 Q-6 -38 -29 -48',hi,null);
  line(-16,-78,-10,-84,cream,4);line(0,-14,0,-49,treeInk,3);line(0,-34,11,-45,treeInk,2)
 }
 end()
}
function house(x,y,k,j){
 at(x,y,k);
 const roof=['#ee6251','#447995','#eb9d34','#417bb1'][j%4];
 box(-51,-74,102,77,2,j%2?'#ffe4a0':'#fff4d8',treeInk,2.4);
 box(23,-107,14,35,2,'#b55d45',treeInk,2);
 p('M-61 -65 L-37 -104 H37 L61 -65Z',roof,treeInk,2.5);
 p('M-51 -63 H51 V-56 H-51Z','#632f4530',null);
 p('M-36 -61 L-8 -93 20 -61Z',cream,treeInk,2);
 oval(-8,-72,6,6,'#82cbd9',treeInk,2);
 for(let i of [-32,29]){
  box(i-10,-49,20,23,1,'#83cee4',treeInk,2);line(i,-49,i,-26,cream,2);line(i-9,-38,i+9,-38,cream,2)
 }
 box(-13,-35,20,36,2,roof,treeInk,2);oval(2,-16,2,2,cream);
 end()
}
function landmark(z,x,y,i){
 at(x,y);
 if(z===0){house(0,0,.92+(i%3)*.07,i);tree(56,0,.9,z)}
 if(z===1){
  box(-70,-92,140,96,0,'#ffecb6',treeInk,3);
  box(-77,-100,154,35,4,orange,treeInk,3);text(['BAU WEH','ALLES WEG','KRAM & CO.'][i%3],0,-82,22,cream);
  box(-45,-52,90,54,1,'#77b6c4',treeInk,3);for(let n=0;n<4;n++)line(-44,-43+n*11,44,-43+n*11,treeInk,2)
 }
 if(z===2){
  if(i%2){house(0,0,.9,0);box(38,-108,38,109,15,'#f3d9b0',treeInk,3);oval(57,-97,20,13,orange,treeInk,2)}
  else{
   p('M-36 0 L-17 -126 17 -126 36 0Z',cream,treeInk,3);p('M-27 -118 L0 -155 27 -118Z',orange,treeInk,2);
   at(0,-121,1,t*.7);
   for(let n=0;n<4;n++){c.rotate(PI/2);line(0,0,66,0,treeInk,5);box(19,-13,49,12,1,cream,treeInk,2)}
   oval(0,0,7,7,gold,ink,2);end()
  }
 }
 if(z===3){
  let h=106+i%4*29;box(-53,-h,106,h,1,'#685c88',treeInk,2);line(-20,-h,-20,-h-25,treeInk);
  for(let n=0;n<h-20;n+=25)for(let l=-40;l<=35;l+=22)box(l,-h+n+10,13,15,1,(n+l)%3?'#ffc480':'#473e66')
 }
 if(z===4){house(0,0,.8,1);tree(48,0,1.35,z);tree(-42,0,.9,z)}
 if(z===5){
  box(-51,-59,102,60,28,'#828457',ink,3);box(-32,-45,64,12,5,ink);
  line(0,-60,0,-86,ink,5);at(0,-86,1,-.7+sin(t)*.5);
  p('M-39 -13 Q0 44 39 -13Z','#b7c9ae',ink,3);line(0,0,0,-25,ink,4);oval(0,-25,5,5,orange,ink,2);end()
 }
 if(z===6){
  box(-51,-144,24,144,0,'#66446c',ink,3);for(let n=0;n<6;n++)line(-50,-22-n*23,-28,-n*23,ink);
  p('M-9 0 V-49 Q-9 -113 16 -142 Q41 -113 41 -49 V0Z',cream,ink,3);
  p('M-4 -99 Q2 -127 16 -142 Q32 -123 36 -99Z M-9 -50 L-29 0 H-9Z M41 -50 L61 0 H41Z',orange,ink,2);
  oval(16,-76,11,11,'#57c6eb',ink,2)
 }
 if(z===7){at(0,-130+sin(t+i)*23,.93);oval(0,0,32,41,i%2?gold:orange,ink,3);oval(0,0,14,41,cream,ink,2);line(-17,35,-9,58);line(17,35,9,58);box(-12,56,24,17,3,'#c67244',ink,2);end()}
 if(z===8){at(0,-105+sin(t+i)*24,.98,i+t*.15);box(-66,-14,132,28,2,'#465dc4',ink,3);for(let n=-60;n<=60;n+=15)line(n,-14,n,14,'#9399e5',2);box(-17,-24,34,48,5,cream,ink,3);star(0,0,10,orange);end()}
 if(z===9){at(0,-132+sin(t*.7+i)*16,.83,PI);house(0,0,1,i);tree(60,0,.9,0);end()}
 end()
}
function sky(z,scroll,base,hero=false){
 const d=T.districts[z];c.fillStyle=gradient(0,H*.82,d[3],d[4]);c.fillRect(0,0,W,H);
 const night=z>=6;
 if(night){
  let ran=rng(54);
  for(let i=0;i<60;i++){let x=(ran()*W-scroll*.014%W+W)%W,y=ran()*H*.66;glint(x,y,(1+sin(t*3+i)*.3)*ran()*4)}
 }
 let sx=W*(hero?.74:.79),sy=hero?184:135;
 oval(sx,sy,97,97,'#fff4c124');oval(sx,sy,80,80,'#fff4c13b');oval(sx,sy,61,61,night?'#ffe8b7':'#fff9ce');
 if(night){at(sx,sy,1,-.34);oval(0,0,91,16,null,'#ff986e',8);end()}
 else for(let j=0;j<6;j++)cloud(((j*322-scroll*.055+120)%1932+1932)%1932-117,60+(j*83)%141,.5+(j%3)*.35);
 for(let layer=0;layer<2;layer++){
  let step=layer?228:315,s=scroll*(layer?.21:.09),offset=s%step;
  c.beginPath();c.moveTo(-step,H);
  for(let j=-1;j<W/step+2;j++){
   let x=j*step-offset,y=base-(layer?57:120)-cos(j+floor(s/step))*41;
   if(z===4||z===9){
    c.lineTo(x,y-48);c.lineTo(x+step/2,y+97)
   }else{c.lineTo(x,y+24);c.quadraticCurveTo(x+step*.5,y-94,x+step,y+31)}
  }
  c.lineTo(W+step,H);paint(layer?(night?'#5e4d91':'#70bca8'):(night?'#8470b8':'#87cbd1'));
 }
 let gap=z===0?146:181,dist=scroll*.42;
 c.save();c.globalAlpha=.81;
 for(let j=-1;j<W/gap+2;j++){
  let i=j+floor(dist/gap)+50;
  at(j*gap-dist%gap,base+8+sin(i)*11,hero?1.12:.9);
  if(i%4||z>=7)landmark(z,0,0,i);else tree(0,0,1.3,z);
  end()
 }
 c.restore();
 c.fillStyle=d[6];c.fillRect(0,base+8,W,540);
 for(let x=-15;x<W+45;x+=48)oval(x,base+11,30,18+sin(x)*7,d[6])
}
function road(z,scroll,curve){
 const d=T.districts[z],a=-20,b=W+30;
 c.beginPath();c.moveTo(a,H+90);
 for(let x=a;x<=b;x+=5)c.lineTo(x,curve(x));
 c.lineTo(b,H+90);paint(z>5?'#403058':'#87544a',ink,6);
 c.save();c.clip();
 for(let [y,col,l] of [[15,d[6],40],[8,ink,24],[7,d[5],19],[2,'#ffffff73',4]]){
  c.beginPath();for(let x=a;x<=b;x+=5)c.lineTo(x,curve(x)+y);paint(null,col,l)
 }
 for(let x=-scroll%43;x<W+40;x+=43){
  let i=floor((x+scroll)/43);
  const y=curve(x);
  oval(x,y+47+8*sin(i*2),8,4,'#1c173549');
  oval(x+15,y+79+sin(i)*13,5,3,'#ffc97366');
  if(i%3===0){line(x,y+8,x+4,y+12,d[6],2);line(x+8,y+7,x+6,y+12,d[6],2)}
 }
 c.restore()
}
function sticker(x,y,k,s,col=gold){
 at(x,y,k,-.09);box(-82,-15,164,34,4,ink);box(-82,-19,164,34,4,col,ink,3);text(s,0,-1,18,ink,'center',152);end()
}
