import {brass,dark,edge,shade,stone,timber,slate} from './joinery'

// Small register entries with no room outline have their own doorway instead
// of loading an entire unrelated floor around the survey coordinate.
export function doorway(t,n){
 const {x,z,id}=n
 t.origin(x*20,z*20,1,id)
 const {box,drum,ball,arch,pier,window}=t
 t.panel(t.tile,edge,0,-.19,0,13,.38,10)
 box(stone,0,4,-4.86,13,8,.43)
 for(const k of [-1,1]){
   window(k*4.4,-4.53,2.62,6.19)
   pier(k*2.43,-4.12,5,.36)
   pier(k*6,-4.12,5,.35)
   arch(k*4.21,5,-4.12,3.46,2.61)
   t.candle(k*2.75,1.43,-3.13,1.13)
   drum(shade,k*2.75,.71,-3.13,.51,1.42)
 }
 arch(0,5,-4.13,4.91,2.86)
 if(id==='4:d'){
   box(slate,0,2.53,-4.37,4.1,5.09,.21)
   drum(shade,0,.22,-2.63,1.74,.44)
   drum(stone,0,.51,-2.63,1.58,.15)
   ball(shade,0,2.71,-2.69,1.42,4.76)
   ball(stone,-.45,4.63,-2.41,.88,1.81)
   ball(dark,-.51,4.77,-1.61,.24)
   ball(edge,-.52,4.79,-1.425,.09)
   box(stone,-.5,4.42,-1.42,.25,.64,.73,0,.37)
   for(let i=0;i<5;i++)box(i%2?shade:stone,-1.55+i*.192,2.32,-1.72,.24,3.27,.24,0,0,-.15)
   ball('#160f12',.26,2.32,-1.46,.87,2.96)
   t.hoop(brass,.26,2.63,-1.47,1.95)
 }else if(id==='5:m'){
   box(brass,0,3.02,-3.36,3.74,6.11,.43)
   box('#81979a',0,2.99,-3.07,3.33,5.65,.18)
   for(let j=0;j<23;j++)box(j%2?shade:stone,Math.cos(j*5)*1.9,.47+j%3*.44,-2.19+Math.sin(j),1.11,.84,.98,j,.35,j*.83)
 }else{
   box(dark,0,2.71,-4.25,4.74,5.42,.36)
   for(const k of [-1,1]){
     box(timber,k*2.27,2.65,-3.1,.26,5.32,2.28,k*.21)
     for(const h of [.84,3.65])box(brass,k*2.1,h,-3.1,.23,.13,2.24,k*.21)
   }
   t.mat('#8c3129',0,.21,3.91,8.54)
 }
 t.origin(0,0)
}
