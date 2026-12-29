// Finds the mistakes viewers notice in a 2D story. Returns {problems, notes}. Problems must be fixed.
export function checkStory(story,{seconds=story.length,aspect=16/9}={}){
  story.build()
  const problems=[],notes=[],T=t=>t.toFixed(2)+'s',FPS=60,n=Math.round(seconds*FPS),say=(list,what,t)=>list.push({what,t})
  if(Math.abs(story.length-seconds)>1e-6)problems.push({what:`story.mjs length is ${story.length}s but project.json scenes add up to ${seconds}s`,t:0})
  const frames=Array.from({length:n},(_,i)=>story.solve(story.actionTime(i/FPS))),times=frames.map((_,i)=>story.actionTime(i/FPS))
  for(const f of story.actors){
    const H=f.H,pts=b=>({hip:b.hip,head:b.head,leftHand:b.arms[1].hand,rightHand:b.arms[-1].hand,leftFoot:b.legs[1].ankle,rightFoot:b.legs[-1].ankle,leftKnee:b.legs[1].knee,rightKnee:b.legs[-1].knee})
    // Snaps: a joint that changes speed violently between frames.
    let jump=[0,0,'']
    for(let i=1;i<n-1;i++){const a=pts(frames[i-1][f.id]),b=pts(frames[i][f.id]),c=pts(frames[i+1][f.id]);for(const k in b){const d=Math.hypot(a[k][0]-2*b[k][0]+c[k][0],a[k][1]-2*b[k][1]+c[k][1])/H;if(d>jump[0])jump=[d,i/FPS,k]}}
    if(jump[0]>.14)say(problems,`${f.id}: ${jump[2]} jumps (${jump[0].toFixed(2)} body heights in one frame). Lengthen the fade or start the next move earlier`,jump[1])
    // Sliding feet: both near the ground, yet the lower one travels.
    let slid=0,worst=[0,0]
    for(let i=6;i<n;i++){const a=frames[i-6][f.id],b=frames[i][f.id],c=times[i];if(f.skids.some(([p,q])=>c>p-.1&&c<q+.2)||f.falls.some(([q])=>c>q-.8&&c<q+3))continue
      let least=9;for(const j of [1,-1]){const p=a.legs[j].toe,q=b.legs[j].toe,off=v=>(story.ground(v[0])-v[1])/H;if(off(p)<.045&&off(q)<.045)least=Math.min(least,Math.abs(q[0]-p[0])/H)}
      if(least<9&&least>.05){slid++;if(least>worst[0])worst=[least,i/FPS]}}
    if(slid>12)say(problems,`${f.id}: feet slide for ${(slid/FPS).toFixed(1)}s in total, worst ${worst[0].toFixed(2)} body heights. Walk there with goTo, or mark a real slide with slides(from, until)`,worst[1])
    else if(slid)say(notes,`${f.id}: small foot slide`,worst[1])
    // In the air for too long, or under the ground.
    let up=0,deep=0,at=0;for(let i=0;i<n;i++){const b=frames[i][f.id],low=Math.max(...b.feet.map(q=>q.p[1]-story.ground(q.p[0])),b.hip[1]-story.ground(b.hip[0]))/H;up=low<-.12?up+1:0;if(up>FPS*1.1){say(problems,`${f.id} floats in the air`,i/FPS);break}if(low>deep){deep=low;at=i/FPS}}
    if(deep>.06)say(problems,`${f.id} sinks ${deep.toFixed(2)} body heights into the ground`,at)
  }
  if(story.kind==='sword')problems.push(...story.check())
  else for(const e of story.hits)if(e.part!=='over'){const p=story.contact(e),q=story.aim(e),d=q&&e.kind!=='knee'?Math.hypot(p[0]-q[0],p[1]-q[1])/e.on.H:0;if(d>.05)say(problems,`${e.by.id}'s ${e.j>0?'left':'right'} ${e.kind} misses ${e.on.id}'s ${e.part} by ${d.toFixed(2)} body heights. Give strike a move:[who, from, until] to close the distance, or choose another moment of the clip`,story.filmTime(e.c))}
  for(const k of story.contacts){const a=k.f.arms?.[k.hand];for(const c of [k.c,k.until&&Math.min(k.until,story.actionTime(seconds-.05))].filter(Boolean)){const h=story.handAt(k.f,k.hand,c),p=k.to(c),d=Math.hypot(h[0]-p[0],h[1]-p[1])/k.f.H;if(d>.04){say(problems,`${k.f.id}'s hand is ${d.toFixed(2)} body heights away from the thing it should touch. Stand closer or lower the target`,story.filmTime(c));break}}}
  for(const m of story.notes)if(m.rate>1.1)say(problems,`${m.f} is dragged ${Math.round(Math.abs(m.dx))} px in ${m.time.toFixed(2)}s (${m.what}). Start nearer or allow more time`,story.filmTime(m.c))
  // People must stay in the picture unless the shot is a close one on somebody else.
  const cut={};for(let i=0;i<n;i+=3){const c=times[i],s=story.shotAt(c),cam=story.cameraAt(c,i/FPS,aspect),who=s.on==='all'?story.actors:Array.isArray(s.on)?story.actors.filter(f=>s.on.includes(f.id)||s.on.includes(f)):typeof s.on==='string'?story.actors.filter(f=>s.on.split('.')[0]===f.id):[]
    for(const f of who){const b=frames[i][f.id],q=story.onScreen(cam,b.head[0],b.head[1],aspect),w=540*aspect;if(q.x<960-w||q.x>960+w||q.y<0||q.y>1080){const key=f.id+s.from;cut[key]??={f,t:i/FPS,n:0,s};cut[key].n++}}}
  for(const q of Object.values(cut))if(q.n>3)say(problems,`${q.f.id}'s head leaves the picture in the shot starting at ${q.s.from}s. Lower zoom, or change ground or level`,q.t)
  // One long static shot is dull.
  const starts=story.shots.map(s=>story.filmTime(s.from)).filter(t=>t<seconds);starts.push(seconds);for(let i=1;i<starts.length;i++)if(starts[i]-Math.max(0,starts[i-1])>9)say(notes,'One camera shot lasts more than 9 seconds',starts[i-1])
  if(story.actors.length>1){const gait=f=>[f.pace??1,f.stride??1,f.lean??0,f.arms??1,f.crouch??0].join();const seen={};for(const f of story.actors)if(f.parts.some(p=>p.gait)){const g=gait(f);if(seen[g])say(problems,`${seen[g]} and ${f.id} walk exactly alike. Give each their own pace, stride, lean or arms`,0);seen[g]=f.id}}
  return {problems,notes,text:l=>l.map(p=>`  ${T(p.t)}  ${p.what}`).join('\n')}
}
