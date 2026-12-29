import * as T from 'three'
// Soft motion blur for fast turns. fast: [[from, until], ...] in seconds. Everywhere else the picture stays sharp and quick to draw.
export function shutter(ctx,draw,fast=[]){
  const {spec,scene,camera,renderer}=ctx
  const target=()=>new T.WebGLRenderTarget(spec.w,spec.h,{type:T.HalfFloatType,samples:2})
  const atlas=Array.from({length:5},target)
  const result=new T.Scene(),mat=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:Object.fromEntries(atlas.map((rt,i)=>['f'+i,{value:rt.texture}])),
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform sampler2D f0,f1,f2,f3,f4;void main(){gl_FragColor=(texture2D(f0,v)+texture2D(f4,v))*.09+(texture2D(f1,v)+texture2D(f3,v))*.24+texture2D(f2,v)*.34;}'
  })
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  plane.frustumCulled=false;result.add(plane)
  return (t,k)=>{
    if(spec.quality<1||!fast.some(([a,b])=>t>=a&&t<b)||Math.min(k.local,k.shot.duration-k.local)<.012){draw(t,k);return scene}
    const prev=renderer.getRenderTarget()
    camera.updateProjectionMatrix()
    for(let i=0;i<atlas.length;i++){
      const dt=(i-2)*.00185
      draw(t+dt,{...k,local:k.local+dt})
      renderer.setRenderTarget(atlas[i]);renderer.render(scene,camera)
    }
    renderer.setRenderTarget(prev)
    return result
  }
}
