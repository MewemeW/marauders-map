import {solePath} from './ink'
import {seat} from './ferry.js'
import {standing,stairway} from './contact.js'
import {roomFloor} from './positions'
import {Vector3} from 'three'

// Keep the walk on the displayed paper. There is no continuous floor
// between two separate exhibits, so break the trail at each fold.
export function landings(runs){
 const steps=[]
 for(const run of runs){
   for(const [i,p] of run.entries()){
     const a=run[i-1]
     if(!a||p.depth||a.depth){
       steps.push({...p,cut:!i})
       continue
     }
     const dx=p.x-a.x,dz=p.z-a.z,length=Math.hypot(dx,dz)
     if(length<.001)continue
     const count=Math.max(1,Math.round(length/.16))
     for(let j=1;j<=count;j++){
       const u=j/count
       steps.push({x:a.x+u*dx,y:a.y+(p.y-a.y)*u,z:a.z+u*dz,dx:dx/length,dz:dz/length})
     }
   }
 }
 return steps
}
export function roaming(scene){
 const layer=document.getElementById('journey')!
 const ink=Array.from({length:5},()=>{
   const p=document.createElementNS('http://www.w3.org/2000/svg','path')
   p.setAttribute('d',solePath);layer.append(p)
   return p
 })
 let steps=[],elapsed=0,cursor=0,landing=null
 let pace=.22,delay=0,approach=null,settling=0
 function start(runs,stage=''){
   approach=null
   steps=stage==='mouth'?runs[0]:landings(runs)
   pace=stage==='mouth'?.215:stage==='below'?5.6/steps.length:Math.min(.22,4/steps.length)
   delay=stage==='mouth'?.63:0
   elapsed=cursor=0;landing=null
 }
 function advance(dt){
   elapsed+=dt
   if(elapsed<delay)return
   const next=Math.min(steps.length-1,Math.floor((elapsed-delay)/pace))
   if(elapsed>delay+steps.length*pace+.65)return 'next'
   if(cursor!==next){cursor=next;return 'step'}
 }
 function settle(dt){
   if(!approach)return false
   settling+=dt
   const next=Math.floor(settling/.15)
   if(next>=approach.length){approach=null;return true}
   if(cursor===next)return false
   cursor=next;return true
 }
 function draw(project,destination,stage,fromAbove=false){
   layer.removeAttribute('hidden')
   if(destination&&!landing){
     const n=destination
     const point=n.id==='lake'?seat(0,0):n.kind==='stair'?stairway(n,fromAbove,true)[0]:standing(n.id,0,1)
     if(n.f>=0&&n.kind!=='stair'){
       const floor=roomFloor(scene)
       landing=floor.place(point,false)
       if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
         steps=approach=floor.approach(landing)
         settling=cursor=0
       }
     }else landing=point
   }
   const pt=p=>project(new Vector3(p.x,p.y,p.z))
   const stopped=landing&&!approach
   let last=null,j=cursor
   for(const [i,m] of ink.entries()){
     if(i&&stage==='below'&&last){
       const [a,b]=pt(last)
       while(j>=0){
         const [x,y]=pt(steps[j])
         if(Math.hypot(x-a,y-b)>(innerWidth<700?8:13))break
         j--
       }
     }
     const p=stopped?(i<=1?landing:null):i&&last?.cut?null:steps[j--]
     if(!p||i&&!last){m.style.display='none';last=null;continue}
     const [x,y]=pt(p),[u,v]=pt({...p,x:p.x+p.dx,z:p.z+p.dz})
     const a=Math.atan2(v-y,u-x),side=(cursor-i)%2?1:-1
     const shift=side*(stopped?3.6:stage?3.1:2.5)
     const size=stage?(innerWidth<700?.61:.92):.71
     m.style.display=''
     m.setAttribute('opacity',String(stopped?.83:.9-i*.17))
     m.setAttribute('transform','translate('+(x-shift*Math.sin(a))+' '+(y+shift*Math.cos(a))+') rotate('+(a*180/Math.PI)+') scale('+size+' '+side*size+')')
     last=p
   }
   return pt(stopped||steps[cursor])
 }
 function manual(p){
   if(landing){landing=null;steps=[]}
   steps.push(p);if(steps.length>ink.length)steps.shift()
   cursor=steps.length-1
 }
 return {start,advance,draw,manual,settle,get point(){return approach?steps[cursor]:landing||steps[cursor]},clear(){approach=landing=null;steps=[];cursor=0;layer.setAttribute('hidden','')}}
}
