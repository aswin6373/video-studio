// Who moves how and when. Change people, blows and shots here. Rules: docs/swords.md
import {createSwordStory} from '../../engine/2d/swordstory.mjs'
export const PARRY=6.0,CUT=6.5 // the last blade is knocked aside, then the great cut
export const story=createSwordStory({length:10,slow:[[3.45,.6,.12,.05],[CUT,.3,.10,.12]]})
const {actor,clash,cut,miss,shot}=story
export const ren=actor({id:'Ren',look:'shadow',mask:true,x:-400,face:1})
export const oro=actor({id:'Oro',look:'pale',x:400,face:-1,size:1.12,blade:.72,heavy:true})

// They charge. Three fast blows. Both swing for the same moment, and clash makes the blades meet there.
ren.do(0,'run',{loop:true});oro.do(0,'run',{loop:true,from:.3})
ren.swing(1.2,'slash');oro.swing(1.2,'slash');clash(1.2,ren,oro,{from:.05,power:1,push:.3})
oro.swing(1.7,'slash',{lead:.36});ren.swing(1.7,'slash',{lead:.36});clash(1.7,oro,ren,{from:1.3})
ren.swing(2.15,'wide',{lead:.35});oro.swing(2.15,'high',{lead:.36});clash(2.15,ren,oro,{from:1.75})
// Oro leaps, Ren rolls under him, and they change sides.
oro.do(2.55,'run',{loop:true,fade:.16}).swing(3.45,'leap',{lead:.8});ren.do(3.08,'roll',{from:.12,fade:.18})
miss(3.45,oro,ren);oro.at(3.45,-150,2.4).lands(3.5,.7);ren.at(3.9,100,3.1)
ren.do(4.05,'Running Turn 180',{from:.04,about:true,fade:.18});oro.do(3.95,'quickTurn',{about:true,fade:.16})
// Ren drives him back.
ren.swing(4.82,'slash',{lead:.38});oro.swing(4.82,'slash',{lead:.38});clash(4.82,ren,oro,{from:4.3,power:.9,push:.25})
ren.swing(5.26,'wide',{lead:.36});oro.swing(5.26,'slash',{lead:.36});clash(5.26,ren,oro,{from:4.86,power:.7,push:.3})
// The last blade comes down. Ren knocks it aside, steps in and cuts.
oro.swing(PARRY,'slash',{lead:.40,fade:.18});ren.swing(PARRY,'wide',{lead:.36,fade:.18});clash(PARRY,ren,oro,{from:5.4,power:1.1,push:.12})
oro.do(PARRY+.03,'hurtBack',{from:.22,fade:.12,speed:1.1})
ren.swing(CUT,'slash',{lead:.40,speed:1.2,fade:.14});cut(CUT,ren,oro,{from:PARRY+.08,power:1.3,gap:.42,part:.12})
// His body answers in the same moment, he stumbles, his knees give way. Ren holds the end of the cut.
oro.do(CUT+.015,'dieBack',{from:.12,fade:.10,speed:1.05}).push(CUT+.03,CUT+.32,-.45*170)
oro.do(CUT+.34,'Injured Walk Backwards',{from:.10,speed:1.15,fade:.26}).do(CUT+1.30,'dieFront',{from:.50,speed:.80,fade:.35}).do(CUT+2.12,'dieFront',{from:1.16,speed:.02,fade:.3}).lands(CUT+1.78,.7)
ren.do(CUT+.17,'@great sword slash',{from:.88,speed:.10,fade:.10}).do(CUT+1.7,'@great sword slash',{from:.98,speed:.45,fade:.45})

// The camera stays at the side, but it lives: low, close, leaning.
shot(0,'all',{zoom:[1.05,1.6],ground:[800,870],yaw:[9,2],pitch:[-3,6]})
shot(.8,'all',{zoom:[[.8,2.0],[1.2,2.7],[1.5,2.45]],ground:[960,935],pitch:[14,7],roll:[-4,1],yaw:[8,-4]})
shot(1.5,'all',{zoom:[2.3,2.75],ground:[890,930],yaw:[-10,7],pitch:[2,6],roll:[1,-2]})
shot(2.5,'all',{zoom:[[2.5,1.85],[3.4,2.25],[3.85,2.0]],ground:[925,930],pitch:[14,8],yaw:[12,-12],roll:[3,-3]})
shot(3.85,'all',{zoom:[1.7,2.3],ground:[830,890],pitch:[-5,4],yaw:[-10,4]})
shot(4.55,'all',{zoom:[[4.55,2.5],[4.82,3.1],[5.45,2.7]],ground:[895,930],pitch:[8,6],roll:[-3,2],yaw:[8,-6]})
shot(5.45,'Ren.head',{zoom:[8.5,10],level:520,yaw:5,roll:-2,hand:.6})
shot(5.75,'all',{zoom:[[5.75,2.4],[PARRY,3.3],[CUT-.16,3.2]],ground:[930,935],pitch:[9,7],yaw:[7,3],roll:[-4,-1]})
shot(CUT-.16,'all',{zoom:[[CUT-.16,3.5],[CUT,4.1],[CUT+.42,3.4]],ground:[1080,1050],pitch:[7,5],yaw:[-5,2],roll:[3,0]})
shot(CUT+.42,'all',{zoom:[2.4,1.6],ground:[910,830],pitch:[4,-2],yaw:[4,-2],hand:.5})
story.build()
