// A bus on a rainy country road. Camera paths live in project.json, one per scene. Rules: docs/3d.md
import {lighting} from '../../engine/lighting/index.mjs'
import {cameraPath} from '../../engine/cameras/index.mjs'
import {countryRoad} from '../../engine/3d/road.mjs'
import {bus} from '../../engine/3d/vehicle.mjs'
const SPEED=9,PASS=6.5 // metres a second, and the moment the bus is at z = 0
export async function create(ctx){
  const {scene,camera,look,config,spec}=ctx,paths=config.scenes.map(s=>cameraPath(s.camera))
  const {key,fill}=lighting(scene,'storm',{shadow:spec.quality===1?2048:1024,radius:21,fog:.022,sky:0x729aaa})
  const road=await countryRoad(ctx),ride=await bus(ctx)
  // Everything is worked out from t, the exact time in seconds, so any frame can be drawn on its own.
  return (t,{index,u})=>{
    const z=SPEED*(t-PASS)
    ride.object.position.set(1.6,.013+.012*Math.cos(7*t),z);ride.object.rotation.z=.009*Math.sin(5*t);ride.update(t)
    road(t,1,0)
    paths[index](camera,u)
    key.position.set(9,18,-14);key.intensity=1.5;fill.intensity=1.8
    Object.assign(look,{rain:.13,exposure:.98,blur:index===1?.004:0,focus:camera.position.distanceTo(ride.object.position)})
    camera.updateMatrixWorld();camera.updateProjectionMatrix()
  }
}
