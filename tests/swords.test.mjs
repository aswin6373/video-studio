// Sword films: blades meet, the camera stays at the side, and any moment can be drawn on its own.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const skip=existsSync('library/moves/moves.json')&&existsSync('library/moves/swords.json')?false:'no recorded sword moves yet'
const {createSwordStory}=skip?{}:await import('../engine/2d/swordstory.mjs')
const make=(gap=.62)=>{const s=createSwordStory({length:4}),a=s.actor({id:'A',x:-120}),b=s.actor({id:'B',look:'pale',x:120,face:-1})
  a.guard(0).swing(2,'slash');b.guard(0).swing(2,'slash');s.clash(2,a,b,{from:1.2,gap});return s.build()}
test('two blades meet at the named moment, and a wide gap is reported',{skip},()=>{
  assert.deepEqual(make().check(),[]);assert.match(make(2.6).check().map(p=>p.what).join(),/blade passes/)
})
test('a sword pose does not depend on the order of drawing',{skip},()=>{
  const one=make(),two=make(),late=one.solve(3).A.blade;one.solve(1);two.solve(1);two.solve(2);assert.deepEqual(two.solve(3).A.blade,late)
})
test('unknown swings and camera words are explained',{skip},()=>{
  const s=createSwordStory({length:2}),a=s.actor({id:'A'});assert.throws(()=>a.swing(1,'chop'),/No swing called/);assert.throws(()=>s.shot(0,'all',{zom:2}),/Unknown camera word/)
})
