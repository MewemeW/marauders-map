import {stairHeight} from './ramparts'
import {trajectory} from './travel.js'
import * as T from 'three'
import {texture} from './bank'
import {route,roadY} from './grounds'
export function footsteps(scene,b){
 const sole=texture('black ink',128,80,(c)=>{
   c.translate(64,40);c.scale(6.4,6.4)
   c.fillStyle='#130b07'
   for(const d of ['M-3 -2.8 L-3 2.8 Q-9 3.6 -9 0 Q-9 -3.2 -3 -2.8 Z','M-1 -2.3 Q1 -4.2 5 -3.5 C10 -3.3 11 2.7 6 3.8 Q3 4.7 1 2.7 L-1 2 Z'])c.fill(new Path2D(d))
 },0)
 const print=new T.MeshBasicMaterial({map:sole,transparent:true,depthWrite:false})
 // One draw for both the heel and toe of every shoe. Red and green encode ink age and roll.
 print.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',[
     'diffuseColor.a *= vColor.r * (vMapUv.x < 0.4 ? 1.0 : vColor.g);'
   ].join(''))
 }
 const shoes=new T.InstancedMesh(new T.PlaneGeometry(.345,.215),print,12)
 shoes.frustumCulled=false;shoes.name='ink';scene.add(shoes)
 function path(points,height){
   const line=new T.CurvePath()
   for(let i=1;i<points.length;i++)line.add(new T.LineCurve(new T.Vector2(...points[i-1]),new T.Vector2(...points[i])))
   const n=height===roadY?Math.round(line.getLength()/.319):9
   return Array.from({length:n*2},(_,i)=>{
     const r=i<n?i/n:2-i/n,v=line.getPoint(r),d=line.getTangent(r).multiplyScalar(i<n?1:-1)
     const k=i%2?1:-1
     const x=v.x-k*d.y*.092,z=v.y+k*d.x*.092,y=height(x)+(height===roadY?stairHeight(x,z):0)
     const obj=new T.Object3D()
     obj.rotation.order='YZX'
     obj.position.set(x,y+.024,z);obj.rotation.y=-Math.atan2(d.y,d.x)+k*.08
     obj.rotation.x=-Math.PI/2;obj.rotation.z=height!==roadY?0:Math.atan((height(x+.02)-height(x-.02))/.04)*d.x
     obj.updateMatrix()
     return obj
   })
 }
 const paths=[path(route,roadY),path([[3.94,4.1],[1.72,4.1]],x=>-.75+Math.round((x-1.735)/.246)*.086)]
 const centerline=trajectory(route,paths[0].length/(2*3.12))
 let old=-1,stamp=-1
 const ink=new T.Color(),point=new T.Vector3()
 function tick(t,hidden){
   const steps=paths[+hidden],i=Math.floor(t*3.12)%steps.length
   const code=i+1000*Number(hidden)
   const changed=code!==old;old=code
   const phase=t*3.12%1,roll=Math.min(1,Math.max(0,(phase-.09)*3.3)),fresh=changed||stamp!==roll
   if(fresh){
     stamp=roll
     shoes.count=Math.min(steps.length,hidden?6:11,Math.floor(t*3.12)+1)
     for(let j=0;j<shoes.count;j++){
       shoes.setMatrixAt(j,steps[(i-j+steps.length)%steps.length].matrix)
       shoes.setColorAt(j,ink.setRGB(1-.89*(j/shoes.count)**2.7,j===0?roll:1,1))
     }
     shoes.instanceMatrix.needsUpdate=true;shoes.instanceColor.needsUpdate=true
   }
   centerline(t,point)
   return {point,changed,fresh,rolling:roll<1}
 }
 return tick
}
