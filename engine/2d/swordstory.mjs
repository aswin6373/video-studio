// Sword fights with recorded bodies and blades that truly meet. Always seen from the side; the camera follows, leans and goes close.
// x runs to the right, y down, z towards the viewer. One body is 170. c = action seconds, t = film seconds. Guide: docs/swords.md
import library from '../../library/moves/moves.json' with {type:'json'}
import motion from '../../library/moves/swords.json' with {type:'json'}
import {moves,performer,play,shift,rehearse,bareAt,record,posed,facing} from './actors.mjs'
import {onScreen as onPicture} from './lens.mjs'
import {clamp,smooth,mix,ramp,curve} from './math.mjs'
for(const [n,F] of Object.entries(motion.clips)){library.clips[n]??=F;moves[n]??=(F.length-1)/60}
const blades=motion.blade
export const BODY=170
// Short names for do()
export const MOVES={idle:'@great sword idle',walk:'@great sword walk',back:'@great sword walk (2)',run:'@great sword run (2)',turn:'@great sword 180 turn',quickTurn:'@great sword 180 turn (2)',block:'@great sword blocking',held:'@great sword blocking (2)',jolt:'@great sword impact',hurt:'@great sword impact (2)',hurtBack:'@great sword impact (3)',duck:'@great sword crouching',dieBack:'@two handed sword death',dieFront:'@two handed sword death (2)',draw1:'@draw a great sword 1',draw2:'@draw a great sword 2',kick:'@great sword kick',land:'Hard Landing',kneel:'Kneeling Down',look:'Unarmed Idle Looking Ver. 1',roll:'Sprinting Forward Roll',flip:'Backflip'}
// SWING: [recording, second at which the blade reaches the enemy]
export const SWING={slash:['@great sword slash',.66],cross:['@great sword slash (2)',.88],round:['@great sword slash (2)',1.77],third:['@great sword slash (2)',2.67],wide:['@great sword slash (3)',.93],high:['@great sword slash (4)',.80],low:['@great sword slash (5)',.52],leap:['@great sword jump attack',1.13],slide:['@great sword slide attack',1.30],spin:['@great sword high spin attack',1.17],thrust:['Thrust Slash',1.53]}
const GAIT=/run|walk|Running Turn|Fast Run|Walking|Sprint$/i
const len=v=>Math.hypot(...v),unit=v=>{const n=len(v)||1;return v.map(x=>x/n)},sub=(a,b)=>a.map((x,i)=>x-b[i]),lerp=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u)),angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,unit(a).reduce((s,x,i)=>s+x*unit(b)[i],0))))
const clone=(q,f)=>{const P=p=>f(p),limb=l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,Array.isArray(v)?P(v):v])),two=o=>({1:limb(o[1]),[-1]:limb(o[-1])})
  return {...q,hip:P(q.hip),waist:P(q.waist),neck:P(q.neck),head:P(q.head),shoulders:{1:P(q.shoulders[1]),[-1]:P(q.shoulders[-1])},sockets:{1:P(q.sockets[1]),[-1]:P(q.sockets[-1])},arms:two(q.arms),legs:two(q.legs),feet:q.feet.map(v=>({p:P(v.p)}))}}
