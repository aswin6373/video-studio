// Adds new recorded moves. Put Mixamo files (FBX, "Without skin") in library/moves/source/ and run: npm run moves:add
// Existing moves are kept. Units: 1 = body height, x forward, y up, z to the actor's right, 60 frames a second.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import * as T from 'three'
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js'
globalThis.window??=globalThis
const here=path.dirname(fileURLToPath(import.meta.url)),dir=path.join(here,'source'),FPS=60
const JOINTS=['Hips','Spine1','Neck','Head','HeadTop_End','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase','LeftToe_End','RightToe_End']
// Extra points: where the face looks, and the sideways axis of each foot.
const EXTRA=['Gaze','LeftFootAxis','RightFootAxis']
const file0=path.join(here,'moves.json'),out=fs.existsSync(file0)?JSON.parse(fs.readFileSync(file0)):{fps:FPS,joints:[...JOINTS,...EXTRA],clips:{}},added=[]
for(const file of fs.readdirSync(dir).filter(n=>/\.fbx$/i.test(n)&&!/\(\d+\)/.test(n)).sort()){
  const name=file.replace(/\.fbx$/i,'');if(out.clips[name]){console.log('Already there: '+name);continue}
  let height=0
  const b=fs.readFileSync(path.join(dir,file)),root=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),''),bones={}
  root.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig\d*:?/,'')]??=o})
  const missing=JOINTS.filter(j=>!bones[j]);if(missing.length)throw Error(`${file}: missing ${missing}`)
  if(!height){root.updateMatrixWorld(true);const p=n=>bones[n].getWorldPosition(new T.Vector3());height=p('HeadTop_End').y-Math.min(p('LeftToeBase').y,p('RightToeBase').y)}
  const mixer=new T.AnimationMixer(root),clip=root.animations[0],action=mixer.clipAction(clip);action.setLoop(T.LoopOnce);action.clampWhenFinished=true;action.play()
  const n=Math.round(clip.duration*FPS),frames=[],v=new T.Vector3()
  for(let i=0;i<=n;i++){mixer.setTime(Math.min(clip.duration-1e-5,i/FPS));root.updateMatrixWorld(true);frames.push([...JOINTS.flatMap(j=>{bones[j].getWorldPosition(v);return [v.z,v.y,-v.x].map(q=>+(q/height).toFixed(4))}),...[['Head',0,0,1],['LeftFoot',1,0,0],['RightFoot',1,0,0]].flatMap(([b,x,y,z])=>{v.set(x,y,z).transformDirection(bones[b].matrixWorld);return [v.z,v.y,-v.x].map(q=>+q.toFixed(4))})])}
  out.clips[name]=frames;added.push(name)
}
if(!added.length){console.log('No new moves');process.exit()}
out.clips=Object.fromEntries(Object.entries(out.clips).sort(([a],[b])=>a<b?-1:1));fs.writeFileSync(file0,JSON.stringify(out))
for(const n of added){const F=out.clips[n];console.log(`Added ${n}: ${((F.length-1)/FPS).toFixed(2)}s, travels ${(F.at(-1)[0]-F[0][0]).toFixed(2)} body heights. Add one line to library/moves/README.md`)}
