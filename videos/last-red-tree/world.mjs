import {random} from '../../engine/timeline/index.mjs'
import {curve,ridge,knoll,ground,wind,mix,ramp,smooth,clamp,bloomTime} from './motion.mjs'
import {tone,rgba,dab,glow,brush,sheet} from './paint.mjs'

const wave=(...a)=>x=>a.reduce((s,[h,f,p])=>s+h*Math.sin(x*f+p),0)
// Author space matches the closing frame: origin at screen centre, scaled by depth.
const roll=(keys,w=()=>0)=>{const c=curve(keys);return x=>c(x)+w(x)}
export const hills={
  peaks:{z:9,crest:roll([[-1700,-40],[-1250,-150],[-1010,-70],[-800,-48],[-560,-128],[-330,-196],[-300,-196],[-90,-140],[60,-105],[260,-112],[420,-196],[540,-268],[575,-277],[620,-262],[760,-198],[930,-140],[1150,-70],[1700,-30]],wave([1.6,.05,0],[1.1,.11,2]))},
  shoulder:{z:6,crest:roll([[-1700,10],[-1300,-36],[-1000,20],[-700,-22],[-420,-52],[-120,12],[80,-60],[235,-168],[300,-164],[420,-92],[700,-20],[1000,-82],[1300,-30],[1700,10]],wave([1.5,.04,1],[1,.09,0]))},
  far:{z:3.8,crest:roll([[-1900,40],[-1400,-28],[-1000,16],[-720,-28],[-420,2],[-120,52],[150,64],[420,36],[700,-2],[960,-58],[1300,-86],[1800,-20]],wave([2,.022,0]))},
  middle:{z:2.3,crest:roll([[-2100,30],[-1600,64],[-1200,20],[-860,48],[-560,-6],[-260,48],[40,108],[330,142],[620,104],[900,26],[1200,-20],[1900,20]],wave([2,.018,2]))},
  ridge:{z:1,crest:ridge},
  knoll:{z:1,crest:knoll},
  roll:{z:.8,crest:roll([[-4200,300],[-3500,205],[-2900,330],[-2350,215],[-1900,338],[-1420,232],[-1140,298],[-930,268],[-730,234],[-500,272],[-220,382],[20,488],[300,560],[700,620],[1600,700]])},
  fore:{z:.6,crest:roll([[-4400,500],[-3500,470],[-2950,560],[-2300,505],[-1700,590],[-1250,500],[-930,470],[-700,520],[-430,600],[-100,660],[350,660],[680,590],[930,500],[1130,470],[1700,520]])},
  swell:{z:.74,crest:roll([[-3200,520],[-2600,430],[-2100,560],[-1500,520],[-800,640],[-420,560],[-150,404],[60,362],[260,372],[430,352],[640,268],[860,196],[1040,182],[1400,214],[2200,300]])}
}
const palettes={
  peaks:['#2f74d6','#2461c2','#1f58ba','#2a6fce'],
  shoulder:['#2160c4','#1a4dab','#1a4cab','#2260c0'],
  far:['#1a4fae','#15409a','#133a90','#1a4da8'],
  middle:['#143d96','#0e2d7c','#0b2468','#0d2a72'],
  ridge:['#2c70d8','#1e55bb','#143f98','#0c2a72'],
  knoll:['#f4474a','#d92a40','#aa1a3a','#74123a'],
  roll:['#ff5a50','#ee3340','#c41e3a','#8a1238'],
  swell:['#ff5148','#e42c3e','#b91b39','#7c1038']
}
palettes.fore=['#15317f','#0d2264','#09194e','#071340']
const dormant={
  knoll:['#b53050','#92254a','#6c1c46','#481643'],
  roll:['#d63a4b','#b72843','#90203f','#5e163e'],
  swell:['#cf3549','#ad2542','#861c3f','#58153d']
}
const strokes={}
for(const [i,name] of Object.keys(hills).entries()){
  const r=random(700+i*31)
  for(let k=0;k<6;k++)r()
  strokes[name]=Array.from({length:150},()=>({x:-4300+r()*6600,d:r(),w:90+r()*230,h:5+r()*17,a:.05+r()*.12,lit:r()<.52}))
}
export function drawHill(g,name,[xa,xb],bottom,season=0,detail=1){
  const {crest}=hills[name],step=Math.max(2.5,(xb-xa)/230)
  let c=palettes[name]
  if(dormant[name])c=c.map((v,i)=>tone(dormant[name][i],v,season))
  const start=Math.floor(xa/step)*step-step,xs=[],ys=[]
  for(let x=start;x<=xb+step*2;x+=step){xs.push(x);ys.push(crest(x))}
  const depth=name==='peaks'?230:name==='shoulder'?200:name==='ridge'||name==='knoll'?300:350
  const n=34,phase=name.length*1.7
  const trace=i=>{
    const u=i/n,d=depth*u**1.35
    g.beginPath();g.moveTo(xs[0],bottom)
    for(let j=0;j<xs.length;j++)g.lineTo(xs[j],ys[j]+d*(1+.2*Math.sin(xs[j]*.0046+phase)*u+.09*Math.sin(xs[j]*.0113+phase*2+u*2)))
    g.lineTo(xs.at(-1),bottom);g.closePath()
  }
  for(let i=0;i<=n;i++){
    const u=i/n*3,k=Math.min(2,Math.floor(u))
    trace(i);g.fillStyle=rgba(tone(c[k],c[k+1],u-k));g.fill()
  }
  g.save();trace(0);g.clip()
  for(const s of strokes[name]){
    if(s.x+s.w<xa||s.x-s.w>xb)continue
    const y=crest(s.x)+10+s.d*depth*.95,a=Math.atan2(crest(s.x+24)-crest(s.x-24),48)*(1-s.d*.35)
    dab(g,s.lit?String(palettes[name][0]):String(palettes[name][3]),s.x,y,s.w,s.h,s.a*detail*(dormant[name]&&s.lit?.35+.65*season:1),a)
  }
  g.restore()
}

