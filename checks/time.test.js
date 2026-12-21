import test from 'node:test'
import assert from 'node:assert/strict'
import {lightingAt, advance, clockFace} from '../src/time.js'
test('夜间过零连续，昼夜暂停时不漂移，钟面与小时一致',()=>{
 assert.equal(advance(23.9,.5,true),0)
 assert.equal(advance(17,10,false),17)
 assert.equal(clockFace(23.9999),'23:59')
 assert.equal(clockFace(24),'00:00')
 assert.ok(Math.abs(lightingAt(23.999).lamps-lightingAt(0).lamps)<.001)
 assert.ok(lightingAt(12).lamps<lightingAt(18).lamps)
 assert.ok(lightingAt(18).lamps<lightingAt(22).lamps)
})
test('日光以侧上方直射为主，保留足够的横向投影',()=>{
 const day=lightingAt(12)
 assert.ok(day.key>day.ambient)
 assert.ok(Math.abs(day.sun[0])/day.sun[1]>.45)
 assert.equal(day.lamps,0)
})
