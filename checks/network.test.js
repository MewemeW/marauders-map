import test from 'node:test'
import assert from 'node:assert/strict'
import {nodes,edges,path,passages} from '../src/network.js'
import {places,route} from '../src/site.js'
test('校地与九层无孤点，128 个旧图点位齐全，礼堂叠在厨房正上方',()=>{
 const named=Object.values(nodes).filter(n=>n.title)
 assert.equal(named.filter(n=>n.kind==='room'&&n.f<9&&n.id!=='office').length,128)
 for(const n of named)assert.ok(path('castle',n.id,true).length,n.id)
 assert.equal(edges.filter(e=>e[2]==='stairs').length,8*7)
 for(const axis of ['x','z'])assert.equal(nodes['1:T'][axis],nodes['0:T'][axis])
 assert.deepEqual(route.at(-1),places.hut.slice(1))
 assert.ok((nodes.hut.x-nodes.castle.x)*20>240)
 assert.ok(nodes.pitch.x<nodes.castle.x&&nodes.forest.x>nodes.hut.x&&nodes.lake.z>nodes.castle.z)
})
test('夹页路径双向可查，坍塌和未明线路不可作为捷径',()=>{
 for(const [a,b] of passages){
   if(!b){assert.ok(!edges.some(([u,v])=>[u.id,v.id].includes(a)&&v.f!==u.f));continue}
   assert.deepEqual(path(a,b,true),path(b,a,true).reverse())
   assert.ok(path(a,b,true).length>1)
 }
 assert.equal(path('castle','chamber').length,0)
 assert.equal(path('8:G','inn',true).length,2)
 assert.ok(path('8:G','inn').length>2)
})
import {footprint} from '../src/network.js'
test('立体房间连同纸边不与同层楼梯和房间交叠',()=>{
 const units=Object.values(nodes).filter(n=>n.f>=0&&n.kind)
 for(const a of units)for(const b of units){
   if(a.f!==b.f||a.alt!==b.alt||a.id>=b.id)continue
   const [w,d]=footprint(a),[u,v]=footprint(b)
   assert.ok(Math.abs(a.x-b.x)>=(w+u)/2||Math.abs(a.z-b.z)>=(d+v)/2,a.id+' '+b.id)
 }
})

import {drums,bridges,hallBay,lift,metres,ranges} from '../src/keep.js'
test('剖面与外墙共用塔心、桥位及门厅中轴，跨层楼梯不漂移',()=>{
 for(const [a,b,t] of edges){
   if(t==='stairs'){
     assert.equal(Math.abs(a.f-b.f),1)
     assert.ok(Math.abs(lift(a.f)-lift(b.f))>=6)
     for(const key of ['x','z','w','d'])assert.equal(a[key],b[key])
   }
 }
 const spans=edges.filter(e=>e[2]==='bridge')
 assert.deepEqual(spans.map(([a,b])=>[a.f,b.f,b.zone]),[[3,3,'raven'],[6,6,'east']])
 for(const [a,b] of spans){
   const k=a.f===3?'west':'astronomy'
   const d=bridges[k==='west'?'west':'east']
   assert.deepEqual([a.x*20,a.z*20],drums[k].at)
   assert.ok(Math.abs(d[5]*20-16.2-lift(a.f))<2)
   for(const [id,point] of [[k,d.slice(k==='west'?0:2)],[b.zone,d.slice(k==='west'?2:0)]]){
     const [x,z]=metres(point),{at:[X,Z],r}=drums[id]
     assert.ok(Math.hypot(x-X,z-Z)<r)
   }
 }
 assert.equal(nodes['1:H'].x,metres(ranges.vestibule)[0])
 assert.deepEqual([nodes.office.x*20,nodes.office.z*20],drums.keep.at)
 assert.ok(nodes.office.alt>nodes.lionBed.alt&&path('8:M','office').length===2)
})
test('礼堂和中殿连续挑空两层，厨房和礼堂尺寸一致',()=>{
 const [x,z,w,d]=hallBay
 for(const id of ['0:T','1:T'])assert.deepEqual([nodes[id].w,nodes[id].d],[w,d])
 for(const n of Object.values(nodes).filter(n=>n.kind&&[2,3].includes(n.f))){
   for(const [X,Z,W,D] of [[x,z,w,d],[0,27.5,10.4,25]]){
     assert.ok(Math.abs(n.x*20-X)>=(n.w+W)/2||Math.abs(n.z*20-Z)>=(n.d+D)/2,n.id)
   }
 }
})

import {bridgeDoor,sectionBays} from '../src/keep.js'
test('四个桥门只在桥面所在层打开，东西纵剖保留三层通高礼堂',()=>{
 for(let f=0;f<9;f++){
   const open=Object.keys(drums).filter(k=>bridgeDoor(f,k)>=0)
   assert.deepEqual(open,f===3?['west','raven']:f===6?['astronomy','east']:[])
   if(open.length)assert.equal(Math.abs(bridgeDoor(f,open[0])-bridgeDoor(f,open[1])),4)
   const rooms=Object.values(nodes).filter(n=>n.f===f&&sectionBays(n))
   assert.equal(rooms.length,f<2?4:f<4?3:5)
 }
})
