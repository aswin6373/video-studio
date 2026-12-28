import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'
export function library(){
  const cache=new Map(),loader=new GLTFLoader()
  return async url=>{
    if(!cache.has(url))cache.set(url,loader.loadAsync(url))
    const model=await cache.get(url)
    return {...model,scene:clone(model.scene)}
  }
}
export async function environment(scene,url){
  const map=await new RGBELoader().loadAsync(url)
  map.mapping=T.EquirectangularReflectionMapping
  scene.environment=map
  return map
}
export function instances(scene,model,transforms,{cast=false,receive=true}={}){
  model.updateMatrixWorld(true)
  const meshes=[]
  model.traverse(o=>{
    if(!o.isMesh)return
    const batch=new T.InstancedMesh(o.geometry,o.material,transforms.length)
    transforms.forEach((m,i)=>batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(m,o.matrixWorld)))
    batch.castShadow=cast
    batch.receiveShadow=receive
    scene.add(batch)
    meshes.push(batch)
  })
  return meshes
}
// Independent sets can also have separate backgrounds, fog and lights.
export async function sequence(ctx,builders){
  const sets=await Promise.all(builders.map(async build=>{
    const scene=new T.Scene()
    const update=await build({...ctx,scene})
    return {scene,update}
  }))
  return (t,clock)=>{
    const set=sets[clock.index]
    set.update(clock.local,clock)
    return set.scene
  }
}
