import test from 'node:test'
import assert from 'node:assert/strict'
import {trajectory} from '../src/travel.js'
test('镜头保持在路中间，折返和循环的速度连续',()=>{
 const track=trajectory([[0,0],[8,0],[8,4]],12)
 const p=track(2)
 assert.ok(Math.abs(p.x-2)<.001&&p.z===0)
 for(let t=0;t<=24;t+=1/60){
   const a=track(t),b=track(t+.01),c=track(t+.02)
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01001)
   assert.ok(Math.hypot(c.x-2*b.x+a.x,c.z-2*b.z+a.z)<.0005)
 }
})
