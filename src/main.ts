import {chronicle} from './history'
import {layers} from './display.js'
import {nodes} from './network.js'
import {exhibits} from './vista'
import {guide} from './guide'
import * as T from 'three'
import {presets,advance,clockFace} from './time.js'
import {world} from './world'
import {lens} from './camera'
import {render} from './render'
import {sound} from './audio'
import {grade} from './post'
import {inspect} from './inspect'
const $=id=>document.getElementById(id)!, test=location.search.includes('test=1')
const {renderer,size,paint}=render(),{scene,update,illuminate}=world(),cam=lens(),audio=sound()
const {camera}=cam,canvas=renderer.domElement
const ink=scene.getObjectByName('ink')
const key='paper-atlas.opened.v1'
let seen=false
try{seen=!!localStorage.getItem(key)}catch{}
let time=test||seen?5.7:0,opening=!test&&!seen,mode='home',amount=0,paused=false,enabled=false,mood='dusk',redraw=true
let dt=1/60,last=0,point=new T.Vector3()
let updateLabels=true,changePage=false
const map=guide(camera,cam.save,go,()=>{updateLabels=redraw=true;if(test)draw(true,true)})
let saved,frame={floor:-1,model:'',prop:''}
const book=chronicle(camera,(floor,model,h,prop,detail)=>{
 frame={floor,model,prop:detail?prop:''};hour=h;sunlight(true)
 cam.reset('memory');redraw=true;draw(true,true)
},()=>{
 ;({time,paused,auto,hour}=saved)
 cam.reset(mode,saved.pose)
 sunlight(true);mark();draw(true,true)
})
$('history').onclick=()=>{
 if(opening){opening=false;time=4;mark()}
 saved={time,paused,hour,auto,pose:cam.save()}
 time=Math.max(time,4);paused=true;auto=false;book.start()
}
function mark(){
 updateLabels=true
 for(const id of ['home','follow','secret'])$(id).setAttribute('aria-pressed',String(mode===id))
 $('secret').textContent=mode==='secret'?'合上密道':'揭开密道'
 document.body.classList.toggle('opening',opening)
 $('skip').hidden=!opening
 $('instructions').hidden=opening
 $('pause').textContent=paused?'继续':'暂停'
 $('sound').textContent=enabled?'声音开':'声音关'
 $('hint').textContent=map.hint|| (mode==='secret'?'纸页下方 · 地下石阶':mode==='follow'?'跟随夜游者 · 点全景返回':innerWidth<700?'滑动平移 · 双指缩放 · 点脚印跟随':'拖动平移 · 滚轮缩放 · 点脚印跟随')
}
let hour=18,auto=true,sunStamp=-1
function sunlight(force=false){
 const minute=Math.floor(hour*60)
 if(!force&&sunStamp===minute)return
 sunStamp=minute
 const key=illuminate(hour,renderer)
 if(key!==mood||force){mood=key;grade(key)}
 $('time').textContent=clockFace(hour)
 $('cycle').setAttribute('aria-pressed',String(auto))
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.setAttribute('aria-pressed',String(!auto&&el.dataset.m===mood))
 redraw=true
}
function style(name){
 hour=presets[name];auto=false;sunlight(true)
}
$('cycle').onclick=()=>{auto=!auto;sunlight(true)}
for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.onclick=()=>style(el.dataset.m)
function draw(snap=false,force=false){
 if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode
 const dest=!book.active&&mode==='secret'?1:0
 amount=snap?dest:T.MathUtils.lerp(amount,dest,.17)
 if(Math.abs(amount-dest)<.001)amount=dest
 const f=book.active?update(time,0,false,camera.position,hour,frame.floor,frame.model,frame.prop):
   update(time,amount,mode==='follow',camera.position,hour,map.floor,map.model)
 ink.visible=!book.active&&map.floor<0
 if(enabled&&f.changed&&!snap)audio.play()
 point=f.point
 const moving=cam.aim(book.active?'memory':mode,point,snap||changePage,dt)
 changePage=false
 if(!force&&!updateLabels&&mode!=='follow'&&!redraw&&!moving&&!f.fresh&&!f.dirty&&!f.ambient)return
 paint(scene,camera,f.dirty)
 if(moving||snap||force||updateLabels||map.floating){
   updateLabels=moving;if(book.active)book.draw();else map.layout(point,opening)
 }
 redraw=moving||f.dirty||(!paused&&f.rolling)
}
function go(dest,keep=false,pose=null){
 if(enabled)audio.play(true)
 if(opening)time=3.01
 changePage=mode==='page'||dest==='page'
 opening=false;mode=dest;map.set(dest,keep);cam.reset(dest,pose);mark();redraw=true
 if(test)draw(true,true)
}
$('home').onclick=$('skip').onclick=()=>go('home')
$('ink').onclick=$('follow').onclick=()=>go(mode==='follow'?'home':'follow')
$('secret').onclick=()=>go(mode==='secret'?'home':'secret')
$('replay').onclick=()=>{go('home');opening=true;time=0;paused=false;mark()}
$('pause').onclick=()=>{paused=!paused;mark()}
$('sound').onclick=()=>{enabled=!enabled;if(enabled){audio.toggle();audio.play(true)}mark()}
for(const id of ['ranger','patrol'])$(id).onclick=$('ink').onclick
window.addEventListener('keydown',e=>{
 if(book.active){book.key(e);return}
 if($('book').hasAttribute('open'))return
 if(e.code==='Escape')go('home')
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('pause').click()}
})
const touches=new Map()
let moved=false,downX=0,downY=0
function dist(){const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{if(book.active)book.pause();downX=e.clientX;downY=e.clientY;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=touches.size>1}
canvas.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 const old=touches.get(e.pointerId),before=touches.size===2?dist():0
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(before){
   const [a,b]=[...touches.values()]
   if(!book.active&&(map.focus==='vista'||map.model==='leaf'))cam.magnify(dist()/before,(a.x+b.x)/2,(a.y+b.y)/2)
   else cam.magnify(dist()/before)
 }
 else if(e.buttons===2||e.shiftKey)cam.spin((e.clientX-old.x)*.006)
 else cam.slide(e.clientX-old.x,e.clientY-old.y)
 if(Math.hypot(e.clientX-downX,e.clientY-downY)>3)moved=true
 redraw=true
}
canvas.onpointercancel=e=>{touches.delete(e.pointerId);moved=true}
const ray=new T.Raycaster()
function hit(x,y,objects){
 ray.setFromCamera(new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight),camera)
 return ray.intersectObjects(objects.filter(o=>o.visible&&o.isMesh&&o.count!==0),false)[0]
}
canvas.onpointerup=e=>{
 if(!touches.delete(e.pointerId)||moved||opening||e.button!==0||e.shiftKey||Math.hypot(e.clientX-downX,e.clientY-downY)>3)return
 if(book.active)return
 const {clientX:x,clientY:y}=e
 if(map.floor>=0){
   const piece=hit(x,y,scene.getObjectByName('castle section').children)
   if(piece)map.pick(x,y,piece)
   else map.back()
   return
 }
 const shoes=scene.getObjectByName('ink') as T.InstancedMesh
 const matrix=new T.Matrix4(),pos=new T.Vector3()
 for(let i=0;i<shoes.count;i++){
   shoes.getMatrixAt(i,matrix)
   pos.setFromMatrixPosition(matrix).project(camera)
   if(Math.hypot(e.clientX-innerWidth*(1+pos.x)/2,e.clientY-innerHeight*(1-pos.y)/2)<Math.min(28,Math.max(10,innerWidth*.21/(camera.right-camera.left)))){go('follow');return}
 }
 if(mode==='home'||mode==='castle'){
   const piece=hit(x,y,scene.children)
   if(piece?.object.userData.castle?.[piece.instanceId])$('enter').click()
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('wheel',e=>{
 if($('book').hasAttribute('open'))return
 e.preventDefault()
 if(book.active)book.pause()
 if(touches.size)moved=true
 const factor=Math.exp(-e.deltaY*.001)
 if(!book.active&&(map.focus==='vista'||map.model==='leaf')&&e.target===canvas)cam.magnify(factor,e.clientX,e.clientY)
 else cam.magnify(factor)
 redraw=true
},{passive:false})
window.onresize=()=>{size();mark();if(book.active)book.resize();else draw(true,true)}

map.set(mode,false);cam.reset(mode);sunlight(true);mark();draw(true,true)
if(!test&&document.body.hasAttribute('data-volume'))$('history').click()
if(!test)try{localStorage.setItem(key,'1')}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let lastStep=-1,ambientTick=-1
function loop(t){
 if(book.active){
   book.tick(t);last=t
   if(redraw)draw()
   requestAnimationFrame(loop);return
 }
 if(!paused&&last){
   dt=Math.min(.05,(t-last)/1000)
   time+=dt
   hour=advance(hour,dt,auto&&!opening)
   sunlight()
 }
 if(opening&&time>=3){opening=false;mark();redraw=true}
 const tick=Math.floor(time*30)
 const drift=map.floor<0&&!paused&&!reduced.matches&&tick!==ambientTick
 ambientTick=tick
 last=t;if(drift||redraw||opening||(!paused&&mode==='follow')||(map.floor<0&&!paused&&Math.floor(time*3.12)!==lastStep)||amount!==(mode==='secret'?1:0)){draw();lastStep=Math.floor(time*3.12)}
 requestAnimationFrame(loop)
}
if(!test)requestAnimationFrame(loop)
if(test){
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 flush()
 const loadMs=Math.round(performance.now())
 async function benchmark(startAt,step,follow=false,solar=false){
    const samples=[],intervals=[]
    let stamp=0
    for(let i=0;i<36;i++){
      const t=await new Promise<number>(resolve=>requestAnimationFrame(resolve))
      const start=performance.now()
      if(solar){hour=advance(hour,.05,true);sunlight()}
      time=startAt+i*step;draw(!follow,true);flush()
      if(i>=6){samples.push(performance.now()-start);intervals.push(t-stamp)}
      stamp=t
    }
    samples.sort((a,b)=>a-b)
    return {median:+samples[15].toFixed(2),p95:+samples[28].toFixed(2),fps:+(30000/intervals.reduce((a,b)=>a+b,0)).toFixed(2)}
 }
 function seek(t){time=t;draw(true,true)}
 window.atlas={get tray(){const root=scene.getObjectByName('castle section');return {...inspect(root),batchesUsed:root.children.map(m=>[m.name,m.count,m.instanceMatrix.count])}},
 get memory(){return book.active&&(frame.floor<0||scene.getObjectByName('castle section').children.some(o=>o.visible&&o.count>0))},
 layerPoint(id){
   const {x,z,y}=layers[map.floor].find(n=>n.id===id)
   const p=new T.Vector3(x/20,(y+3)/20,z/20).project(camera)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 },
 sectionTiming(){return benchmark(4,.05)},
 exhibitPoints(){return exhibits.map(([id,,[x,y,z]])=>{
   const p=new T.Vector3(x,y,z).multiplyScalar(.05).project(camera)
   return [id,(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
 })},
 auditRooms(){
   const root=scene.getObjectByName('castle section'),invalid=[]
   let count=0
   for(const n of Object.values<any>(nodes)){
     if(n.kind!=='room'&&n.kind!=='loft')continue
     update(time,0,false,camera.position,hour,n.f,n.id)
     count++
     if(!root.children.some(m=>m.count>0))invalid.push('Empty '+n.id)
     for(const m of root.children)if(m.count){
       for(const buffer of [m.instanceMatrix,m.instanceColor]){
         if(buffer.array.subarray(0,m.count*buffer.itemSize).some(v=>!Number.isFinite(v)))invalid.push(n.id+' '+m.name)
       }
     }
   }
   draw(true,true)
   return {count,invalid}
 },
 get roomParts(){
   const counts={}
   for(const mesh of scene.getObjectByName('castle section').children)if(mesh.visible){
     mesh.userData.rooms?.forEach((id,i)=>{if(i<mesh.count)counts[id]=(counts[id]||0)+1})
   }
   return counts
 },
 get focus(){return map.focus},
 get inventory(){return inspect(scene)},get shoe(){
   const matrix=new T.Matrix4()
   scene.getObjectByName('ink').getMatrixAt(0,matrix)
   const p=new T.Vector3().setFromMatrixPosition(matrix).project(camera)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 },get span(){return camera.right-camera.left},ready:true,seek,style,hour(h){hour=h;auto=true;sunlight(true);draw(true,true)},get following(){return mode==='follow'},get open(){return amount===1},
 still(t){seek(t);return canvas.toDataURL()},
 async measure(){
   style('day');seek(4);style('dusk');seek(4)
   const r=inspect(scene),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const stable=await benchmark(4,.05)
   const cycle=await benchmark(4,.05,false,true);style('dusk')
   const openingSample=await benchmark(0,.075)
   go('follow')
   const chase=await benchmark(3,.12,true)
   go('home');seek(4)
   const glError=gl.getError()
   if(glError||gl.isContextLost())r.invalid.push('WebGL '+glError)
   if(!renderer.info.render.calls||!renderer.info.render.triangles)r.invalid.push('Empty frame')
   const tex=r.textures.reduce((v,t)=>v+t.width*t.height*4*(t.mips?4/3:1),0)
   const mb=x=>+(x/1048576).toFixed(2)
   const gpuEstimateMB=mb(r.bufferBytes+tex+2048**2*8+canvas.width*canvas.height*(8*5+4))
   return {...r,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL',drawCalls:renderer.info.render.calls,loadMs,
     cycleMs:cycle.median,cycleFps:cycle.fps,frameMs:stable.median,p95Ms:stable.p95,fps:stable.fps,openingMs:openingSample.median,openingFps:openingSample.fps,followMs:chase.median,followFps:chase.fps,
     maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),gpuEstimateMB,heapMB:mb(performance.memory.usedJSHeapSize)}
 }}
}
