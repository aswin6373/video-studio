// Reads the sword moves and the direction of the sword hand from Mixamo files, so steel follows the real wrist.
// Put "Great Sword Pack.zip" and the single files (FBX, "Without skin") in library/moves/source/ and run: npm run moves:swords
// Makes library/moves/swords.json. More folders with FBX files can be named: npm run moves:swords -- some/folder
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import * as T from 'three'
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js'
globalThis.window??=globalThis
const here=fileURLToPath(new URL('.',import.meta.url)),SRC=here+'source/',ZIP=SRC+'Great Sword Pack.zip'
const joints='Hips Spine1 Neck Head HeadTop_End LeftArm LeftForeArm LeftHand RightArm RightForeArm RightHand LeftUpLeg LeftLeg LeftFoot LeftToeBase RightUpLeg RightLeg RightFoot RightToeBase LeftToe_End RightToe_End'.split(' ')
const SINGLE=['Thrust Slash','Hard Landing','Kneeling Down','Crouch Idle 03 Looking Over','Unarmed Idle Looking Ver. 1','Stumble Backwards']
if(!existsSync(ZIP))throw Error('Put "Great Sword Pack.zip" from Mixamo in library/moves/source/ first. See library/moves/README.md')
const known=existsSync(here+'moves.json')?JSON.parse(readFileSync(here+'moves.json')).clips:{},sources={}
for(const f of execFileSync('unzip',['-Z1',ZIP],{encoding:'utf8'}).split('\n'))if(/\.fbx$/.test(f)&&/sword|death/.test(f))sources['@'+f.slice(0,-4)]=()=>execFileSync('unzip',['-p',ZIP,f],{maxBuffer:9e6})
// Moves that moves.json already has only need their sword hand.
for(const dir of [SRC,...process.argv.slice(2)])for(const f of readdirSync(dir)){const n=f.replace(/\.fbx$/i,'');if(n!==f&&(SINGLE.includes(n)||known[n]))sources[n]??=()=>readFileSync(join(dir,f))}
const clips={},blade={},round=x=>+x.toFixed(4)
for(const [name,get] of Object.entries(sources)){
  const b=get(),root=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length-(b.length%16===1&&b.at(-1)===10?1:0)),''),bones={}
  root.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig\d*:?/,'')]??=o});root.updateMatrixWorld(true)
  const missing=joints.filter(j=>!bones[j]);if(missing.length){console.log(`Skipped ${name}: missing ${missing}`);continue}
  const pos=n=>bones[n].getWorldPosition(new T.Vector3()),H=pos('HeadTop_End').y-Math.min(pos('LeftToeBase').y,pos('RightToeBase').y)
  const mixer=new T.AnimationMixer(root),clip=root.animations[0],act=mixer.clipAction(clip);act.setLoop(T.LoopOnce);act.clampWhenFinished=true;act.play()
  const n=Math.round(clip.duration*60);if(n<2)continue
  const map=([x,y,z])=>[z,y,-x],dir=(q,x,y,z)=>new T.Vector3(x,y,z).transformDirection(bones[q].matrixWorld).toArray(),F=[],W=[]
  for(let i=0;i<=n;i++){mixer.setTime(Math.min(i/60,clip.duration-1e-5));root.updateMatrixWorld(true)
    F.push([...joints.map(j=>pos(j).divideScalar(H).toArray()),dir('Head',0,0,1),dir('LeftFoot',1,0,0),dir('RightFoot',1,0,0)].flatMap(map).map(round));W.push(map(dir('RightHand',1,0,0)).map(round))}
  if(!known[name])clips[name]=F;blade[name]=W
}
writeFileSync(here+'swords.json',JSON.stringify({clips,blade}))
console.log(`Saved ${Object.keys(clips).length} sword moves, and the sword hand of ${Object.keys(blade).length} moves`)
