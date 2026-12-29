// Opens the mouth with the voice. measureTalk runs in Node (needs FFmpeg) and createTalk in the film.
export const RATE=30
// Loudness of a voice file, 30 values a second, 0 to 1.
export async function measureTalk(file){
  const {execFileSync}=await import('node:child_process')
  const raw=execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',file,'-ac','1','-ar','12000','-f','f32le','pipe:1'],{maxBuffer:1e8})
  const x=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),n=12000/RATE,e=[]
  for(let i=0;i<x.length;i+=n){let s=0,m=0;for(let j=i;j<Math.min(x.length,i+n);j++){s+=x[j]*x[j];m++}e.push(Math.sqrt(s/m))}
  const top=[...e].sort((a,b)=>a-b)[Math.floor(e.length*.95)]||1
  return e.map(v=>+Math.min(1,Math.max(0,(v/top-.08)/.92)**.7).toFixed(3))
}
// lines: [{who, at, open}] with open from measureTalk. Gives (actor, t) => mouth opening.
export function createTalk(lines){
  return (f,t)=>{
    let v=0
    for(const l of lines)if(l.who===f.id){const p=(t-l.at)*RATE;if(p>=0&&p<l.open.length-1){const i=Math.floor(p),u=p-i;v=Math.max(v,l.open[i]*(1-u)+l.open[i+1]*u)}}
    return v
  }
}
