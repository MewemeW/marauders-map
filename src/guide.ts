import {dropAt} from './storeys'
import {passageLegs,portals} from './passage.js'
import {underpass} from './underpass'
import {english,t,translate} from './language.js'
import {teaching} from './classroom'
import {schoolLife} from './schoolLife'
import {steering} from './steer'
import {roaming} from './roam'
import {solePath} from './ink'
import {itinerary,standing} from './contact.js'
import {layers,bays,halls,template} from './display.js'
import * as T from 'three'
import {titles,nodes,passages,path,links} from './network.js'
import {drums,lift,stairTower} from './keep.js'
import {exhibits} from './vista'
import {views} from './camera'
import {signature} from './lettering'
import {places} from './site.js'
const $=(id:string)=>document.getElementById(id)!
const aliases={'1:S':'大楼梯','8:D':'公共休息室',castle:'城门',glass:'温室',hut:'海格',sweets:'蜂蜜公爵地窖','0:F':'公共休息室','0:G':'公共休息室','8:K':'公共休息室','8:@R':'公共休息室'}
const doll=id=>id==='vista'
const list=Object.values<any>(nodes).filter(n=>n.title)
const labels={
 castle:[-7.42,.1,2.76],forest:[10,2,-6],hut:[8.48,.1,1.84],pitch:[-16.84,.1,-2.21],
 glass:[-8.75,.4,-11.75],lake:[-14,.16,9.24],village:[12,.3,12.87],willow:[3.24,.1,4.61],
 shack:[18,.1,7.7],gate:[5.38,.1,8.48],station:[-2.24,.13,13.2],court:[-11,.1,2.23],
 dock:[-8,.1,6.1],field:[15,.1,2.4],grove:[10,.2,-10],hollow:[15,.1,-8.1]
}
const widths={lake:20,glass:9,village:13,station:8,grove:6,bridge:6,field:8,inn:5,sweets:5}
for(const [id,[,x,z]] of Object.entries<any>(places)){
 const w=widths[id]||6
 views[id]??=[x,.48,z,w,w*.61,.88,.19]
}
const button=(parent,title,action)=>{
 const el=document.createElement('button')
 el.textContent=t(title);el.onclick=action;parent.append(el);return el
}
const overlap=(a,b)=>a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+4&&a.bottom>b.top-4
const titleOf=f=>t(titles[f]||'校地')
export function guide(camera,save,move,refresh,scene){
 const book=$('book') as HTMLDialogElement,query=$('query') as HTMLInputElement
 const names=$('names'),entries=$('entries'),floors=$('floors'),route=$('route')
 const pupils=schoolLife()
 const party=[...$('party').children] as HTMLElement[]
 function signatures(){
   party.forEach((el,i)=>signature(el,['掠夺者','鲁伯·海格','阿格斯·费尔奇'][i]))
   $('ink').title=t('选择目的地')
 }
 signatures()
 const companions=party.slice(1).map(()=>{
   const g=document.createElementNS('http://www.w3.org/2000/svg','g')
   for(const y of [-3,3]){
     const sole=document.createElementNS(g.namespaceURI,'path')
     sole.setAttribute('d',solePath)
     sole.setAttribute('transform','translate(0 '+y+') scale(.57)')
     g.append(sole)
   }
   $('companions').append(g)
   return g
 })
 const walker=roaming(scene),manual=steering(scene,camera),cutaway=underpass()
 let sheet=false,fromAbove=false,previous=null
 let choosing=false,target='',origin='castle',arrived=false,followPoint=null
 function stop(){
   sheet=fromAbove=false;target='';arrived=false;walker.clear();manual.reset()
 }
 function nearest(p){
   const distance=n=>Math.hypot(n.x-p.x,n.z-p.z)
   return list.filter(n=>n.f<0&&n.id!=='lake').sort((a,b)=>distance(a)-distance(b))[0].id
 }
 function enterRoom(id,descending=false){
   stop();legs=[];secret=false
   origin=target=id;arrived=true;fromAbove=descending
   open(nodes[id].f,id)
 }
 function steer(u,v,initial){
   if(legs[index]?.stage)return
   if(!manual.point&&mode==='castle'&&v<0){enterRoom('1:H');return}
   if(mode==='lake'){send('dock');return}
   if(floor>=0&&!nodes[focus]){
     const room=sheet&&arrived?origin:floor===9?'trial0':floor===1?'1:H':floor+':S'
     enterRoom(room)
     return
   }
   if(!manual.point){
     const id=focus||mode
     const descending=fromAbove
     const start=arrived?walker.point:floor>=0?null:target?walker.point:nodes[id]?standing(id,0,1):initial
     if(floor>=0)origin=focus
     stop();legs=[];secret=false
     manual.begin(id,start,descending)
     walker.manual(manual.point)
     set(mode,true)
   }
   const p=manual.walk(u,v)
   if(floor<0&&p.z<.51&&Math.abs(p.x+4.83)<.47&&p.dz<0){enterRoom('1:H');return}
   if(p.exit){
     const next=links[focus]?.find(([other,type])=>type==='stairs'&&nodes[other].f===floor+p.exit)
     if(next)enterRoom(next[0],p.exit<0)
     return
   }
   if(focus==='1:H'&&p.z<.791&&Math.abs(p.x)<.21&&p.dz<0){enterRoom('1:S');return}
   if(focus==='1:H'&&p.z>2.19&&p.dz>0){enterRoom('castle');return}
   if(floor<0&&Math.hypot(p.x-4,p.z-4.08)<.24){descend('willow','shack');return}
   walker.manual(p)
 }
 function level(direction){
   const n=nodes[focus||origin]
   const current=floor<0?-1:floor
   const f=current<0?(direction>0?1:0):Math.max(0,Math.min(8,current+direction))
   if(floor>=0&&nodes[focus]&&!target)origin=focus
   const tower=n?.kind==='stair'?n.id.split(':')[1]:'S'
   send(nodes[f+':'+tower]?f+':'+tower:f+':S')
 }
 // The section and the close-up use different origins. Keep the node,
 // then project a fresh footprint on the destination sheet.
 function showFloor(f){
   if(f<9&&(manual.point||target)&&nodes[origin]?.f>=0){
     if(nodes[origin].f!==f){
       const shaft=nodes[origin].kind==='stair'?origin.split(':')[1]:'S'
       send(nodes[f+':'+shaft]?f+':'+shaft:f+':S',true)
       return
     }
     stop();sheet=arrived=true;target=origin
     walker.manual(itinerary([nodes[origin]]).start)
   }else stop()
   legs=[];secret=false;open(f)
 }
 function select(id){
   if(sheet||manual.point||arrived)send(id)
   else visit(id)
 }
 function send(id,toSheet=false){
   if(manual.point&&floor<0)origin=nearest(manual.point)
   else if(mode==='follow'&&followPoint)origin=nearest(followPoint)
   const passage=passages.find(([a,b])=>a===origin&&b===id)
   if(passage){descend(origin,id);return}
   stop();target=id;sheet=toSheet
   trace(origin,id)
 }
 function advance(dt){
   if(book.open)return false
   if(arrived)return walker.settle(dt)
   if(!target)return false
   const step=walker.advance(dt)
   if(step==='next'){
     if(index+1<legs.length){index++;showLeg()}
     else{
       origin=target;arrived=true;legs=[];secret=false
       const n=nodes[target]
       if(sheet)showFloor(n.f)
       else open(n.f,target)
     }
   }
   return !!step
 }
 let overhead=false,showNames=true
 let mode='',floor=-1,focus='',legs=[],index=0,anchors=[],secret=false,caption=null
 const folded=()=>floor>=0&&floor<9
 const model=()=>folded()&&!focus?'leaf':focus
 let overview=null,whole=null,region=''
 const regions={
   西塔:[-118,33,-35,53,68],西翼:[-46,34,-51,72,61],主塔:[-9,50,0,52,118],
   东翼:[35,38,-51,71,64],东塔:[125,33,-18,53,68],地牢:[-47,-2,40,90,42],湖岸:[45,-2,46,66,42]
 }
 for(const name of Object.keys(regions))button($('regions'),name,()=>open(floor,'vista',null,region===name?'':name)).dataset.region=name

 function back(){
   if(legs.length)return
   if(floor<0){move(previous?.mode||'home',false,previous?.pose);return}
   if(focus&&!doll(focus)&&(arrived||manual.point)&&folded()){showFloor(floor);return}
   if(focus==='vista'&&!region){
     if(save().targetZoom>1.01)open(floor,'vista')
     return
   }
   const state=focus&&!doll(focus)?overview||whole:whole
   if(state){
     overhead=state.overhead
     open(state.floor,state.focus,state.pose,state.region)
   }else open(1,'vista')
 }
 function open(f=-1,id='',pose=null,area=''){
   const n=nodes[id]
   if(f<0){move(id||'home',true);return}
   if(!pose&&floor>=0&&!legs.length&&(doll(focus)||!focus)){
     const state={focus,floor,overhead,region,pose:save()}
     if(focus==='vista'&&!region&&(id!=='vista'||area))whole=state
     if(id&&!doll(id))overview=state
   }
   if(doll(id)&&folded()&&(manual.point||arrived)&&nodes[origin]?.f>=0){
     // Whole-castle models carry a selection of rooms. Other destinations
     // use the corresponding landing, preserving the real origin for routing.
     const bay=exhibits.find(([key])=>key===origin)?.[2]
     const [x,y,z]=bay||[-9,6.5+lift(nodes[origin].f),4.3]
     stop();sheet=arrived=true;target=origin
     walker.manual({x:x/20,y:(bay?y-4:y)/20,z:z/20,dx:1,dz:0})
   }
   if(id==='vista')overview=null
   region=area;focus=id;floor=f
   const close=n&&(n.kind||portals.includes(id))
   const drum=drums[n?.zone]||drums[stairTower[id.split(':')[1]]]
   const W=Math.max(n?.w||14,n?.d||14,drum?drum.r*1.81:0)/20
   views.page=close?(id==='1:T'?[n.x,.486,n.z+.127,2.74,2.54,.72,-.43]:id==='1:H'?[0,.52,1.69,2.28,3.13,.81,-.065]:[drum?drum.at[0]/20:n.x,.136,(drum?drum.at[1]/20:n.z)+W*.054,W*1.64,W*1.66,1.14,-.34]):[.23,-.15,.09,16.92,9.7,1.12,-.088]
   if(portals.includes(id))views.page=[n.x,.14,n.z,1.27,1.15,.77,-.21]
   if(id.endsWith(':S')){
     const first=Math.max(0,Math.min(6,f-1))
     const mid=(lift(first)+lift(first+3))*.5-lift(f)
     views.page=[0,mid/20-.094,0,2.82,2.32,.33,-.28]
   }
   if(close&&n.kind==='loft')views.page=[n.x,.075,n.z+.053,n.w*.077,Math.max(n.w*.069,1.42),.835,-.33]
   if(id==='5:A')views.page=[n.x,.154,-.69,3.42,3.26,.86,-.27]
   if(['4:F','2:A','0:A','2:M','0:D'].includes(id))views.page=[n.x,.091,n.z+.043,W*1.53,W*(id==='4:F'?.99:1.62),.89,-.42]
   if(['0:F','8:K','8:D'].includes(id))views.page=[n.x,.115,drum.at[1]/20+.077,drum.r*.144,drum.r*.135,.83,-.32]
   if(doll(id)){
     views.page=[-.24,1.36,-.06,17.05,10.95,.551,-.258]
   }
   else if(overhead){
     const v=views.page
     if(!id.endsWith(':S'))v[1]=0
     v[2]=drum?drum.at[1]/20:n?.z??.1
     v[3]=close?Math.max(v[3],W*1.42):17.12
     v[4]=close?Math.max(v[4],W*1.52):10.28
     v[5]=130;v[6]=0
   }
   if(folded()){
     const pitch=overhead?130:.66,yaw=overhead?0:-.22
     if(!id)views.page=overhead?[-.16,.56,-.31,17.15,11.7,130,0]:
       [-.16,.45-dropAt(f)*.022,-.31,17.1,11.48+Math.max(0,f-6)*.72,.76-.026*f,-.195]
     if(bays[template(id)])views.page=[0,overhead?0:.18,0,1.26,1.04,pitch,yaw]
     if(teaching(id))views.page=[0,overhead?0:.166,0,1.52,1.46,overhead?130:.71,-.18]
     if(halls[id])views.page=[0,overhead?0:.66,0,3.04,2.67,overhead?130:.46,yaw]
   }
   if(close&&!overhead){
     const gain=bays[template(id)]?1.24:halls[id]?1.09:id.endsWith(':S')?1.1:1.27
     views.page[3]/=gain;views.page[4]/=gain
   }
   if(legs[index]?.stage==='below')views.page=[0,.04,legs[index].items[0].id==='pipe'?1:-1,9.85,5,1.9,0]
   if(region)views.page=[...regions[region].map(v=>v/20),.41,-.16]
   if(region){views.page[3]/=1.15;views.page[4]/=1.15}
   move('page',true,pose)
 }
 function visit(id){
   stop();legs=[];secret=false;book.close()
   const n=nodes[id];open(n.f,id)
 }
 function descend(a,b){
   stop();target=b;origin=a;secret=true;index=0;caption=[a,b]
   legs=passageLegs(a,b)
   book.close();showLeg()
 }
 function routeLabel(){
   const {f,stage}=legs[index]
   const [a,b]=caption
   const part=stage?t(stage==='below'?'地下穿行':'潜入地下'):titleOf(f).split(' · ')[0]
   route.querySelector('span').textContent=(target?t('掠夺者')+' · ':'')+t(nodes[a].title)+' → '+t(nodes[b].title)+' · '+part+' '+(index+1)+'/'+legs.length
 }
 function showLeg(){
   const {f,items,stage,runs}=legs[index]
   const last=items.at(-1)
   routeLabel()
   const detail=items.length===1&&last.kind==='stair'
   const before=legs[index-1]?.f,after=legs[index+1]?.f
   // A flight belongs to its lower landing. Avoid climbing the following
   // flight again on arrival, or ascending before a descent.
   walker.start(runs||itinerary(items,before>f,detail,{before,after}).runs,stage)
   ;($('prev') as HTMLButtonElement).disabled=index===0
   ;($('next') as HTMLButtonElement).disabled=index===legs.length-1
   if(stage==='mouth'){
     if(last.id==='willow')move('secret',true)
     else open(f,last.id)
   }else if(f<0){
     if(items.length===1)open(-1,last.id)
     else move('home',true)
   }else open(f,items.length===1&&last.kind==='stair'?last.id:'')
 }
 function trace(a,b){
   let points=path(a,b)
   const special=!points.length
   if(special)points=path(a,b,true)
   if(!points.length)return
   legs=[];index=0;secret=special
   for(const n of points){
     if(legs.at(-1)?.f!==n.f)legs.push({f:n.f,items:[]})
     legs.at(-1).items.push(n)
   }
   // Also use the cutaway when a named destination requires a concealed entrance.
   if(special&&nodes[b].f===9&&nodes[a].f!==9){
     const entry=points.findLast(n=>n.f!==9)
     const tunnel=passages.find(([id])=>id===entry.id)
     if(tunnel){
       const descent=passageLegs(entry.id,tunnel[1])
       const [mouth,below]=descent
       below.items=points.filter(n=>n.f===9)
       below.runs[0]=below.runs[0].slice(0,below.items.length)
       if(below.items.length===1)below.runs[0].unshift({...below.runs[0][0],x:below.runs[0][0].x-.41})
       below.source=mouth.source=entry.id
       legs.pop()
       if(legs.at(-1)?.items.length===1&&legs.at(-1).items[0].id===entry.id)legs.pop()
       legs.push(mouth,below)
     }
   }
   caption=[a,b]
   book.close();showLeg()
 }
 $('prev').onclick=()=>{index--;showLeg()}
 $('next').onclick=()=>{index++;showLeg()}
 $('end').onclick=()=>{stop();legs=[];secret=false;open(floor)}
 function directory(){
   entries.replaceChildren()
   const q=query.value.trim().toLowerCase()
   for(let f=-1;f<(choosing?10:9);f++){
     const items=list.filter(n=>n.f===f&&(choosing||n.id!=='8:G'&&(!n.id.includes('@')||f===8||q))
       &&(n.title+translate(n.title)+(aliases[n.id]||'')).toLowerCase().includes(q))
     if(!items.length)continue
     const h=document.createElement('h3');h.textContent=titleOf(f);entries.append(h)
     for(const n of items){
       const el=button(entries,n.title,()=>choosing?send(n.id):visit(n.id))
       el.dataset.id=n.id
       if(items.some(v=>v!==n&&v.title===n.title))el.textContent+=' '+n.id.split(':')[1]
     }
   }
   if(!entries.children.length)entries.textContent=t('未找到地点。')
 }
 function dialog(special,choose=false){
   choosing=choose
   $('search').hidden=special
   book.querySelector('h2').textContent=t(special?'秘密通道':choose?'选择掠夺者的目的地':'校 地 索 引')
   if(special){
     entries.replaceChildren()
     for(const [a,b,label,info] of passages){
       const row=button(entries,label,()=>b?descend(a,b):visit(a))
       row.className='passage'
       const sub=document.createElement('small');sub.textContent=t(info);row.append(sub)
     }
     button(entries,'掀开打人柳翻板',()=>descend('willow','shack'))
   }else{if(!book.open)query.value='';directory()}
   if(!book.open){book.showModal();book.scrollTop=0;if(choose)query.focus()}
 }
 query.oninput=directory
 query.onkeydown=e=>{
   if(e.isComposing)return
   const first=entries.querySelector('button')
   if(e.key==='Enter'){e.preventDefault();first?.click()}
   if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
 }
 entries.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const all=Array.from(entries.querySelectorAll('button'))
   const next=all.indexOf(document.activeElement as HTMLButtonElement)+(e.key==='ArrowDown'?1:-1)
   if(next<0&&!$('search').hidden)query.focus()
   else all[next]?.focus()
 }
 $('close').onclick=()=>book.close()
 book.onclick=e=>{if(e.target===book&&(e.clientX<book.offsetLeft||e.clientX>book.offsetLeft+book.offsetWidth))book.close()}
 $('pass').onclick=()=>dialog(true)
 $('enter').onclick=()=>{
   if(mode==='follow'||floor<0&&manual.point){send('1:H');return}
   if(folded()&&(arrived||manual.point)){open(floor,'vista');return}
   stop();legs=[];secret=false;open(1,'vista')
 }
 $('cut').onclick=()=>doll(focus)?showFloor(floor):open(floor,'vista')
 $('vista').onclick=()=>open(floor,'vista')
 $('plan').onclick=()=>{overhead=!overhead;open(floor,focus)}
 $('keys').onclick=()=>{showNames=!showNames;$('keys').textContent=t(showNames?'隐去房名':'标注房名');refresh()}
 function set(next,keep){
   if((next!==mode||floor>=0&&focus!==origin)&&manual.point)stop()
   if(mode&&next!==mode&&next!=='page')previous=mode==='page'?null:{mode,pose:save()}
   mode=next
   if(!keep){stop();legs=[];secret=false}
   if(target&&(!legs.length&&!arrived||arrived&&!(sheet&&floor===nodes[origin].f&&(!focus||doll(focus)))&&target!==(mode==='page'?focus:mode)))stop()
   if(mode!=='page'){floor=-1;focus='';overview=whole=null}
   $('follow').textContent=t(target||manual.point||floor>=0?'选择目的地':'跟随足迹')
   $('regions').hidden=focus!=='vista'
   for(const el of $('regions').children)el.setAttribute('aria-pressed',String(el.dataset.region===region))
   anchors=[];names.classList.remove("ribbons");names.replaceChildren();floors.replaceChildren()
   floors.hidden=$('section').hidden=floor<0
   if(floor>=0){
     const level=nodes[focus]?.alt??lift(floor)
     $('story').textContent=floor===9?t('地底夹页'):titles[floor].split(' · ')[0]+'  /  '+(level>0?'+':'')+level+' m'
     $('plan').textContent=t(overhead?'斜剖':'俯视')
     if(folded()&&!focus)$('story').textContent=titles[floor].split(' · ')[0]
     $('keys').hidden=!!focus&&focus!=='vista'
     $('cut').hidden=floor===9||legs.length>0
     $('cut').textContent=t(doll(focus)?'逐层':'整堡')
     $('plan').hidden=doll(focus)
     $('story').hidden=doll(focus)
     $('vista').hidden=!doll(focus)
     $('vista').setAttribute('aria-pressed',String(!region))
   }
   route.hidden=!legs.length
   const item=(id,text,pos,click,detail=false)=>{
     const el=button(names,text,click)
     el.id=id;anchors.push([el,new T.Vector3(...pos),detail,0,0,NaN,NaN])
   }
   if(floor>=0){
     for(let f=0;f<9;f++){
       const j=f
       button(floors,titles[f].split(' · ')[0],()=>showFloor(j)).setAttribute('aria-pressed',String(!doll(focus)&&f===floor))
     }
     names.classList.toggle('ribbons',focus==='vista')
     if(focus==='vista')for(const [id,label,[x,y,z,w,h,d],anchor] of exhibits){
       if(label)item(id,label,anchor.map(v=>v/20),()=>select(id))
       if(!['1:S','1:T','1:H','5:A','8:@A','8:@W'].includes(id)){
         const title=english?t(nodes[id].title):nodes[id].title.replace('公共休息室','休息室')
         item('bay-'+id,title,[x/20,(y-(w===32?7:5))/20,(z+d*.59)/20],()=>select(id),true)
       }
     }
     if(folded()&&!focus)for(const {id,x,z,d,y} of layers[floor]){
       if(id==='8:G')continue
       const text=english?t(nodes[id].title):nodes[id].title.replace('公共休息室','休息室')
       const depth=id==='0:F'?d*2.36:id==='0:G'?d*1.18:d*.45
       item(id,text,[x/20,(y+1.5)/20,(z+depth)/20],()=>select(id))
     }
     const choices=focus||folded()?[]:list.filter(n=>n.f===floor&&n.kind!=='loft'&&(n.id!=='8:G'||secret))
     const rank=n=>n.id==='1:T'||n.id==='1:H'||n.id==='5:A'?3:n.kind==='room'?2:1
     choices.sort((a,b)=>rank(b)-rank(a))
     for(const n of choices)item(n.id,n.title,[n.x,.11,n.z+.125],()=>{
       if(legs.length){legs=[];route.hidden=true}
       if(n.id==='1:z'||n.id==='1:Z')move('castle')
       else open(floor,n.id)
     })
   }else if(mode==='home'||mode==='explore'){
     if(!legs[index]?.stage)for(const [id,xyz] of Object.entries(labels))item(id,places[id][0],xyz,()=>move(id))
   }else{
     const regions={village:['sweets','inn','pub','shack'],forest:['hollow','grove','trail','north'],lake:['dock','shore'],hut:['garden'],castle:['court','gallery','bridge']}
     for(const id of regions[mode]||[]){
       const [,x,z]=places[id]
       item(id,places[id][0],[x,id==='hollow'?.05:.15,z+(id==='hollow'?1.36:.58)],()=>move(id))
     }
   }
   const id=focus||mode
   const actions=$('actions');actions.replaceChildren()
   if(!legs.length&&mode==='follow')button(actions,'走进门厅',()=>send('1:H'))
   if(!legs.length&&mode==='home')button(actions,'校地近览',()=>move('explore'))
   if(!legs.length&&nodes[id]){
     if(!arrived&&!manual.point)button(actions,'让掠夺者去这里',()=>send(id))
     if(focus){
       button(actions,'本层',()=>showFloor(floor))
       if(id==='1:H')for(const dest of ['1:T','1:S'])button(actions,nodes[dest].title,()=>{
         origin=id;send(dest)
       })
       const adjacent={'8:M':'office','8:D':'eagleBed','8:K':'lionBed',office:'8:M',eagleBed:'8:D',lionBed:'8:K','0:G':'0:H','0:F':'0:D','0:H':'0:G','0:C':'0:G','0:D':'0:F','0:E':'0:F'}[id]
       if(adjacent)button(actions,nodes[adjacent].title.includes('宿舍')?'去宿舍':adjacent==='office'?'进校长室':id==='office'?'回入口':'休息室',()=>select(adjacent))
       if(nodes[id].kind==='stair')for(const [other,type] of links[id])if(type==='stairs')button(actions,nodes[other].f>floor?'上楼':'下楼',()=>arrived||manual.point?send(other):open(nodes[other].f,other))
     }
     if(id==='castle')button(actions,'走进门厅',()=>enterRoom('1:H'))
     else if(id==='1:H')button(actions,'走出城堡',()=>enterRoom('castle'))
     else if(floor!==9)button(actions,'返回',back)
     const tunnel=passages.find(([a,b])=>a===id&&b)
     if(tunnel)button(actions,id==='willow'?'树根下':'进入密道',()=>descend(id,tunnel[1]))
   }
   actions.hidden=!actions.children.length
 }
 const projV=new T.Vector3()
 function project(v){
   projV.copy(v).project(camera)
   return [(1+projV.x)*innerWidth/2,(1-projV.y)*innerHeight/2]
 }
 const chromeEls=[...document.querySelectorAll('nav,header,#hint,#scale')]
 let sizeStamp='',lastScaleW='',lastScaleT='',partySize:[number,number]|null=null
 let chromeKey='',chromeRects:DOMRect[]=[]
 function layout(point,opening,time,state){
   if(mode==='follow')followPoint=point
   const narrow=innerWidth<=700
   const enlarged=narrow&&camera.right-camera.left<37
   if(document.body.classList.contains('enlarged')!==enlarged)document.body.classList.toggle('enlarged',enlarged)
   const center=target||manual.point?walker.draw(project,arrived&&!sheet?nodes[target]:null,legs[index]?.stage,fromAbove):point&&project(point)
   cutaway(legs[index],legs[index]?.source?[legs[index].source,target]:caption,project,center)
   const float=(!!target||!!manual.point||floor<0)&&center&&center[0]>0&&center[0]<innerWidth&&center[1]>0&&center[1]<innerHeight
   const partyEl=$('party')
   if(partyEl.classList.contains('floating')!==!!float)partyEl.classList.toggle('floating',!!float)
   if(float&&partyEl.parentElement!==document.body)document.body.append(partyEl)
   if(!float&&partyEl.parentElement!==$('instructions'))$('instructions').prepend(partyEl)
   const scale=$('scale'),unit=(camera.right-camera.left)*20/innerWidth
   const length=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(i=>i/unit<=(narrow?63:104)).at(-1)||.1
   const scaleW=length/unit+'px',scaleT=english?'≈ '+length+' m':'约 '+length+' 米'
   if(scaleW!==lastScaleW){lastScaleW=scaleW;scale.style.width=scaleW}
   if(scaleT!==lastScaleT){lastScaleT=scaleT;scale.firstElementChild.textContent=scaleT}
   const cKey=innerWidth+'|'+innerHeight+'|'+english+'|'+document.body.dataset.mode+'|'+opening+'|'+enlarged+'|'+scaleW+'|'+$('hint').textContent+'|'+$('actions').children.length+'|'+route.hidden+'|'+floors.hidden+'|'+$('section').hidden+'|'+$('regions').hidden+'|'+document.body.hasAttribute('data-below')+'|'+document.body.hasAttribute('data-stairs')
   if(cKey!==chromeKey){
     chromeKey=cKey
     chromeRects=chromeEls.map(el=>el.getBoundingClientRect()).filter(r=>r.width)
   }
   const busy:Array<{left:number,right:number,top:number,bottom:number}>=chromeRects.slice()
   const together=false
   if(!$('companions').hasAttribute('hidden'))$('companions').setAttribute('hidden','')
   const stamp=innerWidth+'/'+innerHeight+'/'+english+'/'+names.className+'/'+document.body.dataset.mode
   if(stamp!==sizeStamp){
     sizeStamp=stamp;partySize=null
     for(const a of anchors){a[3]=0;a[4]=0}
   }
   for(const [i,el] of party.entries()){
     if(!float&&el.style.left){el.style.left='';el.style.top=''}
     const hide=opening||i>0&&!together
     if(el.hidden!==hide)el.hidden=hide
     if(hide)continue
     if(float){
       let [x,y]=center
       if(i){
         const {line,index,phase}=state,n=(index+line.length-3*i)%line.length
         const v=line[n].clone().lerp(line[(n+1)%line.length],phase)
         const [a,b]=project(line[(n+1)%line.length])
         ;[x,y]=project(v)
         const angle=Math.atan2(b-y,a-x)*180/Math.PI
         companions[i-1].setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')
       }
       if(!partySize||!partySize[0]){
         const br=el.getBoundingClientRect()
         if(br.width)partySize=[br.width/2,br.height]
       }
       const [w,h]=partySize||[0,0]
       const left=Math.max(w+10,Math.min(innerWidth-w-10,x))
       let placed=false,placedTop=Math.max(14,y-h-10)
       for(const sign of [-1,1]){
         for(let j=0;j<9;j++){
           const top=y+sign*(10+(h+5)*j)-(sign<0?h:0)
           const r={left:left-w,right:left+w,top,bottom:top+h}
           if(r.top<14||r.bottom>innerHeight-14||busy.some(b=>overlap(r,b)))continue
           placedTop=top;placed=true;break
         }
         if(placed)break
       }
       el.style.left=left+'px';el.style.top=placedTop+'px'
       busy.push({left:left-w,right:left+w,top:placedTop,bottom:placedTop+h})
     }else{
       busy.push(el.getBoundingClientRect())
     }
   }
   const detailed=focus==='vista'&&innerWidth/(camera.right-camera.left)>137
   const sparse=!focus&&floor>=0&&!overhead&&camera.right-camera.left>9&&!legs.length
   const homeWide=mode==='home'&&camera.right-camera.left>36
   const want:boolean[]=new Array(anchors.length)
   let needMeasure=false
   for(let i=0;i<anchors.length;i++){
     const [el,,detail,hw]=anchors[i],node=nodes[el.id]
     const primary=node&&(/礼堂|前厅|塔|教工室|庭院|大门|中央楼梯|接待|厨房|药课|魔法|禁廊|图书馆|禁书|浴室|格兰|校长|盥洗|医院|拉文|赫奇|斯莱|黑魔|占卜|变形|魔咒|工程|入口|星图|肖像|书房|储藏|自习|研究|镜后|密室/.test(node.title))
     const hiddenRibbon=focus==='vista'&&(detail!==detailed||!detailed&&innerWidth<950)
     const ok=!(opening||hiddenRibbon||floor>=0&&(!showNames||sparse&&!primary)||(homeWide&&['grove','hollow','dock','gate','court','field'].includes(el.id)))
     want[i]=ok
     if(ok&&!hw){
       if(el.hidden)el.hidden=false
       needMeasure=true
     }
   }
   if(needMeasure){
     for(let i=0;i<anchors.length;i++){
       if(!want[i]||anchors[i][3])continue
       const br=anchors[i][0].getBoundingClientRect()
       if(br.width){anchors[i][3]=br.width/2;anchors[i][4]=br.height/2}
     }
   }
   for(let i=0;i<anchors.length;i++){
     const a=anchors[i],[el,v,,hw,hh]=a
     if(!want[i]){if(!el.hidden)el.hidden=true;continue}
     const [x,y]=project(v)
     const r={left:x-hw,right:x+hw,top:y-hh,bottom:y+hh}
     const hide=r.left<13||r.right>innerWidth-13||r.bottom>innerHeight-45||r.top<21||busy.some(b=>overlap(r,b))
     if(el.hidden!==hide)el.hidden=hide
     if(!hide){
       if(a[5]!==x){a[5]=x;el.style.left=x+'px'}
       if(a[6]!==y){a[6]=y;el.style.top=y+'px'}
       busy.push(r)
     }
   }
   pupils(time,project,busy,!legs[index]?.stage&&!opening&&floor<0&&mode!=='secret'&&mode!=='follow',together)
 }
 function pick(x,y,piece){
   if(legs.length||floor<0||focus&&!doll(focus))return
   const ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
   if(folded()&&!focus){
     const id=piece.object.userData.rooms?.[piece.instanceId]
     if(id?.startsWith('under:')){select(id.slice(6));return}
     if(id?.startsWith('level-')){showFloor(Number(id.slice(6)));return}
     if(id&&id!=='8:G'){select(id);return}
     // A terrace tile or a shared arcade can sit just in front of the room.
     // Accept only a ray landing within that room's floor on this sheet.
     for(const bay of layers[floor]){
       if(bay.id==='8:G')continue
       const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-bay.y/20),new T.Vector3())
       if(hit&&Math.abs(hit.x*20-bay.x)<=bay.w/2&&Math.abs(hit.z*20-bay.z)<=bay.d/2){
         select(bay.id);return
       }
     }
     return
   }
   if(doll(focus)){
     const id=piece.object.userData.rooms?.[piece.instanceId]
     if(id){select(id);return}
     const hits=[]
     for(const [id,,[x,y,z,w,h,d]] of exhibits){
       const bounds=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z).multiplyScalar(.05),new T.Vector3(w,h,d).multiplyScalar(.05))
       const p=ray.ray.intersectBox(bounds,new T.Vector3())
       if(p)hits.push([p.distanceTo(ray.ray.origin),id])
     }
     if(hits.length)select(hits.sort((a,b)=>a[0]-b[0])[0][1])
     return
   }
   const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
   if(!hit)return
   const n=list.filter(n=>n.f===floor&&n.kind&&n.kind!=='loft'&&(n.id!=='8:G'||secret)).find(n=>
     Math.abs(hit.x-n.x)*40<=(n.w||17)&&Math.abs(hit.z-n.z)*40<=(n.d||14))
   if(n){legs=[];open(floor,n.id)}
 }
 return {layout,set,pick,back,steer,level,get manual(){return manual.point},browse:()=>dialog(false),choose:()=>dialog(false,true),advance,
 translate(){
   signatures()
   for(const el of $('regions').children)el.textContent=t(el.dataset.region)
   $('keys').textContent=t(showNames?'隐去房名':'标注房名')
   set(mode,true)
   if(legs.length)routeLabel()
   if(book.open)dialog($('search').hidden,choosing)
 },
 get underground(){return !!legs[index]?.stage},get travelling(){return !!target||!!manual.point},
 get model(){return model()},get floating(){return true},get floor(){return floor},get focus(){return focus},get hint(){
   if(legs[index]?.stage)return t(legs[index].stage==='below'?'地下穿行':'潜入地下')+' · '+t(nodes[target].title)
   if(sheet&&arrived)return t('点击房间继续行走')
   if(manual.point)return t('方向键行走 · / 选择目的地 · Esc 返回')
   if(arrived)return t('到达')+' · '+t(nodes[target].title)
   if(focus==='vista')return t(region?'点房间细看 · 点空白回剖景':'点房间细看 · 缩放看整堡细节')
   if(focus)return t(nodes[focus].title)+' · '+t('点空白返回')+(/:@W$/.test(focus)?' · '+t('2F 接西廊'):/:@A$/.test(focus)?' · '+t('5F 接高架桥'):'')
   return t(titles[floor]||places[mode]?.[0])
 }}
}
