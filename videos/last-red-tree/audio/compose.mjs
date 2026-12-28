// Original score and field sound for The Last Red Tree. Everything is synthesised here.
// Run from the project root: node videos/last-red-tree/audio/compose.mjs
import {writeFileSync} from 'node:fs'
import {random} from '../../../engine/timeline/index.mjs'
import {cast,footAt,walkAt,cameraAt,ground,gust,project,flight,PLACE,RELEASE} from '../motion.mjs'
const SR=48000,LEN=30,N=SR*LEN,dir='videos/last-red-tree/audio/'
const r=random(77);for(let i=0;i<9;i++)r()
const stem=()=>[new Float32Array(N),new Float32Array(N)]
const hz=m=>440*2**((m-69)/12),lerp=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u))
const swell=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}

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
// Eight-line feedback network with damped highs.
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
function save(name,x){
  const b=Buffer.alloc(44+N*4);let peak=0
  b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22)
  b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40)
  for(const c of x)for(const v of c)peak=Math.max(peak,Math.abs(v))
  const k=.8/peak
  for(let i=0;i<N;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x[c][i]*k+(r()-r())/65536))*32767),44+i*4+c*2)
  writeFileSync(dir+name+'.wav',b);console.log(name,'peak before scaling',peak.toFixed(3))
}

