import * as T from 'three'
export function lens(){
 const camera=new T.OrthographicCamera(-10,10,6,-6,.1,100)
 let pitch=.79,yaw=-.17,zoom=1,targetYaw=yaw,targetZoom=1
 const center=new T.Vector3(0,1,0),goal=center.clone()
 function aim(mode,p,snap=false,dt=1/60){
   const settle=rate=>snap?1:1-Math.exp(-rate*dt)
   const aspect=innerWidth/innerHeight
   const near={castle:[-4.81,2.94,-.51,8.1,6.88,.445],forest:[4.51,1.8,-3.8,7.3,5.12,.76],hut:[4.41,1.31,.13,5.12,4.23,.52]}[mode]
   const scale=near?Math.max(near[3],near[4]*aspect):mode==='follow'?Math.max(8.5,6.23*aspect):mode==='secret'?Math.max(6,4*aspect):Math.max(23.15,14.24*aspect)
   goal.set(0,2.46,-.16)
   if(near)goal.set(near[0],near[1],near[2])
   if(mode==='follow')goal.set(p.x,.7,p.z-.28)
   if(mode==='secret')goal.set(2.85,.02,4.05)
   center.lerp(goal,settle(mode==='follow'?4.7:6))
   zoom+=((1/targetZoom)*scale-zoom)*(settle(5.7))
   yaw+=(targetYaw-yaw)*(settle(7.8))
   const w=zoom/2,h=w/aspect
   Object.assign(camera,{left:-w,right:w,top:h,bottom:-h})
   pitch+=((near?near[5]:mode==='secret'?1.27:.79)-pitch)*(settle(6))
   const beta=pitch
   camera.position.set(Math.sin(yaw),beta,Math.cos(yaw)).multiplyScalar(33).add(center)
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return Math.abs(zoom-scale/targetZoom)+Math.abs(targetYaw-yaw)+center.distanceTo(goal)>.001
 }
 return {camera,aim,reset(mode){targetYaw=mode==='castle'?.31:mode==='hut'?-.27:-.17;targetZoom=1},spin(dx){targetYaw+=dx},magnify(k){targetZoom=T.MathUtils.clamp(targetZoom*k,.72,3.2)}}
}
