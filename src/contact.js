import {nodes} from './network.js'
import {layers,bays,halls,template} from './display.js'
import {gateSteps,roadY,onBridge} from './steps.js'
import {flight,spiralFlight} from './treads.js'
import {seat} from './ferry.js'
import {HOLLOW_STAND} from './hollowShape.js'

// All positions are on the page before camera projection. Furniture coordinates
// are in metres relative to the centre of the actual room, including props.
const positions={
 '1:H':[0,2],'1:C':[0,5],'1:T':[3,0],'5:A':[1,5.6],
 '8:K':[-2.38,1.83],'lionBed':[2.5,2.1],'0:A':[2.25,1.62],
 '4:F':[0,-1.74],'3:N':[0,.83],'5:C':[2.05,2.1],'5:F':[0,.5],
 '4:E':[0,3.6],'2:G':[0,3.3],'8:@A':[-4.45,4.29],
 'trial0':[0,0],'trial1':[0,3.6],'trial2':[0,.5],
 'trial3':[0,4.61],'trial4':[0,4.67],'trial5':[0,3.4]
}
const outside={
 lake:[-11.88,.215,7.78],dock:[-7.85,.185,6.13],castle:[-4.83,gateSteps[0].y,.447],
 hut:[8.1,.002,1.18],court:[-10.72,.125,1.35],pitch:[-16.84,.106,-5.55],
 station:[-2.4,.003,13.01],forest:[9.1,.003,-5.3],grove:[10.35,.003,-10.3],
 hollow:HOLLOW_STAND,field:[15,.003,2.4]
}
export function stage(id){
 if(outside[id])return outside[id]
 const n=nodes[id]
 if(id.endsWith(':S'))return [0,.18,.215]
 const [x,z]=positions[id]||[0,0],local=bays[template(id)]||halls[id]
 return [(local?0:n.x)+x/20,id==='trial2'?.0094:.001,(local?0:n.z)+z/20]
}

export function stairway(n,descending,detail){
 const bay=!detail&&layers[n.f]?.find(b=>b.id===n.id)
 const central=n.id.endsWith(':S')
 if(!detail&&!bay)return []
 const x=bay?bay.x:central?0:n.x*20,z=bay?bay.z:central?0:n.z*20
 if(central&&n.f===8)return [{x:0,y:.0005,z:.215,dx:1,dz:0}]
 const steps=central?flight(n.f):spiralFlight(n.f,bay?4.36:n.w*.47)
 if(descending)steps.reverse()
 return steps.map(({x:u,y,z:v,dx,dz,depth},i)=>{
   const s=descending?-1:1
   return {x:(x+u)/20,y:((bay?.y||0)+y)/20,z:(z+v)/20,dx:s*dx,dz:s*dz,depth:depth/20}
 })
}

