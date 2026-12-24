import {Box3,Matrix4} from 'three'

// Build a small floor plan from the current room batches only once per scene.
// Low horizontal surfaces support the shoe. Furniture above them blocks it.
export function roomFloor(scene){
 const solids=[],floor=[],m=new Matrix4()
 for(const mesh of scene.getObjectByName('castle section').children){
   if(!mesh.visible)continue
   const g=mesh.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m)
     const box=new Box3().copy(g.boundingBox).applyMatrix4(m)
     if(box.min.y>1.5||box.max.y<-.03)continue
     if(box.max.y>.205)solids.push(box)
     else if(box.max.y>=-.02)floor.push(box)
   }
 }
 function surface(x,z){
   let y=-Infinity
   for(const {min,max} of floor)if(x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z)y=Math.max(y,max.y)
   return y
 }
 function clear(x,z){
   if(solids.some(({min,max})=>x>=min.x-.26&&x<=max.x+.26&&z>=min.z-.26&&z<=max.z+.26))return null
   const y=surface(x,z)
   if(!Number.isFinite(y))return null
   for(const k of [-1,1])for(const l of [-1,1])if(Math.abs(surface(x+k*.21,z+l*.21)-y)>.11)return null
   return y
 }
 const occupied=[]
 function place(point,strict=true){
   const valid=(x,z)=>{
     if(occupied.some(p=>Math.hypot(p.x-x,p.z-z)<.54))return false
     const y=clear(x,z)
     if(y===null)return false
     occupied.push({x,z})
     return {...point,x:x/20,y:y/20,z:z/20}
   }
   for(let r=0;r<=(strict?20:55);r++)for(let j=0;j<Math.max(1,8*r);j++){
     const a=j*Math.PI/(4*r||1)
     const p=valid(point.x*20+r*.18*Math.cos(a),point.z*20+r*.18*Math.sin(a))
     if(p)return p
   }
   if(!strict)return point
   throw Error('No clear floor at '+JSON.stringify(point))
 }
 // Search for a real approach that fits in the room. Sample between
 // strides as well as at the landings to reject thin walls and furniture.
 function step(p,x,z){
   const y=clear(x*20,z*20)
   if(y===null||Math.abs(y/20-p.y)>.006)return null
   return {...p,x,y:y/20,z}
 }
 function approach(p,index=0,visible=()=>true){
   let best=[p]
   for(const k of [0,2,-2,4,1,-1,3,-3]){
     const a=Math.atan2(p.dz,p.dx)+k*Math.PI/4
     const dx=Math.cos(a),dz=Math.sin(a)
     const steps=[{...p,dx,dz}]
     const limit=10+index%4
     for(let j=1;j<=limit*4;j++){
       const x=p.x-dx*.006*j,z=p.z-dz*.006*j
       if(occupied.some(o=>Math.hypot(o.x-p.x*20,o.z-p.z*20)>.01&&Math.hypot(o.x-x*20,o.z-z*20)<.46))break
       const next=step(steps.at(-1),x,z)
       if(!next||!visible(next))break
       if(j%4===0)steps.push(next)
     }
     if(steps.length>best.length)best=steps
     if(best.length>limit)break
   }
   return best.reverse()
 }
 return {place,approach,step}
}
