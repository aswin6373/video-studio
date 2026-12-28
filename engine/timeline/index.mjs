export const clamp = u=>Math.max(0,Math.min(1,u))
export const smooth = u=>{u=clamp(u);return u*u*(3-2*u)}
export const ease = {linear:clamp,smooth,in:u=>clamp(u)**2,out:u=>1-(1-clamp(u))**2,
  sine:u=>(1-Math.cos(Math.PI*clamp(u)))/2}
export function timeline(scenes) {
  let total=0
  const shots=scenes.map((shot,index)=>{
    if(!(Number.isFinite(shot.duration)&&shot.duration>0)) throw Error('Invalid duration for '+shot.name)
    const start=total
    total+=shot.duration
    return {...shot,index,start,end:total}
  })
  if (!shots.length) throw Error('Add at least one shot')
  return function at(time) {
    const t=Math.max(0,Math.min(time,total))
    const shot=shots.find(s=>t<s.end)||shots.at(-1)
    const local=t-shot.start,u=local/shot.duration
    const fade=Math.min(shot.fadeIn?smooth(local/shot.fadeIn):1,shot.fadeOut?smooth((shot.end-t)/shot.fadeOut):1)
    return {shot,index:shot.index,local,u,t,fade,total}
  }
}
export function keys(frames,t,easing='smooth') {
  const i=frames.findIndex(([x])=>x>t)
  if(i<=0) return frames[i===0?0:frames.length-1][1]
  const [start,a]=frames[i-1], [end,b]=frames[i]
  const f=ease[easing]((t-start)/(end-start))
  return Array.isArray(a)?a.map((x,j)=>x+(b[j]-x)*f):a+(b-a)*f
}
export function random(seed=1){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
