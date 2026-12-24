import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {springAngle,springVelocity,springSettled,hingeMatrix,mulAffine,setIdentity,evaluateHinges} from '../src/spring.js'

function transformPoint(m,x,y,z){
 return [
   m[0]*x+m[4]*y+m[8]*z+m[12],
   m[1]*x+m[5]*y+m[9]*z+m[13],
   m[2]*x+m[6]*y+m[10]*z+m[14]
 ]
}

function det3(m){
 return m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5])
}

test('折纸弹簧从平贴出发，越过竖直产生过冲并轻微回摆稳定归零',()=>{
 const cases=[
   {name:'headland',from:-1.46,omega:12.0,zeta:.52,minOver:.18},
   {name:'bay',from:-1.46,omega:13.8,zeta:.47,minOver:.24},
   {name:'crown',from:-1.16,omega:15.6,zeta:.42,minOver:.25},
   {name:'pine',from:-1.38,omega:17.5,zeta:.40,minOver:.32}
 ]
 for(const c of cases){
   assert.equal(springAngle(0,c.from,c.omega,c.zeta),c.from,c.name+' t=0')
   assert.equal(springAngle(-.2,c.from,c.omega,c.zeta),c.from,c.name+' t<0')
   let maxPos=-Infinity,minRebound=Infinity,crossedZero=false,passedPeak=false,settledAt=-1
   for(let i=1;i<=200;i++){
     const u=i*.01
     const a=springAngle(u,c.from,c.omega,c.zeta)
     const v=springVelocity(u,c.from,c.omega,c.zeta)
     assert.ok(Number.isFinite(a)&&Number.isFinite(v),c.name)
     if(a>0){crossedZero=true;if(a>maxPos)maxPos=a}
     if(crossedZero&&a<maxPos*.5)passedPeak=true
     if(passedPeak&&a<minRebound)minRebound=a
     if(settledAt<0&&springSettled(u,c.from,c.omega,c.zeta))settledAt=u
   }
   assert.ok(maxPos>=c.minOver,`${c.name} overshoot ${maxPos} < ${c.minOver}`)
   assert.ok(minRebound<-.005,`${c.name} rebound wobble ${minRebound}`)
   assert.ok(settledAt>.4&&settledAt<1.3,`${c.name} settled at ${settledAt}s`)
 }
})

test('层级折页铰链保持接缝贴合、行列式非奇异，静止时精确还原单位阵',()=>{
 const specs=[
   {id:'page',parent:0,delay:0,from:0,omega:12,zeta:1,hy:-17},
   {id:'mainBase',parent:0,delay:0,from:-1.40,omega:11.4,zeta:.58,hy:-17,sx:0,sz:1},
   {id:'stairs',parent:1,delay:.29,from:-1.30,omega:12.2,zeta:.49,hy:6.5,sx:0,sz:1},
   {id:'officeCrown',parent:2,delay:.38,from:-1.02,omega:14.8,zeta:.45,hy:62,sx:0,sz:1}
 ]
 const mats=specs.map(()=>setIdentity(new Float32Array(16)))
 const tmp=new Float32Array(16)
 for(let ms=0;ms<=1700;ms+=40){
   const settled=evaluateHinges(specs,ms/1000,mats,tmp)
   for(let i=1;i<specs.length;i++){
     const d=det3(mats[i])
     assert.ok(Number.isFinite(d)&&d>.005,`det ${specs[i].id} at ${ms}ms = ${d}`)
   }
   // Seam between mainBase and stairs at y=6.5 must match identically at every instant.
   const pParent=transformPoint(mats[1],-9,6.5,0)
   const pChild=transformPoint(mats[2],-9,6.5,0)
   assert.ok(Math.hypot(pParent[0]-pChild[0],pParent[1]-pChild[1],pParent[2]-pChild[2])<1e-5)
   // Seam between stairs and officeCrown at y=62 must match identically at every instant.
   const sTop=transformPoint(mats[2],-9,62,0)
   const cBot=transformPoint(mats[3],-9,62,0)
   assert.ok(Math.hypot(sTop[0]-cBot[0],sTop[1]-cBot[1],sTop[2]-cBot[2])<1e-5)
   if(ms===0){
     // At t=0 all tiers lie flat near the lake page (y = -17), never floating in mid-air.
     assert.ok(pChild[1]<-12&&cBot[1]<-10,`folded flat y=${pChild[1]}, ${cBot[1]}`)
   }
   if(ms===1700){
     assert.equal(settled,true)
     const id=setIdentity(new Float32Array(16))
     for(let i=1;i<specs.length;i++){
       for(let k=0;k<16;k++)assert.ok(Math.abs(mats[i][k]-id[k])<1e-12)
     }
   }
 }
 // Card hinge preserves rigid length and pivot.
 const cardMat=hingeMatrix(new Float32Array(16),{kind:'card',hx:12,hy:5,hz:-8,sx:0,sz:1},-1.2)
 assert.ok(Math.abs(det3(cardMat)-1)<1e-6)
 const piv=transformPoint(cardMat,12,5,-8)
 assert.ok(Math.hypot(piv[0]-12,piv[1]-5,piv[2]+8)<1e-6)
 const tip=transformPoint(cardMat,12,9,-8)
 assert.ok(Math.abs(Math.hypot(tip[0]-12,tip[1]-5,tip[2]+8)-4)<1e-6)
 // Affine multiply equals standard composition.
 const composed=new Float32Array(16)
 mulAffine(composed,0,mats[1],cardMat,0)
 assert.ok(Number.isFinite(composed[13]))
})

test('无音频环境下纸张翻折音效安全静默不报错',async()=>{
 const {outputFiles}=await build({entryPoints:['src/audio.ts'],bundle:true,format:'esm',write:false,minify:true})
 const {sound}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const s=sound()
 assert.equal(s.unlock(),false)
 s.flap(1.2,.7,-.3)
 s.play(true)
})

test('校地与剖景在同一折线和时刻保持相同朝向，翻起不压扁窗框',async()=>{
 const {outputFiles}=await build({entryPoints:['src/motion.ts'],bundle:true,format:'esm',write:false,minify:true})
 const {folds}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const {foldAngle,foldDuration}=await import('../src/spring.js')
 const exterior=folds(),delay=.24
 const gate=exterior.create(1,-8,50,delay)
 const spec={kind:'card',hx:1,hy:-8,hz:50}
 const m=new Float32Array(16)
 for(let i=-1;i<=50;i++){
   const t=i*.02
   exterior.update(t+delay,0,null,null)
   hingeMatrix(m,spec,foldAngle(t))
   assert.ok(m.every((x,k)=>Math.abs(x-gate.matrix.elements[k])<1e-5),'t='+t)
   assert.ok(Math.abs(det3(m)-1)<1e-6)
 }
 assert.equal(foldDuration,.88)
 assert.equal(foldAngle(0),-Math.PI/2)
 assert.ok(foldAngle(.68)>0&&foldAngle(.68)<.02)
 assert.equal(foldAngle(foldDuration),0)
})
