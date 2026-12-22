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
   if(a.f!==b.f||a.id>=b.id)continue
   const [w,d]=footprint(a),[u,v]=footprint(b)
   assert.ok(Math.abs(a.x-b.x)>=(w+u)/2||Math.abs(a.z-b.z)>=(d+v)/2,a.id+' '+b.id)
 }
})
