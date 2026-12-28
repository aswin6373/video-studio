// A 2D canvas shown through a real lens, so painted worlds can tilt and lean. Works for wide, square and tall frames.
import * as T from 'three'
import {sheet} from './paint.mjs'
import {lens,FOV,REACH} from './lens.mjs'
export function createStage2d({scene,camera,renderer,spec}){
  renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false
  const W=Math.round(spec.w*1.25),H=Math.round(spec.h*1.25),canvas=sheet(W,H),g=canvas.getContext('2d',{alpha:false}),texture=new T.CanvasTexture(canvas),aspect=spec.w/spec.h
  Object.assign(texture,{colorSpace:T.SRGBColorSpace,generateMipmaps:false,minFilter:T.LinearFilter})
  const board=new T.Mesh(new T.PlaneGeometry(1080*aspect,1080),new T.MeshBasicMaterial({map:texture,toneMapped:false,depthTest:false,depthWrite:false}));board.frustumCulled=false;scene.add(board)
  const fit=H/1080,left=960-540*aspect,right=960+540*aspect
  let now
  const stage={g,aspect,left,right,
    // cam: {x, y, z, k, roll, yaw, pitch} from story.cameraAt
    frame(cam,draw){
      now=cam;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'
      g.fillStyle='#000';g.fillRect(0,0,W,H);g.setTransform(fit,0,0,fit,W/2-960*fit,0)
      const view=lens(cam,aspect);board.rotation.set(...view.euler);board.scale.setScalar(view.size)
      camera.fov=FOV;camera.aspect=aspect;camera.near=10;camera.far=6000;camera.position.set(0,0,REACH);camera.up.set(0,1,0);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
      draw(g);texture.needsUpdate=true
    },
    // Draw in world units at depth z. 1 is where people stand, larger is further away.
    layer(z,draw,cam=now){
      const d=z-cam.z;if(d<.06)return
      const k=z/d,ox=960-cam.x/d,oy=540-cam.y/d
      g.save();g.translate(ox,oy);g.scale(k,k);draw([(left-ox)/k-6,(right-ox)/k+6],(1100-oy)/k,k);g.restore()
    }}
  return stage
}
