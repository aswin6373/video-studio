import { spawn, execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statfsSync } from 'node:fs'
import { dirname } from 'node:path'

const ff = process.env.FFMPEG || 'ffmpeg'
export function inspect(file) {
  const raw = execFileSync(process.env.FFPROBE || 'ffprobe', ['-v','error','-show_entries',
    'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size',
    '-of','json',file], {encoding:'utf8'})
  return JSON.parse(raw)
}
export function reserve(file) {
  if (!file.endsWith('.mp4') || existsSync(file)) throw Error('Choose a new .mp4 filename. Refusing to overwrite '+file)
  mkdirSync(dirname(file), {recursive:true})
  const {bsize,bavail} = statfsSync(dirname(file))
  if (bsize*bavail < 256e6) throw Error('Less than 256 MB free on output drive')
}
export function codec(mode='auto', w=720, h=1280, compact=false) {
  if (!['auto','cpu','gpu'].includes(mode)) throw Error('encoder must be auto, gpu or cpu')
  const vt = ['-c:v','h264_videotoolbox','-allow_sw','0','-b:v',Math.round(w*h*(compact?4:12))+'']
  if (mode!=='cpu') {
    const test = spawnSync(ff,['-v','error','-f','lavfi','-i','color=s='+w+'x'+h,
      '-frames:v','2',...vt,'-f','null','-'],{timeout:15000})
    if (!test.status && !test.error && !test.signal) return vt
    if (mode==='gpu') throw Error('VideoToolbox unavailable. Choose --encoder auto or cpu.')
    console.warn('VideoToolbox unavailable. Using libx264.')
  }
  return ['-c:v','libx264','-preset','veryfast','-crf',compact?'24':'17','-threads','4']
}
export const outputFlags = ['-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart']

// Tracks are timed on the whole film, including when rendering a short excerpt.
export function audio(tracks,start,duration,video=true) {
  if (!tracks.length) return ['-map','0:v:0','-an']
  const inputs=[],filters=[],labels=[]
  tracks.forEach(({file,at=0,gain=1,offset=0,loop=false,fadeIn=0,fadeOut=0,length},i)=>{
    if (!existsSync(file)) throw Error('Missing audio file '+file)
    if (loop) inputs.push('-stream_loop','-1')
    inputs.push('-i',file)
    const d = length ?? (start+duration)
    const chain = ['atrim=start='+offset+':duration='+d,'asetpts=PTS-STARTPTS','aresample=48000',
      'aformat=channel_layouts=stereo','volume='+gain]
    if (fadeIn) chain.push('afade=t=in:d='+fadeIn)
    if (fadeOut) chain.push('afade=t=out:st='+Math.max(0,d-fadeOut)+':d='+fadeOut)
    chain.push('adelay='+Math.round(at*1000)+':all=1')
    filters.push('['+(i+Number(video))+':a]'+chain.join(',')+'[a'+i+']')
    labels.push('[a'+i+']')
  })
  filters.push(labels.join('')+'amix=inputs='+tracks.length+':normalize=0:duration=longest,alimiter=limit=0.83:level=0:latency=1,apad,atrim=start='+start+':duration='+duration+',asetpts=PTS-STARTPTS[mix]')
  return [...inputs,'-filter_complex',filters.join(';'),...(video?['-map','0:v:0']:[]),'-map','[mix]']
}
export function encode(args) {
  const child = spawn(ff,['-hide_banner','-loglevel','error','-n',...args],{stdio:['pipe','ignore','inherit']})
  const done = new Promise((resolve,reject)=>{
    child.once('error',reject)
    child.once('close',code=>code===0?resolve():reject(Error('FFmpeg stopped with code '+code)))
  })
  child.stdin.on('error',()=>{}) // FFmpeg reports write failures via its exit status.
  done.catch(()=>{})
  return {child,done}
}
export function frames({w,h,fps},tracks,start,count,mode,file) {
  reserve(file)
  const encoder = codec(mode,w,h)
  console.log(encoder[1], w+'×'+h, fps+' fps,',count,'frames →',file)
  return encode(['-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate',fps+'','-i','pipe:0',
    ...audio(tracks,start,count/fps),'-vf','vflip,scale=out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',...encoder,...outputFlags,file])
}

// The preview uses the same offsets, fades and limiter as the MP4, in a seekable
// audio buffer. Only the selected project is mixed and no audio file is written.
export async function previewMix(project) {
  const seconds=project.scenes.reduce((total,s)=>total+s.duration,0)
  const args=audio(project.audio,0,seconds,false)
  const encoder=spawn(ff,['-hide_banner','-v','error',
    ...args,'-c:a','libmp3lame','-b:a','160k','-f','mp3','pipe:1'],{stdio:['ignore','pipe','inherit']})
  const data=[]
  const exit=new Promise((resolve,reject)=>{
    encoder.once('error',reject)
    encoder.once('close',code=>code?reject(Error('Audio mix failed')):resolve())
  })
  encoder.stdout.on('data',b=>data.push(b))
  await exit
  return Buffer.concat(data)
}
