import * as T from 'three'
export const clamp=x=>Math.max(0,Math.min(1,x))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function folds(){
 const hinges=[]
 const inv=new T.Matrix4(),rot=new T.Matrix4()
 function create(x,y,z,delay,angle=-Math.PI/2,axis='x'){
   const h={x,y,z,delay,angle,axis,dirty:true,matrix:new T.Matrix4(),last:NaN}
   hinges.push(h);return h
 }
 function update(t,secret){
   let dirty=false
   for(const h of hinges){
     const p=clamp((t-h.delay)/.88)
     const angle=h.axis==='secret'?h.angle*ease(secret):h.angle*((1-p)**3*(1+3*p)-.12*Math.sin(Math.PI*p)**2*Math.sin(2*Math.PI*(p-.42)))
     h.dirty=h.last!==angle
     if(!h.dirty)continue
     dirty=true;h.last=angle
     if(h.axis==='z')rot.makeRotationZ(angle)
     else rot.makeRotationX(angle)
     h.matrix.makeTranslation(h.x,h.y,h.z).multiply(rot).multiply(inv.makeTranslation(-h.x,-h.y,-h.z))
   }
   return dirty
 }
 return {create,update}
}
