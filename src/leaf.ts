import {galleries,dropAt} from './storeys'
import {layers,bays,halls,template} from './display.js'
import {nodes} from './network.js'
import {headland,crossing,vault,stairLevel} from './vista'
import {sharedBay} from './openWing'
import {stone,shade,edge,slate} from './joinery'
import {shell} from './castle'
import {orrery} from './houses'

export function leaf(t,b,f,{chamber,nave,spiral}){
 const s=shell(t,b),{box,panel,drum}=t
 const drop=dropAt(f)
 t.level(-drop)
 headland(t,b,true)
 t.level(0)
 crossing(t,b,s,true,drop)
 galleries(t,b,s,f,chamber)
 for(const [x,z] of [[-118,-35],[125,-18]]){
   if(f===8){
     for(const k of [-1,1])s.spire(x+16.4*k,z-19,2.16,5,35,13)
     box(shade,x,22.3,z-19,33.5,14.6,17.2)
     for(let i=-2;i<=2;i++)panel(b.ink('tracery'),edge,x+i*6.56,22.27,z-10.35,6.56,14.5,.42)
   }else{
     for(const k of [-1,1]){
       t.level(15);t.pier(x+k*11,z,9,.8)
       t.arch(x,9,z+k*6,22,7)
       for(const q of [-1,1])t.pier(x+q*11,z+k*6,9,.63);t.level(0)
     }
     s.hat(x,z,12,31,19,8,true)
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
