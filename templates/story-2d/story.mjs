// A grandparent and a child meet near the old tree and hold hands. Rules: docs/2d.md
import {createStory} from '../../engine/2d/story.mjs'
import {hilltop} from '../../engine/2d/math.mjs'
export const story=createStory({length:10,ground:hilltop(-420)})
const {actor,shot,holdHands}=story
// Each person walks in their own way.
export const elder=actor({id:'Elder',look:'elder',x:-120,face:1,pace:.72,stride:.80,lean:.14,arms:.6,crouch:.02,weight:1.1})
export const child=actor({id:'Child',look:'child',x:420,face:-1,size:.62,pace:1.18,stride:.95,arms:1.25,weight:.7})
export const TREE=-420
export const MEET=4.6 // hands meet. The music in sound.mjs follows this moment
elder.goTo(.3,60)
child.goTo(.2,150)
holdHands(elder,child,MEET,{until:7.4})
shot(0,'all',{zoom:[[0,1.35],[4,2.2]],ground:900,yaw:[[0,-6],[4,-2]],pitch:2})
shot(4.1,'all',{zoom:[[4.1,2.9],[7,3.3]],ground:1010,yaw:[[4.1,5],[7,1]],pitch:6})
shot(7.1,'all',{zoom:[[7.1,2.3],[10,1.3]],ground:[[7.1,930],[10,860]],yaw:[[7.1,3],[10,-4]]})
story.build()
