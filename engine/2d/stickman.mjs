// Ink-brush stick figure: tapered limbs, a lit edge from the sun, flowing headband and sash.
import {wind,ramp,smooth} from './math.mjs'
import {limb,rgba,dab} from './paint.mjs'
export const inkLooks={
  white:{near:['#ffffff','#dfeaf7'],far:'#b9cfe8',rim:'#ffd9a0',edge:'#5d84bd',edgeAlpha:.55,eye:'#12306e',band:['#2fb4f0','#1a7fd0'],trail:'#dff4ff',flash:'#bfe6ff',palm:true,line:['rgba(70,104,160,.55)',1.0,-1]},
  dark:{near:['#1b1022','#08040c'],far:'#1d1230',rim:'#ff5a3c',edge:'#ff5a3c',edgeAlpha:.5,eye:'#ff4a2c',glow:'#ff4a2c',slant:.30,band:['#ff3a3c','#c0182f'],trail:'#ff4a38',flash:'#ff8a5c',line:['rgba(255,90,60,.55)',.55,1]},
  green:{near:['#4fc76a','#2c9a4c'],far:'#1f7a3c',rim:'#e8ffb0',edge:'#0f4a26',edgeAlpha:.55,eye:'#06270f',band:['#fff1a8','#e8c84a'],trail:'#d8ffe2',flash:'#c8ffd8',palm:true,line:['rgba(47,107,70,.5)',1.0,-1]},
  gold:{near:['#fff3cf','#f2c869'],far:'#cf9a45',rim:'#fffbe8',edge:'#8a5a1c',edgeAlpha:.55,eye:'#5a3408',band:['#e2582c','#a83416'],trail:'#fff0c0',flash:'#ffe2a0',line:['rgba(138,90,28,.5)',1.0,-1]}
}
function shape(g,q,part,look,grow=0){
  const H=q.H
  const w=v=>v*H+grow,L=(a,b,r0,r1)=>limb(g,a[0],a[1],w(r0),b[0],b[1],w(r1))
  if(part.leg){
    const l=q.legs[part.leg]
    L(l.hip,l.knee,.034,.0255);L(l.knee,l.ankle,.0265,.0175)
    L(l.ankle,l.heel,.0175,.016);L(l.heel,l.toe,.016,.0165);L(l.ankle,l.toe,.0165,.0165);L(l.toe,l.tip,.0165,.0125)
  }else if(part.arm){
    const a=q.arms[part.arm];L(a.shoulder,a.elbow,.0245,.0195);L(a.elbow,a.hand,.020,.0155)
    if(look.palm){ // an open palm, fingers up at rest and driving forward in a strike
      const ax=(a.hand[0]-a.elbow[0])/(.158*H),ay=(a.hand[1]-a.elbow[1])/(.158*H),blow=a.blow||0,ux=ax*(1-blow*.75)+ay*0,uy=ay*(1-blow*.75)-blow*.75,n=Math.hypot(ux,uy)||1
      L(a.hand,[a.hand[0]+ux/n*.040*H,a.hand[1]+uy/n*.040*H],.021,.011)
      L(a.hand,[a.hand[0]+ux/n*.012*H+q.face*.022*H,a.hand[1]+uy/n*.012*H],.010,.007)
    }else{g.moveTo(a.hand[0]+w(.029),a.hand[1]);g.arc(a.hand[0],a.hand[1],w(.029),0,7)}
  }else{
    const s=q.shoulders,m=[(q.waist[0]+q.neck[0])/2,(q.waist[1]+q.neck[1])/2]
    L(q.sockets[1],q.sockets[-1],.034,.034);L(q.hip,q.waist,.040,.034);L(q.waist,m,.034,.040);L(m,q.neck,.040,.030)
    L(s[1],s[-1],.027,.027);L(q.neck,q.head,.020,.022)
    g.moveTo(q.head[0]+w(.078),q.head[1]);g.arc(q.head[0],q.head[1],w(.078),0,7)
  }
}
// Cloth remembers where the head has been, so it follows every turn and blow.
function band(g,f,c,t,color,solve){
  const H=f.H,ground=f.ground
  const q=solve(c)[f.id],back=-q.face*q.o.C
  for(const [n,lag,lift] of [[0,.030,0],[1,.036,.02]]){
    const pts=[],count=9
    for(let i=0;i<count;i++){
      const past=i?solve(Math.max(0,c-i*lag))[f.id]:q,u=i/(count-1),a=past.tilt+(past.spin||0)*past.face,rear=-past.face*past.o.C
      const x=past.head[0]+rear*H*.072*Math.cos(a),y=past.head[1]-H*.012-H*.072*Math.sin(a)*Math.abs(rear)
      pts.push([x+back*(.035+.012*n)*H*i*.62-wind(x,t)*u*H*.10,y+(u*u*.10+lift*u)*H+Math.sin(t*7.5-i*.85+n*2+f.phase)*u*H*.03]);pts.at(-1)[1]=Math.min(pts.at(-1)[1],ground(pts.at(-1)[0])-2-i*.4)
    }
    g.fillStyle=color[n];g.beginPath()
    const L=[],R=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(count-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=H*(.016-.007*i/count);L.push([p[0]-(b[1]-a[1])/d*w,p[1]+(b[0]-a[0])/d*w]);R.push([p[0]+(b[1]-a[1])/d*w,p[1]-(b[0]-a[0])/d*w])})
    const o=[...L,...R.reverse()];g.moveTo(...o[0]);for(let i=1;i<o.length-1;i++)g.quadraticCurveTo(...o[i],(o[i][0]+o[i+1][0])/2,(o[i][1]+o[i+1][1])/2);g.closePath();g.fill()
  }
}
// Cloth wraps on the forearms and a sash with loose ends at the waist.
function wrap(g,a,b,u0,u1,r,color,H){
  const p=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],P=p(u0),Q=p(u1);g.strokeStyle=color;g.lineCap='butt';g.lineWidth=r*2*H;g.beginPath();g.moveTo(...P);g.lineTo(...Q);g.stroke()
}
function sash(g,f,c,t,color,solve){
  const H=f.H,ground=f.ground
  const q=solve(c)[f.id],d=[q.waist[0]-q.hip[0],q.waist[1]-q.hip[1]],n=Math.hypot(...d)||1,ux=d[0]/n,uy=d[1]/n,m=[q.hip[0]+ux*.028*H,q.hip[1]+uy*.028*H]
  const back=-q.face*q.o.C
  for(const [k,len] of [[0,.17],[1,.13]]){
    const pts=[];for(let i=0;i<6;i++){const u=i/5,past=solve(Math.max(0,c-u*.13))[f.id].hip,lag=[past[0]-q.hip[0],past[1]-q.hip[1]];pts.push([m[0]+back*(.036+u*(.05+.05*k))*H+lag[0]*.8-wind(m[0],t)*u*u*H*.05,Math.min(ground(m[0])-3,m[1]+u*len*H+lag[1]*.5-Math.min(.10,Math.abs(lag[0])/H*.4)*u*H+Math.sin(t*6-i+k*2)*u*.012*H)])}
    g.strokeStyle=color[k];g.lineCap='round';g.lineJoin='round';g.lineWidth=.019*H;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.stroke()
  }
  g.strokeStyle=color[0];g.lineCap='butt';g.lineWidth=.030*H;g.beginPath();g.moveTo(m[0]+uy*.041*H,m[1]-ux*.041*H);g.lineTo(m[0]-uy*.041*H,m[1]+ux*.041*H);g.stroke()
}
// extras: {band, sash, wraps} can be switched off. hurt: true while he takes a blow.
export function drawStickman(g,f,c,t,{solve,sunX=0,hurt=false}){
  const H=f.H,k=typeof f.look==='string'?inkLooks[f.look]:f.look;if(!k)throw Error('No look called '+f.look)
  const {band:hasBand=true,sash:hasSash=true,wraps=true}=f.extras||{},q=solve(c)[f.id],sun=Math.sign(sunX-q.hip[0])*Math.min(1,Math.abs(sunX-q.hip[0])/60)
  const near=q.shoulders[1][2]>q.shoulders[-1][2]?1:-1,nearLeg=q.sockets[1][2]>q.sockets[-1][2]?1:-1
  // Shade follows true depth, so arms and legs trade places without a flash.
  const shade=p=>{const s=p.arm?(q.shoulders[p.arm][2]-q.shoulders[-p.arm][2])/(.15*H):p.leg?(q.sockets[p.leg][2]-q.sockets[-p.leg][2])/(.075*H):1;return 1-ramp(s,-.45,.45)}
  const order=[[{arm:-near},1],[{leg:-nearLeg},1],[{leg:nearLeg},0],[{},0],[{arm:near},0]]
  const fill=(part,style,grow,dx=0,dy=0)=>{g.save();g.translate(dx,dy);g.beginPath();shape(g,q,part,k,grow);g.fillStyle=style;g.fill();g.restore()}
  const top=q.head[1]-H*.1,body=g.createLinearGradient(q.hip[0]+sun*H*.12,top,q.hip[0]-sun*H*.12,top+H)
  body.addColorStop(0,k.near[0]);body.addColorStop(1,k.near[1])
  for(const [part] of order)fill(part,rgba(k.edge,k.edgeAlpha),.7) // a hair of separation from the hills
  for(const [part] of order)fill(part,k.rim,.25,sun*1.35,-1.0)
  if(hasBand)band(g,f,c,t,k.band,solve)
  for(const [part,back] of order){
    if(!back&&part.arm&&k.line)fill(part,k.line[0],k.line[1],sun*.55*k.line[2],-.5*k.line[2])
    fill(part,body,0);{const d=shade(part);if(d>.01)fill(part,rgba(k.far,d),0)}
    if(part.arm&&wraps){const a=q.arms[part.arm];wrap(g,a.elbow,a.hand,.42,.88,.0188,back?k.band[1]:k.band[0],H)}
    if(!part.arm&&!part.leg&&hasSash)sash(g,f,c,t,k.band,solve)
  }
  // Headband and eyes turn with the head.
  const [gx,gy,gz]=q.gaze,F=Math.max(-1,Math.min(1,gx*Math.cos(q.angle)-gy*Math.sin(q.angle))),look=Math.atan2(F,gz)*.68,front=smooth((gz+.8)/.4),away=front<.02,r=.078*H
  g.save();g.translate(q.head[0],q.head[1]);g.rotate(q.tilt*q.face+(q.spin||0))
  if(hasBand){g.save();g.beginPath();g.arc(0,0,r+.1,0,7);g.clip();g.fillStyle=k.band[0];g.beginPath();g.moveTo(-r*1.1,-r*.52);g.quadraticCurveTo(F*r*.3,-r*.38,r*1.1,-r*.52);g.lineTo(r*1.1,-r*.16);g.quadraticCurveTo(F*r*.3,-r*.02,-r*1.1,-r*.16);g.closePath();g.fill();g.restore()}
  const blink=Math.sin(c*1.7+f.phase*9)>.985||hurt
  g.fillStyle=k.eye;g.globalAlpha=front
  if(!away)for(const e of [-.33,.33]){const x=Math.sin(look+e)*.80,w=.155*Math.max(.35,Math.cos(look+e));g.beginPath();g.ellipse(r*x,r*.17,r*w,r*(blink?.035:.17),F*(k.slant||.12),0,7);g.fill()}
  g.restore()
  if(k.glow&&!blink&&!away)dab(g,k.glow,q.head[0]+F*r*.5,q.head[1]+r*.1,r*.75,r*.5,.35*front)
}
