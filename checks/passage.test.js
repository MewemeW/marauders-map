import test from 'node:test'
import assert from 'node:assert/strict'
import {nodes,passages,path} from '../src/network.js'
import {passageLegs} from '../src/passage.js'
import {passageSteps} from '../src/steps.js'
import {layers} from '../src/display.js'

test('打人柳严格逐阶下行一次，五条暗道通往登记出口，镜后止步',()=>{
 for(const [a,b] of passages){
   if(!b){assert.throws(()=>passageLegs(a,b));continue}
   const [mouth,route]=passageLegs(a,b)
   const steps=mouth.runs[0],road=route.runs[0]
   if(a==='willow')assert.deepEqual(steps.map(({x,y,z})=>({x,y,z})),[...passageSteps].reverse())
   assert.equal(road.at(-1).x,nodes[b].x)
   assert.equal(road.at(-1).z,nodes[b].z)
   assert.ok(steps.length>=10&&road.length>=2)
   assert.equal(route.f,nodes[b].f)
   assert.ok(path(a,b).length!==2)
 }
})
test('扩建后的教学折页保留房间纸边与塔楼通道',()=>{
 for(const layer of layers)for(const [i,a] of layer.entries())for(const b of layer.slice(i+1)){
   assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2,a.id+' / '+b.id)
 }
})
