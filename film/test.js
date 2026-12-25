import assert from 'node:assert/strict'
import {fps,count,cues,shot} from './shots.js'
import {walkingPaths,gateSteps} from '../src/steps.js'
import {stepRate} from '../src/scale.js'
const {centres:[path]}=walkingPaths()
assert.equal(count,30*fps)
const visited=new Set()
for(let i=0;i<count;i++){
 const {card,pose,time,hour}=shot(i)
 if(card){assert(i<96||i>=676);continue}
 assert(pose.length===6&&pose[3]>0&&[...pose,time,hour].every(Number.isFinite))
 if(i>=210&&i<370){
   const index=Math.floor(time*stepRate)%path.length
   const {x,y,z}=path[index], [a,b,d,w,m,yaw]=pose
   const u=(x-a)*Math.cos(yaw)-(z-d)*Math.sin(yaw)
   const v=(y-b-m*((x-a)*Math.sin(yaw)+(z-d)*Math.cos(yaw)))/Math.hypot(1,m)
   assert(Math.abs(u)<w*.46&&Math.abs(v)<w*.25,'Lead shoe out of view at '+i)
   if(i>=286)visited.add((path.length-index)%path.length)
 }
}
gateSteps.forEach((_,i)=>assert(visited.has(i),'Skipped step '+i))
assert(cues.every(([i],k)=>i>=0&&i<count&&(!k||i>cues[k-1][0])))
console.log('Edit, lead shoe framing and all nine treads OK')
