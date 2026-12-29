// The dark glass ad kit. Guide: docs/glass.md
export * from './studio.mjs'
export {createCards,createStorm,stormTimes} from './cards.mjs'
export {createDevices} from './devices.mjs'
export {chatList,chatThread,push} from './chat.mjs'
export {shutter} from './blur.mjs'
import {colors,studio,block,fade,line,label,font,light,small,box,grad,sm,out,pi} from './studio.mjs'
// Everything a glass film needs: a dark room, a front layer for words (`paint`), and quiet rings of light behind things.
export function createGlass(ctx){
  const {surface,reset}=studio(ctx)
  const bg=surface(1920,1080,-1100,1,c=>{light(c,958,500,910,'#37494013');light(c,1228,20,740,'#8EAF7405')})
  const front=surface(1920,1080,1550,1.25),shade=surface(1920,1080,610,1,c=>box(c,0,0,1920,1080,0,colors.ink))
  const rings=surface(2600,1700,-750,.78,c=>{light(c,1300,850,839,'#7F9F6821');for(let j=0;j<10;j++){c.beginPath();c.ellipse(1300,850,408+53*j,282+36*j,0,0,pi*2);c.lineWidth=1.9;c.strokeStyle=grad(c,350,95,2220,1459,colors.accent+'00',colors.accentLight+'53','#9EB69911',colors.accent+'57',colors.accent+'00');c.stroke()}})
  bg.mesh.material.depthTest=rings.mesh.material.depthTest=true
  return {surface,
    begin(){reset();bg.at(960,540,1.1,0,0,0,1,-4400)},
    words(fn){front.at();front.paint(fn)},
    // Darkens everything behind one card so it can be read.
    dim(a){shade.at(960,540,1,0,0,0,a)},
    ring(x=960,y=540,size=1.2,roll=0,alpha=.55){rings.at(x,y,size,0,0,roll,alpha,-3850)}}
}
// Two lines that rise word by word. The second is in the brand colour. exit 0 to 1 sends them away.
export function headline(c,one,two,t,{x=960,y=500,size=120,align='center',exit=0,tag=''}={}){
  block(c,x,y,.967+.026*out(t,0,.91)+t*.008-.09*exit,()=>fade(c,1-exit,()=>{
    if(tag)fade(c,out(t,.04,.42),()=>small(c,tag,0,-size*1.08,colors.accent,align,28))
    line(c,one,0,0,size,t-.04,{align,weight:656,duration:.47,delay:.046})
    line(c,two,0,size*1.02,size,t-.16,{align,color:colors.accent,weight:694,duration:.48})
  }))
}
// The last picture. logo: optional (c, middleX, middleY, width) => draws your own mark. Keep it at least 2.5 seconds.
export function endCard(c,t,{name,second='',action='',address='',logo}){
  const u=out(t,.01,.67),v=out(t,.4,1.05)
  block(c,960,501,.88+.106*u+.01*t,()=>{
    if(logo)fade(c,sm(t,0,.42),()=>logo(c,0,-190+36*(1-u),332))
    font(c,198,665,-.048);const a=c.measureText(name).width;font(c,198,675,-.048);const b=second?c.measureText(second).width+44:0,x=-(a+b)/2
    line(c,name,x,64,198,t-.055,{weight:665,duration:.49})
    if(second)line(c,second,x+a+44,64,198,t-.125,{weight:675,color:colors.accent,duration:.49})
    fade(c,v,()=>{const y=254+51*(1-v);font(c,57,430);const a=action?c.measureText(action).width+22:0;font(c,58,620);const x=-(a+(address?c.measureText(address).width:0))/2;label(c,action,x,y,57,'#D9DED7',430);if(address)label(c,address,x+a,y,58,colors.accent,620)})
  })
}
