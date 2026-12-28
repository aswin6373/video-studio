import * as T from 'three'
import {random} from '../../engine/timeline/index.mjs'
import {cameraAt,cast,tree,perch,flight,bloomTime,project,ground,ridge,wind,gust,ramp,smooth,clamp,mix,PLACE,RELEASE} from './motion.mjs'
import {sheet,dab,glow,foliage,rgba,tone,redLeaf,leafShape} from './paint.mjs'
import {createSky,drawBirds,drawHill,hills,createMeadow,drawSprig} from './world.mjs'
import {forestKit,makeTree,drawTree,heroSkeleton,sway,twigTip,drawWood,open,conifer,drawConifer} from './trees.mjs'
import {drawPerson,childHand,GRIP} from './people.mjs'

export async function create({scene,renderer,spec}){
  renderer.toneMapping=T.NoToneMapping
  renderer.shadowMap.enabled=false
  const canvas=sheet(spec.w,spec.h),g=canvas.getContext('2d',{alpha:false})
  const texture=new T.CanvasTexture(canvas)
  Object.assign(texture,{colorSpace:T.SRGBColorSpace,generateMipmaps:false,minFilter:T.LinearFilter})
  scene.background=texture
  const fit=Math.max(spec.w/1920,spec.h/1080)

  const sky=createSky(),kit=forestKit(),r=random(2024)
  for(let i=0;i<8;i++)r()
  // Each entry is [x, size, kind] in the closing composition.
  const grove=(name,haze,list,seed)=>list.map(([x,size,kind='umbrella'],i)=>makeTree({x,size,kind,haze,seed:seed+i*13,when:bloomTime(x*(name==='near'?1:1.05),hills[name]?.z||1)}))
  const stands={
    far:grove('far',.55,[[-1330,84],[-1205,62],[-1060,90],[-905,70],[-770,96,'round'],[-640,64],[-505,86],[-400,58],[-265,74],[-140,60],[40,66],[165,82],[290,62],[415,78],[560,64],[690,92],[800,106],[905,78],[1010,96],[1180,80],[1300,90]],40),
    middle:grove('middle',.24,[[-1690,150],[-1480,128],[-1290,160,'round'],[-1130,124],[-950,150],[-800,118,'round'],[-655,152],[-490,176],[-330,150],[-160,118],[10,186],[120,120],[215,152],[330,118],[640,140],[745,168],[860,132],[975,170],[1100,140]],300),
    near:grove('near',0,[[-2700,240,'round'],[-2420,170,'round'],[-2200,285,'round'],[-1960,150,'round'],[-1700,250,'round'],[-1510,165,'round'],[-1245,262,'round'],[-1050,150,'round'],[-795,292,'round'],[-560,196,'round'],[-392,122,'round'],[905,215,'round'],[1120,270,'round'],[1330,180,'round']],900)
  }
  const pine=[conifer(3,'#2a63c8','#10306f'),conifer(8,'#3f7ddb','#1a4aa0'),conifer(14,'#173f97','#0a1f58')]
  const meadow=createMeadow(ground,-2900,1500,5,{gap:3.6,height:12})
  const redMeadow=createMeadow(hills.roll.crest,-3300,1200,6,{gap:8,height:13,low:.4})
  const swellMeadow=createMeadow(hills.swell.crest,-2600,1600,9,{gap:8,height:13,low:.4})
  const pebbles=Array.from({length:70},()=>[-2700+r()*2900,r(),r(),r()])

  const {list:wood,perch:bough}=heroSkeleton()
  const crown=(seed,c)=>Array.from({length:4},(_,i)=>foliage(seed+i*19,c,512))
  const heroRed=crown(21,{light:'#fb4c4b',mid:'#ee3440',dark:'#cc1e3a'}),heroLit=crown(25,{light:'#ff866a',mid:'#ff5a52',dark:'#ee3a44'}),heroBack=crown(22,{light:'#d42c43',mid:'#b51d3b',dark:'#8a1337'})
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
  const buds=wood.filter(n=>n.tip&&!n.perch).map(n=>({n,s:1.7+r()*1.5}))
  const farthest=Math.max(...wood.map(n=>n.dist))
  // The light leaves the perch, reaches the trunk, then opens the crown.
  const front=t=>ramp(t,PLACE+.55,19.7)*(farthest+90)-20
  const arrival=d=>{let a=PLACE+.55,b=19.7;for(let i=0;i<18;i++){const m=(a+b)/2;front(m)<d?a=m:b=m}return a}
  for(const c of clumps)c.when=arrival(c.dist)+.12+c.p*.05
  const field=t=>(x,y)=>sway(x,y,tree.x,t,430,.8)

  const [childActor]=cast.slice(-1)
  // Before release the leaf is placed by the end of its stem: first pinched in the
  // child's fingers, then joined to the tip of the twig and moving with it.
  const leafAngle=t=>mix(-.75,-1.95,ramp(t,15.3,PLACE))+.05*Math.sin(t*2)
  function leafAt(t){
    const joined=twigTip(t),size=6.6,a=leafAngle(Math.min(t,RELEASE)),c=Math.cos(a),q=Math.sin(a)
    const body=[1.42*size*c+.12*size*q,1.42*size*q-.12*size*c]
    let stem=joined
    if(t<PLACE){
      const h=childHand(childActor,t),u=ramp(t,PLACE-.3,PLACE)
      stem=[0,1].map(i=>mix(h[i]+GRIP[i],joined[i],u))
    }
    if(t<RELEASE)return {x:stem[0]+body[0],y:stem[1]+body[1],z:1}
    const p=flight(t),u=1-ramp(t,RELEASE,RELEASE+.6)
    return {x:p.x+(joined[0]-perch.x+body[0])*u,y:p.y+(joined[1]-perch.y+body[1])*u,z:p.z}
  }
  const petals=Array.from({length:64},(_,i)=>({x:r(),y:r(),z:.55+r()*1.3,s:3+r()*3.4,p:r()*7,v:.7+r()*.7,start:21.4+r()*4.2,i}))

  function hero(t){
    const f=field(t),lit=front(t),glowing=ramp(t,PLACE+.5,17.4)*(1-ramp(t,19.6,20.8)),alive=ramp(t,17.4,20)
    g.save();g.translate(tree.x,tree.y)
    dab(g,'#3a0c34',-6,3,70,8,.6)
    if(glowing>.01)dab(g,'#d8436a',-20,-210,330,300,.26*glowing)
    const paint=back=>{
      for(const c of clumps){
        if(c.back!==back)continue
        const u=(t-c.when)/1.15,k=open(u)
        if(k<=0)continue
        const [dx,dy]=f(c.x,c.y),z=c.r*2.75*k*(1+.014*Math.sin(t*2.3+c.p))
        g.save();g.translate(c.x+dx,c.y+dy);g.rotate(c.spin+dx*.01+.02*Math.sin(t*1.8+c.p));g.globalAlpha=smooth(u*5)
        g.drawImage((back?heroBack:c.lit?heroLit:heroRed)[c.v],-z/2,-z/2,z,z);g.globalAlpha=1
        const shine=smooth(u*3)*(1-smooth((u-.35)/1.2))
        if(shine>.01)dab(g,'#ffa56e',0,0,z*.46,z*.46,.6*shine)
        g.restore()
      }
    }
    paint(true)
    const bark=g.createLinearGradient(40,-380,-40,0)
    bark.addColorStop(0,rgba(tone('#e23a4c','#a01c40',alive)));bark.addColorStop(.6,rgba(tone('#b02244','#741440',alive)));bark.addColorStop(1,rgba(tone('#74163e','#4a1040',alive)))
    drawWood(g,wood,f,bark)
    // Lit edge and a few bark strokes on the trunk.
    g.save();g.globalAlpha=.34;g.lineCap='round'
    for(const [n,off,c] of [[0,.33,'#ff6c5c'],[1,.32,'#ff6c5c'],[2,.3,'#ff6c5c'],[0,-.27,'#5a1440']]){
      const b=wood[n],a=f(b.x0,b.y0),e=f(b.x1,b.y1),m=f(b.qx,b.qy);g.strokeStyle=c;g.lineWidth=b.w1*.16
      g.beginPath();g.moveTo(b.x0+a[0]+b.w0*off,b.y0+a[1]-(n?0:6));g.quadraticCurveTo(b.qx+m[0]+b.w0*off*.9,b.qy+m[1],b.x1+e[0]+b.w1*off,b.y1+e[1]);g.stroke()
    }
    g.restore()
    // Bare twigs carry closed buds until the light arrives.
    g.fillStyle='#e8485a'
    for(const {n,s} of buds){
      const a=f(n.x1,n.y1),k=1-ramp(t,arrival(n.dist),arrival(n.dist)+.4)
      if(k<=0)continue
      g.beginPath();g.ellipse(n.x1+a[0],n.y1+a[1]-s*.4,s*.8*k,s*1.25*k,n.a,0,7);g.fill()
    }
    if(glowing>.01){
      g.save();g.lineCap='butt'
      for(const n of wood){
        const from=n.dist-n.len,steps=n.level<2?14:n.level<4?7:4
        for(let i=0;i<steps;i++){
          const path=n.home?n.dist+n.len*(1-(i+.5)/steps):from+n.len*(i+.5)/steps
          const d=lit-path,a=glowing*(d<0?Math.exp(-((d/14)**2)):.30+.70*Math.exp(-((d/62)**2)))
          if(a<.02)continue
          const P=u=>{const x=mix(mix(n.x0,n.qx,u),mix(n.qx,n.x1,u),u),y=mix(mix(n.y0,n.qy,u),mix(n.qy,n.y1,u),u),q=f(x,y);return [x+q[0],y+q[1]]}
          const A=P(i/steps),B=P((i+1)/steps),w=mix(n.w0,n.w1,(i+.5)/steps)
          g.strokeStyle=`rgba(255,214,140,${(a*.95).toFixed(3)})`;g.lineWidth=w*.5+.5;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()
          dab(g,'#ff7a4c',(A[0]+B[0])/2,(A[1]+B[1])/2,w*1.4+7,w*1.4+7,a*.4)
        }
      }
      g.restore()
    }
    paint(false)
    g.save();g.globalAlpha=.55*alive;drawWood(g,wood,f,'#5a1140',n=>n.level<=2);g.restore()
    g.restore()
  }
  function lightLeaf(t,cam){
    const L=leafAt(t),p=project(cam,L.x,L.y,L.z),free=ramp(t,RELEASE,RELEASE+.8)
    if(free>0){
      for(let i=46;i>0;i--){
        const s=t-i*.022;if(s<RELEASE)continue
        const q=leafAt(s),w=project(cam,q.x,q.y+5*Math.sin(i*.33+t*2)*Math.min(1,i/12),q.z),u=1-i/46
        const k=Math.min(w.k,2.6)
        dab(g,i%3?'#ff6a4a':'#ffc080',w.x,w.y,(3+9*u)*k,(3+9*u)*k,.2*u*u*free)
      }
      for(let i=0;i<20;i++){ // sparse motes left behind by the leaf
        const life=1.5,s=Math.floor(t/life-i/20),born=(s+i/20)*life,age=t-born
        if(born<RELEASE)continue
        const q=leafAt(born),n=Math.sin((s*20+i)*91.7)*43758.5,e=n-Math.floor(n),w=project(cam,q.x+(e-.5)*36+age*14,q.y+(e*7%1-.5)*26+age*age*9,q.z)
        dab(g,'#ffae6a',w.x,w.y,(1.6+e*2)*Math.min(w.k,2.5),(1.6+e*2)*Math.min(w.k,2.5),.85*Math.sin(Math.PI*age/life))
      }
    }
    const spin=leafAngle(Math.min(t,RELEASE))+free*(Math.sin(t*2.3)*.75+4.6)
    const near=ramp(t,26.4,28.4),size=(6.6+free*1.8+near*21)*p.k,turn=1-free*(.36+.34*Math.sin(t*3.1))*(1-.55*near)
    const pulse=1+.13*Math.sin(t*3.4)+.8*Math.exp(-(((t-PLACE-.45)/.4)**2))
    if(t>PLACE&&t<PLACE+2){ // one warm breath of light as the leaf touches the wood
      const u=(t-PLACE)/2,R=(20+120*smooth(u))*p.k
      dab(g,'#ff8a68',p.x,p.y,R,R,.42*Math.sin(Math.PI*Math.min(1,u*1.6+.02))*(1-u))
    }
    redLeaf(g,p.x,p.y,Math.min(size,96),spin,turn,pulse*(p.k>2.3?.8:1)*(1-.55*near))
  }

  return t=>{
    const cam=cameraAt(t),season=ramp(t,20.6,25.6)
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'
    g.setTransform(fit,0,0,fit,(spec.w-1920*fit)/2,(spec.h-1080*fit)/2)
    const layer=(z,draw)=>{
      const d=z-cam.z;if(d<.06)return
      const k=z/d,ox=960-cam.x/d,oy=540-cam.y/d
      g.save();g.translate(ox,oy);g.scale(k,k)
      draw([(-ox)/k-6,(1920-ox)/k+6],(1100-oy)/k,k);g.restore()
    }
    const seen=(range,x,m)=>x>range[0]-m&&x<range[1]+m
    const mist=(z,y,color,alpha,seed)=>layer(z,range=>{
      for(let i=0;i<7;i++){const x=-1500+i*480+Math.sin(seed+i*2.1)*160-t*5;if(seen(range,x,480))dab(g,color,x,y+Math.sin(seed*3+i)*26,430,58,alpha,.03*Math.sin(i))}
    })
    sky(g,t,cam)
    layer(9,(range,b)=>{
      drawHill(g,'peaks',range,b)
      // Sun catches the right planes of the summits.
      for(const [x,y,w,h,a,o] of [[640,-196,95,20,.62,.3],[720,-160,150,22,-.02,.5],[-236,-160,105,16,.52,.25]])dab(g,'#5aa4ee',x,y,w,h,o,a||.45)
    })
    drawBirds(g,t,cam)
    mist(7.5,-8,'#4fa9ee',.42,1)
    layer(6,(range,b)=>drawHill(g,'shoulder',range,b))
    mist(5,40,'#3f8fe2',.34,2)
    for(const [name,z] of [['far',3.8],['middle',2.3]]){
      layer(z,(range,b)=>{
        for(const tr of stands[name])if(seen(range,tr.x,160))drawTree(g,tr,hills[name].crest(tr.x)+7,t,kit,tr.x*z)
        drawHill(g,name,range,b)
        // A little colour settles on distant slopes with the season.
        for(let i=0;i<34;i++){
          const x=-1500+i*82+((i*37)%50),u=ramp(t,bloomTime(x,z)+.5,bloomTime(x,z)+2)
          if(u&&seen(range,x,150))dab(g,name==='far'?'#b23f78':'#c42f58',x,hills[name].crest(x)+16+(i*53%70),90+(i*31%60),15+(i%4)*4,.2*u,Math.atan2(hills[name].crest(x+20)-hills[name].crest(x-20),40))
        }
      })
      mist(z-.4,name==='far'?105:180,name==='far'?'#2f78d4':'#1c56b8',.3,z)
    }
    layer(1,(range,b,k)=>{
      for(const [x,h,i] of [[-2560,120,0],[-2050,150,2],[-1820,96,0],[-1400,140,0],[-1130,112,2],[-940,170,2],[-690,105,0],[-250,92,1],[-196,120,1],[-120,74,1],[770,150,0],[1010,120,2],[1230,170,0]])if(seen(range,x,100))drawConifer(g,pine[i],x,ground(x)+8,h,t)
      for(const tr of stands.near)if(seen(range,tr.x,230))drawTree(g,tr,ground(tr.x)+5,t,kit)
      drawHill(g,'ridge',range,b)
      // The worn path catches light just below the crest.
      for(let x=Math.floor(range[0]/46)*46;x<Math.min(range[1]+60,320);x+=46)dab(g,'#6fb0f2',x,ridge(x)+7+3*Math.sin(x*.02),52,4.5,.34,Math.atan2(ridge(x+20)-ridge(x-20),40))
      for(const [x,d,s,q] of pebbles)if(seen(range,x,10)){g.fillStyle=q<.5?'#3a7fda':'#102f7c';g.beginPath();g.ellipse(x,ridge(x)+12+d*60,2+s*4,1+s*1.8,.1,0,7);g.fill()}
      const glade=ramp(t,18.6,22)
      if(range[1]>40){
        drawHill(g,'knoll',range,b,glade)
        const [lx,ly]=[tree.x,tree.y];dab(g,'#ff8a5a',lx-90,ly+22,230,26,.3*ramp(t,PLACE+.6,18.4)*(1-ramp(t,20,22)))
      }
      hero(t)
      meadow.grass(g,[range[0],Math.min(range[1],226)],t,['#2f73d8','#1a4cae','#5a9cec'])
      meadow.grass(g,[Math.max(range[0],226),range[1]],t,['#c73553','#8c2048','#d9525c'].map((c,i)=>rgba(tone(c,['#ff6a58','#c62342','#ff8a70'][i],glade))))
      meadow.flowers(g,range,t,['#ff5a52','#ff7f68','#ffb596'])
      for(const p of cast)drawPerson(g,p,t)
    })
    const L=leafAt(t).z,drawn={done:false}
    const leaf=z=>{if(!drawn.done&&L>=z){lightLeaf(t,cam);drawn.done=true}}
    leaf(.8)
    layer(.8,(range,b)=>{
      const x0=-930,near=ramp(t,bloomTime(-500),bloomTime(-900)+1)
      for(const [x,h,i] of [[-2700,190,0],[-2120,150,1],[-1560,170,0],[-1210,140,1]])if(seen(range,x,100))drawConifer(g,pine[i],x,hills.roll.crest(x)+10,h,t)
      drawHill(g,'roll',range,b,near)
      redMeadow.grass(g,range,t,['#ff6d5c','#a81c3e','#d9354a'].map(c=>rgba(tone('#a02a48',c,.35+.65*near))))
      redMeadow.flowers(g,range,t,['#ffa283','#ff8c74','#ffc9a8'],.8)
    })
    leaf(.74)
    layer(.74,(range,b)=>{
      const near=ramp(t,21.2,25.4)
      drawHill(g,'swell',range,b,near)
      swellMeadow.grass(g,range,t,['#ff6d5c','#a81c3e','#d9354a'].map(c=>rgba(tone('#a02a48',c,.35+.65*near))))
      swellMeadow.flowers(g,range,t,['#ffa283','#ff8c74','#ffc9a8'],.74)
    })
    leaf(.6)
    layer(.6,(range,b)=>{
      const floor=hills.fore.crest
      for(const [x,y,h,i] of [[-3390,560,300,1],[-3290,560,170,2],[-2540,590,260,0],[-2460,590,150,1],[-2350,590,105,2],[-1560,570,230,1],[-1185,570,120,0],[-615,560,205,0],[-390,560,110,1],[215,565,150,1],[95,560,72,2],[445,560,92,1],[980,560,120,0]])if(seen(range,x,160))drawConifer(g,pine[i],x,floor(x)+12,h,t)
      for(const [x,y,h,s] of [[-3200,560,250,4],[-3130,570,170,8],[-3075,570,110,28],[-2650,560,130,5],[-2050,570,250,9],[-1985,560,190,3],[-2105,560,130,31],[-1935,560,95,6],[-1470,570,170,12],[-1425,570,110,34],[-930,545,215,7],[-862,560,275,11],[-805,560,150,15],[-740,570,105,18],[-470,575,80,21],[870,565,150,24],[925,560,205,27],[975,560,260,30],[790,575,95,33]])if(seen(range,x,160))drawSprig(g,x,floor(x)+6,h*.92,t,s,s%2?'#0c1c56':'#122a70')
      drawHill(g,'fore',range,b)
    })
    for(const p of petals){
      const a=ramp(t,p.start,p.start+1.2);if(!a)continue
      const span=2600,drift=(p.x*span+(t-20)*-105*p.v)%span,wx=((drift+span)%span)-span/2+cam.x*.2,wy=-330+p.y*620+(t-20)*13+22*Math.sin(t*1.1*p.v+p.p)
      const q=project(cam,wx*p.z,wy*p.z,p.z),k=Math.min(q.k*p.z,2)
      g.save();g.globalAlpha=a*.92;g.translate(q.x,q.y);g.rotate(p.p+t*.9*p.v+Math.sin(t*1.9+p.p)*.7);g.scale(1,.35+.6*Math.abs(Math.sin(t*1.5*p.v+p.p)))
      g.fillStyle=p.i%3?'#ff5149':'#ff826a';leafShape(g,p.s*k*(1.5-p.z*.4));g.fill();g.restore()
    }
    leaf(0)
    texture.needsUpdate=true
  }
}
