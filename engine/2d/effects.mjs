// Everything contact throws up: flashes, sparks, rings, dust, thrown petals, light trails, drifting leaves.
import {random} from '../timeline/index.mjs'
import {smooth,project} from './math.mjs'
import {dab,glow,rgba,leafShape} from './paint.mjs'
import {inkLooks} from './stickman.mjs'
export function createEffects(story,theme,{petals:amount=70}={}){
  const r=random(4711),ground=story.ground;for(let i=0;i<8;i++)r()
  const look=f=>(typeof f.look==='string'?inkLooks[f.look]:f.look)||{trail:'#ffffff'}
  const events=story.hits.filter(e=>e.power||e.block).map(e=>{const power=e.block?.22:e.power,p=story.contact(e);return {e,p,c:e.c,t:story.filmTime(e.c),power,dir:e.way,bits:Array.from({length:Math.round(6+power*24)},()=>({a:r()*6.283,v:.35+r(),s:r(),q:r()*7})),rays:Array.from({length:Math.round(5+power*9)},()=>[r()*6.283,.5+r()*.8,r()])}})
  const falls=story.falls.map(l=>({...l,x:story.solve(l.c)[l.f.id].hip[0]}))
  const puffs=[...story.landings.filter(l=>l.c>.3).map(l=>({c:l.c,x:l.x,force:(.10+.3*l.force)*l.f.H/170,wide:0})),...falls.map(l=>({c:l.c,x:l.x,force:l.force,wide:1}))].map(l=>({...l,t:story.filmTime(l.c),bits:Array.from({length:l.wide?22:6},()=>[r()-.5,r(),r()])}))
  for(const {a,b,f} of story.skids)for(let i=0;i<14;i++){const c=a+(b-a)*i/14;puffs.push({c,t:story.filmTime(c),x:story.solve(c)[f.id].hip[0]+f.H*(.05+.15*r()),force:.42*(1-i/18),wide:0,bits:Array.from({length:3},()=>[r()-.5,r(),r()])})}
  const petals=Array.from({length:amount},(_,i)=>({x:r(),y:r(),z:.72+r()*.75,s:2.6+r()*3,p:r()*7,v:.7+r()*.7,i}))
  function dust(g,t){
    for(const l of puffs){
      const u=(t-l.t)/(l.wide?1.5:.85);if(u<0||u>1)continue
      const y=ground(l.x)
      for(const [a,b,s] of l.bits){
        const e=1-(1-u)**2.4,x=l.x+a*(l.wide?260:60)*l.force*e,h=(8+44*b)*l.force*e,R=(5+20*s)*(.4+l.force)*(.5+1.1*u)
        dab(g,s>.5?theme.dust[0]:theme.dust[1],x-u*10,y+2-h,R,R*.62,.34*(1-u)**1.4*Math.min(1,.45+l.force))
      }
      if(l.wide){ // torn blossoms and blades
        g.fillStyle=theme.petals[0]
        for(const [a,b,s] of l.bits){const q=u*1.5,x=l.x+a*330*l.force*q,h=(190*b*l.force)*q-190*q*q*l.force*.8;if(h<-4)continue;g.save();g.globalAlpha=(1-u)*.95;g.translate(x,y-h);g.rotate(s*7+t*6*(a>0?1:-1));g.scale(1,.55);leafShape(g,2.2+s*2.2);g.fill();g.restore()}
      }
    }
  }
  function impacts(g,t){
    for(const v of events){
      const u=t-v.t,[x,y]=v.p,P=v.power,H=v.e.by.H;if(u<0||u>1.2)continue
      const heavy=P>.8,life=heavy?.42:.2,k=u/life
      if(k<1){
        const f=(1-k)**2
        glow(g,look(v.e.by).flash||'#fff4dc',x,y,H*(.04+.40*P*P**.4)*(1+k*.6),.7*f)
        glow(g,'#fff4dc',x,y,H*(.035+.13*P*P**.4),f*(heavy?1:.75))
        g.save();g.globalCompositeOperation='lighter';g.translate(x,y)
        for(const [a,l,w] of v.rays){ // short brush flicks thrown out by the contact
          const r0=H*(.05+.30*P*k**.6),r1=r0+H*(.05+.30*P)*l*(1-k),q=H*(.004+.007*w)*(1-k)
          const c=Math.cos(a),s=Math.sin(a);g.fillStyle=rgba('#fff0cf',.9*f);g.beginPath();g.moveTo(c*r0-s*q,s*r0+c*q);g.lineTo(c*r1,s*r1);g.lineTo(c*r0+s*q,s*r0-c*q);g.closePath();g.fill()
        }
        g.restore()
      }
      if(heavy){ // one thin ring of pressure
        const q=u/.75;if(q<1){const R=H*(.2+1.9*P*(1-(1-q)**2.6));g.save();g.translate(x,y);g.scale(1,.8);g.globalCompositeOperation='lighter';g.strokeStyle=rgba('#ffd9b0',.5*(1-q)**1.6);g.lineWidth=H*.03*(1-q)+.4;g.beginPath();g.arc(0,0,R,0,7);g.stroke();g.restore()}
      }
      if(!v.e.block)for(const b of v.bits){ // petals and sparks carried by the blow
        const q=u/(.55+.6*b.s);if(q>1)continue
        const e=1-(1-q)**2,X=x+(Math.cos(b.a)*.75+v.dir*.6)*b.v*H*.75*P*e,Y=y+Math.sin(b.a)*b.v*H*.5*P*e+H*.22*q*q
        g.save();g.globalAlpha=(1-q)*.95;g.translate(X,Y);g.rotate(b.q+t*5);g.scale(1,.55);g.fillStyle=b.s>.5?theme.petals[0]:theme.petals[1];leafShape(g,1.5+b.s*2.4);g.fill();g.restore()
      }
    }
  }
  function drawTrails(g,c){
    for(const e of story.hits){const H=e.by.H
      if(c<e.c-.16||c>e.c+.26)continue
      const k=look(e.by),n=16,pts=[],end=Math.min(c,e.c+.1),fade=1-smooth((c-e.c)/.16)
      if(fade<=0)continue
      for(let i=0;i<=n;i++){const q=story.solve(end-i*(e.kick?.010:.0075))[e.by.id],p=e.kick?q.legs[e.j].ankle:q.arms[e.j].hand;pts.push(p)}
      const total=pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);if(total<H*.12)continue
      const w=H*(e.kick?.050:.034)
      for(let pass=0;pass<2;pass++){
        const L=[],R=[]
        pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=(pass?.45:1)*w*(1-i/n)**.8*Math.min(1,total/(H*.4));L.push([p[0]-(b[1]-a[1])/d*q,p[1]+(b[0]-a[0])/d*q]);R.push([p[0]+(b[1]-a[1])/d*q,p[1]-(b[0]-a[0])/d*q])})
        g.fillStyle=rgba(pass?'#ffffff':k.trail,(pass?.20:.20)*fade);g.beginPath();[...L,...R.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()
      }
    }
  }
  return {
    world(g,t,c){dust(g,t);return {over(){drawTrails(g,c);impacts(g,t)}}},
    shake:t=>events.reduce((s,v)=>{const u=t-v.t;return s+(u>0&&v.power>.6?v.power*7*Math.exp(-u/.5):0)},0),
    // Leaves on the wind in front of and behind the action, thrown outwards by the heaviest blows.
    air(g,t,cam,{left,right}){
      const base=ground(cam.x),span=2300
      for(const p of petals){
        const w=((p.x*span+t*-88*p.v)%span+span)%span-span/2,Y=base-430+((p.y*560+t*21*p.v)%560)+18*Math.sin(t*1.1*p.v+p.p)
        const q=project(cam,cam.x+(((w*p.z-cam.x)%span+span*1.5)%span-span/2),Y,Math.max(p.z,cam.z+.16)),k=Math.min(q.k,3.4);if(q.x<left-40||q.x>right+40)continue
        let dx=0,dy=0;for(const v of events)if(v.power>.8){const u=t-v.t;if(u>0&&u<2.5){const A=v.power*150*(1-Math.exp(-u/.16))*Math.exp(-u/.9);dx+=A*Math.sign(q.x-960||1)*(.4+p.y);dy-=A*.5*p.x}}
        g.save();g.globalAlpha=.9;g.translate(q.x+dx,q.y+dy);g.rotate(p.p+t*.9*p.v+Math.sin(t*1.9+p.p)*.7);g.scale(1,.35+.6*Math.abs(Math.sin(t*1.5*p.v+p.p)));g.fillStyle=theme.petals[p.i%3?0:1];leafShape(g,p.s*k*.8);g.fill();g.restore()
      }
    },
    // In slow motion the edges fall away, and a heavy blow flashes for a moment.
    screen(g,t,c){
      const hush=smooth(story.slowness(c)*1.15)*.5
      if(hush>.01){const v=g.createRadialGradient(960,560,380,960,560,1150);v.addColorStop(0,'rgba(6,12,46,0)');v.addColorStop(1,`rgba(6,12,46,${hush.toFixed(3)})`);g.fillStyle=v;g.fillRect(-200,-200,2320,1480)}
      for(const v of events)if(v.power>.8){const u=t-v.t;if(u>=0&&u<.10){g.fillStyle=`rgba(255,240,220,${(.14*(1-u/.10)).toFixed(3)})`;g.fillRect(-200,-200,2320,1480)}}
    }
  }
}
