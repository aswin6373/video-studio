import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// One HDR colour target and a depth texture. Small, fixed-cost lens pass.
export function finish(renderer,{w,h,quality},look) {
  const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h),samples:quality===1?4:2})
  const uniforms={}
  for(const [k,v] of Object.entries({frame:target.texture,depthMap:target.depthTexture,ratio:h/w,clip:new T.Vector2(),fade:1,time:0,
    focus:0,blur:0,bloom:0,exposure:1,vignette:.23,warmth:0,saturation:1,grain:.008,rain:0,shafts:0,sun:new T.Vector2(.65,.8)}))
    uniforms[k]={value:v}
  const pass=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D frame,depthMap;
    uniform vec2 clip,sun;
    uniform float ratio,fade,time,focus,blur,bloom,exposure,vignette,warmth,saturation,grain,rain,shafts;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float streak(vec2 p,float scale,float speed) {
      p.x-=p.y*.175;
      p*=vec2(240.,13.)*scale;
      p.y+=time*speed+hash(vec2(floor(p.x)))*32.;
      float r=hash(floor(p));
      vec2 f=fract(p)-.5;
      return step(.65,r)*(1.-smoothstep(.0,.23,abs(f.x)))*(1.-abs(f.y)*2.)*r;
    }
    void main(){
      vec2 offset=v-.5;
      vec2 p=offset/vec2(ratio,1.);
      float z=texture2D(depthMap,v).r;
      float d=clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
      float radius=clamp(abs(1.-focus/d)*blur,0.,.017);
      vec3 base=texture2D(frame,v).rgb;
      vec3 sum=base,light=max(base-1.,0.);
      const int N=${quality===1?20:12};
      vec2 dir=vec2(.0,1.);
      for(int i=1;i<=N;i++){
        dir=mat2(-.737,.675,-.675,-.737)*dir;
        vec2 q=dir*sqrt(float(i)/float(N))*vec2(ratio,1.);
        if(radius>.0002)sum+=texture2D(frame,v+q*radius).rgb;
        if(bloom>0.)light+=max(texture2D(frame,v+q*.012).rgb-1.,0.);
      }
      vec3 c=radius>.0002?sum/float(N+1):base;
      c+=light*bloom/float(N+1);
      if(shafts>0.) {
        vec2 a=(v-sun)/vec2(ratio,1.);
        float phi=atan(a.y,a.x);
        float ray=.5+.23*sin(phi*19.+time*.24)+.12*sin(phi*52.-time*.13)+.08*sin(phi*97.);
        c+=vec3(1.,.7,.32)*shafts*(ray*exp(-length(a)*2.5)+2.*exp(-length(a)*16.));
      }
      c*=exposure*vec3(1.+warmth,1.,1.-warmth);
      c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,saturation);
      c*=1.-vignette*dot(offset,offset)*2.;
      if(rain>0.)c+=vec3(.55,.78,.94)*rain*(streak(p,1.,14.)+.6*streak(p,1.83,18.)+.65*streak(p,.55,11.));
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb=fade*(gl_FragColor.rgb+grain*(hash(gl_FragCoord.xy+floor(time*60.))-.5));
    }`
  }))
  return (scene,camera,clock)=>{
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    uniforms.clip.value.set(camera.near,camera.far)
    for(const [name,value] of Object.entries({...look,time:clock.t,fade:clock.fade})){
      if(name==='sun') uniforms.sun.value.set(...value)
      else if(uniforms[name])uniforms[name].value=value
    }
    pass.render(renderer)
  }
}
