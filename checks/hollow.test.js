import test from 'node:test'
import assert from 'node:assert/strict'
import {places} from '../src/site.js'
import {standing} from '../src/contact.js'
import {
  HOLLOW_X,HOLLOW_Z,HOLLOW_FLOOR_Y,HOLLOW_TIERS,
  DOME_X,DOME_Z,DOME_R,HOLLOW_STAND,
  hollowPoint,hollowRimPoints,hollowElevation,hollowWalkY
} from '../src/hollowShape.js'

test('蜘蛛谷凹地层级单调下沉且可供步迹平稳上下，落点在蛛网穹顶外',()=>{
  const [,px,pz]=places.hollow
  assert.equal(HOLLOW_X,px)
  assert.equal(HOLLOW_Z,pz)
  assert.ok(HOLLOW_FLOOR_Y<-.35)
  let prev=0
  for(const tier of HOLLOW_TIERS){
    assert.ok(tier.y<prev+.02)
    assert.ok(Math.abs(tier.y-prev)<.21,'Tier drop exceeds step limit')
    prev=tier.y
  }
  assert.ok(Math.abs(HOLLOW_FLOOR_Y-prev)<.21)
  // Rim points surround the hollow cleanly and lie outside the floor depression
  const rim=hollowRimPoints(48,1)
  assert.equal(rim.length,48)
  for(const [x,z] of rim){
    assert.ok(Math.hypot(x-HOLLOW_X,z-HOLLOW_Z)>1.1)
    assert.ok(hollowElevation(x,z)>=HOLLOW_TIERS[0].y-.001)
  }
  // Center dome blocks walking; Marauder standing spot sits on the clear hollow floor
  assert.equal(hollowWalkY(DOME_X,DOME_Z),null)
  const stand=standing('hollow',0,1)
  assert.ok(Math.hypot(stand.x-DOME_X,stand.z-DOME_Z)>DOME_R+.1)
  assert.ok(Math.abs(stand.y-HOLLOW_FLOOR_Y)<.02)
  assert.equal(hollowWalkY(HOLLOW_STAND[0],HOLLOW_STAND[2]),HOLLOW_FLOOR_Y)
  // Sample inward descent from rim to floor along approach angle
  const samples=[1.2,1.0,0.9,0.79,0.68,0.55].map(s=>{
    const [x,z]=hollowPoint(1.5,s)
    return hollowElevation(x,z)
  })
  assert.equal(samples[0],0)
  assert.equal(samples.at(-1),HOLLOW_FLOOR_Y)
  for(let i=1;i<samples.length;i++)assert.ok(Math.abs(samples[i]-samples[i-1])<.21)
})
