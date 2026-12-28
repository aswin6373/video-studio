// Footsteps, blows and wind come from the story. For music that gives goosebumps, put a real track in audio/
// and add it to project.json (docs/sound.md). These drums only hold the place.
import {fileURLToPath} from 'node:url'
import {createSynth} from '../../engine/sound/synth.mjs'
import {actionSound,windSound} from '../../engine/sound/action.mjs'
import {story} from './story.mjs'
const dir=fileURLToPath(new URL('./audio/',import.meta.url)),s=createSynth({seconds:story.length}),at=story.filmTime
const last=at(4.9) // the greatest blow in story.mjs: silence just before, boom on it
s.save(dir+'action.wav',actionSound(s,story));s.save(dir+'wind.wav',windSound(s))
const d=s.stem();for(let t=.4,i=0;t<last-.7;t+=.6,i++)s.taiko(d,t,i%4?.35:.7,i%4?74:58,.4+.05*(i%4))
s.hush(d,last-.5,last);s.boom(d,last,1.1);s.taiko(d,last,1.2,52);s.crash(d,last,.7)
s.save(dir+'drums.wav',s.hall(d,.4,2.6))
