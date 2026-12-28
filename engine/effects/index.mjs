import * as T from 'three'
import {random} from '../timeline/index.mjs'

export function flash(time,strikes) {
  return strikes.reduce((v,t)=>v+Math.exp(-Math.abs(time-t)*22)+.42*Math.exp(-Math.abs(time-t-.18)*37),0)
}
export function wind(material,strength=.12,height=1){
  const time={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float gust = windTime * 1.65 + position.x * 1.2 + position.z * .5;
      #ifdef USE_INSTANCING
        gust+=instanceMatrix[3].x*1.74;
      #endif
      transformed.x+=${strength.toFixed(4)} * max(0.,position.y/${height.toFixed(4)})*(sin(gust)+.5*sin(2.4*gust));`)
  }
  material.customProgramCacheKey=()=>strength+','+height
  return t=>{time.value=t}
}
const styles={
  snow:[0xf3fbff,.045,6,.8],dust:[0xffd48c,.018,7,.48],float:[0xffe897,.032,5,.8],
  smoke:[0xced5de,.54,2.5,.12],steam:[0xfff5e2,.15,1.7,.19],fire:[0xff8e23,.27,.86,.6],
  sparks:[0xffad44,.034,.9,.97],fireworks:[0xff825b,.094,2,.98],splash:[0xc1e5ec,.046,.53,.65],
  rain:[0xb8dbe8,.065,.8,.48],clouds:[0xb9c8cd,10,42,.11],ripple:[0xc5e5f3,.27,.65,.34]
}
// One dynamic point buffer or one batch of surface rings per emitter. No simulation state.
export function particles(parent,type,{count=100,quality=1,seed=5,area=[1,1,1],color,size,life,opacity,spread=1}={}){
  const style=styles[type]
  if(!style)throw Error('Unknown effect '+type)
  const rand=random(seed), n=Math.ceil(count*quality)
  const data=Array.from({length:n},()=>[rand(),rand(),rand(),rand(),rand()])
  size??=style[1];life??=style[2];color??=style[0];opacity??=style[3]
  const ring=type==='ripple', hot=['fire','fireworks','sparks','float'].includes(type)
  const geo=ring?new T.RingGeometry(.93,1,18).rotateX(-Math.PI/2):new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(n*3),3), scale=new T.BufferAttribute(new Float32Array(n),1)
  if(!ring){geo.setAttribute('position',pos);geo.setAttribute('scale',scale)}
  const mat=ring?new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}):new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:hot?T.AdditiveBlending:T.NormalBlending,
    uniforms:{tint:{value:new T.Color(color)},alpha:{value:opacity},radius:{value:size}},
    vertexShader:`attribute float scale;uniform float radius;varying float strength;
      void main(){vec4 p=modelViewMatrix*vec4(position,1);gl_Position=projectionMatrix*p;
        strength=scale;gl_PointSize=clamp(radius*scale*520.*projectionMatrix[1][1]/max(.01,-p.z),1.,220.);}`,
    fragmentShader:`uniform vec3 tint;uniform float alpha;varying float strength;
      void main(){vec2 p=gl_PointCoord*2.-1.;${type==='rain'?'p.x=(p.x+p.y*.17)*12.;':''}
      float f=max(0.,1.-dot(p,p));gl_FragColor=vec4(tint,alpha*strength*f*f);}`
  })
  const object=ring?new T.InstancedMesh(geo,mat,n):new T.Points(geo,mat)
  object.frustumCulled=false
  parent.add(object)
  const m=new T.Matrix4()
  function update(t,intensity=1){
    object.visible=intensity>.001
    if(!object.visible)return
    if(ring)mat.opacity=opacity*intensity
    else mat.uniforms.alpha.value=opacity*intensity
    data.forEach(([a,b,c,d,e],i)=>{
      const u=(t/life+(type==='fireworks'?0:d))%1,theta=e*Math.PI*2
      let x=(a-.5)*area[0],y=b*area[1],z=(c-.5)*area[2],s=.65+.6*e
      if(ring){object.setMatrixAt(i,m.makeScale(size*u,1,size*u).setPosition(x,0,z));return}
      switch(type){
        case 'rain':case 'snow':
          y=(1-u)*area[1]; x+=type==='rain'?-u*area[1]*.17:Math.sin(u*6+b*7)*.3;break
        case 'steam':case 'smoke':case 'fire':
          y=u*area[1];x+=u*spread*(.24*Math.sin(7*u+a*3+t)+.3*Math.sin(3*u+c*2+t*.7))
          s*=Math.sin(Math.PI*u)**.55;break
        case 'fireworks':{
          const r=spread*(1-Math.exp(-3*u)), v=b*2-1, h=r*Math.sqrt(1-v*v)
          x=h*Math.cos(theta);z=h*Math.sin(theta);y=v*r-.48*spread*u*u;s*=1-u;break
        }
        case 'splash':case 'sparks':
          x+=Math.cos(theta)*u*spread;z+=Math.sin(theta)*u*spread
          y=4*u*(1-u)*area[1]*b;s*=1-u*.75;break
        case 'clouds':x=(u-.5)*area[0];s*=Math.sin(Math.PI*u);break
        default:x+=.32*Math.sin(theta+t);y=u*area[1];s*=Math.sin(Math.PI*u)
      }
      pos.setXYZ(i,x,y,z);scale.setX(i,s)
    })
    if(ring)object.instanceMatrix.needsUpdate=true
    else pos.needsUpdate=scale.needsUpdate=true
  }
  return {object,update}
}