// Cumulus painted as one mass: many overlapping billows whose lit edges melt into the body.
function cloud(seed,w,h,masses,{light='#a5e4fc',body='#4aa9ec',shade='#2688dd'}={}){
  const c=sheet(w,h),g=c.getContext('2d'),r=random(seed)
  for(let i=0;i<6;i++)r()
  const puffs=[]
  for(const [x,y,q] of masses){
    puffs.push([x,y,q,0])
    const n=4+Math.floor(q/42)
    for(let i=0;i<n;i++){const a=-Math.PI*1.02+i/(n-1)*Math.PI*1.04+(r()-.5)*.22,s=q*(.3+r()*.24);puffs.push([x+Math.cos(a)*(q-s*.42),y+Math.sin(a)*(q-s*.42),s,1])}
  }
  puffs.sort((a,b)=>(a[1]-a[2]*.4)-(b[1]-b[2]*.4))
  for(const [x,y,q,small] of puffs){
    const l=g.createRadialGradient(x-q*.42,y+q*.62,q*.1,x-q*.42,y+q*.62,q*1.74)
    l.addColorStop(0,rgba(shade,.0));l.addColorStop(.38,rgba(body,small?.25:.5));l.addColorStop(.66,rgba(tone(body,light,.35),.9));l.addColorStop(.86,rgba(tone(body,light,.72),1));l.addColorStop(1,rgba(light,1))
    // Opaque base first, so sky never shows through between billows.
    g.fillStyle=rgba(tone(shade,body,clamp(1.1-y/h)));g.beginPath();g.arc(x,y,q,0,7);g.fill()
    g.fillStyle=l;g.fill()
  }
  g.globalCompositeOperation='source-atop'
  for(let i=0;i<90;i++){const [x,y,q]=puffs[Math.floor(r()*puffs.length)],up=r();dab(g,up<.5?body:up<.75?shade:light,x+(r()-.75)*q,y+(r()*.9)*q,q*(.5+r()*.5),q*(.2+r()*.25),.22,-.4+r()*.5)}
  g.globalCompositeOperation='destination-in'
  const m=g.createLinearGradient(0,0,0,h);m.addColorStop(0,'#000');m.addColorStop(.45,'rgba(0,0,0,.96)');m.addColorStop(.75,'rgba(0,0,0,.45)');m.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=m;g.fillRect(0,0,w,h)
  return c
}
export function createSky(){
  const big=cloud(4,1060,640,[[330,205,160],[485,280,135],[160,300,130],[610,345,108],[745,415,100],[300,400,170],[520,450,150],[850,470,72],[90,440,110],[680,505,110],[945,520,48]])
  const small=cloud(8,560,300,[[215,130,78],[318,122,86],[410,176,62],[130,190,68],[270,200,92],[480,216,36],[62,232,40]],{light:'#bdedfd',body:'#5dbaf2',shade:'#3aa0ea'})
  const dark=cloud(12,580,460,[[340,160,100],[215,240,108],[430,260,112],[110,320,80],[300,350,130]],{light:'#6fbdf0',body:'#3a8fdc',shade:'#2473c9'})
  const wisps=sheet(700,90),w=wisps.getContext('2d')
  w.fillStyle='#8fdcfa'
  w.beginPath();w.moveTo(0,52);w.bezierCurveTo(130,40,230,50,330,24);w.bezierCurveTo(430,12,500,34,700,42);w.bezierCurveTo(560,54,470,50,420,62);w.bezierCurveTo(280,76,150,60,0,52);w.fill()
  return (g,t,cam)=>{
    const season=ramp(t,20.6,26.5),shift=-cam.y/14
    const s=g.createLinearGradient(0,0,0,760)
    s.addColorStop(0,rgba(tone('#0658bd','#0a62c8',season)));s.addColorStop(.35,rgba(tone('#0c80dc','#1590e6',season)))
    s.addColorStop(.68,rgba(tone('#2aaef0','#45bff5',season)));s.addColorStop(1,rgba(tone('#62cdf6','#a8e2f4',season)))
    g.fillStyle=s;g.fillRect(-10,-10,1940,1100)
    for(const [x,y,rx,ry,a,c] of [[1450,380,900,420,.55,'#5fd2fb'],[250,60,760,170,.35,'#0752b4'],[1150,30,700,130,.25,'#0b6fd2'],[850,300,620,90,.22,'#4cc0f6'],[1700,130,420,60,.2,'#63cdf8']])dab(g,c,x,y+shift,rx,ry,a,-.07)
    const sx=1610-cam.x/34,sy=278+shift
    dab(g,'#7fdcf8',sx,sy,620,520,.5);dab(g,'#d9f3ea',sx,sy,300,280,.55);dab(g,'#ffb9a0',sx-160,sy+150,900,240,.36*season)
    dab(g,'#fff3d6',sx,sy,178,178,.95)
    const d=g.createRadialGradient(sx-16,sy-20,10,sx,sy,90)
    d.addColorStop(0,'#fffdf6');d.addColorStop(.75,'#fff8e6');d.addColorStop(1,'#ffefcc')
    g.fillStyle=d;g.beginPath();g.arc(sx,sy,90,0,7);g.fill()
    const put=(image,x,y,z,k,speed,a=1)=>{
      const q=1/(z-cam.z)*z;g.globalAlpha=a
      const px=960+((x-960)*z-cam.x-speed*(t-26)*z)/(z-cam.z)
      g.drawImage(image,px,540+(y-540)*q+shift*1.4,image.width*k*q,image.height*k*q);g.globalAlpha=1
    }
    put(wisps,520,205,26,.62,4,.75);put(wisps,1700,108,30,.5,3.5,.8);put(wisps,-160,120,28,.8,4,.5)
    put(dark,1690,130,20,1,5,.72);put(small,1640,262,19,.8,6,.95)
    put(small,800,338,18,.72,6.5,.95);put(big,-190,14,15,1,8.5,1);put(small,-330,330,17,.8,7,.85)
  }
}
const flock=[[-560,-330,1.25,0],[-90,-205,1,1.1],[-20,-190,.85,2.3],[-62,-172,.42,3],[150,-302,1.05,.4],[215,-318,1.15,1.9],[285,-296,.6,2.8]]
export function drawBirds(g,t,cam){
  for(const [i,[x,y,s,p]] of flock.entries()){
    const z=5,k=z/(z-cam.z),px=960+(x*z-cam.x*1+(27.5-t)*(-62-7*Math.sin(p))*1.2)/(z-cam.z)
    const py=540+(y*z-cam.y)/(z-cam.z)+12*Math.sin(t*.5+p)
    // Several beats, then a long glide.
    const beat=smooth((Math.sin(t*.62+p*2.1)+.25)*1.4),flap=mix(.34+.05*Math.sin(t*1.7+p),.32+.62*Math.sin(t*7.2+p*3),beat)
    const W=27*s*k,H=W*.62*flap
    g.save();g.translate(px,py-H*.12);g.rotate(-.06+.05*Math.sin(t*.7+p))
    g.fillStyle='#143a86';g.beginPath()
    g.moveTo(W*.34,-W*.02)
    g.quadraticCurveTo(W*.12,-W*.13,0,-W*.05)
    g.bezierCurveTo(-W*.3,-H*.95-W*.12,-W*.66,-H-W*.1,-W*1.12,-H*.72)
    g.bezierCurveTo(-W*.7,-H*.62+W*.05,-W*.42,-H*.1+W*.12,-W*.13,W*.15)
    g.quadraticCurveTo(0,W*.2,W*.1,W*.13)
    g.bezierCurveTo(W*.36,-H*.2+W*.07,W*.62,-H*.72,W*.98,-H*.92)
    g.bezierCurveTo(W*.58,-H*1.12-W*.06,W*.3,-H*.7-W*.09,W*.16,-W*.06)
    g.closePath();g.fill();g.restore()
  }
}

