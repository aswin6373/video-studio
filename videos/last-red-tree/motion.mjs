// Every position in the film as a pure function of seconds. No drawing here.
// Main-plane units are pixels at 1920 × 1080 with the camera at 0,0,0. Y points down.
import {clamp,smooth} from '../../engine/timeline/index.mjs'
export {clamp,smooth}
export const mix=(a,b,u)=>a+(b-a)*u
export const ramp=(t,a,b)=>smooth((t-a)/(b-a))

// Smooth curve through unevenly spaced keys. Shared by terrain, camera and leaf.
export function curve(keys){
  const n=keys.length
  const m=keys.map((k,i)=>{
    if(i===0||i===n-1)return 0
    const [x0,y0]=keys[i-1],[x1,y1]=k,[x2,y2]=keys[i+1]
    const a=(y1-y0)/(x1-x0),b=(y2-y1)/(x2-x1)
    if(a*b<=0)return 0
    const w0=2*(x2-x1)+x1-x0,w1=x2-x1+2*(x1-x0)
    return (w0+w1)/(w0/a+w1/b)
  })
  return x=>{
    if(x<=keys[0][0])return keys[0][1]
    if(x>=keys[n-1][0])return keys[n-1][1]
    let i=1
    while(keys[i][0]<x)i++
    const [x0,y0]=keys[i-1],[x1,y1]=keys[i],h=x1-x0,u=(x-x0)/h,v=1-u
    return y0*(1+2*u)*v*v+m[i-1]*h*u*v*v+y1*u*u*(3-2*u)-m[i]*h*u*u*v
  }
}

export const ridge=curve([[-3200,120],[-2750,40],[-2250,95],[-1750,20],[-1300,58],[-960,74],[-620,118],[-330,158],[-60,204],[170,246],[420,300],[900,360],[2200,420]])
export const knoll=curve([[-60,420],[90,318],[230,266],[330,247],[455,234],[640,214],[860,160],[1160,86],[1500,92],[2200,40]])
export const ground=x=>{
  const a=ridge(x),b=knoll(x),h=Math.max(0,1-Math.abs(a-b)/26)
  return Math.min(a,b)-h*h*26/4
}

// Breeze travels right to left. It lifts when the leaf is released.
export const gust=t=>.62+.18*Math.sin(t*.55)+.62*ramp(t,19.2,20.6)*(1-.55*ramp(t,25,28.5))
export const wind=(x,t)=>gust(t)*(.45+.5*Math.sin(t*1.25+x*.0052)+.27*Math.sin(t*2.15+x*.0127+1.3)+.12*Math.sin(t*3.6+x*.031))

const camX=curve([[-1,-1600],[0,-1480],[2.5,-1130],[5,-690],[7.2,-255],[9.6,20],[11.8,255],[13.4,300],[15,308],[16.6,296],[17.6,325],[19.6,372],[20.6,250],[22.2,-190],[23.7,-520],[24.6,-470],[26.6,-60],[28.4,0],[31,12]])
const camY=curve([[-1,-100],[2.5,-85],[5,-45],[7.2,40],[9.6,72],[11.8,28],[13.4,65],[15,136],[16.6,160],[17.6,124],[19.6,14],[21.4,-8],[23.7,-30],[26.6,-8],[31,-22]])
const camZ=curve([[-1,-.17],[2.5,-.13],[5,.12],[7.2,.40],[9.6,.34],[11.8,.17],[13.4,.31],[15,.62],[16.5,.735],[17.5,.66],[19.6,.27],[21.4,.24],[23.7,.27],[26.6,-.04],[28.4,-.09],[31,-.12]])
// Averaging a short window rounds the acceleration at each key, like a heavy camera.
const soften=(f,r)=>t=>{let n=0,sum=0;for(let i=-6;i<=6;i++){const w=Math.cos(i/7*Math.PI/2)**2;n+=w;sum+=w*f(t+i*r/6)}return sum/n}
const cx=soften(camX,.8),cy=soften(camY,.8),cz=soften(camZ,.8)
export const cameraAt=t=>({x:cx(t),y:cy(t)+1.6*Math.sin(t*.7),z:cz(t)})

