import {rise} from './keep.js'

// Metres relative to each stairwell. y is the top face, including the runner.
export function flight(f){
 const h=rise(f),n=Math.ceil(h/.191),s=f%2?1:-1
 return Array.from({length:n},(_,i)=>({
   x:s*((i+.5)/n-.5)*14.6,y:(i+1)*h/n+.062,z:4.3,dx:s,dz:0,depth:14.6/n
 }))
}
export function spiralFlight(f,r){
 return Array.from({length:28},(_,i)=>{
   const a=i*Math.PI/15,s=Math.sin(a),c=Math.cos(a)
   return {a,s,c,x:r*s*.51,z:r*c*.51,y:rise(f)*(i+1)/28+.083,
     dx:c,dz:-s,depth:.211*r}
 })
}
