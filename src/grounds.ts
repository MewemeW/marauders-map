import {english,onLanguageChange,t} from './language.js'
import {passageSteps,left,right,roadY} from './steps.js'
import {hollowRimPoints} from './hollowShape.js'
import * as T from 'three'
import {PI,random,texture,cut} from './bank'
import {fields,river,halfWidth,hedges} from './meadow'
// Index each face of a paper strip directly. Shared row edges keep the UVs
// continuous and separate sides preserve a sharp cut without a vertex weld.
function riverStrip(layer){
 const n=216,positions=[],uv=[],rim=[],indices=[]
 for(let i=0;i<=n;i++){
   const z=9.8-34.8*i/n,x=river(z),w=halfWidth(z)-layer*.065+.019*Math.cos(z*6)
   const corners=[[x-w,.007],[x+w,.007],[x+w,-.007],[x-w,-.007]]
   for(let j=0;j<4;j++){
     const a=positions.length/3
     for(const k of [j,(j+1)%4]){
       const [X,depth]=corners[k]
       positions.push(X,-z,depth);uv.push(.5+X/12,i/n);rim.push(j%2)
     }
     if(i<n)indices.push(a,a+1,a+8,a+8,a+1,a+9)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('cutRim',new T.Float32BufferAttribute(rim,1))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function grounds(scene,b,folds){
 hedges(b,folds)
 const map=texture('meadow paper',3072,2304,fields,24)
 const sheet=new T.Shape([[-32,-24],[32,-24],[32,24],[-32,24]].map(([x,y])=>new T.Vector2(x,y)))
 sheet.holes.push(new T.Path([[1.61,-4.79],[1.61,-3.45],[4.07,-3.45],[4.07,-4.79]].map(([x,y])=>new T.Vector2(x,y))))
 sheet.holes.push(new T.Path(hollowRimPoints(48,1).map(([x,z])=>new T.Vector2(x,-z))))
 const page=new T.ShapeGeometry(sheet),uv=page.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/64,.5+uv.getY(i)/48)
 const plane=new T.Mesh(page,b.ink('folio',()=>({map})))
 const outer=new T.Mesh(new T.PlaneGeometry(138,138),b.ink('edge',()=>({color:0xbfc57e})))
 outer.rotation.x=-PI/2;outer.position.y=-1.1;scene.add(outer)
 plane.rotation.x=-PI/2;plane.receiveShadow=true;scene.add(plane)
 const water=texture('river',384,2048,(c,w,h)=>{
   const r=random(512)
   c.fillStyle='#57a6a4';c.fillRect(0,0,w,h)
   for(let j=0;j<3500;j++){
     c.fillStyle=j%2?'#fff9d9a5':'#3a696a82'
     c.beginPath();c.ellipse(r()*w,r()*h,1+r()*8,.52+r()*.71,r()*.12-.06,0,2*PI);c.fill()
   }
 },21)
 for(let j=0;j<3;j++){
   const g=b.shape('bank '+j,()=>riverStrip(j))
   b.add(g,j===2?b.ink('stream',()=>({map:water})):b.paper,['#858444','#e2da94',null][j],0,.015+j*.019,0,1,1,1,0,-PI/2)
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
 for(const [i,t] of passageSteps.entries())b.block(new T.Color('#efbf87').multiplyScalar(.26+i*.084),t.x,t.y-.05,t.z,.247,.1,1.34)
 // A dark stone throat at the bottom of the real stairs, below the shut flap.
 for(let i=0;i<9;i++){
   const a=(i+.5)*PI/9
   b.block(i%2?'#53433c':'#816141',1.79,-.57+.48*Math.sin(a),z+.49*Math.cos(a),.34,.14,.193,0,-a+PI/2)
 }
 for(const k of [-1,1]){
   b.block('#432919',1.79,-.67,z+.49*k,.33,.25,.14)
   for(let i=0;i<8;i++)b.block(i%2?'#573e30':'#866853',1.82+i*.271,-.104,z+.63*k,.263,.151,.116)
 }
 b.block('#130f17',1.674,-.492,z,.05,.595,.89)
 b.block('#9b6935',x,.11,z,2.54,.034,1.42,0,0,0,lid)
 b.block('#d6b477',x,.134,z,2.43,.022,1.32,0,0,0,lid)
 for(let s of [-1,1])b.block('#97512b',x+s*.88,.15,z,.09,.018,1.36,0,0,0,lid)
 const sign=texture('underleaf',512,256,(c,w,h)=>{
   c.fillStyle='#e3c897';c.fillRect(0,0,w,h)
   c.strokeStyle=c.fillStyle='#713e24';c.lineWidth=2;c.strokeRect(13,13,486,230);c.strokeRect(19,19,474,218)
   c.textAlign='center';c.font='22px Georgia';c.fillText('✧     P A S S A G E    I     ✧',256,64)
   c.font=english?'bold 39px Georgia':'bold 46px Songti SC';c.fillText(t('打人柳下的密道'),256,141,440)
   c.font='italic 24px Georgia';c.fillText('Sub terra • vestigia',256,198)
 },20,onLanguageChange)
 b.add(b.shape('inset',()=>new T.PlaneGeometry(1,1)),b.ink('inscription',()=>({map:sign})),null,x,.09,z,2.47,1.35,1,0,PI/2,0,lid)
 b.block('#8e3620',x,.169,z,.39,.045,.39,PI*.25,0,0,lid)
}
