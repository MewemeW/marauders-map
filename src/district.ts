import {PI,cut,texture} from './bank'
export const ivory='#ffebbc',wood='#713f2c',honey='#e5a441',spruce='#235c54',inkBlue='#243e50'
export const signs=[-1,1]

// A building's paper faces, battens and applied prints share one fold.
// +z is the shopfront, +x the right edge when viewed from the street.
export function join(b,hinge,X,Z,yaw=0){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 function piece(g,m,tint,x,y,z,w,h,d=1,a=0,tilt=0,roll=0){
   b.add(g,m,tint,X+x*c+z*s,y,Z+z*c-x*s,w,h,d,yaw+a,tilt,roll,hinge)
 }
 function box(col,x,y,z,w,h,d,a=0,tilt=0,roll=0){
   piece(b.box,b.paper,col,x,y,z,w,h,d,a,tilt,roll)
 }
 function print(id,x,y,z,w,h,d=.025,a=0,tint=null){
   piece(b.box,b.ink(id),tint,x,y,z,w,h,d,a)
 }
 function face(id,col,x,y,z,w,h,a=0,tilt=0,roll=0){
   piece(b.shape(id),b.paper,col,x,y,z,w,h,1,a,tilt,roll)
 }
 function lamp(x,y,z,r=.09){
   box(wood,x,y-r*.91,z,r*1.35,r*.26,r*1.35)
   print('lantern',x,y,z,r,r*1.6,r)
   box(inkBlue,x,y+r*.93,z,r*1.55,r*.33,r*1.55)
   box(honey,x,y+r*1.24,z,r*.42,r*.42,r*.42,0,0,PI/4)
 }
 return {piece,box,print,face,lamp}
}
export function pattern(b,name,w,h,draw){
 return b.ink(name,()=>({map:texture(name,w,h,draw,24)}))
}
export function line(g,col,n,...pts){
 g.strokeStyle=col;g.lineWidth=n;g.beginPath()
 for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
 g.stroke()
}
export function star(g,x,y,r,col,n=4){
 g.fillStyle=col;g.beginPath()
 for(let i=0;i<n*2;i++){
   const d=i%2?r*.32:r
   g.lineTo(x+d*Math.sin(i*PI/n),y-d*Math.cos(i*PI/n))
 }
 g.fill()
}
export function rosette(b){
 return b.shape('gilt star',()=>cut(Array.from({length:16},(_,i)=>{
   const r=i%2?.19:i%4?.34:.5
   return [r*Math.sin(i*PI/8),r*Math.cos(i*PI/8)]
 }),.014))
}
