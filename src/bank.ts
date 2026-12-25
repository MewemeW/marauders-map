import * as T from 'three'
export const PI=Math.PI
export function random(seed=91){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
let grainCache:[HTMLCanvasElement,HTMLCanvasElement]|null=null
function grainTiles(){
 if(grainCache)return grainCache
 const n=256,rand=random(91)
 const make=()=>Object.assign(document.createElement('canvas'),{width:n,height:n})
 const pos=make(),neg=make()
 const pg=pos.getContext('2d')!,ng=neg.getContext('2d')!
 const pi=pg.createImageData(n,n),ni=ng.createImageData(n,n)
 const pa=pi.data,na=ni.data
 for(let i=0;i<pa.length;i+=4){
   const v=rand()+rand()-1
   if(v>0){pa[i]=pa[i+1]=pa[i+2]=255;pa[i+3]=Math.round(v*255)}
   else if(v<0){na[i]=na[i+1]=na[i+2]=255;na[i+3]=Math.round(-v*255)}
 }
 pg.putImageData(pi,0,0);ng.putImageData(ni,0,0)
 return grainCache=[pos,neg]
}
export function texture(name,w,h,paint,grain=12,subscribe=null,preserveAlpha=false){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',preserveAlpha?{willReadFrequently:true}:undefined)!
 let seed=0
 for(let i=0;i<name.length;i++)seed=(seed*31+name.charCodeAt(i))|0
 const ox=seed&255,oy=(seed>>>8)&255
 function redraw(){
   g.save()
   paint(g,w,h)
   g.restore()
   if(!grain)return
   if(preserveAlpha){
     const im=g.getImageData(0,0,w,h), a=im.data,rand=random()
     for(let i=0;i<a.length;i+=4){
      const n=(rand()+rand()-1)*grain
      a[i]+=n;a[i+1]+=n;a[i+2]+=n
     }
     g.putImageData(im,0,0)
     return
   }
   const [pos,neg]=grainTiles(),alpha=Math.min(1,grain/255)
   g.save()
   g.translate(ox,oy)
   g.globalCompositeOperation='lighter'
   g.globalAlpha=alpha
   g.fillStyle=g.createPattern(pos,'repeat')!
   g.fillRect(-ox,-oy,w,h)
   g.globalCompositeOperation='difference'
   g.globalAlpha=1
   g.fillStyle='#fff'
   g.fillRect(-ox,-oy,w,h)
   g.globalCompositeOperation='lighter'
   g.globalAlpha=alpha
   g.fillStyle=g.createPattern(neg,'repeat')!
   g.fillRect(-ox,-oy,w,h)
   g.globalCompositeOperation='difference'
   g.globalAlpha=1
   g.fillStyle='#fff'
   g.fillRect(-ox,-oy,w,h)
   g.restore()
 }
 redraw()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.name=name;t.anisotropy=4
 if(subscribe)subscribe(()=>{redraw();t.needsUpdate=true})
 return t
}
export function cut(points:number[][],thickness=.024){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 const a=Math.min(...xs),b=Math.min(...ys),w=Math.max(...xs)-a,h=Math.max(...ys)-b
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false})
 g.translate(0,0,-thickness/2)
 const {position,uv,normal}=g.attributes
 const edge=new Float32Array(position.count)
 for(let i=0;i<position.count;i++){
   const front=Math.abs(normal.getZ(i))>.9
   edge[i]=front?0:1
   uv.setXY(i,front?(position.getX(i)-a)/w:0,front?(position.getY(i)-b)/h:0)
 }
 g.setAttribute('cutRim',new T.BufferAttribute(edge,1))
 g.clearGroups()
 return g
}
export function bank(scene:T.Scene){
 const geo=new Map(),mat=new Map(),sets=new Map(),white=new T.Color('white')
 const box=new T.BoxGeometry(1,1,1)
 function shape(id,f){if(!geo.has(id)){let g=f();g.name=id;geo.set(id,g)}return geo.get(id)}
 function ink(id,fn){
   if(!mat.has(id)){
     const m=new T.MeshStandardMaterial({roughness:1,...fn()})
     m.name=id;mat.set(id,m)
   }
   return mat.get(id)
 }
 box.setAttribute('cutRim',new T.BufferAttribute(new Float32Array(box.attributes.position.count),1))
 const paper=ink('card',()=>({}))
 let frame=null,castle=false
 function inset(cx,cz,x,z,s,draw){
   frame=new T.Matrix4().makeScale(s,s,s).setPosition(x-cx*s,0,z-cz*s)
   draw();frame=null
 }
 function add(g,m,color,x,y,z,w,h,d,ry=0,rx=0,rz=0,hinge=null){
   y+=hinge?.lift||0
   const k=g.uuid+m.uuid
   if(!sets.has(k))sets.set(k,{g,m,items:[]})
   const local=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d))
   if(frame)local.premultiply(frame)
   sets.get(k).items.push({castle,local,color:color===null?white:new T.Color(color),hinge})
 }
 function block(color,x,y,z,w,h,d,ry=0,rx=0,rz=0,hinge=null){add(box,paper,color,x,y,z,w,h,d,ry,rx,rz,hinge)}
 const dynamic=[],tmp=new T.Matrix4()
 const noShadow=new Set(['bank 0','bank 1','bank 2','lake edge','market square','lily','willow leaf'])
 function assemble(){
   for(const {g,m,items} of sets.values()){
     if(g.hasAttribute('cutRim')&&!m.userData.edged){
       m.userData.edged=true
       m.onBeforeCompile=program=>{
         program.vertexShader='attribute float cutRim; varying float rim;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrim = cutRim;')
         program.fragmentShader='varying float rim;\n'+program.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.75,.46),rim*.85);')
       }
     }
     const mesh=new T.InstancedMesh(g,m,items.length)
     mesh.name=g.name+' '+m.name
     mesh.castShadow=!noShadow.has(g.name)&&m.name!=='striped turf'&&m.name!=='celestial wheel'
     mesh.receiveShadow=true
     if(items.some(o=>o.castle))mesh.userData.castle=Uint8Array.from(items,o=>Number(o.castle))
     items.forEach(({local,color,hinge},i)=>{
       mesh.setMatrixAt(i,local);mesh.setColorAt(i,color)
       if(hinge)dynamic.push({mesh,i,local,hinge})
     })
     mesh.frustumCulled=false
     scene.add(mesh)
   }
   sets.clear()
 }
 function update(){
   for(const {mesh,i,local,hinge} of dynamic){
     if(!hinge.dirty)continue
     mesh.setMatrixAt(i,tmp.multiplyMatrices(hinge.matrix,local))
     mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null
   }
 }
 return {castle(draw){castle=true;draw();castle=false},inset,shape,ink,add,block,paper,box,assemble,update}
}
