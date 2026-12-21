import * as T from 'three'
export function lens(){
 const camera=new T.OrthographicCamera(-10,10,6,-6,.1,100)
 let pitch=.79,yaw=-.095,zoom=1,targetYaw=yaw,targetZoom=1
 const center=new T.Vector3(0,1,0),goal=center.clone()
 function aim(mode,p,snap=false){
   const aspect=innerWidth/innerHeight
   const scale=mode==='follow'?Math.max(8,5.6*aspect):mode==='secret'?Math.max(6,4*aspect):Math.max(22.8,13.9*aspect)
   goal.set(0,1.94,-.19)
   if(mode==='follow')goal.set(p.x,.7,p.z-.28)
   if(mode==='secret')goal.set(2.85,.02,4.05)
   center.lerp(goal,snap?1:.115)
   zoom+=((1/targetZoom)*scale-zoom)*(snap?1:.145)
   yaw+=(targetYaw-yaw)*(snap?1:.15)
   const w=zoom/2,h=w/aspect
   Object.assign(camera,{left:-w,right:w,top:h,bottom:-h})
   pitch+=((mode==='secret'?1.27:.79)-pitch)*(snap?1:.16)
   const beta=pitch
   camera.position.set(Math.sin(yaw),beta,Math.cos(yaw)).multiplyScalar(33).add(center)
   camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return Math.abs(zoom-scale/targetZoom)+Math.abs(targetYaw-yaw)+center.distanceTo(goal)>.001
 }
 return {camera,aim,reset(){targetYaw=-.095;targetZoom=1},spin(dx){targetYaw+=dx},magnify(k){targetZoom=T.MathUtils.clamp(targetZoom*k,.72,3.2)}}
}
