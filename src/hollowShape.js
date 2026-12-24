// Shared geometry and elevation data for Aragog's hollow in the Forbidden Forest.
// Coordinates match site.js (1 horizontal unit = 20 m, north is -Z).
export const HOLLOW_X=15, HOLLOW_Z=-8.1
export const HOLLOW_RX=1.58, HOLLOW_RZ=1.40
export const HOLLOW_FLOOR_Y=-0.44
export const DOME_X=15.04, DOME_Z=-8.36, DOME_R=0.49
export const ARAGOG_POS=[14.92, HOLLOW_FLOOR_Y, -7.83]
export const HOLLOW_STAND=[14.74, HOLLOW_FLOOR_Y+.004, -7.42]

export const HOLLOW_TIERS=[
 {scale:1.08,inner:.950,y:.012,color:'#5e7044'},
 {scale:.96,inner:.845,y:-.10,color:'#4c5836'},
 {scale:.84,inner:.739,y:-.21,color:'#3e432c'},
 {scale:.72,inner:.634,y:-.33,color:'#333123'}
]

export function hollowWobble(a){
 return 1+.052*Math.cos(3*a-.7)+.03*Math.sin(5*a+.4)+.022*Math.cos(2*a+1.1)
}
export function hollowLocal(a,s=1){
 const w=hollowWobble(a)*s
 return [HOLLOW_RX*w*Math.cos(a), HOLLOW_RZ*w*Math.sin(a)]
}
export function hollowPoint(a,s=1){
 const [dx,dz]=hollowLocal(a,s)
 return [HOLLOW_X+dx, HOLLOW_Z+dz]
}
export function hollowRimPoints(n=48,s=1){
 return Array.from({length:n},(_,i)=>hollowPoint(2*Math.PI*i/n,s))
}
export function hollowNorm(x,z){
 const dx=x-HOLLOW_X, dz=z-HOLLOW_Z
 const a=Math.atan2(dz,dx)
 return Math.hypot(dx/HOLLOW_RX,dz/HOLLOW_RZ)/hollowWobble(a)
}
export function hollowElevation(x,z){
 const u=hollowNorm(x,z)
 if(u>=1.14)return 0
 for(const t of HOLLOW_TIERS)if(u>=t.inner)return t.y
 return HOLLOW_FLOOR_Y
}
export function hollowWalkY(x,z){
 if(Math.hypot(x-DOME_X,z-DOME_Z)<DOME_R+.07)return null
 return hollowElevation(x,z)
}
