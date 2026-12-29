// Message cards that float in depth. A message is [name, words, badge]: badge is two initials, or an icon name from studio.mjs.
import {colors,plate,avatar,box,dot,icon,label,grad,sm,slide,out,mix,pi} from './studio.mjs'
function paint(c,[name,words,badge,tint=0],first){
  plate(c,44,44,776,173,43,true)
  if(first)box(c,44,44,776,173,43,null,grad(c,44,44,804,217,colors.accentLight+'CA','#9DB19D1E',colors.accent+'3D'),1.6)
  avatar(c,badge,137,130,55,tint)
  if(badge.length===2){dot(c,177,169,21,'#192019');dot(c,177,169,17,colors.accent);icon(c,'chat',177,169,20,colors.ink,2.25)}
  label(c,name,222,115,34,colors.white,650)
  label(c,'now',777,112,24,'#B6BEB8',460,'right')
  label(c,words,222,165,31,'#E0E8E0',435)
}
// card(message, x, y, size, {turn, tilt, roll, alpha, depth}) places one. Call it on every frame it should be seen. Angles in radians.
export function createCards(surface){
  const all=new Map()
  function card(message,x,y,size=1,{turn=0,tilt=0,roll=0,alpha=1,depth=380,bright=true}={}){
    const key=message.join('|')+bright
    if(!all.has(key)){const s=surface(864,263,440,1.7,c=>paint(c,message,bright));s.mesh.material.depthTest=true;all.set(key,s)}
    const s=all.get(key);s.mesh.renderOrder=750+Math.round(depth*.32);s.at(x,y,size,turn,tilt,roll,alpha,depth)
  }
  // Two quiet rows drifting past, above and below the words in the middle. Needs eight messages.
  function field(messages,t,alpha=1,wide=1){
    const half=Math.ceil(messages.length/2)
    messages.forEach((m,j)=>{
      const row=j<half?-1:1,f=(j%half/half+.155+row*t*.078)%1,g=(f+1)%1-.5,z=Math.cos(g*pi),x=960+g*2560
      card(m,x,540+row*(wide*385+42*Math.sin(t*1.55+j*2.7))+(x-960)*(.075-row*.02),(.52+z*.23)*(.98+.03*Math.sin(t*1.43+j)),{turn:-g*.83,tilt:-row*.18,roll:-.08+.033*Math.cos(t+j),alpha:(.40+z*.27)*alpha,depth:-1490+470*z})
    })
  }
  return {card,field}
}
// When each card of the storm arrives: one alone, then a few, then all at once. Sound uses the same list.
const PLACES=[[870,502,180],[410,282,-130],[1440,718,130],[1460,238,-110],[370,810,65],[1120,90,-430],[825,945,-240],[95,529,290],[1790,424,410],[955,308,-30],[945,732,30],[80,940,-250],[1690,960,395],[175,40,-700],[1395,478,-490],[490,591,-420]]
const EDGES=[[400,172],[1390,925],[1630,165],[610,919],[98,771],[1818,766],[940,47],[22,390],[1930,353],[1495,-30],[161,1068],[-210,560],[1830,1052],[302,-65],[2200,576],[680,1124]]
export const stormTimes=n=>Array.from({length:Math.min(n,PLACES.length)},(_,i)=>i?1.0+1.35*(1-(1-(i-1)/15)**1.7):.18)
// The opening: messages pile up, then move to the edges at `clear` seconds and leave the middle free for words. `leave` sends them away.
export function createStorm(cards,messages){
  const times=stormTimes(messages.length)
  if(messages.length>PLACES.length)throw Error('A storm takes up to '+PLACES.length+' messages')
  return (t,{clear=2.46,leave=99}={})=>{
    const scatter=slide(t,clear,clear+.72),pull=sm(t,.95,1.97),away=slide(t,leave,leave+.6)
    messages.forEach((m,i)=>{
      const start=times[i];if(t<start||away>=1)return
      const [cx,cy,z]=PLACES[i],[ex,ey]=EDGES[i],dir=cx<960?-1:1,intro=out(t,start,start+(i?.52:.68)),entry=i?1-intro:0,k=i?1:pull,go=t-start
      const x=mix(960,mix(cx,ex,scatter)+dir*(entry*470+go*16),k),y=mix(540,mix(cy,ey,scatter)+entry*165-14*go,k)
      const size=mix(1.36-.09*pull,mix(1+z*.00077,.69+z*.00043,scatter),k)*((i?.63:.48)+(i?.37:.52)*intro)*.92
      cards.card(m,960+(x-960)*(1+away*1.6),540+(y-540)*(1+away*1.6),size*(1+.8*away),{turn:(i?-.17*dir:-.19)+.17*Math.sin(i+t*1.23)+.5*entry*dir,tilt:.08*Math.sin(i+t)+entry*.6,roll:(i?dir*.11:.056)*(.8+.4*Math.cos(i*5+t*.63))*(1-.55*scatter),
        alpha:mix(1,mix(.39,.73,(i%5)/4),scatter)*sm(intro,.1,.85)*(1-away),depth:z,bright:!i})
    })
  }
}
