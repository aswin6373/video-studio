// The whole 2D kit. A film normally needs only renderStory. Import other pieces from their own files.
import {createStage2d} from './stage.mjs'
import {createLandscape} from './landscape.mjs'
import {createEffects} from './effects.mjs'
import {drawStickman,inkLooks} from './stickman.mjs'
import {drawPerson,personLooks} from './person.mjs'
import {dab} from './paint.mjs'
// world: options for createLandscape, or your own {behind, front, theme}.
// back/behind/over: (g, t, c, tools) => draw in world units before people, between ground and people, after people.
// screen: (g, t, c, tools) => draw in picture units, 1920 × 1080 centred on 960, 540, over everything.
// mood: (actor, c) => 'calm' | 'happy' | 'sad' | 'angry' | 'crying' for dressed people.
// talk: (actor, t) => 0 to 1, how open the mouth is. Use createTalk from speech.mjs. t is film time, like the sound.
export function renderStory(ctx,story,{world={},petals,behind,over,screen,mood,talk,shadows=true}={}){
  story.build()
  const stage=createStage2d(ctx),land=world.behind?world:createLandscape({ground:story.ground,...world}),fx=createEffects(story,land.theme,{petals})
  for(const f of story.actors)if(typeof f.look==='string'&&!inkLooks[f.look]&&!personLooks[f.look])throw Error(`${f.id} has unknown look "${f.look}". Use ${Object.keys({...inkLooks,...personLooks}).join(', ')}`)
  const tools={story,stage,land,solve:story.solve}
  return t=>{
    const c=story.actionTime(t),cam=story.cameraAt(c,t,stage.aspect),s=story.solve(c),{g}=stage,q={...tools,cam}
    stage.frame(cam,()=>{
      const middle=story.actors.reduce((n,f)=>n+s[f.id].hip[0],0)/story.actors.length
      land.behind(stage,t,cam,{shake:fx.shake(t),light:middle})
      stage.layer(1,()=>{
        behind?.(g,t,c,q)
        if(shadows)for(const f of story.actors)if(!personLooks[f.look]){const b=s[f.id],x=b.hip[0],air=Math.max(0,(story.ground(x)-Math.max(...b.feet.map(p=>p.p[1])))/f.H-.05);dab(g,land.theme.shadow,x-f.H*.07,story.ground(x)+4,f.H*(.30+.3*air),f.H*.041,.62/(1+air*3))}
        const layer=fx.world(g,t,c),sunX=((land.theme.sun?.x??1130)-960)*(1-cam.z)+cam.x
        for(const f of [...story.actors].reverse()){
          const hurt=story.hits.some(e=>e.on===f&&e.power>.29&&c>e.c&&c<e.c+.28)
          if(personLooks[f.look]||f.look?.coat)drawPerson(g,f,c,t,{solve:story.solve,mood:mood?.(f,c),talk:talk?.(f,t)});else drawStickman(g,f,c,t,{solve:story.solve,sunX,hurt})
        }
        layer.over();over?.(g,t,c,q)
      })
      land.front?.(stage,t,cam);fx.air(g,t,cam,stage);fx.screen(g,t,c);screen?.(g,t,c,q)
    })
  }
}
