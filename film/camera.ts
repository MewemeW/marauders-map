import {clearSteps} from './stairs'
import * as T from 'three'
import {world} from '../src/world'
import {render} from '../src/render'
import {popUp} from '../src/motion'
import {mapScale} from '../src/scale.js'
import {solePath} from '../src/ink'
import {ornament} from '../src/frontispiece'
import {lightingAt} from '../src/time.js'
import {shot,ease} from './shots.js'

const {scene,update,illuminate}=world(),{renderer,paint}=render()
clearSteps(scene)
const lens=new T.OrthographicCamera(-1,1,1,-1,.1*mapScale,160*mapScale)
const castle=popUp(scene.getObjectByName('castle section') as T.Group)
const target=new T.Vector3(),ink=scene.getObjectByName('ink')
const frame=document.createElement('canvas')
frame.width=innerWidth;frame.height=innerHeight
const c=frame.getContext('2d',{alpha:false})!
c.scale(innerWidth/1920,innerHeight/1080)
const sole=new Path2D(solePath)
const vellum=new Image(),plate=new Image(),corner=new Image()
const shade=c.createRadialGradient(960,524,295,960,524,1140)
shade.addColorStop(0,'#1b081000');shade.addColorStop(.7,'#200c1315');shade.addColorStop(1,'#15091a66')
async function init(){
 ornament()
 vellum.src='../src/vellum.jpg'
 for(const [image,id,w,h] of [[plate,'plate',1400,513],[corner,'rule',240,240]] as const){
   const svg=document.querySelector('#'+id+' svg')!
   svg.setAttribute('width',String(w));svg.setAttribute('height',String(h))
   svg.setAttribute('color','#562411')
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 }
 await Promise.all([vellum.decode(),plate.decode(),corner.decode(),document.fonts.ready])
 window.capture=capture
}
function card(i,closing){
 c.save()
 c.drawImage(vellum,0,0,1920,1080)
 c.strokeStyle='#6a311dcc';c.lineWidth=2;c.strokeRect(43,43,1834,994)
 for(const a of [1,-1])for(const b of [1,-1]){
   c.save();c.translate(a>0?43:1877,b>0?43:1037);c.scale(a,b)
   c.drawImage(corner,0,0,152,152);c.restore()
 }
 c.translate(960,540)
 const z=closing?1:1+.073*ease(i/110)
 c.scale(z,z);c.fillStyle='#4a1c10';c.textAlign='center'
 if(!closing){
   c.drawImage(plate,-490,-386,980,359)
   c.font='600 132px "Songti SC",serif';c.letterSpacing='31px'
   c.fillText('活点地图',15,92)
   c.font='32px Georgia';c.letterSpacing='11px'
   c.fillText('THE MARAUDER’S MAP',5,177)
 }else{
   c.font='600 89px "Songti SC",serif';c.letterSpacing='22px'
   c.fillText('恶作剧完毕',11,-2)
   c.font='27px Georgia';c.letterSpacing='9px'
   c.fillText('MISCHIEF MANAGED',5,73)
 }
 const n=closing?i-660:i,spacing=closing?5:6
 for(let j=0;j<16;j++){
   const age=n-spacing*j
   if(age<0)break
   c.save()
   c.globalAlpha*=ease(age/3)*(1-ease((age-17)/30))
   const side=j%2?1:-1
   c.translate(-565+j*75,(closing?178:287)+31*Math.sin(j*.45)+side*15)
   c.rotate(.2*Math.cos(.45*j)+side*.095);c.scale(2,2*side)
   c.fill(sole);c.restore()
 }
 c.restore()
}
let lastHour=-1
function capture(i,display=false){
 const {time,hour,room,pose,fold}=shot(i)
 if(pose){
   const [x,y,z,span,slope,yaw]=pose
   const w=span/2*mapScale,h=w*9/16
   Object.assign(lens,{left:-w,right:w,top:h,bottom:-h})
   target.set(x,y,z).multiplyScalar(mapScale)
   lens.position.set(Math.sin(yaw),slope,Math.cos(yaw)).normalize().multiplyScalar(70*mapScale).add(target)
   lens.lookAt(target);lens.updateProjectionMatrix();lens.updateMatrixWorld()
   if(lastHour!==hour){
     // Keep the moving sun on the same minute when resuming an isolated frame.
     const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
     illuminate(hour,renderer)
     sun.position.set(...lightingAt(hour).sun).multiplyScalar(2.4)
     renderer.shadowMap.needsUpdate=true
     lastHour=hour
   }
   if(fold===undefined&&castle.active)castle.finish()
   const result=update(time,0,false,lens.position,hour,room?1:-1,room||'')
   const moving=castle.active||fold!==undefined&&fold<2
   if(fold!==undefined&&moving)castle.seek(1000*fold)
   ink.visible=!room&&i>=210&&i<370
   paint(scene,lens,result.dirty||moving)
   c.drawImage(renderer.domElement,0,0,1920,1080)
 }
 if(i<110||i>=662){
   c.globalAlpha=i<110?1-ease((i-96)/14):ease((i-662)/14)
   card(i,i>=662);c.globalAlpha=1
 }
 c.fillStyle=shade;c.fillRect(0,0,1920,1080)
 const fade=ease((i-705)/14)
 if(fade){c.globalAlpha=fade;c.fillStyle='#140d0a';c.fillRect(0,0,1920,1080);c.globalAlpha=1}
 if(renderer.getContext().isContextLost())throw Error('Lost WebGL context')
 if(display)return frame
 return frame.toDataURL('image/jpeg',.975)
}
init()
