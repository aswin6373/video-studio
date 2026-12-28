import {writeFileSync as put,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {timeline,keys,random} from '../engine/timeline/index.mjs'
import {cameraPath,shots} from '../engine/cameras/index.mjs'
import {PerspectiveCamera,Vector3} from 'three'
const tone=join(mkdtempSync(join(tmpdir(),'studio-')),'tone.wav')
{const n=48000,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(n,24);b.writeUInt32LE(n*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)b.writeInt16LE(Math.round(9000*Math.sin(i*.05)),44+i*2);put(tone,b)}
test('frame at a cut belongs to incoming shot',()=>{
  const at=timeline([{duration:2,fadeOut:.5},{duration:3,fadeIn:.8}])
  assert.equal(at(1.75).fade,.5)
  assert.equal(at(2).index,1)
  assert.equal(at(2).fade,0)
  assert.equal(at(5).u,1)
  assert.deepEqual(keys([[0,[1,2]],[2,[3,4]]],1),[2,3])
  assert.equal(random(3)(),random(3)())
})
test('camera paths have no playback history',()=>{
  const c=new PerspectiveCamera()
  for(const preset of Object.values(shots)){
    const path=cameraPath(preset)
    path(c,.7,new Vector3(3,1,2))
    const a=c.position.clone()
    path(c,0)
    path(c,.7,new Vector3(3,1,2))
    assert.equal(c.position.distanceTo(a),0)
  }
})

import {particles} from '../engine/effects/index.mjs'
import {clip} from '../engine/animation/index.mjs'
import {AnimationClip,Group,NumberKeyframeTrack} from 'three'
import {audio,previewMix,reserve} from '../scripts/ffmpeg.mjs'
import {readFileSync,existsSync} from 'node:fs'
import {projects} from '../scripts/server.mjs'
test('embedded animation sampler can rewind a named clip',()=>{
  const scene=new Group()
  const c=new AnimationClip('Walk',1,[new NumberKeyframeTrack('.position[x]',[0,1],[0,10])])
  const sample=clip({scene,animations:[c]},'Walk')
  sample(.7)
  sample(1.25)
  assert.equal(scene.position.x,2.5)
  sample(.25)
  assert.equal(scene.position.x,2.5)
})
test('particle presets remain deterministic across cuts',()=>{
  const scene=new Group()
  for(const name of ['rain','snow','dust','float','fire','sparks','smoke','steam','ripple','splash','fireworks','clouds']){
    const {object,update}=particles(scene,name,{count:13,seed:803})
    const buffer=object.instanceMatrix||object.geometry.attributes.position
    update(2.5)
    const before=buffer.array.slice()
    update(.25)
    update(2.5)
    assert.ok(before.every(Number.isFinite))
    assert.deepEqual(before,buffer.array)
  }
})
test('project files resolve and export paths protect originals',()=>{
  for(const id of projects){
    const path='videos/'+id+'/'
    const p=JSON.parse(readFileSync(path+'project.json'))
    if(p.legacy)assert.ok(existsSync('.'+p.legacy),p.legacy)
    else {
      assert.ok(existsSync(path+'film.mjs'))
      assert.ok(timeline(p.scenes)(0).total>0)
      // Sound files are private to each computer. video:check names any that are missing.
      for(const track of p.audio||[])assert.match(track.file,/^videos\//)
    }
  }
  put(tone.replace('.wav','.mp4'),'x');assert.throws(()=>reserve(tone.replace('.wav','.mp4')),/overwrite/)
})
test('preview and MP4 use the same tracks with correct input indices',async()=>{
  const p={scenes:[{duration:.2}],audio:[{file:tone}]}
  assert.ok(audio(p.audio,0,.2).includes('0:v:0'))
  const mp3=await previewMix(p)
  assert.ok(mp3.length>2000)
})
