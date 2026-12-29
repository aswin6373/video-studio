// Draws a sword story. A film normally needs only renderSwords. Guide: docs/swords.md
import {createStage2d} from './stage.mjs'
import {createPlace,air} from './places.mjs'
import {drawFigure,seen,arcs,sparks,shadow} from './swordsman.mjs'
import {tears} from './tears.mjs'
import {rgba} from './paint.mjs'
import {smooth} from './math.mjs'
// place: a name from places.mjs, or your own. mood: (actor, c) => 'calm'|'angry'|'cold'|'sad'|'fear'. talk: from createTalk in speech.mjs.
// wear: (actor, c) => {hat, mask, sword:'hand'|'back'|'none', shut, alpha}. weep: {Mia: 3.5} starts real tears at that action second.
// behind, over: (g, t, c, V) in picture units before and after the people; V.project([x, y, z]) gives the place on the picture. screen: words over everything.
export function renderSwords(ctx,story,{place='redLake',mood,talk,wear,weep={},behind,over,screen}={}){
  story.build()
  const stage=createStage2d(ctx),{g}=stage,P=createPlace(place)
  for(const id in weep)if(!story.actors.some(f=>f.id===id))throw Error('weep: nobody is called '+id)
  return t=>{
    const c=story.actionTime(t),V=story.view(c,t,stage.aspect),b=story.solve(c),order=[...story.actors].sort((m,n)=>b[m.id].hip[2]-b[n.id].hip[2])
    stage.frame(V.cam,()=>{
      P.behind(stage,V,t);behind?.(g,t,c,V)
      for(const f of order)shadow(g,V,b[f.id])
      arcs(g,V,c,story)
      g.save();g.scale(V.u,V.u)
      for(const f of order){
        // Weeping people shut their eyes, open them for a moment, and tremble.
        const from=weep[f.id],crying=from!==undefined&&c>from,n=story.actors.indexOf(f),shut=crying&&c>from+1.1&&Math.sin(c*1.45+n*1.7+.2)>-.35,sob=crying?Math.sin(t*23)*Math.max(0,Math.sin(t*5.2+n*2))*.45*V.k/V.u:0
        g.save();g.translate(0,sob)
        drawFigure(g,story,f,V,t,{mood:mood?.(f,c),talk:talk?.(f,t)||(shut?.25+.2*Math.sin(t*9):0),hat:f.hat,face:V.k>2,brow:V.k>2,shut:shut||undefined,...wear?.(f,c)})
        if(crying)tears(g,{...seen(b[f.id],V),floor:V.project([0,0,b[f.id].hip[2]])[1]/V.u},from,c,n+3,{G:953*V.k/V.u})
        g.restore()
      }
      g.restore();sparks(g,story,V,t);over?.(g,t,c,V);P.front(stage,V,t)
      const gust=story.blows.reduce((n,h)=>{const e=t-h.t;return Math.max(n,e>0&&h.p>.9?Math.sin(Math.min(1,e/.25)*Math.PI/2)*Math.exp(-e):0)},0)
      if(P.air)air(g,P.air,V,t,1+1.8*gust)
      const still=smooth(story.slowness(c)*1.1)*.5;if(still>.01){const v=g.createRadialGradient(960,540,360,960,540,1150);v.addColorStop(0,'rgba(50,4,30,0)');v.addColorStop(1,rgba('#32041e',still));g.fillStyle=v;g.fillRect(-300,-300,2520,1700)}
      screen?.(g,t,c,V)
    })
  }
}
