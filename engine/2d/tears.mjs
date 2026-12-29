// tears(g, seen body with floor, start, now, seed). renderSwords calls it for everyone named in `weep`.
// Real crying: water wells up in the eye, runs down the curve of the cheek, hangs at the chin and falls to the ground.
import {smooth} from './math.mjs'
const hash=(i,n)=>{const s=Math.sin(i*127.1+n*311.7)*43758.5453;return s-Math.floor(s)}
export function tears(g,q,start,t,seed,{pale=false,G=953}={}){
  const r=q.H*.078,[gx,,gz]=q.gaze,shown=smooth((gz+.75)/.4);if(t<start||shown<.1||r<4)return
  const look=Math.atan2(Math.max(-1,Math.min(1,gx)),gz)*.68,ca=Math.cos(q.angle),sa=Math.sin(q.angle),at=(x,y)=>[q.head[0]+x*ca-y*sa,q.head[1]+x*sa+y*ca],body=pale?'#58b4f2':'#c4ecff',light='#ffffff'
  g.save();g.globalAlpha*=shown;g.lineCap='round';g.lineJoin='round'
  for(const [n,e] of [[0,-.33],[1,.33]]){
    const ex=Math.sin(look+e)*.80,wide=Math.max(.35,Math.cos(look+e)),wet=smooth((t-start)/.5)
    // the wet lower lid
    g.strokeStyle=body;g.globalAlpha=.9*wet*shown;g.lineWidth=r*.045;g.beginPath();g.moveTo(...at(r*(ex-.15*wide),r*.32));g.quadraticCurveTo(...at(r*ex,r*(.40+.03*Math.sin(t*5+n))),...at(r*(ex+.15*wide),r*.32));g.stroke()
    const jaw=Math.min(.93,Math.sqrt(Math.max(.05,1-(ex*.93)**2))*.97),path=u=>at(r*(ex*(1-.07*u)+.035*Math.sin(u*7+n*2+seed)),r*(.35+(jaw-.35)*u))
    // three drops follow each other down each cheek, never in step
    for(let k=0;k<3;k++){
      const P=1.9+.5*hash(k+n*3,seed),v=t-start-.25-(k/3)*P-n*.31;if(v<0)continue;const a=(v%P)
      const well=.42,run=.78,hang=.12
      if(a<well){const u=a/well,[x,y]=path(0);drop(x,y+r*.02,r*.058*smooth(u),.5)}
      else if(a<well+run){const u=((a-well)/run)**1.55,back=Math.max(0,u-.5);g.globalAlpha=.75*shown;g.strokeStyle=body;for(let i=0;i<7;i++){const p=back+(u-back)*i/7,p2=back+(u-back)*(i+1)/7;g.lineWidth=r*(.012+.045*(i+1)/7);g.beginPath();g.moveTo(...path(p));g.lineTo(...path(p2));g.stroke()}const [x,y]=path(u);drop(x,y,r*.058,1.1)}
      else if(a<well+run+hang){const u=(a-well-run)/hang,[x,y]=path(1);g.globalAlpha=.5*shown*(1-u);g.strokeStyle=body;g.lineWidth=r*.05;g.beginPath();g.moveTo(...path(.5+.4*u));g.lineTo(x,y);g.stroke();drop(x,y+r*.05*u,r*(.058+.018*u),1.2)}
      else{const f=a-well-run-hang,[x,y]=path(1),Y=y+r*.05+.5*G*(q.H/170)*f*f;if(Y<q.floor)drop(x,Y,r*.062,1.5);else if(f<.62){const w=(f-.45)/.17;if(w>0&&w<1){g.globalAlpha=.7*(1-w)*shown;g.fillStyle=body;for(const s of [-1,1]){g.beginPath();g.arc(x+s*r*.35*w,q.floor-r*.3*Math.sin(w*3.1),r*.035,0,7);g.fill()}}}}
    }
  }
  g.restore()
  function drop(x,y,s,long){if(s<.15)return;g.globalAlpha=.96*shown;g.fillStyle=body;g.beginPath();g.moveTo(x,y-s*(1+1.1*long));g.bezierCurveTo(x+s*.35,y-s*.7,x+s,y-s*.35,x+s,y+s*.1);g.arc(x,y+s*.1,s,0,Math.PI);g.bezierCurveTo(x-s,y-s*.35,x-s*.35,y-s*.7,x,y-s*(1+1.1*long));g.fill();g.fillStyle=light;g.beginPath();g.arc(x-s*.32,y,s*.28,0,7);g.fill()}
}
