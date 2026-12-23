import {test} from 'node:test'
import assert from 'node:assert/strict'
import {events,chapters} from '../src/chronicle.js'
import {bays,layers} from '../src/display.js'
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
