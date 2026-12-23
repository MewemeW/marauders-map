import * as T from 'three'
export const views={
 castle:[-4.66,3.94,-1.87,17.5,13.14,.65,.29],forest:[10,1,-6.3,15,10,.93],hut:[8.33,.51,.24,4.2,3.2,.69,.23],
 pitch:[-16.84,1,-5.55,11,8,1.03,.28],secret:[2.85,.02,4.05,6,4,1.27]
}
export function lens(){
 const camera=new T.OrthographicCamera(-10,10,6,-6,.1,160)
 let pitch=.79,yaw=-.17,zoom=1,targetYaw=yaw,targetZoom=1
 const center=new T.Vector3(),goal=center.clone(),pan=new T.Vector3()
 function aim(mode,p,snap=false,dt=1/60){
   const settle=rate=>snap?1:1-Math.exp(-rate*dt)
   const aspect=innerWidth/innerHeight
   const near=views[mode]|| (mode==='follow'?[p.x,.7,p.z-.28,8.5,6.23,.79]:[0,.38,1.06,46,28.75,1.03])
   const scale=Math.max(near[3],near[4]*aspect)
   goal.set(near[0],near[1],near[2]).add(pan)
   center.lerp(goal,settle(mode==='follow'?4.7:6))
   zoom+=((1/targetZoom)*scale-zoom)*settle(5.7)
   yaw+=(targetYaw-yaw)*settle(7.8)
   const w=zoom/2,h=w/aspect
   const shift=mode==='memory'?h*(innerWidth<660?.18:.155):0
   Object.assign(camera,{left:-w,right:w,top:h-shift,bottom:-h-shift})
   pitch+=(near[5]-pitch)*settle(6)
   camera.position.set(Math.sin(yaw),pitch,Math.cos(yaw)).normalize().multiplyScalar(70).add(center)
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return Math.abs(zoom-scale/targetZoom)+Math.abs(targetYaw-yaw)+Math.abs(pitch-near[5])+center.distanceTo(goal)>.001
 }
 return {camera,aim,save(){return {targetYaw,targetZoom,pan:pan.clone()}},
 reset(mode,pose=null){
   if(pose){targetYaw=pose.targetYaw;targetZoom=pose.targetZoom;pan.copy(pose.pan);return}
   targetYaw=views[mode]?.[6]??(mode==='home'?-.04:-.17);targetZoom=1;pan.set(0,0,0)},
 slide(dx,dy){
   const x=-dx*zoom/innerWidth,z=-dy*zoom/innerWidth*Math.hypot(1,pitch)/pitch
   pan.x+=x*Math.cos(yaw)+z*Math.sin(yaw);pan.z+=z*Math.cos(yaw)-x*Math.sin(yaw)
   pan.clampScalar(-22,22)
 },spin(dx){targetYaw+=dx},magnify(k,x=innerWidth/2,y=innerHeight/2){
   const next=T.MathUtils.clamp(targetZoom*k,.84,10)
   // Hold the paper under the cursor, even across a burst of wheel events.
   if(x!==innerWidth/2||y!==innerHeight/2){
     const scale=Math.max(views.page[3],views.page[4]*innerWidth/innerHeight)
     const step=scale*(1/targetZoom-1/next)/innerWidth
     const u=(x-innerWidth/2)*step,v=(y-innerHeight/2)*step*Math.hypot(1,pitch)/pitch
     pan.x+=u*Math.cos(targetYaw)+v*Math.sin(targetYaw)
     pan.z+=v*Math.cos(targetYaw)-u*Math.sin(targetYaw)
     pan.clampScalar(-22,22)
   }
   targetZoom=next
 }}
}
