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
 const tier=i=>ceil(g[i]/2),stage=T.stage(save.owned),teal=stage===5?'#e7b636':metal[tier(4)];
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
 at(5,-150+sin(t*6)*2,1,sin(ang)*-.25);
 at(-16,39,1,sin(11*t)*.07);
 p('M0 0 Q-41 18 -86 -3 L-78 -12 -109 -21 Q-74 -32 -44 -23 Q-21 -12 -1 -19Z','#ff4c34',ink,4);
 line(-73,-17,-51,-13,gold,5);end();
 box(-36,29,76,23,10,orange,ink,4);
 raccoon(mood);end();
 if(stage>=1){line(-72,-31,72,-31,stage>=4?gold:'#7897a4',8);line(-67,-104,-67,-28,ink,5);line(67,-104,67,-28,ink,5)}
 p('M-65 -103 H65 L53 -24 Q53 -19 44 -19 H-44 Q-53 -19 -53 -25Z',teal,ink,5);
 if(stage>=2){box(-57,-89,114,10,3,stage>=4?aqua:'#c8d6ce',ink,2)}
 if(stage>=3){p('M-62 -81 L-90 -66 -72 -53 L-54 -62Z',stage>=4?aqua:orange,ink,3);p('M62 -81 L90 -66 72 -53 54 -62Z',stage>=4?aqua:orange,ink,3)}
 if(stage>=4){oval(-43,-45,6,6,aqua);oval(43,-45,6,6,aqua)}
 if(stage===5){star(0,-82,12,gold,ink)}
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
 if(z===0){box(-53,-52,106,52,5,'#8e795d',ink,3);oval(-28,-65,24,18,'#8d9695',ink,3);box(15,-90,26,38,3,'#b5865c',ink,3);line(-47,-8,47,-8,cream,3)}
 if(z===1||z===2||z===4){
  box(-52,-66,104,66,3,'#738b96',ink,3);
  box(19,-109,22,47,2,'#b0684c',ink,3);
  for(let j=0;j<4;j++)box(-45+j*23,-56,16,24,2,z===4?'#344456':cream,ink,2);
  box(-28,-26,56,26,2,ink)
 }
 if(z===3)for(let j=0;j<3;j++)oval((j-1)*32,-26-(j===1?38:0),24,24,'#7c8990',ink,13);
 if(z>=5)for(let j=0;j<7;j++){
  const u=j*17-51;box(u,-90+Math.abs(u),21,90-Math.abs(u),3,j%2?'#936963':'#586576',ink,3)
 }
 end()
}
function zonePalette(z){
 const d=T.districts[z];if(!z||!r||!['play','landing','pause'].includes(state))return d;
 const f=clamp((r.x-d[0])/100,0,1),prev=T.districts[z-1];
 function mix(a,b){let n='#';for(let i=1;i<7;i+=2)n+=Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0');return n}
 return d.map((v,i)=>i>=3?mix(prev[i],v):v)
}
function sky(z,scroll,base,hero=false){
 const d=zonePalette(z);c.fillStyle=gradient(0,H*.82,d[3],d[4]);c.fillRect(0,0,W,H);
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
   if(z===4||z===5){
    c.lineTo(x,y-48);c.lineTo(x+step/2,y+97)
   }else{c.lineTo(x,y+24);c.quadraticCurveTo(x+step*.5,y-94,x+step,y+31)}
  }
  c.lineTo(W+step,H);paint(layer?(night?'#5e4d91':'#70bca8'):(night?'#8470b8':'#87cbd1'));
 }
 let gap=z===0?146:181,dist=scroll*.42;
 c.save();c.globalAlpha=.81;
 for(let j=-1;j<W/gap+2;j++){
  let i=j+floor(dist/gap)+500000;
  at(j*gap-dist%gap,base+8+sin(i)*11,hero?1.12:.9);
  if(i%4||z>=7)landmark(z,0,0,i);else tree(0,0,1.3,z);
  end()
 }
 c.restore();
 c.fillStyle=d[6];c.fillRect(0,base+8,W,540);
 for(let x=-15;x<W+45;x+=48)oval(x,base+11,30,18+sin(x)*7,d[6])
}
function road(z,scroll,curve,zoom=9){
 const unit=zoom/9;
 const d=zonePalette(z),a=-20,b=W+30;
 c.beginPath();c.moveTo(a,H+90);
 for(let x=a;x<=b;x+=5)c.lineTo(x,curve(x));
 c.lineTo(b,H+90);paint(z>5?'#403058':'#87544a',ink,6*unit);
 c.save();c.clip();
 for(let [y,col,l] of [[15,d[6],40],[8,ink,24],[7,d[5],19],[2,'#ffffff73',4]]){
  c.beginPath();for(let x=a;x<=b;x+=5)c.lineTo(x,curve(x)+y*unit);paint(null,col,l*unit)
 }
 c.restore()
}
function sticker(x,y,k,s,col=gold){
 at(x,y,k,-.09);box(-82,-15,164,34,4,ink);box(-82,-19,164,34,4,col,ink,3);text(s,0,-1,18,ink,'center',152);end()
}
function symbol(k,x,y,size){
 at(x,y,size);
 switch(k){
 case 0:
  line(-4,-12,6,-14,ink,3);line(-3,-11,-10,-6,ink,3);box(-6,-9,12,22,4,'#ff4538',ink,2.4);
  box(-4,-2,8,7,1,white);line(2,-6,2,-3,cream,1.8);break;
 case 1:
  line(0,-12,0,4,ink,5);line(0,-12,0,4,'#d19455',2);
  p('M-10 9 Q-9 -3 0 -3 Q9 -3 10 9Z',orange,ink,2);line(-12,10,12,10,ink,3);break;
 case 2:
  p('M0 -12 V8 Q-1 16 -7 10',null,ink,2.4);
  p('M-14 0 C-12 -15 12 -15 14 0 Q10 -3 6 0 Q0 -3 -6 0 Q-10 -3 -14 0Z','#f44e68',ink,2);
  p('M-5 -2 Q-4 -9 0 -10 Q4 -8 5 -2Z',cream,null);break;
 case 3:bolt(0,0,.68);break;
 case 4:
  oval(0,-4,9,10,orange,ink,2);oval(0,-4,4,9,gold);line(-4,6,-4,10,ink,2);line(4,6,4,10,ink,2);box(-5,9,10,4,1,aqua,ink,2);break;
 case 5:
  p('M-8 -9 V2 C-8 15 8 15 8 2 V-9',null,ink,9);p('M-8 -9 V2 C-8 15 8 15 8 2 V-9',null,'#f14343',5);
  for(let i of [-8,8])line(i,-9,i,-6,white,5);break;
 case 6:partIcon(2,0,0,.73);break;
 case 9:box(-14,-8,28,16,5,'#ffb3cb',ink,2);for(let i=-1;i<2;i++)oval(i*8,0,2,2,ink);break;
 case 10:p('M-5 -12 H4 V-7 L8 -3 V10 H-8 V-3 L-5 -7Z',aqua,ink,2);line(-6,2,6,2,cream,5);p('M-4 10 L0 16 4 10Z',orange,ink,1);break;
 case 11:oval(0,0,12,12,gold,ink,2);p('M-7 0 L-2 6 8 -6',null,ink,4);break;
 case 12:box(-13,-4,25,12,6,'#73cee8',ink,2);oval(-6,-9,4,4,white,ink,1);oval(6,-10,3,3,white,ink,1);break;
 case 13:p('M-6 -13 L6 -13 3 -7 Q21 12 0 12 Q-21 12 -3 -7Z','#455c83',ink,2);line(-5,-6,5,-6,gold,3);bolt(0,3,.4);break;
 case 8:oval(0,0,12,12,orange,ink,2);oval(-4,-5,4,3,cream);break;
 case 7:box(-12,-10,24,21,5,aqua,ink,2);line(-6,0,6,0,white,5);line(0,-6,0,6,white,5);break
 }
 end()
}
function token(id,x,y,k=1){
 at(x,y,k);oval(0,0,21,21,T.manual(id)?gold:aqua,ink,2.7);oval(0,0,17,17,cream,ink,1.6);symbol(id,0,0,1);end()
}
function rig(r,x,y,size){
 const f=r.fx;
 at(x,y,size,-r.a);
 if(r.landingBoost>0){c.save();c.globalAlpha=Math.min(1,r.landingBoost/.35);for(let i=0;i<5;i++){const y=-110+i*23;line(-85,y,-220-i*12,y,cream,8);line(-95,y,-205-i*12,y,aqua,4)}c.restore()}
 if(f[0]){
  at(-53,-63,1+ r.g[10]*.035,0);
  p('M0 0 L-149 -33 -128 -9 -180 -2 -147 8 -165 26Z',white,'#8bdcee',4);
  for(let i=0;i<5;i++)oval(-136-(t*230+i*9)%58,sin(i*7+t*36)*23,7,6,cream);
  symbol(0,0,0,2.5);end()
 }
 if(f[1]){
  symbol(1,0,11,2.4);oval(0,40+(1-f[1]/.42)*110,42+75*(1-f[1]/.42),12,null,cream,6)
 }
 if(f[2]){
  line(41,-112,41,-250,ink,7);symbol(2,41,-250,6.6);oval(41,-112,13,9,ink)
 }
 if(f[3]){
  p('M-53 -63 Q-160 -115 -169 -42 L-200 -60',null,ink,8);
  box(-212,-73,19,23,3,gold,ink,4);
  for(let i=0;i<4;i++)bolt(-154+i*72,-65-cos(t*42+i)*55,1.45)
 }
 if(f[4]){
  for(let i of [-1,1])line(i*44,-100,-106+24*i,-256,ink,4);
  at(-106,-287+sin(t*3)*6);
  oval(0,-16,60,74,orange,ink,5);oval(0,-16,30,73,gold,ink,4);
  box(-32,31,64,37,4,'#9b623b',ink,4);box(-39,24,78,12,4,cream,ink,4);
  line(-12,23,-25,6,ink,4);oval(-25,6,8,5,ink);text('§',0,51,26,cream);end()
 }
 if(f[5]){
  at(78,-58,2.5,PI/2);symbol(5,0,0,1);end();
  for(let i=0;i<3;i++){c.beginPath();c.arc(85,-58,30+i*21+sin(t*9)*7,-.64,.64);paint(null,aqua,5)}
 }
 if(f[6]||r.charge){
  for(let side of [-1,1]){
   at(42*side,-24);c.scale(1,f[6]?1:.25+.32*(1-r.charge));
   const path='M0 -16 L-14 -7 14 3 -14 13 14 23 -14 33 14 43 0 52';
   p(path,null,ink,9);p(path,null,f[6]?gold:aqua,4);line(-16,53,16,53,ink,7);end()
  }
 }
 if(f[9]){box(-70,-12,140,21,9,'#ffb3cb',ink,4);for(let i=-2;i<=2;i++)oval(i*24,-2,3,3,ink)}
 if(f[10]){symbol(10,-83,-72,2);p('M-90 -64 L-180 -50 -90 -38Z',t%0.1<.05?orange:gold,ink,3)}
 if(f[11])symbol(11,40,-82,1.8);
 if(f[12])for(let i=0;i<5;i++)oval(-52-(i*29+90*t)%110,-28+16*sin(t*9+i),9,9,'#c7ffff99',white,2);
 if(f[13])symbol(13,-85,-65,3);
 if(f[8]){oval(0,-65,155,155,'#71e6ff38','#8ff5ff',6);oval(-65,-160,25,11,'#ffffffaa')}
 if(f[7])symbol(7,14,-62,1.95);
 if(r.bagFlash)oval(0,-75,115,127,'#ffffffe6',ink,6);
 end()
}
function pedal(side){
 const right=side==='R',pressed=r[side],x=right?W-111:111;
 const label=right?(r.still?'Gesperrt':(r.ground?'Feder ':'Vor ')+round(r.charge*100)+' %'):r.ground?'Bremse':'Zurück';
 at(x,461+(pressed?9:0),1);
 box(-83,-37,166,86,20,ink,ink,4);
 box(-83,-46,166,84,20,pressed?aqua:'#a3b6c1',ink,5);
 box(-76,-39,152,69,15,ink);
 for(let i of [-1,1])for(let j of [-1,1])oval(i*68,-4+j*24,3,3,cream);
 for(let i=-1;i<=1;i++)for(let j of [-1,1])line(j*43,-23+i*8,j*51,-23+i*8,'#5d768f',3);
 at(0,-18);c.scale(right?1:-1,1);p('M-28 3 Q-19 -18 13 -10 L13 -18 32 -2 12 10 13 2 Q-12 -5 -28 9Z',right?gold:aqua,null);end();
 text(label,0,15,21,cream,'center',118);
 if(right&&r.charge)box(-59,31,118*r.charge,6,3,gold);
 end()
}


