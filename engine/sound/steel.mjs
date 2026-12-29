// The sound of a sword story, made from the picture: feet, falls, air, blades that ring, kicks, cuts and breath.
//   s.save(dir+'action.wav',swordSound(s,story),.94)
// Real recorded hits are used when assets/sounds/steel/ has WAV files, otherwise the blades are synthesised.
// Everything goes nearly silent just before the great cut (a cut with power 1.2 or more).
import {execFileSync} from 'node:child_process'
import {existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {SR} from './synth.mjs'
import {actionSound} from './action.mjs'
import {ramp} from '../2d/math.mjs'
const STEEL=fileURLToPath(new URL('../../assets/sounds/steel/',import.meta.url)),PI2=Math.PI*2
export const greatCut=story=>{story.build();return story.hits.find(h=>h.kind==='cut'&&h.power>=1.2)}
export function swordSound(s,story,{steps=.8,steel:folder=STEEL,quiet=.55}={}){
  story.build()
  const {put,noise,low,band,r,N}=s,T=story.filmTime,great=greatCut(story),KILL=great?T(great.c):-1,ff=process.env.FFMPEG||'ffmpeg'
  const takes=folder&&existsSync(folder)?readdirSync(folder).filter(f=>/\.wav$/i.test(f)).sort().map(f=>{const b=execFileSync(ff,['-v','error','-i',folder+'/'+f,'-ac','1','-ar',''+SR,'-f','f32le','-'],{maxBuffer:1e8});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}):[]
  // A falling body does not take steps.
  const out=actionSound(s,{...story,build(){},hits:[],landings:story.landings.filter(l=>!/sword death/.test(l.f.parts.findLast(p=>p.at<=l.c)?.clip||''))},{steps}),steel=s.stem(),body=s.stem()
  const panAt=(c,x)=>Math.max(.22,Math.min(.78,story.onScreen(story.cameraAt(c),x,-90).x/1920))
  const lay=(x,a,t,g,pan,rate=1)=>{const gl=Math.sqrt(1-pan)*1.41*g,gr=Math.sqrt(pan)*1.41*g,n=Math.floor(a.length/rate)-2,j0=Math.round(t*SR);for(let i=0;i<n;i++){const j=j0+i;if(j<0||j>=N)continue;const p=i*rate,k=Math.floor(p),v=a[k]+(a[k+1]-a[k])*(p-k);x[0][j]+=v*gl;x[1][j]+=v*gr}}
  // A blade through the air: a low body and a thin edge.
  const air=(t,len,g,pan,lo=240,hi=1500)=>{const a=band(.5),b=band(.35),l=low(4800);put(body,t-len*.75,len,pan,x=>{const u=x/len,e=u<.75?(u/.75)**2.4:((1-u)/.25)**1.5,f=u<.75?lo+(hi-lo)*(u/.75)**1.6:hi*(1-.5*(u-.75)/.25),n=noise();return l(a(n,f)*1.2+b(n,f*2.3)*.35)*e*g})}
  let turn=0
  const clang=(t,p,pan)=>{
    const real=takes.length>0,size=[1,.86,1.12,.94,.8][turn%5]
    if(real){lay(steel,takes[turn*7%takes.length],t,.62+.34*p,pan,.94+.10*r());lay(steel,takes[(turn*7+3)%takes.length],t+.004,.34*p,1-pan,.70+.08*r())} // the slower copy gives weight
    const base=(430+r()*160)*size,m=(real?[1,1.52,2.31,2.76,3.67,5.4]:[1,1.52,2.31,2.76,3.67,4.43,5.40,6.58,7.94,9.7]).map((q,i)=>({f:base*q*(1+(r()-.5)*.03),b:1.0016+.003*r(),a:1/(1+.5*i),d:(.58+.5*p)/(1+.42*i)}))
    put(steel,t+(real?.002:0),2,pan,x=>{let v=0;for(const q of m)v+=q.a*(Math.sin(PI2*q.f*x)+(real?0:.7*Math.sin(PI2*q.f*q.b*x)))*Math.exp(-x/q.d);return v*(real?.035:.1)*(.55+.6*p)*Math.min(1,x*(real?900:2600))})
    if(!real){const c=low(9000),h=low(900);put(steel,t,.05,pan,x=>{const n=c(noise());return (n-h(n))*Math.exp(-x/.0045)*(1.1+.6*p)})}
    const k=low(420);let ph=0;put(body,t,.5,pan,x=>{ph+=PI2*(74+115*Math.exp(-x/.016))/SR;return Math.tanh(Math.sin(ph)*1.6*Math.exp(-x/.085)+k(noise())*2*Math.exp(-x/.02))*(.31+.28*p)});turn++}
  const boom=(t,g,f=40,d=.7)=>{let ph=0;put(body,t,d*5,.5,x=>{ph+=PI2*f*(1+1.5*Math.exp(-x/.05))/SR;return Math.tanh(Math.sin(ph)*1.7)*Math.exp(-x/d)*g*Math.min(1,x*400)})}
  const weight=(t,g,pan)=>{let ph=0;const a=low(620),b=band(.5),c=low(2600);put(body,t,.6,pan,x=>{ph+=PI2*58*(1+1.7*Math.exp(-x/.014))/SR;return Math.tanh(Math.sin(ph)*2*Math.exp(-x/.11)+a(noise())*3*Math.exp(-x/.035)+b(noise(),900)*1.1*Math.exp(-x/.018)+c(noise())*.7*Math.exp(-x/.008))*g})}
  const cloth=(t,g)=>{const a=band(.55),l=low(3400);put(body,t,.22,.5,x=>l(a(noise(),2300-1300*x/.22))*g*Math.exp(-x/.06))}
  const breath=(t,len,g,pan,b0=1)=>{const a=band(.35),b=band(.3),l=low(3000);put(body,t,len,pan,x=>{const u=x/len,n=noise();return l(a(n,620*b0)+.55*b(n,1350*b0))*Math.sin(Math.PI*u**.6)**1.6*g})}
  for(const h of story.hits){
    const t=T(h.c),pan=panAt(h.c,h.p?.[0]??0),p=Math.min(1.1,h.power||.6);if(h===great)continue
    air(t,h.kind==='steel'?.26:.36,h.kind==='miss'?.95:.6,pan,200,h.kind==='kick'?700:1500)
    if(h.kind==='steel'){clang(t,p,pan);if(p>=.9)boom(t,.42*p,43,.38)}
    if(h.kind==='kick'){weight(t,.85,pan);boom(t,.5,44,.4);breath(t+.02,.34,.5,pan,.9)}
    if(h.kind==='cut'){cloth(t,.8);weight(t+.01,.6,pan);boom(t,.55,42,.5)}
  }
  if(great){ // everything stops, two heartbeats, then the blade
    for(const x of [...out,...steel,...body])for(let i=Math.max(0,Math.round((KILL-quiet)*SR));i<KILL*SR&&i<N;i++)x[i]*=1-.86*ramp(i/SR,KILL-quiet,KILL-quiet+.12)
    boom(KILL-.42,.6,46,.10);boom(KILL-.23,.36,54,.08);air(KILL,.34,1.15,.5,260,2300)
    if(takes.length)lay(steel,takes.at(-1),KILL,.40,.5,.72);else{const m=[.62,1.31,2.02,2.9];put(steel,KILL,2.6,.5,x=>m.reduce((v,q,i)=>v+Math.sin(PI2*690*q*x)*Math.exp(-x/(.9/(1+.7*i)))/(1+i),0)*.15*Math.min(1,x*900))}
    cloth(KILL,1.15);weight(KILL+.012,.85,.5);boom(KILL+.01,1,36,1);breath(KILL+.2,.55,.42,panAt(great.c,great.p[0]),.85)
  }
  console.log(story.hits.length+' sword moments, '+(takes.length?takes.length+' real steel recordings':'synthesised steel'))
  s.add(out,s.hall(steel,.16,1.5),1);s.add(out,s.hall(body,.10,1.1),1);return out
}
