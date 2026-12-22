import {shell} from './castle'
import {section} from './section'
import {drums,lift,rise,bridges} from './keep.js'
import {furnish} from './furnish'
import {loft} from './houses'
import {stone,edge,shade,brass,slate,red,timber,dark} from './joinery'

// A stepped cut follows the wall of the selected wing, leaving the rest of the skyline standing.
export function dollhouse(t,b,view,nodes,builders){
 const {box,panel,window,drum,arch,pier}=t
 const {chamber,nave}=builders
 const {turret,bridge,spire,crags,dormer}=shell(t,b)
 const roof=b.ink('shingles')
 function ridge(x,z,y,w,d,h){
   const pitch=Math.atan2(h,d)
   for(let s of [-1,1]){
     panel(roof,'#ffffff',x,y+h/2,z+s*d/2,w,.53,Math.hypot(h,d),0,s*pitch)
     box(edge,x,y,z+s*d,w,.59,.82)
     for(let j=-2;j<=2;j++)dormer(x+j*w/5.4,y+.19,z+s*d*.96,2.9,s===1?0:Math.PI)
   }
   box(brass,x,y+h,z,w+.54,.58,.78)
 }
 function openTower(k){
   const {at:[x,z],r,top}=drums[k]
   const outer=k==='west'||k==='astronomy'
   const levels=outer?(k==='west'?[0,3,6,8]:[0,4,6,8]):[0,1,2,3,4,5,6,7,8]
   turret(k,top-1,levels)
   for(const f of levels){
     const n=nodes.find(n=>n.f===f&&n.zone===k&&n.kind==='room')
     t.level(lift(f))
     if(n)furnish(t,n,n.x*20,n.z*20,n.w-.7,n.d-.6,false)
     else{
       const H=(levels.indexOf(f)===levels.length-1?top:lift(levels[levels.indexOf(f)+1]))-lift(f)
       const count=Math.ceil(H/.26)
       drum(timber,x,H/2,z-1,.34,H)
       for(let j=0;j<count;j++){
         const a=j*.164
         box(edge,x+Math.sin(a)*2.73,j*H/count,z-1+Math.cos(a)*2.73,.965,.248,5.44,a)
       }
       for(const s of [-1,1]){
         const u=x+s*r*.61
         if(k==='west'){
           for(let j=0;j<5;j++){
             const v=.8+j*1.37
             box(timber,u,v,z,4.28,1.29,1.76)
             for(let m=-1;m<=1;m++)box(dark,u+1.27*m,v,z+.9,1.04,.83,.14)
           }
         }else{
           drum(brass,u,1.88,z,.174,3.77)
           box(slate,u,4.14,z,4.73,.81,.83,0,0,s*.49)
           box(brass,u+1.93*s,5.19,z,.35,.95,.96,0,0,s*.49)
         }
         pier(x+s*r*.86,z+3.24,H,.64)
       }
       arch(x,H*.49,z+3.24,r*1.72,H*.49)
     }
   }
   t.level(0)
 }
 bridge(bridges.east,lift(6));bridge(bridges.west,lift(3))
 openTower('west');openTower('astronomy')
 spire(137,-40,4.2,-8,46,19)
 for(const k of [-2,-1,0,1,2])crags(k*25,-8,17,-7)
 box(shade,-6,-12,-1,125,12,24)
 if(view==='rear'){
   openTower('keep');openTower('east');openTower('north')
   for(const f of [0,1,3,5,7]){
     t.level(lift(f))
     const H=f===0?6:lift(f+2)-lift(f)
     for(let k=0;k<4;k++){
       const x=-60+11*k
       box(stone,x,-.25,-7,11,.5,6)
       pier(x-5.5,-4,H*.54,.74);arch(x,H*.54,-4,11,H*.46)
     }
   }
   t.level(0);ridge(-44,-7,64,44,4.1,5.7)
 }else{
   turret('keep',84);turret('east');turret('north')
   section(t,nodes,chamber)
   ridge(-44,-2,41.22,41,11.34,13.74)
   ridge(-44,-25,64,41,11.44,15)
   ridge(35.3,.22,22.32,40.5,9.4,11.8)
   ridge(35.3,-20,64,40,8.2,12.1)
   for(const [x,z,y,r,h,start] of [[-64,7,44,3,13,35],[-24,7,48,3,17,37],[15,6,28,2.87,14,18],[55,6,30,3.12,14,17],[-12,7,63,2.4,17,47],[55,-14,67,2.1,14,52]])spire(x,z,r,start,y,h)
   box(edge,0,63.61,1,24,.7,12)
 }
 openTower('raven')
 for(const n of nodes.filter(n=>n.kind==='loft')){
   t.level(n.alt);loft(t,n,false)
 }
 t.level(0)
 for(const [x,z,start,y,h,r] of [[-21,-10,4,78,27,4.3],[-89,6,9,37,15,3.3],[13,-9,47,89,19,3.1],[24,-41,40,62,20,3.3],[61,-38,2,48,18,3.45],[-15,-6,46,86,18,3.1]])spire(x,z,r,start,y,h)
 if(view==='front'){
   for(let f=0;f<9;f++){
     t.level(lift(f))
     for(const n of nodes.filter(n=>n.f===f&&['court','gate','loft'].includes(n.zone))){
       if(n.id==='1:H')nave(t)
       else chamber(t,n,false,true)
     }
   }
   t.level(0)
   ridge(0,27,64,85,13,14)
   const clock=b.shape('clock gable',()=>new (t.round.constructor)(.5,.5,1,48,1))
   for(const [r,col,d] of [[5.74,timber,.41],[5.46,brass,.64],[5.18,slate,.91]] as const)t.part(clock,t.paper,col,0,69.7,42,r*2,d,r*2,0,Math.PI/2)
   for(let j=0;j<12;j++){
     const a=j*Math.PI/6
     box(edge,4.34*Math.sin(a),69.7+4.34*Math.cos(a),42.56,.26,1.01,.189,0,0,-a)
   }
   for(let j=0;j<8;j++){
     const a=j*Math.PI/4
     box(brass,1.39*Math.sin(a),69.7+1.39*Math.cos(a),42.73,.29,2.76,.23,0,0,-a)
   }
   t.hoop(brass,0,69.7,42.77,5.83)
   t.ball(brass,0,69.7,42.84,.64)
   openTower('southwest');openTower('southeast')
   for(const k of [-1,1]){
     spire(k*9.2,42,2.17,-6,66,13)
     crags(k*18,27,23,-6)
     for(let j=0;j<4;j++){
       const x=k*(11.5+7*j)
       arch(x,2.63,38,7,3.18)
       pier(x-k*3.5,38,2.8,.47)
       box(stone,x,-3,38,7,6,4)
     }
   }
   for(let j=0;j<23;j++)box(j%2?stone:edge,0,-.33-j*.76,45+j*1.04,15+j*.18,.95,1.13)
 }
}
