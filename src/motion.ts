import {boat} from './ferry.js'
import {foldAngle,foldDuration,hingeMatrix,mulAffine} from './spring.js'
import * as T from 'three'
export const clamp=x=>Math.max(0,Math.min(1,x))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function folds(){
 const hinges=[]
 const inv=new T.Matrix4(),rot=new T.Matrix4()
 let maxDelay=0,settled=false,lastSecret=NaN,lastSailing=NaN
 function create(x,y,z,delay,angle=-Math.PI/2,axis='x'){
   const h={x,y,z,delay,angle,axis,dirty:true,matrix:new T.Matrix4(),last:NaN}
   if(delay>maxDelay)maxDelay=delay
   settled=false
   hinges.push(h);return h
 }
 function update(t,secret,focus,cam,sailing=0){
   if(settled&&!focus&&t>=maxDelay+foldDuration&&secret===lastSecret&&sailing===lastSailing)return false
   let dirty=false,allSettled=t>=maxDelay+foldDuration&&!focus
   for(const h of hinges){
     let angle=h.axis==='secret'?h.angle*ease(secret):foldAngle(t-h.delay,h.angle)
     if(h.kind){
       let wanted=0
       if(focus){
         const dx=h.x-focus.x,dz=h.z-focus.z, yaw=Math.atan2(cam.x-focus.x,cam.z-focus.z)
         const along=Math.sin(yaw)*dx+Math.cos(yaw)*dz,lateral=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))
         if(along>.35&&along<3.6&&lateral<h.radius+.25)wanted=1
       }
       h.lean=(h.lean||0)*.78+wanted*.22
       if(Math.abs(h.lean-wanted)<.002)h.lean=wanted
       if(h.lean)allSettled=false
       angle+=h.lean*(h.axis==='z'?1.39:1.43)
     }
     const ferry=h.boat!==undefined
     h.dirty=h.last!==angle||ferry&&sailing!==h.phase
     if(!h.dirty)continue
     dirty=true;h.last=angle
     if(h.axis==='z')rot.makeRotationZ(angle)
     else rot.makeRotationX(angle)
     h.matrix.makeTranslation(h.x,h.y,h.z).multiply(rot).multiply(inv.makeTranslation(-h.x,-h.y,-h.z))
     if(ferry){
       const {x,z,a}=boat(h.boat,sailing)
       h.phase=sailing
       h.matrix.premultiply(rot.makeRotationY(a).setPosition(x,0,z))
     }
   }
   settled=allSettled&&!dirty
   lastSecret=secret;lastSailing=sailing
   return dirty
 }
 return {create,update}
}

type HingeSpec={
 id:string
 delay:number
 from:number
 hy:number
 sx?:number
 sz?:number
 hx?:number
 hz?:number
 kind:'card'
 pitch?:number
 weight?:number
 pan?:number
}

type CapturedBatch={
 mesh:T.InstancedMesh
 count:number
 rest:Float32Array
 hinges:Uint8Array
 maskLo:number
 maskHi:number
}

