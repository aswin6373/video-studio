// npm run video:new -- my-video "My title" --template fight-2d
import {mkdirSync,writeFileSync,existsSync,readdirSync,readFileSync,copyFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {parseArgs} from 'node:util'
import {needMoves} from './setup.mjs'
const list=readdirSync('templates',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
const {values,positionals:[id,title]}=parseArgs({options:{template:{type:'string'}},allowPositionals:true}),name=values.template
if(!id||!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Use a lowercase name, e.g. coastal-dawn')
if(!name)throw Error('Choose --template '+list.join(' | '))
if(!list.includes(name))throw Error('No template '+name+'. Choose '+list.join(', '))
const dir='videos/'+id,from='templates/'+name
needMoves(from)
if(existsSync(dir))throw Error(dir+' already exists')
for(const d of ['','/assets','/audio'])mkdirSync(dir+d)
for(const d of ['assets','audio'])writeFileSync(`${dir}/${d}/.gitkeep`,'')
for(const f of readdirSync(from))if(f==='project.json'){
  const p=JSON.parse(readFileSync(from+'/'+f,'utf8').replaceAll('__ID__',id));p.title=title||id
  writeFileSync(dir+'/'+f,JSON.stringify(p,null,2)+'\n')
}else if(f!=='README.md')copyFileSync(from+'/'+f,dir+'/'+f)
console.log(`Created ${dir} from ${name}. Files: ${readdirSync(dir).join(', ')}`)
if(existsSync(dir+'/sound.mjs')&&spawnSync(process.execPath,[dir+'/sound.mjs'],{stdio:'inherit'}).status)throw Error('Sound script failed')
console.log(`Next: edit the video, then npm run video:check -- ${id}`)
