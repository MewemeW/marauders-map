import * as T from 'three'
import {route} from './site.js'
import {mapScale,soleLength,stepRate} from './scale.js'
import {trajectory} from './travel.js'
export const left=-2.5,right=.45
export const onBridge=x=>x>left&&x<right
export const roadY=x=>onBridge(x)?.09+Math.sin(Math.PI*(x-left)/(right-left))*.395:.09
// Shared tread centres and upper surfaces in paper coordinates.
export const gateHeight=.81
export const gateSteps=Array.from({length:9},(_,i)=>({
 x:-4.83,z:.447+i*.158,y:gateHeight-i*.089+.0535
}))
export const passageSteps=Array.from({length:10},(_,i)=>({
 x:1.735+i*.246,z:4.12,y:-.75+i*.086
}))

export function walkingPaths(){
 // Follow the centre of each stair before joining the printed path.
 const walk=[...gateSteps.map(t=>[t.x,t.z]),...route.slice(2)]
 const line=new T.CurvePath()
 for(let i=1;i<walk.length;i++)line.add(new T.LineCurve(new T.Vector2(...walk[i-1]),new T.Vector2(...walk[i])))
 const landing=gateSteps.length-1,stairsEnd=line.getCurveLengths()[landing-1],length=line.getLength()
 const stride=soleLength*1.38/mapScale
 const obj=new T.Object3D(),centres=[[],[]]
 const n=landing+Math.round((length-stairsEnd)/stride)
 function path(hidden){
   const last=hidden?passageSteps.length-1:n
   return Array.from({length:last*2},(_,i)=>{
     const j=Math.min(i,last*2-i),dir=i<last?1:-1,k=i%2?1:-1
     const tread=hidden?passageSteps[last-j]:gateSteps[j]
     const t=j===n?1:(stairsEnd+(j-landing)*(length-stairsEnd)/(n-landing))/length
     const v=tread?new T.Vector2(tread.x,tread.z):line.getPoint(t)
     const d=(tread?new T.Vector2(hidden?-1:0,hidden?0:1):line.getTangent(t)).multiplyScalar(dir)
     const side=k*.105/mapScale,x=v.x-d.y*side,z=v.y+d.x*side
     const bridge=!tread&&onBridge(x)
     const y=tread?.y??(bridge?roadY(x)-.009:j===n?.062:0)
     const tilt=bridge?Math.atan((roadY(x+.02)-roadY(x-.02))/.04)*d.x:0
     centres[+hidden].push(new T.Vector3(v.x,y+.005,v.y))
     obj.position.set(x,y+.005,z)
     obj.rotation.set(-Math.PI/2,-Math.atan2(d.y,d.x)+k*.08,tilt,'YZX')
     obj.scale.setScalar(1/mapScale)
     obj.updateMatrix()
     return obj.matrix.clone()
   })
 }
 const paths=[path(false),path(true)]
 const centerline=trajectory(walk,n/stepRate)
 return {paths,centerline,centres}
}
