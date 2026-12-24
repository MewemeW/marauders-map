import {solePath} from './ink'
import {walkingPaths} from './steps.js'
import {soleLength,soleWidth,stepRate} from './scale.js'
import * as T from 'three'
import {texture} from './bank'
export function footsteps(scene,b){
 const sole=texture('black ink',128,80,(c)=>{
   c.translate(64,40);c.scale(6.4,6.4)
   c.fillStyle='#28160cce'
   c.fill(new Path2D(solePath))
   // A little dry paper shows through the stamp.
   c.globalCompositeOperation='destination-out'
   for(let i=1;i<85;i++){
     c.beginPath();c.arc(9*Math.sin(i*47),3.4*Math.cos(i*17),.05+(i%5)*.028,0,Math.PI*2);c.fill()
   }
 },0)
 const print=new T.MeshBasicMaterial({map:sole,transparent:true,depthWrite:false})
 // One draw for both the heel and toe of every shoe. Red and green encode ink age and roll.
 print.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',[
     'diffuseColor.a *= vColor.r * (vMapUv.x < 0.4 ? 1.0 : vColor.g);'
   ].join(''))
 }
 const shoes=new T.InstancedMesh(new T.PlaneGeometry(soleLength,soleWidth),print,12)
 shoes.frustumCulled=false;shoes.name='ink';scene.add(shoes)
 const {paths,centerline,centres}=walkingPaths(),label=new T.Vector3()
 let old=NaN,stamp=-1
 const ink=new T.Color(),point=new T.Vector3()
 function tick(t,hidden){
   const steps=paths[+hidden],i=Math.floor(t*stepRate)%steps.length
   const code=hidden?~i:i
   const changed=code!==old;old=code
   const phase=t*stepRate%1,roll=Math.min(1,phase*2.9)
   const fresh=changed||stamp!==phase
   if(fresh){
     stamp=phase
     shoes.count=Math.min(steps.length,hidden?6:11,Math.floor(t*stepRate)+1)
     for(let j=0;j<shoes.count;j++){
       if(changed)shoes.setMatrixAt(j,steps[(i-j+steps.length)%steps.length])
       const fade=1-((j+phase)/(hidden?6:11))**2
       shoes.setColorAt(j,ink.setRGB(fade*(j?1:Math.min(1,.1+phase*5)),j?1:roll,1))
     }
     if(changed)shoes.instanceMatrix.needsUpdate=true
     shoes.instanceColor.needsUpdate=true
   }
   centerline(t,point)
   const line=centres[+hidden]
   label.copy(line[i]).lerp(line[(i+1)%line.length],phase)
   return {point,label,line,changed,fresh,rolling:roll<1,steps,index:i,phase,total:Math.floor(t*stepRate)+1}
 }
 return tick
}
