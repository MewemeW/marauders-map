// Shared centres and scales on the unfolded paper. Navigation distances stay in keep.js.
import {nodes} from './network.js'
export const wings=[
 ['0:D',-73,-9,40,1.53,9.6,2],['0:F',-47,-9,40,1.55,9.6,2],['0:A',-21,-9,40,1.54,9.6],
 ['0:G',32,-9,46,1.56,9.6,3],['0:H',58,-9,46,1.56,9.6,3],
 ['2:A',-59,21,-51,1.6,9],['2:M',-32,21,-51,1.6,9],
 ['8:E',-59,35.4,-51,1.6,9],['6:K',-32,35.4,-51,1.6,9],
 ['4:F',22,21,-52,1.67,10],['2:C',49.8,21,-52,1.67,10],['office',-9,63,0,1.65,9]
]
export const bays=Object.fromEntries([...wings,
 ['8:D',-118,15,-35,2,8.5,1],['eagleBed',-118,32,-35,2,8.5,1],
 ['8:K',125,15,-18,2,8.5,0],['lionBed',125,32,-18,2,8.5,0]
].map(b=>[b[0],b]))
export const halls={'1:T':[46,31,45,20],'5:A':[33,-52,42,20]}
const otherDorm={'0:C':'0:H','0:E':'0:D'}
export const template=id=>otherDorm[id]||id
const corners=[[-74,-31],[-74,-12],[65,-31],[65,-12],[-9,-30]]
const left=[[-62,-51],[-44,-51],[-26,-51]],right=[[15,-52],[33,-52],[51,-52]]
const front=[[-67,9],[-49,9],[-31,9],[15,8],[33,8],[51,8]]
export const layers=Array.from({length:9},(_,f)=>{
 const parts=[]
 const put=(id,x,z,w,d,y=6.74)=>parts.push({id,x,z,w,d,y})
 for(const [id,x,,z,s] of Object.values(bays)){
   if(nodes[id].f!==f)continue
   // The two lofts hinge out behind their lounges, clear of the cut below.
   put(id,x,z-(id.endsWith('Bed')?19:0),16.6*s,(id!=='office'&&bays[id][6]===undefined?11.3:8.6)*s,id.endsWith('Bed')?29.6:Math.abs(x)>100?15:6.74)
 }
 for(const [id,p] of Object.entries(halls))if(nodes[id].f===f)put(id,...p)
 if(f===1)put('1:H',1,35,16,30)
 if(f===0){put('0:E',-73,23,23,13);put('0:C',58,27,23,13);put('0:T',29,24,32,16)}
 const slots=[...left,...right,...corners,...front]
 if(f===8)slots.push([-44,30],[40,31])
 const fits=(x,z)=>parts.every(p=>Math.abs(p.x-x)>p.w/2+8.6||Math.abs(p.z-z)>p.d/2+8.6)
 for(const n of Object.values(nodes)){
   if(n.f!==f||n.kind!=='room'||parts.some(p=>p.id===n.id))continue
   const slot=slots.find(([x,z])=>fits(x,z))
   if(!slot)throw Error('No free paper bay '+n.id)
   put(n.id,...slot,16.9,16.9)
 }
 if(f!==8)put(f+':S',f>1?0:-9,f>1?25:0,23,13)
 for(const [k,x,z] of [['@W',-118,-35],['@A',125,-18]])put(f+':'+k,x,f===8?z+18:z,16,15,15)
 return parts
})

// Keep routing costs in the original network. Project stops onto their displayed rooms.
export function paperStop(p){
 const bay=layers[p.f]?.find(b=>b.id===p.id)
 return bay?{x:bay.x/20,y:(bay.y+2)/20,z:bay.z/20}:{x:p.x,y:p.f<0?.28:.35,z:p.z}
}
