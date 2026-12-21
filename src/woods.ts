import {cut,PI,random,texture} from './bank'
const foliage=[[-.1,0],[-.1,.13],[-.51,.095],[-.42,.21],[-.33,.31],[-.46,.265],[-.27,.5],[-.37,.462],[-.17,.69],[-.235,.66],[0,1],[.235,.66],[.17,.69],[.37,.462],[.27,.5],[.46,.265],[.33,.31],[.42,.21],[.51,.095],[.1,.13],[.1,0]]
export function woods(b,folds){
 const {add,block,shape,ink}=b,random01=random(731)
 const tree=shape('slotted spruce',()=>cut(foliage,.038))
 const leaf=ink('woodcut',()=>({map:texture('pine',256,512,(c,w,h)=>{
   c.fillStyle='#ffffe6';c.fillRect(0,0,w,h)
   c.fillStyle='#bbbeaa';c.fillRect(128,0,128,h)
   c.fillStyle='#78542d';c.fillRect(112,448,32,64)
   for(let j=0;j<6;j++)for(let k of [-1,1]){
     const y=26+j*72
     c.beginPath();c.moveTo(128,y);c.lineTo(128+k*(40+j*19),y+93);c.lineTo(128,y+70)
     c.fillStyle=j%2?'#0e362044':'#ffedba33';c.fill()
     for(let i=0;i<8;i++){
       c.strokeStyle=i%3?'#f6edbc9c':'#11312388';c.lineWidth=2
       c.beginPath();c.moveTo(128,y+9*i);c.lineTo(128+k*(44+j*22),y+66+9*i);c.stroke()
     }
   }
   c.fillStyle='#e9d39e';c.fillRect(126,0,3,466)
   c.beginPath()
   for(const [x,y] of foliage)c.lineTo((x/.51+1)*128,(1-y)*512)
   c.closePath();c.lineWidth=7;c.strokeStyle='#fff0be';c.stroke()
 },33)}))
 function pine(x,z,h){
    const w=h*(.41+random01()*.17),a=random01()*.76-.43
    const tone=['#477769','#42644b','#294c45','#588473','#749269','#3d7061'][Math.floor(random01()*6)]
    for(let k of [0,1]){
      const axis=k?'z':'x',hinge=folds.create(x,.04,z,1.22+random01()*.84,k?1.51:-1.51,axis)
      hinge.kind='tree';hinge.radius=.53*w
      add(tree,leaf,tone,x,.057,z,w,h,1,a*.16+k*PI/2,0,0,hinge)
    }
 }
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   const x=1.22+i*1.12+random01()*.68,z=-6.6+j*1.28+random01()*.52
   pine(x,z,1.36+random01()*1.72+(3-j)*.295)
 }
 const sprig=shape('folded ferns',()=>cut([[-.5,0],[-.76,.67],[-.32,.38],[-.24,1],[.02,.27],[.51,.94],[.38,.29],[.76,.53],[.42,0]],.021))
 const mushroom=shape('cap',()=>cut([[-.5,0],[-.38,.56],[-.2,.9],[0,1],[.23,.85],[.42,.51],[.5,0]],.02))
 for(const [u,v] of [[6.78,.68],[1.51,.36],[-6.9,1.4],[-7.7,2.57],[6.7,4.27],[-2.5,.28],[3.4,.54],[7.65,-1.66],[1,-2.64],[2.36,-1.1],[5.21,1.22],[6.27,1.55],[-3.26,1.15]]){
   const h=folds.create(u,.05,v,1.47+random01()*.52)
   for(let j=0;j<6;j++){
     const x=u+random01()*1.23-.615,z=v+random01()*.7-.28,s=.16+random01()*.32
     add(sprig,b.paper,['#a5a952','#558166','#597542','#a07832'][j%4],x,.05,z,s,s,1,-.85+j*.36,0,0,h)
   }
   for(let j=0;j<2;j++){
     const x=u+j*.21,z=v+.5,s=.18+j*.069
     block('#fce7c2',x,s*.49,z,.059,s,.044,0,0,0,h)
     for(const a of [0,1.57])add(mushroom,b.paper,'#b74226',x,s,z,s,s*.5,1,a,0,0,h)
   }
 }
 for(let [x,z,h] of [[1.77,-.65,2.67],[2.46,.05,1.86],[1.52,.18,1.23],[6.55,-.6,2.7],[7.47,.43,2.88],[7.12,1.32,1.46],[-8.3,-.9,2.77],[-7.86,.61,2.09],[-7.25,1.29,1.54],[-6.9,1.88,1.08],[-7.65,2.34,1.6],[-6.35,2.15,.89],[-2.16,-.87,1.29],[6.83,3.93,1.9],[7.66,3.73,2.65],[7.92,4.8,1.7],[6.35,4.57,1.36]])pine(x,z,h)
 for(let side of [1,-1]){
   const h=folds.create(4.4,0,1.56,1.51)
   for(let i=0;i<5;i++)block('#935634',4.4+side*(.82+.34*i),.295,1.56,.082,.49,.076,0,0,.06*Math.sin(i),h)
   for(let y of [.21,.4])block('#c28d59',4.4+side*1.5,y,1.56,1.57,.06,.06,0,0,0,h)
 }
 const pumpkin=shape('pumpkin',()=>cut([[0,0],[-.36,.04],[-.51,.4],[-.39,.87],[0,1],[.39,.87],[.51,.4],[.36,.04]]))
 for(let i=0;i<11;i++){
   let x=5.22+random01()*1.12,z=1.61+random01()*.48,s=.19+random01()*.27
   for(let k=0;k<3;k++)add(pumpkin,b.paper,['#ee8622','#df6317','#f6a02c'][k],x,.06,z,s,s*.82,1,k*PI/3)
   block('#53623b',x,s*.89,z,.04,.1,.04)
 }
}
