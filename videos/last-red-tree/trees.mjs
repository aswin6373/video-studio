import {random} from '../../engine/timeline/index.mjs'
import {clamp,smooth,wind,mix,tree,perch as spot} from './motion.mjs'
import {foliage,rgba,tone,dab,brush,sheet} from './paint.mjs'

// Branch skeleton in local units. Trunk base at 0,0 and Y up is negative.
export function skeleton(seed,kind='round'){
  const r=random(seed),list=[]
  for(let i=0;i<6;i++)r()
  const add=(parent,x0,y0,a,len,w,level,bend=0)=>{
    const x1=x0+Math.sin(a)*len,y1=y0-Math.cos(a)*len
    const node={parent,x0,y0,x1,y1,a,len,w0:w,w1:w*.68,level,
      qx:(x0+x1)/2+Math.cos(a)*len*bend,qy:(y0+y1)/2+Math.sin(a)*len*bend,at:(parent?.at||0)+len,tip:true}
    if(parent)parent.tip=false
    list.push(node)
    return node
  }
  const grow=(p,levels)=>{
    if(p.level>=levels)return
    const n=p.level===0?3:r()<.42?3:2
    for(let i=0;i<n;i++){
      const side=n===2?(i?1:-1):i-1
      const a=kind==='umbrella'?p.a*.75+side*(.62+r()*.2):p.a*.9+side*(.34+r()*.25)+(r()-.5)*.16
      grow(add(p,p.x1,p.y1,a,p.len*(kind==='umbrella'?.56:.7)*(.88+r()*.26),p.w1*(.76+r()*.1),p.level+1,(r()-.5)*.22-side*.05),levels)
    }
  }
  const trunk=add(null,0,0,(r()-.5)*.08,kind==='umbrella'?62:42,kind==='umbrella'?5:7.5,0,.04)
  grow(trunk,kind==='umbrella'?2:3)
  return list
}
export function heroSkeleton(){
  const r=random(91),list=[]
  for(let i=0;i<9;i++)r()
  const add=(parent,x1,y1,w0,w1,level,b=0)=>{
    const x0=parent?parent.x1:0,y0=parent?parent.y1:0,len=Math.hypot(x1-x0,y1-y0)
    const node={parent,x0,y0,x1,y1,w0,w1,level,len,tip:true,a:Math.atan2(x1-x0,y0-y1),
      qx:(x0+x1)/2+(y1-y0)*b,qy:(y0+y1)/2-(x1-x0)*b,at:(parent?.at||0)+len}
    if(parent)parent.tip=false
    list.push(node);return node
  }
  const grow=(p,len,levels)=>{
    if(!levels)return
    const n=r()<.35?3:2
    for(let i=0;i<n;i++){
      const side=n===2?(i?1:-1):i-1,a=p.a*.92+side*(.32+r()*.2)+(r()-.5)*.2,l=len*(.85+r()*.3)
      grow(add(p,p.x1+Math.sin(a)*l,p.y1-Math.cos(a)*l,p.w1*.86,p.w1*.56,p.level+1,(r()-.5)*.3),len*.74,levels-1)
    }
  }
  const base=add(null,5,-92,17,12.5,0,.05),mid=add(base,-2,-162,12.5,10,1,-.06),top=add(mid,7,-226,9.5,6.5,2,.06)
  // The low bough is within a child's reach.
  const low=add(base,-56,-124,7.6,5.4,1,-.12),reach=add(low,-110,-117,5.4,3.5,2,-.09),perch=add(reach,-151,-94,3.5,1.5,3,-.14)
  perch.perch=true
  grow(add(low,-86,-181,4.4,2.9,2,.1),35,3)
  grow(add(reach,-132,-150,2.8,1.8,3,.1),24,1)
  grow(add(mid,-62,-222,7.4,4.8,2,.1),48,4)
  grow(add(mid,70,-216,7.6,4.8,2,-.1),48,4)
  grow(add(base,78,-146,7,4.4,1,.12),44,4)
  grow(add(top,-24,-282,5.2,3.5,3,.05),40,4)
  grow(add(top,42,-276,5.2,3.5,3,-.05),40,4)
  // Distance through the wood from the perch, for the travelling light.
  const line=n=>{const out=[];while(n){out.push(n);n=n.parent}return out}
  const home=line(perch)
  for(const n of list){
    const meet=line(n).find(m=>home.includes(m))
    n.home=home.includes(n) // light runs back along these towards the ground
    n.dist=perch.at+n.at-2*meet.at
  }
  return {list,perch}
}
// One continuous displacement field keeps every joint attached.
export function sway(x,y,wx,t,height,amount=1){
  const h=clamp(-y/height),w=wind(wx+x*.6,t)
  return [-w*13*amount*h**1.6*height/430-1.5*amount*h*Math.sin(t*3.1+x*.05+y*.03)*height/430,
    Math.abs(w)*3*amount*h*h*height/430+amount*h*1.2*Math.sin(t*2.6+x*.08)*height/430]
}
// Where the end of the low twig is right now, moving with the breeze.
export function twigTip(t){
  const [dx,dy]=sway(spot.x-tree.x,spot.y-tree.y,tree.x,t,430,.8)
  return [spot.x+dx,spot.y+dy]
}
export function drawWood(g,list,field,fill,test=()=>true){
  g.beginPath()
  for(const n of list){
    if(!test(n))continue
    const a=field(n.x0,n.y0),b=field(n.x1,n.y1),m=field(n.qx,n.qy)
    const x0=n.x0+a[0],y0=n.y0+a[1],x1=n.x1+b[0],y1=n.y1+b[1],qx=n.qx+m[0],qy=n.qy+m[1]
    const left=[],right=[],steps=n.level<2?9:6
    for(let i=0;i<=steps;i++){
      const u=i/steps,v=1-u,cx=2*qx-(x0+x1)/2,cy=2*qy-(y0+y1)/2
      const x=v*v*x0+2*u*v*cx+u*u*x1,y=v*v*y0+2*u*v*cy+u*u*y1
      let dx=v*(cx-x0)+u*(x1-cx),dy=v*(cy-y0)+u*(y1-cy);const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d
      const flare=n.level===0?1+1.25*(1-u)**4:1,w=mix(n.w0,n.w1,u)*flare/2
      left.push([x-dy*w,y+dx*w]);right.push([x+dy*w,y-dx*w])
    }
    g.moveTo(...left[0]);for(const p of left.slice(1))g.lineTo(...p)
    const e=n.w1/2;g.lineTo(x1+(x1-qx)/n.len*e*2,y1+(y1-qy)/n.len*e*2)
    for(const p of right.reverse())g.lineTo(...p)
    g.closePath()
  }
  g.fillStyle=fill;g.fill()
}

