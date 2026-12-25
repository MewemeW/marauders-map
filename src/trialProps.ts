import * as T from 'three'
export function chessman(t,j,k,x,z){
 const c=k<2?'#402126':'#ffe2b2',trim=k<2?'#cb8644':'#a76536'
 const pawn=k===1||k===6, h=pawn?.96:1.29
 const active=j===3&&k===6
 const pieces=[]
 function remember(mesh){
   if(!active)return
   const index=mesh.count-1,base=new T.Matrix4()
   mesh.getMatrixAt(index,base)
   pieces.push({mesh,index,base})
 }
 const ball=(...args)=>remember(t.ball(...args)),drum=(...args)=>remember(t.drum(...args)),box=t.box
 drum(c,x,.276,z,.392,.164)
 drum(trim,x,.38,z,.35,.052)
 drum(c,x,.465,z,.308,.14)
 drum(c,x,(h+.5)/2,z,.186,h-.5)
 drum(trim,x,h-.12,z,.232,.066)
 drum(c,x,h,z,.302,.112)
 if(pawn)ball(c,x,h+.244,z,.243)
 else if(j===0||j===7){
  drum(c,x,h+.212,z,.298,.34)
  for(let n=0;n<6;n++)box(c,x+.24*Math.sin(n*Math.PI/3),h+.443,z+.24*Math.cos(n*Math.PI/3),.13,.143,.116)
 }else if(j===1||j===6){
   box(c,x,h+.24,z,.39,.58,.31,0,-.29);box(c,x,h+.49,z+.11,.33,.285,.58,0,.32)
 }else{
  ball(c,x,h+.253,z,.233,.51)
  drum(trim,x,h+.485,z,.262,.094)
  if(j===4){box(c,x,h+.69,z,.11,.42,.106);box(c,x,h+.706,z,.33,.09,.106)}
  else ball(c,x,h+.603,z,.108)
 }
 if(active){
   // Store references to the seven instances only for the lifetime of this layout.
   const pivot=new T.Matrix4(),rot=new T.Matrix4(),tmp=new T.Matrix4()
   const origin=new T.Matrix4().makeTranslation(-x,-.19,-z)
   let slide=0,angle=0
   t.group.userData.playPawn=(advance,fall)=>{
     const a=fall*Math.PI/2
     if(advance===slide&&angle===a)return false
     slide=advance;angle=a
     pivot.makeTranslation(x,.19+.392*Math.sin(a),z-2.04*advance)
       .multiply(rot.makeRotationZ(a)).multiply(origin)
     for(const {mesh,index,base} of pieces){
       mesh.setMatrixAt(index,tmp.multiplyMatrices(pivot,base))
       mesh.instanceMatrix.addUpdateRange(index*16,16)
       mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null
     }
     return true
   }
   t.group.userData.pawnPose=()=>{
     const {mesh,index}=pieces[0]
     mesh.getMatrixAt(index,tmp)
     return [tmp.elements[14],tmp.elements[0],pieces.length]
   }
 }
}
// A flat table, two rings of triangular facets and a pointed back.
// Duplicate the edges to keep the folds sharp and tint each face separately.
function brilliant(){
 const positions=[],colors=[]
 const ring=(radius,depth,turn)=>Array.from({length:8},(_,i)=>{
   const theta=i*Math.PI/4+turn
   return [radius*Math.cos(theta),radius*Math.sin(theta),depth]
 })
 const outer=ring(.5,0,0),inner=ring(.257,.285,Math.PI/8)
 function face(a,b,c,hex){
   const color=new T.Color(hex)
   positions.push(...a,...b,...c)
   for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
 }
 const facets=[0xea2033,0xff8576,0xffeee0,0xf43236,0x9e0824,0xd41627,0xff5043,0xab0324]
 const edges=[0x99001a,0xff5352,0xfd3044,0xc3071a,0xf13642,0x74001e,0xb00921,0xff2637]
 for(let i=0;i<8;i++){
   const j=(i+1)%8
   face(outer[i],outer[j],inner[i],edges[i])
   face(inner[i],outer[j],inner[j],facets[i])
   face(inner[i],inner[j],[0,0,.285],0xd40826)
   face(outer[j],outer[i],[0,0,-.43],0x800725)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals()
 return shape
}
export function jewel(t,x,z){
 const g=t.geo('stone facets',brilliant)
 const foil=t.ink('ruby foil',()=>({vertexColors:true,roughness:.19,metalness:.11,emissive:0xffffff,emissiveIntensity:.57}))
 foil.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
     'totalEmissiveRadiance *= diffuseColor.rgb;')
 }
 t.part(g,foil,'#ffffff',x,1.4,z+1.065,1.06,1.35,.93,-.16,-.12,.20)
}
