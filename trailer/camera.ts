import * as T from 'three'
import {shot,clamp,ease} from './edit.js'
import {clearSteps} from '../film/stairs'
import {world} from '../src/world'
import {render} from '../src/render'
import {mapScale} from '../src/scale.js'
import {solePath} from '../src/ink'
import {flight} from '../src/treads.js'
import {seat} from '../src/ferry.js'
import {cards} from './cards'
import {action} from './action'
import {setupLanguage} from '../src/language'
localStorage.setItem('atlas.language','en');setupLanguage(()=>{})
const {scene,update,illuminate}=world(),{renderer,paint}=render()
clearSteps(scene)
const lens=new T.OrthographicCamera(-1,1,1,-1,.1*mapScale,160*mapScale),target=new T.Vector3()
const move=action(scene.getObjectByName('castle section'))
const ink=scene.getObjectByName('ink'),frame=document.createElement('canvas')
frame.width=innerWidth;frame.height=innerHeight
const c=frame.getContext('2d',{alpha:false})!
c.scale(innerWidth/1920,innerHeight/1080)
const foot=new Path2D(solePath)
const proj=(x,y,z)=>{
 const v=new T.Vector3(x,y,z).multiplyScalar(mapScale).project(lens)
 return [(1+v.x)*960,(1-v.y)*540]
}
function sign(name,x,y,opacity=1){
 c.save();c.globalAlpha=opacity;c.translate(x,y);c.rotate(-.055)
 c.font='bold 46px "Snell Roundhand","Apple Chancery",serif';c.textAlign='center'
 c.fillStyle='#351b10';c.strokeStyle='#ffebc4';c.lineWidth=5;c.lineJoin='round'
 c.shadowColor='#14090590';c.shadowBlur=8;c.strokeText(name,0,0);c.shadowBlur=0;c.fillText(name,0,0);c.restore()
}
function stamp(pos,angle,size,alpha,side=1,light=false){
 c.save();c.translate(...pos);c.rotate(angle);c.scale(size,size*side)
 c.globalAlpha=alpha;c.fillStyle=light?'#fff1c6':'#28130a';c.fill(foot);c.restore()
}
const flightSteps=flight(1)
function tracks(sh){
 const {name,u}=sh,carpet=name==='Threshold'||name==='Run'
 if(name==='Stone'){
  const [x,y]=proj(3.3,.079,-.927),g=c.createRadialGradient(x,y,0,x,y,197)
  g.addColorStop(0,'#ffe2a8a0');g.addColorStop(.37,'#ff3f245b');g.addColorStop(1,'#ff1c0600')
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.36+.64*ease(u);c.fillStyle=g;c.fillRect(x-201,y-201,402,402);c.restore()
 }
 if(name==='Lake'){
  for(let j=0;j<13;j++){
   const {x,y,z}=seat(j,sh.sailing)
   for(const s of [-1,1])stamp(proj(x,y+.004,z+s*.033),-.25,1.11,.85,s)
  }
 }
 if(carpet||name==='Mirror'||name==='Stairs'){
  const stairs=name==='Stairs',mirror=name==='Mirror'
  const total=stairs?u*29+4:mirror?Math.min(6,u*12):u*8+1
  for(let j=0;j<9;j++){
   const i=Math.floor(total)-j,side=i%2?1:-1
   if(i<0)break
   let x,y,z,ang=-1.56,size=2.23
   if(stairs){
    const q=flightSteps[i+4]
    x=q.x/20;y=q.y/20;z=(q.z+side*.19)/20;ang=-.45;size=.93
   }else if(mirror){
    x=side*.012;y=.008;z=1.67-.047*i;size=1.44
   }else{x=side*.017;y=.004;z=2.216-i*.054;size=2.55}
   stamp(proj(x,y,z),ang+side*.082,size,(1-j/9)*ease((total-i)*3),side,carpet||stairs||mirror)
  }
  if(mirror){
    // A pair of faint trails in the looking glass, in the plane of the mirror.
    for(const s of [-1,1])for(let j=0;j<5;j++){
     const side=j%2?1:-1
     stamp(proj(.039*s+side*.006,.089+j*.027,1.32),-1.57,.91,ease((u-.51-j*.036)*8)*.63,side,true)
    }
  }
  if(mirror)sign('Harry Potter',1260,734,ease(u*4)*ease((.97-u)*6))
  if(stairs)sign('Ron Weasley',758,327,ease(u*7)*ease((1-u)*6))
 }
}
function follow(state){
 const {index,phase,line}=state
 const get=j=>line[(index+j+line.length)%line.length]
 const p=new T.Vector3()
 for(let j=-2;j<=2;j++)p.addScaledVector(get(j).clone().lerp(get(j+1),phase),[1,2,3,2,1][j+2]/9)
 const approach=ease((-p.x-3.4)/1.44),stairs=ease((1.91-p.z)/1.43)
 return [p.x+.14*(1-approach),p.y+.008+.125*stairs,p.z+.018*approach,2.78-.69*approach-.58*stairs,1.6-.38*stairs,.13-.31*approach+.21*stairs]
}
// Let the candlelight fall away before the last bright impressions fade.
// Keep the lens moving through both fades.
function passage(sh){
 const {name,u}=sh
 if(name==='Threshold'){
   const shade=c.createRadialGradient(960,505,40,960,505,1120)
   for(let j=0;j<=12;j++){
     const r=j/12
     shade.addColorStop(r,'rgba(0,0,0,'+ease((u-.42+r*.31)/.53)+')')
   }
   c.save();c.fillStyle=shade;c.fillRect(0,0,1920,1080);c.restore()
   tracks(sh)
   c.save();c.globalAlpha=ease((u-.68)/.31)
 }else{
   tracks(sh)
   if(name!=='Lake'||u>=.31)return
   c.save();c.globalAlpha=1-ease(u/.31)
 }
 c.fillStyle='#000';c.fillRect(0,0,1920,1080);c.restore()
}
let hour=-1
cards(c).then(({oath,title,grade})=>{
 window.take=i=>{
   const poster=i===-1,t=poster?8.58:i/24,sh=shot(t*24)
   const {name,id,prop}=sh
   if(name==='Oath'){oath(t);grade(t)}
   else if(name==='Silence'){c.fillStyle='#000';c.fillRect(0,0,1920,1080)}
   else if(name==='Welcome')title(t)
   else{
     if(hour!==sh.hour){hour=sh.hour;illuminate(hour,renderer)}
     const state=update(sh.time,sh.secret||0,false,lens.position,hour,id?(id==='lionBed'?8:id.startsWith('trial')?9:+id[0]):-1,id||'',prop||'',sh.sailing||0,
       name==='Chess'?[ease((sh.u-.54)*2.45),0]:name==='Fall'?[1,ease((sh.u-.12)*1.42)]:null)
     const [x,y,z,span,slope,yaw]=sh.follow?follow(state):sh.pose
     const w=span/2*mapScale,h=w*9/16
     Object.assign(lens,{left:-w,right:w,top:h,bottom:-h})
     target.set(x,y,z).multiplyScalar(mapScale)
     lens.position.set(Math.sin(yaw),slope,Math.cos(yaw)).normalize().multiplyScalar(70*mapScale).add(target)
     lens.lookAt(target);lens.updateProjectionMatrix();lens.updateMatrixWorld()
     ink.visible=name==='Discover'||name==='Crossing'
     const dynamic=move(name,sh.u)
     paint(scene,lens,state.dirty||dynamic)
     c.drawImage(renderer.domElement,0,0,1920,1080)
     if(name==='Discover'||sh.follow){
       const [X,Y]=proj(state.label.x,state.label.y,state.label.z)
       if(sh.follow&&(X<90||X>1830||Y<70||Y>1010))throw Error('Lost trail '+[i,X,Y])
       sign('Marauder',845,428,ease((t-13.6)*2)*ease((17.19-t)*2))
     }
     passage(sh);grade(t)
     if(poster)title(t,true)
     if(renderer.getContext().isContextLost())throw Error('Lost WebGL')
   }
   return frame.toDataURL('image/jpeg',.963)
 }
})
