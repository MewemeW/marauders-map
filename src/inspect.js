// Only run on demand. Count unique buffers separately from submitted triangles.
export function inspect(scene){
 const shapes=new Set(), textures=new Set(), mats=new Set(), buckets=new Map(), buffers=new Set()
 const r={objects:0,meshes:0,triangles:0,instances:0,batches:0,duplicates:0,invalid:[],heavy:[],uncached:[]}
 function check(a,label){
   if(!a||!a.length||a.some(x=>!Number.isFinite(x)))r.invalid.push(label)
   if(a?.buffer) buffers.add(a.buffer)
 }
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
   r.objects++
   const {simulation,modifiers=[]}=o.userData
   if(simulation?.complex&&!simulation.cached)r.uncached.push(simulation.name)
   for(const mod of modifiers)if(mod.expensive||mod.levels>=3||mod.iterations>32)r.heavy.push(mod.name)
   if(!o.isMesh)return
   r.meshes++
   const g=o.geometry, label=o.name||g?.name||o.type
   if(!g?.attributes.position||!o.material){r.invalid.push(label);return}
   if(o.matrixWorld.elements.some(n=>!Number.isFinite(n)))r.invalid.push('Transform '+label)
   const count=o.isInstancedMesh?o.count:1
   if(o.isInstancedMesh){
     r.instances+=count;r.batches++
     check(o.instanceMatrix.array,label)
     if(o.instanceColor)check(o.instanceColor.array,label)
     if(count>o.instanceMatrix.count||count<0)r.invalid.push('Instance capacity '+label)
   }
   const vertices=g.attributes.position.count, n=g.index?.count??vertices
   r.triangles+=count*n/3
   if(!shapes.has(g)){
     shapes.add(g)
     if(n%3||!vertices||g.index?.array.some(i=>i>=vertices))r.invalid.push('Indices '+label)
     const arrays=[...Object.keys(g.attributes).sort().map(k=>g.attributes[k].array)]
     if(g.index)arrays.push(g.index.array)
     for(const a of arrays)check(a,label)
     const key=arrays.map(a=>a?.length).join('/')
     const entries=buckets.get(key)||[]
     if(entries.some(b=>arrays.every((a,i)=>a?.every((v,j)=>v===b[i][j]))))r.duplicates++
     else entries.push(arrays)
     buckets.set(key,entries)
   }
   for(const mat of [o.material].flat()){
     if(mats.has(mat))continue
     mats.add(mat)
     for(const t of [...Object.values(mat),...Object.values(mat.userData)])if(t?.isTexture)textures.add(t)
   }
 })
 r.geometries=shapes.size;r.materials=mats.size
 r.textures=[...textures].map(t=>({name:t.name,width:t.image?.width,height:t.image?.height,mips:t.generateMipmaps}))
 r.bufferBytes=[...buffers].reduce((sum,b)=>sum+b.byteLength,0)
 return r
}
