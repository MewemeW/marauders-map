import {random,texture,cut,PI} from './bank'

// All the ripples, lily pads and riverbank cutouts use the same shoreline.
export const river=(z:number)=>-1.03+.45*Math.sin(z*.66-1.32)
  +Math.max(0,-z-4)*.56*Math.sin((z+4)*.53)
  -Math.max(0,z-4)*.51*Math.sin((z-4)*.64)
export const halfWidth=(z:number)=>.92+.067*Math.sin(z*2.1)+.094*Math.sin(z*1.35)+.17*Math.sin(z*.56)**2
export function fields(c,w,h){
 const r=random(81),tau=2*PI
 c.fillStyle='#c4c483';c.fillRect(0,0,w,h)
 c.scale(w/32,w/32);c.translate(16,16)
 const wash=c.createLinearGradient(-2,-8,3,7)
 wash.addColorStop(0,'#adb77c');wash.addColorStop(.37,'#b6be74')
 wash.addColorStop(.67,'#d4c479');wash.addColorStop(1,'#d6bc69')
 c.fillStyle=wash;c.fillRect(-16,-16,32,32)
 // Broad overlapping fields with a narrow paper edge at the join.
 const field=(paint,d)=>{
   const shape=new Path2D(d)
   c.lineWidth=.059;c.strokeStyle='#806b3248';c.stroke(shape)
   c.fillStyle=paint;c.fill(shape)
   c.lineWidth=.023;c.strokeStyle='#ffefb669';c.stroke(shape)
 }
 field('#8fa96e','M-17 -17H17V-9C12 -11 13 -5 6 -7 S-3 -9 -7 -7 S-13 -8 -17 -4Z')
 field('#d6c173','M-17 -12 C-14 -9 -12 -9 -9 -9 S-4 -5 -6 -3 S-13 -3 -17 1Z')
 field('#a3b373','M-17 -3 C-13 -4 -12 -1 -9 -1 S-5 2 -7 3 S-13 4 -17 6Z')
 field('#9eae69','M17 -12 C12 -10 10 -8 7 -7 S2 -5 1 -2 Q1 0 5 1 C8 2 9 -1 13 1 S15 2 17 2Z')
 field('#debf69','M17 -5 C11 -6 8 -4 9 -2 S11 0 8 2 S9 6 12 5 S14 6 17 7Z')
 field('#b6ba6c','M-17 4 Q-13 1 -9 4 C-6 6 -4 6 -3 9 S-7 15 -8 17H-17Z')
 field('#a3b777','M17 4 C14 4 12 7 8 5 S4 2 2 5 S5 10 1 12 L1 17 H17Z')
 field('#dcc66f','M-17 8 Q-10 3 -7 8 T-1 12 V17 H-17Z')
 // Pressed fibres and clusters of tiny flecks in the pulp, never a grid.
 for(let j=0;j<13200;j++){
   const x=r()*32-16,y=r()*32-16
   c.fillStyle=j%3?'#6c713121':'#fff8d439'
   c.beginPath();c.ellipse(x,y,.016+r()*.08,.007+r()*.013,r()*PI,0,tau);c.fill()
 }
 for(let i=0;i<710;i++){
   const x=r()*32-16,y=r()*30-15,s=.038+.067*r()
   c.fillStyle=['#f8f1c1bb','#858f438f','#faf1ba8c','#71894993'][i%4]
   for(let k=-1;k<=1;k++){
     c.beginPath();c.ellipse(x+s*k*.69,y+.03*Math.abs(k),s*.23,s*(1-r()*.37),k*.77,0,tau);c.fill()
   }
 }
 // The walking path retains the original bridge landing coordinates.
 const roads=[
   'M-4.84 .4 Q-4.95 1.85 -4.04 1.98 C-3.51 2.05 -3.19 2 -2.48 2',
   'M.43 2 Q1.37 1.98 1.93 2.49 C2.77 3.24 4.49 2.16 4.34 1.12',
   'M1.63 2.26 Q1.36 1.38 .93 .81 C-.21 -.77 1.53 -2.34 3.33 -3.43 S4.35 -6.6 5.1 -8.24 S10 -10 8 -16',
   'M2.29 2.64 Q2.92 3.31 2.9 4.24 C2.94 5.84 7.84 5.43 7.46 8.53 S12 13 11 17',
   'M-4.73 1.48 C-5.56 2.4 -5 4.45 -7.21 5.33 S-8.13 7.83 -10.56 9.6 S-14.11 13.2 -14.5 17'
 ].map(d=>new Path2D(d))
 c.lineCap='round'
 for(const [size,color] of [[.88,'#a8814338'],[.82,'#ecda98'],[.77,'#f8e5b4']] as const){
   c.lineWidth=size;c.strokeStyle=color
   for(const road of roads)c.stroke(road)
 }
 for(let i=0;i<2100;i++){
   const x=r()*28-14,y=r()*26-13
   c.fillStyle=i%2?'#fff3c174':'#98714836'
   c.beginPath();c.ellipse(x,y,.015+r()*.025,.009+r()*.013,0,0,tau);c.fill()
 }
}

