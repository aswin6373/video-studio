// The painted world hangs as a sheet in front of a real lens. Turning the sheet gives true perspective;
// size is the smallest enlargement that still fills every corner of the frame.
export const FOV=38,REACH=540/Math.tan(FOV/2*Math.PI/180)
export function lens(cam,aspect=16/9){
  const [a,b,g]=[cam.pitch,cam.yaw,-cam.roll].map(v=>v*Math.PI/180),[ca,sa,cb,sb,cg,sg]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(g),Math.sin(g)]
  const U=[cb*cg,ca*sg+sa*sb*cg,sa*sg-ca*sb*cg],V=[-cb*sg,ca*cg-sa*sb*sg,sa*cg+ca*sb*sg],W=[sb,-sa*cb,ca*cb],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2] // same order as THREE.Euler 'XYZ'
  let size=1;for(const sx of [-1,1])for(const sy of [-1,1]){const d=[sx*540*aspect,sy*540,-REACH],n=dot([0,0,REACH],W)/-dot(d,W),p=[d[0]*n,d[1]*n,REACH+d[2]*n];size=Math.max(size,Math.abs(dot(p,U))/(540*aspect),Math.abs(dot(p,V))/540)}
  return {size,euler:[a,b,g],map:(x,y)=>{const u=(x-960)*size,v=(540-y)*size,p=U.map((q,i)=>q*u+V[i]*v),d=REACH/(REACH-p[2]);return {x:960+p[0]*d,y:540-p[1]*d}}}
}
// Where a world point lands on the finished picture, in 1920 × 1080 units centred on 960, 540.
export const onScreen=(cam,x,y,aspect)=>lens(cam,aspect).map(960+(x-cam.x)*cam.k,540+(y-cam.y)*cam.k)
