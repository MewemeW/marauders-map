import {flight} from './treads.js'
import {hallBay,lift,rise,sectionBays} from './keep.js'
import {hall} from './greatHall'
import {dark,shade,stone,edge,timber,brass,slate,red} from './joinery'

// The open well has a single zigzag flight across it. Only landings touch the side walls.
export function well(t,f){
 const {box,drum}=t
 const H=rise(f),s=f%2?1:-1
 const L=14.6
 const slope=Math.atan2(H,L)
 for(const [j,{x,y:top,z,depth}] of flight(f).entries()){
   const y=top-.062
   box(stone,x,y-.198,z,depth+.013,.39,3.63)
   box(red,x,top-.031,z,depth+.017,.062,1.91)
   if(j%3===0)for(const k of [-1,1])drum(timber,x,y+.52,4.3+k*1.71,.076,1.06)
 }
 for(const side of [-1,1]){
   for(const y of [-.37,1.17])box(y>0?brass:shade,0,H*.5+y,4.3+side*1.73,Math.hypot(H,L),.194,.19,0,0,s*slope)
   if(side===-s)box(edge,side*9.65,-.267,4.29,4.75,.51,4.25)
   box(shade,side*10.71,H/2,-1.12,2.69,H,6.68)
   if(side===-s){
     const x=side*9.66
     t.arch(x,2.56,2.37,3.74,2.11)
     for(let k of [-1,1])t.pier(x+k*1.87,2.37,2.56,.23)
     box(dark,x,1.5,2.22,3.4,3,.25)
     for(let k=-4;k<=4;k++)box(timber,x+k*.365,1.527,2.36,.344,3.06,.124)
     for(let y of [.56,2.37])box(brass,x,y,2.43,3.28,.109,.12)
   }
   t.pier(side*11.43,6.52,H,.54)
 }
}
export function section(t,list,chamber){
 const {box,arch,pier,window}=t
 for(let f=0;f<9;f++){
   t.level(lift(f))
   const H=rise(f)
   for(const n of list.filter(n=>n.f===f&&sectionBays(n))){
     if(n.id==='1:T')hall(t,hallBay[0],hallBay[1])
     else chamber(t,n,false,true)
   }
   if(f<8)well(t,f)
   if(f===0||f===8)box(stone,0,-.37,4.28,23,.67,4.21)
   for(let k=-1;k<=1;k++){
     const u=k*6.1
     box(stone,u,H*.5,-5.38,6.11,H,.82)
     window(u,-4.89,3.14,H-1.3,0,.58)
   }
   if(f<=5){
     // Two stacked cloisters bridge the open court. The sky shows through between them.
     if([0,1,4,5].includes(f)){
       box(edge,-18,-.33,3,13,.66,6)
       for(const u of [-21,-15]){
         arch(u,H*.53,5.8,6,H*.47)
         pier(u-3,5.8,H*.53,.4)
       }
       box(slate,-18,H-.28,3,13,.56,6.12)
     }else for(const u of [-24,-18,-12])pier(u,5.8,H,.39)
   }
   if(f<=3){
     box(stone,14,-.25,.3,5,.5,14.3)
     pier(14,7,H,.55)
   }
   const x=-44,z=f<6?8:-14.5
   box(dark,x,-.396,z,39.4,.32,.67)
   box(edge,x,-.139,z,39.46,.18,.89)
   for(const u of [-63.63,-24.37])pier(u,z,H,.511)
   if(f<2){
     box(timber,35.31,-.43,7.7,39.3,.51,.81)
     box(edge,35.31,-.14,7.7,39.56,.184,.94)
   }
 }
 t.level(0)
 for(const u of [-64.2,-24.1,55]){
   const h=u===55?22:41
   box(stone,u,(h-6)/2,-2,1.14,h+6,u===55?18:21)
   for(const y of [-6,0,h-.6])box(shade,u,y,-2,1.67,.68,u===55?18.5:21.6)
 }
}
