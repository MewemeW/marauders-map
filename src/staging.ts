import {standing} from './contact.js'

// A pitch has players in flight and spectators in the stands. Keep the
// latter on the same oval as the tiers of printed seats.
export function outdoors(id,i,count,phase){
 const p=standing(id,i,count)
 const f=Math.max(0,Math.min(1,phase*1.13-(i%4)*.036))
 const u=Math.floor(f*17)/17
 if(id==='pitch'){
   if(i===0||i>=5){
     const a=phase*3.4+i*2.4
     return {...p,x:-16.84+Math.sin(a)*2.54,z:-5.55+Math.cos(a)*1.34,y:1.16+.23*Math.sin(3*a),dx:Math.cos(a),dz:-Math.sin(a)}
   }
   const a=([0,19,21,18,22][i]+(i===1?u*.73:0))*Math.PI/20
   return {...p,x:-16.84+4.53*Math.sin(a),z:-5.55+2.38*Math.cos(a),dx:Math.cos(a),dz:-Math.sin(a)}
 }
 if(id==='field'&&i===2)return {...p,x:p.x+.55-1.1*phase,y:p.y+.32*Math.sin(phase*Math.PI)}
 if(id==='station')return {...p,x:p.x+.96*(u-1),dx:1,dz:0}
 if(id==='hut')return {...p,z:p.z+.32*(1-u)}
 if(id==='court')return {...p,x:p.x+.74*(u-.5),dx:1,dz:0}
 return {...p,z:p.z+.93*(1-u)}
}
