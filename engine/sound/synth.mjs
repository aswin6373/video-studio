// Small offline synthesiser. A sound script makes stems with it and saves WAV files. All output is original.
// const s=createSynth({seconds:8}); const x=s.stem(); s.taiko(x,2,1); s.save('videos/id/audio/drums.wav',x)
// Instruments: piano strings bell taiko rim boom crash reverse riser brass spic. Pitches are MIDI numbers (69 = A4).
import {writeFileSync} from 'node:fs'
import {random} from '../timeline/index.mjs'
export const SR=48000
export const lerp=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),hz=m=>440*2**((m-69)/12)
const swell=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
export function createSynth({seconds,seed=77}){
  const N=Math.round(SR*seconds)
  const r=random(seed);for(let i=0;i<9;i++)r()
  const stem=()=>[new Float32Array(N),new Float32Array(N)]
  function piano(out,m,at,dur,vel){
    const f=hz(m),pan=lerp(.36,.64,(m-36)/55),start=Math.round(at*SR)
    const body=5.2*2**(-(m-48)/21),B=.00011*2**((m-60)/14),top=1500+6200*vel
    for(let n=1;n<=26;n++){
      const fn=n*f*Math.sqrt(1+B*n*n);if(fn>10500)break
      const amp=vel*.19*Math.abs(Math.sin(Math.PI*n*.121))/.37*n**-1.12*Math.exp(-fn/top)
      if(amp<1e-5)continue
      const tau=body/(1+.32*n**1.05)
      for(const s of [-1,1]){
        const w=2*Math.PI*fn*(1+s*.00022)/SR,k=2*Math.cos(w),p=r()*.4
        let y1=Math.sin(p-w),y2=Math.sin(p-2*w)
        const fast=Math.exp(-1/(tau*.32*SR)),slow=Math.exp(-1/(tau*1.5*SR)),damp=Math.exp(-1/(.17*SR))
        let a=amp*.62,b=amp*.38,e=1
        const release=Math.round(dur*SR),gl=Math.sqrt(1-pan)*(s<0?1.12:.88),gr=Math.sqrt(pan)*(s<0?.88:1.12)
        for(let i=0;i<release+SR*.7;i++){
          const j=start+i;if(j>=N)break
          const y=k*y1-y2;y2=y1;y1=y
          a*=fast;b*=slow;if(i>release)e*=damp
          const v=y*(a+b)*e*Math.min(1,i/(60+90*(1-vel)))*.5
          out[0][j]+=v*gl;out[1][j]+=v*gr
        }
      }
    }
    let low=0 // felt hammer
    for(let i=0;i<SR*.05;i++){const j=start+i;if(j>=N)break;low+=.055*((r()*2-1)-low);const v=low*vel*.1*Math.exp(-i/(SR*.009));out[0][j]+=v;out[1][j]+=v}
  }
  function strings(out,m,at,end,level){
    const f=hz(m),a=Math.round(at*SR),b=Math.min(N,Math.round((end+1.6)*SR))
    for(let voice=0;voice<4;voice++){
      const pan=.18+.64*voice/3,det=1+(voice-1.5)*.0019,rate=4.6+voice*.31,ph=r()*7,gl=Math.sqrt(1-pan),gr=Math.sqrt(pan)
      let phase=r(),lp=0,lp2=0
      for(let i=a;i<b;i++){
        const t=i/SR,vib=1+.0028*Math.sin(2*Math.PI*rate*t+ph)*swell(t,at+.4,at+1.6)
        const inc=f*det*vib/SR;phase+=inc;if(phase>1)phase-=1
        let saw=2*phase-1 // band-limited step
        if(phase<inc){const x=phase/inc;saw-=x+x-x*x-1}else if(phase>1-inc){const x=(phase-1)/inc;saw-=x*x+x+x+1}
        const env=swell(t,at,at+.95)*(1-swell(t,end,end+1.5)),g=level(t)
        const cut=1-Math.exp(-2*Math.PI*Math.min(5200,(500+2500*g)*(.7+f/900))/SR)
        lp+=cut*(saw-lp);lp2+=cut*(lp-lp2)
        const v=lp2*env*g*.032;out[0][i]+=v*gl;out[1][i]+=v*gr
      }
    }
  }
  function bell(out,m,at,vel,pan,ring=1.5){
    const f=hz(m),s=Math.round(at*SR)
    for(const [q,a,d] of [[1,1,1],[2.004,.32,.6],[3.01,.17,.34],[5.42,.08,.16]]){
      if(f*q>14000)continue
      for(let i=0;i<SR*ring*3;i++){
        const j=s+i;if(j>=N)break
        const v=Math.sin(2*Math.PI*f*q*i/SR)*a*vel*.06*Math.exp(-i/(SR*ring*d*.55))*Math.min(1,i/90)
        out[0][j]+=v*Math.sqrt(1-pan);out[1][j]+=v*Math.sqrt(pan)
      }
    }
  }
  function hall(x,wet,time=2.9){
    const D=[1423,1777,2137,2539,2917,3319,3697,4177],buf=D.map(d=>new Float32Array(d)),at=D.map(()=>0),low=D.map(()=>0)
    const g=D.map(d=>10**(-3*d/(time*SR))),pre=Math.round(.024*SR),y=stem()
    for(let i=0;i<N;i++){
      const l=i>=pre?x[0][i-pre]:0,q=i>=pre?x[1][i-pre]:0
      let sum=0;const v=[]
      for(let k=0;k<8;k++){const s=buf[k][at[k]];low[k]+=.42*(s-low[k]);v[k]=low[k]*g[k];sum+=v[k]}
      for(let k=0;k<8;k++){buf[k][at[k]]=v[k]-sum*.25+(k%2?q:l)*.5;at[k]=(at[k]+1)%D[k]}
      y[0][i]=x[0][i]+wet*(v[0]+v[2]-v[4]+v[6]);y[1][i]=x[1][i]+wet*(v[1]+v[3]-v[5]+v[7])
    }
    return y
  }
  const put=(x,at,dur,pan,voice)=>{pan=Math.max(0,Math.min(1,pan));const s=Math.round(at*SR),gl=Math.sqrt(1-pan)*1.41,gr=Math.sqrt(pan)*1.41;for(let i=0;i<dur*SR;i++){const j=s+i;if(j<0)continue;if(j>=N)break;const v=voice(i/SR);x[0][j]+=v*gl;x[1][j]+=v*gr}}
  const noise=()=>r()*2-1
  const low=f=>{let y=0;const a=1-Math.exp(-2*Math.PI*f/SR);return v=>y+=a*(v-y)}
  const band=(q=.7)=>{let a=0,b=0;return (v,f)=>{const g=2*Math.sin(Math.PI*Math.min(f,9000)/SR);a+=g*b;const h=v-a-q*b;b+=g*h;return b}} // sweepable
  // Great war drum: skin slap, falling body, long shell.
  function taiko(x,at,vel=1,f=62,pan=.5){
    let ph=0;const lp=low(900+2600*vel),bp=band(.5)
    put(x,at,1.5,pan,t=>{ph+=2*Math.PI*f*(1+.9*Math.exp(-t/.018)+.12*Math.exp(-t/.12))/SR
      const body=Math.sin(ph)*Math.exp(-t/(.20+.16*vel))+.35*Math.sin(ph*1.59)*Math.exp(-t/.09)+.18*Math.sin(ph*2.3)*Math.exp(-t/.05)
      return Math.tanh((body*1.5+lp(noise())*Math.exp(-t/.012)*1.1+bp(noise(),340)*Math.exp(-t/.06)*.35)*(.5+vel))*vel*.34*Math.min(1,t/.0008)})
  }
  function rim(x,at,vel,pan){const bp=band(.35),q=1500+r()*300;put(x,at,.12,pan,t=>(bp(noise(),q)*1.1+Math.sin(2*Math.PI*790*t)*.35)*Math.exp(-t/.018)*vel*.22)}
  function boom(x,at,vel=1,f=38){let ph=0;const lp=low(240);put(x,at,3.2,.5,t=>{ph+=2*Math.PI*f*(1+1.9*Math.exp(-t/.045))/SR;return Math.tanh((Math.sin(ph)*1.8*Math.exp(-t/.75)+lp(noise())*2.2*Math.exp(-t/.16))*vel)*.46*vel*Math.min(1,t/.0015)})}
  function crash(x,at,vel=1,len=2.6){for(const pan of [.12,.88]){let hp=0;const lp=low(9500);put(x,at,len*1.6,pan,t=>{const n=noise();hp+=.42*(n-hp);return lp(n-hp)*Math.exp(-t/(len*.32))*vel*.085*Math.min(1,t/.002)})}}
  // Sucks the air in and stops dead on the blow.
  function reverse(x,at,len,vel){for(const pan of [.2,.8]){let hp=0;put(x,at-len,len,pan,t=>{const u=t/len,n=noise();hp+=(.5-.3*u)*(n-hp);return (n-hp)*u**3.4*vel*.13})}}
  function riser(x,a,b,vel,from=38,to=62){
    const L=b-a;for(const [d,pan] of [[-.004,.2],[.004,.8],[0,.5]]){let p=r(),q=r();const f1=low(1),bp=band(.28);let y=0,z=0
      put(x,a,L,pan,t=>{const u=t/L,f=hz(from+(to-from)*u**1.6)*(1+d);p=(p+f/SR)%1;q=(q+f*1.5/SR)%1
        const cut=1-Math.exp(-2*Math.PI*(180+3600*u*u)/SR),pulse=.55+.45*Math.sin(2*Math.PI*(3+13*u*u)*t);y+=cut*((2*p-1)+(2*q-1)*.6-y);z+=cut*(y-z)
        return (z*.10*pulse+bp(noise(),300+5200*u*u)*.10*u)*u**1.7*vel*Math.min(1,(L-t)/.01)})}
  }
  // Low brass: stacked reeds whose brightness opens with the breath.
  function brass(x,m,at,dur,vel,bite=1){
    for(const [k,oct] of [[0,0],[1,0],[2,0],[3,-12]]){
      const f=hz(m+oct)*(1+(k-1)*.0035),pan=.24+.17*k;let p=r(),y=0,z=0,w=0
      put(x,at,dur+.5,pan,t=>{const e=Math.min(1,t/.028)*(t<dur?1-.28*Math.min(1,t/.5):.72*Math.exp(-(t-dur)/.13)),vib=1+.004*Math.sin(2*Math.PI*5.1*t+k)*Math.min(1,t/.5)
        p=(p+f*vib/SR)%1;const cut=1-Math.exp(-2*Math.PI*(200+vel*bite*3300*e*(.45+.55*Math.exp(-t/.22)))/SR);const s=Math.tanh((2*p-1)*1.6);y+=cut*(s-y);z+=cut*(y-z);w+=.004*(z-w);return (z-w)*e*vel*.085})
    }
  }
  function spic(x,m,at,vel,pan){const f=hz(m);for(const d of [-.0045,.0045]){let p=r(),y=0,z=0;put(x,at,.26,pan+d*30,t=>{p=(p+f*(1+d)/SR)%1;const c=1-Math.exp(-2*Math.PI*(700+4200*vel*Math.exp(-t/.05))/SR);y+=c*((2*p-1)+noise()*.12*Math.exp(-t/.02)-y);z+=c*(y-z);return z*Math.min(1,t/.004)*Math.exp(-t/.075)*vel*.085})}}

  // Adds b to a.
  const add=(a,b,gain=1)=>{for(let c=0;c<2;c++)for(let i=0;i<N;i++)a[c][i]+=b[c][i]*gain;return a}
  // Fades everything to `depth` between a and b. Use it for near silence before a great blow.
  const hush=(x,a,b,depth=.05,edge=.08)=>{for(const c of x)for(let i=Math.max(0,Math.round(a*SR));i<Math.min(N,b*SR);i++)c[i]*=lerp(1,depth,(i/SR-a)/edge);return x}
  function save(file,x,peak=.8){
    const b=Buffer.alloc(44+N*4);let top=1e-9;for(const c of x)for(const v of c){if(!Number.isFinite(v))throw Error('Broken sound in '+file);top=Math.max(top,Math.abs(v))}
    b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22)
    b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40)
    const k=peak/top;for(let i=0;i<N;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x[c][i]*k+(r()-r())/65536))*32767),44+i*4+c*2)
    writeFileSync(file,b);console.log('Saved '+file)
  }
  return {seconds,N,r,stem,put,noise,low,band,hall,piano,strings,bell,taiko,rim,boom,crash,reverse,riser,brass,spic,add,hush,save}
}
