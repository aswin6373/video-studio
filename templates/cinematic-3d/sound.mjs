// Rain, a passing bus and a slow chord. Keep PASS equal to film.mjs. Swap the music for a real track when you have one.
import {fileURLToPath} from 'node:url'
import {createSynth,SR,lerp} from '../../engine/sound/synth.mjs'
const dir=fileURLToPath(new URL('./audio/',import.meta.url)),s=createSynth({seconds:8}),PASS=6.5,CAMERA=13
const rain=s.stem();for(const pan of [.1,.9]){const a=s.low(6500),b=s.low(500);let drop=0;s.put(rain,0,8,pan,()=>{const n=s.noise();if(s.r()<260/SR)drop=s.r();drop*=.985;return (a(n)-b(n))*(.10+drop*.5)})}
s.save(dir+'rain.wav',rain)
// Louder and higher as it comes near, lower as it leaves.
const bus=s.stem();{const near=t=>1/(1+((9*(t-PASS)-CAMERA)/7)**2);for(const side of [0,1]){let p=0;const l=s.low(260),w=s.low(2600);s.put(bus,0,8,side?.85:.15,t=>{const v=Math.sign(CAMERA-9*(t-PASS))*(1-near(t)),f=46*(1+.03*v);p+=2*Math.PI*f/SR;const pan=lerp(.75,.25,(t-PASS)/2),g=side?pan:1-pan
  return (l(Math.tanh(2.4*Math.sin(p)+1.2*Math.sin(p*2.02)+.8*Math.sin(p*3.01)))*.8+w(s.noise())*.55*near(t))*near(t)**.8*g})}}
s.save(dir+'bus.wav',bus)
const m=s.stem();for(const [a,b,...n] of [[.2,4,45,52,57,60],[4,7.4,41,53,57,64]])for(const k of n)s.strings(m,k,a,b,()=>.55);for(const [t,k] of [[.5,69],[2,72],[3.2,76],[4.2,77],[5.6,72]])s.piano(m,k,t,1.6,.42)
s.save(dir+'music.wav',s.hall(m,.5,3.4))
