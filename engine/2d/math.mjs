// Shared numbers for the 2D world. Units are pixels at 1920 × 1080 with zoom 1. Y points down.
import {clamp,smooth} from '../timeline/index.mjs'
export {clamp,smooth}
export const mix=(a,b,u)=>a+(b-a)*u
export const ramp=(t,a,b)=>smooth((t-a)/(b-a))
// Smooth curve through unevenly spaced [x, y] keys. It never overshoots a key.
export function curve(keys){
  const n=keys.length
  const m=keys.map((k,i)=>{
    if(i===0||i===n-1)return 0
    const [x0,y0]=keys[i-1],[x1,y1]=k,[x2,y2]=keys[i+1]
    const a=(y1-y0)/(x1-x0),b=(y2-y1)/(x2-x1)
    if(a*b<=0)return 0
    const w0=2*(x2-x1)+x1-x0,w1=x2-x1+2*(x1-x0)
    return (w0+w1)/(w0/a+w1/b)
  })
  return x=>{
    if(x<=keys[0][0])return keys[0][1]
    if(x>=keys[n-1][0])return keys[n-1][1]
    let i=1;while(keys[i][0]<x)i++
    const [x0,y0]=keys[i-1],[x1,y1]=keys[i],h=x1-x0,u=(x-x0)/h,v=1-u
    return y0*(1+2*u)*v*v+m[i-1]*h*u*v*v+y1*u*u*(3-2*u)-m[i]*h*u*u*v
  }
}
// Ready-made ground shapes. Any function x => y works.
export const flat=(y=0)=>()=>y
export const hilltop=(y=0)=>curve([[-3400,y+750],[-2500,y+660],[-1850,y+490],[-1350,y+230],[-980,y+70],[-640,y+12],[-380,y],[560,y],[860,y+16],[1220,y+90],[1700,y+290],[2300,y+540],[3400,y+720]])
export const gust=t=>.7+.2*Math.sin(t*.55)+.12*Math.sin(t*1.3)
export const wind=(x,t)=>gust(t)*(.45+.5*Math.sin(t*1.25+x*.0052)+.27*Math.sin(t*2.15+x*.0127+1.3)+.12*Math.sin(t*3.6+x*.031))
export const project=(cam,x,y,z)=>{const d=z-cam.z;return {x:960+(x-cam.x)/d,y:540+(y-cam.y)/d,k:1/d}}
