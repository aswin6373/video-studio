import { presets } from './presets.mjs'
const $=s=>document.querySelector(s)
const args=new URLSearchParams(location.search), token=args.get('token')
const report=async (key,body)=>{
  const response=await fetch('/'+token+'?'+key,{method:'POST',body})
  if(!response.ok) throw Error('Render server rejected '+key)
}
function error(err) {
  const message=err.stack || String(err)
  $('pre').textContent=message
  if(token) report('error',message).catch(()=>{})
}
window.addEventListener('error',e=>error(e.error||e.message))
window.addEventListener('unhandledrejection',e=>error(e.reason))
async function main(){
  const projects=await fetch('/projects').then(r=>r.json())
  const id=args.get('project')||projects[0]
  if(!projects.includes(id)) throw Error('Unknown project')
  const root='/videos/'+id+'/'
  const config=await fetch(root+'project.json').then(r=>r.json())
  const preset=args.get('preset')||config.preset||'fast', spec=presets[preset]
  const {w,h,fps}=spec
  const canvas=$('canvas')
  function menu(selector,list,selected,param){
    const el=$(selector)
    for(const [v,name] of list) el.add(new Option(name,v))
    el.value=selected
    el.onchange=()=>{args.set(param,el.value);location.search=args}
  }
  document.title=config.title
  menu('#project',projects.map(k=>[k,k]),id,'project')
  menu('#preset',Object.entries(presets).map(([k,p])=>[k,k+' · '+p.w+' × '+p.h]),preset,'preset')
  if(config.legacy){
    const video=document.createElement('video')
    canvas.replaceWith(video)
    video.controls=true
    video.src=config.legacy
    $('footer').hidden=$('#preset').hidden=true
    $('#status').textContent='Original master'
    return
  }
  const {createStage}=await import('./stage.mjs')
  const {create}=await import(root+'film.mjs')
  const stage=await createStage(canvas,spec,config,create)
  if(token){
    const gl=stage.renderer.getContext(), pixels=new Uint8Array(w*h*4)
    const debug=gl.getExtension('WEBGL_debug_renderer_info')
    await report('info',debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))
    const samples=args.get('samples')?.split(',').map(Number)
    for(let i=0;i<+args.get('count');i++){
      stage.draw(samples?.[i]??(i+Number(args.get('first')))/fps)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(gl.isContextLost()||gl.getError()) throw Error('WebGL failed at frame '+i)
      await report('frame='+i,pixels)
    }
    return
  }
  const slider=$('input'),button=$('#play'),shots=$('#scene')
  let seconds=0,playing=false,origin,frame=0
  for(const shot of config.scenes){
    shots.add(new Option(shot.name,Math.round(seconds*fps)))
    seconds+=shot.duration
  }
  slider.max=Math.round(seconds*fps)-1
  let soundtrack
  if(config.audio?.length){
    const mix=await fetch('/mix?project='+id)
    if(!mix.ok) throw Error('Could not mix project audio. Check FFmpeg and project.json.')
    soundtrack=new Audio(URL.createObjectURL(await mix.blob()))
  }
  $('#status').textContent=config.title+' · '+fps+' fps'
  function seek(n){
    frame=Math.min(+slider.max,Math.max(0,n))
    slider.value=frame
    shots.selectedIndex=stage.draw(frame/fps)
    $('output').textContent=(frame/fps).toFixed(2)+' / '+seconds+' s'
  }
  function pause(){playing=false;button.textContent='Play';soundtrack?.pause()}
  function tick(){
    if(!playing)return
    const n=Math.floor((soundtrack?soundtrack.currentTime:(performance.now()-origin)/1000)*fps)
    if(n!==frame)seek(n)
    if(n>=+slider.max || soundtrack?.ended) pause()
    else requestAnimationFrame(tick)
  }
  button.onclick=()=>{
    if(playing)return pause()
    if(frame===+slider.max)seek(0)
    playing=true;button.textContent='Pause'
    if(soundtrack){soundtrack.currentTime=frame/fps;soundtrack.play().catch(e=>{pause();error(e)})}
    origin=performance.now()-1000*frame/fps
    tick()
  }
  canvas.onclick=button.onclick
  slider.oninput=()=>{pause();seek(+slider.value)}
  shots.onchange=()=>{pause();seek(+shots.value)}
  seek(0)
}
main().catch(error)
