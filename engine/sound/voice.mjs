// Spoken lines with Murf Gen3. The key stays in the Mac Keychain (murf-api-key) or MURF_API_KEY and is never printed.
// Lines that already exist are kept, so free credit is never used twice. Rules and voices: docs/sound.md
//   const cast={Mia:{voice:'en-UK-ruby'},Dan:{voice:'en-US-ken',pitch:-6}}
//   await recordVoices(dir,cast,[['01-mia','Mia','Sad','Please come home.',{rate:-8}]])
//   await prepareVoices(dir)   trims silence and writes mouths.json for createTalk
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {measureTalk} from '../2d/speech.mjs'
function murfKey(){
  if(process.env.MURF_API_KEY)return process.env.MURF_API_KEY.trim()
  try{return execFileSync('/usr/bin/security',['find-generic-password','-s','murf-api-key','-w'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}
  catch{throw Error('No Murf key saved. See docs/sound.md')}
}
// Voice and pitch belong to the person, so everybody keeps one voice for the whole film.
export function checkLines(cast,lines){
  const names=new Set()
  for(const [file,who,style,text,o={}] of lines){
    if(!/^[\w-]+$/.test(file)||file.startsWith('trim-'))throw Error('Use letters, numbers and - in the file name: '+file)
    if(names.has(file))throw Error('Two lines are called '+file);names.add(file)
    if(!cast[who]?.voice)throw Error(`${who} has no voice in the cast`)
    if(!style||!text)throw Error(file+' needs a style and words')
    for(const k of ['voice','voiceId','pitch'])if(k in o)throw Error(`${file}: set ${k} in the cast, so ${who} keeps one voice`)
  }
}
export async function recordVoices(dir,cast,lines,{key=murfKey,send=fetch}={}){
  checkLines(cast,lines);mkdirSync(dir,{recursive:true})
  const todo=lines.filter(([file])=>!existsSync(join(dir,file+'.wav')));if(!todo.length){console.log('All lines are already recorded');return []}
  const secret=typeof key==='function'?key():key,failed=[]
  for(const [file,who,style,text,o={}] of todo){
    const {voice,pitch=0,rate=0}=cast[who]
    const r=await send('https://api.murf.ai/v1/speech/generate',{method:'POST',headers:{'api-key':secret,'Content-Type':'application/json'},signal:AbortSignal.timeout(60000),
      body:JSON.stringify({modelVersion:'GEN3',voiceId:voice,pitch,rate,style,text,format:'WAV',sampleRate:48000,channelType:'MONO',encodeAsBase64:true,...o})})
    const j=await r.json().catch(()=>({})),wav=Buffer.from(j.encodedAudio||'','base64')
    if(!r.ok||wav.toString('ascii',0,4)!=='RIFF'){failed.push(file);console.log(file,'failed',r.status,String(j.error_message||j.errorMessage||'no sound came back').replaceAll(secret,'[hidden]').slice(0,170));continue}
    writeFileSync(join(dir,file+'.wav'),wav,{flag:'wx'});console.log(file,who,style,(j.audioLengthInSeconds??'?')+' s, credit left',j.remainingCharacterCount??'?')
  }
  if(failed.length)throw Error('Not recorded: '+failed.join(', '))
  return todo.map(l=>l[0])
}
// Cuts the silence round every line (trim-NAME.wav) and measures how the mouth moves.
export async function prepareVoices(dir){
  const out={}
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.wav')&&!f.startsWith('trim-')).sort()){
    const t=join(dir,'trim-'+f)
    execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-i',join(dir,f),'-af','silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.10,areverse','-ac','1','-ar','48000',t])
    const open=await measureTalk(t);out[f.slice(0,-4)]={len:+(open.length/30).toFixed(2),open}
  }
  writeFileSync(join(dir,'mouths.json'),JSON.stringify(out));return out
}
