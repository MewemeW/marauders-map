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
const key='paper-atlas.opened.v1'
let seen=false
try{seen=!!localStorage.getItem(key)}catch{}
let time=test||seen?5.7:0,opening=!test&&!seen,mode='home',amount=0,paused=false,enabled=false,mood='dusk',redraw=true
let dt=1/60,last=0,point=new T.Vector3()
const pinned=[[-6.92,.12,3.11],[4.21,3.51,-5.82],[5.05,.1,2.91],[2.88,.1,4.12]]
let updateLabels=true
const anchors=pinned.map(p=>new T.Vector3(...p))
const labels=[...$('names').children] as HTMLElement[]
const viewpoints={castle:'城堡 · 钟楼与拱廊',forest:'禁林 · 层叠的树冠',hut:'林缘 · 海格小屋'}
for(const id of Object.keys(viewpoints))$(id).onclick=()=>go(id)
function mark(){
 updateLabels=true
 for(const id of ['home','follow','secret'])$(id).setAttribute('aria-pressed',String(mode===id))
 $('secret').textContent=mode==='secret'?'合上密道':'揭开密道'
 $('skip').hidden=!opening
 $('instructions').hidden=opening
 $('pause').textContent=paused?'继续':'暂停'
 $('sound').textContent=enabled?'声音开':'声音关'
 $('hint').textContent=viewpoints[mode]|| (mode==='secret'?'纸页下方 · 地下石阶':mode==='follow'?'跟随夜游者 · 点全景返回':innerWidth<700?'滑动旋转 · 双指缩放 · 点脚印跟随':'拖动旋转 · 滚轮缩放 · 点脚印跟随')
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
function place(el,v,off=0){
 const u=v.clone().project(camera)
 el.style.left=((1+u.x)*innerWidth/2)+'px';el.style.top=((1-u.y)*innerHeight/2+off)+'px'
}
function draw(snap=false,force=false){
 if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode
 const dest=mode==='secret'?1:0
 amount=snap?dest:T.MathUtils.lerp(amount,dest,.17)
 if(Math.abs(amount-dest)<.001)amount=dest
 const f=update(time,amount,mode==='follow',camera.position,hour)
 if(enabled&&f.changed&&!snap)audio.play()
 point=f.point
 const moving=cam.aim(mode,point,snap,dt)
 if(!force&&mode!=='follow'&&!redraw&&!moving&&!f.fresh&&!f.dirty&&!f.ambient)return
 paint(scene,camera,f.dirty)
 if(moving||snap||force||updateLabels){
   updateLabels=moving
   const busy=[$('looks').getBoundingClientRect(),$('controls').getBoundingClientRect()]
   for(const [i,el] of labels.entries()){
     el.hidden=opening||mode!=='home'
     if(el.hidden)continue
     place(el,anchors[i],innerWidth<700?[7,0,-5,16][i]:0)
     const v=el.getBoundingClientRect()
     el.hidden=v.left<4||v.right>innerWidth-4||v.bottom>innerHeight-74||v.top<22||
       busy.some(r=>v.left<r.right+3&&v.right>r.left-3&&v.top<r.bottom+3&&v.bottom>r.top-3)
     if(!el.hidden)busy.push(v)
   }
 }
 redraw=moving||f.dirty||(!paused&&f.rolling)
}
function go(dest){
 if(enabled)audio.play(true)
 if(opening)time=3.01
 opening=false;mode=dest;cam.reset(dest);mark();redraw=true
 if(test)draw(true,true)
}
$('home').onclick=$('skip').onclick=()=>go('home')
$('ink').onclick=$('follow').onclick=()=>go(mode==='follow'?'home':'follow')
$('secret').onclick=$('seal').onclick=()=>go(mode==='secret'?'home':'secret')
$('replay').onclick=()=>{go('home');opening=true;time=0;paused=false;mark()}
$('pause').onclick=()=>{paused=!paused;mark()}
$('sound').onclick=()=>{enabled=!enabled;if(enabled){audio.toggle();audio.play(true)}mark()}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape')go('home')
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('pause').click()}
})
const touches=new Map()
let moved=false
function dist(){const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=touches.size>1}
canvas.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 const old=touches.get(e.pointerId),before=touches.size===2?dist():0
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(before)cam.magnify(dist()/before)
 else cam.spin((e.clientX-old.x)*.006)
 if(Math.abs(e.clientX-old.x)+Math.abs(e.clientY-old.y)>1)moved=true
 redraw=true
}
canvas.onpointercancel=e=>touches.delete(e.pointerId)
canvas.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(moved)return
 const shoes=scene.getObjectByName('ink') as T.InstancedMesh
 const matrix=new T.Matrix4(),pos=new T.Vector3()
 for(let i=0;i<shoes.count;i++){
   shoes.getMatrixAt(i,matrix)
   pos.setFromMatrixPosition(matrix).project(camera)
   if(Math.hypot(e.clientX-innerWidth*(1+pos.x)/2,e.clientY-innerHeight*(1-pos.y)/2)<28){go('follow');break}
 }
}
canvas.onwheel=e=>{e.preventDefault();cam.magnify(Math.exp(-e.deltaY*.001));redraw=true}
window.onresize=()=>{size();mark();draw(true,true)}

sunlight(true);mark();draw(true,true)
if(!test)try{localStorage.setItem(key,'1')}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let lastStep=-1,ambientTick=-1
function loop(t){
 if(!paused&&last){
   dt=Math.min(.05,(t-last)/1000)
   time+=dt
   hour=advance(hour,dt,auto&&!opening)
   sunlight()
 }
 if(opening&&time>=3){opening=false;mark();redraw=true}
 const tick=Math.floor(time*30)
 const drift=!paused&&!reduced.matches&&tick!==ambientTick
 ambientTick=tick
 last=t;if(drift||redraw||opening||(!paused&&mode==='follow')||(!paused&&Math.floor(time*3.12)!==lastStep)||amount!==(mode==='secret'?1:0)){draw();lastStep=Math.floor(time*3.12)}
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
 window.atlas={ready:true,seek,style,hour(h){hour=h;auto=true;sunlight(true);draw(true,true)},get following(){return mode==='follow'},get open(){return amount===1},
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
