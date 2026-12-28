// npm run video:check -- my-video [exports/my-video/file.mp4]
// Finds mistakes before a long export, and measures a finished file.
import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {inspect} from './ffmpeg.mjs'
import {needMoves} from './setup.mjs'
import {presets} from '../engine/rendering/presets.mjs'
const [id,file]=process.argv.slice(2),dir='videos/'+id
if(!id||!existsSync(dir+'/project.json'))throw Error('Name a video: '+readdirSync('videos').filter(d=>existsSync('videos/'+d+'/project.json')).join(', '))
const p=JSON.parse(readFileSync(dir+'/project.json')),bad=[],ok=[],preset=presets[p.preset||'fast']
if(p.legacy){console.log('Old finished film. Nothing to check.');process.exit()}
needMoves(dir)
const seconds=p.scenes.reduce((n,s)=>n+s.duration,0);ok.push(`Length ${seconds}s, ${p.scenes.length} scene(s), preset ${p.preset}`)
if(!preset)bad.push('Unknown preset '+p.preset)
for(const s of p.scenes)if(!(s.duration>0))bad.push('Scene without a duration: '+s.name)
for(const a of p.audio||[]){
  if(!existsSync(a.file)){bad.push('Missing sound '+a.file+(existsSync(dir+'/sound.mjs')?`. Run node ${dir}/sound.mjs`:''));continue}
  if((a.at||0)>=seconds)bad.push(a.file+' starts after the video ends')
  if(existsSync(dir+'/sound.mjs')&&existsSync(dir+'/story.mjs')&&a.file===dir+'/audio/action.wav'&&statSync(a.file).mtimeMs<statSync(dir+'/story.mjs').mtimeMs)bad.push(`Footsteps and blows are older than story.mjs. Run node ${dir}/sound.mjs`)
}
if(!p.audio?.length)ok.push('No sound yet')
if(existsSync(dir+'/story.mjs')){
  const {story}=await import(pathToFileURL(resolve(dir+'/story.mjs')))
  if(story?.solve&&story?.hits){const {checkStory}=await import('../engine/2d/check.mjs'),r=checkStory(story,{seconds,aspect:preset?preset.w/preset.h:16/9});if(r.problems.length)bad.push('Movement:\n'+r.text(r.problems));else ok.push('Movement: no jumps, slides, floating or missed contacts');if(r.notes.length)ok.push('Small notes:\n'+r.text(r.notes))}
}
if(file){
  const info=inspect(file),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio'),len=Number(info.format.duration)
  if(Math.abs(len-seconds)>.06)bad.push(`File is ${len.toFixed(2)}s, the project is ${seconds}s`);else ok.push(`File ${v.width}×${v.height}, ${v.nb_frames} frames, ${len.toFixed(2)}s`)
  const run=f=>spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-i',file,...f,'-f','null','-'],{encoding:'utf8'}).stderr
  if(/Error|Invalid data/.test(run([])))bad.push('File does not decode cleanly')
  const black=[...run(['-vf','blackdetect=d=0.4:pix_th=0.04']).matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].filter(m=>+m[1]>.3&&+m[2]<len-.3);for(const m of black)bad.push(`Black picture from ${m[1]}s to ${m[2]}s`)
  const still=[...run(['-vf','freezedetect=n=0.0003:d=1']).matchAll(/freeze_start: ([\d.]+)/g)];for(const m of still)bad.push(`Picture stands still from ${m[1]}s`)
  if(p.audio?.length&&!a)bad.push('File has no sound')
  if(a){const o=run(['-af','ebur128=peak=true']).split('Summary:')[1]||'',L=+/I:\s+(-?[\d.]+)/.exec(o)?.[1],P=+/Peak:\s+(-?[\d.]+)/.exec(o)?.[1];(L<-24||L>-9?bad:ok).push(`Loudness ${L} LUFS (aim for -18 to -12)`);(P>-.3?bad:ok).push(`Highest peak ${P} dB (keep below -0.5)`)}
}
for(const o of ok)console.log('ok   '+o)
for(const b of bad)console.log('FIX  '+b)
console.log(bad.length?`\n${bad.length} thing(s) to fix`:'\nAll checks passed. Now look at real frames too: checks cannot judge beauty.')
process.exitCode=bad.length?1:0
