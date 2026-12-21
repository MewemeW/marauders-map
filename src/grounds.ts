import * as T from 'three'
import {PI,random,texture,cut} from './bank'
const river=z=>-1.03+.45*Math.sin(z*.66-1.32)
const left=-2.5,right=.45
export const route=[[-4.84,.42],[-4.8,1.55],[-4.02,2.03],[left,2],[right,2],[1.53,2.18],[2.27,2.71],[3.15,2.61],[4.32,1.85],[4.34,1.16]]
export const roadY=x=>x>left&&x<right?.09+Math.sin(PI*(x-left)/(right-left))*.395:.09
function draw(c,w,h){
 const r=random(81)
 c.fillStyle='#f1d9a7';c.fillRect(0,0,w,h)
 c.scale(w/32,w/32);c.translate(16,16)
 const line=(pts,stroke,width,fill=null)=>{
   c.beginPath()
   for(const [x,z] of pts)c.lineTo(x,z)
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
 }
 for(let i=0;i<910;i++){
   let x=r()*32-16,y=r()*32-16
   const grad=c.createRadialGradient(x,y,0,x,y,.14+r()*1.8)
   grad.addColorStop(0,i%3?'#88551915':'#ffffea37');grad.addColorStop(1,'transparent')
   c.fillStyle=grad;c.fillRect(x-2,y-2,4,4)
 }
 for(let i=-3;i<=3;i++){
   const x=i*5.12+.49
   const grad=c.createLinearGradient(x-.24,0,x+.34,0)
   for(const [u,col] of [[0,'#64391400'],[.38,'#58341c17'],[.44,'#61351b38'],[.48,'#fff4ccad'],[1,'#fff0c400']] as const)grad.addColorStop(u,col)
   c.fillStyle=grad;c.fillRect(x-.25,-16,.68,32)
 }
 for(let z=-16;z<16;z+=.2){
   const X=river(z)
   for(const k of [-1,1])line([[X+k*.89,z],[X+k*(.97+r()*.2),z-.08]],'#73482790',.012)
 }
 for(let j=0;j<38;j++){
   const x=r()*26-13,z=r()*22-11
   if(z>-6&&z<5&&Math.abs(x)<7)continue
   for(let i=0;i<7;i++){
     let pts=[]
     for(let k=0;k<=90;k++){
       const a=k*PI/45,d=.72+i*.115+.23*Math.sin(3*a+j)+.08*Math.cos(7*a+j)
       pts.push([x+1.46*d*Math.sin(a),z+d*Math.cos(a)])
     }
     line(pts,'#96673650',.012)
   }
 }
 for(const [x,z,s] of [[4.7,-4,4.3],[-4.7,-1.3,3.8],[-7.3,1.26,1.45],[7.44,4.4,1.42],[4.56,.13,1.65]]){
   for(let i=0;i<4;i++){
     const pts=[]
     for(let k=0;k<=112;k++){
       const a=k*PI/56,d=s*(1+.063*Math.sin(5*a)+.035*Math.cos(13*a)+r()*.022)-i*.097
       pts.push([x+d*Math.cos(a),z+d*.79*Math.sin(a)])
     }
     line(pts,'#78582e75',.019,i===2?'#92924b62':null)
   }
 }
 c.lineJoin='round';c.lineCap='round'
 for(const path of [route,[[1.5,2.18],[1.12,.49],[.58,-.75],[1.75,-2.26],[4.59,-4.63],[5.7,-8.77]],[[2.27,2.71],[2.86,4.43],[5.15,5.71],[7,9]], [[-4.8,1.55],[-5.37,2.72],[-5.85,4.53],[-8.85,6.43],[-9.35,8.42]]]){
   line(path,'#9e693f99',.79);line(path,'#f8e6be',.74)
   c.setLineDash([.09,.08]);line(path,'#965f3790',.63);c.setLineDash([]);line(path,'#f8e6be',.6)
 }
 for(let i=0;i<7800;i++){
   const x=r()*26-13,z=r()*23-11
   line([[x,z],[x+.026+r()*.034,z-.043]],'#673f2155',.009)
 }
}
export function grounds(scene,b,folds){
 const map=texture('parchment',2048,2048,draw,18)
 const sheet=new T.Shape([[-16,-16],[16,-16],[16,16],[-16,16]].map(([x,y])=>new T.Vector2(x,y)))
 sheet.holes.push(new T.Path([[1.61,-4.79],[1.61,-3.45],[4.07,-3.45],[4.07,-4.79]].map(([x,y])=>new T.Vector2(x,y))))
 const page=new T.ShapeGeometry(sheet),uv=page.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/32,.5+uv.getY(i)/32)
 const plane=new T.Mesh(page,b.ink('folio',()=>({map})))
 const outer=new T.Mesh(new T.PlaneGeometry(138,138),b.ink('edge',()=>({color:0xf1d9a7})))
 outer.rotation.x=-PI/2;outer.position.y=-1.1;scene.add(outer)
 plane.rotation.x=-PI/2;plane.receiveShadow=true;scene.add(plane)
 const water=texture('river',128,2048,(c,w,h)=>{
   const r=random(512)
   c.fillStyle='#77a19f';c.fillRect(0,0,w,h)
   for(let j=0;j<1400;j++){
     c.fillStyle=j%2?'#fff9d9a5':'#3a696a82'
     c.fillRect(r()*w,r()*h,5+r()*26,1.3)
   }
 },21)
 for(let j=0;j<3;j++){
   const pts=[]
   for(const sign of [-1,1])for(let k=0;k<=140;k++){
     const z=(k/140-.5)*30*sign
     pts.push([river(z)+(.88-j*.062+.03*Math.cos(z*4))*sign,-z])
   }
   const g=b.shape('bank '+j,()=>cut(pts,.014))
   b.add(g,j===2?b.ink('stream',()=>({map:water})):b.paper,['#a87642','#fff0c9',null][j],0,.015+j*.019,0,1,1,1,0,-PI/2)
 }
 const arch= b.shape('bridge arch',()=>cut([[-1.475,0],[-1.475,.11],[-.96,.34],[0,.513],[.96,.34],[1.475,.11],[1.475,0],[1,0],[.7,.178],[.34,.246],[0,.26],[-.34,.246],[-.7,.178],[-1,0]],.09))
 const hinge=folds.create(-1.02,0,1.52,.91)
 for(const z of [1.53,2.47])b.add(arch,b.paper,'#ab7749',-1.025,0,z,1,1,1,0,0,0,hinge)
 for(let end of [left+.08,right-.08])for(let z of [1.5,2.5]){
   b.block('#865535',end,.28,z,.078,.53,.08,0,0,0,hinge)
   b.block('#533a24',end,.52,z,.14,.048,.138,0,0,0,hinge)
   b.add(b.box,b.ink('lantern',()=>({emissive:0xffaf3e,emissiveIntensity:1.32})),null,end,.646,z,.094,.21,.093,0,0,0,hinge)
   b.block('#65462c',end,.765,z,.16,.05,.16,0,0,0,hinge)
   b.block('#b78139',end,.836,z,.069,.097,.069,0,0,0,hinge)
 }
 for(let i=0;i<20;i++){
   const x=left+(i+.5)*(right-left)/20,y=roadY(x),a=Math.atan(.42*Math.cos((i+.5)/20*PI))
   b.block(i%3?'#f4e3c3':'#dbc6ac',x,y-.056,2,.161,.085,1,0,0,a,hinge)
   for(const z of [1.52,2.48]){
     b.block('#815033',x,y+.185,z,.17,.044,.049,0,0,a,hinge)
     if(i%2===0)b.block('#b28756',x,y+.064,z,.047,.294,.062,0,0,0,hinge)
   }
 }
 // A cutaway stair under a hinged leaf. The risers descend to the visual floor of the slot.
 const x=2.84,z=4.12
 const lid=folds.create(x,.11,z-.67,0,-1.85,'secret')
 b.block('#48291c',x,-.89,z,2.49,.044,1.39)
 for(let s of [-1,1]){
   b.block('#694633',x,-.43,z+s*.67,2.47,.9,.04)
   b.block('#614029',x+s*1.23,-.43,z,.045,.9,1.36)
 }
 for(let i=0;i<10;i++)b.block(new T.Color('#efbf87').multiplyScalar(.26+i*.084),x-1.105+i*.246,-.8+i*.086,z,.247,.1,1.34)
 b.block('#9b6935',x,.11,z,2.54,.034,1.42,0,0,0,lid)
 b.block('#d6b477',x,.134,z,2.43,.022,1.32,0,0,0,lid)
 for(let s of [-1,1])b.block('#97512b',x+s*.88,.15,z,.09,.018,1.36,0,0,0,lid)
 const sign=texture('underleaf',512,256,(c,w,h)=>{
   c.fillStyle='#e3c897';c.fillRect(0,0,w,h)
   c.strokeStyle=c.fillStyle='#713e24';c.lineWidth=2;c.strokeRect(13,13,486,230);c.strokeRect(19,19,474,218)
   c.textAlign='center';c.font='22px Georgia';c.fillText('✧     P A S S A G E    I     ✧',256,64)
   c.font='bold 46px Songti SC';c.fillText('城堡下的密道',256,141)
   c.font='italic 24px Georgia';c.fillText('Sub terra • vestigia',256,198)
 },20)
 b.add(b.shape('inset',()=>new T.PlaneGeometry(1,1)),b.ink('inscription',()=>({map:sign})),null,x,.09,z,2.47,1.35,1,0,PI/2,0,lid)
 b.block('#8e3620',x,.169,z,.39,.045,.39,PI*.25,0,0,lid)
}
