import * as T from 'three'
import {nodes,edges} from './network.js'
import {drums,hallBay,bridges,metres,lift,bridgeDoor,stairTower} from './keep.js'
import {workshop,stone,edge,shade,dark,brass,slate,red,timber,houses} from './joinery'
import {PI,texture} from './bank'
import {section} from './section'
import {hall} from './greatHall'
import {furnish} from './furnish'
const all=Object.values<any>(nodes)
function spiral(t,x,z,r,f){
 const {box,drum}=t
 drum(dark,x,.026,z,r,.088)
 drum(stone,x,2.66,z,.226,5.32)
 for(let i=0;i<28;i++){
   const a=i*PI/15,y=.1786*(i+1),s=Math.sin(a),c=Math.cos(a)
   box(i%2?edge:stone,x+r*s*.51,y,z+r*c*.51,.211*r,.166,r,a)
   if(i%2===0)drum(dark,x+r*s*.91,y+.442,z+r*c*.91,.055,.873)
   box(timber,x+r*s*.91,y+.936,z+r*c*.91,r*.212,.088,.105,a,0,.39)
 }
 drum(brass,x,5.32,z,.329,.26)
}
function stairs(t){
 const {box,drum,mat}=t
 box(shade,0,-.123,1,12,.24,13)
 for(const s of [-1,1]){
   for(let i=0;i<15;i++){
     const y=(i+1)/6,z=6.6-i*.419
     box(stone,s*2.23,y/2,z,4,y,.427)
     box(edge,s*2.23,y,z,4.03,.064,.438)
     box(red,s*2.23,y+.045,z,2.34,.039,.444)
     for(const x of [s*.26,s*4.2]){
       if(i%2===0)drum(shade,x,y+.51,z,.137,1.08)
       box(timber,x,y+1,z,.206,.18,.467,0,.38)
     }
   }
 }
 box(stone,0,1.25,-.89,9,2.5,2.74)
 mat(red,0,-.89,8,2.24,2.53)
 for(let j=0;j<15;j++){
   const y=2.5+(j+1)/6,z=-2.43-j*.33
   box(stone,0,y/2,z,4.5,y,.337);box(red,0,y+.024,z,2.64,.053,.337)
   for(const k of [-1,1]){
     drum(edge,k*2.16,y+.456,z,.092,.89);box(timber,k*2.16,y+.921,z,.194,.134,.394,0,.47)
   }
 }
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
     pier(x,z,6.2,.496)
     if(j<4){
       arch(x,6.2,z+3.75,7.5,4.86,PI/2)
       if(s>0){
         box(stone,7.67,11.51,z+3.75,.47,6.59,7.5)
         window(7.4,z+3.75,3.68,5.28,-PI/2,8.83)
         pier(7.67,z,10.92,.384)
         arch(7.67,4.83,z+3.75,7.5,3.78,PI/2)
         for(const h of [8.26,8.56,14.51,14.85])box(edge,7.67,h,z+3.75,.81,.21,7.51)
       }else{
         box(stone,-7.67,.68,z+3.75,.66,1.36,7.5)
         box(edge,-7.67,1.41,z+3.75,.81,.14,7.5)
         pier(-7.67,z,1.92,.377)
       }
       banner(x,5.7,z+.38,1.55,4.3,houses[j])
     }
   }
   if(j<3)arch(0,6.2,z,10.42,7.96)
 }
 pier(7.67,45,10.92,.384)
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
 const h=4.93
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
   if(k==='keep'&&c<.19){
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
 if(k==='keep'&&detail)stairs(t)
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
 const round=drums[zone],h=n.f===0?4.38:4.94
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
       arch(u,2.9,back,span,1.93)
       for(const s of [-1,1])pier(u+s*(span/2-.2),back,2.9,.23)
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
     if(sliced){box(stone,u,3.65,z,.457,2.56,d);continue}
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
   if(n.f>=7&&zone!=='hall'){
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
 for(const [x,z,w,d] of [[5.6,.24,103,27],[0,28.85,69.8,28],[0,44,24,5],[26,-15.5,36,6]]){
   if((f===2||f===3)&&z!==-15.5){
     // Carry the wings around the nave and the hall without filling their voids.
     const low=-11.17
     if(z===28.85)for(const s of [-1,1])box(stone,s*21.5,low/2-.17,z,26,10,d)
     if(z===.24)box(stone,-15,low/2-.17,z,60,10,d)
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
 // Front cloisters connect the side towers and the gatehouse.
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const x=side*(10.91+j*5.79)
     for(const z of [33.28,39.81]){
       panel(t.tile,'#fae6bb',x,-.44,z,5.79,.871,6.62)
     }
     if(j===3)continue
     pier(x-2.895*side,42.63,3.25,.31)
     arch(x,3.25,42.63,5.79,2.57)
     box(slate,x,5.82,42.63,5.79,.22,.92)
   }
   pier(side*25.39,42.63,3.25,.31)
 }

 for(let j=-7;j<=8;j++){
   const x=j*6
   panel(t.tile,'#f6e7bd',x,-.555,11,6,1.08,6.2)
   box(shade,x,-1.87,11,6,1.55,6.2)
   if(Math.abs(j)>1){
     pier(x-3,8,3.17,.27)
     arch(x,3.17,8,6,1.74)
   }
 }
 box(dark,0,-1.25,11,93,2.26,7.62)
 for(const [x,z,w,d] of [[0,14.3,70,2.8],[11.86,-3,8,22.9],[29,-15.5,38,4.82],[27.4,-24.1,4.93,18],[37,23,5.66,26],[-37,23,5.66,26]]){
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
 const t=workshop(scene,b)
 const backdrop=new T.Mesh(b.box,b.ink('vellum',()=>({map:texture('section ground',512,512,g=>{
   g.fillStyle='#f2e2bf';g.fillRect(0,0,512,512)
   g.strokeStyle='#97633316';g.lineWidth=1
   for(let j=0;j<512;j+=64){
     g.beginPath();g.moveTo(0,j);g.lineTo(512,j);g.moveTo(j,0);g.lineTo(j,512);g.stroke()
   }
 },13)})))
 const map=backdrop.material.map
 map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(38,38)
 backdrop.scale.set(128,.1,128);backdrop.position.y=-.79;backdrop.receiveShadow=true;scene.add(backdrop)
 t.group.visible=backdrop.visible=false
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const lights=scene.children.filter(o=>o.isPointLight)
 const cursor=new T.Mesh(b.box,b.ink('section index',()=>({color:'#a82812',emissive:0x4b0d04})))
 cursor.visible=false;cursor.scale.set(2.86,.035,.036);cursor.name='storey ribbon';scene.add(cursor)
 let current='',indoor=false
 return (f,id,glow)=>{
   t.lamps(glow)
   if(indoor!==(f>=0)){
     indoor=f>=0
     const span=indoor?6.5:25
     Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
     sun.shadow.camera.updateProjectionMatrix()
     sun.shadow.normalBias=indoor?.002:.021;sun.shadow.bias=indoor?-.000017:-.00015
     for(const l of lights)l.visible=!indoor
     t.group.visible=backdrop.visible=scene.userData.section=indoor
   }
   cursor.visible=id==='cut'
   if(cursor.visible)cursor.position.set(-.635,lift(f)/20-.012,.439)
   const key=cursor.visible?'cut':f+'/'+id
   if(current===key)return false
   current=key
   if(f<0)return true
   t.start()
   const selected=nodes[id],focus=selected?.kind?selected:null
   backdrop.position.y=focus?-.205:f===9?-.216:-.728
   const include=k=>!focus||focus.id===k
   if(id==='cut'){
     backdrop.position.y=-.415
     section(t,all,chamber,stairs)
   }else if(f===9){
     for(const n of all.filter(n=>n.f===9&&include(n.id))){
       chamber(t,{...n,w:n.id==='chamber'?38:17,d:14},!!focus)
     }
     for(const [p,q] of edges)if(!focus&&p.f===9&&q.f===9)t.join(p.x*20,p.z*20,q.x*20,q.z*20,-.49,.89,4,stone)
   }else{
     if(!focus)passages(t,f)
     if(f>=1&&f<=3){
       t.level((1-f)*5)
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
         if(n.id.endsWith(':S'))stairs(t)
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
   t.finish();return true
 }
}
