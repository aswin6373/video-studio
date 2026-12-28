// The painted outdoors: sky, clouds, birds, blue distance, forest, grass and one great tree.
// createLandscape returns behind() and front(). People are drawn between them. Colours come from themes.mjs.
import {random} from '../timeline/index.mjs'
import {curve,wind,mix,ramp,smooth,clamp,flat} from './math.mjs'
import {tone,rgba,dab,sheet,foliage} from './paint.mjs'
import {forestKit,makeTree,drawTree,conifer,drawConifer,heroSkeleton,sway,drawWood} from './trees.mjs'
import {themes} from './themes.mjs'
const tone2=(a,b,u)=>rgba(tone(a,b,u))
const wave=(...a)=>x=>a.reduce((s,[h,f,p])=>s+h*Math.sin(x*f+p),0)
const roll=(keys,w=()=>0)=>{const c=curve(keys);return x=>c(x)+w(x)}
const HILLS={
  peaks:{z:9,crest:roll([[-1700,-40],[-1250,-150],[-1010,-70],[-800,-48],[-560,-128],[-330,-196],[-300,-196],[-90,-140],[60,-105],[260,-112],[420,-196],[540,-268],[575,-277],[620,-262],[760,-198],[930,-140],[1150,-70],[1700,-30]],wave([1.6,.05,0],[1.1,.11,2]))},
  shoulder:{z:6,crest:roll([[-1700,10],[-1300,-36],[-1000,20],[-700,-22],[-420,-52],[-120,12],[80,-60],[235,-168],[300,-164],[420,-92],[700,-20],[1000,-82],[1300,-30],[1700,10]],wave([1.5,.04,1],[1,.09,0]))},
  far:{z:3.8,crest:roll([[-1900,40],[-1400,-28],[-1000,16],[-720,-28],[-420,2],[-120,52],[150,64],[420,36],[700,-2],[960,-58],[1300,-86],[1800,-20]],wave([2,.022,0]))},
  middle:{z:2.3,crest:roll([[-2100,30],[-1600,64],[-1200,20],[-860,48],[-560,-6],[-260,48],[40,108],[330,142],[620,104],[900,26],[1200,-20],[1900,20]],wave([2,.018,2]))},
}
function drawHill(g,name,crest,c,strokes,[xa,xb],bottom,detail=1){
  const step=Math.max(2.5,(xb-xa)/230)
  const start=Math.floor(xa/step)*step-step,xs=[],ys=[]
  for(let x=start;x<=xb+step*2;x+=step){xs.push(x);ys.push(crest(x))}
  const depth=name==='peaks'?230:name==='shoulder'?200:name==='near'?300:350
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
  for(const s of strokes){
    if(s.x+s.w<xa||s.x-s.w>xb)continue
    const y=crest(s.x)+10+s.d*depth*.95,a=Math.atan2(crest(s.x+24)-crest(s.x-24),48)*(1-s.d*.35)
    dab(g,s.lit?String(c[0]):String(c[3]),s.x,y,s.w,s.h,s.a*detail,a)
  }
  g.restore()
}

