import {bridges} from './keep.js'
import {cut,PI,random} from './bank'
export const gateHeight=.81
export const stairHeight=(x,z)=>x< -4.32&&x> -5.39&&z<=1.76?
  Math.max(0,gateHeight-Math.max(0,Math.floor((z-.37)/.158))*.089):0
export function ramparts(b,folds,slate){
 const {shape,block,add,paper}=b
 const r=random(714)
 // Hand-cut geological sections with projecting buttresses; alternate grey card and kraft.
 const contour=shape('highland terrace',()=>{
   const g=cut([[-.5,-.18],[-.44,-.2],[-.45,-.39],[-.32,-.48],[-.17,-.44],[-.09,-.5],[.23,-.49],[.27,-.42],[.405,-.43],[.42,-.34],[.5,-.31],[.47,-.124],[.5,.1],[.43,.38],[.29,.48],[.19,.46],[.03,.53],[-.25,.47],[-.46,.36],[-.51,.07]],.1)
   g.attributes.cutRim.array.fill(.075)
   return g
 })
 function bluff(x,z,w,d,h){
   const n=Math.ceil(h/.145)
   for(let i=0;i<n;i++){
     const a=1+(n-i-1)*.019
     add(contour,paper,i===n-1?'#929059':['#675e53','#8b7c69','#a69881','#6b6359'][i%4],x,(i+.5)*h/n,z,w*a,d*a,h/n*10.05,.039*Math.sin(i),-PI/2)
     if(i%2===0)add(contour,paper,'#ddc79c',x,(i+.985)*h/n,z,w*a+.025,d*a+.022,.19,.039*Math.sin(i),-PI/2)
   }
 }
 bluff(-5.35,-2.22,6.89,5.83,gateHeight)
 bluff(-5.08,-3.49,5.51,3.76,1.22)
 bluff(-7.92,-2.68,3.41,3.6,1.08)
 bluff(-10.9,-2.3,1.79,1.92,.58)
 bluff(-2.56,-3.35,1.84,4.32,1.14)
 bluff(1.6,-4.65,2.06,2.54,1.37)
 const shard=shape('schist',()=>cut([[-.6,0],[-.41,.68],[-.11,1],[.33,.87],[.39,.34],[.49,0]],.12))
 for(const [x,z,w,h] of [[-10.99,-1.85,1.16,.6],[-7.12,.57,1.27,.86],[-6.1,.74,1.37,.7],[-3.5,.65,1.63,.82],[-2.29,.19,1.15,.92],[1.68,-3.94,1.65,1.29]]){
   for(let i=0;i<9;i++){
     const f=(i/8-.5)
     add(shard,paper,['#877963','#ae9678','#706754','#948364'][i%4],x+f*w,0,z+r()*.26,.32+r()*.37,h*(.48+r()*.59),1.25,r()-.5,0,-f*.46)
   }
 }
 for(let j=0;j<9;j++){
   const z=.447+j*.158,Y=gateHeight-j*.089
   block('#927050',-4.83,Y/2,z,1.02,Y,.164)
   block('#e4c89a',-4.83,Y+.028,z,1.045,.051,.17)
   for(let k of [-1,1])block('#d5b47f',-4.83+k*.542,Y+.16,z,.104,.33,.166)
 }
 const arch=shape('viaduct',()=>cut([[-.5,0],[-.34,0],[-.34,.62],[-.275,.76],[-.125,.851],[0,.89],[.125,.851],[.275,.76],[.34,.62],[.34,0],[.5,0],[.5,1],[-.5,1]],.09))
 function span(x,z,endX,endZ,n,height,start){
   const width=Math.hypot(endX-x,endZ-z)/n,a=Math.atan2(z-endZ,endX-x)
   const base=folds.create(x,.06,z,start)
   for(let i=0;i<n;i++){
     const u=x+(endX-x)*(i+.5)/n,v=z+(endZ-z)*(i+.5)/n
     for(const k of [-1,1]){
       const X=u+k*.258*Math.sin(a),Z=v+k*.258*Math.cos(a)
       add(arch,paper,'#b88f62',X,.03,Z,width,height,1,a,0,0,base)
       block('#ebd3a1',X-width*.46*Math.cos(a),height*.54,Z+width*.46*Math.sin(a),.07,height*1.06,.15,a,0,0,base)
       add(arch,paper,'#e4c08d',X,height,Z,width,.6,.59,a,0,0,base)
       block('#63482d',X,height+.02,Z,width+.01,.095,.112,a,0,0,base)
       add(slate,b.ink('shingles'),null,u+k*.163*Math.sin(a),height+.725,v+k*.163*Math.cos(a),width+.025,.414,1,a+(k<0?PI:0),-.93,0,base)
     }
     block('#d4b487',u,height+.02,v,width,.069,.58,a,0,0,base)
   }
 }
 span(...bridges.east)
 span(...bridges.west)
}
