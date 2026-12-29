// Soft interface sounds for ads: messages arriving, touches, things flying past and weight on a cut.
//   const s=createSynth({seconds:10}),ui=uiSounds(s); ui.notice(1.2); ui.whoosh(2,.7); ui.drop(3); s.save(file,ui.mix(),.73)
import {smooth} from '../timeline/index.mjs'
import {SR} from './synth.mjs'
export function uiSounds(s){
  const fx=s.stem(),tau=2*Math.PI,env=(t,life)=>Math.min(1,t/.003)*Math.exp(-t/life),quiet=[]
  const glass=(at,f,level=.12,pan=.5,life=.13)=>s.put(fx,at,life*8,pan,t=>{const p=tau*f*t*(1+.045*Math.exp(-t/.023));return level*env(t,life)*(.78*Math.sin(p)+.21*Math.sin(p*2.003)*Math.exp(-t*9)+.08*Math.sin(3.8*p)*Math.exp(-t*18))})
  const press=(at,level=.15,pan=.5,f=430)=>{const bp=s.band(.62);s.put(fx,at,.13,pan,t=>level*(.25*bp(s.noise(),1880)*env(t,.005)+Math.sin(tau*f*t*(1+.44*Math.exp(-100*t)))*env(t,.014)))}
  // A message lands. full adds the second, higher note.
  const notice=(at,{pan=.5,level=.18,full=false}={})=>{press(at,.32*level,pan,237);glass(at+.01,659.25,level*.62,pan,.095);if(full)glass(at+.106,987.77,level*.68,pan,.183)}
  // Air. It travels from left to right, or back with flip.
  const whoosh=(at,len=.7,level=.09,flip=false)=>{for(const st of [0,1]){const b=s.band(.55),f=s.low(230),hp=s.low(2100);s.put(fx,at,len,st?.88:.12,t=>{const u=t/len,v=flip?1-u:u,n=s.noise();return level*(.47*b(n,240+v*v*1530)+1.9*f(n)+.071*(n-hp(n)))*Math.sin(Math.PI*u)**3*(st?.18+v:1.18-v)})}}
  const drop=(at,level=1)=>{s.boom(fx,at,level*.73,49);press(at,.11*level,.5,108);whoosh(at-.07,.65,.062*level)}
  // Near silence between a and b, just before a great moment.
  const hush=(a,b)=>quiet.push([a,b])
  const mix=()=>{const wet=s.hall(fx,.139,1.23);for(const ch of wet)for(let i=0;i<ch.length;i++){let q=1;for(const [a,b] of quiet)q*=1-.995*smooth((i/SR-a)/.08)*smooth((b-i/SR)/.096);ch[i]=Math.tanh(1.53*ch[i])*q}return wet}
  return {glass,press,notice,whoosh,drop,hush,mix}
}