function cloud(seed,w,h,masses,{light,body,shade}){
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
function createSky(theme,horizon){
  const [bigC,smallC,darkC]=theme.clouds,S=theme.sun
  const big=cloud(4,1060,640,[[330,205,160],[485,280,135],[160,300,130],[610,345,108],[745,415,100],[300,400,170],[520,450,150],[850,470,72],[90,440,110],[680,505,110],[945,520,48]],bigC)
  const small=cloud(8,560,300,[[215,130,78],[318,122,86],[410,176,62],[130,190,68],[270,200,92],[480,216,36],[62,232,40]],smallC)
  const dark=cloud(12,580,460,[[340,160,100],[215,240,108],[430,260,112],[110,320,80],[300,350,130]],darkC)
  const wisps=sheet(700,90),w=wisps.getContext('2d')
  w.fillStyle=theme.wisp
  w.beginPath();w.moveTo(0,52);w.bezierCurveTo(130,40,230,50,330,24);w.bezierCurveTo(430,12,500,34,700,42);w.bezierCurveTo(560,54,470,50,420,62);w.bezierCurveTo(280,76,150,60,0,52);w.fill()
  const r=random(77);for(let i=0;i<8;i++)r()
  const stars=Array.from({length:theme.stars},()=>[r()*1920,r()**1.4*560,.5+r()*1.3,r()*7])
  return (g,t,cam)=>{
    const shift=-(cam.y-horizon)/14,s=g.createLinearGradient(0,0,0,760);[0,.35,.68,1].forEach((u,i)=>s.addColorStop(u,theme.sky[i]))
    g.fillStyle=s;g.fillRect(-10,-10,1940,1100)
    for(const [i,[x,y,rx,ry,a]] of [[1450,380,900,420,.55],[250,60,760,170,.35],[1150,30,700,130,.25],[850,300,620,90,.22],[1700,130,420,60,.2]].entries())dab(g,theme.washes[i],x,y+shift,rx,ry,a,-.07)
    g.fillStyle='#ffffff';for(const [x,y,q,p] of stars){g.globalAlpha=(.35+.45*Math.sin(t*1.1+p*3)**2)*Math.min(1,q);g.beginPath();g.arc(x,y+shift*.4,q,0,7);g.fill()}g.globalAlpha=1
    const sx=S.x-cam.x/34,sy=S.y+shift,k=S.r/138
    dab(g,S.far,sx,sy,620,520,.5);dab(g,S.wide,sx,sy,300,280,.55);dab(g,S.warm,sx-160,sy+150,900,240,S.warmth)
    dab(g,S.halo,sx,sy,250*k,250*k,.95)
    const d=g.createRadialGradient(sx-16*k,sy-20*k,10*k,sx,sy,S.r)
    d.addColorStop(0,S.core);d.addColorStop(.75,tone2(S.core,S.rim,.45));d.addColorStop(1,S.rim)
    g.fillStyle=d;g.beginPath();g.arc(sx,sy,S.r,0,7);g.fill()
    const put=(image,x,y,z,k,speed,a=1)=>{
      const q=1/(z-cam.z)*z;g.globalAlpha=a
      const px=960+((x-960)*z-cam.x-speed*t*z)/(z-cam.z)
      g.drawImage(image,px,540+(y-540)*q+shift*1.4,image.width*k*q,image.height*k*q);g.globalAlpha=1
    }
    put(wisps,520,205,26,.62,4,.75);put(wisps,1700,108,30,.5,3.5,.8);put(wisps,-160,120,28,.8,4,.5)
    put(dark,1690,130,20,1,5,.72);put(small,1640,262,19,.8,6,.95)
    put(small,800,338,18,.72,6.5,.95);put(big,-190,14,15,1,8.5,1);put(small,-330,330,17,.8,7,.85)
  }
}
const flock=[[-560,-330,1.25,0],[-90,-205,1,1.1],[-20,-190,.85,2.3],[-62,-172,.42,3],[150,-302,1.05,.4],[215,-318,1.15,1.9],[285,-296,.6,2.8]]
function drawBirds(g,t,cam,color){
  for(const [i,[x,y,s,p]] of flock.entries()){
    const z=5,k=z/(z-cam.z),px=960+(x*z-cam.x*1+(12-t)*(-62-7*Math.sin(p))*1.2)/(z-cam.z)
    const py=540+(y*z-cam.y)/(z-cam.z)+12*Math.sin(t*.5+p)
    // Several beats, then a long glide.
    const beat=smooth((Math.sin(t*.62+p*2.1)+.25)*1.4),flap=mix(.34+.05*Math.sin(t*1.7+p),.32+.62*Math.sin(t*7.2+p*3),beat)
    const W=27*s*k,H=W*.62*flap
    g.save();g.translate(px,py-H*.12);g.rotate(-.06+.05*Math.sin(t*.7+p))
    g.fillStyle=color;g.beginPath()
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

function createMeadow(crest,from,to,seed,{gap=5,height=12,low=.6}={}){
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
    flowers(g,[a,b],t,colors){
      for(const [x,d,s,c,delay,p] of flowers){
        if(x<a||x>b)continue
        const k=1,sw=wind(x,t),y=crest(x)+d,h=s*2.8*k,fx=x-sw*h*.45,fy=y-h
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

// The great tree in full leaf. A blow can shake it.
export function createHero(tree,colors){
  const trio=([light,mid,dark])=>({light,mid,dark})
  const r=random(2024);for(let i=0;i<8;i++)r()
  const {list:wood}=heroSkeleton()
  const crown=(seed,c)=>Array.from({length:4},(_,i)=>foliage(seed+i*19,c,512))
  const heroRed=crown(21,trio(colors.leaf)),heroLit=crown(25,trio(colors.lit)),heroBack=crown(22,trio(colors.back))
  const clumps=[]
  for(const n of wood){
    if(n.level<2&&!n.tip||n.y1>-126&&n.x1<0)continue
    if(n.tip&&n.level>5&&r()<.45)continue
    const back=!n.tip&&n.level<4||r()<.25
    clumps.push({x:n.x1+(r()-.5)*14,y:n.y1+(r()-.5)*12-3,r:(n.x1<-95&&n.y1>-185?17:back?40:28)*(.85+r()*.35),v:Math.floor(r()*4),back,dist:n.dist,spin:(r()-.5)*.7,p:r()*7})
  }
  // Blossom sprays along the low bough, and depth behind the main limbs.
  for(let i=0;i<9;i++){const u=i/8;clumps.push({x:-106-45*u+(r()-.5)*8,y:-118+24*u*u-3+(r()-.5)*13,r:7+r()*5,v:i%4,back:i%3===0,dist:46*(1-u)+4,spin:r()*3,p:r()*7})}
  for(let i=0;i<13;i++){const a=i*2.4,q=Math.sqrt(i/13),x=Math.cos(a)*112*q,y=-248+Math.sin(a)*62*q,near=wood.reduce((m,n)=>Math.hypot(n.x1-x,n.y1-y)<Math.hypot(m.x1-x,m.y1-y)?n:m);clumps.push({x,y,r:34+r()*10,v:i%4,back:true,dist:near.dist+18,spin:r()*3,p:r()*7})}
  for(const [x,y,q] of [[2,-318,34],[-14,-292,30],[26,-300,30],[8,-344,30],[-40,-262,26],[52,-256,26]]){const near=wood.reduce((m,n)=>Math.hypot(n.x1-x,n.y1-y)<Math.hypot(m.x1-x,m.y1-y)?n:m);clumps.push({x,y,r:q,v:Math.floor(r()*4),back:false,dist:near.dist+12,spin:r()*3,p:r()*7})}
  for(const c of clumps)c.lit=!c.back&&c.x*.5-(c.y+330)*.8>-8+(r()-.5)*50
  clumps.sort((a,b)=>b.back-a.back||b.y-a.y)
  const bark=g=>{const l=g.createLinearGradient(40,-380,-40,0);l.addColorStop(0,colors.bark[0]);l.addColorStop(.6,colors.bark[1]);l.addColorStop(1,colors.bark[2]);return l}
  const f0=(t,shake)=>(x,y)=>{const [a,b]=sway(x,y,tree.x,t,430,.8),k=shake*Math.min(1,-y/330)**1.5;return [a+k*Math.sin(t*31+y*.012),b+k*.35*Math.sin(t*37+x*.03)]}
  // Tip of the low twig, moving with the breeze. Hang or place things here.
  const tip=t=>{const [a,b]=f0(t,0)(-151,-94);return [tree.x-151+a,tree.y-94+b]}
  const draw=(g,t,shake=0)=>{
    const f=f0(t,shake)
    g.save();g.translate(tree.x,tree.y);dab(g,colors.dark,-6,3,70,8,.6)
    const paint=back=>{for(const c of clumps){
      if(c.back!==back)continue
      const [dx,dy]=f(c.x,c.y),z=c.r*2.75*(1+.014*Math.sin(t*2.3+c.p))
      g.save();g.translate(c.x+dx,c.y+dy);g.rotate(c.spin+dx*.01+.02*Math.sin(t*1.8+c.p));g.drawImage((back?heroBack:c.lit?heroLit:heroRed)[c.v],-z/2,-z/2,z,z);g.restore()
    }}
    paint(true);drawWood(g,wood,f,bark(g))
    g.save();g.globalAlpha=.34;g.lineCap='round'
    for(const [n,off,c] of [[0,-.3,colors.edge],[1,-.3,colors.edge],[2,-.28,colors.edge],[0,.27,colors.dark]]){
      const b=wood[n],a=f(b.x0,b.y0),e=f(b.x1,b.y1),m=f(b.qx,b.qy);g.strokeStyle=c;g.lineWidth=b.w1*.16
      g.beginPath();g.moveTo(b.x0+a[0]+b.w0*off,b.y0+a[1]-(n?0:6));g.quadraticCurveTo(b.qx+m[0]+b.w0*off*.9,b.qy+m[1],b.x1+e[0]+b.w1*off,b.y1+e[1]);g.stroke()
    }
    g.restore();paint(false)
    g.save();g.globalAlpha=.55;drawWood(g,wood,f,colors.bark[2],n=>n.level<=2);g.restore();g.restore()
  }
  return {draw,tip}
}

// ground: x => y shared with the story. tree: x of the great tree or null. forest: false for open hills.
export function createLandscape({ground=flat(0),theme='redHill',tree=null,forest=true,pines=true,birds=true,flowers=true,span=2200}={}){
  const T=typeof theme==='string'?themes[theme]:theme;if(!T)throw Error('Unknown theme '+theme+'. Use '+Object.keys(themes).join(', '))
  const base=ground(0),near=x=>ground(x),lift=base+420 // the distance is painted for ground at -420
  const kit=forestKit(T.leaves),grove=(haze,list,seed)=>list.map(([x,size,kind='umbrella'],i)=>makeTree({x,size,kind,haze,seed:seed+i*13,when:1e9}))
  const stands=forest?{
    far:grove(.62,[[-1330,84],[-1205,62],[-1060,90],[-905,70],[-770,96,'round'],[-640,64],[-505,86],[-400,58],[-265,74],[-140,60],[-30,80],[40,66],[165,82],[290,62],[415,78],[560,64],[690,92],[800,106],[905,78],[1010,96],[1180,80],[1300,90]],40),
    middle:grove(.3,[[-1690,150],[-1480,128],[-1290,160,'round'],[-1130,124],[-950,150],[-800,118,'round'],[-655,152],[-490,176],[-330,150],[-160,118],[10,186],[120,120],[215,152],[330,118],[640,140],[745,168],[860,132],[975,170],[1100,140]],300),
    near:grove(.06,[[-2300,240,'round'],[-2020,190,'round'],[-1790,270,'round'],[-1560,170,'round'],[-1380,235,'round'],[-1210,160,'round'],[1260,200,'round'],[1430,260,'round'],[1640,180,'round'],[1850,270,'round'],[2080,210,'round']],900)
  }:{far:[],middle:[],near:[]}
  const pine=T.pines.map(([a,b],i)=>conifer([3,8,14][i],a,b)),strokes={}
  for(const [i,name] of [...Object.keys(HILLS),'near'].entries()){const r=random(700+i*31);for(let k=0;k<6;k++)r();strokes[name]=Array.from({length:150},()=>({x:-4300+r()*8600,d:r(),w:90+r()*230,h:5+r()*17,a:.05+r()*.12,lit:r()<.52}))}
  const sky=createSky(T,-460+lift),hero=tree===null?null:createHero({x:tree,y:ground(tree)+3},T.tree)
  const grass=createMeadow(near,-span,span,5,{gap:3.4,height:12}),blades=createMeadow(near,-span*.7,span*.7,31,{gap:9,height:20,low:.9})
  const seen=(q,x,m)=>x>q[0]-m&&x<q[1]+m
  function behind(stage,t,cam,{shake=0,light}={}){
    const {g,layer}=stage,far={...cam,y:cam.y-lift},hill=(name,q,b)=>drawHill(g,name,name==='near'?near:HILLS[name].crest,T.hills[name],strokes[name],q,b)
    const mist=(z,y,color,alpha,seed)=>layer(z,q=>{for(let i=0;i<7;i++){const x=-1500+i*480+Math.sin(seed+i*2.1)*160-t*5;if(seen(q,x,480))dab(g,color,x,y+Math.sin(seed*3+i)*26,430,58,alpha,.03*Math.sin(i))}},far)
    sky(g,t,cam);layer(9,(q,b)=>hill('peaks',q,b),far)
    if(birds)drawBirds(g,t,far,T.birds)
    mist(7.5,-8,T.mist[0],.5,1);layer(6,(q,b)=>hill('shoulder',q,b),far);mist(5,10,T.mist[1],.55,2)
    for(const [name,z] of [['far',3.8],['middle',2.3]]){
      layer(z,(q,b)=>{for(const tr of stands[name])if(seen(q,tr.x,160))drawTree(g,tr,HILLS[name].crest(tr.x)+7,t,kit,tr.x*z);hill(name,q,b)},far)
      mist(z-.4,name==='far'?70:120,T.mist[name==='far'?2:3],.5,z)
    }
    layer(1,(q,b)=>{
      if(pines)for(const [x,h,i] of [[-2150,150,0],[-1690,120,2],[-1480,170,0],[-1120,120,1],[1180,130,1],[1540,170,0],[1960,140,2]])if(seen(q,x,100))drawConifer(g,pine[i],x,ground(x)+8,h,t)
      for(const tr of stands.near)if(seen(q,tr.x,230))drawTree(g,tr,ground(tr.x)+6,t,kit)
      if(light!==undefined){dab(g,T.pool[0],light,ground(light)-70,330,150,.30);dab(g,T.pool[1],light+60,ground(light)-20,420,70,.22)}
      hill('near',q,b);hero?.draw(g,t,shake)
      grass.grass(g,q,t,T.grass);if(flowers)grass.flowers(g,q,t,T.flowers)
    })
  }
  const front=(stage,t)=>stage.layer(1,q=>blades.grass(stage.g,q,t,[T.grass[0],T.grass[1],T.grass[2]]))
  return {behind,front,theme:T,tip:hero?.tip,tree:hero&&{x:tree,y:ground(tree)+3}}
}
