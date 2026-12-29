import test from 'node:test'
import assert from 'node:assert/strict'
import {createTalk} from '../engine/2d/speech.mjs'
test('only the speaker opens the mouth, and only during the line',()=>{
  const talk=createTalk([{who:'A',at:1,open:[0,1,1,0]}])
  assert.equal(talk({id:'A'},.5),0);assert.ok(talk({id:'A'},1.05)>.9);assert.equal(talk({id:'B'},1.05),0);assert.equal(talk({id:'A'},2),0)
})