// The temporary launch rig is visibly separate from body, lid and landing booster.
function flightIcon(i,x,y,k){
 at(x,y,k);
 if(i===T.WING){p('M-20 1 L-10 -12 23 -4 13 9 -15 12Z',aqua,ink,3);line(-10,-5,13,2,ink,2)}
 else{box(-12,-10,24,20,4,orange,ink,3);line(10,0,20,0,ink,3);oval(21,0,3,17,aqua,ink,3)}
 end()
}
function flightRig(x,y,k,ang,wing,drive,powered,fall=0){
 if(!wing)return;
 at(x,y,k,ang);
 if(fall)c.globalAlpha=clamp(1-fall/1.6,0,1);
 at(0,-64-fall*45,1,fall*2);
 const span=90+wing*14,fill=['','#d6ae74','#f48f8f','#ae8051','#f6f1c9','#bbc9d2','#52667a'][wing];
 p('M-20 -2 L'+(-span)+' -27 '+(-span+19)+' -55 62 -8 19 17Z',fill,ink,4);
 p('M-7 5 L'+(-span+14)+' 31 '+(-span+31)+' 51 77 17 26 -6Z',fill,ink,4);
 for(let i=0;i<wing;i++)line(-40-i*13,1,-57-i*13,26,wing===6?'#90b4c3':'#6f685c',3);
 line(-22,5,21,6,ink,6);end();
 if(drive){
  at(-48-fall*45,-155+fall*65,1,fall*3);
  if(drive<=2){
   for(let j=0;j<2;j++){
    at(j*68,-j*23,drive===1?.7:1);
    line(0,22,48,95,ink,3);oval(0,5,28,16,drive===1?'#99a6ae':cream,ink,3);
    const flap=powered?round(sin(t*22+j)*24):4;
    p('M-13 5 Q-55 '+(-24+flap)+' -42 '+(-38+flap)+' Q-10 -20 9 2Z',drive===1?'#647991':white,ink,3);
    if(drive===2)box(14,-35,12,39,6,cream,ink,3);
    oval(23,drive===1?-8:-34,12,12,cream,ink,3);
    p('M33 '+(drive===1?-10:-36)+' l18 6 -18 6Z',orange,ink,2);oval(26,drive===1?-11:-37,2.7,2.7,ink);end()
   }
  }else if(drive<6){
   box(-35,-15,69,32,8,drive===3?orange:drive===4?'#a1bb73':'#8fa6c3',ink,4);
   if(drive===4)box(-21,-29,32,18,4,cream,ink,3);
   line(33,0,49,0,ink,6);
   at(49,0,1,powered?t*38:0);for(let i=0;i<2;i++){c.rotate(PI/2);oval(0,0,7,42,cream,ink,3)}oval(0,0,8,8,gold,ink,3);end()
  }else{
   box(-53,-20,98,40,9,drive===6?'#9babba':'#c97663',ink,4);
   box(-58,-24,18,48,5,ink);oval(43,0,6,17,'#334967',ink,3);
   if(drive===7)p('M-28 -21 L-48 -45 15 -21 M-28 21 L-48 45 15 21',orange,ink,3);
   if(powered){p('M-57 -15 L'+(-133-round(sin(t*31)*20))+' 0 -57 15Z',orange,ink,3);oval(-77,0,25,9,gold)}
  }
  end()
 }
 end()
}
