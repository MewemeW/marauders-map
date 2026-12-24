import {nodes,passages,path} from './network.js'
import {passageSteps} from './steps.js'
import {datum} from './keep.js'

// The interior sheet and the campus have different origins. Use the surveyed
// castle mouth on the campus and the physical stair on the close-up leaf.
const step=(x,y,z,dx=0,dz=-1)=>({x,y,z,dx,dz})
export const portals=['4:d','5:m','1:z','1:Z']
export function threshold(id){
 if(id==='willow')return [...passageSteps].reverse().map(p=>({...p,dx:-1,dz:0,depth:.246}))
 const n=nodes[id],end={'3:H':0,'4:E':0,'8:G':-n.d/2+2.2,'4:d':-1.85}[id]
 return Array.from({length:11},(_,i)=>step(n.x,i<9?.006:-.018*(i-8),n.z+(end+(10-i)*.43)/20))
}
function buried(a,b){
 const start=nodes[a],end=nodes[b]
 if(end.f===9){
   const cells=path(a,b,true).slice(1)
   return cells.map(n=>step(n.x,.04,n.z,1,0))
 }
 const x=a==='willow'?passageSteps[0].x:datum[0]+start.x
 const z=a==='willow'?passageSteps[0].z:datum[1]+start.z
 const bends=a==='willow'?[[1.39,4.22],[1.55,5.21],[4.16,5.52],[6.37,4.94],[9.31,5.91],[12.33,5.42],[15.22,6.32]]:
   [[x+.65,z+1.93],[-1.42,1.23],[.74,3.61],[.81,5.3],[3.44,6.59],[5.82,6.12],[7.63,8.44]]
 return [[x,z],...bends,[end.x,end.z]].map(([u,v])=>step(u,-.28,v,1,0))
}
export function passageLegs(a,b){
 if(!passages.some(([u,v])=>u===a&&v===b&&b))throw Error('Closed passage '+a)
 const start=nodes[a],end=nodes[b],inside=end.f===9
 return [
   {f:start.f,items:[start],stage:'mouth',runs:[threshold(a)]},
   {f:inside?9:-1,items:inside?path(a,b,true).slice(1):[start,end],stage:'below',runs:[buried(a,b)]}
 ]
}