// Pivot complete architectural units, including their furnishings, in the
// existing instance batches. The terrain stays still, just as on the campus.
export function popUp(root:T.Group,audio?:{unlock():boolean,flap(pitch?:number,weight?:number,pan?:number):void}){
 let active=false,elapsed=0,started=false,capturedBuild=-1
 let specs:HingeSpec[]=[]
 let batches:CapturedBatch[]=[]
 let worldMats:Float32Array[]=[]
 let lastAngles:Float64Array=new Float64Array(0)
 let dirty:Uint8Array=new Uint8Array(0)
 let flapped:Uint8Array=new Uint8Array(0)

 function restore(){
   for(const b of batches){
     const arr=b.mesh.instanceMatrix.array as Float32Array
     if(b.mesh.count===b.count&&arr.length>=b.rest.length){
       arr.set(b.rest,0)
       b.mesh.instanceMatrix.clearUpdateRanges()
       b.mesh.instanceMatrix.addUpdateRange(0,b.count*16)
       b.mesh.instanceMatrix.needsUpdate=true
       b.mesh.boundingSphere=null
     }
   }
   batches=[];capturedBuild=-1
 }

 function capture(){
   specs=root.userData.hinges||[]
   capturedBuild=root.userData.buildId??-1
   batches=[]
   const n=specs.length
   worldMats=Array.from({length:n},()=>new Float32Array(16))
   lastAngles=new Float64Array(n).fill(NaN)
   dirty=new Uint8Array(n)
   flapped=new Uint8Array(n)
   if(n<=1)return
   for(const child of root.children){
     const mesh=child as T.InstancedMesh
     if(!mesh.isInstancedMesh||!mesh.visible||!mesh.count)continue
     const ids=mesh.userData.hinges as number[]|Uint8Array|undefined
     if(!ids)continue
     const count=mesh.count
     const hinges=new Uint8Array(count)
     let maskLo=0,maskHi=0
     for(let i=0;i<count;i++){
       const h=ids[i]|0
       hinges[i]=h
       if(h>0){
         if(h<32)maskLo|=1<<h
         else if(h<64)maskHi|=1<<(h-32)
       }
     }
     if(!maskLo&&!maskHi)continue
     const rest=new Float32Array(count*16)
     rest.set((mesh.instanceMatrix.array as Float32Array).subarray(0,count*16))
     batches.push({mesh,count,rest,hinges,maskLo,maskHi})
   }
 }

 function apply(silent=false){
   if(!active)return false
   const buildId=root.userData.buildId??-1
   if(capturedBuild!==buildId)capture()
   const n=specs.length
   if(n<=1){finish();return false}

   let allSettled=true
   let dirtyLo=0,dirtyHi=0
   dirty.fill(0)
   for(let i=1;i<n;i++){
     const h=specs[i]
     const u=elapsed-h.delay
     if(u<foldDuration)allSettled=false
     const angle=foldAngle(u,h.from)
     if(!silent&&u>=0&&!flapped[i]){
       flapped[i]=1
       if(h.weight&&audio)audio.flap(h.pitch??1,h.weight,h.pan??0)
     }
     if(angle!==lastAngles[i]){
       lastAngles[i]=angle
       dirty[i]=1
       if(i<32)dirtyLo|=1<<i
       else if(i<64)dirtyHi|=1<<(i-32)
       hingeMatrix(worldMats[i],h,angle)
     }
   }

   if(allSettled){finish();return false}
   if(dirtyLo||dirtyHi){
     for(const b of batches){
       if(!(b.maskLo&dirtyLo)&&!(b.maskHi&dirtyHi))continue
       const dst=b.mesh.instanceMatrix.array as Float32Array
       const {rest,hinges,count}=b
       for(let i=0;i<count;i++){
         const h=hinges[i]
         if(!dirty[h])continue
         const off=i<<4
         mulAffine(dst,off,worldMats[h],rest,off)
       }
       b.mesh.instanceMatrix.clearUpdateRanges()
       b.mesh.instanceMatrix.addUpdateRange(0,b.count*16)
       b.mesh.instanceMatrix.needsUpdate=true
     }
   }

   return true
 }

 function finish(){
   if(!active)return
   active=false;started=false;elapsed=0
   restore()
   delete document.body.dataset.rising
 }

 return {
   get active(){return active},
   begin(enableAudio=true){
     finish()
     active=true;started=false;elapsed=0;capturedBuild=-1
     document.body.dataset.rising='true'
     if(enableAudio&&audio)audio.unlock()
   },
   finish,
   step(dt:number){
     if(!active)return false
     if(!started){started=true;elapsed=0}
     else elapsed+=Math.max(0,Math.min(.05,dt))
     return true
   },
   seek(ms:number){
     if(!active){active=true;capturedBuild=-1;document.body.dataset.rising='true'}
     started=true
     elapsed=Math.max(0,ms/1000)
     return apply(true)
   },
   apply
 }
}