export function createSwordStory({length,slow=[]}){
  const actors=[],goals=[],hits=[],shots=[],passes=[];let built=false
  // ---- slow motion, [moment, speed, seconds before, seconds after]
  const rate=c=>{let v=1;for(const [at,q,a=.1,b=.13] of slow)v=Math.min(v,mix(1,q,c<at?ramp(c,at-a-.14,at-a+.06):1-ramp(c,at+b,at+b+.3)));return v}
  const DT=1/500,table=[0];while(table.at(-1)<length+1)table.push(table.at(-1)+DT/rate((table.length-.5)*DT));const END=(table.length-1)*DT
  const filmTime=c=>{const q=clamp(c/END)*END/DT,i=Math.min(table.length-2,Math.floor(q));return mix(table[i],table[i+1],q-i)}
  const actionTime=t=>{let a=0,b=table.length-1;while(b-a>1){const m=a+b>>1;table[m]<=t?a=m:b=m}return (a+(t-table[a])/(table[b]-table[a]))*DT}
  const slowness=c=>1-rate(c)
  const find=f=>typeof f==='string'?actors.find(a=>a.id===f):f
  function actor(o){
    const n=actors.length,f=performer({guard:'calm',phase:(.37*n)%1,look:'shadow',lane:0,facing:0,...o,H:BODY*(o.size||1),dir:o.face||1,ground:()=>0,x:o.x||0,n});actors.push(f)
    f.laneAt=Array.isArray(f.lane)?curve(f.lane):()=>f.lane;f.facingAt=Array.isArray(f.facing)?curve(f.facing):()=>f.facing
    f.do=(at,clip,opts)=>{play(f,at,MOVES[clip]||clip,opts);return f}
    f.stand=(at,o)=>f.do(at,'Standing',{fade:.45,...o})
    f.guard=(at,o)=>f.do(at,'idle',{loop:true,speed:1.1,from:.4*n,fade:.25,...o})
    f.run=(at,x,by,o)=>{f.do(at,o?.clip||'run',{loop:true,fade:.2,from:.19*n,...o});goals.push({f,c:by,x,a:at,b:by});return f}
    f.walk=(at,x,by,o)=>f.run(at,x,by,{clip:f.armed===false?'Walking':'walk',fade:.35,...o})
    f.at=(c,x,from)=>{goals.push({f,c,x,a:from,b:c});return f}
    f.push=(a,b,dx)=>{goals.push({f,c:a,push:dx,a,b});return f}
    f.swing=(c,name,{lead=.42,speed=1.15,fade}={})=>{if(!SWING[name])throw Error('No swing called '+name+'. Use '+Object.keys(SWING).join(', '));const [clip,T]=SWING[name];lead=Math.min(lead,T/speed);return f.do(c-lead,clip,{from:T-lead*speed,speed,fade:fade??Math.min(.2,lead*.6)})}
    f.block=(c,{jolt=.02}={})=>{f.do(c-.25,'block',{from:0,speed:.92,fade:.12});return f.do(c+jolt,'jolt',{from:.04,fade:.09,speed:1.15})}
    f.lands=(c,force=1)=>{f.falls.push([c,force]);return f}
    return f
  }
  // Two blades meet at c. who closes the distance; gap is between the sword hands, in bodies.
  function clash(c,by,on,{who=by,from=c-.5,gap=.62,power=.6,push=.18,hold=0}={}){hits.push({c,by,on,kind:'steel',power,hold});goals.push({f:who,c,a:from,b:c-.02,by,on,gap});if(push)goals.push({f:on,c:c+1e-3,a:c+.02,b:c+.34,back:push,by})}
  // The blade reaches the body.
  function cut(c,by,on,{who=by,from=c-.5,gap=.42,power=1,part=.5}={}){hits.push({c,by,on,kind:'cut',power,part});goals.push({f:who,c,a:from,b:c-.02,by,on,gap,body:true})}
  function kick(c,by,on,{from=c-.5,gap=.40,power=.8,push=.3}={}){hits.push({c,by,on,kind:'kick',power});goals.push({f:by,c,a:from,b:c-.02,by,on,gap,hips:true});if(push)goals.push({f:on,c:c+1e-3,a:c+.02,b:c+.45,back:push,by})}
  const miss=(c,by,on,o)=>{hits.push({c,by,on,kind:'miss',power:0});if(o)goals.push({f:by,c,a:o.from??c-.5,b:c-.02,by,on,gap:o.gap??.5,hips:true})}
  function build(){
    if(built)return api;built=true
    for(const f of actors){if(!f.parts.some(p=>p.at<=0))f.parts.unshift({at:0,clip:'Shaking Hands 2',from:0,speed:0,fade:.3,loop:false,stance:'rest',stride:1,dir:f.dir});rehearse(f,END)}
    goals.sort((a,b)=>a.c-b.c)
    const way=(f,g,c)=>facing(f,c)
    for(const g of goals){
      if(g.push){shift(g.f,g.a,g.b,g.push);continue}
      if(g.back){shift(g.f,g.a,g.b,way(g.by,g.f,g.c)*g.back*BODY);continue}
      const need=()=>{
        if(g.x!==undefined)return g.x-bareAt(g.f,g.c,'Hips')[0]
        const d=way(g.by,g.on,g.c),want=g.gap*BODY,a=bareAt(g.by,g.c,g.hips?'Hips':'RightHand')[0],b=g.hips?bareAt(g.on,g.c,'Hips')[0]:g.body?bareAt(g.on,g.c,'Spine1')[0]:bareAt(g.on,g.c,'RightHand')[0]
        const dx=b-d*(g.hips?want*1.9:want)-a;return g.f===g.by?dx:-dx}
      let dx=need()
      const p=g.f.parts.findLast(p=>p.at<g.c-.05&&p.at>=(g.f.settled??-1)-.05&&GAIT.test(p.clip))
      g.f.settled=g.c;if(g.on&&g.by)g.by.settled=g.on.settled=g.c
      if(p&&Math.abs(dx)>4){const next=g.f.parts[g.f.parts.indexOf(p)+1],end=Math.min(next?next.at+next.fade*.5:g.c,g.c),natural=bareAt(g.f,end,'Hips')[0]-bareAt(g.f,p.at,'Hips')[0],r=(natural+dx)/natural
        if(Number.isFinite(r)&&Math.abs(r-1)>.03){p.stride=Math.max(.45,Math.min(1.5,p.stride*Math.max(.45,Math.min(1.5,r))));rehearse(g.f,END);dx=need()}}
      shift(g.f,g.a,g.b,dx);passes.push({f:g.f.id,c:g.c,dx:Math.round(dx),time:g.b-g.a,v:Math.abs(dx)/170/Math.max(.05,g.b-g.a)})
    }
    for(const f of actors)record(f)
    // A kicking foot is guided onto the body it hits.
    for(const h of hits)if(h.kind==='kick'){const s0=bodies(h.c),j=s0[h.by.id].legs[1].toe[1]<s0[h.by.id].legs[-1].toe[1]?1:-1,pin={part:'leg',j,c:h.c,off:[0,0,0]};h.leg=j;h.by.pins.push(pin);for(let n=0;n<8;n++){const s=bodies(h.c),a=s[h.by.id].legs[j].toe,b=lerp(s[h.on.id].waist,s[h.on.id].neck,.3),d=Math.sign(b[0]-s[h.by.id].hip[0]);pin.off=[pin.off[0]+(b[0]-d*.05*BODY-a[0])/h.by.H*.8,pin.off[1]-(b[1]-a[1])/h.by.H*.8,0];const m=Math.hypot(...pin.off),top=.5;if(m>top)pin.off=pin.off.map(v=>v*top/m)}}
    // Where the two blades cross: the point that asks the least of both wrists.
    for(const h of hits){
      const s=bodies(h.c),a=s[h.by.id],b=s[h.on.id]
      if(h.kind==='steel'){const A=a.hand,B=b.hand,L=Math.min(a.reach,b.reach);let best=1e9
        for(let i=-4;i<=4;i++)for(let j=-9;j<=3;j++){const P=[mix(A[0],B[0],.5)+i*.05*BODY,Math.min(A[1],B[1])+j*.05*BODY+.05*BODY,mix(A[2],B[2],.5)],p=sub(P,A),q=sub(P,B),dp=len(p),dq=len(q),far=d=>Math.max(0,d-.86*L)+Math.max(0,.2*L-d)
          const cost=angle(p,a.blade)+.7*angle(q,b.blade)+(far(dp)+far(dq))*.05+Math.max(0,P[1]+.12*BODY)*.05;if(cost<best){best=cost;h.p=P;h.bend=[angle(p,a.blade),angle(q,b.blade)]}}
      }else if(h.kind==='cut')h.p=lerp(b.waist,b.neck,h.part)
      else if(h.kind==='kick')h.p=a.legs[h.leg].toe
      else h.p=lerp(a.hand,b.head,.6)
      h.d=len(sub(h.p,a.hand))/a.reach
    }
    api.landings=actors.flatMap(f=>f.landings.map(l=>({...l,f}))).sort((a,b)=>a.c-b.c);api.falls=actors.flatMap(f=>f.falls.map(([c,force])=>({c,f,force})));api.skids=[]
    api.notes=passes.map(p=>({f:p.f,dx:p.dx,time:p.time,rate:p.v/3.4,what:'to reach the other sword or place',c:p.c}))
    buildShots()
    return api
  }
  // Blade direction straight from the recorded wrist, blended exactly like the body.
  function wrist(f,c){
    let v=null
    for(const s of f.parts){const w=v?smooth((c-s.at)/s.fade):1;if(w<=0)break
      const B=blades[s.clip];let b=[.15*s.dir,-.95,.1]
      if(B&&s.stance!=='rest'){let q=(s.from+(c-s.at)*s.speed)*60;const n=B.length-1;q=s.loop?((q%n)+n)%n:clamp(q/n)*n;const i=Math.min(n-1,Math.floor(q)),u=q-i;b=lerp(B[i],B[i+1],u);b=[b[0]*s.dir,b[1],b[2]*s.dir]}
      v=v?lerp(v,b,w):b}
    return unit([v[0],-v[1],v[2]])
  }
  function bodies(c){
    const out={}
    for(const f of actors){
      const raw=posed(f,c),lane=f.laneAt(c),yaw=f.facingAt(c)*Math.PI/180,cy=Math.cos(yaw),sy=Math.sin(yaw),[hx]=raw.hip,rot=v=>[v[0]*cy+v[2]*sy,v[1],v[2]*cy-v[0]*sy]
      const q=clone(raw,p=>{const r=rot([p[0]-hx,p[1],p[2]||0]);return [r[0]+hx,r[1]+(f.rise?.(c)||0),r[2]+lane]})
      q.gaze=(g=>[g[0],-g[1],g[2]])(rot([raw.gaze[0],-raw.gaze[1],raw.gaze[2]]));q.up=rot([Math.sin(raw.angle),-Math.cos(raw.angle),0])
      const R=sub(q.sockets[-1],q.sockets[1]),n=Math.hypot(R[0],R[2])||1;q.front=[R[2]/n,0,-R[0]/n]
      q.hand=q.arms[-1].hand;q.reach=(f.blade||.66)*f.H;q.blade=rot(wrist(f,c));q.f=f;out[f.id]=q
    }
    return out
  }
  const memo=new Map()
  function solve(c){
    const k=Math.round(c*1e5);if(memo.has(k))return memo.get(k);const s=bodies(Math.max(0,c))
    for(const h of hits)if(h.p&&(h.kind==='steel'||h.kind==='cut'))for(const [id,q] of h.kind==='cut'?[[h.by.id,s[h.by.id]]]:[[h.by.id,s[h.by.id]],[h.on.id,s[h.on.id]]]){
      const w=c<h.c?smooth(1-(h.c-c)/.17):smooth(1-(c-h.c-(h.hold||0))/.17);if(w>0){const to=unit(sub(h.p,q.hand));q.blade=unit(lerp(q.blade,to,w));const d=len(sub(h.p,q.hand));q.reach=Math.max(q.reach,mix(q.reach,Math.min(d*1.12,q.reach*1.12),w))}}
    for(const f of actors){const q=s[f.id],low=(-3-q.hand[1])/q.reach;if(q.blade[1]>low){const y=Math.max(-1,low),m=Math.hypot(q.blade[0],q.blade[2])||1,r=Math.sqrt(Math.max(0,1-y*y))/m;q.blade=[q.blade[0]*r,y,q.blade[2]*r]}} // steel never enters the ground
    if(memo.size>5000)memo.clear();memo.set(k,s);return s
  }
  // ---- camera, the same words as in docs/2d.md. A new shot is a cut. Values: a number, [start, end] or [[time, value], ...].
  const BASE={zoom:1.6,ground:890,level:500,offset:0,pitch:0,yaw:0,roll:0,hand:1}
  function shot(from,on,ch={}){for(const k in ch)if(!(k in BASE))throw Error('Unknown camera word '+k+'. Use '+Object.keys(BASE).join(', '));shots.push({from,on,raw:{...BASE,...ch}})}
  function buildShots(){
    if(!shots.length)shot(0,'all');shots.sort((a,b)=>a.from-b.from);if(shots[0].from>0)throw Error('The first shot must start at 0')
    const last=actionTime(length);shots.forEach((q,i)=>{const end=Math.max(q.from+.1,shots[i+1]?.from??last);q.ch=Object.fromEntries(Object.entries(q.raw).map(([k,v])=>[k,!Array.isArray(v)?()=>v:curve(Array.isArray(v[0])?v:v.map((x,n)=>[mix(q.from,end,n/(v.length-1)),x]))]))
      const ids=q.on==='all'?actors.map(f=>f.id):[q.on].flat().map(n=>n.split('.')[0]);for(const n of ids)if(!find(n))throw Error('Shot at '+q.from+': nobody is called '+n);q.ids=ids;q.head=typeof q.on==='string'&&q.on.endsWith('.head')})
    api.blows=[...hits.filter(h=>h.kind!=='miss').map(h=>({t:filmTime(h.c),p:h.kind==='steel'?.45*h.power:h.kind==='kick'?1:1.3})),...api.falls.map(f=>({t:filmTime(f.c),p:.45*f.force}))]
  }
  const shotAt=c=>shots.findLast(q=>c>=q.from)||shots[0],seen=new Map()
  function follow(q,c){ // the operator anticipates a little and trails a little
    const key=shots.indexOf(q)+'|'+Math.round(c*1e4);if(seen.has(key))return seen.get(key)
    const w=q.head?.10:.32;let X=0,Y=0,W=0
    for(let i=-6;i<=6;i++){const a=Math.cos(i/7*Math.PI/2)**2,b=solve(Math.max(0,c+.05+i/6*w));W+=a;if(q.head){X+=a*b[q.ids[0]].head[0];Y+=a*b[q.ids[0]].head[1]}else{const x=q.ids.map(n=>b[n].hip[0]);X+=a*(Math.min(...x)+Math.max(...x))/2}}
    const r=[X/W,Y/W];if(seen.size>6000)seen.clear();seen.set(key,r);return r
  }
  function cameraAt(c,t=filmTime(c),aspect=16/9){
    const q=shotAt(c),v=Object.fromEntries(Object.entries(q.ch).map(([n,f])=>[n,f(c)])),[fx,fy]=follow(q,c),h=v.hand
    let x=fx+v.offset,k=v.zoom,roll=v.roll+h*.35*Math.sin(t*1.3);const yaw=v.yaw+h*.5*Math.sin(t*.9+1),pitch=v.pitch+h*.4*Math.sin(t*1.1+2)
    if(q.ids.length>1){const b=solve(c),xs=q.ids.map(n=>b[n].hip[0]),half=(Math.max(...xs)-Math.min(...xs))/2+75;k=(k**-10+(450*aspect/half)**-10)**-.1} // everyone in the shot always fits
    let gy=q.head?v.level-fy*k:v.ground;gy+=h*4*Math.sin(t*1.7);x+=h*5*Math.sin(t*1.2)/k
    for(const j of api.blows){const u=t-j.t;if(u>0&&u<.9){const a=j.p*Math.exp(-u/.13);gy+=a*22*Math.sin(u*52);x+=a*13*Math.sin(u*61)/k;roll+=a*1.1*Math.sin(u*44);k*=1+a*.035}}
    return {x,y:(540-gy)/k,z:1-1/k,k,roll,yaw,pitch}
  }
  // How the figures see that camera: p => [x, y, size, depth] on the flat picture, before the lens tilts it.
  function view(c,t=filmTime(c),aspect){const cam=cameraAt(c,t,aspect),{k,x}=cam,gy=540-cam.y*k;return {cam,k,u:Math.min(k,2.4),c,T:[x,-90,0],D:1400,ca:1,sa:0,horizon:gy,project:v=>[960+(v[0]-x)*k,gy+v[1]*k+(v[2]||0)*k*.10,1,v[2]||0]}}
  // Finds swords and feet that miss what they should touch. Used by video:check.
  function check(){
    const out=[],say=(h,what)=>out.push({what,t:filmTime(h.c)})
    for(const h of hits){if(h.kind==='miss')continue;const b=solve(h.c)
      if(h.kind==='kick'){const a=b[h.by.id].legs[h.leg].toe,q=b[h.on.id],p=lerp(q.waist,q.neck,.3),d=Math.hypot(a[0]-p[0],a[1]-p[1])/BODY;if(d>.22)say(h,h.by.id+"'s foot stops "+d.toFixed(2)+' bodies from '+h.on.id+'. Lower gap or start "from" earlier');continue}
      for(const f of h.kind==='cut'?[h.by]:[h.by,h.on]){const q=b[f.id],tip=q.hand.map((v,i)=>v+q.blade[i]*q.reach),u=clamp(sub(h.p,q.hand).reduce((n,v,i)=>n+v*(tip[i]-q.hand[i]),0)/(q.reach*q.reach)),near=q.hand.map((v,i)=>v+(tip[i]-v)*u),d=len(sub(h.p,near))/BODY;if(d>.05)say(h,f.id+"'s blade passes "+d.toFixed(2)+' bodies from the '+(h.kind==='cut'?'body':'other blade')+'. Change gap, or start "from" earlier')}
    }
    return out
  }
  const api={kind:'sword',length,slow,actors,hits,shots,passes,contacts:[],notes:[],blows:[],actor,clash,cut,kick,miss,shot,shotAt,build,solve,view,check,cameraAt,filmTime,actionTime,slowness,landings:[],falls:[],skids:[],ground:()=>0,onScreen:(cam,x,y,aspect)=>onPicture(cam,x,y,aspect)}
  return api
}
