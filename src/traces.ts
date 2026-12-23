import {Vector3} from 'three'
import {castAt} from './signatories.js'
import glyphs from './brush.json'
import {nodes} from './network.js'
import {bays,template,halls} from './display.js'

const $=id=>document.getElementById(id)!
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const ns='http://www.w3.org/2000/svg'
const make=(tag,parent)=>{
 const e=document.createElementNS(ns,tag)
 parent.append(e);return e
}
// The last few paces are staged on the open paper. Each entry is a meeting
// point, the span of the party and the length of the approach, in world units.
function stage(id){
 const n=nodes[id]
 if(bays[template(id)])return [0,.02,.049,.47,.14]
 if(halls[id])return [0,.02,.16,1.35,.21]
 return ({
   lake:[-12.35,.13,7.28,4.2,1.97],dock:[-8,.19,5.54,1.9,1.38],
   hut:[8.36,.12,1.24,1.43,.93],field:[15,.11,2.24,3.3,2.4],
   pitch:[-16.88,.2,-5.45,3.77,2.91],station:[-2.3,.12,12.12,3.4,1.5],
   '1:H':[0,.03,1.54,.47,.6],'6:S':[0,.42,.21,.72,.11],
   '5:F':[0,.03,1.54,.24,.4],'8:@A':[6.45,.06,-2.41,.71,.29]
 })[id]||[n.x,n.f<0?.16:.03,n.z,n.f<0?2.38:(n.w||15)*.027,n.f<0?1.57:(n.d||14)*.021]
}
function script(name){
 let x=0
 const paths=[...name].map((c,i)=>{
   const at=x;x+=c==='·'?122:246
   return '<path transform="translate('+at+' '+(i%2?10:0)+')" d="'+glyphs[c]+'"/>'
 }).join('')
 return '<svg aria-hidden="true" viewBox="0 -12 '+x+' 294">'+paths+'</svg>'
}
export function traces(camera){
 const panel=$('autographs'),ink=$('steps'),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const project=(x,y,z)=>{
   const p=new Vector3(x,y,z).project(camera)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 let actors=[],key='',selected='',tick=0,location='',route=null,bounds
 function select(name){
   selected=selected===name?'':name
   for(const a of actors){
     const on=a.name===selected
     a.tag.setAttribute('aria-pressed',String(on))
     a.g.classList.toggle('chosen',on)
     a.g.classList.toggle('muted',!!selected&&!on)
   }
 }
 function set(e,branch,id,leg){
   location=id;route=leg
   const names=castAt(e,branch)
   $('cast').textContent=branch?names.join('、'):e.cast
   if(key!==names.join('|')){
     key=names.join('|')
     ink.replaceChildren();panel.replaceChildren()
     actors=names.map(name=>{
       const tag=document.createElement('button')
       tag.setAttribute('aria-label',name);tag.innerHTML=script(name)
       tag.style.setProperty('--letters',String(name.length-(name.includes('·')?.5:0)))
       tag.onclick=()=>select(name);panel.append(tag)
       const g=make('g',ink),line=make('path',g)
       line.classList.add('leader')
       const prints=Array.from({length:9},(_,i)=>{
         const mark=make('use',g)
         mark.setAttribute('href',['牙牙','洛丽丝夫人','路威'].includes(name)?'#paw':'#boot')
         mark.setAttribute('opacity',String(1-i*.08))
         return mark
       })
       return {name,tag,g,line,prints}
     })
     const prior=selected;selected=''
     select(names.includes(prior)?prior:'')
   }
   tick=0
   const top=$('mast').getBoundingClientRect().bottom+11
   const bottom=$($('legs').hidden?'pin':'legs').getBoundingClientRect().top-11
   bounds={top,bottom}
 }
 function draw(){
   const {top,bottom}=bounds,phone=innerWidth<701
   const [x,y,z,span,run]=stage(location)
   const pts=route?.map(p=>project(p.x,p.f<0?.28:.18,p.z))
   const paths=actors.map((a,i)=>{
     const lane=i-(actors.length-1)/2,dx=lane/Math.max(1,actors.length-1)*span
     let start=project(x+dx*1.19,y,z+run),end=project(x+dx,y,z)
     if(pts){
       end=pts.at(-1).slice()
       start=pts.at(-2)?.slice()||[end[0],end[1]+80]
       const angle=Math.atan2(end[1]-start[1],end[0]-start[0])
       for(const p of [start,end]){
         p[0]-=Math.sin(angle)*lane*17;p[1]+=Math.cos(angle)*lane*17
       }
     }
     const dist=Math.hypot(end[0]-start[0],end[1]-start[1])
     const angle=Math.atan2(end[1]-start[1],end[0]-start[0])
     const compact=!pts&&!!bays[template(location)]
     const c=Math.cos(angle),s=Math.sin(angle),len=compact?clamp(dist,phone?31:40,95):clamp(dist,phone?44:67,phone?100:160)
     const count=Math.min(9,Math.max(compact?3:4,Math.ceil(len/(phone?12:16))))
     const step=len/count,angleDeg=angle*180/Math.PI
     const progress=quiet.matches?0:(tick-8)*(compact?.09:.19)
     const stride=Math.round(progress),travel=progress*step
     const u=end[0]+c*travel,v=end[1]+s*travel
     const visible=end[0]>=0&&end[0]<=innerWidth&&end[1]>=top-10&&end[1]<=bottom+10
     a.tag.hidden=!visible;a.g.setAttribute('visibility',visible?'visible':'hidden')
     for(const [j,m] of a.prints.entries()){
       const foot=(j+stride)%2?1:-1,pace=step*(j-stride)
       const side=foot*(phone?3.7:5.1)
       m.setAttribute('visibility',visible&&j<count?'visible':'hidden')
       if(j>=count)continue
       const px=end[0]-c*pace-s*side,py=end[1]-s*pace+c*side
       m.setAttribute('transform','translate('+px+' '+py+') rotate('+(angleDeg+foot*5)+') scale('+(phone?.64:.88)+' '+(foot*(phone?.64:.88))+')')
     }
     return {a,u:end[0],v:end[1],tip:[u,v]}
   }).filter(p=>!p.a.tag.hidden).sort((a,b)=>a.u-b.u)
   // Give each side its own stack. The leaders follow the centreline, never
   // the alternating lateral offset of a heel or toe.
   const split=paths.length===1?(paths[0].u<=innerWidth/2?0:1):Math.ceil(paths.length/2)
   for(const side of [-1,1]){
     const rows=(side<0?paths.slice(0,split):paths.slice(split)).sort((a,b)=>a.v-b.v)
     const gap=phone?37:45
     for(const [i,{a,u,v,tip}] of rows.entries()){
       const half=a.tag.offsetWidth/2
       const lo=side===1&&paths.length>1?innerWidth/2+7:17
       const hi=side===-1&&paths.length>1?innerWidth/2-7:innerWidth-17
       const left=clamp(u+side*(half+(phone?24:86)),lo+half,hi-half)
       const last=rows[i-1]
       const aim=v-(phone?52:38)+(i-(rows.length-1)/2)*gap
       const cy=clamp(aim,last?last.cy+gap:top+16,bottom-16-(rows.length-1-i)*gap)
       rows[i].cy=cy
       a.tag.style.left=left+'px';a.tag.style.top=cy+'px'
       a.line.setAttribute('d','M'+left+' '+cy+'L'+tip.join(' '))
     }
   }
 }
 return {set,draw,advance(elapsed){
   if(quiet.matches)return
   const k=Math.min(24,Math.floor(elapsed/260))
   if(k!==tick){tick=k;draw()}
 }}
}
