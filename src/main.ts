import * as T from 'three'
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
let last=0,point=new T.Vector3()
const pinned=[[-6.92,.12,3.11],[4.21,3.51,-5.82],[5.05,.1,2.91],[2.88,.1,4.12]]
const labels=[...$('names').children] as HTMLElement[]
function mark(){
 for(const id of ['home','follow','secret'])$(id).setAttribute('aria-pressed',String(mode===id))
 $('secret').textContent=mode==='secret'?'合上密道':'揭开密道'
 $('skip').hidden=!opening
 $('hint').hidden=opening
 $('pause').textContent=paused?'继续':'暂停'
 $('sound').textContent=enabled?'声音开':'声音关'
 $('hint').textContent=mode==='secret'?'纸页下方 · 地下石阶':mode==='follow'?'跟随夜游者 · 点全景返回':innerWidth<700?'滑动旋转 · 双指缩放 · 点脚印跟随':'拖动旋转 · 滚轮缩放 · 点脚印跟随'
}
function style(name){
 mood=name;grade(name);illuminate(name,renderer)
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.setAttribute('aria-pressed',String(el.dataset.m===mood))
 redraw=true
}
for(const el of document.querySelectorAll<HTMLButtonElement>('[data-m]'))el.onclick=()=>style(el.dataset.m)
function place(el,v,off=0){
 const u=v.clone().project(camera)
 el.style.left=((1+u.x)*innerWidth/2)+'px';el.style.top=((1-u.y)*innerHeight/2+off)+'px'
}
function draw(snap=false,force=false){
 document.body.dataset.mode=mode
 const dest=mode==='secret'?1:0
 amount=snap?dest:T.MathUtils.lerp(amount,dest,.17)
 if(Math.abs(amount-dest)<.001)amount=dest
 const f=update(time,amount,mode==='follow',camera.position)
 if(enabled&&f.changed&&!snap)audio.play()
 point=f.point
 const moving=cam.aim(mode,point,snap)
 if(!force&&!redraw&&!moving&&!f.changed&&!f.dirty)return
 paint(scene,camera,f.dirty)
 labels.forEach((el,i)=>{el.hidden=opening||mode!=='home'||(innerWidth<700&&i!==1&&i!==3);if(!el.hidden)place(el,new T.Vector3(...pinned[i]))})
 $('ink').hidden=opening||mode!=='home'
 if(!$('ink').hidden)place($('ink'),point,-(innerWidth<700?23:33))
 redraw=moving
}
function go(dest){
 if(enabled)audio.play(true)
 if(opening)time=3.01
 opening=false;mode=dest;cam.reset();mark();redraw=true
 if(test)draw(true,true)
}
$('home').onclick=$('skip').onclick=()=>go('home')
$('follow').onclick=$('ink').onclick=()=>go(mode==='follow'?'home':'follow')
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
 const pos=point.clone().project(camera)
 if(Math.hypot(e.clientX-innerWidth*(1+pos.x)/2,e.clientY-innerHeight*(1-pos.y)/2)<60)go('follow')
}
canvas.onwheel=e=>{e.preventDefault();cam.magnify(Math.exp(-e.deltaY*.001));redraw=true}
window.onresize=()=>{size();mark();draw(true,true)}
style(mood);mark();draw(true,true)
if(!test)try{localStorage.setItem(key,'1')}catch{}
function loop(t){
 if(!paused&&last)time+=Math.min(.08,(t-last)/1000)
 if(opening&&time>=3){opening=false;mark();redraw=true}
 last=t;draw();requestAnimationFrame(loop)
}
if(!test)requestAnimationFrame(loop)
if(test){
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 flush()
 const loadMs=Math.round(performance.now())
 function seek(t){time=t;draw(true,true)}
 window.atlas={ready:true,seek,style,get following(){return mode==='follow'},get open(){return amount===1},
 still(t){seek(t);return canvas.toDataURL()},
 async measure(){
   const r=inspect(scene),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const samples=[],intervals=[]
   let last=0
   for(let i=0;i<36;i++){
     const t=await new Promise<number>(resolve=>requestAnimationFrame(resolve))
     const start=performance.now()
     seek(4+i/20);flush()
     if(i>=6){samples.push(performance.now()-start);intervals.push(t-last)}
     last=t
   }
   samples.sort((a,b)=>a-b)
   const glError=gl.getError()
   if(glError||gl.isContextLost())r.invalid.push('WebGL '+glError)
   if(!renderer.info.render.calls||!renderer.info.render.triangles)r.invalid.push('Empty frame')
   const tex=r.textures.reduce((v,t)=>v+t.width*t.height*4*(t.mips?4/3:1),0)
   const mb=x=>+(x/1048576).toFixed(2)
   const gpuEstimateMB=mb(r.bufferBytes+tex+2048**2*8+canvas.width*canvas.height*8*(1+gl.getParameter(gl.SAMPLES)))
   return {...r,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL',drawCalls:renderer.info.render.calls,loadMs,
     frameMs:+samples[15].toFixed(2),p95Ms:+samples[28].toFixed(2),fps:+(30000/intervals.reduce((a,b)=>a+b,0)).toFixed(2),
     maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),gpuEstimateMB,heapMB:mb(performance.memory.usedJSHeapSize)}
 }}
}
