import {seat} from './ferry.js'
import {path} from './network.js'
import {itinerary} from './contact.js'

// Stagger the two rows, keeping the students nearest each exit first.
// The path along the jetty is common from the point where each person joins.
const shore=itinerary(path('dock','castle')).runs[0]
const queue=[3,2,1,0,4,8,10,7,9,6,12,5,11]
export function disembark(i){
 const start=seat(i,1),side=start.index%2?-1:1
 const steps=[start]
 function walk(p){
   const a=steps.at(-1),dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)
   if(!d)return
   const n=Math.max(1,Math.round(d/.155))
   for(let j=1;j<=n;j++)steps.push({x:a.x+dx*j/n,z:a.z+dz*j/n,y:a.y+(p.y-a.y)*j/n,dx:dx/d,dz:dz/d})
 }
 walk({...start,z:7.35-side*.25})
 walk({x:start.x,y:.185,z:7.35})
 walk({x:-7.85,y:.185,z:7.35})
 for(const p of shore)walk(p)
 const rank=queue.indexOf(i)
 return {steps,rank}
}
const lanes=queue.map((_,i)=>disembark(i))
const first=lanes[queue[0]].steps.length-1,finish=first+(lanes.length-1)*3
export function onPier(i,phase){
 const {steps,rank}=lanes[i]
 const cursor=Math.floor(phase*finish)-(first+rank*4-steps.length+1)
 return steps[Math.max(0,Math.min(steps.length-1-rank,cursor))]
}
