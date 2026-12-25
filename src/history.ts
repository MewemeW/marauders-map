import {ease} from './motion'
import {t,english} from './language.js'
import {inkScale} from './scale.js'
import {traces} from './traces'
import {stage,itinerary} from './contact.js'
import * as T from 'three'
import {chapters,events} from './chronicle.js'
import {nodes,path,titles} from './network.js'
import {trail} from './ink'
import {bays,template,halls} from './display.js'
import {drums,stairTower} from './keep.js'
import {views} from './camera'

const $=id=>document.getElementById(id) as any
const two=i=>String(i).padStart(2,'0')
const locationOf=id=>t({'3:N':'女厕所','2:G':'麦格的办公室','4:B':'盔甲廊','5:F':'闲置教室','1:C':'礼堂旁的小屋','8:H':'塔楼走廊'}[id]||nodes[id].title)
const waterfront=[-9.3,.55,5.42,17.6,16.5,1.16,.29]
const outdoors={
 lake:waterfront,dock:waterfront,
 court:[-10,.55,.8,8,7,.88,.14],grove:[10,.7,-9,11,9,.94,-.21],
 station:[-2,.45,12.47,9,7,.88,.14],field:[15,.44,2.4,9,7,.92,-.18]
}
function sceneView(id,stairOnly=false){
 const n=nodes[id]
 if(n.f<0)return outdoors[id]||views[id]
 if(bays[template(id)])return [0,.16,0,1.32,1.02,.56,-.23]
 if(halls[id])return [0,.61,0,3.14,2.85,.54,-.27]
 if(id==='1:H')return [0,.44,1.57,3.74,3.47,.84,-.34]
 if(id==='trial2')return [n.x,.036,n.z,.655,.738,1.32,-.16]
 if(id==='trial5')return [n.x,.103,n.z+.035,.615,.615,.36,-.17]
 if(id==='5:F')return [n.x,.12,n.z-.12,1.61,1.69,.59,-.29]
 if(id.endsWith(':S'))return [0,.19,.215,1.1,.85,.98,-.09]
 if(stairOnly&&id.includes(':@'))return [n.x,.19,n.z,1.14,1.2,1.6,-.28]
 const tower=drums[n.zone]||drums[stairTower[id.split(':')[1]]]
 const w=tower?tower.r*.106:Math.max(n.w||17,n.d||14)/20
 return [tower?tower.at[0]/20:n.x,.13,tower?tower.at[1]/20:n.z,w*1.63,w*1.72,.91,-.29]
}
export function chronicle(camera,scene,change,leave){
 let current=0,branch=false,leg=-1,parts=[],running=false,elapsed=0,speed=1,active=false,stamp=-1
 const signatures=traces(camera,scene),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let journey=null,finished=false
 const duration=()=>current===1?14000:6900
 const phase=()=>{
   const end=duration()-250
   const stride=quiet.matches?end/8:33
   return elapsed>=end?1:Math.floor(elapsed/stride)*stride/end
 }
 const select=$('chapters'),beat=$('beats'),slider=$('minutes'),play=$('read'),flip=$('alternate')
 function chapterLabels(){
   select.replaceChildren()
   chapters.forEach(([title],i)=>select.add(new Option(['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ'][i]+'　'+t(title),i)))
 }
 chapterLabels()
 function pause(on=true){
   running=!on;play.textContent=t(running?'暂停':finished?'重读':'播放')
   play.setAttribute('aria-pressed',String(running))
 }
 function go(index){
   current=Math.max(0,Math.min(events.length-1,index))
   elapsed=0;branch=false;leg=-1;finished=false
   describe()
 }
 function describe(keepView=false){
   const e=events[current]
   if(!beat.options.length||+beat.dataset.chapter!==e.c){
     beat.replaceChildren();beat.dataset.chapter=e.c
     events.forEach((other,i)=>{if(other.c===e.c)beat.add(new Option(two(other.i+1)+'　'+t(other.title),i))})
   }
   select.value=e.c;beat.value=current
   slider.max=events.length-1;slider.value=current
   $('count').textContent=two(current+1)+' / '+events.length
   $('before').disabled=!current;$('after').disabled=current===events.length-1
   $('episode').textContent=t(e.title);$('account').textContent=t(e.text)
   $('dateLine').textContent=t(e.date)
   flip.hidden=!e.other
   pause(!running)
   show(keepView)
 }
 function show(keepView=false){
   const e=events[current],id=branch?e.other:e.id,n=nodes[id]
   const from=branch?e.id:e.previous
   parts=[]
   for(const p of from&&from!==id?path(from,id,id.startsWith('trial')):[n]){
     if(parts.at(-1)?.[0].f!==p.f)parts.push([])
     parts.at(-1).push(p)
   }
   flip.textContent=branch?'↩ '+t('回到本幕'):'◇ '+t(e.aside||'')
   $('trailView').textContent=t(leg<0?'看行迹':'看现场')
   $('legs').hidden=leg<0||parts.length<2
   $('legs').replaceChildren()
   parts.forEach(([p],i)=>{
     const el=document.createElement('button')
     el.textContent=floorTitle(p.f);el.onclick=()=>{leg=i;show()}
     el.setAttribute('aria-pressed',String(i===leg));$('legs').append(el)
   })
   const f=leg<0?n.f:parts[leg][0].f
   const room=leg<0&&f>=0?id:''
   const stair=leg>=0&&parts[leg].length===1&&parts[leg][0].kind==='stair'?parts[leg][0].id:''
   const down=(parts[leg+1]?.[0].f??f)<f||(parts[leg-1]?.[0].f??f)>f
   journey=leg<0?null:itinerary(parts[leg],down,!!stair)
   const model=stair||(leg<0?room:f===9?'trials':f<0?'':'leaf')
   const view=stair?sceneView(stair,true):leg<0||id==='lake'||id==='dock'?sceneView(id):f<0?[0,.58,0,45,33,1.24,-.05]:f===9?[0,0,-1,10,5.7,1.24,-.04]:[-.16,.56,-.31,17.15,11.7,.98,-.18]
   const phone=innerWidth<660
   const scale=['lake','dock'].includes(id)?1:stair?.91:leg>=0&&id!=='lake'&&id!=='dock'?(phone?1.09:1.33):n.f<0?(phone?.74:.81):halls[id]?(phone?.92:1.09):(phone?.85:.94)
   views.memory=[...view];views.memory[3]*=scale;views.memory[4]*=scale
   if(leg<0&&view!==waterfront){
     // Keep the party above the reader when zooming toward a room or a lake shore.
     const [x,y,z]=stage(id),v=views.memory,yaw=v[6]??-.17,pitch=v[5]
     const sin=Math.sin(yaw),cos=Math.cos(yaw),aspect=innerWidth/innerHeight
     const width=Math.max(v[3],v[4]*aspect),height=width/aspect
     const side=(x-v[0])*cos-(z-v[2])*sin
     const down=((x-v[0])*sin*pitch+(z-v[2])*cos*pitch-(y-v[1]))/Math.hypot(1,pitch)
     const dx=side-T.MathUtils.clamp(side,-width*.095,width*.095)
     const dz=(down-T.MathUtils.clamp(down,-height*.04,height*(phone?.085:halls[id]?.20:.122)))*Math.hypot(1,pitch)/pitch
     v[0]+=dx*cos+dz*sin;v[2]+=dz*cos-dx*sin
   }
   $('where').textContent=floorTitle(f)+'　·　'+(leg>=0&&from&&from!==id?locationOf(from)+' → ':'')+locationOf(id)
   $('traceMap').toggleAttribute('hidden',leg<0)
   const prop=id==='1:T'?({2:'pumpkins',3:'tree',6:'cup'}[e.c]||''):
     id==='lionBed'&&e.c===3?'presents':id==='8:@A'?'crate':['5:F','trial5'].includes(id)?id:''
   signatures.set(e,branch,id,journey,phase())
   if(!keepView)change(f,model,e.hour,prop,leg<0)
 }
 function floorTitle(f){return f<0?t('校地'):f===9?(english?'Trapdoor':'活板门下'):titles[f].split(' · ')[0]}
 function draw(){
   signatures.draw()
   if(leg<0)return
   const crossing=events[current].id==='lake'
   $('traceMap').querySelector('circle').style.display=crossing?'none':''
   if(crossing){$('prints').firstElementChild.setAttribute('d','');return}
   const project=p=>{
     const v=new T.Vector3(p.x,p.y,p.z).project(camera)
     return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
   }
   const k=inkScale(innerWidth/(camera.right-camera.left),innerWidth<701)
   $('prints').firstElementChild.setAttribute('d',journey.runs.map(r=>trail(r.map(project),k)).join(''))
   const [x,y]=project(journey.end)
   $('traceMap').querySelector('circle').setAttribute('cx',x)
   $('traceMap').querySelector('circle').setAttribute('cy',y)
 }
 function toggle(){
   if(finished)go(0)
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
 flip.onclick=()=>{branch=!branch;leg=-1;show()}
 $('trailView').onclick=()=>{leg=leg<0?parts.length-1:-1;show()}
 return {
   get active(){return active},
   get chess(){
     if(leg>=0||quiet.matches)return null
     if(branch&&events[current].other==='trial2')return [1,1]
     if(events[current].id!=='trial2')return null
     const u=phase()
     return [ease((u-.27)/.28),ease((u-.61)/.16)]
   },
   get sailing(){return current===0?phase():current===1?1:0},pause,
   start(){
     active=true;stamp=-1;document.body.classList.add('history');$('volume').hidden=false
     chapterLabels();beat.replaceChildren();running=true;go(finished?0:current)
   },
   translate(){chapterLabels();beat.replaceChildren();describe(true)},
   draw,resize(){if(active)show()},
   key(e){
     if(e.code==='Escape'){close();return}
     if(['INPUT','SELECT'].includes(e.target.tagName))return
     if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
     if(e.code==='ArrowRight')go(current+1)
     if(e.code==='ArrowLeft')go(current-1)
   },
   tick(t){
     let redraw=false
     if(running&&stamp>=0&&!document.hidden){
       elapsed+=Math.max(0,Math.min(120,t-stamp))*speed
       const u=phase()
       redraw=signatures.advance(u)||(!quiet.matches&&leg<0&&events[current].id==='trial2'&&u>.26&&u<.82)
       if(elapsed>=duration()){
         const remainder=elapsed-duration()
         if(current===events.length-1){finished=true;pause()}
         else{go(current+1);elapsed=remainder}
       }
     }
     stamp=t;return redraw
   }
 }
}
