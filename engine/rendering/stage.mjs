import * as T from 'three'
import {library} from '../scenes/index.mjs'
import {timeline} from '../timeline/index.mjs'
import {finish} from './finish.mjs'
export async function createStage(canvas,spec,config,create){
  const {w,h}=spec
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
  renderer.setSize(w,h,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.debug.onShaderError=(gl,p,v,f)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(v)+gl.getShaderInfoLog(f))}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,w/h,.01,240)
  const look={...config.look}
  const at=timeline(config.scenes)
  const update=await create({scene,camera,renderer,spec,config,load:library(),look})
  const composite=finish(renderer,spec,look)
  return {renderer,draw(t){
    const clock=at(t)
    const active=update(t,clock)
    camera.updateProjectionMatrix()
    composite(active?.isScene?active:scene,camera,clock)
    return clock.index
  }}
}
