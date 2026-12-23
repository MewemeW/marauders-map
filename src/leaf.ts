import {layers,bays,halls,template} from './display.js'
import {nodes} from './network.js'
import {headland,crossing,vault,stairLevel} from './vista'
import {sharedBay} from './openWing'
import {stone,shade,edge,slate,brass} from './joinery'
import {shell} from './castle'
import {orrery} from './houses'

// The exposed sheet retains the two courts and bridge landings. Only its own
// rooms are submitted. A dormitory folds back to show the lounge in plan.
export function leaf(t,b,f,{chamber,nave,spiral}){
 const s=shell(t,b),{box,panel,drum}=t
 headland(t,b,true)
 crossing(t,b,s,true)
 for(const [x,z,w,d] of [[-43,-51,63,22],[33,-52,64,23],[-74,-18,19,57],[65,-19,19,53],[-9,-29,21,54],[0,8,151,19],[0,26,148,17],[-46,40,82,15],[44,44,56,20]]){
   box(shade,x,-5.19,z,w,22.91,d)
   if(z>=40)for(let j=0;j<Math.floor(w/7);j++){
     const u=x+(j+.5-Math.floor(w/7)/2)*7
     panel(b.ink('tracery'),edge,u,-5.56,z+d/2,7,22.2,.74)
     t.arch(u,-5,z+d/2+.46,7,8.87)
     box(edge,u-3.5,-5,z+d/2,.64,22,1.46)
   }
   box(stone,x,6.31,z,w+.33,.39,d+.33)
 }
 for(const [x,z] of [[-118,-35],[125,-18]]){
   if(f===8){
     box(shade,x,18.3,z-19,33.5,6.6,17.2)
     for(let i=-2;i<=2;i++)panel(b.ink('tracery'),edge,x+i*6.56,18.27,z-10.35,6.56,6.5,.42)
   }else{
     for(const k of [-1,1]){
       t.level(15);t.pier(x+k*11,z,9,.8)
       t.arch(x,9,z+k*6,22,7)
       for(const q of [-1,1])t.pier(x+q*11,z+k*6,9,.63);t.level(0)
     }
     s.hat(x,z,12,31,19,8)
   }
   box(stone,x,9.8,z,34.4,10.3,f===8?54:20)
   for(let k=-2;k<=2;k++)panel(b.ink('tracery'),edge,x+k*6.79,10,z+(f===8?27:10),6.8,9.1,.47)
   for(const k of [-1,1])s.spire(x+k*16.2,z+(f===8?23:7),2.23,4,18,11)
 }
 for(const x of [-83,76])s.spire(x,3,4.8,3,19,14)
 for(const [x,z,n] of [[-43,-40,9],[30,-41,10],[-43,-2,9],[31,-2,10]]){
   t.level(6.53)
   for(let j=0;j<=n;j++){
     const u=x+(j-n/2)*5.25
     t.pier(u,z,3.01,.31)
     if(j<n)t.arch(u+2.625,3.01,z,5.25,2.73)
   }
   box(edge,x,5.85,z,n*5.25+.84,.52,1.13)
   box(slate,x,6.24,z,n*5.25+1,.41,1.38)
 }
 t.level(0)
 // Low parapets trace the edge of the unroofed terrace above the lake.
 if(f>0)for(const [x,z,width] of [[-46,40,79],[45,44,53]]){
   for(const k of [-1,1]){
     const u=x+k*(width/2-4.2)
     s.spire(u,z+2,3.26,4.6,12.27,8.95)
     for(let i=0;i<4;i++){
       const v=u-k*(5.8+4.3*i)
       box(shade,v,6.72,z+1.2,4.26,.44,3.1)
       box(edge,v,7,z+1.2,4.24,.24,3.09)
       box(slate,v,7.16,z+1.2,3.98,.11,2.84)
       for(let j=-1;j<=1;j++)box(brass,v+j*.83,7.22,z+1.2,.21,.04,1.97)
     }
   }
 }
 for(const {id,x,z,y,w,d} of layers[f]){
   if(id==='8:G')continue
   const n=nodes[id],outer=Math.abs(x)>100,Y=y
   t.tag(id)
   if(bays[template(id)])sharedBay(t,id,x,Y,z,bays[id]?.[4]??1.36)
   else if(halls[id])vault(t,b,s,x,z,Y,id==='5:A',true)
   else{
     t.level(Y)
     if(id==='1:H'){t.origin(x,z-30);nave(t)}
     else if(id.endsWith(':S')){
       t.origin(x,z);stairLevel(t,b,f)
       box(stone,0,-.36,-3,23.9,.68,18)
     }else if(outer){
       drum(edge,x,-.18,z,8.6,.48)
       spiral(t,x,z,4.36,f)
       if(x>0)orrery(t,x+5,z,0,1.47)
       else for(let j=-2;j<=2;j++){drum(shade,x+j*1.71,1,z-5.7,.73,2);t.ball(stone,x+j*1.71,2.57,z-5.7,.61)}
     }else{
       chamber(t,{...n,x:x/20,z:z/20,w,d,zone:'range'},false)
       for(let k of [-1,1])t.pier(x+k*(w/2-.52),z+d/2-.56,4.16,.39)
       t.arch(x,4.16,z+d/2-.56,w-1,3.16)
     }
   }
   t.tag('');t.origin(0,0);t.level(0)
 }
}
