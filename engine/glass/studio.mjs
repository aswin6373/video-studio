import * as T from 'three'
// Drawing kit for dark glass ads: text, icons, glass plates, and flat pictures that float in real depth.
// Positions are in a 1920 × 1080 picture. Set the brand colour once, before create: brand({accent:'#B7FF36'}).
export const colors={accent:'#B7FF36',accentLight:'#DFFFA3',accentDeep:'#92CA41',white:'#F6F8F6',grey:'#AFB8B1',ink:'#080A09'}
export const brand=o=>{for(const k in o){if(!(k in colors)||!/^#[0-9a-f]{6}$/i.test(o[k]))throw Error('brand takes '+Object.keys(colors).join(', ')+' as #rrggbb');colors[k]=o[k]}}
export const pi=Math.PI, sat=x=>Math.min(1,Math.max(0,x)), mix=(a,b,u)=>a+(b-a)*u
export const ramp=(t,a,b)=>sat((t-a)/(b-a))
export function sm(t,a=0,b=1){const x=ramp(t,a,b);return x*x*(3-2*x)}
export function out(t,a=0,b=1){return 1-(1-ramp(t,a,b))**4}
export function slide(t,a,b){
  const v=ramp(t,a,b)
  return v<.5?8*v**4:1-8*(1-v)**4
}
export function fade(c,f,fn){if(f<=0)return;c.save();c.globalAlpha*=sat(f);fn();c.restore()}
export function block(c,x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
export function box(c,x,y,w,h,r,col,edge,weight=1.5){
  c.beginPath();c.roundRect(x,y,w,h,r)
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}
}
export function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=col;c.fill()}
export function path(c,pts,col,w=2){
  c.beginPath()
  for(const p of pts) p.length===6?c.bezierCurveTo(...p):c.lineTo(...p)
  c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()
}
export function grad(c,x,y,X,Y,...stops){
  let g=c.createLinearGradient(x,y,X,Y)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
}
export function light(c,x,y,r,col){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  dot(c,x,y,r,g)
}
export function font(c,size,weight=500,k=-.03,family='system-ui, sans-serif'){
  c.font=weight+' '+size+'px '+family
  c.letterSpacing=(size*k)+'px';c.fontKerning='normal'
  c.textBaseline='alphabetic'
}
export function label(c,str,x,y,size=28,color=colors.white,weight=500,align='left',k=-.03,family){
  font(c,size,weight,k,family);c.fillStyle=color;c.textAlign=align
  c.fillText(str,x,y)
}
export function small(c,str,x,y,color=colors.accent,align='left',size=22){
  label(c,str,x,y,size,color,630,align,.114)
}
// Each word lifts through a shared baseline mask. The advance comes from the full line.
export function line(c,str,x,y,size,t,{color=colors.white,align='left',weight=650,k=-.048,delay=.071,duration=.65}={}){
  if(t<0)return
  font(c,size,weight,k)
  const width=c.measureText(str).width+(str.split(" ").length-1)*size*.062
  x-=align==='center'?width/2:align==='right'?width:0
  c.save();c.beginPath();c.rect(x-size*.1,y-size*.95,width+size*.26,size*1.2);c.clip()
  let prev=''
  for(const [i,w] of str.split(' ').entries()){
    const u=out(t,i*delay,duration+i*delay)
    const dx=c.measureText(prev).width+i*size*.062
    fade(c,sm(u,.05,.86),()=>label(c,w,x+dx,y+size*1.13*(1-u),size,color,weight,'left',k))
    prev+=w+' '
  }
  c.restore()
}
export const icons={
  chat:'M5 19L2 22l1-6a9.7 9.7 0 1 1 4 4Z M7 10h10 M7 14h6',
  bag:'M4 7h16l1 14H3Z M8 9V6a4 4 0 1 1 8 0v3',
  inbox:'M5 4h14l3 10v6H2v-6Z M2 14h6l2 3h4l2-3h6',
  send:'M2 10l20-8-7 20-4-8Z M11 14L22 2',
  people:'M15 20v-1a6 5 0 0 0-12 0v1 M12.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M16 4a3.5 3.5 0 0 1 0 7 M18 14q4 1 4 6',
  clock:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M12 6v6l4 2',
  bolt:'M14 2L3 14h7l-1 8 12-12h-8Z',
  dot:'M7 12h10 M12 7v10',
  workflow:'M2 2h7v7H2Z M15 15h7v7h-7Z M9 5h6q4 0 4 4v6 M2 15h7v7H2Z M5 9v6',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0 M15 15l6 6',
  check:'M4 12l5 5L21 5',
  checks:'M1 12l5 5L17 6 M10 15l2 2L23 6',
  tag:'M3 3h9l10 10-9 9L3 12Z M8 7a1 1 0 1 0 0.01 0',
  arrow:'M4 20L20 4M5 4h15v15',
  graph:'M4 20V10M12 20V4M20 20v-7',
  back:'M15 4l-8 8 8 8',
  right:'M9 4l8 8-8 8',
  down:'M5 9l7 7 7-7',
  star:'M12 1C13 9 15 11 23 12C15 13 13 15 12 23C11 15 9 13 1 12C9 11 11 9 12 1Z',
  phone:'M5 2l5 5-3 3q2 5 7 7l3-3 5 5q-2 5-8 2Q6 18 3 11 0 5 5 2Z'
}
export function icon(c,id,x,y,s,col=colors.white,weight=1.8){
  block(c,x-s/2,y-s/2,s/24,()=>{
    c.lineCap=c.lineJoin='round';c.lineWidth=weight;c.strokeStyle=col
    if(!icons[id])throw Error('No icon called '+id+'. Use '+Object.keys(icons).join(', '));c.stroke(new Path2D(icons[id]))
  })
}
export function avatar(c,id,x,y,r,i=0){
  const a=[[colors.accentLight,colors.accentDeep],['#C8E7DE','#71AEA2'],['#E2DDFD','#9891B6'],['#E7EAE5','#A6ADA2'],['#FFE0C0','#CBA685']][i%5]
  dot(c,x,y,r,grad(c,x-r,y-r,x+r,y+r,...a))
  if(icons[id])icon(c,id,x,y,r,colors.ink)
  else label(c,id,x,y+r*.275,r*.79,colors.ink,660,'center')
}
export function plate(c,x,y,w,h,r=32,bright=false){
  c.save()
  c.shadowColor='#000000a8';c.shadowBlur=50;c.shadowOffsetY=20
  box(c,x,y,w,h,r,colors.ink);c.restore()
  box(c,x,y,w,h,r,grad(c,x,y,x+w*.45,y+h,...(bright?['#363E39','#202622','#171C19']:['#202522','#111512','#0E110F'])),
    grad(c,x,y,x+w*.32,y+h,'#9DA89DB0','#99AF9A38','#DDF9F427'),1.65)
}
export const D=2350
export function studio(ctx){
  const {scene,camera,renderer,spec}=ctx
  renderer.toneMapping=T.NoToneMapping
  camera.near=10;camera.far=14000;camera.fov=2*Math.atan(540/D)*180/pi
  camera.position.set(0,0,D);camera.lookAt(0,0,0)
  scene.background=new T.Color(colors.ink)
  const layers=[]
  function surface(w,h,order,scale=1,staticPaint){
    const canvas=document.createElement('canvas')
    const dpr=scale*(spec.w<1200?.75:1)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    const c=canvas.getContext('2d')
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    if(!staticPaint){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}
    const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false,side:T.FrontSide})
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m)
    mesh.renderOrder=order;mesh.visible=false;layers.push(mesh);scene.add(mesh)
    function paint(fn){
      c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
      c.clearRect(0,0,w,h);c.save();fn(c);c.restore();tex.needsUpdate=true
    }
    if(staticPaint)paint(staticPaint)
    function at(x=960,y=540,s=1,ry=0,rx=0,rz=0,alpha=1,z=0){
      mesh.visible=alpha>.001&&s>0
      const k=1-z/D
      mesh.position.set((x-960)*k,(540-y)*k,z)
      mesh.rotation.set(rx,ry,rz,'YXZ');mesh.scale.setScalar(s*k)
      m.opacity=sat(alpha)**1.84
    }
    return {paint,at,mesh}
  }
  return {surface,reset:()=>{for(const o of layers)o.visible=false}}
}
