import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {recordVoices,checkLines} from '../engine/sound/voice.mjs'
const cast={Mia:{voice:'en-UK-ruby',pitch:-6}},reply=()=>({ok:true,status:200,json:async()=>({encodedAudio:Buffer.from('RIFFtest').toString('base64')})})
test('a person keeps one voice and pitch, and old lines are never paid for again',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'voice-')),sent=[];writeFileSync(join(dir,'01-a.wav'),'old')
  await recordVoices(dir,cast,[['01-a','Mia','Sad','One'],['02-b','Mia','Angry','Two',{rate:-8}]],{key:'secret',send:async(u,o)=>{sent.push(JSON.parse(o.body));return reply()}})
  assert.equal(sent.length,1);assert.equal(sent[0].voiceId,'en-UK-ruby');assert.equal(sent[0].pitch,-6);assert.equal(sent[0].rate,-8);assert.deepEqual(readdirSync(dir),['01-a.wav','02-b.wav'])
  assert.throws(()=>checkLines(cast,[['01-a','Mia','Sad','One',{pitch:20}]]),/one voice/);assert.throws(()=>checkLines(cast,[['01-a','Dan','Sad','One']]),/no voice/)
})
test('a failed line never prints the key',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'voice-')),said=[],log=console.log;console.log=(...a)=>said.push(a.join(' '))
  try{await assert.rejects(recordVoices(dir,cast,[['01-a','Mia','Sad','One']],{key:'secret',send:async()=>({ok:false,status:401,json:async()=>({error_message:'bad secret'})})}),/Not recorded/)}finally{console.log=log}
  assert(!said.join().includes('secret'));assert.equal(readdirSync(dir).length,0)
})
