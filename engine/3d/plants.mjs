import * as T from 'three'
import {random} from '../timeline/index.mjs'
import {wind} from '../effects/index.mjs'
const {sin,cos,PI}=Math
const tau=PI*2
const rng=random(707)
function leaves(){
  const positions=[],colors=[]
  function tri(a,b,c,tint){
    positions.push(...a,...b,...c)
    for(let j=0;j<3;j++) colors.push(tint.r,tint.g,tint.b)
  }
  function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint)}
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    return g
  }
  return {tri,quad,geometry}
}
function palm(){
  const {quad,geometry}=leaves()
  function at(u,i){
    const r=.16-.06*u+.16*Math.exp(-u*21)+.017*(i%2)
    return a=>[1.13*u*u+r*sin(a),9*u,r*cos(a)-.52*u*u]
  }
  for(let i=0;i<55;i++){
    const f=at(i/55,i),g=at((i+1)/55,i+1)
    const c=new T.Color(i%2?0x634933:0x816248).multiplyScalar(.65+.52*rng())
    for(let j=0;j<9;j++){
      const a=j*tau/9,b=(j+1)*tau/9
      quad(f(a),f(b),g(b),g(a),c)
    }
  }
  for(let j=0;j<16;j++){
    const a=j*2.4, lift=1.3-j*.123, length=2.85+rng()*1.42
    const color=new T.Color([0x77a73d,0x386f35,0x629323,0x35743d,0x2d622b][j%5]).multiplyScalar(1.47-j*.046)
    function point(u,v=0,h=0){
      const x=length*(.93-.47*lift*lift)*u+.35*Math.abs(v)
      const y=9+length*(lift*u+.56*u-.96*u*u)-h
      return [1.13+cos(a)*x-sin(a)*v,y,-.52+sin(a)*x+cos(a)*v]
    }
    for(let i=0;i<12;i++){
      const u=i/12,v=u+1/12
      quad(point(u,-.044),point(u,.044),point(v,.032),point(v,-.032),color)
    }
    for(let k=0;k<28;k++)for(const s of [-1,1]){
      const u=.073+k*.0325, v=s*(.62+rng()*.33)*sin(PI*u)**.63,h=Math.abs(v)*(.49+.66*rng())
      const c=color.clone().multiplyScalar(.61+.58*rng())
      const q=point(u+.09,v*.6,h*.3),r=point(u+.057,v*.6,h*.28)
      quad(point(u),point(u+.043),q,r,c)
      quad(q,point(u+.14,v,h),point(u+.134,v,h),r,c)
    }
  }
  return geometry()
}
function bush(banana=false){
  const {quad,geometry}=leaves()
  const count=banana?11:178
  for(let i=0;i<count;i++){
    const a=i*2.4, l=banana?1.7+rng():.42+.63*rng()
    const h=banana?1.14:.3+1.25*rng()
    const c=new T.Color([0x45752e,0x8eae35,0x39723b,0x559334][i%4]).multiplyScalar(.58+.69*rng())
    const point=(u,v)=>{
      const dist=banana?u*l*.76:l*(.8+u*.46)
      const w=v*(banana?.46:.12)*sin(u*PI)**.56*(.83+.24*rng())
      const y=banana?h+l*(u*(1.45-i*.064)-1.02*u*u)-.18*Math.abs(w):h*l+.19*sin(4*u)
      return [dist*cos(a)-w*sin(a),y,dist*sin(a)+w*cos(a)]
    }
    const n=banana?10:2
    for(let k=0;k<n;k++){
      const u=k/n,v=(k+1)/n
      quad(point(u,-1),point(u,1),point(v,1),point(v,-1),c)
    }
    if(banana)quad([-.06,0,0],[.06,0,0],[.03,h,0],[-.03,h,0],c)
  }
  return geometry()
}
// clear(x, z) => true keeps a place free of plants, for a shop, a parked car or the camera.
export function jungle(scene,{clear=()=>false}={}){
  const winders=[]
  function grove(geo,points,height,cast){
    points=points.filter(([x,z])=>!clear(x,z))
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide})
    winders.push(wind(m,height>3?.21:.086,height))
    const group=new T.InstancedMesh(geo,m,points.length)
    const o=new T.Object3D()
    points.forEach(([x,z,s],i)=>{
      o.position.set(x,-.055,z)
      o.scale.set(s,s*(.88+rng()*.29),s)
      o.rotation.y=rng()*tau
      o.updateMatrix()
      group.setMatrixAt(i,o.matrix)
      group.setColorAt(i,new T.Color(0xe5fbbc).multiplyScalar(.67+rng()*.54))
    })
    group.castShadow=cast;group.receiveShadow=true
    scene.add(group)
  }
  const palms=[],hedges=[],bananas=[]
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=26-i*11
      palms.push([side*(6.4+3*rng()),z,.75+.34*rng()])
      bananas.push([side*(3.86+1.3*rng()),z+1,.63+.43*rng()])
    }
    for(let i=0;i<64;i++)palms.push([side*(13.4+25*rng()),28-113*rng(),.56+.87*rng()])
    for(let i=0;i<190;i++){
      const z=28-100*rng()
      if(Math.abs(((1005-z)%11)-5.5)>1.35)hedges.push([side*(3.3+rng()*.97),z,.21+rng()*.66])
      hedges.push([side*(12+rng()*24),z,1.6+rng()*3.9])
    }
  }
  for(let i=0;i<52;i++){
    palms.push([rng()*34-17,-68-rng()*9, .5+.82*rng()])
    hedges.push([rng()*22-11,-59-rng()*8, 2.8+3*rng()])
  }
  grove(palm(),palms,9,true)
  grove(bush(),hedges,2,false)
  grove(bush(true),bananas,2.2,true)
  const {tri,geometry}=leaves()
  for(let i=0;i<42;i++){
    const x=rng()-.5,z=rng()-.5
    tri([x-.02,0,z],[x+.02,0,z],[x+.18*rng(),.08+rng()*.24,z+.07],new T.Color(i%2?0x7aa035:0x3b7d37))
  }
  grove(geometry(),Array.from({length:950},(_,i)=>[(i%2?-1:1)*(3.17+1.13*rng()),24-89*rng(),.71+rng()*.69]),1,false)
  return t=>winders.forEach(f=>f(t))
}
