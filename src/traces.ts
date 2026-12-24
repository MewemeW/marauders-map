import {english,t} from './language.js'
import {inkScale} from './scale.js'
import {solePath} from './ink'
import {Vector3} from 'three'
import {castAt,principals} from './signatories.js'
import glyphs from './brush.json'
import {nodes} from './network.js'
import {seat} from './ferry.js'
import {stairway,treadMarks,standing} from './contact.js'
import {landings} from './roam'
import {onPier} from './landing.js'
import {outdoors} from './staging'
import {arrange} from './autographs'
import {roomFloor} from './positions'


const $=id=>document.getElementById(id)!
const ns='http://www.w3.org/2000/svg'
const make=(tag,parent)=>{
 const e=document.createElementNS(ns,tag)
 parent.append(e);return e
}
function script(name){
 if(english||[...name].some(c=>!glyphs[c]))return '<em>'+t(name)+'</em>'
 let x=0
 const paths=[...name].map((c,i)=>{
   const at=x;x+=c==='·'?122:246
   return '<path transform="translate('+at+' '+(i%2?10:0)+')" d="'+glyphs[c]+'"/>'
 }).join('')
 return '<svg aria-hidden="true" viewBox="0 -12 '+x+' 294">'+paths+'</svg>'
}
export function traces(camera,scene){
 $('boot').setAttribute('d',solePath)
 const panel=$('autographs'),ink=$('steps')
 const project=(x,y,z)=>{
   const p=new Vector3(x,y,z).project(camera)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 let walks=[],actors=[],key='',selected='',location='',route=null,bounds,progress=0,spots=null,stairs=null
 function select(name){
   selected=selected===name?'':name
   for(const a of actors){
     const on=!!a.name&&a.name===selected
     a.tag?.setAttribute('aria-pressed',String(on))
     a.g.classList.toggle('chosen',on)
     a.g.classList.toggle('muted',!!selected&&!on)
   }
 }
 function set(e,branch,id,leg,phase){
   location=id;route=leg;spots=null;progress=phase;walks=[]
   stairs=!leg&&id.endsWith(':S')?stairway(nodes[id],id==='6:S',true):leg?.end.depth?leg.runs.at(-1):null
   const names=castAt(e,branch),main=principals(e,branch)
   $('cast').textContent=english?main.map(t).join(', '):branch?names.join('、'):e.cast
   if(key!==english+names.join('|')){
     key=english+names.join('|')
     ink.replaceChildren();panel.replaceChildren()
     actors=names.map(name=>{
       const tag=document.createElement('button')
       tag.setAttribute('aria-label',t(name));tag.innerHTML=script(name);tag.title=t(name)
       tag.style.setProperty('--letters',String(english?t(name).length*.56:name.length-(name.includes('·')?.5:0)))
       tag.onclick=()=>select(name);panel.append(tag)
       const g=make('g',ink);g.dataset.name=name
       const prints=Array.from({length:4},()=>{
         const mark=make('use',g)
         mark.setAttribute('href',['牙牙','洛丽丝夫人','路威'].includes(name)?'#paw':'#boot')
         return mark
       })
       return {name,tag,g,prints}
     })
     const prior=selected;selected=''
     select(names.includes(prior)?prior:'')
   }
   for(const a of actors){
     a.tag.hidden=false;a.offset=null
     a.tag.classList.toggle('lead',main.includes(a.name))
   }
   for(const a of actors){a.width=a.tag.offsetWidth;a.height=a.tag.offsetHeight}
   const top=$('mast').getBoundingClientRect().bottom+11
   const bottom=$($('legs').hidden?'pin':'legs').getBoundingClientRect().top-11
   bounds={top,bottom}
 }
 function contacts(i){
   if(location==='lake')return [seat(i,progress)]
   if(location==='dock')return [onPier(i,progress)]
   if(stairs)return treadMarks(stairs,i,progress,actors.length)
   if(route){
     const run=route.runs.at(-1)
     if(run.length===1){
       const p=run[0],offset=(i-(actors.length-1)/2)*.033
       return [{...p,x:p.x-offset*p.dz,z:p.z+offset*p.dx}]
     }
     if(!walks.length)walks=[landings([run])]
     const line=walks[0]
     return [line[Math.min(line.length-1,Math.max(0,Math.floor(progress*(line.length-1))-i))]]
   }
   if(nodes[location].f<0)return [outdoors(location,i,actors.length,progress)]
   if(!spots){
     const room=roomFloor(scene)
     const visible=p=>{
       const [x,y]=project(p.x,p.y,p.z)
       return x>13&&x<innerWidth-13&&y>bounds.top+3&&y<bounds.bottom-3
     }
     spots=actors.map((_,j)=>room.place(standing(location,j,actors.length)))
     walks=spots.map((p,j)=>room.approach(p,j,visible))
   }
   const steps=walks[i]
   if(steps.length<2)return [spots[i]]
   // Start in staggered groups. Leave brief stops at the destination.
   const u=Math.min(1,Math.max(0,progress*1.17-(i%5)*.04))
   const lead=Math.round((steps.length-1)*u)
   if(!lead||u===1)return [steps[lead]]
   return steps.slice(Math.max(0,lead-3),lead+1).reverse().map((p,j)=>({...p,side:(lead-j)%2?1:-1}))
 }
 function draw(){
   const {top,bottom}=bounds,phone=innerWidth<701
   const pixels=innerWidth/(camera.right-camera.left)
   const k=inkScale(pixels,phone)
   const reserved=[]
   const paths=actors.map((a,i)=>{
     const marks=contacts(i),head=marks[0],end=project(head.x,head.y,head.z)
     const visible=end[0]>=0&&end[0]<=innerWidth&&end[1]>=top-10&&end[1]<=bottom+10
     if(a.tag)a.tag.hidden=!visible
     a.g.setAttribute('visibility',visible?'visible':'hidden')
     const paired=marks.length===1
     for(const [j,m] of a.prints.entries()){
       const p=paired&&j<2?head:marks[j]
       m.setAttribute('visibility',p?'visible':'hidden')
       if(!p)continue
       const side=p.side??(j?1:-1)
       const halfStance=p.index!==undefined ? .064 : location==='dock' ? .053 : nodes[location].f<0&&!route ? .054 : .008
       const offset=side*halfStance
       const x=p.x-offset*p.dz,z=p.z+offset*p.dx
       const [u,v]=project(x,p.y,z),[X,Y]=project(x+p.dx,p.y,z+p.dz)
       if(visible)reserved.push({u,v})
       const angle=Math.atan2(Y-v,X-u)*180/Math.PI
       const size=k
       m.setAttribute('transform','translate('+u+' '+v+') rotate('+(angle+side*4)+') scale('+size+' '+side*size+')')
       m.setAttribute('opacity',paired?'1':String(1-j*.221))
     }
     return {a,u:end[0],v:end[1]}
   }).filter(p=>!p.a.tag.hidden)
   arrange(paths,reserved,top,bottom)
 }
 return {set,draw,advance(phase){
   if(progress===phase)return false
   progress=phase
   draw()
   return location==='lake'
 }}
}