function folded(n){
 const b=layers[n.f]?.find(b=>b.id===n.id)
 if(!b||n.id==='8:G')return null
 const [u,v]=positions[n.id]||[0,2.5],s=bays[template(n.id)]?.[4]||1
 return {x:(b.x+u*s)/20,y:b.y/20,z:(b.z+v*s)/20,dx:0,dz:-1}
}
function ground(n){
 const [x,y,z]=outside[n.id]||[n.x,0,n.z]
 return {x,y:onBridge(x)&&Math.abs(z-2)<.48?roadY(x)-.013:y,z,dx:0,dz:-1}
}
// Disjoint folded exhibits are not continuous corridors. Only stamp connected
// surfaces. Never interpolate across the lake, cut edges or survey waypoints.
export function itinerary(items,descending=false,detail=false,connections=null){
 const f=items[0].f,runs=[]
 if(f<0){
   const landing=[{x:-7.85,y:.185,z:5.64},{x:-7.22,y:.185,z:5.64},{x:-7.19,y:.144,z:5.38},{x:-7.06,y:.039,z:5.02},{x:-6.98,y:0,z:4.36}]
   let run=[]
   const flush=()=>{if(run.length)runs.push(run);run=[]}
   for(const [i,n] of items.entries()){
     if(n.id==='lake'){flush();if(items.length===1)runs.push([seat(0,0)]);continue}
     if(n.id==='castle'){
       if(items.length===1||items[i?i-1:1]?.id==='gallery'){run.push(ground(n));flush();continue}
       const stairs=gateSteps.map(p=>({...p,dx:0,dz:i?-1:1}))
       run.push(...(i?stairs.reverse():stairs));continue
     }
     if(n.id==='-4.8,1.55')continue
     if(n.id==='bridge'){
       const dir=items[i-1]?.x>n.x?-1:1
       for(let j=-9;j<=9;j++){
         const x=n.x+dir*j*.148
         run.push({x,y:roadY(x)-.013,z:2,dx:dir,dz:0})
       }
       continue
     }
     if(n.id==='gallery')flush()
     if(n.id==='dock'&&i){
       if(items[i-1].id!=='lake')run.push(...landing.slice().reverse())
     }
     if(n.id==='dock'&&!i&&items.length>1)run.push(ground(n),...landing)
     else run.push(ground(n))
   }
   flush()
 }else for(const n of items){
   if(n.kind==='stair'){
     const steps=stairway(n,descending,detail)
     const crosses=connections?.before>f||connections?.after>f
     if(steps.length)runs.push(connections&&!crosses?steps.slice(0,1):steps)
   }else if(f===9){
     const [x,y,z]=stage(n.id)
     runs.push([{x,y,z,dx:1,dz:0}])
   }else{
     const stop=folded(n)
     if(stop)runs.push([stop])
   }
 }
 if(!runs.length){
   // Top landing on the unroofed terrace, just in front of the central bay.
   runs.push([{x:-.45,y:.326,z:.53,dx:1,dz:0}])
 }
 return {runs,start:runs[0][0],end:runs.at(-1).at(-1)}
}

// The party follows in sequence on stairs. No screen-space lateral lanes.
export function treadMarks(steps,i,progress,count){
 const gap=Math.min(6,Math.floor((steps.length-4)/count))
 const first=3+(count-1)*gap
 const lead=first+Math.floor((steps.length-1-first)*progress)-gap*i
 return steps.slice(lead-3,lead+1).reverse().map((p,j)=>({
   ...p,side:(lead-j)%2?1:-1
 }))
}
export function standing(id,i,count){
 const [x,y,z]=stage(id)
 const row=i-(count-1)/2
 if(id==='dock'){
   if(!i)return {x:x-.23,y,z:6.68,dx:-1,dz:0}
   return {x:x+(i%2?1:-1)*.122,y,z:5.76+Math.floor((i-1)/2)*.35,dx:0,dz:-1}
 }
 if(id==='1:T'||id==='5:A')return {x:x+row*.082,y,z,dx:1,dz:0}
 // Leave the central files clear for the moving pawn and its landing.
 if(id==='trial2')return {x:x+[-.141,.107,.153][i],y,z:z+[-.049,-.067,.028][i],dx:0,dz:-1}
 if(id==='lionBed')return {x:i?-.125:.125,y,z,dx:0,dz:-1}
 if(id==='8:K')return {x:(i%2?1:-1)*.116,y,z:.058+Math.floor(i/2)*.077,dx:i%2?-1:1,dz:0}
 if(id==='8:@A')return {x:x+.062*row,y,z:z+.069*row,dx:1,dz:0}
 if(id==='pitch'){
   if(!i)return {x,y:1.17,z,dx:1,dz:0}
   const a=(i===1?19:21)*Math.PI/20
   return {x:x+4.53*Math.sin(a),y:.22,z:z+2.38*Math.cos(a),dx:0,dz:1}
 }
 if(id==='field'&&i===2)return {x:x+.24,y:.64,z,dx:-1,dz:0}
 const outdoor=nodes[id].f<0
 const width=outdoor?.233:.053
 return {x:x+row*width,y,z:z+(i%2)*(outdoor?.102:.019),dx:0,dz:-1}
}
