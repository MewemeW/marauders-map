import {gateSteps,roadY,onBridge,passageSteps} from './steps.js'
import {river,halfWidth} from './meadow'
import {roomFloor} from './positions'
import {standing,stairway} from './contact.js'
import {nodes} from './network.js'
import {lakeEdge} from './ferry.js'
import {hollowWalkY} from './hollowShape.js'

const keys={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}
export function keyboard(step){
 const held=new Set<string>()
 let delay=0
 function stride(){
   let dx=0,dz=0
   for(const key of held){dx+=keys[key][0];dz+=keys[key][1]}
   const d=Math.hypot(dx,dz)
   if(d)step(dx/d,dz/d)
 }
 function release(){held.clear()}
 window.addEventListener('blur',release)
 window.addEventListener('keyup',e=>held.delete(e.code))
 document.addEventListener('visibilitychange',release)
 return {release,press(e){
   if(!keys[e.code])return false
   e.preventDefault()
   if(!held.has(e.code)){held.add(e.code);stride();delay=.19}
   return true
 },tick(dt){
   if(held.size&&(delay-=dt)<=0){delay=.103;stride()}
 }}
}

function water(x,z){
 let inside=false
 for(let j=0,k=lakeEdge.length-1;j<lakeEdge.length;k=j++){
   const [u,v]=lakeEdge[j],[a,b]=lakeEdge[k]
   if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
 }
 return inside
}
function ground(x,z){
 if(Math.abs(x)>24||z>15||z< -17)return null
 if(Math.abs(x+4.83)<.48&&z>=.38&&z<1.79)
   return gateSteps[Math.max(0,Math.round((z-.447)/.158))].y
 if(Math.abs(x+7.85)<.37&&z>5.45&&z<7.57||x>=-12.46&&x< -7.8&&Math.abs(z-7.35)<.17||x>=-7.8&&x< -6.98&&Math.abs(z-5.64)<.18)return .185
 if(water(x+12,8-z))return null
 if(onBridge(x)&&Math.abs(z-2)<.37)return roadY(x)-.013
 if(Math.abs(z+4.48)<.35&&x>-4.85&&x<1.6)return .34
 if(z<8&&Math.abs(x-river(z))<halfWidth(z))return null
 if(x> -9&&x< -1.95&&z<.36&&z> -5.7)return null
 if(Math.hypot(x-8.1,z-.51)<.63)return null
 return hollowWalkY(x,z)
}

// The same floor and tread data support the keyboard and the chronicle.
// Directions follow the current camera, including after rotating the sheet.
export function steering(scene,camera){
 let point=null,room=null,stairs=null,tread=0
 function begin(id,p,fromAbove=false){
   const n=nodes[id]
   room=stairs=null
   if(id==='secret')stairs=passageSteps
   if(n?.kind==='stair')stairs=stairway(n,false,true)
   if(stairs){tread=fromAbove?stairs.length-1:0;point=stairs[tread];return}
   if(n?.f>=0){
     room=roomFloor(scene);point=room.place(p||standing(id,0,1),false)
   }else point=p||standing(id,0,1)
 }
 function walk(u,v){
   const yaw=Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10])
   const dx=u*Math.cos(yaw)+v*Math.sin(yaw),dz=v*Math.cos(yaw)-u*Math.sin(yaw)
   if(stairs){
     const d=(u||-v)>0?1:-1
     if(tread+d<0||tread+d>=stairs.length)return {...point,exit:d}
     tread+=d
     const p=stairs[tread]
     return point={...p,dx:(p.dx??1)*d,dz:(p.dz||0)*d}
   }
   const step=room ? .006 : .04
   let p={...point,dx,dz}
   for(let j=0;j<4;j++){
     const x=p.x+dx*step,z=p.z+dz*step
     if(room){
       const next=room.step(p,x,z)
       if(!next)break
       p=next
     }else{
       const y=ground(x,z)
       if(y===null||Math.abs(y-p.y)>.21)break
       p={x,y,z,dx,dz}
     }
   }
   return point=p
 }
 return {begin,walk,get point(){return point},reset(){point=null;room=stairs=null}}
}
