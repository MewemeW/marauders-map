import * as T from 'three'
import {texture,cut,PI} from './bank'
export const stone='#dfc49a',edge='#ffebc0',shade='#9c7a57',dark='#4d3329',timber='#97512f',brass='#dc9b40',slate='#304860',red='#962f28',moss='#385c4d'
export const houses=[red,'#d39732',slate,moss]
const tau=PI*2
function tiles(g,w,h){
 g.fillStyle='#78604b';g.fillRect(0,0,w,h)
 for(let j=0;j<12;j++)for(let i=0;i<12;i++){
   g.fillStyle=['#f0dbae','#e4c798','#ccac81','#efdbb4'][(i+j)%2?2:(j*i)%3]
   g.fillRect(i*32+1,j*32+1,31,31)
   if(!(i%3||j%3)){
     g.save();g.translate(i*32+16,j*32+16);g.rotate(PI/4)
     g.fillStyle='#91563b';g.fillRect(-6,-6,12,12);g.fillStyle='#edcc80';g.fillRect(-3,-3,6,6);g.restore()
   }
 }
}
function damask(g,w,h){
 g.fillStyle='#fff5db';g.fillRect(0,0,w,h)
 g.strokeStyle='#ac8769';g.lineWidth=3
 for(const s of [5,13,26])g.strokeRect(s,s,w-2*s,h-2*s)
 for(let i=0;i<w;i+=32)for(let j=0;j<h;j+=32){
   g.save();g.translate(i+16,j+16);g.rotate(PI/4)
   g.fillStyle=i<32||j<32||i>w-40||j>h-40?'#594637':'#c1a479'
   g.fillRect(-6,-6,12,12);g.restore()
 }
}
function glass(g,w,h){
 g.fillStyle='#493222';g.fillRect(0,0,w,h)
 for(const [x,y,a,b] of [[128,218,112,206],[71,323,46,153],[185,323,46,153]]){
   g.save();g.beginPath();g.moveTo(x-a,y+b);g.lineTo(x-a,y)
   g.quadraticCurveTo(x-a,y-b*.56,x,y-b);g.quadraticCurveTo(x+a,y-b*.56,x+a,y);g.lineTo(x+a,y+b);g.closePath()
   g.lineWidth=16;g.strokeStyle='#d59b53';g.stroke();g.clip()
   g.fillStyle='#4f3029';g.fillRect(x-a,y-b,a*2,2*b)
   for(let i=-6;i<=6;i++)for(let j=-12;j<=12;j++){
     const u=i*32+x+(j%2)*16,v=y+j*21
     g.fillStyle=['#ffe89b','#d87637','#f7c86b','#83acb3','#44647e','#ffdd80'][(Math.abs(i)+Math.abs(j)*7)%6]
     g.beginPath();g.moveTo(u,v-19);g.lineTo(u+14,v);g.lineTo(u,v+19);g.lineTo(u-14,v);g.fill()
   }
   g.restore()
 }
 g.fillStyle='#392722';g.beginPath();g.arc(128,123,56,0,tau);g.fill()
 for(let i=0;i<8;i++){
   g.save();g.translate(128,123);g.rotate(i*PI/4)
   g.beginPath();g.ellipse(0,29,9,20,0,0,tau);g.fillStyle=i%2?'#f4cf69':'#c76238';g.fill();g.restore()
 }
}
function arms(g,w,h){
 g.fillStyle='#fcf4dd';g.fillRect(0,0,w,h)
 for(let i=0;i<12;i++){g.fillStyle=i%2?'#673c2715':'#482c231c';g.fillRect(i*16,0,7,384)}
 g.strokeStyle='#714e32';g.lineWidth=5;g.strokeRect(10,10,w-20,h-20)
 g.fillStyle='#483226';g.textAlign='center';g.font='bold 94px Georgia';g.fillText('H',96,207)
 for(const v of [85,300]){g.font='54px Georgia';g.fillText('✧',96,v)}
}
function ribs(){
 const points=[]
 for(let i=0;i<=20;i++){const x=i/10-1;points.push([x*.5,Math.sqrt(1-(Math.abs(x)*.48+.52)**2)*1.15])}
 for(let i=20;i>=0;i--){const x=i/10-1;points.push([x*.466,Math.sqrt(1-(Math.abs(x)*.48+.52)**2)*1.07])}
 return cut(points,1)
}
// All workshop dimensions are metres. Batches are created on first use and reused across floors.
export function workshop(group:T.Group,b){
 let groupId="",room="",scale=1,offsetY=0,offsetX=0,offsetZ=0,hingeId=0,buildId=0
 const hingeSpecs=[{id:'page'}],hingeByName=new Map([['page',0]])
 const batches=new Map(),obj=new T.Object3D(),color=new T.Color(),palette=new Map<string|number,[number,number,number]>()
 obj.rotation.order='YXZ'
 const rgb=(c:string|number)=>{
   let v=palette.get(c)
   if(!v){color.set(c);v=[color.r,color.g,color.b];palette.set(c,v)}
   return v
 }
 const geo=(name,make)=>b.shape(name,make)
 const round=geo('octagonal drum',()=>new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8))
 const medallion=printDisc()
 function printDisc(){
   return b.ink('rose pavement',()=>({map:texture('compass inlay',512,512,g=>{
     g.translate(256,256)
     const circle=(r,c)=>{g.beginPath();g.arc(0,0,r,0,2*PI);g.fillStyle=c;g.fill()}
     for(const [r,c] of [[384,'#d6b889'],[240,'#85553c'],[231,'#ffdfad'],[223,'#767455'],[200,'#ad7e50'],[194,'#efd7ac']] as const)circle(r,c)
     for(let i=0;i<48;i++){
       g.rotate(PI/24);g.fillStyle='#f8e7bb';g.fillRect(-3,202,6,18)
       if(i%3===0){
         g.beginPath();g.moveTo(0,186);g.lineTo(-11,59);g.lineTo(0,12);g.lineTo(11,59)
         g.fillStyle=i%2?'#bd8755':'#97846a';g.fill()
       }
     }
     circle(64,'#755134');circle(58,'#e8bd6a');circle(40,'#9b6336')
   },27)}))
 }
 const rib=geo('lancet rib',ribs)
 const crown=geo('ogive',()=>cut([[-.5,0],[-.5,.55],[-.43,.704],[-.29,.83],[0,1],[.29,.83],[.43,.704],[.5,.55],[.5,0]],1))
 const flat=geo('pennon',()=>cut([[-.5,.5],[.5,.5],[.5,-.33],[0,-.5],[-.5,-.33]],1))
 const print=(name,w,h,fn)=>b.ink(name,()=>({map:texture(name,w,h,fn,28)}))
 const tile=print('inlaid limestone',384,384,tiles),rug=print('brocade',384,384,damask)
 const lead=print('stained glass',256,512,glass),silk=print('woven arms',192,384,arms)
 lead.emissiveMap=lead.map;lead.emissive.set('#ffbb74')
 // Reuse one warm bounce for all cutaway pieces, independent of the exterior sun.
 const interior=b.ink('candlelit card',()=>({emissive:0xffcd90}))
 interior.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
     'totalEmissiveRadiance *= diffuseColor.rgb;')
 }
 const glow=b.ink('beeswax light',()=>({emissive:0xffad40}))
 const flatGeo=new Set(['inked bank','inlet']),flatMat=new Set(['beeswax light','inlaid limestone','brocade','rose pavement','star atlas'])
 function part(g,m,c,x,y,z,w,h,d,a=0,rx=0,rz=0){
   if(room&&m===b.paper)m=interior
   const key=g.id+'/'+m.id
   let mesh=batches.get(key)
   if(!mesh){
     const capacity=m.name==='ruby foil'?1:m.name==='gate hands'?2:g.name==='rock strata'?1024:g===b.box&&m===interior?4096:g===round&&m===interior?3072:g===b.box&&m===b.paper?36864:g===round&&m===b.paper?16384:g===rib?1280:g===crown||m===tile||m.name==='tracery'||g===orb?1536:512
     mesh=new T.InstancedMesh(g,m,capacity)
     mesh.name='section '+(g.name||'board')+' / '+m.name;mesh.frustumCulled=false
     mesh.castShadow=!flatGeo.has(g.name)&&!flatMat.has(m.name);mesh.receiveShadow=true;mesh.count=0
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
     mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
     mesh.instanceColor.setUsage(T.DynamicDrawUsage)
     group.add(mesh);batches.set(key,mesh)
   }
   const idx=mesh.count
   if(idx>=mesh.instanceMatrix.count)throw Error('Section capacity '+mesh.name)
   const px=x*scale+offsetX,py=y*scale+offsetY,pz=z*scale+offsetZ
   const sx=w*scale,sy=h*scale,sz=d*scale
   if(room||groupId)(mesh.userData.rooms??=[])[idx]=groupId||room
   if(hingeSpecs.length>1)(mesh.userData.hinges??=[])[idx]=hingeId
   const ma=mesh.instanceMatrix.array as Float32Array,off=idx<<4
   if(rx===0&&rz===0){
     if(a===0){
       ma[off]=sx;ma[off+1]=0;ma[off+2]=0;ma[off+3]=0
       ma[off+4]=0;ma[off+5]=sy;ma[off+6]=0;ma[off+7]=0
       ma[off+8]=0;ma[off+9]=0;ma[off+10]=sz;ma[off+11]=0
     }else{
       const ca=Math.cos(a),sa=Math.sin(a)
       ma[off]=ca*sx;ma[off+1]=0;ma[off+2]=-sa*sx;ma[off+3]=0
       ma[off+4]=0;ma[off+5]=sy;ma[off+6]=0;ma[off+7]=0
       ma[off+8]=sa*sz;ma[off+9]=0;ma[off+10]=ca*sz;ma[off+11]=0
     }
     ma[off+12]=px;ma[off+13]=py;ma[off+14]=pz;ma[off+15]=1
   }else{
     obj.position.set(px,py,pz);obj.scale.set(sx,sy,sz);obj.rotation.set(rx,a,rz)
     obj.updateMatrix();obj.matrix.toArray(ma,off)
   }
   const ca=mesh.instanceColor.array as Float32Array,col=rgb(c),co=idx*3
   ca[co]=col[0];ca[co+1]=col[1];ca[co+2]=col[2]
   mesh.count=idx+1
   return mesh
 }
 const box=(c,x,y,z,w,h,d,a=0,rx=0,rz=0)=>part(b.box,b.paper,c,x,y,z,w,h,d,a,rx,rz)
 const drum=(c,x,y,z,r,h)=>part(round,b.paper,c,x,y,z,2*r,h,2*r)
 const panel=(m,c,x,y,z,w,h,d,a=0,rx=0)=>part(b.box,m,c,x,y,z,w,h,d,a,rx)
 function mat(c,x,z,w,d,y=.028){
   panel(rug,c,x,y,z,w,.038,d)
   for(const s of [-1,1]){
     box(brass,x+s*(w/2-.09),y+.021,z,.051,.015,d-.14)
     box(brass,x,y+.021,z+s*(d/2-.09),w-.14,.015,.055)
   }
 }
 function pier(x,z,h,r=.31){
   drum(stone,x,h/2,z,r,h)
   for(const [y,s,H,c] of [[.15,1.64,.3,shade],[.39,1.45,.19,edge],[.57,1.18,.16,stone],[h-.47,1.18,.21,shade],[h-.25,1.42,.21,stone],[h-.075,1.66,.15,edge]] as const)drum(c,x,y,z,s*r,H)
   for(let j=0;j<4;j++)drum(edge,x+Math.sin(j*PI/2)*r,h/2,z+Math.cos(j*PI/2)*r,.21*r,h-.88)
 }
 function arch(x,y,z,w,h,a=0){
   part(rib,b.paper,shade,x,y,z,w,h,.42,a)
   part(rib,b.paper,edge,x,y,z,w*.984,h*.973,.48,a)
   part(rib,b.paper,stone,x,y,z,w*.919,h*.907,.28,a)
   box(brass,x,y+h*.927,z,.235,.34,.53,a)
 }
 function window(x,z,w,h,a=0,y=.7){
   const put=(m,c,offset,W,H,D)=>part(crown,m,c,x+Math.sin(a)*offset,y,z+Math.cos(a)*offset,W,H,D,a)
   put(b.paper,shade,0,w+.37,h+.22,.19);put(b.paper,edge,.055,w+.19,h+.127,.21)
   put(lead,'#fff7e1',.102,w,h,.227)
   box(edge,x,y,z,w+.43,.18,.56,a)
 }
 function banner(x,y,z,w,h,c,a=0){
   part(flat,silk,c,x,y,z,w,h,.05,a)
   box(brass,x,y+h/2,z,w+.43,.084,.1,a)
   for(const k of [-1,1])box(brass,x+k*(w/2-.085)*Math.cos(a),y+h*.05,z-k*(w/2-.085)*Math.sin(a)+.035,.045,h*.86,.045,a)
 }
 function candle(x,y,z,h=.47){
   drum('#fff2c2',x,y+h/2,z,.057,h)
   part(round,glow,'#fff6b5',x,y+h+.082,z,.097,.211,.097)
 }
 function join(x,z,u,v,y,h,d,c){
   box(c,(x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),h,d,Math.atan2(z-v,u-x))
 }
 const orb=geo('turned ornament',()=>new T.SphereGeometry(.5,12,8))
 const ring=geo('brass bezel',()=>new T.TorusGeometry(.475,.025,5,36))
 const ball=(c,x,y,z,r,h=2*r)=>part(orb,b.paper,c,x,y,z,2*r,h,2*r)
 const hoop=(c,x,y,z,d,a=0,p=0)=>part(ring,b.paper,c,x,y,z,d,d,d,a,p)
 return {ink:b.ink,glow,orb,ring,ball,hoop,print,geo,dodec:geo('keep drum',()=>new T.CylinderGeometry(.5,.5,1,12,1,false,PI/12)),medallion,paper:b.paper,part,panel,box,drum,mat,pier,arch,window,banner,candle,join,tile,rug,round,group,
   hinge(id,spec){
     if(hingeByName.has(id))return hingeByName.get(id)!
     const idx=hingeSpecs.length
     if(idx>=64)throw Error('Castle hinge mask capacity exceeded')
     hingeSpecs.push({id,kind:'card',from:-PI/2,...spec})
     hingeByName.set(id,idx)
     return idx
   },
   fold(id){
     hingeId=typeof id==='number'?id:hingeByName.get(id)
     if(hingeId===undefined){
       if(hingeSpecs.length>1)throw Error('Unknown castle hinge '+id)
       hingeId=0 // The same builders also supply the static floor plans.
     }
   },
   tag(id){groupId=id},origin(x,z,s=1,id=""){room=id;scale=s;offsetX=x;offsetZ=z},level(y){offsetY=y},start(){delete group.userData.playPawn;delete group.userData.pawnPose;room=groupId='';scale=1;offsetY=offsetX=offsetZ=0;hingeId=0;hingeSpecs.length=1;hingeByName.clear();hingeByName.set('page',0);for(const m of batches.values()){m.count=0;if(m.userData.rooms)m.userData.rooms.length=0;if(m.userData.hinges)m.userData.hinges.length=0}},
   finish(){
     group.userData.buildId=++buildId
     group.userData.hinges=hingeSpecs.slice()
     for(const m of batches.values()){
       m.visible=m.count>0;m.boundingSphere=null
       if(m.count){
         m.instanceMatrix.clearUpdateRanges()
         m.instanceMatrix.addUpdateRange(0,m.count*16)
         m.instanceMatrix.needsUpdate=true
         m.instanceColor.clearUpdateRanges()
         m.instanceColor.addUpdateRange(0,m.count*3)
         m.instanceColor.needsUpdate=true
       }
     }
   },
   lamps(k){interior.emissiveIntensity=.09+.26*k;lead.emissiveIntensity=.24+k*.95;glow.emissiveIntensity=1+k*2}
 }
}
