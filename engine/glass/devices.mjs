// Phones and windows made of dark steel, with a living drawn screen. A screen is a function (c, t) that draws in its own points.
// createDevices(ctx, {phone:{size:[300,565], phone:true, draw}, inbox:{size:[448,384], draw}})
import * as T from 'three'
import {D,pi,colors} from './studio.mjs'
function rounded(w,h,r){
  const g=new T.Shape(),x=w/2,y=h/2
  g.moveTo(x-r,-y);g.absarc(x-r,-y+r,r,-pi/2,0);g.lineTo(x,y-r)
  g.absarc(x-r,y-r,r,0,pi/2);g.lineTo(-x+r,y)
  g.absarc(-x+r,y-r,r,pi/2,pi);g.lineTo(-x,-y+r)
  g.absarc(-x+r,-y+r,r,pi,pi*1.5);g.closePath()
  return g
}
function steel(){
  return new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(colors.accent)}},
    vertexShader:`
      varying vec3 P,N;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        N=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 P,N;uniform vec3 tint;
      float stripe(float z,float w){return exp(-z*z/(w*w));}
      void main(){
        vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
        float x=.63*r.x+.46*r.y+.24*r.z+.0003*P.y;
        float a=.021+.32*stripe(x-.65,.18)+.82*stripe(x-.5,.029)+.73*stripe(x+.45,.095)+.16*stripe(x-.23,.035);
        vec3 s=vec3(.83,.89,.84)*a;
        s+=tint*stripe(r.y+.59,.046)*.6;
        gl_FragColor=vec4(s,1.);
      }`
  })
}
export function createDevices(ctx,screens){
  const {scene}=ctx,rig=new T.Group(),objects={},mat=steel()
  scene.add(rig)
  function build(id){
    const o=screens[id];if(!o)throw Error('No device called '+id+'. You have '+Object.keys(screens).join(', '))
    const [w,h]=o.size,{corner:r=o.phone?35:16,edge:b=o.phone?8:4,thick:d=o.phone?22:7,draw}=o,group=new T.Group();rig.add(group)
    const s=ctx.spec.w<1200?3:o.sharp||(o.phone?5:4)
    const canvas=document.createElement('canvas');canvas.width=w*s;canvas.height=h*s
    const c=canvas.getContext('2d',{alpha:false}),map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const screenMat=new T.MeshBasicMaterial({map})
    const front=new T.ShapeGeometry(rounded(w,h,r),24)
    const uv=front.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/w+.5,uv.getY(j)/h+.5)
    const view=new T.Mesh(front,screenMat);group.add(view)
    const shell=new T.ExtrudeGeometry(rounded(w+b*1.56,h+b*1.56,r+b*.78),{
      curveSegments:18,bevelEnabled:true,bevelSegments:5,bevelThickness:b*.28,bevelSize:b*.23,depth:d-b*.55
    })
    const body=new T.Mesh(shell,mat);body.position.z=-d+.2*b;group.add(body)
    const rim=new T.Mesh(new T.ShapeGeometry(rounded(w+1.43*b,h+1.43*b,r+.715*b),20),new T.MeshBasicMaterial({color:0x0c0f0d}))
    rim.position.z=-.08;group.add(rim)
    if(o.phone){
      const button=new T.ExtrudeGeometry(rounded(2,42,.8),{bevelThickness:.5,bevelSize:.25,depth:4})
      for(const [x,y] of [[-w/2-9,h*.16],[-w/2-9,h*.07],[w/2+9,h*.10]]){
        const key=new T.Mesh(button,mat);key.position.set(x,y,-12);group.add(key)
      }
    }
    let last=-1
    const update=t=>{
      if(last===t)return
      last=t
      c.setTransform(s,0,0,s,0,0);c.save();draw(c,t);c.restore()
      map.needsUpdate=true
    }
    objects[id]={group,update}
    return objects[id]
  }
  const tmp=new T.Vector3()
  // Puts a device in the picture. x, y: where its point `at` lands (at [.5,.5] is its middle, [.5,.8] low on the screen).
  // Turning happens round that point, so a push into one message never drifts. Angles in radians, + turn shows its left side.
  function pose(id,t,x,y,s,{turn:ry=0,tilt:rx=0,roll:rz=0,at:[ax,ay]=[.5,.5],depth:z=0}={}){
    const obj=objects[id]||build(id),[w,h]=screens[id].size
    obj.update(t)
    const o=obj.group,k=1-z/D
    o.visible=true;o.rotation.set(rx,ry,rz,'YXZ');o.scale.setScalar(s*k)
    tmp.set(w*(ax-.5),h*(.5-ay),0).multiplyScalar(s*k).applyQuaternion(o.quaternion)
    o.position.set((x-960)*k,(540-y)*k,z).sub(tmp)
    return o
  }
  return {pose,clear(){for(const a of Object.values(objects))a.group.visible=false}}
}
