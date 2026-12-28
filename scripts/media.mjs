import { inspect, reserve, audio, outputFlags, codec, encode } from './ffmpeg.mjs'
import { readFileSync } from 'node:fs'
const [action,source,out,...extra]=process.argv.slice(2)
if (action==='inspect') {
  console.log(JSON.stringify(inspect(source),null,2))
} else {
  if (!['frames','concat','mix','compress'].includes(action) || !out)
    throw Error('Expected inspect FILE or frames|concat|mix|compress INPUT OUTPUT.mp4 [FPS|CLIP...|TRACKS.json]')
  reserve(out)
  let args = ['-i',source], encoder=codec('cpu')
  if (action==='frames') args = ['-framerate',extra[0] || '30',...args]
  if (action==='compress') encoder=codec('cpu',0,0,true)
  if (action==='mix') {
    const config=JSON.parse(readFileSync(extra[0]))
    const tracks=config.audio??config
    args.push(...audio(tracks,0,Number(inspect(source).format.duration)))
    encoder=['-c:v','copy']
  }
  if (action==='concat') {
    const clips=[source,...extra]
    const info=clips.map(inspect)
    const sizes=info.map(i=>i.streams.find(s=>s.codec_type==='video')).map(s=>s.width+'x'+s.height)
    if (new Set(sizes).size!==1) throw Error('Use clips with matching dimensions')
    const chain=[], labels=[]
    clips.forEach((clip,i)=>{
      if (i) args.push('-i',clip)
      const len=info[i].format.duration
      const aud=info[i].streams.some(s=>s.codec_type==='audio')?'['+i+':a]aresample=48000,apad':'anullsrc=r=48000:cl=stereo'
      chain.push('['+i+':v]setsar=1,setpts=PTS-STARTPTS[v'+i+']',aud+',atrim=duration='+len+',asetpts=PTS-STARTPTS[a'+i+']')
      labels.push('[v'+i+'][a'+i+']')
    })
    chain.push(labels.join('')+'concat=n='+clips.length+':v=1:a=1[v][a]')
    args.push('-filter_complex',chain.join(';'),'-map','[v]','-map','[a]')
  }
  const {child,done}=encode([...args,...encoder,...outputFlags,out])
  child.stdin.end()
  await done
  console.log(inspect(out))
}
