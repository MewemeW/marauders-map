import {brass,edge,timber,red,dark,moss,slate} from './joinery'
import {jewel} from './trialProps'
import {nodes} from './network.js'

// Add transient pieces to the room's existing batches. Leaving the event
// drops them during the normal page change.
export function relics(t,prop){
 const {drum,box,ball,hoop}=t
 if(prop==='presents'){
   for(const x of [-4.91,.19,4.84]){
     for(let j=-1;j<=1;j++){
       const h=1+j*.21,u=x+j*1.15
       box([red,moss,slate][j+1],u,h/2+.11,3.22,1.1,h,.89)
       box(brass,u,h/2+.11,3.22,.17,h+.04,.95)
       box(edge,u,h+.14,3.22,1.14,.06,.17)
       for(const k of [-1,1])hoop(brass,u+k*.13,h+.27,3.22,.33)
     }
   }
 }
 if(prop==='pumpkins'){
   for(let j=-3;j<=3;j++){
     const x=j*5.3,y=9.5+Math.sin(j*1.8)*2
     drum(dark,x,(y+20)/2,1.44,.044,20-y)
     for(let k=-1;k<=1;k++)ball(k?'#bf4f19':'#ed771e',x+k*.69,y,1.44,1.07,2.58)
     drum(moss,x,y+1.34,1.44,.29,.59)
     for(const k of [-1,1])t.part(t.round,t.glow,edge,x+k*.62,y+.21,2.54,.58,.41,.32)
     t.part(t.round,t.glow,edge,x,y-.48,2.54,1.39,.24,.31)
   }
 }
 if(prop==='cup'){
   for(let j=-2;j<=2;j++)t.banner(j*6.43,13,-3.15,3.5,9,red)
 }
 if(prop==='tree'){
   for(const x of [-15,15]){
     for(let j=0;j<5;j++)drum(moss,x,1.62+j*1.76,0,2.33-j*.46,1.88)
     for(let j=0;j<24;j++){
       const a=j*1.68,r=2.44-Math.floor(j/5)*.46
       ball(j%2?brass:red,x+r*Math.sin(a),1.46+j*.34,r*Math.cos(a),.35)
     }
     box(brass,x,10.47,0,1.16,1.16,.24,0,0,.79)
   }
 }
 if(prop==='crate'){
   const n=nodes['8:@A'],x=n.x*20,z=n.z*20+7.3
   box(timber,x,1.66,z,6,3.3,3.9)
   for(let i=-3;i<=3;i++)box(dark,x+.83*i,1.66,z+1.96,.46,.34,.09)
   for(const k of [-1,1]){
     box(brass,x+k*2.29,1.69,z,.28,3.39,4.06)
     box(edge,x+k*1.3,4.51,z,4.39,.168,.18,0,0,-k*.66)
   }
 }
 if(prop==='5:F'||prop==='trial5'){
   const n=nodes[prop],x=n.x*20,z=n.z*20-(prop==='5:F'?4.3:0)
   for(const k of [-1,1]){
     drum(brass,x+k*2.16,3.5,z,.24,7)
     ball(edge,x+k*2.16,7,z,.34)
     box(brass,x+k*2.16,.24,z,.93,.45,1.63)
   }
   box(dark,x,3.2,z,4.35,6.4,.45)
   box(brass,x,3.29,z+.25,4.06,6.09,.24)
   box('#78acae',x,3.27,z+.48,3.56,5.76,.27)
   t.arch(x,5.94,z+.32,4.45,2.27)
   for(let j=-1;j<=1;j++)box('#c1e0db',x+j*.76,3.51,z+.64,.09,3.23,.044,0,0,-.38)
   if(prop==='trial5')jewel(t,x,z)
 }
}
