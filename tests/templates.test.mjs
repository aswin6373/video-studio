import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
const templates=readdirSync('templates',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
test('every template is complete and listed in the AI guide',()=>{
  const guide=readFileSync('AGENTS.md','utf8')
  for(const t of templates){for(const f of ['project.json','film.mjs','sound.mjs'])assert(existsSync(`templates/${t}/${f}`),t+' '+f);assert(guide.includes('`'+t+'`'));assert.match(readFileSync(`templates/${t}/project.json`,'utf8'),/videos\/__ID__\/audio/)}
})
