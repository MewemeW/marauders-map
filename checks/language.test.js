import assert from 'node:assert/strict'
import test from 'node:test'
import {translate} from '../src/language.js'
import {nodes,path,passages,titles} from '../src/network.js'
import {events} from '../src/chronicle.js'
import {castAt} from '../src/signatories.js'
import {itinerary} from '../src/contact.js'
const places=Object.values(nodes).filter(n=>n.title)

test('中英文界面涵盖地点、章节、正文、关联场景和签名',()=>{
 const phrases=[...titles,...places.map(n=>n.title),...passages.flatMap(p=>p.slice(2))]
 for(const e of events){
   phrases.push(e.title,e.chapter,e.text,e.date,...castAt(e,false))
   if(e.other)phrases.push(e.aside,...castAt(e,true))
 }
 for(const label of phrases){
   const translation=translate(label)
   assert.ok(translation?.trim(),label)
   assert.doesNotMatch(translation,/\p{Script=Han}/u,label)
 }
})

test('掠夺者可从城门往返每个已命名地点，分段落点有效',()=>{
 for(const n of places){
   for(const [a,b] of [['castle',n.id],[n.id,'castle']]){
     const route=path(a,b,true)
     assert.equal(route.at(-1)?.id,b)
     const legs=[]
     for(const item of route){
       if(legs.at(-1)?.[0].f!==item.f)legs.push([])
       legs.at(-1).push(item)
     }
     for(const part of legs){
       const trip=itinerary(part,false,part.length===1&&part[0].kind==='stair')
       assert.ok(trip.runs.length,n.id)
       for(const p of trip.runs.flat())assert.ok([p.x,p.y,p.z].every(Number.isFinite),n.id)
     }
   }
 }
})
