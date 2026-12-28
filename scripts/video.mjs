import { parseArgs } from 'node:util'
import { createHash, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { serve, projects } from './server.mjs'
import { frames, inspect } from './ffmpeg.mjs'
import { findChrome, needMoves } from './setup.mjs'
import { presets } from '../engine/rendering/presets.mjs'

const options = Object.fromEntries(['preset','from','seconds','out','encoder','port','samples'].map(k=>[k,{type:'string'}]))
const {values:args,positionals:[task,id=task==='preview'?projects[0]:'lantern']}=parseArgs({options,allowPositionals:true})
if (!projects.includes(id)) throw Error('Select '+projects.join(', '))
const project=JSON.parse(readFileSync('videos/'+id+'/project.json'))
needMoves('videos/'+id)
const preset=args.preset||project.preset||'fast'
if (!Object.hasOwn(presets,preset)) throw Error('Unknown preset '+preset)
const query='?project='+id+'&preset='+preset
if (task==='preview') {
  const {base}=await serve(Number(args.port||4173))
  console.log('Open '+base+'/'+query+'   •   Ctrl+C to stop')
} else if (project.legacy) {
  if(Object.keys(args).some(k=>k!=='out')) throw Error('This finished film has its own script and always renders completely. Only --out is supported.')
  const child=spawn('bash',[project.script,id,args.out||'exports/'+id+'/'+Date.now()+'.mp4'],{stdio:'inherit'})
  const [status]=await once(child,'close')
  if (status!==0) throw Error('The film script failed')
} else {
  const {w,h,fps}=presets[preset]
  const length=project.scenes.reduce((n,s)=>n+s.duration,0)
  const first=Math.round(Number(args.from||0)*fps)
  const samples=args.samples?.split(',').map(Number)
  if(samples && (task!=='render'||samples.some(t=>!Number.isFinite(t)||t<0||t>=length))) throw Error('Use --samples with video:render and timestamps within the film')
  const count=samples?.length??Math.min(Math.round(Number(args.seconds??length)*fps),Math.round(length*fps)-first)
  if (!Number.isInteger(count) || count<=0 || first<0) throw Error('Invalid time range')
  const out=args.out||'exports/'+id+'/'+task+'-'+preset+'-'+Date.now()+'.mp4'
  const tracks=task==='export'?(project.audio||[]):[]
  const chrome=findChrome()
  if(!chrome) throw Error('Google Chrome was not found. Install it or set CHROME to its path. npm run setup checks everything.')
  const token=randomUUID()
  let i=0, timer, browser, writer, busy=false
  const references=new Map()
  const finish=Promise.withResolvers()
  const fail=err=>finish.reject(err)
  function timeout() {
    clearTimeout(timer)
    timer=setTimeout(()=>fail(Error('No frame received in 90s. Check Chrome WebGL and the project assets.')),90000)
  }
  const {server,base}=await serve(0,async(req,res,url)=>{
    if (url.pathname!=='/'+token || req.headers.origin!==base || busy) {res.writeHead(403);res.end();return}
    busy=true
    try {
      const pieces=[]
      let size=0
      for await (const chunk of req) {
        size+=chunk.length
        if (size>w*h*4) throw Error('Oversize frame')
        pieces.push(chunk)
      }
      const data=Buffer.concat(pieces)
      if (url.searchParams.has('error')) throw Error(data.toString())
      if (url.searchParams.has('info')) console.log(data.toString())
      else {
        if (Number(url.searchParams.get('frame'))!==i || size!==w*h*4) throw Error('Invalid frame '+i)
        if(samples){
          const hash=createHash('sha256').update(data).digest('hex')
          const earlier=references.get(samples[i])
          if(earlier && hash!==earlier) throw Error('Frame changed after seeking to '+samples[i])
          if(earlier)console.log('Matched raw frame at '+samples[i]+'s')
          references.set(samples[i],hash)
        }
        if(!writer.child.stdin.write(data)) await once(writer.child.stdin,'drain')
        i++
        if (i%fps===0 || i===1 || i===count) console.log(i+'/'+count+'   '+Math.round(100*i/count)+'%')
      }
      timeout()
      res.end('ok')
      if(i===count) finish.resolve()
    } catch(err) {fail(err);res.destroy()} finally {busy=false}
  })
  mkdirSync('temp',{recursive:true})
  const profile=mkdtempSync(resolve('temp/chrome-'))
  try {
    writer=frames({w,h,fps},tracks,first/fps,count,args.encoder,out)
    writer.done.catch(fail)
    browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
      '--disable-extensions','--disable-sync','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--user-data-dir='+profile,
      base+'/'+query+'&token='+token+'&first='+first+'&count='+count+(samples?'&samples='+samples.join(','):'')],{stdio:['ignore','ignore','pipe']})
    browser.stderr.on('data',b=>{if(process.env.DEBUG || /WebGL|CONSOLE|FATAL/.test(b)) process.stderr.write(b)})
    browser.once('error',fail)
    browser.once('exit',code=>fail(Error('Chrome exited early ('+code+')')))
    for (const sig of ['SIGINT','SIGTERM']) process.once(sig,()=>fail(Error('Render interrupted')))
    timeout()
    await finish.promise
    writer.child.stdin.end()
    await writer.done
    const info=inspect(out), v=info.streams.find(s=>s.codec_type==='video')
    if (v.width!==w || v.height!==h || +v.nb_frames!==count || v.r_frame_rate!==fps+'/1' ||
      (tracks.length && !info.streams.some(s=>s.codec_type==='audio'))) throw Error('Unexpected output '+JSON.stringify(info))
    console.log('Verified',info)
  } finally {
    clearTimeout(timer)
    if (writer && !writer.child.stdin.writableEnded) writer.child.kill()
    if(browser?.pid && browser.exitCode===null && !browser.signalCode) {
      browser.kill()
      await once(browser,'close')
    }
    server.closeAllConnections()
    server.close()
    rmSync(profile,{recursive:true,force:true,maxRetries:3})
  }
}
