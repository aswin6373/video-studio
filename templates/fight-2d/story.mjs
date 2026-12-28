// What happens. Change names, moves, blows and shots here. Rules: docs/2d.md. Moves: library/moves/README.md
import {createStory} from '../../engine/2d/story.mjs'
import {hilltop} from '../../engine/2d/math.mjs'
export const story=createStory({length:8,ground:hilltop(-420),slow:[[4.9,.35,.12,.10]]})
const {actor,attack,react,shot}=story
export const white=actor({id:'White',look:'white',x:-330,face:1,guard:'calm'})
export const dark=actor({id:'Dark',look:'dark',x:300,face:-1,guard:'boxer',pace:1.08,lean:.05,arms:.8})

// They come together.
white.goTo(0,-120,{then:'guardUp'})
dark.goTo(0,60,{then:'guardUp'})
// Dark opens with a jab that White blocks.
dark.guardUp(1.6)
attack(2.75,dark,'Jab Cross',white,'head',{block:-1})
white.do(2.4,'Right Block',{fade:.25}).guardUp(3.0)
// White answers to the belly and Dark folds.
attack(3.9,white,'Hook Punch',dark,'belly',{power:.6})
react(3.9,dark,'Stomach Hit')
// The great kick, in slow motion.
attack(4.9,white,'Roundhouse Kick',dark,'head',{power:1.2})
react(4.9,dark,'Knocked Out')
white.guardUp(6.0)

shot(0,'all',{zoom:[[0,1.45],[2.2,2.2]],ground:900,yaw:[[0,-10],[2.2,-3]],pitch:4})
shot(2.3,'all',{zoom:[[2.3,2.5],[3.4,2.8]],ground:980,yaw:[[2.3,9],[3.4,4]],pitch:8,roll:[[2.3,-2],[3.4,0]]})
shot(3.5,'all',{zoom:[[3.5,2.2],[4.9,2.7]],ground:1000,yaw:[[3.5,-9],[4.9,5]],pitch:8,roll:[[3.5,2],[4.9,-3]]})
shot(5.12,'all',{zoom:[[5.1,2.2],[8,1.6]],ground:[[5.1,940],[8,880]],yaw:[[5.1,6],[8,-4]],pitch:2})
story.build()
