import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {instances} from '../scenes/index.mjs'
import {surface} from '../materials/index.mjs'
import {random} from '../timeline/index.mjs'
import {jungle} from './plants.mjs'
const noise=`
  float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise2(vec2 p){
    vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
  }`
function sky(scene){
  const uniforms={time:{value:0},sun:{value:0}}
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir; uniform float time,sun;`+noise+`
    void main(){
      vec3 d=normalize(dir);float h=max(0.,d.y);vec2 uv=d.xz/(h+.18)*1.8;uv.x+=time*.062;
      float f=0.;float k=.58;
      for(int i=0;i<6;i++){f+=k*noise2(uv);uv=mat2(1.6,1.2,-1.2,1.6)*uv+.4;k*=.52;}
      float gap=length(d-normalize(vec3(.24,.29,-1.)));
      float cloud=smoothstep(.19,.94,f-.41*sun*exp(-gap*3.));
      vec3 horizon=mix(vec3(.42,.62,.68),vec3(1.35,.83,.43),sun);
      vec3 c=mix(horizon,vec3(.105,.29,.43),smoothstep(0.,.69,h));
      c=mix(c,mix(vec3(.78,.92,.96),vec3(.045,.096,.145),cloud),smoothstep(.01,.28,h)*.95);
      c+=sun*vec3(1.,.62,.23)*(1.5*exp(-gap*4.)+4.*exp(-gap*22.)+6.*(1.-smoothstep(.025,.032,gap)));
      gl_FragColor=vec4(c,1.);
    }`})
  const dome=new T.Mesh(new T.SphereGeometry(159,44,32),mat)
  dome.renderOrder=-10
  scene.add(dome)
  for(let i=0;i<3;i++){
    const g=new T.PlaneGeometry(220,50,240,1),pos=g.attributes.position
    for(let j=0;j<241;j++){
      const x=pos.getX(j)+7*i
      const h=10+i*8+4.9*Math.sin(.124*x)+3.6*Math.sin(.31*x)+.83*Math.sin(1.73*x)+.53*Math.cos(6*x)
      pos.setY(j,h)
    }
    const ridge=new T.ShaderMaterial({
      uniforms:{sun:uniforms.sun,layer:{value:i}},
      vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float sun,layer;varying vec3 p;`+noise+`
        void main(){
          vec2 q=vec2(p.x+.6*p.y,p.y);
          float f=.51*noise2(q*.13)+.23*noise2(q*.36)+.1*noise2(q*1.73)+.16*noise2(q*3.2);
          float density=clamp(.15+layer*.134+.6*(1.-smoothstep(0.,25.,p.y))+.15*f,0.,1.);
          vec3 rock=mix(vec3(.046,.112,.127),vec3(.28,.209,.122),sun)*(.48+.89*f);
          vec3 mist=mix(vec3(.20,.36,.402),vec3(.87,.548,.278),sun);
          gl_FragColor=vec4(mix(rock,mist,density),1.);
        }`
    })
    const mountain=new T.Mesh(g,ridge)
    mountain.scale.y=.31;mountain.position.z=-72-i*16
    scene.add(mountain)
  }
  return(t,sun)=>{uniforms.time.value=t;uniforms.sun.value=sun}
}
function road(scene,spec){
  const shader={
    uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0},power:{value:0},warm:{value:0}},
    vertexShader:`uniform mat4 textureMatrix; varying vec4 coord;varying vec3 world;
      void main(){coord=textureMatrix*vec4(position,1.);world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse;varying vec4 coord; varying vec3 world;uniform float time,power,warm;`+noise+`
    void main(){
      vec2 p=world.xz;
      float grain=noise2(p*105.)+.45*noise2(p*245.);
      float mask=noise2(p*vec2(1.85,.86))+.42*noise2(p*5.);
      float puddles=smoothstep(.38,1.02,mask);
      vec2 grid=p*3.;float phase=fract(time*1.75+hash(floor(grid)));
      float radius=length(fract(grid)-.5);
      float ring=(1.-smoothstep(.01,.036,abs(radius-.44*phase)))*(1.-phase)*power;
      vec2 uv=coord.xy/coord.w;
      uv.y+=.007*(grain-.7)+.014*ring+.021*(1.-puddles)*(noise2(p*43.)-.5);
      vec3 ref=texture2D(tDiffuse,uv).rgb;
      float x=abs(p.x-.0029*pow(max(0.,-p.y-36.),2.));
      float line=step(abs(x-3.14),.061)+step(x,.037)*step(mod(p.y,4.),1.82);
      vec3 tar=mix(vec3(.021,.031,.036),vec3(.54,.52,.37),line*.73)*(.55+.76*grain);
      tar=mix(tar,vec3(.12,.064,.023),smoothstep(3.31,3.66,x+.13*mask));
      float grazing=1.-abs(normalize(cameraPosition-world).y);
      float spec=.026+.31*pow(grazing,3.)+.055*puddles;
      vec3 col=mix(tar,ref,spec*(.56+.74*puddles))+.035*ring;
      col+=power*vec3(.012,.014,.014)*grain;
      // Wet laterite on the shop side with scattered grit and pooled reflections.
      float dirt=smoothstep(3.41,3.62,x+.066*mask);
      float mud=noise2(p*1.17)+.33*noise2(5.*p);
      float water=smoothstep(.62,.88,mud+.04*grain);
      float stone=step(.921,noise2(p*63.));
      vec3 grit=vec3(.128,.071,.042)*(.5+.83*grain+.34*stone+.13*mud);
      vec3 puddle=mix(vec3(.048,.036,.023),ref,.126+.33*pow(grazing,3.));
      vec3 shoulder=mix(grit,puddle,water)+.024*ring*(.3+water);
      col=mix(col,shoulder,dirt);
      float dist=distance(world,cameraPosition);
      float mist=1.-exp(-.000729*dist*dist);
      col=mix(col,vec3(.034,.081,.018)*(.44+.48*grain+.33*mud),smoothstep(10.,14.,x+1.7*mud));
      col=mix(col,vec3(.246,.356,.397),mist*.83);
      mist=smoothstep(56.,99.,dist);
      gl_FragColor=vec4(mix(col,mix(vec3(.135,.24,.27),vec3(.52,.34,.16),warm),mist),1.);
    }`
  }
  const mirror=new Reflector(new T.PlaneGeometry(46,127),{textureWidth:Math.round(spec.w*.58),
    textureHeight:Math.round(spec.h*.58),clipBias:.001,multisample:0,shader})
  mirror.position.z=-21;mirror.rotation.x=-Math.PI/2
  scene.add(mirror)
  return (t,power,sun)=>{
    const u=mirror.material.uniforms
    u.time.value=t;u.power.value=power;u.warm.value=sun
  }
}
function wires(scene){
  const pole=new T.Group(), concrete=surface(0x897566),black=surface(0x202326)
  const piece=(geo,mat,x,y,z)=>{
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);pole.add(obj)
  }
  piece(new T.CylinderGeometry(.082,.154,7.45,9),concrete,0,3.72,0)
  for(const y of [6.2,7.02]){
    piece(new T.BoxGeometry(1.6,.094,.08),black,0,y,0)
    for(const x of [-.68,.68]){
      piece(new T.CylinderGeometry(.063,.073,.24,8),black,x,y+.13,0)
      const arc=new T.CatmullRomCurve3([[x,y+.22,0],[x,y-.41,-9],[x,y+.22,-18]].map(a=>new T.Vector3(...a)))
      piece(new T.TubeGeometry(arc,16,.013,4,false),black,0,0,0)
    }
  }
  const m=[]
  for(let i=0;i<6;i++)m.push(new T.Matrix4().makeTranslation(4.43,0,24-18*i))
  instances(scene,pole,m)
}
// A wet or dry country road with hills, houses, palms and power lines. The road runs along z, 6.3 m wide, x from -3.1 to 3.1.
// Returned update: (t, rain 0 to 1, sun 0 grey to 1 golden). houses: rows to skip near the camera start at z 20.
export async function countryRoad({scene,spec,load},{clear,skip=0}={}){
  const {scene:home}=await load('/assets/models/buildings/tharavadu.glb')
  const rng=random(887),houses=[]
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      if(i<skip)continue
      const o=new T.Object3D()
      o.rotation.y=-s*Math.PI/2+(rng()-.5)*.19
      o.position.set(s*(8.05+rng()*1.8),-.04,20.5-i*11+.9*rng())
      o.scale.setScalar(.87+.2*rng())
      o.scale.y*=i%4===1?1.34:i%3===2?.91:1
      o.updateMatrix()
      houses.push(o.matrix)
    }
  }
  const batches=instances(scene,home,houses,{cast:true})
  for(const b of batches) {
    if(b.material.name==='Limewash'||b.material.name.startsWith('Tile')){
      for(let i=0;i<houses.length;i++)b.setColorAt(i,new T.Color([0xffe3ae,0x95cabc,0xd7bfb3,0xf8f3ce][i%4]))
    }
  }
  const grass=new T.Mesh(new T.PlaneGeometry(180,177),surface(0x7c5843,.43))
  grass.material.onBeforeCompile=s=>{
    s.fragmentShader=noise+"\n"+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 q=vViewPosition.xy;
      vec3 local=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
      q=local.xz;
      float grain=noise2(q*127.)*.58+noise2(q*45.)*.37;
      float mixsoil=noise2(q*2.)*.42+noise2(q*.35)*.48+.27*noise2(q*5.);
      float wet=smoothstep(.64,.74,mixsoil);
      diffuseColor.rgb*=.3+grain+mixsoil*.48;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.111,.133,.14)*(.81+.44*grain),wet*.82);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.073,.132,.035)*grain,smoothstep(9.,16.,abs(q.x)+4.*mixsoil));
    `)
  }
  grass.rotation.x=-Math.PI/2;grass.position.set(0,-.009,-22);grass.receiveShadow=true
  scene.add(grass)
  wires(scene)
  const air=sky(scene),street=road(scene,spec),plants=jungle(scene,{clear})
  return (t,rain,sun)=>{air(t,sun);street(t,rain,sun);plants(t)}
}
