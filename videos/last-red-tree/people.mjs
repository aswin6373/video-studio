import {walkAt,footAt,hipAt,phaseAt,slopeAt,LEG,ground,mix,ramp,smooth,clamp,wind} from './motion.mjs'
import {twigTip} from './trees.mjs'
import {limb,rgba,tone,dab} from './paint.mjs'
const skin='#ffb08c',skinShade='#ee7f6c'
const looks={
  elder:{coat:['#ff7060','#e23247','#a51a3c'],leg:'#7c1638',legFar:'#5c1236',hair:'#f7d9cc',hairDark:'#e3b4ad',scarf:['#ffd2a4','#f39a78'],sleeve:'#ee4450',sleeveFar:'#a81d3e'},
  mother:{coat:['#ff9576','#f45a50','#c02c44'],leg:'#8c1a3c',legFar:'#661438',hair:'#231a55',hairDark:'#171345',scarf:['#ff5b56','#c01f3f'],sleeve:'#fb6c5a',sleeveFar:'#c23a48'},
  child:{coat:['#ffc08a','#ff8462','#e04a4c'],leg:'#8c1a3c',legFar:'#661438',hair:'#2a1c56',hairDark:'#1a1548',scarf:['#ff4650','#c01c3e'],sleeve:'#ff9a6e',sleeveFar:'#d85450'}
}
// Two-segment reach. bend selects the knee or elbow side.
function reach(ax,ay,bx,by,l1,l2,bend){
  let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.001
  const m=Math.min(d,(l1+l2)*.997);dx*=m/d;dy*=m/d;d=m
  const a=Math.atan2(dy,dx),q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d)*.5+.5)*2-1)
  return {jx:ax+Math.cos(a+bend*q)*l1,jy:ay+Math.sin(a+bend*q)*l1,ex:ax+dx,ey:ay+dy}
}
// Each traveller turns as the leaf passes overhead, passing through a narrow three-quarter view.
const turnAt={child:20.95,mother:21.2,elder:21.5}
const turning=(p,t)=>Math.cos(Math.PI*smooth((t-turnAt[p.id])/.5))
export function pose(p,t){
  const {x,rest,stop}=walkAt(p,t),H=p.H,child=p.id==='child'
  const feet=[0,1].map(k=>footAt(p,t,k)),phase=phaseAt(p,x),hip=hipAt(p,t)
  const yaw=turning(p,t),face=yaw<0?-1:1,moving=1-rest
  const breath=Math.sin(t*1.7+H)*.0035*H
  const tip=child?ramp(t,15.45,16.3)*(1-ramp(t,17.25,18)):0
  const hx=hip.x+(child?tip*2:0),hy=hip.y+breath*rest-tip*1.2
  return {x,rest,stop,H,child,feet,phase,face,squash:.42+.58*Math.abs(yaw),moving,hx,hy,tip}
}
// From the wrist to the stem pinched between finger and thumb.
export const GRIP=[3.1,-3.3]
export function childHand(p,t){
  const q=pose(p,t),{H,hx,hy,moving,phase}=q
  const carry=[hx+H*.225,hy-H*.225+Math.cos(phase*4*Math.PI-1.2)*H*.016*moving]
  const u=ramp(t,15.15,16.35),lift=Math.sin(Math.PI*u)*5
  const tip=twigTip(t),held=[mix(carry[0],tip[0]-GRIP[0],u)+lift*.5,mix(carry[1],tip[1]-GRIP[1],u)-lift*.2]
  const down=ramp(t,17.05,18.3),low=[hx+q.face*H*.13,hy+H*.0]
  return [mix(held[0],low[0],down),mix(held[1],low[1],down)]
}
export function drawPerson(g,p,t){
  const q=pose(p,t),{H,x,feet,phase,face,moving,hx,hy,child,rest}=q,c=looks[p.id],r=child?H*.108:H*.07
  const soft=ground(x)+2
  dab(g,'#0a1746',x-4,soft,H*.3,H*.035,.5,Math.atan2(ground(x+20)-ground(x-20),40))
  g.save();g.translate(hx,hy);g.scale(face*q.squash,1)
  // The trunk tips a little after every heel strike. Shoulders turn against the pelvis.
  const uneven=1+.1*Math.sin(t*1.37+H)+.07*Math.sin(t*2.9+H*2),twist=Math.cos(phase*2*Math.PI-.15)*moving
  const lean=p.lean*(p.id==='elder'?.6+.4*moving:moving)+.022*Math.sin(4*Math.PI*(phase-.02))*moving+(child?.05*q.tip:0)
  const shX=H*.014+lean*H*.32,shY=-H*.305+lean*lean*H*.35,neckY=shY-H*.05
  const turn=H*(child?.024:p.id==='elder'?.012:.019)*uneven,shoulder=side=>shX-side*twist*turn
  const legs=[0,1].map(k=>{
    const f=feet[k],side=(k?-1:1)*H*(.012*twist+.004)
    return {f,side,...reach(side,H*.008,(f.ankle[0]-hx)*face,f.ankle[1]-hy,H*LEG[0],H*LEG[1],-1)}
  })
  const leg=(k,color)=>{
    const j=legs[k],drop=(k?-1:1)*Math.sin(phase*2*Math.PI)*H*.004*moving
    // One continuous outline: full thigh, narrow knee, calf set behind the shin.
    const line=(ax,ay,bx,by)=>{const d=Math.hypot(bx-ax,by-ay)||1;return [(bx-ax)/d,(by-ay)/d]}
    const [ux,uy]=line(j.side,drop,j.jx,j.jy),[vx,vy]=line(j.jx,j.jy,j.ex,j.ey)
    const T=(u,w)=>[j.side+(j.jx-j.side)*u+uy*w*H,drop+(j.jy-drop)*u-ux*w*H],S=(u,w)=>[j.jx+(j.ex-j.jx)*u+vy*w*H,j.jy+(j.ey-j.jy)*u-vx*w*H]
    const shape=[T(0,.05),T(.45,.046),T(.9,.034),S(.08,.033),S(.4,.025),S(1,.02),S(1,-.02),S(.7,-.026),S(.33,-.039),S(.05,-.031),T(.85,-.033),T(.4,-.045),T(0,-.052)]
    g.fillStyle=color;g.beginPath()
    const mid=(m,n)=>[(m[0]+n[0])/2,(m[1]+n[1])/2];g.moveTo(...mid(shape.at(-1),shape[0]))
    shape.forEach((m,i)=>g.quadraticCurveTo(...m,...mid(m,shape[(i+1)%shape.length])));g.closePath();g.fill()
    // The heel peels up while the toes stay flat, hinged at the ball of the foot.
    g.save();g.translate(j.ex,j.ey);g.rotate(j.f.angle*face);g.beginPath()
    g.moveTo(-H*.022,-H*.03);g.lineTo(H*.021,-H*.03);g.quadraticCurveTo(H*.032,-H*.008,H*.058,H*.004)
    g.quadraticCurveTo(H*.066,H*.018,H*.056,H*.036);g.lineTo(-H*.022,H*.036);g.quadraticCurveTo(-H*.042,H*.026,-H*.034,H*.004);g.closePath();g.fill()
    g.translate(H*.054,H*.036);g.rotate(-j.f.bend);g.beginPath();g.moveTo(-H*.012,-H*.031);g.quadraticCurveTo(H*.026,-H*.026,H*.029,-H*.008);g.quadraticCurveTo(H*.029,0,H*.02,0);g.lineTo(-H*.012,0);g.closePath();g.fill();g.restore()
  }
  const arm=(target,color,front,side=0)=>{
    const L=child?.17:.158,sx=shoulder(front?-1:-side||1),j=reach(sx,shY+H*.018,target[0],target[1],H*L,H*L,target[1]<shY?1:1)
    g.fillStyle=skin
    g.beginPath();limb(g,j.jx+(j.ex-j.jx)*.7,j.jy+(j.ey-j.jy)*.7,H*.016,j.ex,j.ey,H*.019);g.fill()
    const fore=Math.atan2(j.ey-j.jy,j.ex-j.jx),wrist=fore+(front?-.35:-.12+side*.34*moving*Math.sin(phase*2*Math.PI-carry.lag-.5))
    g.beginPath();limb(g,j.ex,j.ey,H*.02,j.ex+Math.cos(wrist)*H*.026,j.ey+Math.sin(wrist)*H*.026,H*.0145);g.fill()
    g.beginPath();limb(g,j.ex,j.ey,H*.01,j.ex+Math.cos(wrist-.75)*H*.027,j.ey+Math.sin(wrist-.75)*H*.027,H*.0075);g.fill()
    g.fillStyle=color
    g.beginPath();limb(g,sx,shY+H*.018,H*.037,j.jx,j.jy,H*.029);limb(g,j.jx,j.jy,H*.029,j.jx+(j.ex-j.jx)*.82,j.jy+(j.ey-j.jy)*.82,H*.027);g.fill()
  }
  // Each person carries their arms differently. The elbow folds on the way forward and
  // opens on the way back, and the hand follows a little behind the forearm.
  const carry=p.id==='elder'?{a:.17,rest:.10,elbow:.34,flex:.16,lag:.4}:p.id==='mother'?{a:.31,rest:.0,elbow:.24,flex:.34,lag:.3}:{a:.46,rest:.02,elbow:.42,flex:.5,lag:.2}
  const hang=side=>{
    // The shoulder reaches furthest back at that side's heel strike. The elbow follows late.
    const c=phase*2*Math.PI+(side<0?Math.PI:0),w=(-Math.cos(c-carry.lag)-.13*Math.cos(2*c))*carry.a*uneven*moving+mix(.05,carry.rest,moving)+.015*Math.sin(t*1.3+H)
    const e=mix(.2,carry.elbow+carry.flex*(.5-.5*Math.cos(c-carry.lag-.5))*uneven,moving),L=H*(child?.17:.158)
    return [shoulder(side)+Math.sin(w)*L+Math.sin(w+e)*L,shY+H*.018+Math.cos(w)*L+Math.cos(w+e)*L]
  }
  let near=hang(1),far=hang(-1)
  if(child){const [a,b]=childHand(p,t);far=[(a-hx)*face,b-hy]}
  let staff
  if(p.id==='elder'){
    // A small, heavy swing on the free side. The staff is planted with that side's foot.
    const f=feet[0],along=mix(f.x-hx,H*.05,rest)*face
    staff=[H*.17+along*.8,ground(hx+(H*.17*face+along*.8*face))-hy-Math.max(0,ground(f.x)-f.y)*1.3]
    far=[mix(H*.17+along*.32,H*.17,rest),-H*.12+lean*H*.1]
  }
  const joy=ramp(t,17.8,18.7)*(1-ramp(t,20.9,22))
  if(p.id==='mother'){
    const chest=[H*.12,-H*.235];near=[mix(near[0],chest[0],joy),mix(near[1],chest[1],joy)]
    const together=ramp(t,22,22.9);if(together){far=[mix(far[0],-H*.24,together),mix(far[1],-H*.12,together)]}
  }
  if(p.id==='elder'){ // walking staff behind the coat
    const [sx,sy]=far,[bx,by]=staff,len=Math.hypot(sx-bx,sy-by)||1,ux=(sx-bx)/len,uy=(sy-by)/len
    g.strokeStyle='#4a1238';g.lineCap='round';g.lineWidth=H*.02;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(sx+H*.008,sy,sx+ux*H*.33-H*.012,sy+uy*H*.33);g.stroke()
  }
  arm(far,child?'#f0785e':c.sleeveFar,child,1)
  leg(1,c.legFar);leg(0,c.leg)
  // Coat: one flowing silhouette that follows the stride and the breeze.
  const air=wind(hx,t),hem=(child?.075:p.id==='elder'?.135:.105)*H
  // The cloth is pushed by whichever thigh leads and trails.
  const reachX=j=>j.side+(j.jx-j.side)*Math.min(1,hem/Math.max(j.jy,H*.1))
  const ahead=Math.max(H*.082,Math.max(...legs.map(reachX))+H*.045),behind=Math.max(H*.088,H*.05-Math.min(...legs.map(reachX)))
  const back=-(air*.05*H*face)-lean*H*.3
  g.beginPath();g.moveTo(shX+H*.022,neckY+H*.012)
  g.bezierCurveTo(shX+H*.075,shY+H*.015,H*.082,-H*.17,H*.062,-H*.06)
  g.bezierCurveTo(H*.075,H*.02,ahead*.97+back*.2,hem*.55,ahead+back*.25,hem)
  g.bezierCurveTo(ahead*.35+back*.6,hem+H*.026+Math.sin(t*2.4)*H*.005,-behind*.4+back*.8,hem-H*.008,-behind*1.06+back,hem+H*.012+Math.sin(t*2.9+1)*H*.006)
  g.bezierCurveTo(-H*.115+back*.6,hem*.3,-H*.075,-H*.07,-H*.062,-H*.15)
  g.bezierCurveTo(-H*.075,-H*.24,shX-H*.085,shY-H*.012,shX-H*.02,neckY+H*.012);g.closePath()
  const l=g.createLinearGradient(H*.12,-H*.34,-H*.13,hem)
  l.addColorStop(0,c.coat[0]);l.addColorStop(.42,c.coat[1]);l.addColorStop(1,c.coat[2]);g.fillStyle=l;g.fill()
  g.save();g.clip()
  dab(g,c.coat[2],-H*.05,-H*.02,H*.035,H*.23,.5,.12);dab(g,c.coat[0],H*.055,-H*.13,H*.03,H*.15,.55,.05);dab(g,c.coat[2],H*.02,hem*.7,H*.018,H*.12,.5,-.1);dab(g,c.coat[0],-H*.02,hem*.6,H*.015,H*.1,.3,.1)
  g.restore()
  if(p.id==='mother'){
    g.strokeStyle='#8c1a3c';g.lineWidth=H*.013;g.beginPath();g.moveTo(shX+H*.03,shY-H*.02);g.quadraticCurveTo(-H*.01,-H*.15,-H*.06,-H*.05);g.stroke()
    g.fillStyle='#9c2040';g.beginPath();g.ellipse(-H*.06,H*.0,H*.05,H*.052,.1,0,7);g.fill();g.fillStyle='#bd2d49';g.beginPath();g.ellipse(-H*.055,-H*.018,H*.045,H*.026,.1,0,7);g.fill()
  }
  // Neck, scarf tail and head.
  const look=child?-.42*ramp(t,14.1,15.3)+.16*ramp(t,20.7,21.5)+.02*Math.sin(t*1.1):-.2*ramp(t,p.stop||12,13.8)-.14*ramp(t,17.6,18.8)+.2*ramp(t,20.2,21.2)
  g.fillStyle=skinShade;g.beginPath();limb(g,shX,neckY+H*.03,H*.023,shX+H*.008,neckY-r*.5,H*.021);g.fill()
  const tail=(length,offset,color,w)=>{
    const L=[],R=[],dir=-face
    for(let i=0;i<=12;i++){
      const u=i/12,drift=Math.sin(t*4.1-u*4.6+offset)*.055*H*u,X=shX-H*.02*face+dir*u*length*H,Y=neckY+H*.026+u*u*H*(.13-.1*clamp(air))+drift
      const ww=H*w*(1-.35*u)*(u<.05?.8:1);L.push([X,Y-ww]);R.push([X,Y+ww])
    }
    g.fillStyle=color;g.beginPath();g.moveTo(...L[0]);for(const z of L.slice(1))g.lineTo(...z);for(const z of R.reverse())g.lineTo(...z);g.closePath();g.fill()
  }
  tail(child?.33:.25,0,c.scarf[1],.019);tail(child?.27:.2,1.3,c.scarf[0],.018)
  g.save();g.translate(shX+H*.01,neckY-r*.72);g.rotate(look+lean*(p.id==='elder'?.25:.5)+-.02*Math.sin(4*Math.PI*(phase-.06))*moving)
  const hair=(grow=1)=>{
    g.beginPath();g.moveTo(r*.56,-r*.72)
    g.bezierCurveTo(r*.1,-r*1.36*grow,-r*.98,-r*1.2,-r*1.1,-r*.16)
    g.bezierCurveTo(-r*1.16,r*.4,-r*.9,r*.78,-r*.5,r*.86)
    g.bezierCurveTo(-r*.6,r*.5,-r*.38,r*.2,-r*.25,-r*.02)
    g.bezierCurveTo(-r*.05,-r*.38,r*.3,-r*.42,r*.56,-r*.72);g.closePath()
  }
  if(p.id==='mother'){g.fillStyle=c.hairDark;g.beginPath();g.ellipse(-r*1.12,r*.12,r*.46,r*.42,.3,0,7);g.fill()}
  if(p.id==='elder'){g.fillStyle=c.hair;g.beginPath();g.moveTo(r*.86,r*.36);g.bezierCurveTo(r*1.1,r*1.1,r*.6,r*1.75,r*.28,r*1.72);g.bezierCurveTo(r*.05,r*1.3,-r*.2,r*.9,-r*.12,r*.3);g.closePath();g.fill()}
  // Profile with a small forehead, nose and chin.
  g.beginPath();g.moveTo(-r*.2,-r*.98);g.bezierCurveTo(r*.5,-r*1.05,r*.9,-r*.62,r*.9,-r*.2);g.bezierCurveTo(r*.92,-r*.06,r*1.13,r*.1,r*1.08,r*.2)
  g.bezierCurveTo(r*1.05,r*.29,r*.9,r*.25,r*.9,r*.36);g.bezierCurveTo(r*.94,r*.7,r*.62,r*.95,r*.18,r*.95);g.bezierCurveTo(-r*.6,r*.95,-r*.98,r*.45,-r*.98,-r*.05);g.bezierCurveTo(-r*.98,-r*.6,-r*.7,-r*.95,-r*.2,-r*.98);g.closePath()
  const f=g.createLinearGradient(r,-r*.6,-r*.7,r*.8);f.addColorStop(0,'#ffcfa8');f.addColorStop(.5,skin);f.addColorStop(1,skinShade);g.fillStyle=f;g.fill()
  dab(g,'#ff5a58',r*.48,r*.38,r*.34,r*.24,.55)
  const blink=((t+H*.13)%3.7)<.13?.12:1,happy=ramp(t,17.9,18.4)
  g.strokeStyle=g.fillStyle='#3a1240';g.lineCap='round'
  if(happy>.5&&child||p.id==='elder'){g.lineWidth=r*.09;g.beginPath();g.arc(r*.55,r*.04,r*.16,Math.PI*1.12,Math.PI*1.9);g.stroke()}
  else {g.beginPath();g.ellipse(r*.56,-r*.02,r*.085,r*.14*blink,0,0,7);g.fill()}
  g.lineWidth=r*.065;g.beginPath();g.moveTo(r*.46,-r*.32);g.quadraticCurveTo(r*.6,-r*.4,r*.74,-r*.31);g.stroke()
  if(p.id!=='elder'){g.lineWidth=r*.07;g.beginPath();g.moveTo(r*.58,r*(.5-.03*happy));g.quadraticCurveTo(r*.7,r*(.58+.07*happy),r*.85,r*(.48-.05*happy));g.stroke()}
  g.fillStyle=skinShade;g.beginPath();g.ellipse(-r*.14,r*.14,r*.15,r*.21,-.1,0,7);g.fill()
  g.fillStyle=c.hair;hair();g.fill();g.save();g.clip();dab(g,p.id==='elder'?'#fff4e6':'#5a3f92',-r*.2,-r*.8,r*.6,r*.24,.6,-.35);g.restore()
  if(child){
    g.fillStyle=c.hair;g.beginPath();const w=air*r*.2
    g.moveTo(-r*.5,-r*.95);g.quadraticCurveTo(-r*.55-w*face,-r*1.5,-r*.95-w*face,-r*1.5);g.quadraticCurveTo(-r*.95,-r*1.1,-r*.86,-r*.75);g.fill()
  }
  g.restore()
  // Scarf wrap sits over the neck and jaw line.
  g.fillStyle=c.scarf[0];g.beginPath();g.ellipse(shX+H*.004,neckY+H*.018,H*.052,H*.024,-.12,0,7);g.fill()
  g.fillStyle=c.scarf[1];g.beginPath();g.ellipse(shX-H*.004,neckY+H*.034,H*.05,H*.017,-.05,0,7);g.fill()
  arm(near,c.sleeve,false,-1)
  g.restore()
}
