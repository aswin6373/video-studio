// npm run video:sheet -- my-video 0.5,2,4   → one picture with those moments side by side
import {spawnSync} from 'node:child_process'
import {mkdirSync,rmSync,readFileSync} from 'node:fs'
const [id,times='']=process.argv.slice(2),p=JSON.parse(readFileSync(`videos/${id}/project.json`)),len=p.scenes.reduce((n,s)=>n+s.duration,0)
const list=times?times.split(',').map(Number):Array.from({length:9},(_,i)=>+(len*(i+.5)/9).toFixed(2)),stamp=Date.now(),clip=`exports/${id}/sheet-${stamp}.mp4`,out=`exports/${id}/sheet-${stamp}.jpg`
mkdirSync('exports/'+id,{recursive:true})
const a=spawnSync(process.execPath,['scripts/video.mjs','render',id,'--samples',list.join(','),'--out',clip],{encoding:'utf8'});if(a.status){console.error((a.stderr+a.stdout).slice(-1500));process.exit(1)}
const n=list.length,cols=n<4?n:Math.ceil(Math.sqrt(n)),b=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',clip,'-vf',`scale=640:-2,tile=${cols}x${Math.ceil(n/cols)}:padding=6`,'-frames:v','1','-q:v','3',out],{encoding:'utf8'})
rmSync(clip,{force:true});if(b.status)throw Error(b.stderr);console.log('Moments '+list.join(', ')+'\nPicture '+out)
