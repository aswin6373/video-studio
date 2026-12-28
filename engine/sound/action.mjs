// Sound made from what happens in a 2D story, so it always matches the picture:
// footsteps from recorded foot landings, whooshes and hits from strikes, falls, slides and wind.
import {lerp,SR} from './synth.mjs'
import {gust} from '../2d/math.mjs'
export function actionSound(s,story,{steps=1,blows=1}={}){
  story.build()
  const {put,noise,low,band,r}=s,x=s.stem(),at=story.filmTime
  const where=(c,X)=>{const cam=story.cameraAt(c),q=story.onScreen(cam,X,story.ground(X)-60);return {pan:lerp(.2,.8,q.x/1920),near:Math.min(1.25,.55+cam.k*.26)}}
  const whoosh=(t,pan,v,len,f0,f1)=>{const bp=band(.42),lp=low(5200);put(x,t-len*.72,len,pan,s=>{const u=s/len,e=u<.72?(u/.72)**2.2:(Math.max(0,1-u)/.28)**1.6;return lp(bp(noise(),u<.72?lerp(f0,f1,u/.72):lerp(f1,f0*.8,(u-.72)/.28)))*e*v*.42})}
  // A blow on a body: dull weight, the smack of contact, and cloth.
  const thump=(t,pan,p,kick)=>{let ph=0;const f=kick?64:82,a=low(700),b=band(.5),d=low(3600)
    put(x,t,.55,pan,s=>{ph+=2*Math.PI*f*(1+1.5*Math.exp(-s/.013))/SR;return Math.tanh((Math.sin(ph)*1.5*Math.exp(-s/(.06+.07*p))+a(noise())*2.4*Math.exp(-s/.03)+b(noise(),1150)*.9*Math.exp(-s/.014)+d(noise())*.6*Math.exp(-s/.007))*(.7+p))*(.28+.26*p)*Math.min(1,s/.0006)})}
  const parry=(t,pan)=>{let ph=0;const b=band(.32),d=low(4200),q=.9+.25*r();put(x,t,.22,pan,s=>{ph+=2*Math.PI*150*q*(1+.7*Math.exp(-s/.008))/SR;return (Math.sin(ph)*.7*Math.exp(-s/.03)+b(noise(),1700*q)*.9*Math.exp(-s/.017)+d(noise())*.7*Math.exp(-s/.006))*.30})}
  const turf=(t,pan,v,len=.16,bright=2600)=>{const h=low(420),l=low(bright);let g=0;put(x,t,len,pan,s=>{if(r()<520/SR)g=Math.max(g,.3+.7*r()**2);g*=.9972;const n=l(noise()),u=s/len;return (n-h(n))*(.22+g)*(u<.12?u/.12:(Math.max(0,1-u)/.88)**1.8)*v*.55})}
  const foot=(t,pan,v)=>{let ph=0;put(x,t,.14,pan,s=>{ph+=2*Math.PI*74*(1+.5*Math.exp(-s/.012))/SR;return Math.sin(ph)*Math.exp(-s/.028)*Math.min(1,s/.003)*v*.12});turf(t,pan,v*.5)}
  for(const e of story.hits){
    const t=at(e.c),{pan,near}=where(e.c,story.contact(e)[0]),p=e.power
    whoosh(t,pan,blows*(e.kick?.85:.55)*near*(e.miss?1.35:.85),e.kick?.34:.22,e.kick?260:480,e.kick?1500:2300)
    if(e.block)parry(t,pan);if(p){thump(t,pan,blows*Math.min(1.3,p),e.kick);if(p>.8){thump(t+.018,1-pan,.8*blows,true);turf(t+.05,pan,.6,.5,3400)}}
  }
  // A walking heel lands a touch before the sole is flat, then the sole rolls down. Heavier people sound heavier.
  const last={};let count=0
  for(const l of story.landings){
    if(l.c-(last[l.f.id]??-1)<.13)continue;last[l.f.id]=l.c
    const walking=l.f.parts.findLast(p=>p.at<=l.c)?.clip==='Walking',t=at(l.c)-(walking?.055:.012);if(t<.15||t>s.seconds-.1)continue
    const {pan,near}=where(l.c,l.x),weight=(l.f.H/170)*(l.f.weight??1),v=steps*weight*(walking?.8+.15*r():near*(.35+.75*l.force));foot(t,pan,v);if(walking)turf(t+.07,pan,v*.35,.15,2000);count++
  }
  for(const l of story.falls){const t=at(l.c),{pan}=where(l.c,story.solve(l.c)[l.f.id].hip[0]);thump(t,pan,l.force,true);thump(t+.09,pan,l.force*.45,true);turf(t,pan,l.force*1.1,.6,2600)}
  for(const {a,b,f} of story.skids){const {pan}=where(a,story.solve(a)[f.id].hip[0]);turf(at(a),pan,.6,at(b)-at(a)+.15,1800)}
  console.log(count+' footsteps, '+story.hits.length+' blows');return s.hall(x,.10,1.1)
}
export function windSound(s){
  const x=s.stem();for(let c=0;c<2;c++){let a=0,b=0,d=0,e=0;for(let i=0;i<s.N;i++){const t=i/SR,g=gust(t)*(.7+.22*Math.sin(t*.83+c*1.7)+.13*Math.sin(t*1.9+c*3)),n=s.noise(),f=1-Math.exp(-2*Math.PI*(170+520*g)/SR);a+=f*(n-a);b+=f*(a-b);d+=.0035*(b-d);e+=.34*(n-e);x[c][i]=(b-d)*g*1.5+(n-e)*.016*g*g}}return x
}
