// npm run setup   Checks that this computer has everything the studio needs. Installs nothing.
import {existsSync,readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
export const MOVES='library/moves/moves.json',SWORDS='library/moves/swords.json'
export function findChrome(){
  if(process.env.CHROME)return existsSync(process.env.CHROME)?process.env.CHROME:null
  const {PROGRAMFILES:a,'PROGRAMFILES(X86)':b,LOCALAPPDATA:c}=process.env,win='\\Google\\Chrome\\Application\\chrome.exe'
  return ({darwin:['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],win32:[a,b,c].filter(Boolean).map(p=>p+win),
    linux:['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser']}[process.platform]||[]).find(existsSync)||null
}
// 2D videos with people need the recorded moves, which each person adds for themselves.
export function needMoves(dir){
  if(existsSync(dir+'/story.mjs')&&!existsSync(MOVES))throw Error('This 2D video needs recorded human moves, and '+MOVES+' is not here yet. They are free: see library/moves/README.md, "First time". The cinematic-3d and promo-glass templates work without them.')
  if(existsSync(dir+'/story.mjs')&&!existsSync(SWORDS)&&readFileSync(dir+'/story.mjs','utf8').includes('swordstory.mjs'))throw Error('This sword video needs '+SWORDS+', which is not here yet. It is free: see library/moves/README.md, "Swords".')
}
const works=(cmd,arg)=>{const r=spawnSync(cmd,[arg],{encoding:'utf8'});return r.status===0&&r.stdout.split('\n')[0].slice(0,60)}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  let missing=0;const row=(name,ok,help)=>{if(!ok)missing++;console.log((ok?'ok       ':'MISSING  ')+name+(ok?(ok===true?'':': '+ok):'. '+help))}
  row('Node 22 or newer',+process.versions.node.split('.')[0]>=22&&process.version,'Get it from nodejs.org')
  row('Three.js',existsSync('node_modules/three'),'Run npm ci')
  row('Google Chrome',findChrome(),'Install it, or set CHROME to its path')
  row('FFmpeg',works(process.env.FFMPEG||'ffmpeg','-version'),'Mac: brew install ffmpeg. Others: ffmpeg.org')
  row('FFprobe',works(process.env.FFPROBE||'ffprobe','-version'),'It comes with FFmpeg')
  console.log(existsSync(MOVES)?'ok       Recorded human moves':'LATER    Recorded human moves. Needed only for 2D videos with people: library/moves/README.md')
  console.log(existsSync(SWORDS)?'ok       Recorded sword moves':'LATER    Recorded sword moves. Needed only for sword-2d: library/moves/README.md')
  console.log(missing?'\nInstall the missing part(s), then run this again.':'\nReady. Try: npm run video:new -- my-first "My first video" --template cinematic-3d');process.exitCode=missing?1:0
}
