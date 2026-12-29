// A dark glass ad: messages pile up, a phone answers one, your name closes it. Change words in cues.mjs. Rules: docs/glass.md
import {brand,createGlass,createCards,createStorm,createDevices,chatList,chatThread,push,headline,endCard,shutter,sm,out,slide} from '../../engine/glass/index.mjs'
import * as Q from './cues.mjs'
export async function create(ctx){
  brand({accent:Q.accent})
  const room=createGlass(ctx),cards=createCards(room.surface),storm=createStorm(cards,Q.messages)
  // What the phone shows at each moment. Draw any other screen the same way, in points.
  const devices=createDevices(ctx,{phone:{size:[300,565],phone:true,draw:(c,t)=>push(c,slide(t,Q.open,Q.open+.45),
    ()=>chatList(c,t,{chats:Q.chats,arrive:Q.chat+.35,tap:Q.tap}),
    ()=>chatThread(c,t,{name:'Priya Sharma',badge:'PS',lines:Q.lines}))}})
  // Everything is worked out from t, so any frame can be drawn on its own.
  function draw(t,{index,local:l}){
    room.begin();devices.clear()
    if(index===0){
      storm(t,{clear:Q.clear})
      room.words(c=>headline(c,'Your customers','are talking.',t-Q.clear-.15,{y:500,size:150}))
    }
    if(index===1){
      // The phone swings in, settles beside the words, then the camera goes close to the answer.
      const land=out(l,0,1.1),close=slide(l,1.45,2.35)
      room.ring(1320-250*close,540,1.24,.5-l*.15,.55)
      devices.pose('phone',t,1330-190*close,540+130*close,2.15-.5*land+1.35*close+.03*l,{turn:-1.05+.83*land+.1*close+.03*l,tilt:.45-.38*land,roll:.2-.14*land-.03*close,at:[.5,.5+.29*close]})
      room.words(c=>headline(c,'Reply in','seconds.',l-.25,{x:150,y:490,size:138,align:'left',exit:sm(l,1.4,1.85)}))
    }
    if(index===2){
      room.ring(960,532,1.39+.085*l,.067*l,.54)
      cards.field(Q.messages.slice(0,8),l,.55*sm(l,.1,.7),1.12)
      // Your own logo: load an image with drawImage and pass logo:(c,x,y,w)=>...
      room.words(c=>endCard(c,l,{name:'Your',second:'Name',action:'Start free at',address:'example.com'}))
    }
  }
  return shutter(ctx,draw,[[4,4.7],[5.4,6.2]])
}
