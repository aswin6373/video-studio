// The notes below are written for this story: the warm chord lands on MEET. Move notes when your key moments move.
// Gentle piano and strings under real footsteps. Swap the music for a real track when you have one (docs/sound.md).
import {fileURLToPath} from 'node:url'
import {createSynth} from '../../engine/sound/synth.mjs'
import {actionSound,windSound} from '../../engine/sound/action.mjs'
import {story,MEET} from './story.mjs'
const dir=fileURLToPath(new URL('./audio/',import.meta.url)),s=createSynth({seconds:story.length})
s.save(dir+'action.wav',actionSound(s,story));s.save(dir+'wind.wav',windSound(s))
const m=s.stem();for(const [t,n,v] of [[.4,57,.4],[.4,69,.45],[1.4,72,.4],[2.4,76,.5],[3.4,53,.4],[3.4,72,.45],[4.6,48,.5],[4.6,76,.6],[5.4,79,.5],[6.2,84,.55],[7.2,55,.4],[7.2,74,.45],[8.2,48,.4],[8.2,72,.4]])s.piano(m,n,t+(t>=4.6?MEET-4.6:0),1.4,v)
for(const [t,e,n] of [[MEET-2.6,MEET,57],[MEET-2.6,MEET,60],[MEET,MEET+2.6,48],[MEET,MEET+2.6,64],[MEET,MEET+2.6,67],[MEET+2.6,story.length-.8,55],[MEET+2.6,story.length-.8,60]])s.strings(m,n,t,e,()=>.6)
s.save(dir+'music.wav',s.hall(m,.4,3))
