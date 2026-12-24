import test from 'node:test'
import assert from 'node:assert/strict'
import {nodes,path} from '../src/network.js'
import {boat,seat,deck,hullDepth,hullToDeck,plankDepth} from '../src/ferry.js'
import {itinerary,stairway,treadMarks,standing} from '../src/contact.js'
import {flight,spiralFlight} from '../src/treads.js'
import {rise} from '../src/keep.js'

test('船板略嵌入船体，两个上表面保持间距',()=>{
 const top=deck-hullToDeck+hullDepth/2
 assert.ok(top>deck-plankDepth&&top<deck-.01)
})

test('船队全程保持船内座次，靠岸后站在栈桥上',()=>{
 for(let tick=0;tick<=100;tick++){
   const phase=tick/100
   const load=[0,0,0,0]
   for(let i=0;i<13;i++){
     const p=seat(i,phase),b=boat(p.index,phase)
     load[p.index]++
     const x=p.x-b.x,z=p.z-b.z
     assert.equal(p.y,deck)
     assert.ok(Math.abs(x*b.c-z*b.s)<.35&&Math.abs(x*b.s+z*b.c)<.22)
   }
   assert.deepEqual(load,[4,1,4,4])
 }
 assert.ok(boat(0,1).x-boat(0,0).x>3)
 for(let i=0;i<5;i++){
   const {x,y,z}=standing('dock',i,5)
   assert.ok(Math.abs(x+7.85)+.053<.36&&z>5.54&&z<6.81&&y===.185)
 }
 assert.equal(itinerary(path('lake','dock')).runs.length,1)
})

test('每层楼梯往返都逐级落脚，队尾不跨步，踏面高度含地毯与旋梯板厚',()=>{
 for(let f=0;f<8;f++)for(const k of ['S','@A','@N']){
   const n=nodes[f+':'+k],straight=k==='S'
   const model=straight?flight(f):spiralFlight(f,n.w*.47)
   assert.ok(Math.abs(model.at(-1).y-rise(f)-(straight?.062:.083))<1e-7)
   for(const down of [false,true]){
     const steps=stairway(n,down,true)
     let previous
     for(let t=0;t<=200;t++){
       const marks=new Set()
       for(let i=0;i<4;i++){
         const group=treadMarks(steps,i,t/200,4)
         assert.equal(group.length,4)
         for(const p of group){
           const level=Math.round((p.y*20-(straight?.062:.083))*steps.length/rise(f))-1
           const step=model[level]
           assert.ok(Math.abs(p.x*20-step.x-(straight?0:n.x*20))<1e-6)
           assert.ok(Math.abs(p.z*20-step.z-(straight?0:n.z*20))<1e-6)
           assert.ok(!marks.has(level))
           marks.add(level)
         }
         if(!i){
           const y=group[0].y
           if(previous!==undefined){
             assert.ok((y-previous)*(down?-1:1)>=0)
             assert.ok(Math.abs(y-previous)<=rise(f)/steps.length/20+1e-8)
           }
           previous=y
         }
       }
     }
   }
 }
})

test('展示折页只在有承托的分段落墨，避开两个展间之间的空地',()=>{
 const rooms=itinerary(path('4:A','4:B'))
 assert.deepEqual(rooms.runs.map(r=>r.length),[1,1])
 const stairs=itinerary([nodes['4:S']])
 assert.equal(stairs.runs[0].length,flight(4).length)
 assert.ok(stairs.end.y>stairs.start.y)
})

import {disembark,onPier} from '../src/landing.js'
test('四船十三人从自己的座位出发，经过栈桥走到城门石阶',()=>{
 const ends=new Set()
 for(let i=0;i<13;i++){
   assert.deepEqual(onPier(i,0),seat(i,1))
   const {steps}=disembark(i)
   for(const [j,p] of steps.entries()){
     if(!j)continue
     const a=steps[j-1]
     assert.ok(Math.hypot(p.x-a.x,p.z-a.z)<.24)
     if(p.x< -8.26&&p.y<deck)assert.ok(Math.abs(p.z-7.35)<.21)
   }
   const p=onPier(i,1)
   assert.ok(p.x> -6&&p.z<2.9)
   ends.add(p.x+','+p.z)
 }
 assert.equal(ends.size,13)
})

test('从 G 去 1F 只爬一段楼梯，反向也只走同一段',()=>{
 const g=[nodes['1:S']],first=[nodes['2:S']]
 const up=itinerary(g,false,true,{after:2})
 const down=itinerary(g,true,true,{before:2})
 assert.equal(up.runs[0].length,flight(1).length)
 assert.equal(up.end.y,down.start.y)
 assert.equal(up.start.y,down.end.y)
 assert.equal(itinerary(first,false,true,{before:1}).runs[0].length,1)
 assert.equal(itinerary(first,false,true,{after:1}).runs[0].length,1)
})
