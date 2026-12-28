import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
export async function create({scene,camera,renderer,load}){
  const {scene:lamp}=await load('/assets/models/props/lantern.glb')
  scene.add(lamp)
  const studio=new RoomEnvironment(), bake=new T.PMREMGenerator(renderer)
  scene.environment=bake.fromScene(studio,.03).texture
  scene.environmentIntensity=.48
  bake.dispose();studio.dispose()
  lamp.traverse(o=>{
    if(!o.isMesh)return
    if(o.material.name==='Chimney') Object.assign(o.material,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide})
    else o.castShadow=true
  })
  scene.background=new T.Color(0x132630)
  scene.fog=new T.FogExp2(0x18333e,.64)
  const stone=new T.MeshStandardMaterial({color:0x142129,metalness:.35,roughness:.3})
  const base=new T.Mesh(new T.CylinderGeometry(.19,.212,.08,80),stone)
  base.position.y=-.04;base.receiveShadow=true;scene.add(base)
  const edge=new T.Mesh(new T.TorusGeometry(.192,.002,10,96),new T.MeshStandardMaterial({color:0xebae60,metalness:.9}))
  edge.position.y=-.01;edge.rotation.x=Math.PI/2;scene.add(edge)
  const key=new T.SpotLight(0xffce80,6,3,.58,.84)
  key.position.set(.46,.82,.48);key.castShadow=true;key.shadow.bias=-.0001;key.shadow.normalBias=.001
  key.shadow.camera.near=.05
  const rim=new T.DirectionalLight(0x72dbff,3)
  rim.position.set(-1,.6,-1)
  const wick=new T.PointLight(0xff801c,.06,.5)
  wick.position.y=.148
  scene.add(key,rim,wick)
  const flame=lamp.getObjectByName('Burner')
  return t=>{
    const u=t/5, angle=.9-.98*u
    lamp.rotation.y=-.42+.68*u
    wick.intensity=.065+.009*Math.sin(t*13)+.004*Math.cos(t*29)
    if(flame)flame.scale.y=1+Math.sin(t*12)*.014
    camera.position.set(Math.sin(angle)*(.8-.16*u),.34-.11*u,Math.cos(angle)*(.8-.16*u))
    camera.lookAt(0,.216,0)
  }
}