// Three separate walkers. stride is one full cycle (two steps) in body heights and stance
// the share of it a foot bears weight. knee, toe and bob scale the human pattern below.
const walker=o=>({...o,start:o.end-(o.cycles+.25)*o.stride*o.H})
export const cast=[
  // Stooped and careful: short steps, long ground contact, little knee lift, a staff.
  walker({id:'elder',H:172,end:102,cycles:9,speed:83,stride:.655,stance:.655,knee:.8,toe:.72,bob:.011,hip:.458,lean:.12,amble:4,period:6.1,shift:1,seed:3}),
  // A relaxed adult walk.
  walker({id:'mother',H:156,end:196,cycles:10,speed:90,stride:.665,stance:.62,knee:1,toe:1,bob:.016,hip:.466,lean:.03,amble:6,period:7.3,shift:3.9,seed:11}),
  // Quicker, bouncier steps that hurry ahead and then wait.
  walker({id:'child',H:106,end:281,cycles:13,speed:90,stride:.735,stance:.60,knee:1.12,toe:1.05,bob:.016,hip:.456,lean:.05,amble:16,period:4.7,shift:5.2,seed:23})
]
export function walkAt(p,t){
  const ease=1.7,d=p.end-p.start,stop=d/p.speed+ease/2,from=stop-ease
  const rest=smooth((t-stop+.6)/.9)
  let x=p.end
  if(t<=from)x=p.start+p.speed*t
  else if(t<stop){const u=(t-from)/ease;x=p.start+p.speed*(from+ease*(u-u*u/2))}
  x+=p.amble*Math.sin(t*2*Math.PI/p.period+p.shift)*(1-smooth((t-stop+3.8)/2.6))
  return {x,rest,stop}
}
export const phaseAt=(p,x)=>(x-p.start)/(p.stride*p.H)
export const LEG=[.224,.226]
export const slopeAt=x=>Math.atan2(ground(x+9)-ground(x-9),18)
const chance=(seed,n)=>{const v=Math.sin(seed*12.9898+n*78.233)*43758.5453;return (v-Math.floor(v))*2-1}
const deg=Math.PI/180
// Sagittal joint angles of ordinary human walking from one heel strike to the next.
const hipFlex=curve([[0,27],[.1,22],[.2,13],[.3,4],[.4,-5],[.5,-11],[.56,-8],[.62,2],[.7,17],[.8,28],[.88,31],[.95,29],[1,27]])
const kneeFlex=curve([[0,5],[.06,12],[.14,18],[.25,12],[.38,5],[.48,10],[.56,26],[.62,41],[.72,61],[.8,47],[.88,20],[.95,4],[1,5]])
// Sole against the ground: heel strike, flat, heel peel, toe-off, then level and toes up.
const sole=curve([[0,-20],[.08,0],[.31,0],[.42,7],[.52,25],[.6,50],[.66,62],[.76,34],[.85,2],[.93,-19],[1,-20]])
const solePitch=(p,f)=>{const v=sole(f)*deg;return v>0?v*p.toe:v*(p.toe+1)/2}
// Pelvis path from distance alone. It is lowest just after heel strike, highest over the
// standing leg, and surges forward as weight passes from one foot to the other.
function pelvis(p,x,calm=0){
  const H=p.H,w=.15*H,f=phaseAt(p,x),level=(ground(x-w)+2*ground(x)+ground(x+w))/4
  const steep=(ground(x+.3*H)-ground(x-.3*H))/(.6*H),yielding=.28*(Math.hypot(steep,.05)-.05)*(1-calm) // softer knees on a slope
  return [x+p.stride*H*.0095*Math.sin(4*Math.PI*(f-.04))*(1-calm),level-H*(-yielding+mix(p.hip,p.id==='elder'?.476:.486,calm)+p.bob*Math.cos(4*Math.PI*(f-.3))*(1-calm))]
}
export function footAt(p,t,k){
  const {x,stop}=walkAt(p,t),H=p.H,L=p.stride*H,phase=phaseAt(p,x)+k*.5,n=Math.floor(phase),f=phase-n,s=p.stance
  const at=(m,g)=>p.start+(m+g-k*.5)*L // body position at a point in this foot's cycle
  const print=m=>at(m,0)+.262*L+chance(p.seed+k*7,m)*.012*H*(m<p.cycles-1?1:0)
  const stand=(px,pitch)=>{ // ankle over a planted sole that rocks on heel, then ball
    const flat=slopeAt(px),a=flat+pitch,q=pitch>0?.056*H:-.03*H
    return [px+q*Math.cos(flat)-q*Math.cos(a)+.036*H*Math.sin(a),ground(px)+q*Math.sin(flat)-q*Math.sin(a)-.036*H*Math.cos(a)]
  }
  // Leg swung from the hip by the measured angles.
  const swung=(m,g)=>{
    const [hx,hy]=pelvis(p,at(m,g)),r=.62+.38*(g-s)/(1-s),q=hipFlex(r)*deg*Math.min(1.05,p.stride/.72),e=q-kneeFlex(r)*deg*p.knee
    return [hx+H*(LEG[0]*Math.sin(q)+LEG[1]*Math.sin(e)),hy+H*(LEG[0]*Math.cos(q)+LEG[1]*Math.cos(e))]
  }
  let px=print(n),pitch=solePitch(p,f/s*.62),ankle,lift=0
  const swing=f>s
  if(!swing)ankle=stand(px,pitch)
  else {
    const u=(f-s)/(1-s),g=.62+.38*u;pitch=solePitch(p,g)
    // Keep the human arc, spreading any difference in take-off and landing along it.
    const free=v=>swung(n,s+(1-s)*v)
    const A=stand(px,solePitch(p,.62)),B=stand(print(n+1),solePitch(p,1)),a=free(0),b=free(1),c=free(u),w=smooth(u)
    // Match speed as well as position at both ends: the foot is drawn out of the rolling
    // toe-off and brakes into heel strike, with no instant starts or stops.
    const h=.004,A1=stand(px,solePitch(p,.62*(1-h))),B1=stand(print(n+1),solePitch(p,h*.62)),a1=free(h),b1=free(1-h)
    const u2=u*u,u3=u2*u,span=(1-s)/s
    ankle=[0,1].map(i=>{
      const va=(A[i]-A1[i])/h*span-(a1[i]-a[i])/h,vb=(B1[i]-B[i])/h*span-(b[i]-b1[i])/h
      return c[i]+(2*u3-3*u2+1)*(A[i]-a[i])+(u3-2*u2+u)*va+(3*u2-2*u3)*(B[i]-b[i])+(u3-u2)*vb*.6
    })
    // The swinging leg hangs from the pelvis and can never drag it down.
    const [qx,qy]=pelvis(p,x),dx=ankle[0]-qx,dy=ankle[1]-qy,far=Math.hypot(dx,dy),max=.4465*H,edge=.012*H
    if(far>max-edge){const o=far-max+edge,z=max-edge+edge*(1-Math.exp(-o/edge));ankle=[qx+dx*z/far,qy+dy*z/far]}
    px=mix(px,print(n+1),w)
    // The toe clears the ground by a small margin, as it does in life.
    const slope=slopeAt(ankle[0]),ang=slope+pitch,low=Math.max(-.03*H*Math.sin(ang),.075*H*Math.sin(ang))+.036*H*Math.cos(ang)
    const clear=ground(ankle[0])-ankle[1]-low,need=.010*H*Math.sin(Math.PI*u),soft=.012*H,over=need-clear
    ankle[1]-=over>soft?over:over>-soft?(over+soft)**2/(4*soft):0
    lift=Math.max(0,ground(ankle[0])-ankle[1]-.04*H)
  }
  // The final step simply closes beside the standing foot.
  const settle=k?smooth((t-stop+.62)/.6):0
  if(settle){
    const h=p.end-.035*H,home=stand(h,0)
    ankle=[mix(ankle[0],home[0],settle),mix(ankle[1],home[1],settle)-Math.sin(Math.PI*settle)*.012*H];pitch*=1-settle;px=mix(px,h,settle);lift*=1-settle
  }
  const bend=pitch>0?pitch*(swing?1-smooth((f-s)/(1-s)/.35):1):0
  return {x:px,y:ground(px)-lift,pitch,bend,angle:slopeAt(ankle[0])+pitch,ankle,planted:!swing&&!settle,step:n,cycle:f}
}
export function hipAt(p,t){
  const {x,rest}=walkAt(p,t),H=p.H
  let [hx,y]=pelvis(p,x,rest)
  const max=(LEG[0]+LEG[1])*.998*H,soft=mix(.012,.008,rest)*H
  for(const k of [0,1]){
    const foot=footAt(p,t,k),[ax,ay]=foot.ankle
    if(foot.cycle>p.stance&&!rest)continue
    const dx=Math.min(Math.abs(ax-hx),max*.98),limit=ay-Math.sqrt(max*max-dx*dx)
    const h=Math.max(0,1-Math.abs(y-limit)/soft)
    y=Math.max(y,limit)+h*h*soft/4
  }
  return {x:hx,y,phase:phaseAt(p,x),rest}
}

