import {texture,random,PI} from './bank'
const rand=random(1234)
function line(c,x,y,u,v){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
export function printAssets({ink}){
 const panel=(id,f)=>ink(id,()=>({map:texture(id,256,512,f,26)}))
 const masonry=(c,w,h)=>{
   c.fillStyle='#ffe6b7';c.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=18)for(let x=-(y%36?32:0);x<w;x+=64){
     c.fillStyle=['#d2a46e55','#fffcdd77','#c38b5b33','#eac18e66'][Math.floor(rand()*4)]
     c.fillRect(x,y,63,17)
     c.strokeStyle='#89582d55';c.lineWidth=.8;c.strokeRect(x,y,64,18)
   }
   c.fillStyle='#966336';c.fillRect(0,0,w,6);c.fillRect(0,h-12,w,12)
   c.fillStyle='#ffedbb';c.fillRect(0,6,w,6);c.fillRect(0,h-16,w,5)
 }
 function arch(c,x,y,w,h,door=false){
   c.save();c.translate(x,y)
   c.beginPath();c.moveTo(-w/2,h);c.lineTo(-w/2,w*.67)
   c.quadraticCurveTo(-w/2,w*.33,0,0);c.quadraticCurveTo(w/2,w*.33,w/2,w*.67)
   c.lineTo(w/2,h);c.closePath()
   c.strokeStyle='#93603c';c.lineWidth=22;c.stroke()
   c.strokeStyle='#ffedba';c.lineWidth=15;c.stroke()
   c.strokeStyle='#543226';c.lineWidth=6;c.stroke()
   const grad=c.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,door?'#201920':'#472b25');grad.addColorStop(.55,door?'#563328':'#ffaf3e');grad.addColorStop(1,door?'#7c4424':'#fff3a0')
   c.fillStyle=grad;c.fill();c.clip()
   c.strokeStyle=door?'#b68045':'#633b28';c.lineWidth=door?2:4
   for(let i=-1;i<=1;i++)line(c,i*w*.25,0,i*w*.25,h)
   for(let j=1;j<5;j++)line(c,-w/2,h*j/5,w/2,h*j/5)
   if(!door){
    c.lineWidth=3
    for(let j=0;j<6;j++){
     line(c,-w/2,h*j/5,0,h*j/5-w/2);line(c,w/2,h*j/5,0,h*j/5-w/2)
    }
   }
   c.restore()
 }
 const wall=panel('lancet',(c,w,h)=>{
   masonry(c,w,h)
   for(const y of [34,266]){
     for(const x of [77,179])arch(c,x,y,62,161)
     c.fillStyle='#ab7447';c.fillRect(0,y+185,w,7)
     c.fillStyle='#fff3cf';c.fillRect(0,y+179,w,6)
   }
 })
 const entry=panel('portal',(c,w,h)=>{
   masonry(c,w,h);arch(c,128,142,163,370,true)
   for(const radius of [51,45,37,28,9]){
     c.beginPath();c.arc(128,73,radius,0,PI*2)
     c.fillStyle=radius===37?'#432f2a':'#f6cc79';c.fill()
     c.strokeStyle='#704627';c.lineWidth=4;c.stroke()
   }
   for(let i=0;i<12;i++)line(c,128,73,128+36*Math.sin(i*PI/6),73+36*Math.cos(i*PI/6))
 })
 const roof=panel('shingles',(c,w,h)=>{
   c.fillStyle='#354556';c.fillRect(0,0,w,h)
   for(let y=512;y>=-48;y-=44)for(let x=0;x<=w+56;x+=64){
     c.beginPath();c.arc(x-(y%88?32:0),y,33,0,PI);c.lineTo(x-(y%88?32:0)-33,y-44);c.lineTo(x-(y%88?32:0)+33,y-44);c.closePath()
     c.fillStyle=['#405464','#475b70','#38495a','#516674'][Math.floor(rand()*4)]
     c.fill();c.lineWidth=2;c.strokeStyle='#849093';c.stroke()
   }
   c.fillStyle='#c59458';c.fillRect(0,503,256,9)
 })
 const banner=panel('pennant',(c,w,h)=>{
   c.fillStyle='#922a24';c.fillRect(0,0,w,h);c.strokeStyle='#ffda82';c.lineWidth=6;c.strokeRect(12,12,232,478)
   c.textAlign='center';c.fillStyle='#ffdf94';c.font='bold 152px Georgia';c.fillText('H',128,292)
   c.font='76px Georgia';c.fillText('✦',128,152);c.fillText('✦',128,404)
 })
 const tracery=panel('tracery',(c,w,h)=>{
   masonry(c,w,h)
   arch(c,128,38,182,422)
   for(let j=0;j<3;j++)arch(c,66+62*j,173,43,271)
   c.fillStyle='#55382b';c.beginPath();c.arc(128,132,34,0,2*PI);c.fill()
   for(let j=0;j<6;j++){
     c.fillStyle=j%2?'#cc6440':'#ffc253'
     c.beginPath();c.arc(128+Math.cos(j*PI/3)*19,132+Math.sin(j*PI/3)*19,10,0,2*PI);c.fill()
   }
 })
 const dormer=panel('dormer',(c,w,h)=>{
   masonry(c,w,h);arch(c,128,132,119,327)
 })
 const rose=ink('rose',()=>({map:texture('rose',384,384,(c,w,h)=>{
   c.translate(192,192)
   function disc(r,colour){c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=colour;c.fill()}
   disc(192,'#773f27');disc(182,'#f9dd9c');disc(163,'#684131');disc(144,'#342d33')
   for(let i=0;i<12;i++){
     c.rotate(PI/6)
     c.fillStyle=i%2?'#ffac39':'#f1ca57'
     c.beginPath();c.ellipse(0,94,21,47,0,0,2*PI);c.fill()
     c.fillStyle='#9c402a';c.beginPath();c.arc(0,104,11,0,PI*2);c.fill()
     c.fillStyle='#ffe8a3';c.fillRect(-3,128,6,28)
   }
   disc(53,'#eeb851');disc(46,'#4a2820');disc(29,'#ffb538')
 },30)}))
 return {wall,entry,roof,banner,tracery,dormer,rose}
}
