import {traces} from './traces'
import * as T from 'three'
import {chapters,events} from './chronicle.js'
import {nodes,path,titles} from './network.js'
import {bays,template,halls} from './display.js'
import {drums,stairTower} from './keep.js'
import {views} from './camera'

const $=id=>document.getElementById(id) as any
const two=i=>String(i).padStart(2,'0')
const locationOf=id=>({'3:N':'女厕所','2:G':'麦格的办公室','4:B':'盔甲廊','5:F':'闲置教室','1:C':'礼堂旁的小屋','8:H':'塔楼走廊'}[id]||nodes[id].title)
const outdoors={
 lake:[-8,.95,2.61,28,22,.82,-.29],dock:[-8,.62,4.8,10,8,.72,-.31],
 court:[-10,.55,.8,8,7,.88,.14],grove:[10,.7,-9,11,9,.94,-.21],
 station:[-2,.45,12.47,9,7,.88,.14],field:[15,.44,2.4,9,7,.92,-.18]
}
function sceneView(id){
 const n=nodes[id]
 if(n.f<0)return outdoors[id]||views[id]
 if(bays[template(id)])return [0,.16,0,1.32,1.02,.56,-.23]
 if(halls[id])return [0,.61,0,3.14,2.85,.54,-.27]
 if(id==='1:H')return [0,.32,1.57,2.71,3.21,.74,-.54]
 if(id==='5:F')return [n.x,.12,n.z-.12,1.61,1.69,.59,-.29]
 if(id.endsWith(':S'))return [0,.12,0,2.7,2.52,.34,-.29]
 const tower=drums[n.zone]||drums[stairTower[id.split(':')[1]]]
 const w=tower?tower.r*.106:Math.max(n.w||17,n.d||14)/20
 return [tower?tower.at[0]/20:n.x,.13,tower?tower.at[1]/20:n.z,w*1.63,w*1.72,id==='trial5'?.52:.91,-.29]
}
export function chronicle(camera,change,leave){
 let current=0,branch=false,leg=-1,parts=[],running=false,elapsed=0,speed=1,active=false,stamp=-1
 const signatures=traces(camera)
 const select=$('chapters'),beat=$('beats'),slider=$('minutes'),play=$('read'),flip=$('alternate')
 chapters.forEach(([title],i)=>select.add(new Option(['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ'][i]+'　'+title,i)))
 function pause(on=true){
   running=!on;play.textContent=running?'暂停':current===events.length-1?'重读':'播放'
   play.setAttribute('aria-pressed',String(running))
 }
 function go(index,keep=false){
   if(!keep)pause()
   current=Math.max(0,Math.min(events.length-1,index));elapsed=0;branch=false;leg=-1
   const e=events[current]
   if(!beat.options.length||+beat.dataset.chapter!==e.c){
     beat.replaceChildren();beat.dataset.chapter=e.c
     events.forEach((other,i)=>{if(other.c===e.c)beat.add(new Option(two(other.i+1)+'　'+other.title,i))})
   }
   select.value=e.c;beat.value=current
   slider.max=events.length-1;slider.value=current
   $('count').textContent=two(current+1)+' / '+events.length
   $('before').disabled=!current;$('after').disabled=current===events.length-1
   $('episode').textContent=e.title;$('account').textContent=e.text
   $('dateLine').textContent=e.date+'　'+e.time
   flip.hidden=!e.other
   pause(!running)
   show()
 }
 function show(){
   const e=events[current],id=branch?e.other:e.id,n=nodes[id]
   const from=branch?e.id:e.previous
   parts=[]
   for(const p of from&&from!==id?path(from,id,id.startsWith('trial')):[n]){
     if(parts.at(-1)?.[0].f!==p.f)parts.push([])
     parts.at(-1).push(p)
   }
   flip.textContent=branch?'↩ 回到本幕':'◇ '+(e.aside||'')
   $('trailView').textContent=leg<0?'看行迹':'看现场'
   $('legs').hidden=leg<0||parts.length<2
   $('legs').replaceChildren()
   parts.forEach(([p],i)=>{
     const el=document.createElement('button')
     el.textContent=floorTitle(p.f);el.onclick=()=>{pause();leg=i;show()}
     el.setAttribute('aria-pressed',String(i===leg));$('legs').append(el)
   })
   const f=leg<0?n.f:parts[leg][0].f
   const room=leg<0&&f>=0?id:''
   const model=leg<0?room:f===9?'trials':''
   const view=leg<0?sceneView(id):f<0?[0,.58,0,45,33,1.24,-.05]:f===9?[0,0,-1,10,5.7,1.24,-.04]:[0,0,-.05,17.44,10.8,1.68,-.08]
   const scale=innerWidth<660?1.09:leg>=0?1.33:1.28
   views.memory=[...view];views.memory[3]*=scale;views.memory[4]*=scale
   $('where').textContent=leg<0?floorTitle(f)+'　·　'+locationOf(id):'测绘 · '+floorTitle(f)+'　·　'+(from&&from!==id?locationOf(from)+' → ':'')+locationOf(id)
   $('traceMap').toggleAttribute('hidden',leg<0)
   const prop=id==='1:T'?({2:'pumpkins',3:'tree',6:'cup'}[e.c]||''):
     id==='lionBed'&&e.c===3?'presents':id==='8:@A'?'crate':['5:F','trial5'].includes(id)?id:''
   signatures.set(e,branch,id,parts[leg])
   change(f,model,e.hour,prop,leg<0)
 }
 function floorTitle(f){return f<0?'校地':f===9?'活板门下':titles[f].split(' · ')[0]}
 function draw(){
   signatures.draw()
   if(leg<0)return
   const pts=parts[leg].map(p=>{
     const v=new T.Vector3(p.x,p.f<0?.28:.18,p.z).project(camera)
     return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
   })
   const d='M'+pts.map(p=>p.join(' ')).join('L')
   for(const el of $('traceMap').querySelectorAll(':scope > path'))el.setAttribute('d',d)
   // Alternate left and right soles at a fixed spacing on the printed sheet.
   let ink='',next=11,side=1
   for(let i=1;i<pts.length;i++){
     const [u,v]=pts[i-1],dx=pts[i][0]-u,dy=pts[i][1]-v,L=Math.hypot(dx,dy)
     for(;next<L;next+=18){
       const at=(a,b)=>[(u+((next+a)*dx-(6+b)*side*dy)/L).toFixed(1),(v+((next+a)*dy+(6+b)*side*dx)/L).toFixed(1)].join(' ')
       ink+='M'+at(-1,-2)+'Q'+at(9,-4)+' '+at(5,2)+'L'+at(-1,2)+'ZM'+at(-3,-1.6)+'L'+at(-6,-1.6)+'L'+at(-6,1.6)+'L'+at(-3,1.6)+'Z'
       side=-side
     }
     next-=L
   }
   $('prints').firstElementChild.setAttribute('d',ink)
   const [x,y]=pts.at(-1)
   $('traceMap').querySelector('circle').setAttribute('cx',x)
   $('traceMap').querySelector('circle').setAttribute('cy',y)
 }
 function toggle(){
   if(!running&&current===events.length-1)go(0)
   pause(running)
 }
 function close(){pause();active=false;document.body.classList.remove('history');$('volume').hidden=true;leave()}
 select.onchange=()=>go(events.findIndex(e=>e.c===+select.value))
 beat.onchange=()=>go(+beat.value)
 slider.oninput=()=>go(+slider.value)
 $('before').onclick=()=>go(current-1);$('after').onclick=()=>go(current+1)
 play.onclick=toggle
 $('tempo').onclick=()=>{speed=speed===1?2:speed===2?.5:1;$('tempo').textContent=speed+'×'}
 $('leave').onclick=close
 flip.onclick=()=>{pause();branch=!branch;leg=-1;show()}
 $('trailView').onclick=()=>{pause();leg=leg<0?parts.length-1:-1;show()}
 return {
   get active(){return active},pause,
   start(){active=true;document.body.classList.add('history');$('volume').hidden=false;go(current)},
   draw,resize(){if(active)show()},
   key(e){
     if(e.code==='Escape'){close();return}
     if(['INPUT','SELECT'].includes(e.target.tagName))return
     if(e.code==='Space'){e.preventDefault();toggle()}
     if(e.code==='ArrowRight')go(current+1)
     if(e.code==='ArrowLeft')go(current-1)
   },
   tick(t){
     if(running&&stamp>=0&&!document.hidden){
       elapsed+=Math.min(120,t-stamp)*speed
       signatures.advance(elapsed)
       if(elapsed>=6900){
         if(current===events.length-1)pause()
         else go(current+1,true)
       }
     }
     stamp=t
   }
 }
}
