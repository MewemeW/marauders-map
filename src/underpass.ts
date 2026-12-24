import {Vector3} from 'three'
import {t} from './language.js'
import {nodes} from './network.js'

// Project a cut through the paper at the same depth and bends as the walker.
// Fixed masonry is regenerated only if the camera or passage actually changes.
export function underpass(){
 const svg=document.getElementById('excavation')!
 const torch=document.getElementById('torch')!
 const cut=document.getElementById('cutaway')!
 const namespace='http://www.w3.org/2000/svg'
 let previous=''
 function label(x,y,text){
   const e=document.createElementNS(namespace,'text')
   e.setAttribute('x',String(Math.max(63,Math.min(innerWidth-63,x))))
   e.setAttribute('y',String(y))
   e.textContent=t(text);cut.append(e)
 }
 return (leg,caption,project,centre)=>{
   if(!leg?.stage&&!document.body.hasAttribute('data-stairs')&&!previous)return
   const below=leg?.stage==='below'
   document.body.toggleAttribute('data-below',below)
   document.body.toggleAttribute('data-stairs',leg?.stage==='mouth')
   svg.toggleAttribute('hidden',!below)
   if(!below){previous='';return}
   const [u,v]=centre
   torch.setAttribute('transform','translate('+u+' '+v+')')
   const points=leg.runs[0].map(p=>project(new Vector3(p.x,p.y,p.z)))
   const d='M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')
   const key=d+caption+document.documentElement.lang
   if(key===previous)return
   previous=key
   const r=innerWidth<700?13:19
   cut.replaceChildren()
   function line(path,color,width,dash=''){
     const el=document.createElementNS(namespace,'path')
     el.setAttribute('d',path);el.setAttribute('stroke',color);el.setAttribute('stroke-width',String(width))
     if(dash)el.setAttribute('stroke-dasharray',dash)
     cut.append(el)
   }
   line(d,'#180e0a',2*r+7)
   line(d,'#ba8854',2*r+4)
   line(d,'#68412a',2*r+2,'3 7')
   line(d,'#37211c',2*r-1)
   line(d,'#805537',2*r-6,'2 13')
   line(d,'#100e13',2*r-10)
   line(d,'#201b20',r*.94)
   // Cross-cut ends of the timber props on either side of the trench.
   let rest=26
   for(let i=1;i<points.length;i++){
     const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
     const length=Math.hypot(dx,dy)
     if(length<.01)continue
     for(;rest<length;rest+=38){
       for(const k of [-1,1]){
         const at=a=>(x+(rest*dx-a*dy)/length)+' '+(y+(rest*dy+a*dx)/length)
         line('M'+at(k*r*.64)+'L'+at(k*r*1.02),'#8f623e',3)
       }
     }
     rest-=length
   }
   for(const [i,[x,y]] of points.entries()){
     if(i!==0&&i!==points.length-1)continue
     const mouth=document.createElementNS(namespace,'use')
     mouth.setAttribute('href','#archway')
     mouth.setAttribute('transform','translate('+x+' '+y+') scale('+r/19+')')
     cut.append(mouth)
     label(x,y-(r+19),nodes[caption[i===0?0:1]].title)
   }
 }
}
