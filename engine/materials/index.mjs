import * as T from 'three'
export function surface(color,roughness=.65,metalness=0,options={}){
  return new T.MeshStandardMaterial({color,roughness,metalness,...options})
}
export function paintedTexture(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
