import {hallBay,lift,sectionBays,ranges} from './keep.js'
import {hall} from './greatHall'
import {dark,shade,stone,edge,timber,brass,slate} from './joinery'

// Continuous east-west section through the teaching wing, grand stair and refectory.
// The floor plates are clipped at the gallery. Reuse the plan's fittings and windows.
export function section(t,list,chamber,stairs){
 const {box,arch,pier,window}=t
 for(let f=0;f<9;f++){
   t.level(lift(f))
   for(const n of list.filter(n=>n.f===f&&sectionBays(n))){
     if(n.id==='1:T')hall(t,...hallBay.slice(0,2))
     else chamber(t,n,false,true)
   }
   // Two open landings. The central run emerges above the lower half-landing.
   for(const side of [-1,1]){
     const span=side===1?10:8.5
     const x=side*(6+span/2)
     box(shade,x,-.21,0,span,.42,15.9)
     box(stone,x,2.43,-7.86,span,4.91,.48)
     if(side<0){
       window(-10.25,-7.54,2.73,3.26)
       arch(-10.25,2.69,7.16,8.5,2.03)
     }else{
       for(const u of [8.75,13.25])window(u,-7.54,2.09,3.35)
       pier(11,7.13,2.85,.252)
       for(const u of [8.5,13.5])arch(u,2.85,7.13,5,1.93)
     }
   }
   box(stone,0,2.48,-7.82,12,4.96,.56)
   for(const x of [-4,0,4])window(x,-7.51,2.56,3.44)
   if(f<8)stairs(t)
   else box(stone,0,-.19,0,12,.36,15)
   box(edge,0,-.19,7.37,16,.38,1.28)
   for(const u of [-6,6])pier(u,7,4.88,.333)
   for(const [x,w] of [[-12.52,57],[35.3,38.6]]){
     if(x>0&&(f===2||f===3))continue
     box(dark,x,-.341,8.06,w,.295,.627)
     box(edge,x,-.117,8.06,w,.168,.76)
   }
 }
 t.level(0)
 // Thick die-cut perimeter, slate coat and exposed king-post trusses under the ridge.
 const x=6.8,w=95.6
 for(const u of [-41.45,55.05]){
   box(stone,u,17,0,1.05,46,16.87)
   for(const z of [-7.92,7.92])box(edge,u,17,z,1.42,46,1.55)
   for(let j=0;j<=9;j++)box(shade,u,j*5-5,0,1.69,.42,17.66)
 }
 for(const [y,h,c] of [[-6.52,1.9,shade],[-7.53,.45,edge],[40,.53,timber],[40.47,.44,edge]] as const)
   box(c,x,y,-2,w+3.3,h,21.3)
 const run=ranges.transept[4]*10,rise=run*1.3
 const slope=Math.atan2(rise,run),rake=Math.hypot(run,rise)
 box(slate,x,40.7+rise/2,-run/2,w+3,.42,rake,0,-slope)
 for(let j=0;j<18;j++){
   const a=(j+.5)/18
   box(j%3?shade:timber,x,40.5+rise*a,-run*(1-a)+.19,w+3,.096,rake/18-.029,0,-slope)
 }
 for(const r of [.22,.56,.85]){
   box(timber,x,40.3+rise*r,-run*(1-r)+.52,w+3,.28,.27)
   box(brass,x,40.35+rise*r,-run*(1-r)+.69,w+3,.06,.061)
 }
 for(let j=0;j<=15;j++){
   const u=x-w/2+j*w/15
   box(timber,u,40.93,0,.38,.44,2*run)
   box(dark,u,40.8+rise/2,0,.45,rise,.45)
   for(const s of [-1,1]){
     box(timber,u,40.7+rise/2,s*run/2,.5,.5,rake,0,s*slope)
     box(edge,u,40.82+rise/2,s*run/2,.51,.12,rake,0,s*slope)
     box(timber,u,40.82+rise*.17,s*run*.33,.29,.39,rake*.34,0,-s*slope)
   }
   box(timber,u,40.7+rise*.63,0,.44,.34,run*.74)
   box(brass,u,40.7+rise*.63,0,.61,.53,.53)
   box(brass,u,40.85,0,.79,.77,.78)
 }
 box(brass,x,40.76+rise,0,w+3.8,.46,.56)
 box(timber,x,40.76,run,w+3,.49,.45)
}
