import * as T from 'three'
import {gateSteps} from '../src/steps.js'

// Local staging for the macro shot. Clear the folded rock from the treads
// without editing the atlas, cloning meshes or touching other landforms.
export function clearSteps(scene:T.Scene){
 const m=new T.Matrix4(),v=new T.Vector3(),rocks=[]
 for(const key of ['highland terrace card','schist card']){
   const mesh=scene.getObjectByName(key) as T.InstancedMesh
   rocks.push(mesh)
   const attr=mesh.geometry.attributes.position
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m)
     const e=m.elements,x=e[12],z=e[14]
     if(key.startsWith('highland')&&Math.abs(x+5.35)<.01){
       // Recess the front edge only where it meets the staircase.
       let max=-Infinity
       for(let j=0;j<attr.count;j++)max=Math.max(max,v.fromBufferAttribute(attr,j).applyMatrix4(m).z)
       const ratio=Math.min(1,(.52-z)/(max-z))
       for(const j of [2,6,10])e[j]*=ratio
     }else if(key.startsWith('schist')&&x>-4.83&&x<-3.3){
       let min=Infinity
       for(let j=0;j<attr.count;j++)min=Math.min(min,v.fromBufferAttribute(attr,j).applyMatrix4(m).x)
       e[12]+=Math.max(0,-4.29-min)
     }else continue
     mesh.setMatrixAt(i,m)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
 // From each shoe down to its tread there must be no outcrop.
 for(const {x,y,z} of gateSteps)for(const dx of [-.075,0,.075])for(const dz of [-.057,0,.057]){
   const ray=new T.Raycaster(new T.Vector3(x+dx,2,z+dz),new T.Vector3(0,-1,0),0,2-y)
   if(ray.intersectObjects(rocks,false).length)throw Error('Rock occludes footprint at '+z)
 }
}
