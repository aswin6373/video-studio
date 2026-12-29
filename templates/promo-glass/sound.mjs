// Interface sounds timed from cues.mjs, and a quiet chord that only holds the place of real music (docs/sound.md).
import {fileURLToPath} from 'node:url'
import {createSynth} from '../../engine/sound/synth.mjs'
import {uiSounds} from '../../engine/sound/ui.mjs'
import {stormTimes} from '../../engine/glass/index.mjs'
import * as Q from './cues.mjs'
const dir=fileURLToPath(new URL('./audio/',import.meta.url)),s=createSynth({seconds:Q.seconds,seed:3197}),ui=uiSounds(s)
stormTimes(Q.messages.length).forEach((at,i)=>i<6?ui.notice(at+.04,{pan:.5+(i%2?-.3:.3)*Math.min(1,i),level:i?.17:.36,full:!i}):ui.press(at+.03,.08,.2+.6*(i%3)/2,302+i*19))
ui.whoosh(Q.clear-.05,.75,.13,true);ui.drop(Q.clear+.2,.7)
ui.whoosh(Q.chat-.1,.9,.11,true);ui.drop(Q.chat,.9);ui.notice(Q.chat+.4,{pan:.65,full:true})
ui.press(Q.tap,.16,.6);ui.whoosh(Q.open,.6,.07);for(const l of Q.lines.slice(1))ui.notice(l.at,{pan:l.me?.6:.4,level:.17,full:l.me})
ui.whoosh(Q.end-.45,.8,.1);ui.hush(Q.end-.22,Q.end);ui.drop(Q.end,1)
s.save(dir+'interface.wav',ui.mix(),.73)
const m=s.stem()
for(const [a,b,...n] of [[0,3.8,45,52,60],[3.9,7,41,53,57,64],[7.2,9.6,48,55,64,71]])for(const k of n)s.strings(m,k,a,b,()=>.5)
for(const [t,k] of [[.2,69],[1.2,72],[2.3,76],[4,77],[5,76],[6,72],[7.2,79]])s.piano(m,k,t,1.4,.4)
s.save(dir+'music.wav',s.hall(m,.45,3))
