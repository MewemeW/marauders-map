import {brass,slate,dark,edge,stone,shade,timber,red} from './joinery'
import {lift,rise} from './keep.js'
import {wings,bays} from './display.js'
import {nodes} from './network.js'
import {portrait} from './houses'
import {sharedBay} from './openWing'
import {vault,stairLevel} from './vista'

// Only the rooms intersected by the cut need interiors. The waterfront,
// double-height hall and clock stay at the foot of the open stairwell.
const west=[[],['A','C','B'],['A','M','C'],['A','D','H'],['F','A','B'],['B','C','D'],['K','M','C'],['M','N','K']]
const east={4:['E','I'],5:['E','G'],6:['E','D'],7:['E','G']}
const steps=1.43
export const dropAt=f=>Math.max(0,lift(f))*steps
export function galleries(t,b,s,f,chamber){
 const {box,arch,panel,drum,window}=t
 const drop=dropAt(f)
 t.level(-drop)
 if(f){
   t.tag('level-0')
   for(const [id,x,y,z,size] of wings){
     if(!id.startsWith('0:'))continue
     t.tag('under:'+id)
     sharedBay(t,id,x,y-drop,z,size)
     t.tag('level-0');t.level(-drop)
     box(shade,x,-13.55,z,16.82*size,7.2,8.99*size)
     for(let j=-1;j<=1;j++){
       panel(b.ink('tracery'),'#88c3bb',x+j*8.4,-13.56,z+4.49*size,8.45,7.18,.42)
       arch(x+j*8.4,-14.62,z+4.49*size+.21,8.4,4.27)
     }
     box(stone,x,5.98,z,16.85*size,.99,8.86*size)
   }
 }else{
   for(const [x,z,w] of [[-47,40,78],[45,46,52]]){
     box(shade,x,-4.93,z,w,22.6,13)
     for(let j=0;j<w/6.5;j++)panel(b.ink('tracery'),edge,x-w/2+3.25+j*6.5,-5,z+6.5,6.5,22,.4)
   }
 }
 t.tag('')
 // The quadrangles are inset above the rock, edged with buttressed masonry.
 for(const [x,z,w,d] of [[-5,-24,139,73],[-74,-17,17,57],[66,-20,18,56],[-5,10,137,5]]){
   box(stone,x,6.24+drop,z,w,.67,d)
   if(drop)box(shade,x,6+drop/2,z,w,drop,d)
 }
 if(f>1){
   t.tag('under:1:T')
   t.origin(45,41,.84)
   vault(t,b,s,0,0,6.74-drop,false,true)
   t.origin(0,0);t.level(-drop)
   for(const k of [-1,1])s.spire(45+17*k,46,2.52,6.5,25,12)
   t.tag('')
   for(const [x,z,r,y,h] of [[-78,21,5,17,18],[69,17,4,16,16],[-14.6,23,2.7,13,10],[15,23,2.7,13,10]]){
     s.spire(x,z,r,5,drop+y,h)
   }
 }
 for(let j=1;j<f;j++){
   const y=6.74+dropAt(j)-drop,h=rise(j)*steps
   t.tag('under:'+j+':S')
   t.level(y);t.origin(0,25,steps)
   stairLevel(t,b,j)
   t.origin(0,0)
   // The rear of the stairwell meets the edge of the court.
   for(const k of [-1,0,1]){
     const x=k*7.7
     box(timber,x,h/2,20,7.75,h,.74)
     if(k===0)window(0,20.44,5.1,h-1.68,0,.83)
     else portrait(t,x,h*.54,20.45,4.32)
     box(brass,x,h-.37,20.47,7.74,.18,.24)
   }
   t.tag('level-'+j)
   for(const k of [-1,1]){
     box(stone,k*14.2,h/2,30,1.83,h,6.1)
     box(edge,k*14.2,h-.46,30,2.4,.86,6.8)
   }
   function room(code,x,z){
     const id=j+':'+code
     t.tag('under:'+id)
     if(j===f-1){
       t.level(y+h)
       panel(b.ink('shingles'),'#ebf5fc',x,1.27,z+3.12,20.26,.43,9.14,0,.33)
       box(slate,x,-.12,z+7.44,20.46,.36,.67)
       box(brass,x,-.33,z+7.44,20.47,.116,.68)
     }
     if(bays[id])sharedBay(t,id,x,y,z,1.205)
     else{
       t.level(y);t.origin(x,z,steps)
       chamber(t,{...nodes[id],x:0,z:0,w:14,d:10,zone:'range'},false,true)
       t.origin(0,0)
     }
     t.level(y)
     box(stone,x,h*.5,z-7.6,20,h,1)
     box(dark,x,-.5,z,20.4,.83,14.9)
     box(brass,x,-.16,z+7.49,20.35,.14,.29)
     for(const k of [-1,1]){
       box(stone,x+k*9.92,h*.5,z+6.94,.68,h,1.08)
       box(edge,x+k*9.92,h-.74,z+6.94,1.04,.8,1.5)
     }
     arch(x,h-3.95,z+6.94,20,3.64)
   }
   west[j].forEach((code,i)=>room(code,-65.5+i*20.2,30-j*1.41))
   east[j]?.forEach((code,i)=>room(code,26.3+i*20.2,27-j))
   if(j<4){
     t.tag('level-'+j)
     for(let i=0;i<6;i++){
       const u=19.45+i*8.3
       panel(b.ink('tracery'),edge,u,h/2,18,8.36,h,.74)
       box(stone,u-4.15,h/2,18.64,.76,h,1.67)
       box(shade,u,h-.22,18.68,8.43,.48,1.51)
     }
   }
   if(j===3){
     t.tag('level-3')
     box(stone,39,h-.47,21,48,1,14)
     for(const x of [20,32,44,56]){
       panel(b.ink('tracery'),edge,x,h/2,17.81,12,h,.61)
       arch(x,h*.45,25,12,h*.5)
       box(stone,x-6,h*.23,25,.81,h*.46,1.53)
     }
   }
 }
 // Open the front three facets of the towers to show their winding treads.
 for(const [x,z,side] of [[-118,-35,'W'],[125,-18,'A']]){
   if(f>1){
     t.level(-drop)
     for(const k of [-1,1])s.spire(x+12.55*k,z+6,2,4,drop+8,9.5)
   }
   for(let j=1;j<f;j++){
     const h=rise(j)*steps
     t.level(6.4+dropAt(j)-drop);t.tag('under:'+j+':@'+side)
     box(shade,x,-.41,z-4.9,24.9,.82,10.4)
     box(edge,x,-.19,z-4.9,25.2,.38,10.8)
     for(let i=2;i<=6;i++){
       const a=i*Math.PI/4,S=Math.sin(a),C=Math.cos(a)
       box(stone,x+12.6*S,h/2,z+12.6*C,10.5,h,.83,a)
       window(x+12*S,z+12*C,5.6,h-1.95,a+Math.PI,1.02)
     }
     for(const k of [-1,1]){
       box(stone,x+k*11.5,h/2,z+5.9,1.31,h,1.4)
       box(brass,x+k*11.5,h-.52,z+5.9,1.6,.34,1.66)
     }
     drum(timber,x,h/2,z,1.25,h)
     for(let i=0;i<22;i++){
       const a=(i/21-.5)*Math.PI*(x<0?1:-1)*(j%2?1:-1),S=Math.sin(a),C=Math.cos(a),Y=h*(i+1)/22
       box(edge,x+6*S,Y-.26,z+6*C,1.96,.52,9.3,a)
       box(red,x+6*S,Y,z+6*C,1.85,.061,4.38,a)
       box(timber,x+10*S,Y+.72,z+10*C,.16,1.5,.16)
       box(brass,x+10*S,Y+1.46,z+10*C,1.65,.18,.21,a)
     }
   }
 }
 t.tag('');t.level(0)
}