export function forestKit(){
  const make=(seed,colors,size,flat)=>Array.from({length:4},(_,i)=>foliage(seed+i*17,colors,size,flat))
  const cache=new Map()
  // haze 0 is near. Distant trees inherit the colour of the air.
  return (haze,flat,size=192)=>{
    const key=haze+'/'+flat
    if(!cache.has(key)){
      const air='#1c56b4',rose='#4b51b4',h=c=>tone(c,air,haze),w=c=>tone(c,rose,haze*.8)
      const set=(seed,a,f)=>make(seed,Object.fromEntries(Object.entries(a).map(([k,c])=>[k,f(c)])),size,flat)
      cache.set(key,{
        blueBack:set(3,{light:'#143a92',mid:'#0f2c78',dark:'#0a1c58'},h),blue:set(7,{light:'#2358bd',mid:'#143a8e',dark:'#0f2a70'},h),
        redBack:set(3,{light:'#d62941',mid:'#b91a39',dark:'#8e1236'},w),red:set(7,{light:'#fb4a4a',mid:'#ee3641',dark:'#cf2039'},w),redLit:set(7,{light:'#ff7a60',mid:'#fd5350',dark:'#ea3742'},w),blueLit:set(7,{light:'#2d66cb',mid:'#1c479f',dark:'#133584'},h),
        wood:rgba(h('#0b1b52'))
      })
    }
    return cache.get(key)
  }
}
export function makeTree({x,size,seed,kind='round',haze=0,when}){
  const list=skeleton(seed,kind),r=random(seed+400)
  const top=Math.min(...list.map(n=>n.y1)),height=-top+18
  const clumps=[]
  for(const n of list){
    if(n.level<(kind==='umbrella'?1:2)&&!n.tip)continue
    clumps.push({x:n.x1+(r()-.5)*9,y:n.y1+(r()-.5)*7+(kind==='umbrella'?0:2),r:(kind==='umbrella'?19:23)*(.8+r()*.42),v:Math.floor(r()*4),back:!n.tip||r()<.25,delay:.5-n.x1/110*.55+r()*.22,spin:(r()-.5)*.5})
  }
  for(const c of clumps)c.lit=!c.back&&c.x*.55-(c.y-top)*.8>-height*.28+(r()-.5)*16
  clumps.sort((a,b)=>(b.back-a.back)||(b.y-a.y))
  return {x,list,clumps,height,scale:size/height,kind,haze,when}
}
export const open=u=>{u=clamp(u);return u<=0?0:1+1.7*(u-1)**3*1.0+.7*(u-1)**2}
export function drawTree(g,tr,y,t,kit,wx=tr.x){
  const palette=kit(tr.haze,tr.kind==='umbrella'?.66:1),s=tr.scale
  g.save();g.translate(tr.x,y);g.scale(s,s)
  const field=(a,b)=>{const [dx,dy]=sway(a,b,wx,t,tr.height,.72);return [dx,dy]}
  const paint=(back,red)=>{
    for(const c of tr.clumps){
      if(c.back!==back)continue
      const [dx,dy]=field(c.x,c.y),u=(t-tr.when-c.delay)/1.35,k=open(u)
      const size=c.r*2.7,flutter=1+.018*Math.sin(t*2.4+c.x)
      g.save();g.translate(c.x+dx,c.y+dy);g.rotate(c.spin+dx*.012)
      if(!red&&k<.995){const z=size*.93*flutter;g.drawImage((back?palette.blueBack:c.lit?palette.blueLit:palette.blue)[c.v],-z/2,-z/2,z,z)}
      if(red&&k>0){
        const z=size*Math.max(0,k)*flutter
        g.globalAlpha=smooth(u*4)
        g.drawImage((back?palette.redBack:c.lit?palette.redLit:palette.red)[c.v],-z/2,-z/2,z,z)
        g.globalAlpha=1
        const shine=smooth(u*3)*(1-smooth((u-.3)/1.1))
        if(shine>.01)dab(g,'#ff9a6a',0,0,size*.52,size*.52,.5*shine*(1-tr.haze))
      }
      g.restore()
    }
  }
  // All dormant leaves sit beneath the new blossom, so the colour arrives without outlines.
  paint(true);paint(true,true)
  drawWood(g,tr.list,field,palette.wood)
  paint(false);paint(false,true)
  // A few fine branches read through the crown.
  g.globalAlpha=.62
  drawWood(g,tr.list,field,palette.wood,n=>n.level===1||n.level===0)
  g.globalAlpha=1
  g.restore()
}
// Scalloped conifer painted once, then leaned by the wind.
export function conifer(seed,light,dark){
  const c=sheet(256,420),g=c.getContext('2d'),r=random(seed)
  for(let i=0;i<5;i++)r()
  g.translate(128,410)
  g.fillStyle=rgba(dark);g.fillRect(-5,-60,10,62)
  const l=g.createLinearGradient(60,-390,-40,0);l.addColorStop(0,rgba(light));l.addColorStop(1,rgba(dark))
  const tiers=11,right=[],left=[]
  for(let i=0;i<tiers;i++){
    const u=(i+1)/tiers,y=-395+u*345,w=9+88*u**.92
    right.push([w*(.9+r()*.2),y+r()*7]);left.push([-w*(.9+r()*.2),y+r()*7])
  }
  g.beginPath();g.moveTo(0,-402)
  let py=-402
  for(const [x,y] of right){g.quadraticCurveTo(x*.62,py+8,x,y);g.quadraticCurveTo(x*.86,y+9,x*.58,y+1);py=y}
  g.lineTo(0,-38)
  py=left.at(-1)[1]
  for(let i=left.length-1;i>=0;i--){
    const [x,y]=left[i],prev=i?left[i-1][1]:-402
    g.lineTo(x*.58,y+1);g.quadraticCurveTo(x*.86,y+9,x,y);g.quadraticCurveTo(x*.62,prev+8,i?left[i-1][0]*.58:0,prev+1)
  }
  g.closePath();g.fillStyle=l;g.fill();g.clip()
  for(let i=0;i<70;i++){
    const u=r(),y=-390+u*350,x=(r()-.5)*170*u
    g.save();g.translate(x,y);g.rotate((x>0?.5:-.5)+Math.PI/2*0)
    g.globalAlpha=.10+.12*r()
    const s=9+20*u;g.drawImage(brush(x>-20*u?light:dark),-s,-s*.35,s*2,s*.7);g.restore()
  }
  return c
}
export function drawConifer(g,image,x,y,h,t){
  const w=h*256/420,lean=-wind(x,t)*.035
  g.save();g.translate(x,y);g.transform(1,0,-lean,1,0,0)
  g.drawImage(image,-w/2,-h*.985,w,h);g.restore()
}
