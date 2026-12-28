import {Vector3,CatmullRomCurve3} from 'three'
import {ease,keys} from '../timeline/index.mjs'
// Positions and targets share the shot clock. Curves are sampled by arc length.
export function cameraPath({eye,aim,fov=46,easing='sine',orbit}){
  function path(points){
    if(typeof points[0]==='number') return ()=>new Vector3(...points)
    const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
    return u=>curve.getPointAt(u)
  }
  const target=path(aim), position=eye&&path(eye)
  return (camera,progress,follow)=>{
    const u=ease[easing](progress)
    const at=target(u)
    if(orbit) {
      const [a,b,r,h]=orbit,theta=a+(b-a)*u
      camera.position.set(r*Math.sin(theta),h,r*Math.cos(theta)).add(at)
    } else camera.position.copy(position(u))
    if(follow){camera.position.add(follow);at.add(follow)}
    camera.fov=Array.isArray(fov)?keys(fov,u,'linear'):fov
    camera.lookAt(at)
    return camera.position.distanceTo(at)
  }
}
export const shots={
  dolly:{eye:[[0,1.6,7],[0,1.6,3]],aim:[0,1,0]},
  tracking:{eye:[3,1.1,4],aim:[0,1,0],easing:'linear'},
  orbit:{aim:[0,1,0],orbit:[-1,1,4,1]},
  crane:{eye:[[0,1,5],[1,3,5],[1,7,4]],aim:[0,1,0]},
  aerial:{eye:[[6,18,14],[1,11,7]],aim:[0,0,0]},
  closeup:{eye:[[.25,.3,.9],[0,.23,.72]],aim:[0,.2,0],fov:40}
}
