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
 const tier=shape('pleated bough',()=>cut([[0,1],[-.23,.7],[-.22,.58],[-.43,.26],[-.37,.29],[-.51,.08],[-.29,.13],[-.35,0],[0,.14],[.29,0],[.26,.11],[.51,.04],[.36,.32],[.42,.28],[.22,.65],[.26,.62]],.034))
 const pineInk=ink('pine tips',()=>({map:texture('sprig print',192,192,(c,w,h)=>{
   c.fillStyle='#ffffec';c.fillRect(0,0,w,h);c.fillStyle='#b6c3ab';c.fillRect(96,0,96,h)
   c.fillStyle='#fff4b7';c.fillRect(94,0,4,h)
   for(let j=0;j<12;j++){
     c.strokeStyle=j%3?'#ffffe896':'#385f5399';c.lineWidth=j%3?2:5
     c.beginPath();c.moveTo(0,93+j*11);c.lineTo(96,j*11+6);c.lineTo(192,93+j*11);c.stroke()
   }
 },44)}))
 const crown=shape('torn oak',()=>cut(Array.from({length:32},(_,j)=>{
    const t=j*PI/16,d=.46+.04*Math.cos(t*7)+.02*Math.sin(t*11)
    return [Math.sin(t)*d,.5+Math.cos(t)*d]
 }),.05))
 const bark=shape('oak branches',()=>cut([[-.06,0],[-.03,.35],[-.32,.68],[-.026,.46],[-.1,.79],[0,.61],[.02,1],[.05,.57],[.31,.81],[.03,.44],[.073,0]],.052))
 const gild=ink('leaf print',()=>({map:texture('oak ink',256,256,(c,w,h)=>{
    c.fillStyle='#fff5d7';c.fillRect(0,0,w,h)
    c.fillStyle='#d7b797';c.fillRect(128,0,128,h)
    const q=random(512)
    for(let k=0;k<120;k++){
      c.fillStyle=['#ffd37aab','#80331d6a','#fffbe1aa'][k%3]
      c.beginPath();c.ellipse(q()*256,q()*256,3,10,q()*PI,0,PI*2);c.fill()
    }
 },29)}))
 function oak(x,z,h,i){
    const base=folds.create(x,.06,z,1.21+random01()*.8)
    base.kind='tree';base.radius=.37*h
    const palette=[['#c65b25','#f59836','#ffbf46'],['#9c3223','#ce4921','#f4802f'],['#93953e','#c1af44','#f7cf65']][i%3]
    for(let k=0;k<3;k++){
      const a=k*PI/3
      add(crown,gild,palette[k],x,.16+h*(.29+k*.059),z,.69*h,.7*h,1,a,0,0,base)
      add(bark,b.paper,'#644127',x+.084*Math.sin(a),.1,z+.084*Math.cos(a),h*.71,h*.89,1,a,0,0,base)
    }
    for(const s of [-1,1])add(crown,gild,palette[s+1],x+.184*h*s,.14+.49*h,z+.108*h,h*.37,h*.45,1,-s*.24,0,s*.19,base)
 }
 function pine(x,z,h){
    const w=h*(.41+random01()*.15),a=random01()*.92-.49
    const palette=[['#284943','#38615a','#5e8878','#9ba26b'],['#1e3c3e','#37565b','#55817b','#7ba490'],['#334936','#53683b','#7d8b53','#b4aa5d'],['#23534b','#3c7364','#62917a','#92bb8b']][Math.floor(random01()*4)]
    for(let k of [0,1]){
      const axis=k?'z':'x',hinge=folds.create(x,.04,z,1.22+random01()*.84,k?1.51:-1.51,axis)
      hinge.kind='tree';hinge.radius=.53*w
      const yaw=a+k*PI/2
      add(tree,leaf,palette[0],x,.087,z,w*.83,h*.94,1,yaw,0,0,hinge)
      for(let j=0;j<3;j++){
        const off=(k?-.03:.03)*(j+1)
        add(tier,pineInk,palette[j+1],x+off*Math.sin(yaw),.084+h*(.18+j*.21),z+off*Math.cos(yaw),w*(1-j*.213),h*(.48-j*.026),1,yaw,k?.068:-.068,0,hinge)
      }
    }
 }
 // Leave the junctions and glades clear. Outlying trees use the same two slotted sheets.
 const sites=[[5,-10.3],[9.1,-5.3],[10.35,-10.3],[15,-8.1],[13.1,-3.45]]
 for(let j=0;j<9;j++)for(let i=0;i<13;i++){
   const x=2.39+i*1.34+random01()*.66,z=-13.11+j*1.37+random01()*.59
   const h=1.29+random01()*1.6+(8-j)*.09
   if((j>6&&x<8)||(j>7&&x>13)||sites.some(([u,v])=>Math.hypot(u-x,v-z)<1.68))continue
   // Frame the camp from the trail, keeping the seeded draw order of the forest.
   const glade=j===3&&i>=5&&i<=7
   if(i>3&&j>3&&i<9&&j<7)pine(x,z,j===4&&(i===5||i===6)?h*.51:h)
   else{
     const a=random01()*1.1,delay=1+random01()
     // Keep the southern sightline into Spider Hollow open by nudging two foreground spruces to flank the rim.
     const tx=glade?[8.51,12.46,11.94][i-5]:i===9&&j===5?13.28:i===10&&j===5?16.62:x
     const tz=glade?[-8.04,-8.54,-8.1][i-5]:i===9&&j===5?-6.42:i===10&&j===5?-6.18:z
     const base=folds.create(tx,0,tz,delay)
     for(const k of [0,1])add(tree,leaf,['#214e40','#578269','#8a994d','#3a6760'][(i*7+j+k)%4],tx,.01,tz,h*.58,h,1,a+k*PI/2,0,0,base)
   }
 }
 for(const [x,z,h,i] of [[3.76,-4,1.7,1],[8.93,-2.36,2.45,0],[12.14,-4.17,2,1],[15.28,-2.95,1.65,2],[17.2,-6,2.33,0],[5.68,-7.53,1.75,0],[-15.8,2.21,1.49,2],[-17.3,2.44,2,0],[-12.24,1.87,1.43,1],[12.58,4.62,1.44,2],[16,11.5,1.66,1],[-3,10.4,1.28,0]])oak(x,z,h,i)
 for(const [x,z,h,i] of [[-7.64,1.18,2.23,0],[-6.09,1.15,1.27,2],[1.84,-.24,1.65,1],[10.24,.14,1.7,0],[7.15,4.11,1.53,1],[8.31,-1.4,2.53,2]])oak(x,z,h,i)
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
 for(let [x,z,h] of [[1.77,-.65,2.67],[2.46,.05,1.86],[1.52,.18,1.23],[6.55,-.6,2.7],[9.49,-.39,1.83],[-9.45,-.9,2.31],[-7.86,.61,1.57],[-7.25,1.29,1.54],[-6.9,1.88,1.08],[-7.65,2.34,1.6],[-6.35,2.15,.89],[-2.16,-.87,1.29],[6.83,3.93,1.9],[7.66,3.73,1.45],[7.92,4.8,1.39],[6.35,4.57,1.36]])pine(x,z,h)
 b.inset(4.34,0,8.1,0,.48,()=>{
 for(let side of [1,-1]){
   const h=folds.create(8.1,0,.75,1.51)
   for(let i=0;i<5;i++)block('#935634',4.4+side*(.82+.34*i),.295,1.56,.082,.49,.076,0,0,.06*Math.sin(i),h)
   for(let y of [.21,.4])block('#c28d59',4.4+side*1.5,y,1.56,1.57,.06,.06,0,0,0,h)
 }
 const pumpkin=shape('pumpkin',()=>cut([[0,0],[-.36,.04],[-.51,.4],[-.39,.87],[0,1],[.39,.87],[.51,.4],[.36,.04]]))
 for(let i=0;i<11;i++){
   let x=5.22+random01()*1.12,z=1.61+random01()*.48,s=.19+random01()*.27
   for(let k=0;k<3;k++)add(pumpkin,b.paper,['#ee8622','#df6317','#f6a02c'][k],x,.06,z,s,s*.82,1,k*PI/3)
   block('#53623b',x,s*.89,z,.04,.1,.04)
 }
 })
 // Distant copses frame the meadow without crossing the centre path.
 for(const [x,z,h,i] of [[-9.84,-4.38,1.43,0],[-19.34,3.99,1.5,2],[-18.83,2.63,1.82,1],[-5.3,11,1.26,2],[-14.9,12.71,1.1,0],[8.12,11.82,1.1,2],[15.12,6.93,1.41,0],[18.55,8.41,1.3,2],[9.22,1.25,1.55,2],[9.77,-4.81,1.86,0],[-8.37,5.36,1.68,1],[5.12,6.68,1.14,0],[-6.44,-11.96,1.24,2],[2.37,-9.1,1.42,1]])oak(x,z,h,i)
 for(const [x,z,h] of [[-9.24,-5.14,1.36],[-19.31,2.59,1.9],[-20.2,3.44,2.02],[-18.1,3.12,1.31],[-16,12.92,1.81],[-15.6,12.1,1.5],[-6.27,11.43,1.26],[16.87,7.28,1.7],[18.71,5.99,2.1],[19.3,6.43,1.58],[7.51,11.64,1.58],[13.78,6.61,1.2],[15.22,12.36,1.39],[9.92,1.38,1.33],[-8.88,5.36,.99],[9.08,-5.15,1.36],[-5.51,-11.6,.95],[2.9,-9.33,1.18]])pine(x,z,h)
}
