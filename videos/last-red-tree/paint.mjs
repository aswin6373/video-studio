// Small brush kit for a 2D canvas: colour mixing, soft dabs, leaf masses, limbs.
import {random} from '../../engine/timeline/index.mjs'
const parse=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
export const tone=(a,b,u)=>{a=parse(a);b=parse(b);return a.map((x,i)=>x+(b[i]-x)*u)}
export const rgba=(c,a=1)=>{c=parse(c);return `rgba(${c[0].toFixed(1)},${c[1].toFixed(1)},${c[2].toFixed(1)},${Math.max(0,a).toFixed(4)})`}
export function sheet(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

// Feathered round brush, tinted once and stretched for every soft stroke.
const brushes=new Map()
export function brush(color){
  const key=String(color)
  if(!brushes.has(key)){
    const c=sheet(128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64)
    for(let i=0;i<=16;i++){const u=i/16;r.addColorStop(u,rgba(color,(1-u*u)**2.2))}
    g.fillStyle=r;g.fillRect(0,0,128,128)
    brushes.set(key,c)
  }
  return brushes.get(key)
}
export function dab(g,color,x,y,rx,ry=rx,alpha=1,angle=0){
  if(alpha<=.002)return
  const a=g.globalAlpha
  g.globalAlpha=a*Math.min(1,alpha)
  if(angle){
    g.save();g.translate(x,y);g.rotate(angle)
    g.drawImage(brush(color),-rx,-ry,rx*2,ry*2);g.restore()
  } else g.drawImage(brush(color),x-rx,y-ry,rx*2,ry*2)
  g.globalAlpha=a
}
export function glow(g,color,x,y,r,alpha){
  g.save();g.globalCompositeOperation='lighter';dab(g,color,x,y,r,r,alpha);g.restore()
}

// A rounded mass of leaves lit from the upper right.
export function foliage(seed,{light,mid,dark},size=256,flat=1){
  const c=sheet(size),g=c.getContext('2d'),r=random(seed)
  for(let i=0;i<5;i++)r()
  const R=size*.37
  g.translate(size/2,size/2);g.scale(1,flat)
  const n=17+Math.floor(r()*5),points=[]
  for(let i=0;i<n;i++){
    const a=(i+(r()-.5)*.82)/n*Math.PI*2
    const lump=1+.09*Math.sin(a*3+seed)+.06*Math.sin(a*5+seed*2)
    points.push([a,R*lump*(.89+r()*.17)])
  }
  g.beginPath()
  points.forEach(([a,q],i)=>{
    const [b,s]=points[(i+1)%n],end=b<a?b+Math.PI*2:b,m=(a+end)/2,w=(end-a)*R*.62
    if(!i)g.moveTo(Math.cos(a)*q,Math.sin(a)*q)
    const bulge=(q+s)/2+w
    g.bezierCurveTo(Math.cos(a+(m-a)*.25)*bulge,Math.sin(a+(m-a)*.25)*bulge,Math.cos(end-(end-m)*.25)*bulge,Math.sin(end-(end-m)*.25)*bulge,Math.cos(b)*s,Math.sin(b)*s)
  })
  g.closePath()
  const l=g.createLinearGradient(R*.45,-R*1.1,-R*.35,R*1.1)
  l.addColorStop(0,rgba(light));l.addColorStop(.45,rgba(mid));l.addColorStop(1,rgba(dark))
  g.fillStyle=l;g.fill();g.clip()
  for(let i=0;i<110;i++){
    const a=r()*Math.PI*2,q=Math.sqrt(r())*R*1.15,x=Math.cos(a)*q,y=Math.sin(a)*q
    const lit=(x*.45-y)/R*.6+r()*.7-.35
    g.fillStyle=rgba(lit>0?light:dark,.09+.2*Math.min(1,Math.abs(lit)))
    g.save();g.translate(x,y);g.rotate(a+r()*1.4-.7)
    const s=R*(.07+r()*.08)
    g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.75,s*1.1,0);g.quadraticCurveTo(0,s*.75,-s,0);g.fill()
    g.restore()
  }
  return c
}
// Tapered limb with round ends.
export function limb(g,x0,y0,r0,x1,y1,r1){
  const a=Math.atan2(y1-y0,x1-x0),d=Math.hypot(x1-x0,y1-y0)
  const q=d>Math.abs(r0-r1)?Math.acos((r0-r1)/d):0
  g.moveTo(x0+Math.cos(a+q)*r0,y0+Math.sin(a+q)*r0)
  g.arc(x0,y0,r0,a+q,a-q+Math.PI*2)
  g.arc(x1,y1,r1,a-q,a+q)
  g.closePath()
}
export function leafShape(g,s){
  g.beginPath();g.moveTo(-s,0)
  g.bezierCurveTo(-s*.5,-s*.72,s*.45,-s*.62,s*1.15,-s*.04)
  g.bezierCurveTo(s*.5,s*.5,-s*.45,s*.62,-s,0);g.closePath()
}
export function redLeaf(g,x,y,s,angle,turn=1,light=1){
  g.save();g.translate(x,y)
  if(light>0){dab(g,'#ff4a3a',0,0,s*4.6,s*4.6,.42*light);glow(g,'#ff8a4a',0,0,s*2.7,.55*light)}
  g.rotate(angle);g.scale(1,turn)
  leafShape(g,s)
  const l=g.createLinearGradient(-s,s*.4,s,-s*.4)
  l.addColorStop(0,'#e81f36');l.addColorStop(.55,'#ff5a48');l.addColorStop(1,'#ffb385')
  g.fillStyle=l;g.fill()
  g.strokeStyle='rgba(255,216,170,.7)';g.lineCap='round';g.lineWidth=s*.12
  g.beginPath();g.moveTo(-s*1.42,s*.12);g.quadraticCurveTo(-s*.4,s*.07,s*.88,-s*.02)
  g.stroke();g.lineWidth=s*.04
  g.beginPath()
  for(const u of [-.45,-.08,.3]){g.moveTo(s*u,0);g.lineTo(s*(u+.27),-s*.27);g.moveTo(s*u,.02*s);g.lineTo(s*(u+.27),s*.25)}
  g.stroke();g.restore()
}
