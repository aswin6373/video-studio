// A bus with glowing headlights and wheel spray. Forward is +z. Returns {object, update(t, wet)}.
import * as T from 'three'
import {paintedTexture} from '../materials/index.mjs'
import {particles} from '../effects/index.mjs'
const soft=()=>paintedTexture(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
export function halo(parent,[x,y,z],r,color,opacity=.6){
  const s=new T.Sprite(new T.SpriteMaterial({map:soft(),color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity}))
  s.position.set(x,y,z);s.scale.set(r,r,1);parent.add(s);return s
}
export async function bus({scene,load,spec},{color}={}){
  const object=(await load('/assets/models/vehicles/stage-carriage.glb')).scene,spray=[]
  object.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true
    if(o.material.name==='Windscreen'){o.material.color.set(0x3f7183);o.material.emissive.set(0x0b222c)}
    if(color&&o.material.name==='Vermilion'){o.material=o.material.clone();o.material.color.set(color)}})
  const shade=paintedTexture(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000');g.addColorStop(.49,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
  const under=new T.Mesh(new T.PlaneGeometry(4.64,11.47),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.9,depthWrite:false}));under.rotation.x=-Math.PI/2;under.position.y=.009;object.add(under)
  for(const s of [-1,1]){
    halo(object,[s*.95,.89,4.51],1.42,0xffc980,.9)
    const lamp=new T.SpotLight(0xffd490,16,10,.29,.67);lamp.position.set(s*.92,.9,4.51);lamp.target.position.set(s*.91,0,10);object.add(lamp,lamp.target)
    for(const z of [2.66,-2.7]){const d=particles(object,'splash',{quality:spec.quality,count:300,area:[.17,.59,.48],size:.078,spread:.92,life:.35,seed:83+Math.round(z*100)});d.object.position.set(1.36*s,.03,z-.15);spray.push(d)}
  }
  scene.add(object);return {object,update(t,wet=1){for(const d of spray)d.update(t,.8*wet)}}
}