// 96 beats a minute. Two bars to each five-second scene.
const beat=.625,chords=[[38,45,50,54,57,64],[35,42,50,54,57,62],[31,38,47,50,54,59],[30,38,45,50,57,62],[40,47,50,55,59,66],[33,40,45,50,52,57],[35,42,50,54,61,66],[31,38,47,50,54,57],[38,45,50,54,57,62],[37,45,52,57,61,64],[31,43,50,55,59,62],[38,45,50,54,57,62]]
const parts={
  piano(){
    const x=stem(),play=(b,m,d,v)=>piano(x,m,b*beat+(r()-.5)*.012,d*beat,v*(.94+r()*.1))
    chords.forEach((c,bar)=>{
      const b=bar*4
      if(bar<2||bar===6){play(b,c[0],4,.36);play(b+.5,c[1],3.5,.27);play(b+1.5,c[3],2.6,.25);if(bar!==6)play(b+2.5,c[4],1.6,.24)}
      else if(bar<6){play(b,c[0],4,.42);[1,2,3,4,5,4,3].forEach((n,i)=>play(b+.5+i*.5,c[n],1.7,.25+.05*(i%2===0)))}
      else if(bar===7){play(b,c[0],4,.42)}
      else if(bar<11){play(b,c[0],4,.6);play(b,c[0]+12,4,.42);for(let i=1;i<12;i++)play(b+i/3,c[[1,2,3,4,5,4,3,2,3,4,5,4][i]],1.6,.36+.07*(i%3===0));if(bar===10){play(b+2,33,2,.58);play(b+2,45,2,.44)}}
      else{play(b,26,4,.55);c.forEach((m,i)=>play(b+i*.07,m,4,.46));play(b+1.5,69,2.5,.3)}
    })
    for(const [b,m,d,v] of [[.5,78,2,.4],[2.5,76,1.5,.36],[4,74,1.5,.4],[5.5,76,1,.36],[6.5,78,1.5,.4],[8,81,1.5,.48],[9.5,78,1,.42],[10.5,76,1.5,.42],[12,74,1.5,.46],[13.5,76,1,.4],[14.5,69,1.5,.4],[16,78,2,.44],[18,76,1,.38],[19,74,1,.36],[20,76,2,.4],[22,73,2,.36],
      [24.5,78,1.5,.28],[26.5,86,3,.42],[26.5,78,3,.3],[32,81,1.5,.7],[32,69,1.5,.5],[33.5,86,1,.72],[34.5,85,.6,.6],[35,81,1,.62],[36,83,1.5,.7],[36,71,1.5,.48],[37.5,81,1,.62],[38.5,78,1.5,.6],[40,83,1,.72],[40,71,1,.5],[41,86,1,.74],[42,85,1,.7],[43,88,1,.76],[44,90,4,.7],[44,78,4,.5],[45.5,86,2.5,.42],[46.5,93,1.5,.3]])play(b,m,d,v)
    ;[43,47,50,54,57,59,62,66,45,49,52,57,61,64,69,73,76,81].forEach((m,i)=>play(28+i*.217,m,2.2,.24+i*.021))
    return hall(x,.34,2.8)
  },
  strings(){
    const x=stem(),level=t=>.10*swell(t,9,12)+.05*swell(t,14.6,16)+.52*swell(t,17.1,20.1)+.28*swell(t,24.4,27.4)-.42*swell(t,27.8,30)
    chords.forEach((c,bar)=>{if(bar>3){const a=bar*2.5,e=a+2.35;for(const m of [c[0]+(c[0]<36?12:0),c[2],c[3]+12,c[4]+12])strings(x,m,a-.12,e,level)}})
    for(const [m,a,e] of [[74,17.5,19.9],[81,20,22.4],[83,22.5,24.9],[86,25,27.4],[90,27.5,28.7]])strings(x,m,a-.1,e,t=>level(t)*.62)
    return hall(x,.42,3.4)
  },
  magic(){
    const x=stem(),scale=[74,76,78,81,83,86,88,90,93,95,98,100,102]
    bell(x,86,PLACE+.05,.8,.44,2.2);bell(x,93,PLACE+.16,.55,.5,2);bell(x,98,PLACE+.3,.35,.56,1.8)
    for(let i=0;i<30;i++){const u=i/29;bell(x,scale[Math.min(12,Math.floor(u*10+r()*3))],PLACE+.75+2.65*u**.86,.18+.4*u,.3+.4*r(),1.1)}
    for(let t=RELEASE;t<28.8;t+=.15+r()*.2){const cam=cameraAt(t),p=flight(t),q=project(cam,p.x,p.y,p.z);bell(x,scale[3+Math.floor(r()*10)],t,(.14+.2*r())*(1-swell(t,26.5,29)),lerp(.12,.88,q.x/1920),.9)}
    let a=0,b=0 // airy rise into the release
    for(let i=SR*17;i<SR*22;i++){const t=i/SR,g=swell(t,17.2,20)*(1-swell(t,20.1,21.8)),n=r()*2-1;a+=(.05+.32*g)*(n-a);b+=.02*(a-b);const v=(a-b)*g*.05,p=lerp(.6,.25,(t-19.8)/1.6);x[0][i]+=v*Math.sqrt(1-p);x[1][i]+=v*Math.sqrt(p)}
    return hall(x,.6,3.6)
  },
  wind(){
    const x=stem()
    for(let c=0;c<2;c++){
      let a=0,b=0,d=0,e=0,rough=0
      for(let i=0;i<N;i++){
        const t=i/SR,s=c*1.7,g=gust(t)*(.72+.2*Math.sin(t*.83+s)+.13*Math.sin(t*1.91+s*2)),n=r()*2-1
        const f=1-Math.exp(-2*Math.PI*(170+520*g)/SR);a+=f*(n-a);b+=f*(a-b);d+=.0035*(b-d)
        rough+=.0004*((r()*2-1)-rough);e+=.34*(n-e)
        x[c][i]=(b-d)*g*1.5+(n-e)*.018*g*g*(1+30*Math.abs(rough)) // body plus leaf rustle
      }
    }
    return x
  },
  birds(){
    const x=stem()
    const call=(at,pan,kind,gain)=>{
      const base=kind===0?3300:kind===1?2500:4300,notes=kind===0?[[0,.1,1,1.22],[.15,.08,1.25,1.08],[.27,.16,1.1,.92]]:kind===1?[[0,.24,1,1.07],[.32,.32,1.19,1.0]]:[[0,.05,1,1.2],[.085,.05,1.02,1.22],[.17,.05,1.03,1.2],[.255,.05,1.04,1.18],[.34,.09,1.1,.9]]
      const tune=.94+r()*.12
      for(const [o,d,p,q] of notes){
        let ph=0;const s=Math.round((at+o)*SR),n=Math.round(d*SR)
        for(let i=0;i<n&&s+i<N;i++){
          const u=i/n,f=base*tune*lerp(p,q,u)*(1+.018*Math.sin(2*Math.PI*27*i/SR));ph+=2*Math.PI*f/SR
          const v=(Math.sin(ph)+.12*Math.sin(2*ph))*Math.sin(Math.PI*u)**1.4*gain*.12;x[0][s+i]+=v*Math.sqrt(1-pan);x[1][s+i]+=v*Math.sqrt(pan)
        }
      }
    }
    for(const c of [[.7,.25,0,.8],[1.9,.72,1,.6],[2.6,.3,2,.5],[4.1,.62,0,.7],[5.7,.18,1,.55],[7.2,.8,2,.5],[8.8,.4,0,.5],[11.1,.7,1,.4],[13.4,.22,0,.3],[21.4,.3,2,.5],[22.3,.7,0,.65],[23.2,.2,1,.6],[24.1,.55,2,.6],[24.8,.8,0,.7],[25.9,.35,1,.65],[26.8,.65,0,.75],[27.7,.2,2,.55],[28.4,.75,1,.5]])call(...c)
    return hall(x,.75,1.9)
  },
  steps(){
    const x=stem()
    // Each traveller's weight on soft turf: body pitch, grass brightness and loudness.
    const tread={elder:{thud:68,weight:1,grass:.75,bright:2300,scuff:.75},mother:{thud:88,weight:.72,grass:.62,bright:3000,scuff:.42},child:{thud:128,weight:.36,grass:.5,bright:3900,scuff:.3}}
    const place=(t,px,py,H)=>{const q=project(cameraAt(t),px,py,1);return {pan:lerp(.24,.76,q.x/1920),near:Math.min(1.9,q.k)**1.1*lerp(.45,1,(t-1)/5)}}
    const add=(at,seconds,{pan,near},voice)=>{
      const s=Math.round(at*SR),gl=Math.sqrt(1-pan)*near,gr=Math.sqrt(pan)*near
      for(let j=0;j<seconds*SR&&s+j<N;j++){const v=voice(j/SR);x[0][s+j]+=v*gl;x[1][s+j]+=v*gr}
    }
    // Soft low weight: a falling, heavily damped tone with no click at the front.
    const thud=(at,where,f,g)=>{let ph=0;add(at,.16,where,t=>{ph+=2*Math.PI*f*(1+.55*Math.exp(-t/.014))/SR;return Math.sin(ph)*g*(1-Math.exp(-t/.0035))*Math.exp(-t/.034)})}
    // Grass is many tiny blades bending, so it is built from irregular grains.
    const grass=(at,where,seconds,bright,g,peak)=>{
      let lo=0,hi=0,body=0,grain=0;const a=1-Math.exp(-2*Math.PI*bright/SR),c=1-Math.exp(-2*Math.PI*420/SR)
      add(at,seconds,where,t=>{
        if(r()<430/SR)grain=Math.max(grain,.25+.75*r()**2);grain*=.9972
        const n=r()*2-1;lo+=a*(n-lo);hi+=c*(lo-hi);body+=.4*((lo-hi)-body)
        const u=t/seconds,env=(u<peak?(u/peak)**.7:((1-u)/(1-peak))**1.9)
        return body*(.18+grain)*env*g
      })
    }
    for(const p of cast){
      const c=tread[p.id]
      for(const k of [0,1]){
        let last=null
        for(let i=0;i<14.5*480;i++){
          const t=i/480,f=footAt(p,t,k)
          if(last){
            const force=.82+.36*r(),where=place(t,f.x,f.y,p.H)
            const landed=f.planted&&!last.planted
            if(landed){ // heel, then the sole pressing the turf flat
              thud(t,where,c.thud*(.94+.12*r()),.030*c.weight*force)
              grass(t,where,.075,c.bright,.20*c.grass*force,.18)
              grass(t+.055,where,.15,c.bright*.8,.15*c.grass*force,.3)
              if(p.id==='elder'&&k===0){ // staff tip in earth, just after the foot
                const at=t+.045+.02*r();thud(at,where,172,.016*force);add(at,.09,where,u=>(Math.sin(2*Math.PI*415*u)+.5*Math.sin(2*Math.PI*937*u))*.014*force*(1-Math.exp(-u/.0012))*Math.exp(-u/.016));grass(at,where,.05,2600,.06,.2)
              }
            }
            if(f.planted&&last.planted&&last.cycle<p.stance*.86&&f.cycle>=p.stance*.86)grass(t,where,.13,c.bright*1.15,.10*c.scuff*force,.45) // toe push-off
          }
          last=f
        }
      }
      // The last quiet step as the feet come together.
      const t=walkAt(p,0).stop-.04,where=place(t,p.end,ground(p.end),p.H);thud(t,where,c.thud,.018*c.weight);grass(t,where,.16,c.bright*.8,.12*c.grass,.25)
    }
    return x
  }
}
const only=process.argv[2]
for(const [name,make] of Object.entries(parts))if(!only||only===name)save(name,make())
