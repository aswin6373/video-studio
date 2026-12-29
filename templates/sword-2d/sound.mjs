// Steel, steps and breath come from the story. The drums only hold the place of a real track (docs/sound.md).
import {fileURLToPath} from 'node:url'
import {createSynth} from '../../engine/sound/synth.mjs'
import {windSound} from '../../engine/sound/action.mjs'
import {swordSound} from '../../engine/sound/steel.mjs'
import {story,CUT} from './story.mjs'
const dir=fileURLToPath(new URL('./audio/',import.meta.url)),s=createSynth({seconds:story.length,seed:31}),kill=story.filmTime(CUT)
s.save(dir+'action.wav',swordSound(s,story),.94);s.save(dir+'wind.wav',windSound(s))
const d=s.stem();for(let t=.3,i=0;t<kill-.8;t+=.5,i++)s.taiko(d,t,i%4?.35:.7,i%4?74:58,.4+.05*(i%4))
s.hush(d,kill-.6,kill);s.boom(d,kill,1);s.taiko(d,kill,1.1,52)
s.save(dir+'drums.wav',s.hall(d,.4,2.6))
