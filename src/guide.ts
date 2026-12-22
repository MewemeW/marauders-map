import * as T from 'three'
import {titles,nodes,passages,path,links} from './network.js'
import {drums,lift,sectionBays,stairTower} from './keep.js'
import {views} from './camera'
import {signature} from './lettering'
import {places} from './site.js'
const $=(id:string)=>document.getElementById(id)!
const aliases={castle:'城门',glass:'温室',hut:'海格',sweets:'蜂蜜公爵地窖','0:F':'公共休息室','0:G':'公共休息室','8:K':'公共休息室','8:@R':'公共休息室'}
const list=Object.values<any>(nodes).filter(n=>n.title)
const labels={
 castle:[-7.42,.1,2.76],forest:[10,2,-6],hut:[8.48,.1,1.84],pitch:[-15,.1,-1.66],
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
 el.textContent=title;el.onclick=action;parent.append(el);return el
}
const overlap=(a,b)=>a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+4&&a.bottom>b.top-4
const titleOf=f=>titles[f]||'校地'
export function guide(camera,move,refresh){
 const book=$('book') as HTMLDialogElement,query=$('query') as HTMLInputElement
 const group=$('group') as HTMLInputElement,track=$('track') as HTMLInputElement
 const names=$('names'),entries=$('entries'),floors=$('floors'),route=$('route')
 const party=[...$('party').children] as HTMLElement[]
 party.forEach((el,i)=>signature(el,['夜游者','守林人','巡夜人'][i]))
 let overhead=false,showNames=true
 let mode='',floor=-1,focus='',legs=[],index=0,anchors=[],secret=false,caption=''
 function open(f=-1,id=''){
   const n=nodes[id]
   if(f<0){move(id||'home',true);return}
   focus=id;floor=f
   const close=n&&n.kind
   const drum=drums[n?.zone]||drums[stairTower[id.split(':')[1]]]
   const W=Math.max(n?.w||14,n?.d||14,drum?drum.r*1.81:0)/20
   views.page=close?(id==='1:T'?[n.x,.36,n.z+.127,2.54,2.13,.72,-.43]:id==='1:H'?[0,.22,1.69,1.94,2.81,.74,-.57]:[drum?drum.at[0]/20:n.x,.136,(drum?drum.at[1]/20:n.z)+W*.054,W*1.64,W*1.66,1.14,-.34]):[.54,-.15,.54,12.48,7.25,1.12,-.088]
   if(id==='cut')views.page=[.34,1.16,0,6.71,5.16,.186,-.142]
   else if(overhead){
     const v=views.page
     v[1]=0;v[2]=drum?drum.at[1]/20:n?.z??.4
     v[3]=close?Math.max(v[3],W*1.42):12.62
     v[4]=close?Math.max(v[4],W*1.52):7.56
     v[5]=130;v[6]=0
   }
   move('page',true)
 }
 function visit(id){
   legs=[];secret=false;book.close()
   const n=nodes[id];open(n.f,id)
 }
 function showLeg(){
   const {f,items}=legs[index]
   const last=items.at(-1)
   route.querySelector('span').textContent=caption+' · '+titleOf(f).split(' · ')[0]+' '+(index+1)+'/'+legs.length
   ;($('prev') as HTMLButtonElement).disabled=index===0
   ;($('next') as HTMLButtonElement).disabled=index===legs.length-1
   if(f<0){
     if(items.length===1)open(-1,last.id)
     else move('home',true)
   }else open(f)
 }
 function trace(a,b,special=false){
   const points=path(a,b,special)
   if(!points.length)return
   legs=[];index=0;secret=special
   for(const n of points){
     if(legs.at(-1)?.f!==n.f)legs.push({f:n.f,items:[]})
     legs.at(-1).items.push(n)
   }
   caption=nodes[a].title+' → '+nodes[b].title
   book.close();showLeg()
 }
 $('prev').onclick=()=>{index--;showLeg()}
 $('next').onclick=()=>{index++;showLeg()}
 $('end').onclick=()=>{legs=[];secret=false;open(floor)}
 function directory(){
   entries.replaceChildren()
   const q=query.value.trim()
   for(let f=-1;f<9;f++){
     const items=list.filter(n=>n.f===f&&n.id!=='8:G'&&(!n.id.includes('@')||f===8||q)
       &&(n.title+(aliases[n.id]||'')).includes(q))
     if(!items.length)continue
     const h=document.createElement('h3');h.textContent=titleOf(f);entries.append(h)
     for(const n of items){
       const el=button(entries,n.title,()=>visit(n.id))
       el.dataset.id=n.id
       if(items.some(v=>v!==n&&v.title===n.title))el.textContent+=' '+n.id.split(':')[1]
     }
   }
   if(!entries.children.length)entries.textContent='未找到公开地点。隐藏房间请翻阅密道册。'
 }
 function dialog(special){
   $('search').hidden=special
   book.querySelector('h2').textContent=special?'密 道 夹 页':'校 地 索 引'
   if(special){
     entries.replaceChildren()
     for(const [a,b,label,info] of passages){
       const row=button(entries,label,()=>b?trace(a,b,true):visit(a))
       row.className='passage'
       const sub=document.createElement('small');sub.textContent=info;row.append(sub)
     }
     button(entries,'掀开打人柳翻板',()=>{book.close();move('secret')})
   }else{query.value='';directory()}
   book.showModal();book.scrollTop=0
 }
 query.oninput=directory
 $('close').onclick=()=>book.close()
 book.onclick=e=>{if(e.target===book&&(e.clientX<book.offsetLeft||e.clientX>book.offsetLeft+book.offsetWidth))book.close()}
 $('index').onclick=()=>dialog(false)
 $('pass').onclick=()=>dialog(true)
 $('enter').onclick=()=>{legs=[];secret=false;open(1)}
 $('cut').onclick=()=>open(floor,focus==='cut'?'':'cut')
 $('plan').onclick=()=>{overhead=!overhead;open(floor,focus)}
 $('keys').onclick=()=>{showNames=!showNames;$('keys').textContent=showNames?'隐去房名':'标注房名';refresh()}
 group.onchange=track.onchange=refresh
 function set(next,keep){
   mode=next
   if(!keep){legs=[];secret=false}
   if(mode!=='page'){floor=-1;focus=''}
   anchors=[];names.replaceChildren();floors.replaceChildren()
   floors.hidden=$('section').hidden=floor<0
   if(floor>=0){
     const level=lift(floor)
     $('story').textContent=floor===9?'地底夹页':titles[floor].split(' · ')[0]+'  /  '+(level>0?'+':'')+level+' m'
     $('plan').textContent=overhead?'斜剖':'俯视'
     $('keys').hidden=!!focus
     $('cut').hidden=floor===9||legs.length>0
     $('cut').textContent=focus==='cut'?'返回本层':'纵剖'
     $('plan').hidden=focus==='cut'
   }
   route.hidden=!legs.length
   const item=(id,text,pos,click)=>{
     const el=button(names,text,click)
     el.id=id;anchors.push([el,new T.Vector3(...pos)])
   }
   if(floor>=0){
     for(let f=0;f<9;f++){
       const j=f
       button(floors,titles[f].split(' · ')[0],()=>{legs=[];secret=false;open(j,focus==='cut'?'cut':'')}).setAttribute('aria-pressed',String(f===floor))
     }
     const choices=focus?[]:list.filter(n=>n.f===floor&&(n.id!=='8:G'||secret))
     const rank=n=>n.id==='1:T'||n.id==='1:H'||n.id==='5:A'?3:n.kind==='room'?2:1
     choices.sort((a,b)=>rank(b)-rank(a))
     for(const n of choices)item(n.id,n.title,[n.x,.11,n.z+.125],()=>{
       if(legs.length){legs=[];route.hidden=true}
       if(n.id==='1:z'||n.id==='1:Z')move('castle')
       else open(floor,n.id)
     })
   }else if(mode==='home'){
     for(const [id,xyz] of Object.entries(labels))item(id,places[id][0],xyz,()=>move(id))
   }else{
     const regions={village:['sweets','inn','pub','shack'],forest:['hollow','grove','trail','north'],lake:['dock','shore'],hut:['garden'],castle:['court','gallery','bridge']}
     for(const id of regions[mode]||[]){
       const [,x,z]=places[id]
       item(id,places[id][0],[x,.15,z+.58],()=>move(id))
     }
   }
   const id=focus||mode
   const actions=$('actions');actions.replaceChildren()
   if(!legs.length&&nodes[id]){
     if(focus){
       button(actions,'本层',()=>open(floor))
       if(nodes[id].kind==='stair')for(const [other,type] of links[id])if(type==='stairs')button(actions,nodes[other].f>floor?'上楼':'下楼',()=>open(nodes[other].f,other))
     }
     if(id==='castle')button(actions,'进入门厅',()=>open(1))
     else if(floor!==9)button(actions,'从城门寻路',()=>trace('castle',id))
     if(id==='willow')button(actions,'树根下',()=>move('secret'))
   }
   actions.hidden=!actions.children.length
 }
 function project(v){
   const p=v.clone().project(camera)
   return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 function layout(point,opening){
   const narrow=innerWidth<=700
   document.body.classList.toggle('enlarged',narrow&&camera.right-camera.left<37)
   const center=point&&project(point)
   const float=track.checked&&floor<0&&mode!=='secret'&&center&&center[0]>0&&center[0]<innerWidth&&center[1]>0&&center[1]<innerHeight
   $('party').classList.toggle('floating',!!float)
   if(float&&$('party').parentElement!==document.body)document.body.append($('party'))
   if(!float&&$('party').parentElement!==$('instructions'))$('instructions').prepend($('party'))
   const scale=$('scale'),unit=(camera.right-camera.left)*20/innerWidth
   const length=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(i=>i/unit<=(narrow?63:104)).at(-1)||.1
   scale.style.width=length/unit+'px';scale.firstElementChild.textContent='约 '+length+' 米'
   const busy=[...document.querySelectorAll('nav,header,#hint,#scale')].map(el=>el.getBoundingClientRect()).filter(r=>r.width)
   for(const [i,el] of party.entries()){
     el.hidden=opening||i>0&&!group.checked
     if(el.hidden)continue
     if(float){
       const [x,y]=center
       el.style.left=Math.min(innerWidth-51,Math.max(51,x))+'px'
       el.style.top=Math.max(narrow?(mode==='home'?Math.min(282,innerHeight*.37):167):119,Math.min(innerHeight-247,y-(group.checked?104:48)))+i*30+'px'
     }
     busy.push(el.getBoundingClientRect())
   }
   for(const [el,v] of anchors){
     const node=nodes[el.id]
     const sparse=floor>=0&&!overhead&&camera.right-camera.left>9&&!legs.length
     const primary=node&&(/礼堂|前厅|塔|教工室|庭院|大门|中央楼梯|接待|厨房|药课|魔法|禁廊|图书馆|禁书|浴室|格兰|校长|盥洗|医院|赫奇|斯莱|黑魔|占卜|变形|魔咒|工程|入口|星图|肖像|书房|储藏|自习|研究|镜后|密室/.test(node.title))
     el.hidden=opening||floor>=0&&(!showNames||sparse&&!primary)
     if(el.hidden)continue
     if(mode==='home'&&camera.right-camera.left>36&&['grove','hollow','dock','gate','court','field'].includes(el.id)){el.hidden=true;continue}
     const [x,y]=project(v)
     el.style.left=x+'px';el.style.top=y+'px'
     const r=el.getBoundingClientRect()
     el.hidden=r.left<13||r.right>innerWidth-13||r.bottom>innerHeight-45||r.top<21||busy.some(b=>overlap(r,b))
     if(!el.hidden)busy.push(r)
   }
   let d=''
   if(legs.length){
     const pts=legs[index].items
     d=pts.map((p,j)=>(j?'L':'M')+project(new T.Vector3(p.x,floor<0?.22:.3,p.z)).join(' ')).join(' ')
     for(const n of [pts[0],pts.at(-1)]){
       const [x,y]=project(new T.Vector3(n.x,floor<0?.22:.3,n.z))
       d+='M'+(x-9)+' '+y+'a9 9 0 1 0 18 0a9 9 0 1 0 -18 0'
     }
   }
   for(const p of document.querySelectorAll('#thread path'))p.setAttribute('d',d)
 }
 function pick(x,y){
   if(floor<0||focus&&focus!=='cut')return
   const ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
   if(focus==='cut'){
     const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.36),new T.Vector3())
     if(!p)return
     const f=Math.floor(p.y*4)+1
     if(f<0||f>8)return
     const n=list.find(n=>sectionBays(n)&&Math.abs(n.x-p.x)*40<=n.w&&(n.f===f||n.id==='1:T'&&f>=2&&f<=3))
     if(n)open(n.f,n.id)
     else if(Math.abs(p.x)<.32)open(f,f+':S')
     return
   }
   const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
   if(!hit)return
   const n=list.filter(n=>n.f===floor&&n.kind&&(n.id!=='8:G'||secret)).find(n=>
     Math.abs(hit.x-n.x)*40<=(n.w||17)&&Math.abs(hit.z-n.z)*40<=(n.d||14))
   if(n){legs=[];open(floor,n.id)}
 }
 return {layout,set,pick,get floating(){return track.checked},get floor(){return floor},get focus(){return focus},get hint(){
   if(focus==='cut')return '东西纵剖 · 点房间进入'
   if(focus)return nodes[focus].title+(/:@W$/.test(focus)?' · 2F 接西廊':/:@A$/.test(focus)?' · 5F 接高架桥':'')
   return titles[floor]||places[mode]?.[0]
 }}
}
