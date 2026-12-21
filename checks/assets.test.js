import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {inspect} from '../src/inspect.js'
test('共享几何只计一次，另存同内容网格及未缓存模拟会被找到',()=>{
 const s=new T.Scene(),g=new T.BoxGeometry(),m=new T.MeshBasicMaterial()
 s.add(new T.InstancedMesh(g,m,8),new T.Mesh(g,m),new T.Mesh(g.clone(),m))
 s.userData.simulation={name:'cloth',complex:true}
 s.userData.modifiers=[{name:'subdivision',levels:4}]
 const r=inspect(s)
 assert.equal(r.instances,8)
 assert.equal(r.triangles,120)
 assert.equal(r.duplicates,1)
 assert.deepEqual(r.uncached,['cloth'])
 assert.deepEqual(r.heavy,['subdivision'])
 g.attributes.position.setX(0,NaN)
 assert.ok(inspect(s).invalid.length)
})
