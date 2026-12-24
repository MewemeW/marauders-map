import {test} from 'node:test'
import assert from 'node:assert/strict'
import {events,chapters} from '../src/chronicle.js'
import {bays,layers,paperStop} from '../src/display.js'
import {nodes,path} from '../src/network.js'
test('七章与六道关卡有连续可达的地点和有效钟点',()=>{
 assert.equal(chapters.length,7)
 assert.equal(events.length,66)
 assert.deepEqual(events.filter(e=>e.id.startsWith('trial')).map(e=>e.id),Array.from({length:6},(_,i)=>'trial'+i))
 for(const e of events){
   assert.ok(e.hour>=0&&e.hour<24&&nodes[e.id]&&e.title&&e.cast&&e.text)
   for(const n of [e.previous,e.other].filter(Boolean))assert.ok(path(n,e.id,e.id.startsWith('trial')).length,n+' → '+e.id)
 }
})
test('九张折页核对同层房间、楼梯占地和剖景锚点',()=>{
 for(const [f,parts] of layers.entries()){
   for(const n of Object.values(nodes).filter(n=>n.f===f&&['room','loft'].includes(n.kind)))assert.equal(parts.filter(p=>p.id===n.id).length,1,n.id)
   for(const [i,p] of parts.entries()){
     assert.equal(f,nodes[p.id].f)
     if(bays[p.id]){
       assert.equal(p.x,bays[p.id][1])
       assert.equal(p.z+(p.id.endsWith('Bed')?19:0),bays[p.id][3])
     }
     for(const q of parts.slice(i+1))assert.ok(Math.abs(p.x-q.x)*2>=p.w+q.w||Math.abs(p.z-q.z)*2>=p.d+q.d,p.id+' × '+q.id)
   }
 }
})
import {castAt} from '../src/signatories.js'
import {translate} from '../src/language.js'
test('每幕和关联地点都有可书写的角色签名',()=>{
 assert.equal(castAt(events[0]).length,13)
 assert.deepEqual(castAt(events[0]),castAt(events[1]))
 assert.deepEqual(castAt(events[0]).slice(0,5),['哈利·波特','罗恩·韦斯莱','赫敏·格兰杰','纳威·隆巴顿','鲁伯·海格'])
 for(const e of events)for(const branch of e.other?[false,true]:[false]){
   const names=castAt(e,branch)
   assert.ok(names.length>0&&names.length===new Set(names).size)
   for(const name of names)assert.ok(name&&translate(name)!==name,name)
 }
})

test('行迹落在折页房间，寻路节点保留原坐标',()=>{
 for(const layer of layers)for(const bay of layer){
   const n=nodes[bay.id],raw={...n}
   assert.deepEqual(paperStop(n),{x:bay.x/20,y:(bay.y+2)/20,z:bay.z/20})
   assert.deepEqual(n,raw)
 }
 for(const n of Object.values(nodes))assert.ok(Object.values(paperStop(n)).every(Number.isFinite),n.id)
})
