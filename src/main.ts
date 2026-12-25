import {cover,needsOath} from './oath'
import {keyboard} from './steer'
import {hullToDeck} from './ferry.js'
import {mapScale,stepRate} from './scale.js'
import {overviewInk} from './overviewInk'
import {popUp} from './motion'
import {sound} from './audio'
import {chronicle} from './history'
import {layers} from './display.js'
import {nodes} from './network.js'
import {exhibits} from './vista'
import {guide} from './guide'
import * as T from 'three'
import {presets,advance} from './time.js'
import {world} from './world'
import {lens} from './camera'
import {render} from './render'
import {setupLanguage,t} from './language.js'
import {grade} from './post'
import {inspect} from './inspect'
const $=id=>document.getElementById(id)!, test=location.search.includes('test=1')
let sealed=!test&&!document.body.hasAttribute('data-volume')&&needsOath()
let booted=false,startAfterSeal:null|(()=>void)=null
if(sealed){
 cover(()=>{boot();startAfterSeal?.()})()
 const warm=()=>requestAnimationFrame(()=>setTimeout(boot,220))
 if(document.readyState==='complete')warm()
 else window.addEventListener('load',warm,{once:true})
}
function boot(){
 if(booted)return
 booted=true
const {renderer,size,paint,samples}=render(),{scene,update,illuminate}=world(),cam=lens(),audio=sound()
const {camera}=cam,canvas=renderer.domElement
const castleFold=popUp(scene.getObjectByName('castle section') as T.Group,audio)
const ink=scene.getObjectByName('ink'),distant=overviewInk()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let time=sealed?0:5.7,opening=false,mode='explore',amount=0,paused=false,mood='dusk',redraw=true
let loopId=0,dt=1/60,last=0,point=new T.Vector3(),lastContact=null
let rising=false,updateLabels=true,changePage=false
setupLanguage(()=>{
 map.translate()
 mark()
 if(book.active){book.translate();draw(true,true)}
 else draw(true,true)
})
const map=guide(camera,cam.save,go,()=>{updateLabels=redraw=true;if(test)draw(true,true)},scene)
let saved,frame={floor:-1,model:'',prop:''}
const book=chronicle(camera,scene,(floor,model,h,prop,detail)=>{
 frame={floor,model,prop:detail?prop:''};hour=h;sunlight(true)
 cam.reset('memory');redraw=true;draw(true,true)
},()=>{
 ;({time,paused,auto,hour}=saved)
 cam.reset(mode,saved.pose)
 sunlight(true);mark();draw(true,true)
})
$('history').onclick=()=>{
 castleFold.finish()
 if(opening){opening=false;time=4;mark()}
 saved={time,paused,hour,auto,pose:cam.save()}
 time=Math.max(time,4);paused=true;auto=false;book.start()
}
function mark(){
 updateLabels=true
 for(const id of ['home','follow'])$(id).setAttribute('aria-pressed',String(mode===id))
 document.body.classList.toggle('opening',opening)
 $('instructions').hidden=opening
 $('hint').textContent=map.hint||t(mode==='secret'?'纸页下方 · 地下石阶':mode==='follow'?'跟随掠夺者 · 点全景返回':innerWidth<700?'滑动平移 · 双指缩放 · 点脚印跟随':'方向键或 WASD 行走 · / 选择目的地')
}
let hour=18,auto=true,sunStamp=-1
function sunlight(force=false){
 const minute=Math.floor(hour*60)
 if(!force&&sunStamp===minute)return
 sunStamp=minute
 const key=illuminate(hour,renderer)
 if(key!==mood||force){mood=key;grade(key)}
 $('cycle').setAttribute('aria-pressed',String(auto))
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.setAttribute('aria-pressed',String(!auto&&el.dataset.m===mood))
 redraw=true
}
function style(name){
 castleFold.finish() // Apply the new clock hands to the upright gate.
 hour=presets[name];auto=false;sunlight(true)
}
$('cycle').onclick=()=>{auto=!auto;sunlight(true)}
for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.onclick=()=>style(el.dataset.m)
function draw(snap=false,force=false){
 if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode
 const dest=!book.active&&mode==='secret'?1:0
 if(!paused||snap||!map.underground)amount=snap||reduced.matches?dest:T.MathUtils.lerp(amount,dest,.17)
 if(Math.abs(amount-dest)<.001)amount=dest
 const f=book.active?update(time,0,false,camera.position,hour,frame.floor,frame.model,frame.prop,book.sailing,book.chess):
   update(time,amount,mode==='follow',camera.position,hour,map.floor,map.model)
 point=f.point;lastContact=f.label
 if(!book.active&&map.manual){
   const p=map.manual
   point=new T.Vector3(p.x,p.y,p.z)
 }
 const moving=cam.aim(book.active?'memory':opening?'opening':mode,point,snap||changePage||reduced.matches&&map.underground,dt)
 changePage=false
 const wasRising=rising
 if(castleFold.active)rising=castleFold.apply(test)
 else rising=false
 if(wasRising&&!rising)updateLabels=redraw=true
 if(!force&&!updateLabels&&mode!=='follow'&&!redraw&&!moving&&!f.fresh&&!f.dirty&&!f.ambient&&!rising)return
 const active=!book.active&&map.floor<0&&!map.travelling
 const overlay=distant.draw(camera,f,active,moving||snap||force||updateLabels)
 ink.visible=active&&!overlay
 paint(scene,cam.view,f.dirty||rising||wasRising)
 if(moving||snap||force||updateLabels||(!book.active&&map.floor<0&&map.floating)){
   updateLabels=moving;if(book.active)book.draw();else map.layout(f.label||point,opening,time,f)
 }
 redraw=moving||f.dirty||(!paused&&(rising||f.rolling))
}
function go(dest,keep=false,pose=null){
 castleFold.finish()
 if(dest==='page'&&mode!=='page'&&map.focus==='vista'&&!test&&!paused&&!reduced.matches)castleFold.begin(true)
 if(opening)time=3.01
 changePage=mode==='page'||dest==='page'||dest==='home'&&map.underground
 opening=false;mode=dest;map.set(dest,keep);cam.reset(dest,pose);mark();redraw=true
 if(test)draw(true,true)
}
$('home').onclick=()=>go('home')
$('follow').onclick=()=>map.travelling||map.floor>=0?map.choose():go(mode==='follow'?'home':'follow')
$('ink').onclick=map.choose
function beginOpening(){
 sealed=false;last=0;go('explore')
 opening=!reduced.matches;time=opening?0:5.7;paused=false;mark();draw(true,true)
 cancelAnimationFrame(loopId)
 loopId=requestAnimationFrame(loop)
}
startAfterSeal=()=>{
 hour=presets.dusk;auto=true;sunlight(true)
 beginOpening()
}
$('replay').onclick=()=>{commands.release();beginOpening()}
for(const id of ['ranger','patrol'])$(id).onclick=$('ink').onclick
const commands=keyboard((dx,dz)=>{
 if(opening){opening=false;time=4}
 const p=lastContact||point||new T.Vector3(-4.83,0,2)
 map.steer(dx,dz,{x:p.x,y:p.y,z:p.z,dx,dz})
 if(map.manual&&mode!=='follow'){
   const {x,y,z}=map.manual
   const v=new T.Vector3(x,y,z).project(camera)
   if(Math.abs(v.x)>.69||Math.abs(v.y)>.55)
     cam.slide(-v.x*innerWidth*.18,v.y*innerHeight*.18)
 }
 mark();redraw=true
 if(test)draw(true,true)
})
window.addEventListener('keydown',e=>{
 if(sealed)return
 if(book.active){book.key(e);return}
 if($('book').hasAttribute('open'))return
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
 if(commands.press(e))return
 if(e.code==='KeyI'){e.preventDefault();commands.release();map.browse();return}
 if(e.code==='Slash'){e.preventDefault();commands.release();map.choose();return}
 if(e.code==='PageUp'||e.code==='PageDown'){e.preventDefault();commands.release();map.level(e.code==='PageUp'?1:-1);return}
 if(e.code==='Escape'){commands.release();go('home')}
 if(e.code==='Space'&&(e.target===document.body||map.underground)){e.preventDefault();paused=!paused;redraw=true}
})
const touches=new Map()
let moved=false,downX=0,downY=0
function dist(){const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{downX=e.clientX;downY=e.clientY;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=touches.size>1}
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
 ray.setFromCamera(new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight),cam.view)
 return ray.intersectObjects(objects.filter(o=>o.visible&&o.isMesh&&o.count!==0),false)[0]
}
canvas.onpointerup=e=>{
 if(!touches.delete(e.pointerId)||moved||opening||e.button!==0||e.shiftKey||Math.hypot(e.clientX-downX,e.clientY-downY)>3)return
 if(book.active)return
 const {clientX:x,clientY:y}=e
 if(document.body.dataset.rising||map.underground)return
 if(map.floor>=0){
   const piece=hit(x,y,scene.getObjectByName('castle section').children)
   if(piece)map.pick(x,y,piece)
   else map.back()
   return
 }
 if(distant.hit(x,y)){go('follow');return}
 const shoes=scene.getObjectByName('ink') as T.InstancedMesh
 const matrix=new T.Matrix4(),pos=new T.Vector3()
 for(let i=0;shoes.visible&&i<shoes.count;i++){
   shoes.getMatrixAt(i,matrix)
   pos.setFromMatrixPosition(matrix).project(camera)
   if(Math.hypot(e.clientX-innerWidth*(1+pos.x)/2,e.clientY-innerHeight*(1-pos.y)/2)<Math.min(28,Math.max(10,innerWidth*.21/mapScale/(camera.right-camera.left)))){go('follow');return}
 }
 if(mode==='home'||mode==='explore'||mode==='castle'){
   const piece=hit(x,y,scene.children)
   if(piece?.object.userData.castle?.[piece.instanceId])$('enter').click()
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('wheel',e=>{
 if(sealed||$('book').hasAttribute('open'))return
 e.preventDefault()
 if(touches.size)moved=true
 const factor=Math.exp(-e.deltaY*.001)
 if(!book.active&&(map.focus==='vista'||map.model==='leaf')&&e.target===canvas)cam.magnify(factor,e.clientX,e.clientY)
 else cam.magnify(factor)
 redraw=true
},{passive:false})
window.onresize=()=>{size();mark();if(book.active)book.resize();else draw(true,true)}

map.set(mode,false);cam.reset(mode);sunlight(true);mark();draw(true,true)
if(!test&&document.body.hasAttribute('data-volume'))$('history').click()
let lastStep=-1,ambientTick=-1
function loop(t){
 if(sealed)return
 if(book.active||$('book').hasAttribute('open'))commands.release()
 else commands.tick(Math.min(.05,(t-last)/1000))
 if(book.active){
   if(book.tick(t))redraw=true
   last=t
   if(redraw)draw()
   loopId=requestAnimationFrame(loop);return
 }
 const frameDt=last?Math.min(.05,(t-last)/1000):0
 if(!paused&&last){
   dt=frameDt
   if(map.advance(dt))updateLabels=redraw=true
   time+=dt
   hour=advance(hour,dt,auto&&!opening&&!castleFold.active)
   sunlight()
 }
 if(opening&&time>=3){opening=false;mark();redraw=true}
 if(castleFold.active&&reduced.matches){castleFold.finish();redraw=true}
 if(!paused&&castleFold.step(frameDt))redraw=true
 const tick=Math.floor(time*30)
 const drift=map.floor<0&&!paused&&!reduced.matches&&tick!==ambientTick
 ambientTick=tick
 last=t;if(drift||redraw||opening||(!paused&&mode==='follow')||(map.floor<0&&!paused&&Math.floor(time*stepRate)!==lastStep)||(!paused||!map.underground)&&amount!==(mode==='secret'?1:0)){draw();lastStep=Math.floor(time*stepRate)}
 loopId=requestAnimationFrame(loop)
}
if(!test&&!sealed)loopId=requestAnimationFrame(loop)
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
 window.atlas={travel(dt){map.advance(dt);draw(true,true)},
 foldFrame(ms){
   if(ms<0){castleFold.finish();draw(true,true);return {active:false,hinges:0}}
   if(!castleFold.active)castleFold.begin(false)
   const still=castleFold.seek(ms)
   draw(true,true)
   const root=scene.getObjectByName('castle section')
   return {active:still,hinges:root?.userData.hinges?.length||0}
 },
 // One real instance per crease for offline pose checks. Only read on demand.
 get foldSamples(){
   const root=scene.getObjectByName('castle section'),samples={}
   for(const mesh of root.children){
     const ids=mesh.userData.hinges
     if(!ids||!mesh.visible)continue
     for(let i=0;i<mesh.count;i++){
       const h=root.userData.hinges[ids[i]]
       if(!h||samples[h.id])continue
       samples[h.id]={...h,m:Array.from(mesh.instanceMatrix.array.subarray(i*16,i*16+16))}
     }
   }
   return samples
 },
 get tray(){const root=scene.getObjectByName('castle section');return {...inspect(root),batchesUsed:root.children.map(m=>[m.name,m.count,m.instanceMatrix.count])}},
 get memory(){return book.active&&(frame.floor<0||scene.getObjectByName('castle section').children.some(o=>o.visible&&o.count>0))},
 // Independently project the actual deck instances, not the SVG anchors.
 sampleStory(milliseconds){
   book.tick(0)
   for(let t=0;t<milliseconds;t+=100)book.tick(Math.min(t+100,milliseconds))
   draw(false,true)
 },
 get pawn(){return scene.getObjectByName('castle section').userData.pawnPose?.()??null},
 get decks(){
   const hull=scene.getObjectByName('lake punt card'),m=new T.Matrix4()
   return Array.from({length:hull.count},(_,i)=>{
     hull.getMatrixAt(i,m)
     return [[0,0],[1,0],[0,1]].map(([x,z])=>{
       const p=new T.Vector3(x,-z,hullToDeck).applyMatrix4(m).project(camera)
       return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
     })
   })
 },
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
 get scaleCheck(){
   const shoe=ink as T.InstancedMesh<T.PlaneGeometry>
   const m=new T.Matrix4()
   shoe.getMatrixAt(0,m)
   const section=scene.getObjectByName('castle section')
   const facade=scene.children.find(o=>o.userData.castle)
   const scale=o=>o.getWorldScale(new T.Vector3()).x
   return {facade:scale(facade),interior:scale(section),shoe:shoe.geometry.parameters.width*new T.Vector3().setFromMatrixScale(m.premultiply(shoe.matrixWorld)).x}
 },
 // Cast through printed details in the assembled model. A projected centre
 // alone would pass even with a spruce or an entire wing in front of it.
 visibleDetails(id){
   const ray=new T.Raycaster(),mat=new T.Matrix4(),hits=[]
   const meshes=scene.children.filter(o=>o.visible&&o.isMesh)
   for(const mesh of meshes){
     if(!mesh.isInstancedMesh)continue
     const label=mesh.material.name,g=mesh.geometry.name
     const match=id==='glass'?label.startsWith('hothouse '):id==='grove'?g==='glade archer':
       id==='pitch'?g==='goal ring':id==='village'&&/^placard (三把扫帚|蜂蜜公爵|猪头酒吧)$/.test(label)
     if(!match)continue
     for(let i=0;i<mesh.count;i++){
       mesh.getMatrixAt(i,mat)
       if(id==='pitch'&&mat.elements[12]>0)continue // Armillary and cart share the hoop.
       const sample=new T.Vector3(0,({glass:.5,grove:.421,pitch:.171,village:0})[id],0)
       sample.applyMatrix4(mat).applyMatrix4(mesh.matrixWorld).project(cam.view)
       ray.setFromCamera(sample,cam.view)
       const hit=ray.intersectObjects(meshes,false)[0]
       hits.push(hit?.object===mesh&&hit.instanceId===i&&Math.max(Math.abs(sample.x),Math.abs(sample.y))<1)
     }
   }
   return hits
 },
 get inventory(){return inspect(scene)},get shoe(){
   const matrix=new T.Matrix4()
   scene.getObjectByName('ink').getMatrixAt(0,matrix)
   const p=new T.Vector3().setFromMatrixPosition(matrix).project(camera)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 },get span(){return camera.right-camera.left},ready:true,seek,style,hour(h){hour=h;auto=true;sunlight(true);draw(true,true)},get following(){return mode==='follow'},get open(){return amount===1},
 still(t){seek(t);return canvas.toDataURL()},
 async measure(){
   go('home');style('day');seek(4);style('dusk');seek(4)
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
   const gpuEstimateMB=mb(r.bufferBytes+tex+2048**2*8+canvas.width*canvas.height*(8*(samples+1)+4))
   return {...r,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL',drawCalls:renderer.info.render.calls,loadMs,
     cycleMs:cycle.median,cycleFps:cycle.fps,frameMs:stable.median,p95Ms:stable.p95,fps:stable.fps,openingMs:openingSample.median,openingFps:openingSample.fps,followMs:chase.median,followFps:chase.fps,
     maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),gpuEstimateMB,heapMB:mb(performance.memory.usedJSHeapSize)}
 }}
}
}
if(!sealed)boot()
