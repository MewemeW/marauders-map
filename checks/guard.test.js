import test from 'node:test'
import assert from 'node:assert/strict'
import { review } from '../tools/guard.js'
test('块面或贴图损坏必须阻止交付，开销增长进入复核',()=>{
 const base={triangles:5000,textures:[{width:512,height:512}],invalid:[]}
 assert.ok(review({...base,invalid:['mesh: nonfinite']},base).errors.length)
 assert.ok(review({...base,textures:[{width:0,height:512}]},base).errors.length)
 const grown=review({...base,triangles:11000},base)
 assert.equal(grown.errors.length,0)
 assert.ok(grown.warnings.some(x=>x.includes('triangles')))
})
import {pending,digest} from '../tools/guard.js'
import {readFileSync} from 'node:fs'
test('续算跳过完好帧，缺失、损坏和改版帧重新计算',()=>{
 const f=new URL(import.meta.url), h=digest(readFileSync(f))
 const frames=[{file:f,hash:h},{file:f,hash:'wrong'},{file:'missing.png',hash:h}]
 assert.deepEqual(pending(frames),[1,2])
})
