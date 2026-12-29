// Ink people with swords: blades, scabbards, straw hat, face cloth, eyes that feel and mouths that speak. Drawn by renderSwords in swords.mjs.
import {drawStickman,inkLooks} from './stickman.mjs'
import {dab,rgba,glow} from './paint.mjs'
import {ramp,smooth} from './math.mjs'
const ink={...inkLooks.dark,near:['#14101c','#05040a'],far:'#1c1a2c',edge:'#a9d3e6',edgeAlpha:.55,rim:'#cfeefb',glow:null,eye:'#ffe9d2',slant:-.10,line:['rgba(150,190,215,.5)',.5,1]}
const pale={...inkLooks.white,palm:false,near:['#ffffff','#cfdcea'],far:'#92a9c4',rim:'#ffe0b0',edge:'#23344f',edgeAlpha:.8,eye:'#0d1c3a',slant:.30}
const red=['#f2202f','#a80d22'],grip='#8d1220',sheath='#3a1018'
// band: headband and sash. grip, sheath: the sword's cloth and scabbard. trail: the arc behind a fast blade.
// Copy one for a new person: look:{...swordLooks.pale, band:['#2e8f8a','#1b5f60']}
export const swordLooks={
  shadow:{...ink,eye:'#ff3a22',glow:'#ff2a18',slant:.32,band:red,trail:'#ff9a6a',grip,sheath,mouth:'#5c0a12',lip:'rgba(255,110,90,.8)'},
  dark:{...ink,band:red,trail:'#ff9a6a',grip,sheath},gold:{...ink,band:['#d9a441','#96682a'],trail:'#ffd98a',grip:'#7a5420',sheath:'#3a2a14'},
  pale:{...pale,band:['#1f78ff','#123f9c'],trail:'#cfe6ff'},
  ash:{...pale,near:['#e3e9f0','#9fb0c4'],far:'#6f829c',band:['#5b6f8d','#3d4d68'],trail:'#dfe9f5'},mist:{...pale,near:['#c9d5e2','#8397b0'],far:'#5d7090',band:['#2e8f8a','#1b5f60'],trail:'#dff5f0'},snow:{...pale,near:['#ffffff','#c3cedd'],far:'#8b9db8',band:['#7a5bc4','#4c3690'],trail:'#eee6ff'},
  folk:{near:['#4a3a86','#2a1c5c'],far:'#231650',edge:'#ffb48c',rim:'#ffcfa8',edgeAlpha:.35,eye:'#ffe9c8',band:['#d9a441','#96682a'],line:['rgba(255,190,150,.35)',.4,1],slant:0,trail:'#ffe9c8'},
  spirit:{...ink,near:['#fff3d6','#ffd793'],far:'#ffdca0',edge:'#fff2cc',rim:'#ffffff',edgeAlpha:.4,eye:'#a3632a',band:['#ffb066','#ff8d4a'],line:['rgba(255,190,110,.5)',.5,1],glow:null,trail:'#fff2cc'}
}
export const lookOf=f=>{const k=typeof f.look==='object'?f.look:swordLooks[f.look];if(!k)throw Error(`${f.id} has unknown look "${f.look}". Use ${Object.keys(swordLooks).join(', ')}`);return k}
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
// A solved body as this camera sees it. Units are world pixels, so the ink brushes keep their weight.
export function seen(q,view){
  const {project,u:k,ca,sa}=view,m0=project(q.hip)[2],P=p=>{const s=project([p[0],p[1],p[2]||0]);return [s[0]/k,s[1]/k,s[3]]},limb=l=>Object.fromEntries(Object.entries(l).map(([n,v])=>[n,Array.isArray(v)?P(v):v]))
  const near=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),mid=near(q.shoulders[1],q.shoulders[-1],.5),low=near(q.sockets[1],q.sockets[-1],.5),sh=j=>near(mid,q.shoulders[j],.64),so=j=>near(low,q.sockets[j],.60),fx=q.front[0]*ca-q.front[2]*sa,face=fx>=0?1:-1,g=q.gaze,up=[q.up[0]*ca-q.up[2]*sa,-q.up[1]],angle=Math.atan2(up[0],up[1])
  return {...q,H:q.f.H*m0*view.k/k,m:m0,hip:P(q.hip),waist:P(q.waist),neck:P(q.neck),head:P(q.head),shoulders:{1:P(sh(1)),[-1]:P(sh(-1))},sockets:{1:P(so(1)),[-1]:P(so(-1))},arms:{1:limb({...q.arms[1],shoulder:sh(1)}),[-1]:limb({...q.arms[-1],shoulder:sh(-1)})},legs:{1:limb({...q.legs[1],hip:so(1)}),[-1]:limb({...q.legs[-1],hip:so(-1)})},feet:q.feet.map(f=>({p:P(f.p)})),
    face,lead:face,o:{...q.o,C:Math.abs(fx),S:Math.sqrt(Math.max(0,1-fx*fx))},gaze:[g[0]*ca-g[2]*sa,g[1],g[0]*sa+g[2]*ca],angle,tilt:angle*face,spin:0}
}
const line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))g.lineTo(q[0],q[1]);g.stroke()}
// ---- steel: a slim curved blade, drawn between two points in space.
function steel(g,view,a,d,L,look,heavy,H){
  const {project,u:k}=view,at=u=>{const p=project(add(a,d,L*u));return [p[0]/k,p[1]/k,p[2]]},A=at(.07),B=at(1),n=Math.hypot(B[0]-A[0],B[1]-A[1])
  const handle=[at(-.23),at(.05)],W=H*.0092
  if(n>2){
    const nx=-(B[1]-A[1])/n,ny=(B[0]-A[0])/n,bend=H*.020*(heavy?1.7:1)*Math.min(1,n/(L*.7)),w=W*(heavy?1.35:1),pt=(u,s)=>{const p=at(.07+.93*u),q=bend*4*u*(1-u)+s;return [p[0]+nx*q*(d[0]>=0?-1:1),p[1]+ny*q*(d[0]>=0?-1:1)]}
    const path=()=>{g.beginPath();for(let i=0;i<=10;i++){const q=pt(i/10,w*A[2]*(1-.35*i/10));i?g.lineTo(...q):g.moveTo(...q)}const e=pt(1,0);g.lineTo(e[0]+(B[0]-A[0])/n*W*2.2,e[1]+(B[1]-A[1])/n*W*2.2);for(let i=10;i>=0;i--)g.lineTo(...pt(i/10,-w*A[2]*(1-.35*i/10)));g.closePath()}
    path();g.strokeStyle='rgba(10,18,34,.75)';g.lineWidth=1.6;g.stroke()
    const c=g.createLinearGradient(A[0],A[1],B[0],B[1]);c.addColorStop(0,'#9db4cc');c.addColorStop(.45,'#f4fbff');c.addColorStop(.62,'#b8cde2');c.addColorStop(1,'#ffffff');g.fillStyle=c;g.fill()
    line(g,'rgba(255,255,255,.9)',.7,pt(.02,-w*.5),pt(.5,-w*.45),pt(.97,-w*.2))
  }
  line(g,'#05060c',W*3.4,...handle);line(g,look.grip||'#33507e',W*2,...handle)
  const m=at(.06),e=n>2?[-(B[1]-A[1])/n,(B[0]-A[0])/n]:[1,0];line(g,'#d8ab5c',W*2.2,[m[0]-e[0]*W*3.4,m[1]-e[1]*W*3.4],[m[0]+e[0]*W*3.4,m[1]+e[1]*W*3.4])
}
// The scabbard hangs across the back.
export function backStrap(q){const H=q.f.H,b=q.front.map(v=>-v),top=add(add(q.neck,b,.055*H),[0,-.05*H,0]),end=add(add(q.hip,b,.15*H),[0,.02*H,0]);const side=[q.front[2]*.10*H,0,-q.front[0]*.10*H];return [add(top,side,-1),add(end,side,1)]}
function hat(g,q,view,H,tilt=0){
  const r=H*.078,[x,y]=q.head,squash=.164
  g.save();g.translate(x,y);g.rotate(q.angle+tilt*q.face);g.translate(-q.face*q.o.C*r*.10,-r*.46)
  const R=r*2.75,h=r*1.42,by=R*Math.min(.3,squash)
  g.beginPath();g.moveTo(-R,0);g.quadraticCurveTo(-R*.40,-h*.72,-r*.16,-h);g.quadraticCurveTo(0,-h*1.10,r*.16,-h);g.quadraticCurveTo(R*.40,-h*.72,R,0);g.quadraticCurveTo(R*.5,by,0,by);g.quadraticCurveTo(-R*.5,by,-R,0);g.closePath()
  const l=g.createLinearGradient(-R,-h,R*.9,by);l.addColorStop(0,'#2b2119');l.addColorStop(.45,'#8a6a40');l.addColorStop(.72,'#e0b878');l.addColorStop(1,'#6b4d2c');g.fillStyle=l;g.fill();g.strokeStyle='rgba(12,9,12,.9)';g.lineWidth=1.1;g.stroke()
  g.save();g.clip();for(let i=-9;i<=9;i++){g.strokeStyle='rgba(38,24,14,.45)';g.lineWidth=.7;g.beginPath();g.moveTo(i*r*.02,-h);g.quadraticCurveTo(i*R*.045,-h*.6,i*R*.115,by);g.stroke()}
  for(const u of [.34,.62,.86]){g.strokeStyle='rgba(38,24,14,.38)';g.lineWidth=.8;g.beginPath();g.moveTo(-R*u,-h*(1-u)*.92);g.quadraticCurveTo(0,-h*(1-u)*.92+by*u*1.3,R*u,-h*(1-u)*.92);g.stroke()}g.restore()
  g.strokeStyle='rgba(255,226,170,.75)';g.lineWidth=.9;g.beginPath();g.moveTo(-R*.98,.4);g.quadraticCurveTo(-R*.5,by+.2,0,by+.2);g.quadraticCurveTo(R*.5,by+.2,R*.98,.4);g.stroke();g.restore()
}
// extra per person: {mood, talk, hat, mask, shut, strap, sword:'hand'|'back'|'none', look, alpha}
export function drawFigure(g,scene,f,view,t,extra={}){
  const {c,u:k}=view,memo=new Map(),S=x=>{const key=x.toFixed(5);if(!memo.has(key)){const b=seen(scene.solve(x)[f.id],view);if(f.rise&&x<c-1e-6){const d=(f.rise(c)-f.rise(x))*b.m*view.k/k;if(d>0)for(const n of ['hip','waist','neck','head'])b[n]=[b[n][0]-b.face*d*.42,b[n][1]+d*.66,b[n][2]]}memo.set(key,b)} // in a jump the cloth streams up and back, never straight up like a pole
    return {[f.id]:memo.get(key)}}
  const raw=scene.solve(c)[f.id];const q=S(c)[f.id];if(!(q.m>0)||q.m>5)return
  const base=extra.look||lookOf(f),mood=extra.mood||f.mood||'calm',slant={calm:base.slant,angry:.42,sad:-.34,fear:-.42,cold:.24}[mood]??base.slant,H=q.H
  const F={...f,H,ground:()=>1e6,look:{...base,slant},extras:{band:f.band!==false,sash:f.sash!==false,wraps:f.wraps!==false}}
  const y0=view.project([raw.hip[0],0,raw.hip[2]])[1]/k;F.ground=()=>y0+2
  const sword=extra.sword??(f.armed===false?'none':'hand'),strap=extra.strap??(f.armed!==false&&f.strap!==false),P=p=>{const s=view.project(p);return [s[0]/k,s[1]/k]}
  g.save();if(extra.alpha!==undefined)g.globalAlpha=extra.alpha
  const back=()=>{if(!strap)return;const [a,b]=backStrap(raw);line(g,'#06070e',H*.034,P(a),P(b));line(g,base.sheath||'#1a2c52',H*.020,P(a),P(b));line(g,'#c99a50',H*.030,P(add(a,add(b,a,-1),.03)),P(add(a,add(b,a,-1),.06)));if(sword==='back'){const d=add(a,b,-1),n=Math.hypot(...d),u=d.map(v=>v/n);line(g,'#05060c',H*.030,P(a),P(add(a,u,f.H*.17)));line(g,base.grip||'#33507e',H*.018,P(a),P(add(a,u,f.H*.17)));line(g,'#d8ab5c',H*.022,P(add(add(a,u,2),[u[1],-u[0],0],f.H*.028)),P(add(add(a,u,2),[u[1],-u[0],0],-f.H*.028)))}}
  const strapBehind=q.front[0]*view.sa+q.front[2]*view.ca>-.25;if(strapBehind)back()
  const blade=()=>{if(sword==='hand')steel(g,view,raw.hand,raw.blade,raw.reach,base,f.heavy,H)}
  const inFront=raw.blade[0]*view.sa+raw.blade[2]*view.ca>-.15;if(!inFront)blade()
  const hurt=extra.shut||scene.hits.some(h=>h.on===f&&h.power>.7&&h.kind!=='steel'&&c>h.c&&c<h.c+.5)
  drawStickman(g,F,c,t,{solve:S,sunX:extra.sun??q.hip[0]+400,hurt})
  if(!strapBehind)back();if(inFront)blade()
  const r=H*.078,[gx,gy,gz]=q.gaze,FX=Math.max(-1,Math.min(1,gx)),shown=smooth((gz+.75)/.4)
  if(f.bun){g.fillStyle=base.near[1];g.beginPath();g.arc(q.head[0]-FX*r*.8,q.head[1]-r*.85,r*.42,0,7);g.fill();line(g,base.band[0],r*.14,[q.head[0]-FX*r*.8-r*.5,q.head[1]-r*1.05],[q.head[0]-FX*r*.8+r*.55,q.head[1]-r*.65])}
  const masked=extra.mask??f.mask
  if(masked){ // a dark cloth over nose and mouth; only the red eyes show
    g.save();g.translate(q.head[0],q.head[1]);g.rotate(q.angle);g.beginPath();g.arc(0,0,r*1.0,0,7);g.clip()
    const look=Math.atan2(FX,gz)*.68,nose=Math.sin(look)*r*.80,turned=shown<.1,top=turned?.36:.30
    const edge=()=>{g.moveTo(-r*1.1,r*.30);if(turned)g.quadraticCurveTo(0,r*.5,r*1.1,r*.30);else{g.quadraticCurveTo(nose-r*.55,r*.50,nose-r*.16,r*top);g.quadraticCurveTo(nose,r*(top-.05),nose+r*.16,r*top);g.quadraticCurveTo(nose+r*.55,r*.50,r*1.1,r*.30)}}
    g.beginPath();edge();g.lineTo(r*1.1,r*1.2);g.lineTo(-r*1.1,r*1.2);g.closePath();const l=g.createLinearGradient(0,r*.25,0,r);l.addColorStop(0,'#3a4a68');l.addColorStop(.45,'#223049');l.addColorStop(1,'#111a2c');g.fillStyle=l;g.fill()
    g.lineCap='round';g.lineWidth=r*.035;const puff=(extra.talk||0)*.04;for(const [y,a] of [[.55,.5],[.70,.42],[.84,.35]]){g.strokeStyle=`rgba(8,13,26,${a+.2})`;g.beginPath();g.moveTo(-r,r*(y-.10));g.quadraticCurveTo(nose*.7,r*(y+.10+puff),r,r*(y-.12));g.stroke();g.strokeStyle=`rgba(130,158,196,${a*.5})`;g.beginPath();g.moveTo(-r,r*(y-.06));g.quadraticCurveTo(nose*.7,r*(y+.14+puff),r,r*(y-.08));g.stroke()}
    g.strokeStyle='rgba(168,196,226,.8)';g.lineWidth=r*.04;g.beginPath();edge();g.stroke();g.restore()}
  if(shown>.1){g.save();g.translate(q.head[0],q.head[1]);g.rotate(q.angle);g.globalAlpha*=shown;const look=Math.atan2(FX,gz)*.68
    const mx=Math.sin(look)*r*.78,open=masked?0:extra.talk||0
    if(open>.05){g.fillStyle=base.mouth||'#20304e';g.beginPath();g.ellipse(mx,r*.58,r*(.13+.07*open)*Math.max(.5,Math.cos(look)),r*(.03+.17*open),0,0,7);g.fill();if(base.lip){g.strokeStyle=base.lip;g.lineWidth=r*.035;g.stroke()}}
    else if(extra.face&&!masked){g.strokeStyle=base.lip||base.eye;g.globalAlpha*=.7;g.lineWidth=r*.055;g.lineCap='round';g.beginPath();const b={sad:-.07,fear:-.05,angry:-.06}[mood]||0;g.moveTo(mx-r*.17,r*.58-b*r);g.quadraticCurveTo(mx,r*.58+b*r,mx+r*.17,r*.58-b*r);g.stroke()}
    if((mood==='angry'||mood==='cold')&&!hurt)for(const e of [-.33,.33]){const x=Math.sin(look+e)*.80*r,w=r*.23*Math.max(.4,Math.cos(look+e)),s=Math.sign(e)*(mood==='angry'?1:.7);g.save();g.globalAlpha=shown;g.fillStyle=base.near[0];g.beginPath();g.moveTo(x-w,-r*.10);g.lineTo(x+w,-r*.10);g.lineTo(x+w,r*(.13-s*.10));g.lineTo(x-w,r*(.13+s*.10));g.closePath();g.fill();g.strokeStyle=base.eye;g.lineWidth=r*.05;g.lineCap='round';g.beginPath();g.moveTo(x-w*.9,r*(.13+s*.09));g.lineTo(x+w*.9,r*(.13-s*.09));g.stroke();g.restore()}
    else if(extra.brow){for(const e of [-.33,.33]){const x=Math.sin(look+e)*.8*r,w=r*.2*Math.max(.4,Math.cos(look+e)),s=Math.sign(e)*(mood==='angry'||mood==='cold'?1:-1);g.strokeStyle=base.eye;g.globalAlpha=.85*shown;g.lineWidth=r*.055;g.beginPath();g.moveTo(x-w,-r*.10+s*r*.07);g.lineTo(x+w,-r*.10-s*r*.07);g.stroke()}}
    g.restore()}
  if(extra.hat)hat(g,q,view,H,extra.hatTilt||0)
  g.restore()
}
// A clean arc behind a fast blade, drawn from many close moments so it stays round.
export function arcs(g,V,c,s){
  const P=V.project,k=V.k
  for(const h of s.hits){if(h.kind==='kick')continue
    for(const f of h.kind==='steel'?[h.by,h.on]:[h.by]){if(c<h.c-.22||c>h.c+.16)continue
      const n=30,fade=1-smooth((c-h.c-.02)/.14),pts=[];for(let i=0;i<=n;i++){const b=s.solve(Math.max(0,c-i*.0035))[f.id],at=u=>P(b.hand.map((v,j)=>v+b.blade[j]*b.reach*u));pts.push([at(1),at(.80)])}
      let L=0;pts.forEach((p,i)=>{if(i)L+=Math.hypot(p[0][0]-pts[i-1][0][0],p[0][1]-pts[i-1][0][1])});const go=ramp(L/k,45,130)*fade;if(go<.03)continue
      g.save();g.globalCompositeOperation='lighter';for(let i=1;i<=n;i++){const [a,b]=[pts[i-1],pts[i]],e=(1-i/n)**1.6*go;g.fillStyle=rgba(lookOf(f).trail||'#cfe6ff',.38*e);g.beginPath();g.moveTo(a[0][0],a[0][1]);g.lineTo(b[0][0],b[0][1]);g.lineTo(b[1][0],b[1][1]);g.lineTo(a[1][0],a[1][1]);g.fill()}g.restore()
    }}
}
// ---- what steel throws into the air
const hash=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
export function sparks(g,scene,view,t){
  const {k,project}=view
  scene.hits.forEach((h,n)=>{if(!h.p||h.kind==='miss')return
    const u=t-scene.filmTime(h.c);if(u<0||u>1.1)return
    const [x,y,m]=project(h.p),s=k*m
    if(h.kind==='steel'){
      const e=Math.exp(-u/.05);glow(g,'#fff1cf',x,y,s*(12+30*h.power)*(1+u*2),.9*e);glow(g,'#ffb35a',x,y,s*(40+80*h.power),.42*Math.exp(-u/.09))
      g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
      for(let i=0;i<34;i++){const a=hash(n,i)*6.283,v=(150+520*hash(i,n+3))*(.6+h.power*.6),life=.18+.5*hash(i,n+9);if(u>life)continue;const f=1-u/life,p=w=>[x+s*(Math.cos(a)*v*w*(1-w*.6)),y+s*(Math.sin(a)*v*w*(1-w*.6)-60*w+620*w*w)],A=p(u),B=p(Math.max(0,u-.028));g.strokeStyle=rgba(i%3?'#ffc66a':'#fff6dc',f);g.lineWidth=s*(.7+1.3*hash(i,5))*f+.4;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}
      if(u<.12){g.strokeStyle=rgba('#fff6df',(1-u/.12)*.9);for(let i=0;i<4;i++){const a=hash(n,40+i)*3.14,L=s*(26+46*h.power)*(1+u*4);g.lineWidth=s*1.8*(1-u/.12);g.beginPath();g.moveTo(x-Math.cos(a)*L,y-Math.sin(a)*L);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()}}
      g.restore()
    }else{ // a cut or kick: a burst of red leaves, never blood
      const q=Math.exp(-u/.07);glow(g,h.kind==='cut'?'#ff5038':'#ffe2b8',x,y,s*(50+80*h.power),.8*q)
      for(let i=0;i<(h.kind==='cut'?46:16);i++){const a=hash(n,i+60)*6.283,v=(90+300*hash(i,n+61))*h.power,w=u/(1+.2*hash(i,2));if(w>1)continue;const r=1-(1-w)**2.2,X=x+s*Math.cos(a)*v*r*.7,Y=y+s*(Math.sin(a)*v*r*.5+70*w*w);g.save();g.globalAlpha=1-w;g.translate(X,Y);g.rotate(a+u*7);g.scale(1,.55);g.fillStyle=i%3?'#d9203a':'#ff6a4a';g.beginPath();g.ellipse(0,0,s*(2+3*hash(i,7)),s*(1.4+2*hash(i,7)),0,0,7);g.fill();g.restore()}
    }})
  // feet and falling bodies lift dust
  for(const l of [...scene.landings.filter(l=>l.c>.2),...scene.falls.map(f=>({...f,wide:1,x:scene.solve(f.c)[f.f.id].hip[0]}))]){const u=t-scene.filmTime(l.c),T=l.wide?1.4:.55;if(u<0||u>T||(!l.wide&&l.force<.45))continue;const z=scene.solve(l.c)[l.f.id].hip[2],w=u/T,rise=l.f.rise?.(l.c)||0
    for(let i=0;i<(l.wide?16:5);i++){const e=1-(1-w)**2.2,[x,y,m]=project([l.x+(hash(i,l.x)-.5)*(l.wide?300:70)*l.force*e,rise-(4+34*hash(i,9))*l.force*e,z+(hash(i,4)-.5)*70*e]);dab(g,i%2?'#a9b7cc':'#6d7a94',x,y,k*m*(6+22*hash(i,3))*(.5+l.force)*(.5+w),k*m*(4+13*hash(i,3))*(.5+l.force)*(.5+w),.22*(1-w)**1.5)}}
}
export function shadow(g,view,q,strength=.7){const lift=Math.max(0,-Math.max(...q.feet.map(f=>f.p[1])))/170,[x,y,m]=view.project([q.hip[0],0,q.hip[2]]),s=view.k*m;dab(g,'#04060f',x,y+s*2,s*q.f.H*(.36+.2*lift),s*q.f.H*.053,strength/(1+lift*3))}
