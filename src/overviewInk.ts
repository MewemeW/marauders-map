import {Vector3} from 'three'
import {solePath} from './ink'
import {mapScale,soleLength} from './scale.js'

// At overview scale, a sole can shrink below a pixel. Sample the same
// landing matrices sparsely and stamp them in screen space, above the paper.
export function overviewInk(){
 const layer=document.getElementById('overviewInk')!
 const marks=Array.from({length:6},()=>{
   const path=document.createElementNS('http://www.w3.org/2000/svg','path')
   path.setAttribute('d',solePath);layer.append(path)
   return {path,x:0,y:0}
 })
 const p=new Vector3(),q=new Vector3()
 let count=0
 function draw(camera,state,active,reframe){
   const pixels=innerWidth/(camera.right-camera.left)
   const show=active&&pixels*soleLength/mapScale<17
   if(show===layer.hasAttribute('hidden'))layer.toggleAttribute('hidden',!show)
   if(!show){count=0;return false}
   const {steps,index,phase,total}=state
   if(reframe||state.changed||!count){
     const k=innerWidth<701?.58:.66
     // Anchor older marks to fixed route indices. The lead print may
     // advance without swapping the sides of the rest of the trail.
     const stride=Math.max(1,Math.ceil(15*k/(.158*pixels)))
     count=0
     for(let j=0;j<Math.min(total,steps.length/2,56)&&count<marks.length;j++){
       const i=(index-j+steps.length)%steps.length,matrix=steps[i]
       if(j&&i%stride)continue
       p.setFromMatrixPosition(matrix).project(camera)
       const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
       if(count&&Math.hypot(x-marks[count-1].x,y-marks[count-1].y)<k*17)continue
       q.set(1,0,0).applyMatrix4(matrix).project(camera)
       const angle=Math.atan2((p.y-q.y)*innerHeight,(q.x-p.x)*innerWidth)
       const side=i%2?1:-1
       const mark=marks[count++]
       mark.x=x;mark.y=y
       mark.path.setAttribute('transform','translate('+mark.x+' '+mark.y+') rotate('+(angle*180/Math.PI)+') scale('+k+' '+side*k+')')
     }
     for(let j=0;j<marks.length;j++)marks[j].path.style.display=j<count?'':'none'
   }
   for(let j=0;j<count;j++){
     const opacity=(1-((j+phase)/(count+1))**2)*(j?1:Math.min(1,.44+phase*3))
     marks[j].path.setAttribute('opacity',opacity.toFixed(2))
   }
   return true
 }
 return {draw,hit:(x,y)=>marks.some((m,i)=>i<count&&Math.hypot(m.x-x,m.y-y)<14)}
}