// Two nested paper cut-outs in each little cluster. Colour printing is shared.
export function hedges(b,folds){
 const hedge=b.shape('flowering hedge',()=>cut([[-.5,0],[-.48,.41],[-.39,.57],[-.32,.58],[-.26,.85],[-.14,.89],[-.07,.81],[.02,.99],[.16,.97],[.24,.76],[.25,.56],[.34,.63],[.46,.47],[.5,0]],.036))
 const print=b.ink('floral block',()=>({map:texture('wildflower',256,128,c=>{
   c.fillStyle='#f5edbd';c.fillRect(0,0,256,128)
   c.fillStyle='#396b47';c.beginPath();c.ellipse(127,120,123,115,0,0,2*PI);c.fill()
   const r=random(221)
   for(let j=0;j<45;j++){
     const x=r()*256,y=r()*130
     c.fillStyle=j%2?'#9fb956':'#6b973e'
     c.beginPath();c.ellipse(x,y,4,11,r()*2-1,0,2*PI);c.fill()
   }
   for(const [x,y] of [[43,86],[81,52],[112,93],[150,39],[170,80],[212,95]]){
     for(let i=0;i<5;i++){
       const a=i*2*PI/5
       c.fillStyle=x%2?'#ffb531':'#fff1ba'
       c.beginPath();c.ellipse(x+11*Math.sin(a),y+11*Math.cos(a),6,10,-a,0,2*PI);c.fill()
     }
     c.fillStyle='#c14c28';c.beginPath();c.arc(x,y,7,0,2*PI);c.fill()
   }
 },27)}))
 const r=random(228)
 for(const [x,z,w] of [[-9.52,2.33,1.12],[-8.41,3.72,1.07],[-6.39,2.78,.77],[-3.58,3.49,1.12],[-3.04,3.63,.82],[-9.42,-4.42,1.33],[-10.35,-3.79,.79],[-3.55,-8.38,1.05],[.65,3.62,.98],[1.16,3.62,.7],[2.34,.46,1.12],[5.42,2.64,.8],[6.33,3.96,.86],[8.77,2.14,1.14],[9.52,1.98,.86],[8.93,-2.25,.71],[8.54,-6,1.16],[1.54,-7.67,1.46],[-9.19,5.99,1.25],[5.63,6.93,1.03]]){
   const hinge=folds.create(x,.02,z,1.3+r()*.61)
   const a=r()*.87-.43,dir=r()>.5?1:-1
   b.add(hedge,b.paper,r()>.5?'#96a841':'#cd6a2d',x-dir*.21*w,.015,z-.15,w*.83,w*(.42+.17*r()),1,a+.35,0,0,hinge)
   b.add(hedge,print,[0xfff9ee,0xffd29b,0xf4ffda][Math.floor(r()*3)],x,.018,z,w,w*(.34+r()*.14),1,a,-.13,0,hinge)
 }
}
