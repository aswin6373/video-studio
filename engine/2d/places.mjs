// Ready places for side-view films: a lake shore in four moods and a street of lantern houses. Used by renderSwords, or draw the parts yourself.
import {createLandscape} from './landscape.mjs'
import {hilltop} from './math.mjs'
import {dab,rgba} from './paint.mjs'
const hash=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)},level=()=>0,bank=hilltop(0)
// theme: colours, water: [far, middle, near], air: 'leaves' or 'rain', world: options for createLandscape.
export const places={
  dayLake:{theme:'redHill',water:['#7fdcf8','#2f8fe0','#1459b8'],air:'leaves',world:{ground:bank,tree:300}},
  rainLake:{theme:'rainBlue',water:['#7fa8c6','#36699a','#173f74'],air:'rain',world:{ground:level,tree:-470,birds:false,pines:false}},
  redLake:{theme:'redDusk',water:['#ffd48a','#e0614c','#5a2260'],air:'leaves',world:{ground:level,tree:560,pines:false}},
  morningLake:{theme:'morning',water:['#fff0cc','#7fc0ec','#2f7fd0'],air:'leaves',world:{ground:bank,tree:150}},
  town:{theme:'violetDusk',street:true,air:'leaves',world:{ground:level,pines:false,birds:false,flowers:false,forest:false}}
}
export function createPlace(name){
  const p=typeof name==='string'?places[name]:name;if(!p)throw Error('No place called '+name+'. Use '+Object.keys(places).join(', '))
  const land=createLandscape({theme:p.theme,...p.world})
  return {...p,land,behind(stage,V,t){
    const {g}=stage,cam=V.cam,sunX=land.theme.sun.x-cam.x/34,top=540+(-68-cam.y)/(1.45-cam.z);let done=false
    land.behind({...stage,layer(z,draw,cm){
      if(z===1&&!done){done=true;if(p.water)lake(g,p.water,top,sunX,t);if(p.street){town(g,stage,V,cam.x);lanterns(g,stage,V,cam.x)}}
      if(z===1&&p.street)return
      stage.layer(z,draw,cm)}},4+t,cam,{light:cam.x})
  },front(stage,V,t){if(!p.street)land.front(stage,4+t)}}
}
// A lake lies between the far shore and the bank people stand on.
export function lake(g,colors,top,sx,t){
  const l=g.createLinearGradient(0,top,0,top+300);colors.forEach((c,i)=>l.addColorStop(i/2,c));g.fillStyle=l;g.fillRect(-20,top,1960,1100-top)
  g.fillStyle=rgba('#ffffff',.5);g.fillRect(-20,top,1960,2)
  g.save();g.lineCap='round'
  for(let i=0;i<190;i++){const v=hash(i,2)**1.6,y=top+5+v*250,near=hash(i,3)<.6,w=(12+70*hash(i,4))*(.4+v*1.6),x=near?sx+(hash(i,5)-.5)*(130+520*v):hash(i,5)*1960-20;g.strokeStyle=rgba(near?'#fff6dc':colors[0],(near?.75:.32)*(.6+.4*Math.sin(t*2+i)));g.lineWidth=1+2.6*v;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.stroke()}
  g.restore()
}
export function lantern(g,x,y,r){
  dab(g,'#ff9a48',x,y,r*3.4,r*3.4,.40);g.fillStyle='#2a1040';g.fillRect(x-r*.45,y-r*1.25,r*.9,r*2.5)
  const l=g.createRadialGradient(x-r*.1,y,r*.1,x,y,r*1.1);l.addColorStop(0,'#fff0b0');l.addColorStop(.5,'#ff9a48');l.addColorStop(1,'#e23a35');g.fillStyle=l;g.beginPath();g.ellipse(x,y,r,r*1.08,0,0,7);g.fill()
  g.strokeStyle='rgba(150,20,40,.45)';g.lineWidth=r*.06;for(const u of [-.55,0,.55]){g.beginPath();g.ellipse(x,y,Math.abs(u)*r+.1,r*1.06,0,0,7);g.stroke()}
}
function eaves(g,x,y,w,h){ // a tiled roof with lifted corners
  const c=g.createLinearGradient(0,y-h,0,y+6);c.addColorStop(0,'#2c4cc0');c.addColorStop(1,'#101c62')
  g.beginPath();g.moveTo(x-w*.60,y-h*.12);g.quadraticCurveTo(x-w*.40,y-h*.20,x-w*.30,y-h);g.lineTo(x+w*.30,y-h);g.quadraticCurveTo(x+w*.40,y-h*.20,x+w*.60,y-h*.12);g.quadraticCurveTo(x+w*.46,y+h*.10,x+w*.40,y+h*.06);g.lineTo(x-w*.40,y+h*.06);g.quadraticCurveTo(x-w*.46,y+h*.10,x-w*.60,y-h*.12);g.closePath();g.fillStyle=c;g.fill()
  g.save();g.clip();g.strokeStyle='rgba(140,176,255,.22)';g.lineWidth=1.4;for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(x+i*w*.021,y-h);g.quadraticCurveTo(x+i*w*.026,y-h*.3,x+i*w*.043,y+h*.1);g.stroke()}g.restore()
  g.strokeStyle='#8fb2ff';g.lineWidth=2;g.beginPath();g.moveTo(x-w*.31,y-h);g.lineTo(x+w*.31,y-h);g.stroke()
}
export function house(g,x,y,w,floors,seed){
  const H=78;let Y=y,W=w
  for(let f=0;f<floors;f++){
    const c=g.createLinearGradient(0,Y-H,0,Y);c.addColorStop(0,'#33206e');c.addColorStop(1,'#241552');g.fillStyle=c;g.fillRect(x-W*.38,Y-H,W*.76,H)
    const n=Math.max(2,Math.round(W/70));for(let i=0;i<n;i++){const a=x-W*.34+i*W*.68/n+4,b=W*.68/n-8,lit=hash(seed+i,f+2)>.18;if(lit)dab(g,'#ffa850',a+b/2,Y-H*.45,b,H*.55,.28);const q=g.createLinearGradient(0,Y-H*.78,0,Y-H*.12);q.addColorStop(0,lit?'#ffe7a0':'#4a3490');q.addColorStop(1,lit?'#ff9d52':'#38257a');g.fillStyle=q;g.fillRect(a,Y-H*.78,b,H*.64);g.fillStyle='#3a1c58';for(let j=1;j<4;j++)g.fillRect(a+b*j/4-1,Y-H*.78,2,H*.64);g.fillRect(a,Y-H*.48,b,2.4)}
    g.fillStyle='#a82848';g.fillRect(x-W*.40,Y-6,W*.80,6);eaves(g,x,Y-H+4,W,46)
    for(const s of [-1,1])lantern(g,x+s*W*.47,Y-H+24,8)
    Y-=H+34;W*=.80
  }
}
// The blue world below a lake, 1920 × 1080.
export function underwater(g,t){
  const l=g.createLinearGradient(0,0,0,1080);['#8fe8fb','#2ba4dc','#1262b4','#0a2f7c','#081c54'].forEach((c,i)=>l.addColorStop(i/4,c));g.fillStyle=l;g.fillRect(0,0,1920,1080)
  dab(g,'#f4fff4',1050,-30,620,300,.85);g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<9;i++){const x=440+i*150,w=34+50*hash(i,2),q=g.createLinearGradient(0,-40,0,930);q.addColorStop(0,rgba('#c8f8ff',.30));q.addColorStop(1,rgba('#4fb4e8',0));g.fillStyle=q;g.beginPath();g.moveTo(x,-40);g.lineTo(x+w,-40);g.lineTo(x+w*2.4+(i-4)*60,960);g.lineTo(x-w+(i-4)*60,960);g.fill()}g.restore()
  // soft hills on the lake bed, and red weed
  for(const [y,c,a,p] of [[880,'#0c3c92',34,1],[950,'#0a2a70',26,3],[1015,'#a01f42',20,5]]){g.fillStyle=c;g.beginPath();g.moveTo(0,1080);for(let x=0;x<=1920;x+=16)g.lineTo(x,y+a*Math.sin(x*.004+p)+a*.4*Math.sin(x*.011+p*2));g.lineTo(1920,1080);g.fill()}
  for(let i=0;i<44;i++){const x=hash(i,1)*1960-20,h=70+190*hash(i,3),s=Math.sin(t+i)*26;g.strokeStyle=['#d23a4a','#8a1c44','#f0605a'][i%3];g.lineWidth=5+7*hash(i,5);g.lineCap='round';g.beginPath();g.moveTo(x,1090);g.bezierCurveTo(x-s,1090-h*.35,x+s*1.6,1090-h*.7,x+s,1090-h);g.stroke()}
}
const mod=(n,m)=>((n%m)+m)%m
function row(g,[a,b],step,scale,tall,seed){
  for(let i=Math.floor(a/step)-1;i<=b/step+1;i++){
    const X=i*step,n=tall[mod(i,tall.length)],w=step/scale*.98
    g.fillStyle='#1d1046';g.fillRect(X-step*.5,-150,step,150) // the wall of the alley between two houses
    g.save();g.translate(X,0);g.scale(scale,scale);house(g,0,0,w,n,i*7+seed)
    const d=13+w*.05;g.fillStyle='#160a34';g.fillRect(-d-3,-68,2*d+6,68);const l=g.createLinearGradient(0,-60,0,0);l.addColorStop(0,'#ffd98a');l.addColorStop(1,'#c25a3c');g.fillStyle=l;g.fillRect(-d,-64,2*d,64);g.fillStyle='#3a1c58';g.fillRect(-1,-64,2,64)
    g.fillStyle='#c22a44';for(const u of [-1,-.33,.34])g.fillRect(d*u+.6,-65,d*.64,20);g.fillStyle='#4a2c6c';g.fillRect(-w*.42,-5,w*.84,5);g.restore()
  }
}
export function town(g,stage,V,x){
  const cam=V.cam,floor=z=>540-cam.y/(z-cam.z),wx=(X,z)=>960+(X*1-0)*z/(z-cam.z)-cam.x/(z-cam.z)
  stage.layer(3,r=>row(g,r,430,2,[2,3,2,2,3],31),cam)
  const F=floor(3);dab(g,'#ff9f98',960,F-90,1400,240,.42)
  // one street, from the far houses down to the lens
  const c=g.createLinearGradient(0,F,0,Math.max(F+60,floor(1)+190));c.addColorStop(0,'#a4486c');c.addColorStop(.5,'#8a3460');c.addColorStop(1,'#3c1846');g.fillStyle=c;g.fillRect(-300,F-1,2520,1700)
  stage.layer(1.62,r=>row(g,r,470,2.15,[2,1,1,2,1,2,1],90),cam)
  const f0=floor(1.62),c2=g.createLinearGradient(0,f0,0,floor(1)+200);c2.addColorStop(0,'#b04e6c');c2.addColorStop(.45,'#8c3560');c2.addColorStop(1,'#3c1846');g.fillStyle=c2;g.fillRect(-300,f0,2520,1700)
  g.fillStyle='rgba(20,6,40,.40)';g.fillRect(-300,f0,2520,Math.max(3,(floor(1)-f0)*.10))
  g.save();g.beginPath();g.rect(-300,f0,2520,1700);g.clip();g.strokeStyle='rgba(50,14,60,.42)';g.lineWidth=2
  const zs=[1.62,1.44,1.29,1.17,1.07,.98,.90,.83,.77];zs.forEach((z,n)=>{const y=floor(z);if(z-cam.z<.05||y>1500)return;g.beginPath();g.moveTo(-300,y);g.lineTo(2220,y);g.stroke();const z2=zs[n+1];if(!z2||z2-cam.z<.05)return;const s=74,near=(z2-cam.z),a=Math.floor((x-1100*near)/s)-2,b=(x+1100*near)/s+2,at=(X,q)=>960+(X-x)/(q-cam.z);for(let i=a;i<b;i++){const X=(i+(n&1)*.5)*s;g.beginPath();g.moveTo(at(X,z),y);g.lineTo(at(X,z2),floor(z2));g.stroke()}})
  g.restore();for(let i=Math.floor((x-900)/235);i<(x+900)/235;i++){const q=1.45;dab(g,'#ffb066',960+(i*235-x)/(q-cam.z),floor(1.36),130,Math.max(8,(floor(1.1)-f0)*.22),.30)}
}
// Lantern strings hang from real poles.
export function lanterns(g,stage,V,x){stage.layer(1.3,([a,b])=>{const S=460,y=-330;for(let i=Math.floor(a/S)-1;i<=b/S+1;i++){const X=i*S+60;g.fillStyle='#241048';g.fillRect(X-5,y-14,10,-y+14);g.fillStyle='#a82848';g.fillRect(X-9,y-18,18,7);g.strokeStyle='#2a1450';g.lineWidth=2.4;g.beginPath();g.moveTo(X,y);g.quadraticCurveTo(X+S/2,y+88,X+S,y);g.stroke();for(let k=0;k<6;k++){const u=(k+.5)/6;lantern(g,X+S*u,y+176*u*(1-u)+17,k%2?12:15)}}},V.cam)}
// Rain in front of everything, or red leaves on the wind. wind above 1 is a gust, as after a heavy blow.
const reds=['#841334','#d5162c','#ed3833','#ff663b','#a91232']
export function air(g,kind,V,t,wind=1){
  const {project,T,D,k}=V
  if(kind==='rain'){for(let i=0;i<620;i++){const near=hash(i,1),v=900+1100*near,y=((hash(i,2)*1500+t*v)%1500)-200,x=((hash(i,3)*2500-t*v*.17)%2500+2500)%2500-300,L=16+80*near;g.strokeStyle=rgba('#cfe8ff',.07+.26*near*near);g.lineWidth=.5+2.1*near**3;g.beginPath();g.moveTo(x,y);g.lineTo(x-L*.17,y+L);g.stroke()}return}
  if(kind!=='leaves')return
  const S=Math.max(700,D*1.5),w=(v,c)=>((v-c)%S+S*1.5)%S-S/2+c
  for(let i=0;i<150;i++){
    const sp=.6+hash(i,4),p=project([w(hash(i,5)*S+t*85*sp,T[0])+Math.sin(t*1.7+i)*16*wind,T[1]+((hash(i,6)*S+t*46*sp)%S)-S*.55,w(hash(i,7)*S+Math.cos(t*.9+i)*30,T[2])]);if(p[0]<-60||p[0]>1980||p[1]<-60||p[1]>1140)continue
    const r=k*(2.6+3*hash(i,8))*(.6+.4*Math.abs(Math.sin(i+t*3)))/10
    g.save();g.globalAlpha=.95;g.translate(p[0],p[1]);g.rotate(t*(1.2+sp)+i);g.scale(r,r);g.fillStyle=reds[i%5];g.beginPath();g.moveTo(-11,1);g.quadraticCurveTo(-7,-3,-4,-2);g.lineTo(-8,-5);g.lineTo(0,-4);g.lineTo(4,-7);g.lineTo(4,-4);g.lineTo(13,-2);g.quadraticCurveTo(7,3,1,3);g.lineTo(3,6);g.lineTo(-5,4);g.closePath();g.fill();g.restore()
  }
}
