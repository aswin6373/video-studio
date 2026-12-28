import * as T from 'three'
export const looks={
  daylight:[0xcde7ff,0x737455,1.55,0xfff3d7,2.4],
  golden:[0xffd8af,0x8a5c44,1.4,0xffb354,3.8],
  sunset:[0xd799b1,0x593649,1.1,0xff723c,3],
  night:[0x6477a8,0x262233,.72,0x829ae6,.52],
  moonlight:[0x7792bc,0x404366,.78,0xb2d7ff,1.25],
  indoor:[0xffdeb9,0x704833,.95,0xffaf63,1.5],
  studio:[0xe4eeff,0x84878c,1.7,0xffedd4,2.8],
  storm:[0xb8daea,0x616953,1.7,0xcce4f2,1.2]
}
export function lighting(scene,look='daylight',{shadow=0,radius=16,fog=0,sky=0xa6c7d4}={}){
  const [top,bottom,ambient,sun,power]=looks[look]
  const fill=new T.HemisphereLight(top,bottom,ambient), key=new T.DirectionalLight(sun,power)
  key.position.set(-12,20,-6)
  if(shadow){
    key.castShadow=true
    key.shadow.mapSize.set(shadow,shadow)
    Object.assign(key.shadow.camera,{left:-radius,right:radius,bottom:-radius,top:radius,near:.1,far:100})
    key.shadow.normalBias=.018
    key.shadow.bias=-.0002
  }
  scene.add(fill,key,key.target)
  scene.background=new T.Color(sky)
  if(fog) scene.fog=new T.FogExp2(sky,fog)
  return {fill,key}
}
