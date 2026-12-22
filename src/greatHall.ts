import {stone,edge,shade,dark,timber,brass,slate,red,houses} from './joinery'
import {PI} from './bank'
export function hall(t,X,Z,level=0){
 const {box,panel,drum,pier,arch,window,banner,candle,mat}=t
 const L=38.6,D=14.2,H=21.48,y=-level*5
 // The east dais, north windows and six structural bays share one setting-out line.
 box(shade,X,y-.48,Z,L,.82,D)
 for(let j=0;j<6;j++)for(const side of [-1,1])panel(t.tile,'#fffbef',X+(j-2.5)*L/6,y-.06,Z+side*D/4,L/6,.12,D/2)
 const back=Z-D/2
 box(stone,X,(H+y)*.5,back,L,H-y,.62)
 for(const v of [.19,1.28,9.7,10.1,20.74,21.21])box(v===7.48?shade:edge,X,v,back,L,.19,1)
 for(let j=0;j<6;j++){
   const x=X+(j-2.5)*L/6
   window(x,back+.33,4.24,9.14,0,10.81)
   for(let k of [-1,1])window(x+k*1.18,back+.33,1.88,7.32,0,1.67)
   arch(x,6.19,Z-4.83,L/6,4.22)
   if(j>0&&j<5)banner(x,10.54,Z-4.43,1.97,8.4,houses[j-1])
 }
 for(let j=0;j<=6;j++){
   const x=X+(j-3)*L/6
   pier(x,Z-4.83,6.19,.38)
   pier(x,back+.51,16.94,.31)
   box(edge,x,19.11,back+.43,.43,4.14,.54)
   // Cut the near arcade at its pedestal, retaining the apse and the first portal.
   pier(x,Z+4.83,j===6?6.19:1.37,.35)
   if(j===0||j===6){
     // Retain one complete transverse arch above the two end bays.
     if(!j)pier(x,Z+4.83,6.19,.35)
     arch(x,6.19,Z,9.66,j===0?9.41:7.47,PI/2)
   }
   if(j===6){
     for(const k of [-1,0,1])window(x,Z+k*2.7,2.08,k?11:14,-PI/2,2.56)
   }
 }
 for(const s of [-1,1]){
   box(shade,X,.34,Z+s*D/2,L,.68,.41);box(edge,X,.74,Z+s*D/2,L,.16,.57)
 }
 if(level)return
 mat(red,X-2,Z,33,1.61)
 for(const s of [-1,1])for(let row=0;row<2;row++){
   const z=Z+s*(1.68+row*1.99)
   box(dark,X-1,.716,z,29.6,.127,.86)
   box(timber,X-1,.792,z,29.56,.043,.832)
   box(brass,X-1,.818,z,29.6,.018,.12)
   for(const k of [-1,1]){
     box(timber,X-1,.448,z+k*.765,29.2,.127,.325)
     for(let i=0;i<10;i++){
       const x=X-14.5+i*3
       box(dark,x,.33,z+k*.27,.127,.66,.137)
       box(dark,x,.219,z+k*.772,.12,.437,.24)
     }
     for(let i=0;i<23;i++){
       const x=X-14.8+i*1.24
       drum('#ffe4a4',x,.841,z+k*.236,.164,.055)
       drum(brass,x+.321,.929,z+k*.219,.071,.21)
     }
   }
   for(let i=0;i<8;i++){
     const x=X-13.88+i*3.68
     candle(x,.85,z,.64)
     candle(x+.21,3.12+Math.sin(i+row*2+s)*.78,z+.32,.53)
   }
 }
 for(let j=0;j<4;j++)box(j%2?stone:edge,X+16.74+j*.175,.09+j*.171,Z,5.12-j*.35,.18,9.19)
 mat(red,X+17.13,Z,3.15,8.51,.717)
 box(timber,X+16.54,1.48,Z,.88,.159,8)
 for(let i=-3;i<=3;i++){
   const z=Z+i*1.047
   box(dark,X+17.4,1.28,z,.67,1.2,.65)
   box(timber,X+17.76,1.94,z,.146,i===0?2.51:1.82,.71)
   box(red,X+17.67,2.18,z,.06,1.04,.51)
   candle(X+16.49,1.57,z,.61)
 }
}
