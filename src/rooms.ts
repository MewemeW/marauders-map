import {texture} from './bank'
import * as T from 'three'
import {nodes,edges,links,footprint} from './network.js'

// A single reusable tray. Write the active page only. Dimensions are in campus units.
export function rooms(scene,b){
 const tray=new T.InstancedMesh(b.box,b.paper,1600)
 tray.name='cutaway';tray.frustumCulled=false;tray.receiveShadow=tray.castShadow=true
 tray.visible=false;tray.count=0;scene.add(tray)
 const windows=new T.InstancedMesh(b.box,b.ink('tracery'),108)
 windows.name='interior windows';windows.frustumCulled=false;windows.count=0
 const board=new T.Mesh(b.box,b.ink('ruling',()=>({map:texture('marbled index',1024,768,g=>{
   g.fillStyle='#a89761';g.fillRect(0,0,1024,768)
   for(let i=0;i<3;i++){
     g.lineWidth=i===1?2:4;g.strokeStyle=['#74452e','#f4da9b','#715037'][i]
     const v=7+i*6;g.strokeRect(v,v,1024-v*2,768-v*2)
   }
   g.strokeStyle='#e6ca89';g.lineWidth=1.3
   for(let x=36;x<997;x+=28)for(let y=35;y<740;y+=28){
     g.beginPath();g.moveTo(x-2,y);g.lineTo(x+2,y);g.moveTo(x,y-2);g.lineTo(x,y+2);g.stroke()
   }
   g.fillStyle='#5d3821';g.font='bold 19px Georgia';g.textAlign='center'
   g.fillText('✧    H O G W A R T S    ·    A T L A S    ✧',512,63)
   for(const x of [57,967])for(const y of [58,710]){
     g.save();g.translate(x,y)
     for(let k=0;k<8;k++){
       g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,0);g.lineTo(6,-8);g.lineTo(0,-27);g.closePath();g.fill()
     }
     g.restore()
   }
 },33)})))
 board.position.y=.05;board.scale.set(8.76,.06,6.77);board.receiveShadow=true
 board.visible=windows.visible=false;scene.add(windows,board)
 const o=new T.Object3D(),color=new T.Color()
 const oak='#824521',gold='#f1c374',parchment='#ffebbf',stone='#bc9066',green='#536c55',wine='#963629',ink='#354857'
 function box(c,x,y,z,w,h,d,a=0){
   if(tray.count>=tray.instanceMatrix.count)throw Error('Page capacity')
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;o.updateMatrix()
   tray.setColorAt(tray.count,color.set(c));tray.setMatrixAt(tray.count++,o.matrix)
 }
 function room(n){
   const {x,z,title,id}=n
   const hall=id.endsWith(':T'),[w,d]=footprint(n).map(v=>v-.05)
   const trim=/格兰芬多|礼堂|禁廊/.test(title)?wine:/斯莱特林|魔药|盥洗/.test(title)?green:/宿舍|赫奇帕奇|厨房/.test(title)?'#b17627':ink
   box(trim,x,.113,z,w+.05,.081,d+.05)
   box(parchment,x,.16,z,w,.023,d)
   const doors=new Set()
   for(const [to] of links[id]){
     const v=nodes[to]
     if(v.f!==n.f)continue
     const dx=v.x-x,dz=v.z-z
     doors.add(Math.abs(dx)/w>Math.abs(dz)/d?(dx>0?1:3):(dz>0?2:0))
   }
   for(let i=0;i<4;i++){
     const a=i*Math.PI/2,l=i%2?d:w,s=(i%2?w:d)/2
     const h=i===0?.25:i===2?.078:.155
     const wall=(u,y,len,H,c)=>box(c,x+s*Math.sin(a)+u*Math.cos(a),y,z-s*Math.cos(a)+u*Math.sin(a),len,H,.046,-a)
     for(const k of [-1,1]){
       const gap=doors.has(i)?.2:0
       wall(k*(l+gap)/4,.17+h/2,(l-gap)/2,h,stone)
       wall(k*(l+gap)/4,.17+h,(l-gap)/2,.025,parchment)
       if(!i)wall(k*l*.33,.306,.05,.25,trim)
     }
   }
   const put=(c,u,v,W,D,H,Y=.175)=>box(c,x+u,Y+H/2,z+v,W,H,D)
   for(const side of [-1,1]){
     for(let j=0;j<(hall?4:1);j++){
       o.position.set(x+side*(hall?.19+j*.211:.191),.311,z-d/2+.03)
       o.scale.set(hall?.165:.128,.242,.023);o.rotation.y=0;o.updateMatrix()
       windows.setMatrixAt(windows.count++,o.matrix)
     }
     put(trim,side*(w*.5-.016),0,.04,d,.027,.327)
     for(let k=-1;k<=1;k++)put(gold,side*(w*.5-.016),k*.27,.047,.035,.056,.35)
   }
   if(hall){
     for(let i=0;i<4;i++){
       const v=(i-1.5)*.144
       put(oak,-.04,v,1.49,.088,.068)
       put([wine,green,ink,'#c99a26'][i],-.04,v,1.48,.046,.004,.243)
       for(const side of [-1,1]){
         put(oak,-.04,v+side*.056,1.5,.016,.038)
         if(!i)for(let j=0;j<4;j++){
           const X=.19+j*.21
           put([wine,green,ink,'#c99a26'][j],side*X-.094,-.318,.041,.023,.219,.238)
           put(gold,side*X-.094,-.311,.044,.026,.026,.278)
         }
       }
       for(let j=-2;j<=2;j++){
         const Y=.381+.063*Math.sin(i+j*2)
         put(parchment,j*.291,v,.014,.014,.072,Y)
         put(gold,j*.291,v,.011,.011,.021,Y+.072)
       }
       for(let j=-5;j<=5;j++)put(title==='厨房'?'#dc7831':gold,j*.129,v,.045,.054,.031,.243)
     }
     put(trim,.808,0,.101,.53,.12)
   }else if(/病房|医|宿舍|康复/.test(title)){
     for(const i of [-1,1])for(const j of [-1,1]){
       put(trim,i*.2,j*.15,.15,.24,.07);put('#fff8dc',i*.2,j*.21,.14,.083,.04,.245)
     }
   }else if(/书|档案|图表|卷|手稿|参考|目录/.test(title)){
     for(const i of [-1,0,1]){
       put(oak,i*.231,0,.115,.49,.136)
       for(let j=0;j<15;j++){
         const v=j*.03-.21,h=.059+.021*Math.sin(j*i+2*j)
         put([wine,'#bc8827',green,ink][(j+i+1)%4],i*.231,v,.108,.026,h,.311)
         put(gold,i*.231-.03,v,.008,.026,.004,.311+h)
       }
       for(const k of [-1,1])put(oak,i*.231,k*.235,.13,.023,.239)
     }
   }else if(title==='厄里斯魔镜'){
     put(gold,0,0,.34,.094,.487);put('#87b9c5',0,.055,.28,.032,.438)
     for(const k of [-1,1])put(oak,k*.18,0,.041,.124,.56)
   }else if(title==='魔鬼网'){
     for(let i=0;i<14;i++)box(i%2?green:'#7d8b34',x,.19+.012*i,z,.56,.025,.049,i*.71)
   }else if(/魔药|飞钥匙/.test(title)){
     for(let j=0;j<7;j++){
       const u=(j-3)*.095,y=title==='飞钥匙室'?.39+.14*Math.cos(j):.23
       put(ink,u,0,.066,.077,.111,y);put([gold,wine,green][j%3],u,0,.04,.04,.055,y+.11)
       if(title==='飞钥匙室')put(parchment,u,0,.11,.09,.015,y+.091)
     }
     put(oak,0,0,.7,.14,.06)
   }else if(/浴|洗|密室/.test(title)){
     put(gold,0,0,w*.73,.43,.041);put('#4398a1',0,0,w*.66,.385,.018,.217)
     for(const i of [-1,1])put(ink,i*.279,-.204,.071,.06,.13)
   }else if(/芬多|林$|赫奇|校长|教工|休息|镜|肖像/.test(title)){
     put(trim,0,0,.464,.37,.018);put(oak,0,-.235,.24,.103,.202)
     put('#ff9734',0,-.167,.125,.033,.12)
     for(const i of [-1,1])put(wine,i*.21,.06,.12,.291,.093)
   }else if(title==='巨型棋盘'){
     for(let i=0;i<8;i++)for(let j=0;j<8;j++)put((i+j)%2?ink:parchment,(i-3.5)*.068,(j-3.5)*.068,.068,.068,.018)
   }else{
     for(let i of [-1,1])for(let j of [-1,1]){
       put(oak,i*.2,j*.139,.23,.109,.088);put(gold,i*.2,j*.139,.095,.08,.016,.263)
       put(trim,i*.2,j*.139+.089,.089,.058,.069)
     }
   }
 }
 let current=-1
 return (floor)=>{
   if(current===floor)return false
   current=floor;windows.visible=board.visible=tray.visible=floor>=0
   if(floor<0)return true
   windows.count=tray.count=0
   box('#cfad76',0,-.32,0,130,.3,130)
   for(let i=0;i<3;i++)box([oak,gold,green][i],0,-.105+.052*i,0,8.93-i*.061,.055,6.94-i*.061)
   for(const [p,q] of edges){
     if(p.f!==floor||q.f!==floor)continue
     const dx=q.x-p.x,dz=q.z-p.z
     for(let j=0;j<2;j++)box(j?parchment:oak,p.x+dx/2,.07+j*.029,p.z+dz/2,Math.hypot(dx,dz)+.18,.039,.24-j*.04,-Math.atan2(dz,dx))
   }
   for(const n of Object.values<any>(nodes)){
     if(n.f!==floor)continue
     if(n.kind==='room')room(n)
     if(n.kind==='stair'){
       box(ink,n.x,.14,n.z,.48,.05,.5)
       for(let j=0;j<8;j++)box(j%2?gold:parchment,n.x,.17+j*.014,n.z+.177-j*.051,.366,.04,.053)
     }
   }
   windows.instanceMatrix.needsUpdate=tray.instanceColor.needsUpdate=tray.instanceMatrix.needsUpdate=true
   return true
 }
}
