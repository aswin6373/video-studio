// Drawn WhatsApp-style phone screens, 300 × 565 points. Use invented names and words, never a real person's chat.
import {label,box,dot,icon,sm,out,fade,block,font} from './studio.mjs'
const paper='#F3F6F6',gray='#9AA5A9',green='#25D366',black='#0A1014',TINTS=['#006753','#514337','#144866','#6A3955','#39524E','#403963','#643737']
function bar(c,clock){
  label(c,clock,25,19,10.2,paper,600)
  for(let j=0;j<4;j++)box(c,236+3*j,19-2*(j+1),2.1,2*(j+1),.7,paper)
  box(c,255,11.4,15,7.1,1.9,null,gray,.75);box(c,256.5,13,11,4,1,paper)
}
const face=(c,badge,x,y,r,tint)=>{dot(c,x,y,r,tint);badge.length===2?label(c,badge,x,y+r*.236,r*.66,'#FFFFFFEB',560,'center'):icon(c,badge,x,y,r*1.08,'#BDF9DD',1.6)}
// chats: [[name, last words, badge, clock, unread]], newest first. The first one drops in at `arrive` and is touched at `tap`.
export function chatList(c,t,{chats,clock='10:02',title='WhatsApp',arrive=-9,tap=99}){
  box(c,0,0,300,565,0,black);bar(c,clock)
  label(c,title,14,57,21,paper,665)
  box(c,235,42,18,13,3,null,paper,1.5);box(c,240,39,8,4,1,paper);dot(c,244,48.5,4,paper);dot(c,244,48.5,2.5,black)
  for(let j=0;j<3;j++)dot(c,279,43+j*5.1,1.32,paper)
  box(c,12,72,276,32,17,'#20272B');icon(c,'search',30,88,15,gray,2);label(c,'Search',49,92.5,13,gray,430)
  for(const [i,[word,x,w]] of [['All',12,36],['Unread',53,60],['Favourites',118,79],['Groups',202,62]].entries()){box(c,x,114,w,23,11.5,i?'#1B2327':'#103928');label(c,word,x+w/2,129,10.6,i?gray:'#B5E0CB',520,'center',-.012)}
  const drop=out(t,arrive,arrive+.39),press=sm(t,tap,tap+.31)
  c.save();c.beginPath();c.rect(0,141,300,359);c.clip()
  chats.forEach(([name,words,badge,at,unread],j)=>{
    const y=173+(j-1+drop)*54
    if(!j)fade(c,drop*(1-sm(t,arrive+.51,arrive+.96))*.56+press*.73,()=>box(c,0,y-27,300,54,0,'#284B39'))
    face(c,badge,32,y,19.5,TINTS[j%7])
    label(c,name,61,y-3.5,13.6,paper,585,'left',-.018);label(c,at,286,y-4.5,9.3,unread?green:gray,490,'right',0)
    label(c,words,61,y+13,11.05,j?gray:paper,420,'left',-.01)
    if(unread){dot(c,277,y+10,8.1,green);label(c,String(unread),277,y+13.2,9.3,black,720,'center')}
  })
  c.restore()
  box(c,244,441,43,43,13,green);icon(c,'chat',265,462,21,black,1.9)
  box(c,0,500,300,65,0,'#10171B')
  for(const [j,[word,sym]] of [['Chats','chat'],['Updates','clock'],['Communities','people'],['Calls','phone']].entries()){const x=37+j*75;if(!j)box(c,x-22,506,44,23,11.5,'#17462F');icon(c,sym,x,518,17,paper,1.7);label(c,word,x,542,9.7,paper,j?450:665,'center',-.018)}
  box(c,109,557,82,3,1.5,'#D4D9D8')
  if(press>0&&press<1)fade(c,(1-press)*.65,()=>dot(c,166,173,press*34,green))
}
function wrap(c,words,width,size){
  font(c,size,430,-.01);const rows=[''];for(const w of words.split(' ')){const next=rows.at(-1)?rows.at(-1)+' '+w:w;if(c.measureText(next).width>width&&rows.at(-1))rows.push(w);else rows[rows.length-1]=next}
  return {rows,w:Math.max(...rows.map(r=>c.measureText(r).width))}
}
// lines: [{at, me, text, clock, typing}]. `me` is the phone's owner (green, right). typing: seconds of dots before the words. Blue ticks follow by themselves.
export function chatThread(c,t,{name,badge='bag',status='online',lines,clock='10:02'}){
  box(c,0,0,300,565,0,'#0B141A')
  c.save();c.globalAlpha=.05;for(let y=0;y<9;y++)for(let x=0;x<6;x++)icon(c,['chat','bag','star','send','clock','phone'][(x*5+y*7)%6],24+x*52+(y%2)*24,92+y*52,19,paper,1.4);c.restore()
  const shown=lines.filter(l=>t>=l.at-(l.typing||0)),SIZE=13.2,ROW=17
  const items=shown.map(l=>{const wait=t<l.at,{rows,w}=wait?{rows:[''],w:30}:wrap(c,l.text,196,SIZE),one=rows.length===1,h=wait?29:rows.length*ROW+(one?12:23);return {l,wait,rows,h,w:Math.max(wait?52:one?w+76:w+22,74),u:out(t,wait?l.at-l.typing:l.at,(wait?l.at-l.typing:l.at)+.34)}})
  let y=496;for(const m of [...items].reverse()){y-=(m.h+7)*(m.wait||m.l.typing?1:m.u);m.y=y}
  c.save();c.beginPath();c.rect(0,68,300,432);c.clip()
  for(const m of items){const {l,h,w}=m,x=l.me?290-w:10
    fade(c,m.u,()=>block(c,l.me?290:10,m.y+h,.9+.1*m.u,()=>{c.translate(-(l.me?290:10),-(m.y+h))
      box(c,x,m.y,w,h,9,l.me?'#005C4B':'#202C33')
      if(m.wait){for(let i=0;i<3;i++)dot(c,x+17+i*9,m.y+h/2+1.6*Math.sin(t*9-i*.9),2.6,gray);return}
      m.rows.forEach((r,i)=>label(c,r,x+11,m.y+19+i*ROW,SIZE,paper,430,'left',-.01))
      const end=x+w-9;label(c,l.clock||clock,l.me?end-17:end,m.y+h-7,8.6,'#A9B7BC',450,'right',0)
      if(l.me)icon(c,'checks',end-6,m.y+h-10,12.5,t>l.at+.75?'#53BDEB':'#A9B7BC',2.3)
    }))}
  c.restore()
  box(c,0,0,300,68,0,'#1F2C33');bar(c,clock);icon(c,'back',17,47,15,paper,2.3);face(c,badge,45,47,14.5,'#006753');label(c,name,67,45,13.4,paper,600,'left',-.015);label(c,items.some(m=>m.wait&&!m.l.me)?'typing…':status,67,58,9.6,gray,430,'left',0)
  icon(c,'phone',244,47,14,paper,1.9);for(let j=0;j<3;j++)dot(c,281,42+j*5.1,1.32,paper)
  box(c,8,508,240,34,17,'#202C33');icon(c,'dot',26,525,14,gray,2);label(c,'Message',42,529.5,12.5,gray,430);dot(c,271,525,17,green);icon(c,'send',270,525,15,black,2.1)
  box(c,109,554,82,3,1.5,'#D4D9D8')
}
// One screen slides over another, as when a chat is opened. u from 0 to 1.
export function push(c,u,from,to,w=300){if(u<1)from();if(u<=0)return;block(c,w*(1-u),0,1,()=>{c.shadowColor='#0009';c.shadowBlur=u<1?28:0;box(c,0,0,w,565,0,black);c.shadowBlur=0;to()})}
