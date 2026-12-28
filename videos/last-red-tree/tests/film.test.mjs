import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cast,walkAt,footAt,hipAt,LEG,cameraAt,flight,ground,bloomTime,project,tree,RELEASE} from '../motion.mjs'
const fps=30
test('film is exactly 30 seconds of landscape HD',()=>{
  const p=JSON.parse(readFileSync('videos/last-red-tree/project.json'))
  assert.equal(p.preset,'landscape')
  assert.equal(p.scenes.reduce((n,s)=>n+s.duration,0),30)
})
test('planted feet never slide and legs always reach the ground',()=>{
  for(const p of cast)for(const k of [0,1]){
    // Peak of the eased swing, with 15% for lift and slope.
    const swing=1.9*(p.speed+p.amble*2*Math.PI/p.period+p.amble*.6)/(1-p.stance)/fps*1.15
    let last
    for(let f=0;f<16*fps;f++){
      const foot=footAt(p,f/fps,k)
      if(foot.planted){
        assert.ok(Math.abs(foot.y-ground(foot.x))<1e-6)
        if(last?.planted&&last.step===foot.step)assert.ok(Math.abs(foot.x-last.x)<1e-6)
      }
      if(last)assert.ok(Math.hypot(foot.x-last.x,foot.y-last.y)<swing,p.id+' foot jump at '+f/fps)
      last=foot
    }
  }
})
test('camera and leaf move without jumps',()=>{
  const speed=(f,t,s)=>{const a=f(t-s),b=f(t+s);return ['x','y','z'].map(k=>(b[k]-a[k])/(2*s))}
  for(let t=.2;t<29.8;t+=1/fps){
    const a=speed(cameraAt,t,1/60),b=speed(cameraAt,t+1/fps,1/60)
    assert.ok(Math.abs(b[0]-a[0])<26&&Math.abs(b[1]-a[1])<12&&Math.abs(b[2]-a[2])<.03,'camera jolt at '+t)
    if(t>RELEASE+.1)assert.ok(Math.hypot(...speed(flight,t,1/60))<620,'leaf jump at '+t)
  }
})
test('family arrives before the leaf is placed and the wave finishes before the end',()=>{
  for(const p of cast)assert.ok(walkAt(p,15).x===p.end)
  const cam=cameraAt(27.5)
  for(const p of cast){const q=project(cam,p.end,ground(p.end)-p.H,1);assert.ok(q.x>200&&q.x<1720&&q.y>100)}
  for(const x of [-950,0,tree.x,950])assert.ok(bloomTime(x)<26.2)
})
test('each traveller has their own gait and both legs reach the slope',()=>{
  const cadence=cast.map(p=>p.speed/(p.stride*p.H))
  assert.ok(cadence[1]/cadence[0]>1.05&&cadence[2]/cadence[1]>1.25)
  for(const p of cast){
    let last
    for(let f=0;f<17*fps;f++){
      const t=f/fps,h=hipAt(p,t)
      for(const k of [0,1]){
        const [x,y]=footAt(p,t,k).ankle
        assert.ok(Math.hypot(x-h.x,y-h.y)<=(LEG[0]+LEG[1])*p.H+1e-6,p.id+' overreaches at '+t)
      }
      if(last)assert.ok(h.x-last.x>=-.003*p.H&&Math.abs(h.y-last.y)<p.H*.035,p.id+' hip jolt at '+t)
      last=h
    }
  }
})
