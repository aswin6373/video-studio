// Plays recorded human movement on a drawn figure. Clips follow one another with short blends,
// planted feet stay where they landed, and hands or feet can be eased onto what they touch.
// Used through story.mjs. Every actor has its own height H (pixels) and shares one ground function.
import data from '../../library/moves/moves.json' with {type:'json'}
import {clamp,smooth,mix,ramp} from './math.mjs'
export const RATE=120
export const moves=Object.fromEntries(Object.entries(data.clips).map(([n,F])=>[n,(F.length-1)/data.fps]))
export const UPPER=.153,FORE=.156,THIGH=.244,SHIN=.245
const J=Object.fromEntries(data.joints.map((n,i)=>[n,i])),N=data.joints.length,FREE=new Set(['Gaze','LeftFootAxis','RightFootAxis'].map(n=>J[n]))
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),lerp3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=v=>{const n=len(v)||1;return [v[0]/n,v[1]/n,v[2]/n]}
const turnBy=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=cross(k,v),d=dot(k,v);return [0,1,2].map(i=>v[i]*c+x[i]*s+k[i]*d*(1-c))}
const SIDES=[['Left',1],['Right',-1]]
// one frame of a clip at any moment, y up, in body heights
function frame(name,t,loop){
  const F=data.clips[name];if(!F)throw Error('No move called "'+name+'". See library/moves/README.md. Moves: '+Object.keys(moves).join(', '))
  const n=F.length-1;let q=t*data.fps,turns=0;if(loop){turns=Math.floor(q/n);q-=turns*n}else q=clamp(q/n)*n
  const i=Math.min(n-1,Math.floor(q)),u=q-i,a=F[i],b=F[i+1],p=[];for(let k=0;k<N;k++)p.push([mix(a[k*3],b[k*3],u),mix(a[k*3+1],b[k*3+1],u),mix(a[k*3+2],b[k*3+2],u)])
  return {p,x:p[0][0]+turns*(F[n][0]-F[0][0])}
}
const GAIT=/^(Walking|Fast Run|Sprint)$/
export function performer(o){return {phase:0,...o,parts:[],moves:[],pins:[],falls:[],skids:[],dips:[],dir1:o.dir}}
// A part begins facing the way the last one ended. `about` marks a clip that itself turns him round.
// `face` turns him on the spot during the fade. 'Standing' is a quiet, breathing stand.
export function play(f,at,clip,{from,speed=1,fade=.3,loop=false,stance=0,about=false,stride=1,face=0}={}){
  const still=clip==='Standing';if(still){clip='Shaking Hands 2';from=0;speed=0;stance=stance||'rest'}
  const gait=GAIT.test(clip);if(gait){loop=true;speed*=f.pace??1;stride*=f.stride??1;from??=f.phase*moves[clip]}
  const swing=face&&face!==f.dir1;if(swing)f.dir1=face
  f.parts.push({at,clip,from:from??0,speed,fade:swing?Math.max(fade,.55):fade,loop,stance,stride,gait,swing,dir:f.dir1});if(about)f.dir1*=-1
}
// Bend the knees a little deeper than the recording around one moment.
export const dip=(f,c,amount,half=.34)=>f.dips.push({c,amount,half})
export const facing=(f,c)=>{let d=f.dir;for(const s of f.parts)if(s.at<=c)d=s.dir;return d}
export const shift=(f,a,b,dx)=>f.moves.push({a,b,dx})
const moved=(f,c)=>f.moves.reduce((s,m)=>s+m.dx/f.H*smooth((c-m.a)/(m.b-m.a)),0)
// How each person waits and walks, so no two look alike.
const lowerBody=new Set(['LeftFoot','RightFoot','LeftToeBase','RightToeBase','LeftToe_End','RightToe_End'].map(n=>J[n]))
const ARMS=['ForeArm','Hand']
function manner(f,p,c,w,style){
  const nudge=(n,x,y)=>{p[J[n]]=add(p[J[n]],[x*w,y*w,0])},body=(x,y)=>{for(let k=0;k<N;k++)if(!FREE.has(k)&&!lowerBody.has(k))p[k]=add(p[k],[x*w,y*w,0])}
  if(style==='rest'){ // weight drifts from foot to foot, chest breathes, hands hang
    const q=f.phase*7;body(.010*Math.sin(c*.55+q),-.002+.0025*Math.sin(c*1.7+q));for(const [s] of SIDES){nudge(s+'Hand',.012*Math.sin(c*.9+q+(s==='Left'?1:0)),.003*Math.sin(c*1.7+q));nudge(s+'ForeArm',.006*Math.sin(c*.9+q),0)}
  }else if(f.guard==='boxer'){ // tight and bouncing
    const beat=2*Math.PI*2.05*(c+f.phase),up=.016*(.5-.5*Math.cos(beat))+.002;body(.014*Math.sin(beat/2),up)
    for(const [s] of SIDES)nudge(s+'Foot',.004,.012+.6*up)
    nudge('LeftHand',-.03,.035);nudge('RightHand',-.005,.045);nudge('LeftForeArm',-.01,.0)
  }else{ // low and calm, open hands forward
    body(-.012,-.050+.004*Math.sin(2*Math.PI*.42*c))
    for(const n of ['Foot','ToeBase','Toe_End']){nudge('Left'+n,.055,0);nudge('Right'+n,-.055,0)}
    nudge('LeftHand',.075,-.015+.008*Math.sin(c*1.7));nudge('RightHand',.05,-.075+.008*Math.sin(c*1.3+1));nudge('LeftForeArm',.03,-.02)
  }
}
// Posture on the move: lean (radians), arms (swing size), crouch (body heights).
function carriage(f,p){
  const {lean=0,arms=1,crouch=0}=f
  if(arms!==1)for(const [s] of SIDES){const a=p[J[s+'Arm']];for(const n of ARMS){const k=J[s+n],q=p[k];p[k]=[a[0]+(q[0]-a[0])*arms,q[1]-(1-arms)*.012,q[2]]}}
  if(lean||crouch)for(let k=0;k<N;k++)if(!FREE.has(k)&&!lowerBody.has(k)){const h=Math.max(0,p[k][1]-p[0][1]);p[k]=[p[k][0]+Math.sin(lean)*h,p[k][1]-crouch-(1-Math.cos(lean))*h,p[k][2]]}
}
const yaw=(q,a)=>[q[0]*Math.cos(a)+q[2]*Math.sin(a),q[1],q[2]*Math.cos(a)-q[0]*Math.sin(a)]
// Blended body about its own hips in the world's directions, and how fast it travels.
function blend(f,c){
  let pose=null,v=0,plant=[false,false]
  for(const s of f.parts){
    const w=pose?smooth((c-s.at)/s.fade):1;if(w<=0)break
    const t=s.from+(c-s.at)*s.speed,A=frame(s.clip,t,s.loop),e=.012,x1=frame(s.clip,t+e,s.loop),x0=frame(s.clip,t-e,s.loop)
    const speed=(x1.x-x0.x)/(2*e)*s.speed*s.dir*s.stride,root=A.p[0],p=A.p.map((q,k)=>FREE.has(k)?q:[q[0]-root[0],q[1],q[2]-root[2]])
    if(s.stride!==1){const gone=Object.fromEntries(SIDES.map(([n])=>[n,(p[J[n+'Foot']][0]-p[J[n+'UpLeg']][0])*(1-s.stride)]));for(const [n] of SIDES)for(const [j,k] of [['Leg',.5],['Foot',1],['ToeBase',1],['Toe_End',1]]){const i=J[n+j];p[i]=[p[i][0]-gone[n]*k,p[i][1],p[i][2]]}}
    if(s.stance)manner(f,p,c,1,s.stance);if(s.gait)carriage(f,p)
    const down=SIDES.map(([n])=>{const k=J[n+'ToeBase'],z=J[n+'Foot'];return A.p[k][1]<.042&&A.p[z][1]<.16&&Math.abs((x1.p[k][0]+x1.x-x1.p[0][0])-(x0.p[k][0]+x0.x-x0.p[0][0]))/(2*e)*s.speed<.35})
    let q=s.dir>0?p:p.map(q=>[-q[0],q[1],-q[2]])
    if(s.swing&&pose&&w<1){pose=pose.map(v=>yaw(v,Math.PI*w));q=q.map(v=>yaw(v,-Math.PI*(1-w)))}
    if(!pose||w>=1){pose=q;v=speed;plant=down}else{pose=pose.map((a,k)=>lerp3(a,q[k],w));v=mix(v,speed,w);if(w>.5)plant=down}
  }
  for(const d of f.dips){const w=smooth(1-Math.abs(c-d.c)/d.half);if(w>0)pose=pose.map((q,k)=>FREE.has(k)||lowerBody.has(k)?q:[q[0],q[1]-d.amount*w,q[2]])}
  return {pose,v,plant}
}
function reach(a,b,l1,l2,pole){
  let d=sub(b,a),n=len(d);const most=(l1+l2)*.998;if(n>most){b=add(a,d,most/n);d=sub(b,a);n=most}
  n=Math.max(n,.02);const u=[d[0]/n,d[1]/n,d[2]/n],p=add(pole,u,-dot(pole,u)),m=len(p)||1,x=(l1*l1-l2*l2+n*n)/(2*n),y=Math.sqrt(Math.max(0,l1*l1-x*x))
  return {mid:add(add(a,u,x),p,y/m),end:b}
}
const soft=(src,sigma)=>{const w=sigma*RATE,r=Math.ceil(w*3),k=Array.from({length:2*r+1},(_,i)=>Math.exp(-(((i-r)/w)**2)/2)),n=src.length;return Float64Array.from(src,(_,i)=>{let a=0,z=0;for(let d=-r;d<=r;d++){const q=k[d+r];a+=q*src[Math.max(0,Math.min(n-1,i+d))];z+=q}return a/z})}
const widest=(src,r)=>src.map((_,i)=>{let m=0;for(let d=-r;d<=r;d++)m=Math.max(m,src[Math.max(0,Math.min(src.length-1,i+d))]);return m})
// First pass: the bare recording along the hill, before anyone is placed.
export function rehearse(f,until){
  f.parts.sort((a,b)=>a.at-b.at);const n=Math.ceil(until*RATE)+1;let x=f.x/f.H;f.count=n;f.bare=[]
  for(let i=0;i<n;i++){const b=blend(f,i/RATE);if(i)x+=b.v/RATE;f.bare.push({x,plant:b.plant,p:b.pose})}
}
export const bareAt=(f,c,name)=>{const F=f.bare[Math.round(clamp(c*RATE/(f.count-1))*(f.count-1))],q=F.p[J[name]];return [(q[0]+F.x+moved(f,c))*f.H,q[1],q[2]]}
// Second pass: feet take hold of the ground, then every joint becomes a smooth track.
export function record(f){
  const H=f.H
  const n=f.count,T=Array.from({length:N},()=>[0,1,2].map(()=>new Float64Array(n))),legs=[{},{}];f.landings=[];f.planted=[new Uint8Array(n),new Uint8Array(n)]
  const frames=f.bare.map((F,i)=>{const X=F.x+moved(f,i/RATE);return {X,plant:F.plant,p:F.p.map((q,k)=>FREE.has(k)?q:[q[0]+X,q[1],q[2]])}})
  const skidding=c=>f.skids.some(s=>c>=s[0]&&c<=s[1])
  for(let i=0;i<n;i++){
    const F=frames[i],p=F.p,pace=Math.abs(frames[Math.min(n-1,i+4)].X-F.X)*RATE/4
    SIDES.forEach(([side],k)=>{
      const L=legs[k],o=legs[1-k],A=J[side+'Foot'],want=p[A],planted=F.plant[k]&&!skidding(i/RATE)
      // A planted foot keeps its ground. If the body has moved on, the foot takes a real step after it.
      if(L.step){const u=(i-L.step.i)/L.step.n,later=frames[Math.min(n-1,L.step.i+L.step.n+7)].p[A]
        if(u>=1){L.step=null;L.lock=[later[0],later[2]];f.landings.push({c:i/RATE,k,x:later[0]*H,force:.4})}
        else{const e=smooth(clamp((u-.10)/.80));L.off=[mix(L.step.x[0],later[0],e)-want[0],mix(L.step.x[1],later[2],e)-want[2]];L.lift=.05*Math.sin(Math.PI*u)**.8}}
      if(!L.step){
        L.lift=0
        if(planted){
          if(!L.lock){L.lock=[want[0]+(L.off?.[0]||0),want[2]+(L.off?.[1]||0)];if(i>5)f.landings.push({c:i/RATE,k,x:L.lock[0]*H,force:clamp(.25+Math.abs(F.X-frames[i-5].X)*RATE/5/3.4)})}
          L.off=[L.lock[0]-want[0],L.lock[1]-want[2]]
          if(Math.hypot(...L.off)>(pace>.8?.05:.07)&&!o.step)L.step={i,n:Math.round((pace>.8?.15:.20)*RATE),x:[...L.lock]}
        }else{L.lock=null;L.off=(L.off||[0,0]).map(v=>v*Math.exp(-1/RATE/.07))}
      }
      F['off'+k]=[L.off[0],L.lift||0,L.off[1]];f.planted[k][i]=L.lock&&!L.step&&planted?1:0
    })
  }
  const off=[0,1].map(k=>[0,1,2].map(a=>soft(frames.map(F=>F['off'+k][a]),.018)))
  // A foot that travels must clear the grass. Only a true skid or a fallen body may drag.
  SIDES.forEach(([side],k)=>{
    const toe=frames.map((F,i)=>F.p[J[side+'ToeBase']][0]+off[k][0][i]),need=frames.map((F,i)=>{
      if(skidding(i/RATE)||F.p[0][1]<.31)return 0
      const v=Math.abs(toe[Math.min(n-1,i+2)]-toe[Math.max(0,i-2)])*RATE/4,h=F.p[J[side+'ToeBase']][1]+off[k][1][i]
      return Math.max(0,Math.min(.05,.02+Math.max(0,v-.3)*.03)*(v>.3?1:0)-h)})
    const up=soft(widest(need,2),.022);for(let i=0;i<n;i++)off[k][1][i]+=up[i]
  })
  for(let i=0;i<n;i++){const p=frames[i].p;SIDES.forEach(([side],k)=>{for(const j of ['Foot','ToeBase','Toe_End'])p[J[side+j]]=add(p[J[side+j]],[off[k][0][i],off[k][1][i],off[k][2][i]])});for(let k=0;k<N;k++)for(let a=0;a<3;a++)T[k][a][i]=p[k][a]}
  // Elbows and knees keep bending the way his body bends them, even as a limb passes through straight.
  const lean=SIDES.map(([side],k)=>{
    const arm=[0,1,2].map(()=>new Float64Array(n)),leg=[0,1,2].map(()=>new Float64Array(n)),axis=[0,1,2].map(()=>new Float64Array(n))
    f.bare.forEach((F,i)=>{
      const p=F.p,s=p[J[side+'Arm']],h=p[J[side+'Hand']],e=p[J[side+'ForeArm']],o=p[J[side+'UpLeg']],a=p[J[side+'Foot']],kn=p[J[side+'Leg']]
      const A=add(sub(e,lerp3(s,h,.5)),[0,-1,0],.012),line=unit(sub(a,o)),front=cross(line,unit(p[J[side+'FootAxis']])),K=add(sub(kn,lerp3(o,a,.5)),front,.05*KNEE)
      for(let q=0;q<3;q++){arm[q][i]=A[q];leg[q][i]=K[q];axis[q][i]=line[q]}
    })
    return {arm:arm.map(v=>soft(v,.05)),leg:leg.map(v=>soft(v,.018)),axis:axis.map(v=>soft(v,.018))}
  })
  f.lean=lean;f.track=T.map((t,k)=>t.map(v=>soft(v,k===J.LeftHand||k===J.RightHand?.021:.014)));return f
}
// Turns v the shortest way that brings direction a onto direction b.
const swing=(v,a,b)=>{const c=dot(a,b);if(c<-.999)return v;const k=cross(a,b);return add(add([v[0]*c,v[1]*c,v[2]*c],cross(k,v)),k,dot(k,v)/(1+c))}
const PHI=62.6*Math.PI/180
// Which way round the foot axis lifts the toes, read from a standing foot.
const SPIN=(()=>{const p=frame('Fighting Idle',0).p,k=unit(p[J.LeftFootAxis]),f=sub(p[J.LeftToeBase],p[J.LeftFoot]),g=unit(add(f,k,-dot(f,k)));return turnBy(g,k,PHI)[1]>turnBy(g,k,-PHI)[1]?1:-1})()
const KNEE=(()=>{const p=frame('Fighting Idle',0).p,o=p[J.LeftUpLeg],a=p[J.LeftFoot];return Math.sign(dot(cross(unit(sub(a,o)),unit(p[J.LeftFootAxis])),sub(p[J.LeftLeg],lerp3(o,a,.5))))})()
export const hold=(k,c)=>k.span?ramp(c,k.span[0],k.span[1])*(1-ramp(c,k.span[2],k.span[3])):smooth(1-Math.abs(c-k.c)/.2)
export function posed(f,c){
  const H=f.H,ground=f.ground
  const q=clamp(c*RATE/(f.count-1))*(f.count-1),i=Math.min(f.count-2,Math.floor(q)),u=q-i,way=(k,l)=>f.lean[k][l].map(t=>t[i]+(t[i+1]-t[i])*u),at=n=>f.track[J[n]].map(t=>t[i]+(t[i+1]-t[i])*u)
  const lift=(w,m)=>{const low=ground(w[0])-m*H;return w[1]>low?[w[0],low,w[2]]:w}
  // The body hangs from one height under the pelvis; only the feet follow the slope.
  const hip=at('Hips'),base=ground(hip[0]*H),P=v=>[v[0]*H,base-v[1]*H,v[2]*H],rise=x=>(base-ground(x*H))/H,onto=v=>[v[0],v[1]+rise(v[0]),v[2]]
  const off={arm:{},leg:{}},blow={};for(const k of f.pins){const w=k.to?0:hold(k,c);if(w>0){off[k.part][k.j]=add(off[k.part][k.j]||[0,0,0],k.off,w);if(k.hit&&k.part==='arm')blow[k.j]=Math.max(blow[k.j]||0,w)}}
  // The pelvis gives a little when a stepping leg would otherwise overstretch.
  let drop=0;for(const [side,j] of SIDES){const s=at(side+'UpLeg'),e=onto(add(at(side+'Foot'),off.leg[j]||[0,0,0])),far=len(sub(e,s))-(THIGH+SHIN)*.99;if(far>-.01)drop=Math.max(drop,far>.01?far:(far+.01)**2/.04)}
  drop=Math.min(drop,.07+.4*Math.abs(ground(hip[0]*H+40)-ground(hip[0]*H-40))/80);const D=v=>[v[0],v[1]-drop,v[2]]
  // Which way he faces comes from his own hips, so turns and spins read correctly.
  const a=at('LeftUpLeg'),b=at('RightUpLeg'),fx=(b[2]-a[2])/(Math.hypot(b[0]-a[0],b[2]-a[2])||1),face=fx>=0?1:-1
  const neck=D(at('Neck')),h0=D(at('Head')),h1=D(at('HeadTop_End')),head=lerp3(h0,h1,.5),z={f,H,face,lead:face,o:{C:Math.abs(fx),S:Math.sqrt(1-Math.min(1,fx*fx)),yaw:.72,run:0,x:hip[0]*H},run:0,spin:0,hip:P(D(hip)),waist:P(D(at('Spine1'))),neck:P(neck),head:lift(P(head),.078),shoulders:{},sockets:{},legs:{},arms:{},feet:[],gaze:at('Gaze')}
  {const g=unit(z.gaze),t=sub(h1,h0),u=add(t,g,-dot(t,g));z.angle=Math.atan2(u[0],u[1])};z.tilt=z.angle*face;z.chest=z.pelvis=0
  for(const [side,j] of SIDES){
    const s=D(at(side+'Arm')),bend=way(j>0?0:1,'arm');let w=add(D(at(side+'Hand')),off.arm[j]||[0,0,0]),A,d,palm
    const solveArm=()=>{A=reach(s,w,UPPER,FORE,bend);d=unit(sub(A.end,A.mid));palm=add(A.end,d,.03)};solveArm()
    // A hand that holds or places something follows that point exactly.
    for(const k of f.pins)if(k.to&&k.j===j){const u=hold(k,c);if(u<=0)continue;const g=k.to(c),free=palm,goal=[mix(free[0],g[0]/H,u),mix(free[1],(base-g[1])/H,u),mix(free[2],free[2]*.5,u)];for(let n=0;n<6;n++){w=add(w,sub(goal,palm),.9);solveArm()}}
    const o=D(at(side+'UpLeg')),an=at(side+'Foot'),e=onto(add(an,off.leg[j]||[0,0,0]));const L=reach(o,e,THIGH,SHIN,swing(way(j>0?0:1,'leg'),unit(way(j>0?0:1,'axis')),unit(sub(e,o)))),toe=add(sub(at(side+'ToeBase'),an),L.end),tip=add(sub(at(side+'Toe_End'),an),L.end)
    const under=rise(L.end[0]),F=v=>[v[0]*H,ground(v[0]*H)-(v[1]-under)*H,v[2]*H] // the sole lies along the turf
    let k=unit(at(side+'FootAxis'));const f0=sub(toe,L.end),g0=unit(add(f0,k,-dot(f0,k))),fwd=turnBy(g0,k,SPIN*PHI),up=turnBy(fwd,k,SPIN*Math.PI/2),heel=add(add(L.end,fwd,-.028),up,-.066)
    z.shoulders[j]=P(s);z.sockets[j]=P(o);z.arms[j]={shoulder:P(s),elbow:lift(P(A.mid),.02),hand:lift(P(palm),.03),blow:blow[j]||0}
    z.legs[j]={hip:P(o),knee:lift(P(L.mid),.026),ankle:P(L.end),toe:lift(F(toe),.015),tip:lift(F(tip),.012),heel:lift(F(heel),.015),pitch:0,kick:0,planted:!!f.planted[j>0?0:1][Math.round(q)]};z.feet.push({p:P(L.end)})
  }
  return z
}
