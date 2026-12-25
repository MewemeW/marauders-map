import {dropAt} from './storeys'
import {portals} from './passage.js'
import {doorway} from './entry'
import {spiralFlight} from './treads.js'
import {mapScale} from './scale.js'
import {relics} from './relics'
import * as T from 'three'
import {nodes,edges} from './network.js'
import {drums,hallBay,bridges,metres,lift,rise,bridgeDoor,stairTower} from './keep.js'
import {workshop,stone,edge,shade,dark,brass,slate,red,timber,houses} from './joinery'
import {PI,texture} from './bank'
import {vista,vault,gateClock} from './vista'
import {leaf} from './leaf'
import {bays,halls,template} from './display.js'
import {sharedBay} from './openWing'
import {dollhouse} from './dollhouse'
import {loft} from './houses'
import {well} from './section'
import {hall} from './greatHall'
import {furnish} from './furnish'
const all=Object.values<any>(nodes)
function spiral(t,x,z,r,f){
 const {box,drum}=t
 drum(dark,x,.026,z,r,.088)
 drum(stone,x,rise(f)/2,z,.226,rise(f)+.5)
 for(const [i,step] of spiralFlight(f,r).entries()){
   const {a,s,c}=step,y=step.y-.083
   box(i%2?edge:stone,x+step.x,y,z+step.z,step.depth,.166,r,a)
   if(i%2===0)drum(dark,x+r*s*.91,y+.442,z+r*c*.91,.055,.873)
   box(timber,x+r*s*.91,y+.936,z+r*c*.91,r*.212,.088,.105,a,0,.39)
 }
 drum(brass,x,rise(f)+.32,z,.329,.26)
}
function stairCut(t,f){
 const bottom=Math.max(0,Math.min(6,f-1)),top=bottom+2
 t.level(lift(bottom)-lift(f))
 t.box(shade,0,-.61,.5,24,1.14,13.4)
 for(let i=bottom;i<=top;i++){
   const H=rise(i)
   t.level(lift(i)-lift(f))
   if(i<8){
     well(t,i)
     if(i===top)t.box(edge,i%2?9.65:-9.65,H-.25,4.3,4.75,.5,4.25)
   }
   else t.box(edge,0,-.25,4.3,24,.51,4.2)
   for(let j=-1;j<=1;j++){
     const u=j*6.2
     t.box(stone,u,H/2,-5.47,6.21,H,.91)
     t.box(shade,u,.46,-5,6.2,.91,.34)
     t.window(u,-4.96,3.01,H-1.86,0,1.16)
     t.arch(u,H*.56,-4.51,6.2,H*.44)
     t.pier(u-3.09,-4.51,H*.56,.41)
   }
   for(const s of [-1,1]){
     t.box(stone,s*11.47,H/2,.31,1.1,H,12.17)
     t.banner(s*10.81,H*.5,4.43,2.19,H*.61,houses[i%4],-s*PI/2)
     if(i===8||s===(i%2?-1:1))t.box(i===f?brass:shade,s*9.66,-.21,6.41,4.75,.34,.34)
   }
 }
 t.level(0)
}
function nave(t){
 const {box,panel,mat,pier,arch,window,banner}=t
 const y=0
 box(shade,0,y-.91,30,16.2,1.57,31)
 for(const j of [-1,1])panel(t.tile,'#fff4d5',0,y-.068,30+j*7.5,16,.139,15)
 {
   mat(red,0,30,4.6,30)
   for(const s of [-1,1])for(let j=0;j<4;j++){
     const z=18.75+j*7.5
     box(timber,s*6.38,.39,z,.73,.78,4.74)
     box(slate,s*6.38,.83,z,.83,.14,4.78)
   }
 }
 for(let j=0;j<=4;j++){
   const z=15+j*7.5
   for(const s of [-1,1]){
     const x=s*5.21
     pier(x,z,9.1,.496)
     if(j<4){
       arch(x,9.1,z+3.75,7.5,5.62,PI/2)
       if(s>0){
         box(stone,7.67,16.29,z+3.75,.47,10.47,7.5)
         window(7.4,z+3.75,4.54,8.52,-PI/2,12.04)
         pier(7.67,z,16.92,.384)
         arch(7.67,7.28,z+3.75,7.5,4.22,PI/2)
         for(const h of [11.18,11.61,21.11,21.52])box(edge,7.67,h,z+3.75,.81,.21,7.51)
       }else{
         box(stone,-7.67,.68,z+3.75,.66,1.36,7.5)
         box(edge,-7.67,1.41,z+3.75,.81,.14,7.5)
         pier(-7.67,z,1.92,.377)
       }
       banner(x,7.7,z+.38,1.75,6.1,houses[j])
     }
   }
   if(j<3)arch(0,9.1,z,10.42,11.96)
 }
 pier(7.67,45,16.92,.384)
 for(const s of [-1,1]){
   // A paired oak portal at the foot of the nave, cut below the sight line.
   box(dark,s*4.21,1.87,45,2.01,3.74,.54,-s*.51)
   for(let k=-3;k<=3;k++){
     box(timber,s*4.21+k*.236,1.87,45+s*k*.132,.235,3.71,.631,-s*.51)
   }
   for(const y of [.57,2.92])box(brass,s*4.21,y,45,2.03,.139,.71,-s*.51)
   for(let j=0;j<4;j++){
     const z=18.75+j*7.5
     t.drum(shade,s*3.82,.73,z,.133,1.46)
     t.drum(brass,s*3.82,1.42,z,.38,.21)
     for(let k=-1;k<=1;k++)t.candle(s*3.82+k*.24,1.54,z,k===0?.82:.49)
   }
 }
}
function tower(t,k,f,detail=false){
 const {r,at:[x,z],sides}=drums[k]
 const {box,drum,window,pier,part,arch}=t
 const a=PI/sides,w=2*r*Math.tan(a)
 const base=t.round,door=bridgeDoor(f,k)
 for(let i=0;i<3;i++){
   const size=(r+.68-i*.31)/Math.cos(a)
   part(sides===12?t.dodec:base,t.paper,[shade,edge,stone][i],x,-2.56+i*.88,z,size*2,.89,size*2)
 }
 const h=rise(f)-.27
 const span=2*r/Math.cos(a)
 part(sides===8?t.round:t.dodec,t.medallion,'#fff5d8',x,-.053,z,span,.12,span)
 if(!detail){
   const thick=9
   const body=sides===12?t.dodec:base
   part(body,t.paper,stone,x,-7.26,z,span,thick,span)
   for(const y of [-3.14,-10.97,-11.81])part(body,t.paper,y===-10.97?edge:shade,x,y,z,span+.85,.48,span+.85)
 }
 for(let j=0;j<sides;j++){
   const angle=j*2*a,s=Math.sin(angle),c=Math.cos(angle)
   const u=x+r*s,v=z+r*c
   if(!detail){
     window(u+.14*s,v+.14*c,2.17,4.42,angle,-9.86)
     box(edge,u+w*.466*c,-7,v-w*.466*s,.49,8.6,.72,angle)
   }
   if(j===door||k==='north'&&j===0||k==='east'&&j===6){
     const portal=4.38
     arch(u,2.71,v,portal,2.21,angle)
     for(const sign of [-1,1]){
       const off=sign*portal/2,side=sign*(w+portal)/4
       pier(u+c*off,v-s*off,2.71,.291)
       box(stone,u+c*side,1.13,v-s*side,(w-portal)/2,2.26,.76,angle)
       box(edge,u+c*side,2.27,v-s*side,(w-portal)/2,.146,.83,angle)
     }
     continue
   }
   if(k==='keep'&&!detail&&j===9)continue
   if(k==='keep'&&c>.25||k==='raven'&&s>.65||k==='east'&&c>.28||k.startsWith('south')&&c<-.66)continue
   const H=c>.25?1.24:h
   const block=(color,y,h,d)=>box(color,u,y,v,w+.19,h,d,angle)
   block(stone,H/2,H,.769)
   block(shade,.43,.861,.92)
   block(edge,H,.208,1.04)
   block('#725138',H-.259,.158,.92)
   if(k==='keep'&&c<.19&&f!==8&&f!==0){
     const R=r-3.03
     const U=x+s*R,V=z+c*R,L=2*R*Math.tan(a)
     pier(U+L*.5*c,V-L*.5*s,2.68,.36)
     arch(U,2.68,V,L,2.28,angle)
     if(j%2===0)t.banner(U-s*.54,3.19,V-c*.54,1.43,2.74,houses[(j/2)%4],angle+PI)
   }
   if(H>2){
     window(u-.39*s,v-.39*c,Math.min(3,w*.43),H-.99,angle+PI,.71)
     pier(u+w*.489*c,v-w*.489*s,H,.38)
   }
 }
 if(k==='keep'&&detail){
   for(const k of [-1,1]){
     box(stone,k*7.3,1,1.8,9,2,.43)
     box(timber,k*7.3,2.08,1.8,9,.21,.53)
     for(let i=-2;i<=2;i++)box(shade,k*7.3+i*1.73,1.01,1.54,1.47,1.51,.13)
     t.pier(k*2.84,1.79,3,.29)
     t.candle(k*2.84,3,1.79,.71)
   }
   t.mat(red,0,3.56,5.36,6.21)
 }
 if(k==='astronomy'||k==='west'){
   for(let j=0;j<8;j++){
     if(j===door)continue
     const a=PI*j/4,u=x+Math.sin(a)*7,v=z+Math.cos(a)*7
     if(k==='west'){
       box(timber,u,1.56,v,3.2,3.19,1.14,a)
       for(const y of [1,2,3]){
         box(edge,u,y,v,3.26,.124,1.28,a)
         for(const k of [-1,0,1]){
           const U=u+k*Math.cos(a)-.554*Math.sin(a),V=v-k*Math.sin(a)-.554*Math.cos(a)
           box(dark,U,y-.444,V,.839,.702,.09,a)
           if((j+y+k)%3===0){
             drum(stone,U-.204*Math.sin(a),y-.618,V-.204*Math.cos(a),.217,.45)
             drum(edge,U-.217*Math.sin(a),y-.326,V-.217*Math.cos(a),.243,.284)
             for(const s of [-1,1])drum(dark,U-.438*Math.sin(a)+s*.103*Math.cos(a),y-.29,V-.438*Math.cos(a)-s*.103*Math.sin(a),.045,.086)
           }
         }
       }
     }else{
       for(let i=0;i<3;i++){
         const phi=a+2*i*PI/3
         box(timber,u+.39*Math.sin(phi),1.21,v+.39*Math.cos(phi),.14,2.54,.134,phi,-.32)
       }
       drum(brass,u,2.42,v,.34,.31)
       const tube=(col,len,w,r)=>box(col,u+Math.sin(a)*r*.819,2.84+r*.574,v+Math.cos(a)*r*.819,w,w,len,a,-.611)
       tube(slate,3.46,.423,0)
       for(const r of [-1.66,-1.32,-.17,.19,1.3,1.66])tube(brass,.147,.498,r)
       tube(timber,.54,.278,-1.94);tube(brass,.13,.339,-2.19)
       tube('#5fa6af',.047,.386,1.75)
     }
   }
 }
}
function chamber(t,n,detail,sliced=false){
 const {box,window,arch,pier,panel,mat}=t
 const {w,d,zone}=n,x=n.x*20,z=n.z*20
 const round=drums[zone],h=n.f===9?6.4:rise(n.f)-.38
 if(round){
   tower(t,zone,n.f,detail)
   if(detail){
     const landing=all.find(v=>v.f===n.f&&stairTower[v.id.split(':')[1]]===zone)
     if(landing)spiral(t,landing.x*20,landing.z*20,landing.w*.47,n.f)
   }
 }
 else{
   if(sliced)box(shade,x,-.235,z,w,.44,d)
   else box(shade,x,-1.41,z,w,2.78,d)
   box(edge,x,-.38,z,w,.21,d)
   const back=z-d/2+.25
   const bays=Math.max(2,Math.round(w/5.68))
   for(let j=0;j<bays;j++){
     const span=w/bays,u=x-w/2+(j+.5)*span
     const entry=(zone==='court'||n.id==='8:M')&&(j===Math.floor(bays/2)||j===Math.floor((bays-1)/2))
     if(entry){
       arch(u,h*.61,back,span,h*.39)
       for(const s of [-1,1])pier(u+s*(span/2-.2),back,h*.61,.23)
     }else{
       box(stone,u,h/2,back,span,h,.544)
       window(u,back+.29,span*.56,h-.96,0,.682)
       box(edge,u,h,back,span,.16,.79)
     }
   }
   for(const k of [-1,1]){
     const u=x+k*(w/2-.23)
     box(stone,u,1.16,z,.455,2.32,d)
     box(shade,u,2.32,z,.482,.139,d)
     box(edge,u,2.47,z,.522,.17,d)
     for(let j=0;j<3;j++)pier(u,z-d*.477+j*d*.475,j===0?h:2.48,.192)
     if(sliced){box(stone,u,1.2+h*.5,z,.457,h-2.3,d);continue}
     const len=(w-2.2)/2
     box(shade,x+k*(len+2.2)/2,.44,z+d/2-.25,len,.88,.5)
     box(edge,x+k*(len+2.2)/2,.93,z+d/2-.25,len,.142,.55)
   }
 }
 if(!round){
   const cols=Math.max(1,Math.round(w/6)),rows=Math.max(1,Math.round(d/6))
   const W=w/cols,D=d/rows
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)panel(t.tile,'#fff7e1',x+(i+.5-cols/2)*W,-.057,z+(j+.5-rows/2)*D,W,.124,D)
   for(const k of [-1,1]){
     const u=x+k*(w/2-.52)
     for(const y of [.18,1.38,1.54])box(y===1.38?dark:timber,u,y,z,.14,.152,d-.62)
     for(let j=0;j<Math.floor(d/1.1);j++){
       const v=z-d/2+.94+j*1.1
       box(timber,u,.83,v,.128,1.21,.102)
       box(shade,u-k*.013,.819,v+.49,.06,1.07,.86)
     }
   }
   if(n.f===8&&zone!=='hall'){
     for(let j=0;j<3;j++){
       const v=z+(j-1)*(d-.7)/2
       for(const s of [-1,1]){
         const slope=Math.atan2(2.32,w*.5)
         box(timber,x+s*w*.25,3.64,v,Math.hypot(2.32,w*.5),.23,.3,0,0,-s*slope)
         box(brass,x+s*(w/2-.38),2.49,v,.36,.36,.41)
       }
     }
   }
 }
 furnish(t,n,x,z,w-.7,d-.6,detail)
}
// A short piece of the supporting storey is retained under the cut line.
function courses(t,f){
 const {box,window,pier,arch}=t
 for(const [x,z,w,d] of [[-3,.24,128,27],[0,28.85,87,28],[0,44,24,5],[26,-15.5,36,6]]){
   if((f===2||f===3)&&z!==-15.5){
     // Carry the wings around the nave and the hall without filling their voids.
     const low=-11.17
     if(z===28.85)for(const s of [-1,1])box(stone,s*25.75,low/2-.17,z,34.5,10,d)
     if(z===.24)box(stone,-26,low/2-.17,z,82,10,d)
     continue
   }
   box(stone,x,-7,z,w,9.57,d)
   box(shade,x,-1.28,z,w,.59,d)
   box(edge,x,-2.24,z,w,1.04,d)
   for(const y of [-11.72,-10.97,-3.27,-2.58])box(y===-3.27||y===-11.72?shade:edge,x,y,z,w+.67,.45,d+.67)
   const bays=Math.round(w/6.15)
   for(let j=0;j<bays;j++){
     const X=x-w/2+(j+.5)*w/bays
     if(z===28.85&&(Math.abs(X)<12||Math.abs(X)>24))continue
     window(X,z+d/2+.04,2.45,5.53,0,-10.15)
     box(edge,X-w/bays/2,-7.11,z+d/2,.56,8.58,1.09)
   }
 }
}
function passages(t,f){
 const {box,pier,arch,join,panel}=t
 courses(t,f)
 for(const [x,z,w,d,base] of [[-44,-25,39,21,6],[35.3,-20,38.6,14.2,4]]){
   if(f<base)continue
   box(stone,x,-6.3,z,w,10.6,d)
   box(edge,x,-2.78,z,w+.74,.65,d+.74)
   for(let j=-2;j<=2;j++)t.window(x+j*w/5,z+d/2,3.3,5.62,0,-10.61)
 }
 // Front cloisters connect the side towers and the gatehouse.
 for(const side of [-1,1]){
   for(let j=0;j<6;j++){
     const x=side*(10.91+j*5.79)
     for(const z of [33.28,39.81]){
       panel(t.tile,'#fae6bb',x,-.44,z,5.79,.871,6.62)
     }
     if(j===5)continue
     pier(x-2.895*side,42.63,3.25,.31)
     arch(x,3.25,42.63,5.79,2.57)
     box(slate,x,5.82,42.63,5.79,.22,.92)
   }
   pier(side*36.97,42.63,3.25,.31)
 }

 for(let j=-12;j<=8;j++){
   const x=j*6
   panel(t.tile,'#f6e7bd',x,-.555,11,6,1.08,6.2)
   box(shade,x,-1.87,11,6,1.55,6.2)
   if(Math.abs(j)>1){
     pier(x-3,8,3.17,.27)
     arch(x,3.17,8,6,1.74)
   }
 }
 box(dark,-10,-1.25,11,127,2.26,7.62)
 for(const [x,z,w,d] of [[0,14.3,94,2.8],[-23,-2,4,24],[-43,-12,45,4],[36,-31,47,6],[22,-40,5,19],[11.7,-22,6,24],[48,-25,6,36],[11.86,-3,8,22.9],[29,-15.5,38,4.82],[27.4,-24.1,4.93,18],[44,23,5.66,26],[-44,23,5.66,26]]){
   box(stone,x,-1.12,z,w,2.2,d)
 }
 for(const [id,deck] of Object.entries(bridges)){
   const [X,Z]=metres(deck),[U,V]=metres(deck.slice(2)),len=Math.hypot(U-X,V-Z)
   const step=(id==='west'?10:9)/len
   const x=X+(U-X)*step,z=Z+(V-Z)*step,u=U-(U-X)*step,v=V-(V-Z)*step
   const delta=f-(id==='west'?3:6)
   if(delta<0)continue
   t.level(-Math.min(10,delta*5))
   const a=Math.atan2(z-v,u-x)
   join(x,z,u,v,-1,1.91,7,shade)
   const n=deck[4],w=Math.hypot(u-x,v-z)/n
   for(let j=0;j<=n;j++){
     const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
     box(stone,X,-6.89,Z,2.01,10.01,6.73,a)
     if(j<n)for(let s of [-1,1])arch(X+.5*w*Math.cos(a)+s*3.16*Math.sin(a),-6.44,Z-.5*w*Math.sin(a)+s*3.16*Math.cos(a),w,4.91,a)
   }
   join(x,z,u,v,-.14,.27,6.8,edge)
   for(const s of [-1,1]){
     const dx=3*s*Math.sin(a),dz=3*s*Math.cos(a)
     join(x+dx,z+dz,u+dx,v+dz,.62,1.22,.43,stone)
     join(x+dx,z+dz,u+dx,v+dz,1.27,.18,.55,slate)
   }
   t.level(0)
 }
 if(f===1)for(let j=0;j<12;j++)box(edge,0,-j*.27-.27,45+j*.87,14.65,.48,.91)
}
export function rooms(scene,b){
 const group=new T.Group();group.name='castle section';group.scale.setScalar(.05);group.visible=false;scene.add(group)
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const lights=scene.children.filter(o=>o.isPointLight)
 let t=null,backdrop=null,current='',indoor=false,clock=null
 function ensure(){
   if(t)return
   t=workshop(group,b)
   backdrop=new T.Mesh(b.box,b.ink('vellum',()=>({map:texture('section ground',512,512,g=>{
     g.fillStyle='#f2e2bf';g.fillRect(0,0,512,512)
     g.strokeStyle='#97633316';g.lineWidth=1
     for(let j=0;j<512;j+=64){
       g.beginPath();g.moveTo(0,j);g.lineTo(512,j);g.moveTo(j,0);g.lineTo(j,512);g.stroke()
     }
   },13)})))
   const map=backdrop.material.map
   map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(38,38)
   backdrop.scale.set(128,.1,128);backdrop.position.y=-.79;backdrop.receiveShadow=true;backdrop.visible=false;scene.add(backdrop)
 }
 return (f,id,glow,hour,prop="")=>{
   if(f>=0)ensure()
   t?.lamps(glow)
   if(indoor!==(f>=0)){
     indoor=f>=0
     const span=(indoor?9:25)*mapScale
     Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
     sun.shadow.camera.updateProjectionMatrix()
     sun.shadow.normalBias=(indoor?.002:.021)*mapScale;sun.shadow.bias=indoor?-.000017:-.00015
     for(const l of lights)l.visible=!indoor&&l.intensity>0
     group.visible=scene.userData.section=indoor
     if(backdrop)backdrop.visible=indoor
   }
   const key=f+'/'+id+'/'+prop
   if(current===key){clock?.(hour);return false}
   clock=null;current=key
   if(f<0)return true
   t.start()
   const selected=nodes[id],focus=selected?.kind||portals.includes(id)?selected:null
   backdrop.position.y=focus?-.205:f===9?-.216:-1.013
   const include=k=>!focus||focus.id===k
   if(id==='vista'||id==='rearLeaf'){clock=vista(t,b,id==='rearLeaf');clock(hour)}
   else if(portals.includes(id))doorway(t,selected)
   else if(id==='leaf'){
     const drop=dropAt(f)
     backdrop.position.y-=drop/20
     leaf(t,b,f,{chamber,nave,spiral});clock=gateClock(t,b,drop);clock(hour)
   }
   else if(bays[template(id)])sharedBay(t,id,0,0,0,1)
   else if(halls[id])vault(t,b,null,0,0,0,id==='5:A',true)
   else if(['cut','front','rear'].includes(id)){
     backdrop.position.y=-.96
     dollhouse(t,b,id,all,{chamber,nave})
   }else if(focus?.kind==='loft'){
     loft(t,focus,true)
   }else if(f===9){
     for(const n of all.filter(n=>n.f===9&&include(n.id)&&(id!=='trials'||n.id.startsWith('trial')))){
       chamber(t,{...n,w:n.id==='chamber'?38:17,d:14},!!focus)
     }
     for(const [p,q] of edges)if(!focus&&p.f===9&&q.f===9&&(id!=='trials'||p.id.startsWith('trial')))t.join(p.x*20,p.z*20,q.x*20,q.z*20,-.49,.89,4,stone)
   }else{
     if(!focus)passages(t,f)
     if(id.endsWith(':S'))backdrop.position.y=-1.18
     if(f>=1&&f<=3){
       t.level(-lift(f))
       if(include('1:T'))hall(t,hallBay[0],hallBay[1])
       if(include('1:H'))nave(t)
       t.level(0)
       if(f>1&&!focus)for(const s of [-1,1]){
         t.box(edge,s*6.59,-.19,27.6,2.76,.34,25.2)
         t.box(timber,s*5.32,.93,27.6,.132,.145,25.2)
         for(let j=0;j<27;j++)t.drum(shade,s*5.32,.45,15.2+j*.95,.08,.91)
       }
     }
     for(const n of all.filter(n=>n.f===f&&include(n.id))){
       if(n.kind==='room'&&n.id!=='1:H'&&n.id!=='1:T')chamber(t,n,!!focus)
       if(n.kind==='stair'){
         if(n.id.endsWith(':S')){if(focus)stairCut(t,f);else well(t,f)}
         else{
           const k=stairTower[n.id.split(':')[1]]
           if(focus||k==='west'||k==='astronomy'){
             const room=all.find(v=>v.f===f&&v.zone===k)
             if(room){chamber(t,room,true);continue}
             else tower(t,k,f,!!focus)
           }
           spiral(t,n.x*20,n.z*20,n.w*.47,f)
         }
       }
     }
   }
   if(prop)relics(t,prop)
   t.finish();return true
 }
}
