// One story: who is in it, what they do, when they touch, and how the camera sees it. No drawing here,
// so checks and sound can read the same file. See templates/*/story.mjs for working examples.
// Times are action seconds. Without slow motion they equal film seconds.
import {clamp,smooth,mix,ramp,curve,flat} from './math.mjs'
import {performer,play,shift,dip,facing,rehearse,bareAt,record,posed,hold,moves,UPPER,FORE,THIGH,SHIN} from './actors.mjs'
import {lens,onScreen} from './lens.mjs'
// When each recorded attack lands: [limb, seconds into the clip, natural target].
export const BLOWS={
  'Hook Punch':[['Rhand',1.12,'jaw']],'Jab Cross':[['Lhand',.40,'head'],['Rhand',.65,'head']],Uppercut:[['Lhand',.47,'jaw']],
  'Uppercut Jab':[['Lhand',.78,'chest'],['Rhand',1.40,'jaw']],'Punch To Elbow Combo':[['Lhand',.58,'chest'],['Rhand',1.85,'chest']],
  'Roundhouse Kick':[['Rfoot',1.08,'head']],'Martelo 2':[['Lfoot',.47,'head']],'Flying Kick':[['Lfoot',.43,'head']],'Meia Lua De Compasso':[['Rfoot',1.20,'chest']],
  'Leg Sweep':[['Rfoot',1.02,'ankle']],'Knee Jab':[['Rknee',2.68,'belly']],Kicking:[['Lfoot',2.27,'belly']]
}
// Reactions: [seconds into the clip where the body starts to give, seconds until it meets the ground].
export const REACTIONS={'Head Hit':[.02],'Stomach Hit':[.02],'Receiving An Uppercut':[.02],'Knocked Out':[1.08,1.1],Stunned:[.05,.95],'Stumble Backwards':[.42,1.0]}
const HEAD=.078,SPEED={Walking:.99,'Fast Run':3.19,Sprint:3.4} // body heights a second
const LIMIT={slip:.055}
export function createStory({length,ground=flat(0),height=170,slow=[],open=0}){
  if(!(length>0))throw Error('Give the story a length in seconds')
  const actors=[],hits=[],shots=[],goals=[],contacts=[],notes=[];let built=false
  // ---- slow motion: [moment, speed, seconds before, seconds after] -------------------------
  const rate=c=>{let v=1;for(const [at,q,a=.1,b=.13] of slow)v=Math.min(v,mix(1,q,c<at?ramp(c,at-a-.14,at-a+.06):1-ramp(c,at+b,at+b+.3)));return v}
  const DT=1/1000,table=[0];let END=0;while(table.at(-1)<length+open+1.5){table.push(table.at(-1)+DT/rate((table.length-.5)*DT))}END=(table.length-1)*DT
  const filmTime=c=>{const q=clamp(c/END)*END/DT,i=Math.min(table.length-2,Math.floor(q));return mix(table[i],table[i+1],q-i)-open}
  const actionTime=t=>{t+=open;let a=0,b=table.length-1;while(b-a>1){const m=a+b>>1;table[m]<=t?a=m:b=m}return (a+(t-table[a])/(table[b]-table[a]))*DT}
  const slowness=c=>{let v=0;for(const [at,q,a=.1,b=.13] of slow)v=Math.max(v,(1-q)*ramp(c,at-a-.2,at)*(1-ramp(c,at+b,at+b+.4)));return v}
  const find=f=>{const a=typeof f==='string'?actors.find(a=>a.id===f):f;if(!a)throw Error('No actor called '+f);return a}

  // ---- people --------------------------------------------------------------------------------
  // face: 1 looks right, -1 looks left. pace, stride, lean, arms and crouch make each walk personal.
  function actor(o){
    const n=actors.length,f=performer({guard:'calm',phase:(.37*n)%1,look:'white',...o,H:height*(o.size||1),dir:o.face||1,ground,x:o.x||0,n})
    if(!f.id)throw Error('Give each actor an id');actors.push(f)
    f.do=(at,move,opts)=>{play(f,at,move,opts);return f}
    f.stand=(at,opts)=>f.do(at,'Standing',{fade:.45,...opts})
    f.guardUp=(at,opts)=>f.do(at,'Fighting Idle',{loop:true,stance:'guard',speed:f.guard==='boxer'?1.25:.6,fade:.45,...opts})
    // Walk or run to a place and arrive there. Returns the arrival time.
    f.goTo=(at,x,{run=false,then='stand',speed=1,after,...opts}={})=>{
      const from=f.goal??f.x,way=Math.sign(x-from)||1,move=run?'Fast Run':'Walking',v=SPEED[move]*f.H*speed*(f.pace??1)*(f.stride??1),end=at+Math.abs(x-from)/v+.25
      f.do(at,move,{speed,fade:.4,face:way,...opts});f[then](end-.3,{fade:run?.4:.5});goals.push({f,a:at+.3,b:end-.15,c:end+.25,x});f.goal=x;return after?after(end):end}
    f.turn=(at,way,opts)=>f.do(at,'Standing',{face:way,fade:.6,...opts})
    f.nudge=(a,b,dx)=>{shift(f,a,b,dx);return f}
    f.slides=(a,b)=>{f.skids.push([a,b]);return f}           // feet may drag between a and b
    f.lands=(c,force=1)=>{f.falls.push([c,force]);return f} // body meets the ground: dust and thud
    // Hand follows a point exactly: to = c => [x, y]. hand: 1 left, -1 right.
    f.reach=(hand,to,{from,at,until,release=.4})=>{f.pins.push({part:'arm',j:hand,c:at,to,off:[0,0,0],span:[from??at-.7,at,until??at+.4,(until??at+.4)+release],reach:true});contacts.push({c:at,f,hand,to});return f}
    return f
  }
  // A blow. limb: Lhand Rhand Lfoot Rfoot Lknee Rknee. part: head jaw chest belly thigh ankle, or over (a miss).
  // power 0.3 to 1.3 for a clean hit, block 1 or -1 for the hand that parries. move: [who, from, until] closes the distance.
  function strike(c,by,limb,on,part,{power=0,block=0,move=null,short=0}={}){
    by=find(by);on=find(on);const side=limb[0]==='L'?1:-1,kind=limb.slice(1)
    if(!['hand','foot','knee'].includes(kind))throw Error('limb must look like Rhand or Lfoot, not '+limb)
    if(!['head','jaw','chest','belly','thigh','ankle','over'].includes(part))throw Error('Unknown target '+part)
    hits.push({c,by,on,j:side,kind,kick:kind!=='hand',part,power,block,miss:!power&&!block,move:move&&[find(move[0]),...move.slice(1)],short})
    if(part==='over'&&!short)dip(on,c,.065)
  }
  // One recorded attack, timed so the limb is fully stretched exactly at c. The attacker steps in by themself.
  // limb is only needed for a move with several blows. lead: seconds of wind-up shown before the blow.
  function attack(c,by,move,on,part,{limb,lead,power=.6,block=0,fade=.2,...o}={}){
    by=find(by);on=find(on);const list=BLOWS[move];if(!list)throw Error(`"${move}" is not an attack. Use ${Object.keys(BLOWS).join(', ')}`)
    const [l,when,where]=limb?list.find(q=>q[0]===limb)||[]:list[0];if(!l)throw Error(`${move} has no ${limb}`)
    lead=Math.min(lead??.7,when);by.do(c-lead,move,{from:when-lead,fade:Math.min(fade,lead*.6)})
    strike(c,by,l,on,part||where,{power:block||part==='over'?0:power,block,move:[by,c-lead-.1,c-.03],short:l.endsWith('foot')&&(part||where)==='head'?-.07:0,...o})
  }
  // The body answers a blow at c. Falling moves also mark where dust and the thud belong.
  function react(c,who,move,{fade=.12,force=1,...o}={}){
    const f=find(who),r=REACTIONS[move];if(!r)throw Error(`"${move}" is not a reaction. Use ${Object.keys(REACTIONS).join(', ')}`)
    f.do(c-.03,move,{from:r[0],fade,...o});if(r[1])f.lands(c+r[1],force);return f
  }
  const holds=[];const holdHands=(a,b,c,{handA=-1,handB=-1,from=c-.45,until=length+9,shake=.006,close=true}={})=>holds.push({a:find(a),b:find(b),c,handA,handB,from,until,shake,close})

  // ---- contact -------------------------------------------------------------------------------
  const mixed=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))
  const effector=(e,b)=>{const q=b[e.by.id];return e.kind==='knee'?q.legs[e.j].knee:e.kick?q.legs[e.j].toe:q.arms[e.j].hand}
  const contactAim=(e,b)=>{
    const o=b[e.on.id],H=e.on.H,to=-e.way,r=(e.kick?.02:.03)*e.by.H,g=e.block?.10*H:0
    if(e.part==='over')return null
    if(e.part==='head'||e.part==='jaw')return [o.head[0]+to*(HEAD*H+r+g),o.head[1]+(e.part==='jaw'?.045:.01)*H,o.head[2]]
    if(e.part==='thigh'||e.part==='ankle'){const L=[o.legs[1],o.legs[-1]].sort((a,b)=>(b.ankle[0]-a.ankle[0])*to)[0],p=e.part==='ankle'?mixed(L.knee,L.ankle,.85):mixed(L.hip,L.knee,.75);return [p[0]+to*(.026*H+r),p[1],p[2]]}
    const p=mixed(o.waist,o.neck,e.part==='chest'?.6:.12);return [p[0]+to*(.042*H+r),e.kind==='knee'?effector(e,b)[1]:p[1],p[2]]
  }
  const raw=c=>Object.fromEntries(actors.map(f=>[f.id,posed(f,c)]))
  const limbName=e=>(e.j>0?'Left':'Right')+(e.kind==='knee'?'Leg':e.kick?'ToeBase':'Hand')
  function build(){
    if(built)return api;built=true;if(!actors.length)throw Error('Add at least one actor');for(const f of actors)if(!f.parts.some(p=>p.at<=0))f.parts.unshift({at:0,clip:'Shaking Hands 2',from:0,speed:0,fade:.3,loop:false,stance:'rest',stride:1,dir:f.dir}) // waits quietly until the first cue
    hits.sort((a,b)=>a.c-b.c)
    for(const f of actors)rehearse(f,END)
    const steps=[...goals.map(g=>({at:g.a,g})),...hits.filter(e=>e.move).map(e=>({at:e.move[1],e})),...holds.filter(h=>h.close).map(h=>({at:h.from,h}))].sort((a,b)=>(a.g?.c??a.e?.c??a.h.c)-(b.g?.c??b.e?.c??b.h.c))
    for(const e of hits)e.way=facing(e.by,e.c)
    const note=(f,c,dx,time,what)=>notes.push({f:f.id,c,dx,time,what,rate:Math.abs(dx)/f.H/Math.max(.05,time)})
    for(const {g,e,h} of steps){
      if(g){const dx=g.x-bareAt(g.f,g.c,'Hips')[0];shift(g.f,g.a,g.b,dx);note(g.f,g.c,dx,g.b-g.a,'walk to '+g.x)}
      else if(h){const a=bareAt(h.a,h.c,'Hips')[0],b=bareAt(h.b,h.c,'Hips')[0],way=Math.sign(b-a)||1,want=(.29-.12*Math.abs(h.a.H-h.b.H)/(h.a.H+h.b.H))*(h.a.H+h.b.H)*way,dx=b-a-want;shift(h.a,h.from-.6,h.c-.1,dx);note(h.a,h.c,dx,h.c-h.from+.5,'close to hold hands')}
      else{
        const H=e.on.H;let target
        if(e.part==='thigh'||e.part==='ankle')target=Math.min(...['Left','Right'].map(s=>bareAt(e.on,e.c,s+(e.part==='ankle'?'Foot':'Leg'))[0]*e.way))*e.way-e.way*.05*H
        else if(e.part==='chest'||e.part==='belly'){const a=bareAt(e.on,e.c,'Spine1')[0],b=bareAt(e.on,e.c,'Neck')[0];target=mix(a,b,e.part==='chest'?.6:.12)-e.way*.072*H}
        else target=mix(bareAt(e.on,e.c,'Head')[0],bareAt(e.on,e.c,'HeadTop_End')[0],.5)-e.way*(e.part==='over'?.02:.108+(e.block?.10:0))*H
        const tip=(e.kind==='hand'?.028:0)*e.by.H*e.way,gap=target-e.short*H*e.way-(bareAt(e.by,e.c,limbName(e))[0]+tip),[f,a,b]=e.move,dx=f===e.by?gap:-gap
        shift(f,a,b,dx);note(f,e.c,dx,b-a,limbName(e)+' to '+e.part)
      }
    }
    for(const f of actors)record(f)
    for(const e of hits)if((e.part!=='over'||e.kind==='hand'&&!e.short)&&e.kind!=='knee'){
      e.by.pins.push(e.pin={part:e.kick?'leg':'arm',j:e.j,c:e.c,off:[0,0,0],hit:true})
      if(e.block)e.on.pins.push(e.guard={part:'arm',j:e.block,c:e.c,off:[0,0,0]})
    }
    for(let n=0;n<10;n++)for(const e of hits)if(e.pin){
      const q=raw(e.c),p=effector(e,q),H=e.by.H,w=contactAim(e,q)||[p[0],Math.min(p[1],q[e.on.id].head[1]-.135*e.on.H)];e.pin.off=[e.pin.off[0]+(w[0]-p[0])/H*.8,e.pin.off[1]-(w[1]-p[1])/H*.8,e.pin.off[2]]
      const m=Math.hypot(...e.pin.off),top=.22;if(m>top)e.pin.off=e.pin.off.map(v=>v*top/m)
      if(e.guard){const K=e.on.H,h=q[e.on.id].arms[e.block].hand,a=q[e.by.id].arms[e.j],g=e.kick?q[e.by.id].legs[e.j].ankle:a.hand;e.guard.off=[e.guard.off[0]+(g[0]+.02*K*e.way-h[0])/K*.8,e.guard.off[1]-(g[1]+.03*K-h[1])/K*.8,0]}
    }
    // Two hands meet at one point between the bodies and stay together, with a small natural shake.
    for(const h of holds){
      const at=c=>{const q=mid(c);return [q[0],q[1]+h.shake*h.a.H*Math.sin((c-h.c)*9)*Math.exp(-Math.max(0,c-h.c)*.9)*ramp(c,h.c,h.c+.2)]},low=Math.min(h.a.H,h.b.H)
      const mid=c=>{const a=posedHip(h.a,c),b=posedHip(h.b,c);return [mix(a[0],b[0],h.a.H/(h.a.H+h.b.H)),mix(a[1],b[1],.5)-.10*low]}
      const span=[h.from,h.c,h.until,h.until+.4];h.a.pins.push({part:'arm',j:h.handA,c:h.c,to:at,span,off:[0,0,0]});h.b.pins.push({part:'arm',j:h.handB,c:h.c,to:at,span,off:[0,0,0]});contacts.push({c:h.c,f:h.a,hand:h.handA,to:at,until:Math.min(h.until,END)},{c:h.c,f:h.b,hand:h.handB,to:at,until:Math.min(h.until,END)})
    }
    api.landings=actors.flatMap(f=>f.landings.map(l=>({...l,f}))).sort((a,b)=>a.c-b.c)
    api.falls=actors.flatMap(f=>f.falls.map(([c,force])=>({c,f,force})));api.skids=actors.flatMap(f=>f.skids.map(([a,b])=>({a,b,f})))
    if(!shots.length)shot(0,'all');shots.sort((a,b)=>a.from-b.from)
    return api
  }
  const hipMemo=new Map(),posedHip=(f,c)=>{const k=f.id+c.toFixed(4);if(!hipMemo.has(k)){if(hipMemo.size>5000)hipMemo.clear();const i=clamp(c*120/(f.count-1))*(f.count-1),n=Math.min(f.count-2,Math.floor(i)),u=i-n,x=mix(f.track[0][0][n],f.track[0][0][n+1],u)*f.H,y=mix(f.track[0][1][n],f.track[0][1][n+1],u)*f.H;hipMemo.set(k,[x,ground(x)-y])}return hipMemo.get(k)}
  const memo=new Map()
  function solve(c){const k=Math.round(c*1e5);if(memo.has(k))return memo.get(k);const b=raw(c);if(memo.size>4000)memo.clear();memo.set(k,b);return b}

  // ---- camera --------------------------------------------------------------------------------
  // on: 'all', ['Mia','Ben'], 'Mia', 'Mia.head', 'Mia.hand', or a function of time giving x.
  // Channels are a number or [[time, value], ...]: zoom, ground (screen height of the turf, 0 top to 1080 bottom),
  // level (screen height of a followed head or hand), offset (world px), roll, yaw, pitch (degrees, + looks up), shake.
  const BASE={zoom:1.6,ground:900,level:470,offset:0,roll:0,yaw:0,pitch:0,shake:1}
  function shot(from,on,ch={}){
    const extra=Object.keys(ch).filter(k=>!(k in BASE));if(extra.length)throw Error('Unknown camera channel '+extra+'. Use '+Object.keys(BASE).join(', '))
    shots.push({from,on,...Object.fromEntries(Object.entries({...BASE,...ch}).map(([n,v])=>[n,typeof v==='number'?()=>v:v.length>1?curve(v):()=>v[0][1]]))})
  }
  const shotAt=c=>shots.findLast(s=>c>=s.from)||shots[0]
  const easeMemo=new Map()
  // Followed points are averaged over most of a second, the way an operator anticipates and trails.
  const eased=(key,get,c,lead=.10,step=.075)=>{const id=key+c.toFixed(5);if(easeMemo.has(id))return easeMemo.get(id);let n=0,s=0;for(let i=-6;i<=6;i++){const w=Math.cos(i/7*Math.PI/2)**2;n+=w;s+=w*get(solve(Math.max(0,c+lead+i*step)))}const v=s/n;if(easeMemo.size>9000)easeMemo.clear();easeMemo.set(id,v);return v}
  const root=(f,c)=>eased(f.id+'x',b=>b[f.id].hip[0],c)
  let jolts
  function cameraAt(c,t=filmTime(c),aspect=16/9){
    jolts??=[...hits.filter(e=>e.power>=.5).map(e=>({t:filmTime(e.c),p:e.power})),...api.falls.filter(f=>f.force>=.9).map(f=>({t:filmTime(f.c),p:.5*f.force}))]
    const s=shotAt(c),turn={roll:s.roll(c),yaw:s.yaw(c),pitch:s.pitch(c)},size=lens(turn,aspect).size,down=v=>540+(v-540)/size
    const group=s.on==='all'?actors:Array.isArray(s.on)?s.on.map(find):null
    let k=s.zoom(c),x,y
    if(group){ // the lens widens by itself whenever they spread out, and for tall frames
      const xs=group.map(f=>root(f,c)),lo=Math.min(...xs),hi=Math.max(...xs),room=1080*aspect*.69/(hi-lo+1.12*Math.max(...group.map(f=>f.H)));k=(k**-8+room**-8)**(-1/8);x=(lo+hi)/2
    }
    k/=size**.8
    const turf=X=>ground(X)-(down(s.ground(c))-540)/k
    if(group)y=turf(x)
    else if(typeof s.on==='function'){x=s.on(c);y=turf(x)}
    else{const [id,part]=s.on.split('.'),f=find(id)
      if(!part){x=root(f,c);y=turf(x)}
      else{const j=part==='hand'?-1:part==='leftHand'?1:0,at=b=>part==='head'?b[f.id].head:b[f.id].arms[j].hand;if(part!=='head'&&!j)throw Error('Follow .head, .hand or .leftHand, not '+s.on)
        x=eased(s.on+'0',b=>at(b)[0],c,.02,.05);y=eased(s.on+'1',b=>at(b)[1],c,.02,.05)-(down(s.level(c))-540)/k}}
    const h=s.shake(c);let sx=h*(2.6*Math.sin(t*1.1)+1.6*Math.sin(t*2.7+1)),sy=h*(2.2*Math.sin(t*.9+2)+1.3*Math.sin(t*2.3)),r=h*.25*Math.sin(t*1.35+.6)
    for(const j of jolts){const u=t-j.t;if(u>0&&u<1.2){const a=j.p*Math.exp(-u/.2)*Math.sin(u*19);sy+=a*13;sx-=a*6;r+=a*.55}}
    return {x:x+s.offset(c)+sx/k,y:y+sy/k,z:1-1/k,k,...turn,roll:turn.roll+r}
  }
  const api={length,ground,height,actors,hits,shots,contacts,notes,moves,limits:LIMIT,LEG:[THIGH,SHIN],ARM:[UPPER,FORE+.03],actor,attack,react,strike,holdHands,shot,build,solve,shotAt,cameraAt,filmTime,actionTime,slowness,onScreen,
    contact:e=>effector(e,solve(e.c)),aim:e=>contactAim(e,solve(e.c)),handAt:(f,hand,c)=>solve(c)[find(f).id].arms[hand].hand}
  return api
}
