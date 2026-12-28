import { readFileSync, unlinkSync, existsSync, mkdirSync, mkdtempSync, renameSync, statSync, rmdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname } from 'node:path'

const app = '/Applications/Blender.app/Contents/MacOS/Blender'
const blender = process.env.BLENDER || (existsSync(app) ? app : 'blender')
const id = process.argv[2] || 'lantern'
if (!/^[a-z][a-z0-9-]*$/.test(id) || !existsSync('blender/scripts/'+id+'.py'))
  throw Error('Supply the name of a generator in blender/scripts')
const staging = 'blender/exports'
mkdirSync(staging, { recursive:true })
const work = mkdtempSync(staging+'/'+id+'-')
const result = spawnSync(blender, ['-b','--factory-startup','--python-exit-code','1',
  '--python','blender/scripts/'+id+'.py','--',work], { stdio:'inherit' })
if (result.error) throw result.error
if (result.status!==0) throw Error('Blender failed, see '+work)
const files = JSON.parse(readFileSync(work+'/output.json'))
for (const [name, dest] of Object.entries(files)) {
  if (!/^[a-z0-9-]+\.(glb|blend)$/.test(name) || statSync(work+'/'+name).size < 100 || !/^(assets\/models|blender\/source-models)\/[\w/-]+\.(glb|blend)$/.test(dest))
    throw Error('Invalid export '+name)
}
if(!Object.keys(files).length) throw Error('Generator produced no files')
const archive = 'blender/history/'+work.split('/').pop()
for (const [name, dest] of Object.entries(files)) {
  mkdirSync(dirname(dest), {recursive:true})
  if (existsSync(dest)) {
    mkdirSync(dirname(archive+'/'+dest), {recursive:true})
    renameSync(dest,archive+'/'+dest)
    console.log('Saved previous version in',archive)
  }
  renameSync(work+'/'+name,dest)
  console.log('Wrote',dest)
}
unlinkSync(work+'/output.json')
rmdirSync(work)
