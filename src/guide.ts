import * as T from 'three'
import {titles,nodes,passages,path,links} from './network.js'
import {drums,lift,rise,sectionBays,stairTower} from './keep.js'
import {exhibits} from './vista'
import {views} from './camera'
import {signature} from './lettering'
import {places} from './site.js'
const $=(id:string)=>document.getElementById(id)!
const aliases={'1:S':'大楼梯','8:D':'公共休息室',castle:'城门',glass:'温室',hut:'海格',sweets:'蜂蜜公爵地窖','0:F':'公共休息室','0:G':'公共休息室','8:K':'公共休息室','8:@R':'公共休息室'}
const doll=id=>['vista','front','cut','rear'].includes(id)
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
 let lastCut='vista',overhead=false,showNames=true
 let mode='',floor=-1,focus='',legs=[],index=0,anchors=[],secret=false,caption=''
 function open(f=-1,id=''){
   const n=nodes[id]
   if(f<0){move(id||'home',true);return}
   focus=id;floor=f
   const close=n&&n.kind
   const drum=drums[n?.zone]||drums[stairTower[id.split(':')[1]]]
   const W=Math.max(n?.w||14,n?.d||14,drum?drum.r*1.81:0)/20
   views.page=close?(id==='1:T'?[n.x,.486,n.z+.127,2.74,2.54,.72,-.43]:id==='1:H'?[0,.326,1.69,2.28,3.13,.74,-.57]:[drum?drum.at[0]/20:n.x,.136,(drum?drum.at[1]/20:n.z)+W*.054,W*1.64,W*1.66,1.14,-.34]):[.23,-.15,.09,16.92,9.7,1.12,-.088]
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
     lastCut=id
     views.page=id==='vista'?[-.35,1.11,-.06,17.62,11.01,.714,-.353]:[.16,3.04,-.46,16.93,11.84,.151,-.192]
   }
   else if(overhead){
     const v=views.page
     if(!id.endsWith(':S'))v[1]=0
     v[2]=drum?drum.at[1]/20:n?.z??.1
     v[3]=close?Math.max(v[3],W*1.42):17.12
     v[4]=close?Math.max(v[4],W*1.52):10.28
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
 $('enter').onclick=()=>{legs=[];secret=false;open(1,'vista')}
 $('cut').onclick=()=>open(floor,doll(focus)?'':lastCut)
 for(const [button,view] of [['vista','vista'],['front','front'],['middle','cut'],['rear','rear']])$(button).onclick=()=>open(floor,view)
 $('plan').onclick=()=>{overhead=!overhead;open(floor,focus)}
 $('keys').onclick=()=>{showNames=!showNames;$('keys').textContent=showNames?'隐去房名':'标注房名';refresh()}
 group.onchange=track.onchange=refresh
 function set(next,keep){
   mode=next
   if(!keep){legs=[];secret=false}
   if(mode!=='page'){floor=-1;focus=''}
   anchors=[];names.classList.remove("ribbons");names.replaceChildren();floors.replaceChildren()
   floors.hidden=$('section').hidden=floor<0
   if(floor>=0){
     const level=nodes[focus]?.alt??lift(floor)
     $('story').textContent=floor===9?'地底夹页':titles[floor].split(' · ')[0]+'  /  '+(level>0?'+':'')+level+' m'
     $('plan').textContent=overhead?'斜剖':'俯视'
     $('keys').hidden=!!focus&&focus!=='vista'
     $('cut').hidden=floor===9||legs.length>0
     $('cut').textContent=doll(focus)?'逐层':'整堡'
     $('plan').hidden=doll(focus)
     $('story').hidden=doll(focus)
     for(const [id,v] of [['vista','vista'],['front','front'],['middle','cut'],['rear','rear']]){
       $(id).hidden=!doll(focus)
       $(id).setAttribute('aria-pressed',String(focus===v))
     }
   }
   route.hidden=!legs.length
   const item=(id,text,pos,click)=>{
     const el=button(names,text,click)
     el.id=id;anchors.push([el,new T.Vector3(...pos)])
   }
   if(floor>=0){
     for(let f=0;f<9;f++){
       const j=f
       button(floors,titles[f].split(' · ')[0],()=>{legs=[];secret=false;open(j)}).setAttribute('aria-pressed',String(!doll(focus)&&f===floor))
     }
     names.classList.toggle('ribbons',focus==='vista')
     if(focus==='vista')for(const [id,label,,anchor] of exhibits)if(label)item(id,label,anchor.map(v=>v/20),()=>visit(id))
     const choices=focus?[]:list.filter(n=>n.f===floor&&n.kind!=='loft'&&(n.id!=='8:G'||secret))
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
       const adjacent={'8:M':'office','8:D':'eagleBed','8:K':'lionBed',office:'8:M',eagleBed:'8:D',lionBed:'8:K','0:G':'0:H','0:F':'0:D','0:H':'0:G','0:C':'0:G','0:D':'0:F','0:E':'0:F'}[id]
       if(adjacent)button(actions,nodes[adjacent].title.includes('宿舍')?'去宿舍':adjacent==='office'?'进校长室':id==='office'?'回入口':'休息室',()=>visit(adjacent))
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
     const sparse=!focus&&floor>=0&&!overhead&&camera.right-camera.left>9&&!legs.length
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
   if(floor<0||focus&&!doll(focus))return
   const ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
   if(focus==='vista'){
     const hits=[]
     for(const [id,,[x,y,z,w,h,d]] of exhibits){
       const bounds=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z).multiplyScalar(.05),new T.Vector3(w,h,d).multiplyScalar(.05))
       const p=ray.ray.intersectBox(bounds,new T.Vector3())
       if(p)hits.push([p.distanceTo(ray.ray.origin),id])
     }
     if(hits.length)visit(hits.sort((a,b)=>a[0]-b[0])[0][1])
     return
   }
   if(doll(focus)){
     const face=z=>ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-z/20),new T.Vector3())
     const hits=[]
     const pickBay=(n,x,z,w,y,h)=>{
       const p=face(z)
       if(p&&Math.abs(p.x*20-x)<=w/2&&p.y*20>=y&&p.y*20<y+h)hits.push([p.distanceTo(ray.ray.origin),n])
     }
     for(const n of list){
       if(n.f<0||n.f>8||!n.kind||n.id==='8:G')continue
       const k=n.zone||stairTower[n.id.split(':')[1]]
       if(n.kind==='loft')pickBay(n,n.x*20,n.z*20+5,n.w,n.alt,9)
       else if(drums[k]&&(['west','astronomy','raven'].includes(k)||focus==='rear'&&['north','east','keep'].includes(k)||focus==='front'&&k.startsWith('south'))){
         const {at:[x,z],r}=drums[k]
         pickBay(n,x,z+2,2*r,lift(n.f),rise(n.f))
       }else if(focus==='cut'&&(sectionBays(n)||n.id.endsWith(':S'))||focus==='front'&&['court','gate','loft'].includes(k)){
         pickBay(n,n.x*20,n.z*20+n.d/2,n.id.endsWith(':S')?23:n.w,lift(n.f),['1:H','1:T'].includes(n.id)?22:rise(n.f))
       }
     }
     if(hits.length)visit(hits.sort((a,b)=>a[0]-b[0])[0][1].id)
     return
   }
   const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
   if(!hit)return
   const n=list.filter(n=>n.f===floor&&n.kind&&n.kind!=='loft'&&(n.id!=='8:G'||secret)).find(n=>
     Math.abs(hit.x-n.x)*40<=(n.w||17)&&Math.abs(hit.z-n.z)*40<=(n.d||14))
   if(n){legs=[];open(floor,n.id)}
 }
 return {layout,set,pick,get floating(){return track.checked},get floor(){return floor},get focus(){return focus},get hint(){
   if(focus==='vista')return '折页剖景 · 点选房间或标注'
   if(doll(focus))return '点房间进入 · 左侧可选楼层'
   if(focus)return nodes[focus].title+(/:@W$/.test(focus)?' · 2F 接西廊':/:@A$/.test(focus)?' · 5F 接高架桥':'')
   return titles[floor]||places[mode]?.[0]
 }}
}
