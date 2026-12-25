import {Vector3} from 'three'
import {t,english} from './language.js'
import {path} from './network.js'
import {itinerary} from './contact.js'
import {landings} from './roam'
import {solePath} from './ink'

const routes=[
 ['鲁伯·海格','hut','garden'],['阿格斯·费尔奇','court','glass'],
 ['珀西·韦斯莱','station','gate'],['费伦泽','forest','grove'],
 ['霍琦夫人','field','garden'],['米勒娃·麦格','shore','castle'],
 ['迪安·托马斯','village','station']
]
export function schoolLife(){
 const root=document.getElementById('residents')
 const create=(parent,kind)=>{
   const el=document.createElementNS('http://www.w3.org/2000/svg',kind)
   parent.append(el);return el
 }
 const people=routes.map(([name,a,b])=>{
   const line=landings(itinerary(path(a,b)).runs)
   const g=create(root,'g')
   g.style.display='none'
   const shoes=Array.from({length:4},()=>{
     const sole=create(g,'path');sole.setAttribute('d',solePath)
     return sole
   })
   const tag=create(g,'text')
   return {name,line,g,shoes,tag,lastStep:-1,lastX:NaN,lastY:NaN,lastMid:NaN,lastPos:NaN,shown:false}
 })
 const p=new Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let wasActive=true
 return (time,project,busy,active,group)=>{
   if(wasActive!==active){wasActive=active;root.toggleAttribute('hidden',!active)}
   if(!active)return
   const narrow=innerWidth<701
   people.forEach((item,i)=>{
     const {name,line,g,shoes,tag}=item
     const step=Math.floor((reduced.matches?4:time)*2.6+i*31),last=line.length-1
     const at=j=>line[last-Math.abs((j%(2*last)+2*last)%(2*last)-last)]
     const xy=q=>project(p.set(q.x,q.y,q.z))
     const [x,y]=xy(at(step))
     if(group&&i<2||x<18||x>innerWidth-18||y<30||y>innerHeight-30){
       if(item.shown){item.shown=false;g.style.display='none'}
       return
     }
     const text=t(name),w=text.length*(english?.31:.53)*(narrow?10:12)+4
     const mid=Math.max(12+w,Math.min(innerWidth-w-12,x))
     let position
     for(const dy of [-17,18,-36,37]){
       const v=y+dy
       if(v<20||v>innerHeight-20||busy.some(b=>mid-w<b.right+3&&mid+w>b.left-3&&v-10<b.bottom&&v+10>b.top))continue
       position=v;break
     }
     if(!position){
       if(item.shown){item.shown=false;g.style.display='none'}
       return
     }
     busy.push({left:mid-w,right:mid+w,top:position-8,bottom:position+8})
     if(!item.shown){item.shown=true;g.style.display=''}
     if(tag.textContent!==text)tag.textContent=text
     if(item.lastMid!==mid){item.lastMid=mid;tag.setAttribute('x',mid)}
     if(item.lastPos!==position){item.lastPos=position;tag.setAttribute('y',position)}
     if(item.lastStep===step&&item.lastX===x&&item.lastY===y)return
     item.lastStep=step;item.lastX=x;item.lastY=y
     const [px,py]=xy(at(step-1))
     const stride=Math.max(1,Math.ceil(10/Math.max(1,Math.hypot(x-px,y-py))))
     shoes.forEach((shoe,j)=>{
       shoe.style.display=j*stride>last?'none':''
       if(j*stride>last)return
       const n=step-j*stride
       const [u,v]=xy(at(n)),[a,b]=xy(at(n-1))
       const angle=Math.atan2(v-b,u-a),side=(step-j)%2?1:-1
       shoe.setAttribute('transform','translate('+(u-2*side*Math.sin(angle))+' '+(v+2*side*Math.cos(angle))+') rotate('+angle*180/Math.PI+') scale(.52 '+(.52*side)+')')
       shoe.setAttribute('opacity',.8-j*.17)
     })
   })
 }
}
