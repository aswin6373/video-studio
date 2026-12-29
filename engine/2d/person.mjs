// A dressed storybook person: coat, scarf, hair and a small profile face, drawn on the same recorded joints
// as the stickman. Set actor look to one of these names or to your own colours in the same shape.
import {wind,mix,ramp,clamp} from './math.mjs'
import {limb,dab} from './paint.mjs'
const S={skin:'#ffb08c',shade:'#ee7f6c',lit:'#ffcfa8',line:'#3a1240'}
export const personLooks={
  elder:{...S,coat:['#ff7060','#e23247','#a51a3c'],leg:'#7c1638',legFar:'#5c1236',hair:'#f7d9cc',hairDark:'#e3b4ad',scarf:['#ffd2a4','#f39a78'],sleeve:'#ee4450',sleeveFar:'#a81d3e',beard:true},
  mother:{...S,coat:['#ff9576','#f45a50','#c02c44'],leg:'#8c1a3c',legFar:'#661438',hair:'#231a55',hairDark:'#171345',scarf:['#ff5b56','#c01f3f'],sleeve:'#fb6c5a',sleeveFar:'#c23a48',bun:true},
  child:{...S,coat:['#ffc08a','#ff8462','#e04a4c'],leg:'#8c1a3c',legFar:'#661438',hair:'#2a1c56',hairDark:'#1a1548',scarf:['#ff4650','#c01c3e'],sleeve:'#ff9a6e',sleeveFar:'#d85450',child:true},
  man:{...S,skin:'#c98258',shade:'#a5613f',lit:'#e0a070',coat:['#5f93c8','#3b6ca6','#244a7c'],leg:'#2a3350',legFar:'#1c2340',hair:'#1d1626',hairDark:'#120d1a',scarf:['#f2c14e','#c98a24'],sleeve:'#4c80b8',sleeveFar:'#2c568c'},
  girl:{...S,skin:'#d99468',shade:'#b46f4a',lit:'#eeb488',coat:['#ffe08a','#f7b84a','#d8872c'],leg:'#5a3a6c',legFar:'#452c56',hair:'#1f1420',hairDark:'#140c16',scarf:['#3fb8a0','#238070'],sleeve:'#fbc863',sleeveFar:'#cf8a34',child:true,bun:true}
}
export function drawPerson(g,f,c,t,{solve,mood,talk=0}){
  const k=typeof f.look==='string'?personLooks[f.look]:f.look;if(!k)throw Error('No look called '+f.look)
  const q=solve(c)[f.id],H=f.H,face=q.face,turn=mix(.42,1,q.o.C),[hx,hy]=q.hip,L=p=>[(p[0]-hx)*face,p[1]-hy],feel=mood||'calm',ground=f.ground
  const r=H*(k.child?.104:.072),neck=L(q.neck),top=[neck[0],neck[1]+H*.012],air=wind(hx,t),before=L(solve(Math.max(0,c-.12))[f.id].hip)
  const near=q.shoulders[1][2]*1>q.shoulders[-1][2]?1:-1,legNear=q.sockets[1][2]>q.sockets[-1][2]?1:-1
  dab(g,'#0a1746',hx-4,ground(hx)+3,H*.3,H*.035,.45,Math.atan2(ground(hx+20)-ground(hx-20),40))
  g.save();g.translate(hx,hy);g.scale(face,1)
  const leg=(j,color)=>{
    const l=q.legs[j],h=L(l.hip),n=L(l.knee),a=L(l.ankle),heel=L(l.heel),toe=L(l.toe),tip=L(l.tip),w=H;g.fillStyle=color
    g.beginPath();limb(g,...h,w*.050,...n,w*.034);g.fill();g.beginPath();limb(g,...n,w*.034,...a,w*.021);g.fill()
    g.beginPath();limb(g,...a,w*.023,...heel,w*.018);limb(g,...heel,w*.018,...toe,w*.019);limb(g,...a,w*.021,...toe,w*.018);limb(g,...toe,w*.019,...tip,w*.014);g.fill()
  }
  const arm=(j,color)=>{
    const a=q.arms[j],s=L(a.shoulder),e=L(a.elbow),h=L(a.hand),wrist=[mix(e[0],h[0],.84),mix(e[1],h[1],.84)],d=Math.atan2(h[1]-e[1],h[0]-e[0])
    g.fillStyle=k.skin;g.beginPath();limb(g,...wrist,H*.017,...h,H*.017);g.fill();g.beginPath();limb(g,h[0]-Math.cos(d)*H*.012,h[1]-Math.sin(d)*H*.012,H*.010,h[0]+Math.cos(d-.8)*H*.016,h[1]+Math.sin(d-.8)*H*.016,H*.008);g.fill()
    g.fillStyle=color;g.beginPath();limb(g,s[0],s[1]+H*.008,H*.036,...e,H*.029);g.fill();g.beginPath();limb(g,...e,H*.029,...wrist,H*.026);g.fill()
  }
  arm(-near,k.sleeveFar);leg(-legNear,k.legFar);leg(legNear,k.leg)
  // Coat: one flowing silhouette. The hem is pushed by whichever thigh leads and trails.
  const knees=[1,-1].map(j=>{const h=L(q.legs[j].hip),n=L(q.legs[j].knee);return mix(h[0],n[0],.55)}),hem=H*(k.child?.085:k.beard?.14:.115),sh=[mix(0,neck[0],.96),neck[1]+H*.055]
  const w=mix(.72,1,q.o.C),ahead=Math.max(H*.082*w,Math.max(...knees)+H*.05),behind=Math.max(H*.088*w,H*.05-Math.min(...knees)),back=-(air*.045*H*face)+(before[0])*.35
  const m=(u,x)=>[sh[0]*u+x*H*w,sh[1]*u];g.beginPath();g.moveTo(top[0]+H*.022,top[1]+H*.004)
  g.bezierCurveTo(sh[0]+H*.075*w,sh[1]-H*.01,...m(.6,.086),...m(.24,.066));g.bezierCurveTo(H*.078*w,H*.02,ahead*.97+back*.2,hem*.55,ahead+back*.25,hem)
  g.bezierCurveTo(ahead*.35+back*.6,hem+H*.026+Math.sin(t*2.4)*H*.005,-behind*.4+back*.8,hem-H*.008,-behind*1.06+back,hem+H*.012+Math.sin(t*2.9+1)*H*.006)
  g.bezierCurveTo(-H*.115*w+back*.6,hem*.3,...m(.22,-.078),...m(.5,-.066));g.bezierCurveTo(...m(.8,-.080),sh[0]-H*.080*w,sh[1]-H*.02,top[0]-H*.022,top[1]+H*.004);g.closePath()
  const l=g.createLinearGradient(H*.12,-H*.34,-H*.13,hem);l.addColorStop(0,k.coat[0]);l.addColorStop(.42,k.coat[1]);l.addColorStop(1,k.coat[2]);g.fillStyle=l;g.fill()
  g.save();g.clip();dab(g,k.coat[2],-H*.05,-H*.02,H*.035,H*.23,.5,.12);dab(g,k.coat[0],H*.055,-H*.13,H*.03,H*.15,.55,.05);dab(g,k.coat[2],H*.02,hem*.7,H*.018,H*.12,.5,-.1);g.restore()
  // Neck and loose scarf ends.
  const head=L(q.head),nod=clamp(q.tilt*.5+.5)-.5;g.fillStyle=k.shade;g.beginPath();limb(g,top[0],top[1]+H*.01,H*.023,mix(top[0],head[0],.6),mix(top[1],head[1],.6),H*.021);g.fill()
  const tail=(len,p,color,wd)=>{const A=[],B=[];for(let i=0;i<=12;i++){const u=i/12,X=top[0]-H*.02-u*len*H*(.55+.45*clamp(air))+before[0]*u*.7,Y=top[1]+H*.012+u*u*H*(.16-.10*clamp(air))+Math.sin(t*4.1-u*4.6+p)*.045*H*u,ww=H*wd*(1-.35*u);A.push([X,Y-ww]);B.push([X,Y+ww])}
    g.fillStyle=color;g.beginPath();[...A,...B.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
  if(k.scarf){tail(k.child?.30:.23,0,k.scarf[1],.018);tail(k.child?.24:.18,1.3,k.scarf[0],.017)}
  g.save();g.translate(head[0],head[1]-H*(k.child?.012:0));g.rotate(nod*1.4);g.scale(turn,1)
  if(k.bun){g.fillStyle=k.hairDark;g.beginPath();g.ellipse(-r*1.12,r*.12,r*.46,r*.42,.3,0,7);g.fill()}
  if(k.beard){g.fillStyle=k.hair;g.beginPath();g.moveTo(r*.86,r*.36);g.bezierCurveTo(r*1.1,r*1.1,r*.6,r*1.75,r*.28,r*1.72);g.bezierCurveTo(r*.05,r*1.3,-r*.2,r*.9,-r*.12,r*.3);g.closePath();g.fill()}
  g.beginPath();g.moveTo(-r*.2,-r*.98);g.bezierCurveTo(r*.5,-r*1.05,r*.9,-r*.62,r*.9,-r*.2);g.bezierCurveTo(r*.92,-r*.06,r*1.13,r*.1,r*1.08,r*.2)
  g.bezierCurveTo(r*1.05,r*.29,r*.9,r*.25,r*.9,r*.36);g.bezierCurveTo(r*.94,r*.7,r*.62,r*.95,r*.18,r*.95);g.bezierCurveTo(-r*.6,r*.95,-r*.98,r*.45,-r*.98,-r*.05);g.bezierCurveTo(-r*.98,-r*.6,-r*.7,-r*.95,-r*.2,-r*.98);g.closePath()
  const skin=g.createLinearGradient(r,-r*.6,-r*.7,r*.8);skin.addColorStop(0,k.lit);skin.addColorStop(.5,k.skin);skin.addColorStop(1,k.shade);g.fillStyle=skin;g.fill();dab(g,'#ff5a58',r*.48,r*.38,r*.34,r*.24,.4)
  const blink=((t+f.phase*3.1)%3.7)<.13?.12:1,smile=feel==='happy'?1:feel==='sad'||feel==='crying'?-1:0,open=clamp(talk);g.strokeStyle=g.fillStyle=k.line;g.lineCap='round'
  if(feel==='crying'){g.lineWidth=r*.09;g.beginPath();g.arc(r*.55,-r*.12,r*.16,Math.PI*.12,Math.PI*.88);g.stroke()}else if(smile>0||k.beard){g.lineWidth=r*.09;g.beginPath();g.arc(r*.55,r*.04,r*.16,Math.PI*1.12,Math.PI*1.9);g.stroke()}else{g.beginPath();g.ellipse(r*.56,-r*.02,r*.085,r*.14*blink,0,0,7);g.fill()}
  g.lineWidth=r*(feel==='angry'?.09:.065);g.beginPath();if(feel==='angry'){g.moveTo(r*.40,-r*.42);g.quadraticCurveTo(r*.6,-r*.34,r*.80,-r*.20)}else{g.moveTo(r*.46,-r*(.32+.10*Math.max(0,-smile)));g.quadraticCurveTo(r*.6,-r*.4,r*.74,-r*.31)}g.stroke()
  if(open>.06){ // A speaking mouth: dark inside, a hint of tongue, wider and taller with the voice.
    const mx=r*.73,my=r*(.53+.05*open),mw=r*(.13+.05*open),mh=r*(.035+.17*open)
    g.save();g.beginPath();g.ellipse(mx,my,mw,mh,.06-.12*smile,0,7);g.fillStyle='#4a1026';g.fill();g.clip();g.fillStyle='#e0566a';g.beginPath();g.ellipse(mx-r*.03,my+mh*.95,mw*.8,mh*.6,0,0,7);g.fill();g.restore()
  }else if(!k.beard){g.lineWidth=r*.07;g.beginPath();g.moveTo(r*.58,r*(.5-.03*smile));g.quadraticCurveTo(r*.7,r*(.55+.09*smile),r*.85,r*(.49-.05*smile));g.stroke()}
  g.fillStyle=k.shade;g.beginPath();g.ellipse(-r*.14,r*.14,r*.15,r*.21,-.1,0,7);g.fill()
  g.fillStyle=k.hair;g.beginPath();g.moveTo(r*.56,-r*.72);g.bezierCurveTo(r*.1,-r*1.36,-r*.98,-r*1.2,-r*1.1,-r*.16);g.bezierCurveTo(-r*1.16,r*.4,-r*.9,r*.78,-r*.5,r*.86);g.bezierCurveTo(-r*.6,r*.5,-r*.38,r*.2,-r*.25,-r*.02);g.bezierCurveTo(-r*.05,-r*.38,r*.3,-r*.42,r*.56,-r*.72);g.closePath();g.fill()
  g.save();g.clip();dab(g,k.beard?'#fff4e6':'#5a3f92',-r*.2,-r*.8,r*.6,r*.24,.5,-.35);g.restore();g.restore()
  if(k.scarf){g.fillStyle=k.scarf[0];g.beginPath();g.ellipse(top[0]+H*.004,top[1]+H*.002,H*.052,H*.024,-.12,0,7);g.fill();g.fillStyle=k.scarf[1];g.beginPath();g.ellipse(top[0]-H*.004,top[1]+H*.018,H*.05,H*.017,-.05,0,7);g.fill()}
  arm(near,k.sleeve);g.restore()
}
