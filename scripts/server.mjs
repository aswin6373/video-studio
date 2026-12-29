import { createServer } from 'node:http'
import { previewMix } from './ffmpeg.mjs'
import { readFileSync, createReadStream, realpathSync, statSync, readdirSync, existsSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { once } from 'node:events'

export const projects = readdirSync('videos').filter(id=>/^[a-z0-9-]+$/.test(id) && existsSync('videos/'+id+'/project.json'))
const types = {'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css',
  '.json':'application/json','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.mp4':'video/mp4',
  '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.bin':'application/octet-stream','.hdr':'application/octet-stream'}
export async function serve(port=0,receive) {
  let cachedMix
  const server=createServer(async (req,res)=>{
    const fail=(code)=>{res.writeHead(code);res.end()}
    try {
      if (req.headers.host!=='127.0.0.1:'+server.address().port) return fail(403)
      const url=new URL(req.url,'http://127.0.0.1')
      if (req.method==='POST' && receive) return await receive(req,res,url)
      if (!['GET','HEAD'].includes(req.method)) return fail(405)
      if (url.pathname==='/projects') return res.end(JSON.stringify(projects))
      if(url.pathname==='/mix' && !receive){
        const id=url.searchParams.get('project')
        if(!projects.includes(id)) return fail(404)
        const config=readFileSync('videos/'+id+'/project.json','utf8')
        const project=JSON.parse(config)
        if(!project.audio?.length) return fail(404)
        const key=config+project.audio.map(a=>statSync(a.file).mtimeMs).join(',')
        if(cachedMix?.key!==key) cachedMix={key,bytes:previewMix(project)}
        const data=await cachedMix.bytes
        res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':data.length,'Cache-Control':'no-store'})
        return res.end(data)
      }
      const path=url.pathname==='/'?'/engine/rendering/index.html':decodeURIComponent(url.pathname)
      if (path.includes('/source-audio/') || path.includes('/original/')) return fail(404)
      if (!/^\/library\/moves\/(moves|swords)\.json$/.test(path) && !/^\/(engine|assets|videos|node_modules\/three\/(build|examples\/jsm))\//.test(path)) return fail(404)
      const type=types[extname(path)], file=resolve('.'+path)
      if (!type || !file.startsWith(process.cwd()+'/') || !existsSync(file) || realpathSync(file)!==file || path.includes('..')) return fail(404)
      const {size}=statSync(file)
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
      const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
      if (start>end) return fail(416)
      res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,
        'Cache-Control':'no-store','Accept-Ranges':'bytes',...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})})
      if (req.method==='HEAD') return res.end()
      createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
    } catch(err) { console.error(err.message); if(!res.headersSent) fail(500); else res.destroy() }
  })
  server.listen(port,'127.0.0.1')
  await once(server,'listening')
  return {server,base:'http://127.0.0.1:'+server.address().port}
}
