import * as T from 'three'
import {ease} from './edit.js'
// Identify movable pieces by their position and dimensions in the existing batches.
export function action(root){
 const m=new T.Matrix4(),rot=new T.Matrix4(),shift=new T.Matrix4()
 let key=-1,pieces=[]
 return (name,p)=>{
  const wing=name==='Keys'
  if(!wing)return false
  if(key!==root.userData.buildId){
    key=root.userData.buildId;pieces=[]
    const centers=Array.from({length:27},(_,j)=>[-39.6+Math.sin(j*2)*5,3.3+Math.sin(j*11)*1.13,-20+Math.sin(j*.7)*4])
    for(const mesh of root.children)for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m)
     const [x,y,z]=m.elements.slice(12,15)
     if(wing){
       const j=centers.findIndex(([a,b,d])=>Math.abs(d-z)<.001&&Math.abs(a-x)<=.44&&Math.abs(b-y)<=.39)
       if(j!==-1)pieces.push({mesh,i,base:m.clone(),j,side:Math.abs(x-centers[j][0])>.4?Math.sign(x-centers[j][0]):0,center:centers[j]})
     }
    }
    if(pieces.length!==135)throw Error(name+' prop count '+pieces.length)
  }
  for(const {mesh,i,base,j,side,center} of pieces){
    if(wing){
      const [x,y,z]=center,a=p*Math.PI*4+j
      const angle=side*.65*Math.sin(a*3)
      m.makeTranslation(x+.44*Math.sin(a*.51),y+.38+.25*Math.cos(a),z+.34*Math.sin(a))
       .multiply(rot.makeRotationZ(angle)).multiply(shift.makeTranslation(-x,-y-.38,-z)).multiply(base)
    }
    mesh.setMatrixAt(i,m);mesh.instanceMatrix.needsUpdate=true
  }
  return true
 }
}