// Grass and blossoms follow the terrain. Data is generated once.
export function createMeadow(crest,from,to,seed,{gap=5,height=12,low=.6}={}){
  const r=random(seed),blades=[],flowers=[]
  for(let i=0;i<5;i++)r()
  for(let x=from;x<to;x+=gap*(.4+r()*1.2)){
    const tuft=.35+.65*Math.max(0,Math.sin(x*.021+seed)*.6+Math.sin(x*.0083)*.6)
    blades.push([x,r()<low?0:r()*r()*120,height*(.4+r()*.75)*tuft+2,(r()-.5)*.8,Math.floor(r()*3)])
  }
  // Blossoms gather in loose drifts instead of an even scatter.
  for(let x=from;x<to;x+=70+r()*150){
    const d=r()<.3?0:r()*125,n=4+Math.floor(r()*7),c=Math.floor(r()*3)
    for(let i=0;i<n;i++){const u=(r()+r()+r()-1.5)*42;flowers.push([x+u,Math.max(0,d+(r()-.5)*18),1.9+r()*2.4,r()<.75?c:Math.floor(r()*3),r()*1.3,r()*7])}
  }
  return {
    grass(g,[a,b],t,colors){
      for(let tone=0;tone<3;tone++){
        g.beginPath()
        for(const [x,d,h,lean,c] of blades){
          if(c!==tone||x<a||x>b)continue
          const y=crest(x)+d+1.5,w=.55+h*.05,dx=(lean-wind(x,t)*.75)*h,tipY=y-h*(1-.12*Math.abs(lean))
          g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.4+dx*.25,y-h*.6,x+dx,tipY);g.quadraticCurveTo(x+w+dx*.25,y-h*.55,x+w,y)
        }
        g.fillStyle=colors[tone];g.fill()
      }
    },
    flowers(g,[a,b],t,colors,z=1){
      for(const [x,d,s,c,delay,p] of flowers){
        if(x<a||x>b)continue
        const u=clamp((t-bloomTime(x*z,z)-delay)/.9)
        if(!u)continue
        const k=u*(2-u),sw=wind(x,t),y=crest(x)+d,h=s*2.8*k,fx=x-sw*h*.45,fy=y-h
        g.strokeStyle='rgba(18,38,104,.75)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y+1);g.quadraticCurveTo(x,y-h*.5,fx,fy);g.stroke()
        g.fillStyle=colors[c];g.beginPath()
        for(let i=0;i<5;i++){const q=p+i*1.257+sw*.1,px=fx+Math.cos(q)*s*.62*k,py=fy+Math.sin(q)*s*.5*k;g.moveTo(px+s*.52*k,py);g.arc(px,py,s*.52*k,0,7)}
        g.fill();g.fillStyle='#ffd9a0';g.beginPath();g.arc(fx,fy,s*.3*k,0,7);g.fill()
      }
    }
  }
}
// Leafy near sprigs frame the corners of the wide views.
export function drawSprig(g,x,y,h,t,seed,color){
  const r=random(seed);for(let i=0;i<5;i++)r()
  const lean=(r()-.5)*.5,w=wind(x,t)
  const at=u=>[x+(lean*u*u-w*.10*u*u)*h,y-h*u]
  g.strokeStyle=g.fillStyle=color;g.lineCap='round';g.lineWidth=h*.022
  g.beginPath();g.moveTo(x,y+20);for(let i=0;i<=8;i++)g.lineTo(...at(i/8));g.stroke()
  g.beginPath()
  const n=8
  for(let i=1;i<=n;i++)for(const side of i===n?[0]:[-1,1]){
    const u=.12+.88*i/n,[px,py]=at(u),l=h*(.27-.13*u)*(side?1:1.1),a=-Math.PI/2+side*(1.02-.25*u)-w*.12*u+(r()-.5)*.2+.05*Math.sin(t*2.3+i+seed)
    const c=Math.cos(a),s=Math.sin(a),q=l*.27,X=(u,v)=>[px+c*u-s*v,py+s*u+c*v]
    g.moveTo(px,py);g.bezierCurveTo(...X(l*.3,-q*1.2),...X(l*.75,-q),...X(l,0));g.bezierCurveTo(...X(l*.75,q),...X(l*.3,q*1.2),px,py)
  }
  g.fill()
}