export const tree={x:455,y:ground(455)+3}
export const perch={x:tree.x-151,y:tree.y-94} // exact end of the low twig
export const PLACE=16.55,RELEASE=20.05
// The free flight: x, y and distance. Smaller z is nearer the lens.
const fx=curve([[20,304],[20.7,215],[21.6,-40],[22.6,-330],[23.6,-640],[24.6,-900],[25.5,-985],[26.6,-650],[27.6,-255],[28.5,-88],[29.2,8],[29.9,88],[30.7,170]])
const fy=curve([[20,132],[20.7,52],[21.4,-6],[22.2,44],[23,-52],[23.8,8],[24.6,-88],[25.5,-30],[26.6,96],[27.6,118],[28.5,14],[29.2,-76],[29.9,-150],[30.7,-240]])
const fz=curve([[20,1],[21.5,1],[23,1.16],[24.5,1.5],[25.5,1.3],[26.6,.96],[27.6,.62],[28.5,.42],[29.2,.34],[29.9,.29],[30.7,.27]])
const lx=soften(fx,.3),ly=soften(fy,.3),lz=soften(fz,.3)
export function flight(t){
  const s=Math.max(20,t),k=ramp(t,RELEASE,RELEASE+.7)
  return {x:mix(perch.x,lx(s),k),y:mix(perch.y,ly(s)+5*Math.sin(s*2.6),k),z:mix(1,lz(s),k)}
}
// The season reaches each place in turn, by where it sits in the final view.
export const bloomTime=(x,depth=1)=>20.45+(x<tree.x?(tree.x-x)/315:(x-tree.x)/135)+.28*Math.log(depth)
export const project=(cam,x,y,z)=>{const d=z-cam.z;return {x:960+(x-cam.x)/d,y:540+(y-cam.y)/d,k:1/d}}
