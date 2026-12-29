// Movement tests. They are skipped until recorded moves are added (library/moves/README.md).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {hilltop} from '../engine/2d/math.mjs'
const skip=existsSync('library/moves/moves.json')?false:'no recorded moves yet'
const {checkStory}=await import('../engine/2d/check.mjs')
const {createStory,BLOWS,REACTIONS}=skip?{}:await import('../engine/2d/story.mjs')
const {moves}=skip?{}:await import('../engine/2d/actors.mjs')
const templates=readdirSync('templates',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
test('2D templates have clean movement in wide and tall frames',{skip},async()=>{
  for(const t of templates)if(existsSync(`templates/${t}/story.mjs`)){const need=await import(`../templates/${t}/story.mjs`).catch(e=>{if(/No move called|swords\.json/.test(e.message))return null;throw e});if(!need)continue // its moves are not added yet
    const {story}=need,p=JSON.parse(readFileSync(`templates/${t}/project.json`)),seconds=p.scenes.reduce((n,s)=>n+s.duration,0)
    for(const aspect of [16/9,9/16]){const r=checkStory(story,{seconds,aspect});assert.deepEqual(r.problems,[],t+'\n'+r.text(r.problems))}}
})
test('the checker catches a missed blow, a wrong length and twins walking',{skip},()=>{
  const s=createStory({length:4}),a=s.actor({id:'A',x:-300}),b=s.actor({id:'B',x:300,face:-1});a.goTo(0,-200);b.goTo(0,200)
  s.strike(3,a,'Rhand',b,'head',{power:.5});const said=checkStory(s,{seconds:5}).problems.map(p=>p.what).join('\n')
  assert.match(said,/misses/);assert.match(said,/length/);assert.match(said,/exactly alike/)
})
test('every attack, reaction and listed move exists',{skip:skip||!moves['Meia Lua De Compasso']&&'only some moves added'},()=>{
  const list=readFileSync('library/moves/README.md','utf8')
  for(const n of [...Object.keys(BLOWS),...Object.keys(REACTIONS)])assert(moves[n],n)
  for(const n of Object.keys(moves))if(n[0]!=='@')assert(list.includes(n),n+' is missing from library/moves/README.md')
})
test('drawing any moment gives the same pose, in any order',{skip},()=>{
  const make=()=>{const s=createStory({length:4}),a=s.actor({id:'A',x:-200});a.goTo(0,100);return s.build()},one=make(),two=make()
  const later=one.solve(3).A.hip;one.solve(1);two.solve(1);assert.deepEqual(two.solve(3).A.hip,later);assert.deepEqual(one.solve(3).A.hip,later)
})
test('people of any size can walk or run with their own gait and no snapping knees',{skip:skip||!moves['Fast Run']&&'Fast Run not added'},()=>{
  for(const size of [.66,1])for(const pace of [1,1.3])for(const stride of [.8,1.1])for(const run of [true,false]){
    const s=createStory({length:4,ground:hilltop(-420)}),g=s.actor({id:'G',x:340,face:-1,size,pace,stride});g.goTo(.6,-20,{run})
    const r=checkStory(s);assert.deepEqual(r.problems,[],[size,pace,stride,run].join()+'\n'+r.text(r.problems))}
})
