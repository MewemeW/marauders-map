import {river,halfWidth} from './meadow'
import {cut,texture,PI,random} from './bank'
import * as T from 'three'

// Offset leaves of board form stepped contours. Register all pieces in the same bank.
export function landscape(b,folds){
 const {add,block,paper,shape,ink}=b,r=random(934),pi=PI
 const leaf=shape('willow leaf',()=>cut([[0,0],[-.45,.39],[-.53,.68],[0,1],[.42,.59],[.34,.25]],.018))
 const grass=shape('reed',()=>cut([[0,0],[-.38,.65],[-.34,1],[.12,.84],[.35,.48],[.2,0]],.014))
 const shard=shape('rock strata',()=>cut([[-.55,0],[-.43,.71],[-.07,1],[.36,.84],[.58,.19],[.49,0]],.066))
 const island=shape('torn contour',()=>cut(Array.from({length:44},(_,i)=>{
    const t=2*pi*i/44,d=.47+.038*Math.cos(5*t)+.023*Math.sin(9*t)+r()*.031
    return [Math.cos(t)*d,Math.sin(t)*d]
 }),.033))
 const pad=shape('lily',()=>cut([[0,0],[.47,.11],[.31,.38],[-.14,.48],[-.45,.29],[-.47,-.24],[-.11,-.45],[.35,-.36],[.47,-.1]],.018))
 for(const [x,z,w,d] of [[17.24,-5.38,3,2.61],[9.76,-.39,1.34,1.69],[7.35,4.51,3.22,2.54],[-7.64,1.99,2.33,2.1],[-5.1,-2.21,6.6,4.95],[2.24,-.91,2.5,2.73]]){
   const castle=x===-5.1
   const palette=castle?['#75452f','#e5c497','#a58461','#e9c69b','#967254']:['#624b36','#ddc893','#808250','#c4b979','#647744']
   for(let j=0;j<palette.length;j++){
     const a=1-j*.059
     add(island,paper,palette[j],x,.018+.031*j,z,w*a,d*a,1,0,-pi/2)
   }
 }
 // Separate printed, crimped ridges sit behind the towers.
 const ridge=shape('mountain fold',()=>cut([[-.5,0],[-.29,.39],[-.23,.42],[0,1],[.11,.69],[.17,.65],[.27,.38],[.31,.39],[.5,0]],.035))
 const mountain=ink('highlands',()=>({map:texture('engraved ridges',384,256,(c,w,h)=>{
   c.fillStyle='#fff0cf';c.fillRect(0,0,w,h)
   c.beginPath();c.moveTo(192,0);c.lineTo(233,122);c.lineTo(208,184);c.lineTo(296,256);c.lineTo(384,256);c.lineTo(384,0)
   c.fillStyle='#677a79';c.fill()
   c.lineWidth=1.5
   for(let j=0;j<100;j++){
     c.strokeStyle=j%3?'#f4e5c7a8':'#5a453558'
     c.beginPath();c.moveTo(185+Math.sin(j)*16,j*2.6);c.lineTo(384,201+j*2.6);c.stroke()
   }
   c.fillStyle='#fff9e6';c.beginPath();c.moveTo(121,51);c.lineTo(181,71);c.lineTo(193,44);c.lineTo(223,80);c.lineTo(250,64);c.lineTo(204,-15);c.lineTo(150,-10);c.fill()
 },24)}))
 for(const [x,z,w,h] of [[-12,-14,7,2.73],[-7,-15.1,8,2.55],[-3,-14,5,3.25],[6.8,-15,6,3.7],[12,-15.3,8,2.99],[17,-14.5,6,3.36],[20,-10,5,2.51],[21,-6,5,2.1]]){
   const hinge=folds.create(x,0,z,.54+r()*.39)
   add(ridge,mountain,'#c5cbbb',x,.04,z,w,h,1,.24-r()*.42,0,0,hinge)
 }
 // A printed hull and two separate folded sails.
 const hull=shape('skiff',()=>cut([[-.5,.36],[-.28,0],[.31,0],[.5,.36],[0,.22]],.05))
 const sail=shape('sail',()=>cut([[0,0],[.48,0],[0,1]],.023))
 for(const [x,z,s] of [[-12,7.56,1.21],[-15.11,6.8,.84],[-8.92,9.37,.98],[-.78,4.56,.85],[-1.23,-1.41,.72]]){
   const h=folds.create(x,.08,z,1.42)
   for(let k of [-1,1]){
     add(hull,paper,k===1?'#fff0cc':'#c3945a',x,.116,z+k*.085,s,s*.74,1,0,k*.19,0,h)
     add(sail,paper,k===1?'#efca86':'#fff2cc',x,.206,z,.67*s,.59*s,.91,k===1?.2:pi-.2,0,0,h)
   }
   block('#784131',x,.15+.34*s,z,.018,.75*s,.02,0,0,0,h)
 }
 for(let i=0;i<38;i++){
   const z=r()*16-9
   if(Math.abs(z-2)<.88)continue
   const side=i%2?1:-1,x=river(z)
   const s=.11+.24*r()
   add(pad,paper,i%3?'#607e60':'#adb455',x+side*(.4+r()*.27),.088,z,s,s,1,r()*pi,-pi/2)
   if(i%3===0){
     for(let k=0;k<6;k++)add(leaf,paper,k%2?'#ffd696':'#fff3d8',x+side*.52,.094,z,.075,.116,1,k*pi/3,.79)
   }
   if(i%2===0||i%5===1)continue
   const anchor=x+side*halfWidth(z),h=folds.create(anchor,0,z,1.2)
   for(let j=0;j<8;j++)add(grass,paper,['#8c933d','#6b773d','#d6ad54','#a59350'][j%4],anchor+r()*.12,.073,z+r()*.11,.057+r()*.04,.26+r()*.44,1,r()*pi,0,-.6+r()*1.2,h)
 }
 const rock=['#726552','#8c7b6c','#baa57f','#aba18b','#6c7359']
 for(const [x,z] of [[-7.8,.62],[-2.26,-.04],[-2.36,-2.4],[1.81,.67],[6.69,.6],[6.62,4.86],[-7.9,2.1],[2.32,-1.5],[-6.21,.86],[-1.9,3.79],[.3,-3.8]]){
   const h=folds.create(x,0,z,.88)
   for(let i=0;i<6;i++){
     const a=.17+r()*.54,v=x+.99*r()-.495,d=z+r()*.63-.32
     for(let k=0;k<3;k++)add(shard,paper,rock[(i+k)%rock.length],v,.049,d+k*.055,a*(1-.14*k),a*(.83-.13*k),.85,r()*.38,0,0,h)
   }
 }
 const palette=['#b64723','#de9135','#f3be55','#af6729','#a6a043','#d49024']
 for(const [u,v] of [[-5.75,1.53],[-7.76,2.84],[2.06,.91],[3.43,1.88],[5.6,2.13],[6.49,4.59],[7.4,3.17],[6.59,.74],[-2.66,.94]]){
   for(let i=0;i<20;i++){
     const s=.067+.137*r(),x=u+r()*1.66-.83,z=v+r()*.95-.47
     add(leaf,paper,palette[i%6],x,.086+.012*r(),z,s*.62,s,.6,r()*6.28,-pi*.46)
   }
 }
}
