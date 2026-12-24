import test from 'node:test'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {walkingPaths,gateSteps,passageSteps,onBridge,roadY} from '../src/steps.js'
import {soleLength,soleWidth,mapScale,stepRate,inkScale} from '../src/scale.js'

const {paths:[outside,secret],centerline}=walkingPaths()
test('城门九阶和密道十阶的墨印四角均在各自踏板内，往返不跨阶',()=>{
 for(const [path,stairs,axis,depth] of [[outside,gateSteps,'z',.158],[secret,passageSteps.slice().reverse(),'x',.246]]){
   stairs.forEach((step,i)=>{
     for(const j of [i,(path.length-i)%path.length]){
       const matrix=path[j]
       for(const u of [-1,1])for(const v of [-1,1]){
         const p=new Vector3(u*soleLength/2,v*soleWidth/2,0).applyMatrix4(matrix)
         assert.ok(Math.abs(p[axis]-step[axis])<depth/2)
         assert.ok(p.y>step.y&&p.y-step.y<.01)
       }
     }
   })
 }
})
test('步迹跟随拱桥，镜头始终跟随中线，鞋印保留原尺寸',()=>{
 let count=0
 for(const [i,m] of outside.entries()){
   const p=new Vector3().setFromMatrixPosition(m)
   const c=centerline(i/stepRate)
   assert.ok(Math.hypot(c.x-p.x,c.z-p.z)<.16)
   assert.ok(Math.abs(new Vector3().setFromMatrixScale(m).x*mapScale-1)<1e-8)
   if(onBridge(p.x)){
     assert.ok(Math.abs(p.y-roadY(p.x))<.01)
     count++
   }
 }
 assert.ok(count>=34)
})
test('缩放时行迹与室内墨印控制在可读范围内',()=>{
 for(const phone of [false,true]){
   const sizes=[8,55,120,800].map(n=>18*inkScale(n,phone))
   assert.ok(sizes[0]>=(phone?9:10)&&sizes.at(-1)<=(phone?12.5:15))
   assert.ok(sizes[0]<sizes[2]&&sizes[2]<=sizes[3])
 }
})

test('全景、跟拍、室内和编年史的投影与放大后的模型在横竖屏对齐',async()=>{
 const {outputFiles}=await build({entryPoints:['src/camera.ts'],bundle:true,format:'esm',write:false,minify:true})
 const {lens,views}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const c=lens()
 views.page=[-.24,1.36,-.06,17.05,10.95,.551,-.258]
 views.memory=[0,.16,0,1.32,1.02,.56,-.23]
 try{
   for(const [w,h] of [[1280,800],[390,844]]){
     globalThis.innerWidth=w;globalThis.innerHeight=h
     for(const mode of ['explore','home','castle','secret','follow','page','memory']){
       c.reset(mode);c.aim(mode,centerline(11),true)
       c.slide(42,-28);c.spin(.14);c.magnify(1.7);c.aim(mode,centerline(11),true)
       for(const p of [new Vector3(-4.83,.81,.447),new Vector3(.7,2.5,-1)]){
         const paper=p.clone().project(c.camera)
         const model=p.clone().multiplyScalar(mapScale).project(c.view)
         assert.ok(paper.distanceTo(model)<1e-10,mode)
       }
     }
   }
 }finally{
   delete globalThis.innerWidth;delete globalThis.innerHeight
   delete views.page;delete views.memory
 }
})
