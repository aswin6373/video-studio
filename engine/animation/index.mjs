import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {keys} from '../timeline/index.mjs'
export function animate(object,tracks) {
  return t=>{
    for(const [property,frames] of Object.entries(tracks)){
      const value=keys(frames,t)
      if(Array.isArray(value)) object[property].set(...value)
      else object[property]=value
    }
  }
}
export function clip(model,name,{loop=true,rate=1}={}) {
  const data=model.animations.find(c=>c.name===name)
  if(!data) throw Error('No '+name+' clip. Available: '+model.animations.map(c=>c.name).join(', '))
  const mixer=new AnimationMixer(model.scene)
  const action=mixer.clipAction(data)
  action.clampWhenFinished=true
  action.play()
  if(!loop) action.setLoop(LoopOnce,1)
  return t=>{
    action.reset().play()
    mixer.setTime(loop?(t*rate)%data.duration:Math.min(t*rate,data.duration))
  }
}
export const spin=(obj,t,rate=1)=>{obj.rotation.y=t*rate}
export function travel(obj,a,b,u,wheels=[],radius=.4) {
  const start=new Vector3(...a),end=new Vector3(...b)
  obj.position.lerpVectors(start,end,u)
  for(const wheel of wheels) wheel.rotation.x=start.distanceTo(end)*u/radius
}
