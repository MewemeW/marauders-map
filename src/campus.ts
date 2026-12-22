import {PI,cut,texture,random} from './bank'
import * as T from 'three'
const cream='#fce4ac',oak='#885335',slate='#405668',gold='#e7aa3c'
export function campus(b,folds){
 const {add,block,paper,shape,ink}=b
 const oval=shape('oval',()=>cut(Array.from({length:80},(_,i)=>[.5*Math.sin(i*PI/40),.5*Math.cos(i*PI/40)]),.025))
 const flag=shape('swallowtail')
 const hoop=shape('goal ring',()=>new T.TorusGeometry(.146,.023,5,24))
 const colours=['#a43726','#266562','#e29a26','#345488']
 const pitch=ink('striped turf',()=>({map:texture('pitch',768,384,(g,w,h)=>{
   for(let j=0;j<16;j++){
     g.fillStyle=j%2?'#8ca551':'#788e4d';g.fillRect(j*48,0,48,h)
   }
   g.strokeStyle='#f9e3ae';g.lineWidth=4
   g.beginPath();g.ellipse(384,192,362,173,0,0,2*PI);g.stroke()
   g.beginPath();g.arc(384,192,69,0,2*PI);g.moveTo(384,19);g.lineTo(384,365);g.stroke()
   for(const x of [50,718]){g.beginPath();g.arc(x,192,94,0,PI*2);g.stroke()}
 },34)}))
 const x=-16.84,z=-5.55
 for(const [i,m] of [paper,paper,pitch].entries())add(oval,m,[oak,cream,null][i],x,.03+.029*i,z,8.65-i*.2,4.43-i*.17,1,0,-PI/2)
 for(const s of [-1,1])for(let k=-1;k<=1;k++){
   const X=x+s*3.12,Z=z+.49*k,h=.92-.13*Math.abs(k)
   block(oak,X,h/2,Z,.052,h,.052)
   add(hoop,paper,gold,X,h+.13,Z,1,1,1,.83*s)
 }
 for(let i=0;i<40;i++){
   const a=2*PI*i/40,X=x+4.53*Math.sin(a),Z=z+2.38*Math.cos(a),yaw=Math.atan2(Math.sin(a),1.9*Math.cos(a))
   if(i===4||i===5)continue
   const base=folds.create(X,0,Z,.51+i*.018)
   const box=(c,y,w,h,d,offset=0)=>block(c,X+offset*Math.sin(yaw),y,Z+offset*Math.cos(yaw),w,h,d,yaw,0,0,base)
   if(i%4){
     for(let j=0;j<3;j++)box(j===2?cream:oak,.16+.079*j,.78-.36*Math.abs(Math.sin(a)),.12,.145,.13*j)
     continue
   }
   const c=colours[Math.floor(i/4)%4],H=i%8?1.5:1.86
   for(let j=0;j<6;j++)box(j%2?cream:c,(j+.5)*H/6,.55,H/6,.51)
   for(let k of [-1,1])box(oak,H*.5,.59,H,.035,k*.26)
   box(c,H,.71,.26,.68);box(cream,H+.14,.75,.06,.72)
   for(const k of [-1,1])for(const l of [-1,1]){
     const dx=.28*(k*Math.cos(yaw)+l*Math.sin(yaw)),dz=.28*(l*Math.cos(yaw)-k*Math.sin(yaw))
     block(oak,X+dx,H+.32,Z+dz,.044,.38,.044,yaw,0,0,base)
   }
   for(let j=0;j<4;j++){
     const r=yaw+j*PI/2
     add(shape('roof fold'),paper,j%2?c:slate,X+.427*Math.sin(r),H+.49,Z+.427*Math.cos(r),.86,.69,1,r,-.67,0,base)
   }
   box(gold,H+1.09,.032,.6,.032)
   add(flag,paper,c,X,H+1.19,Z,.48,.19,1,0,0,0,base)
 }
 // Lake contour, inlet and deeper paper inlays. The last two bends meet the river strip.
 const shore=shape('lake edge',()=>cut([[-10,1],[-9,2.7],[-6,3.42],[-4,3.54],[-3,3.24],[-1,2.6],[1,3.16],[2.3,2.87],[3.5,2.65],[4.8,2.08],[6,1.52],[6.58,.94],[6.5,-.06],[7,-1.32],[5.4,-1.67],[4.54,-2.66],[3,-3.71],[.11,-3.3],[-1.5,-4],[-3,-4.1],[-6,-3.8],[-9,-2.35]],.016))
 const water=ink('stream')
 for(let i=0;i<5;i++){
   const s=[1.035,1.02,1,.92,.78][i]
   add(shore,i<2?paper:water,['#787640','#f4da94','#dbffff','#91e2f1','#6ea2bc'][i],-12,.016+i*.019,8,s,s,1,0,-PI/2)
 }
 const r=random(819)
 for(let j=0;j<100;j++){
   const a=r()*PI*2,v=r()**.5
   block(j%3?'#9fcec1':cream,-12+Math.cos(a)*v*6.15,.106,8+Math.sin(a)*v*2.48,.09+r()*.33,.009,.025,-.15+r()*.3)
 }
 for(let i=0;i<20;i++)block(i%2?oak:'#ab8356',-7.85,.145,5+i*.098,.82,.08,.09)
 for(let s of [-1,1])for(let j=0;j<4;j++)block(oak,-7.85+s*.39,.17,5+j*.61,.06,.34,.07)
 const slateRoof=shape('slate face'),gable=shape('roof fold')
 function house(x,z,w,h,d,c,mark=''){
   const base=folds.create(x,0,z,1+r()*.78)
   const box=(col,X,y,Z,W,H,D)=>block(col,X,y,Z,W,H,D,0,0,0,base)
   const rise=d*.69
   box('#c9a66e',x,h/2,z,w,h,d)
   box(oak,x,.1,z,w+.08,.16,d+.08)
   for(let s of [-1,1]){
     const v=d*.61
     add(slateRoof,ink('shingles'),c,x,h+rise/2,z+s*v*.5,w+.21,Math.hypot(rise,v),1,s<0?PI:0,-Math.atan2(v,rise),0,base)
     add(gable,paper,cream,x+s*w*.502,h,z,d,rise,1,s*PI/2,0,0,base)
     box(cream,x,h,z+s*v,w+.23,.047,.052)
     add(b.box,ink('dormer'),null,x+s*w*.32,h*.56,z+d*.5,w*.275,h*.81,.048,0,0,0,base)
     box(oak,x+s*w*.48,h*.5,z+d*.5,.052,h,.066)
   }
   add(b.box,ink('portal'),null,x,h*.46,z+d*.52,w*.29,h*.91,.053,0,0,0,base)
   box(oak,x+w*.27,h+rise*.97,z-.085,.135,.59,.134)
   box(cream,x+w*.27,h+rise*.97+.28,z-.085,.17,.067,.17)
   box(gold,x,h+rise,z,w+.23,.041,.044)
   if(mark){
     const m=ink('placard '+mark,()=>({map:texture(mark,256,64,g=>{
       g.fillStyle='#693123';g.fillRect(0,0,256,64);g.fillStyle=cream;g.strokeStyle=cream;g.lineWidth=3;g.strokeRect(4,4,248,56)
       g.font='bold 43px Songti SC';g.textAlign='center';g.fillText(mark,128,47)
     })}))
     add(b.box,m,null,x,h*.934,z+d*.64,w*.85,w*.2,.055,0,0,0,base)
   }
 }
 house(-7.86,4.95,1.38,.86,.85,'#adcbe5','船 屋')
 house(-2.4,12.08,2.56,.86,.82,'#efa47d','霍格莫德站')
 for(let i=0;i<256;i++){
   const X=-32+i*.25,Z=14.51-.066*X
   block(oak,X,.046,Z,.079,.064,.71,.066)
 }
 for(let k of [-1,1])block(slate,0,.098,14.51+k*.223,64,.064,.068,.066)
 house(10,9,1.54,1.27,1,'#ff9974','蜂蜜公爵')
 house(12.2,8.42,1.8,1.42,.98,'#bed1f2','三把扫帚')
 house(14,9.47,1.45,1.02,1.06,'#aea282','猪头酒吧')
 house(17.6,6.45,1.57,1.53,.99,'#99988d')
 house(18.19,6.78,.82,.82,.84,'#897b6c')
 for(const [X,Z,W,H] of [[8.83,10.91,1.27,.82],[9.8,11.5,.78,.99],[12.82,11.66,1.41,1.04],[14.52,11.29,1.35,.93],[15.27,8.18,1.06,1.31],[8.4,8.04,1.2,.75],[11.12,7.24,.95,1.21]])
   house(X,Z,W,H,.82,r()>.5?'#e39669':'#afc4c8')
 // Conservatories framed in cream paper, printed alternating panes.
 for(let j=0;j<3;j++){
   const X=-10.11+1.95*j,Z=-9.77,h=folds.create(X,0,Z,.69+j*.18)
   block(oak,X,.12,Z,1.62,.24,2.63,0,0,0,h)
   for(let s of [-1,1]){
     block('#9ac6a6',X+s*.76,.5,Z,.055,.63,2.56,0,0,0,h)
     add(gable,paper,'#7eb294',X,.78,Z+s*1.26,1.58,.53,1,0,0,0,h)
     for(let i=0;i<9;i++){
       const z=Z+(i-4)*.31
       block(cream,X+s*.79,.5,z,.046,.66,.051,0,0,0,h)
       block(cream,X+s*.42,1.046,z,.99,.055,.048,0,0,-s*.579,h)
       if(i<8)block((i+j)%2?'#8dbfaa':'#accfc6',X+s*.42,1.026,z+.156,.99,.028,.311,0,0,-s*.579,h)
     }
     for(let k=0;k<4;k++)add(b.box,ink('lancet'),'#d5ffdc',X+(k-1.5)*.39,.49,Z+s*1.25,.37,.64,.055,0,0,0,h)
   }
   block(cream,X,1.32,Z,.082,.091,2.64,0,0,0,h)
   add(b.box,ink('portal'),null,X,.42,Z+1.32,.51,.83,.05,0,0,0,h)
 }
 // Cloister and gate posts.
 block('#c1a16f',-10.72,.052,.49,2.74,.09,2.62)
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)block((i+j)%2?'#e4ce9e':'#f4ddad',-11.82+i*.44,.107,-.61+j*.44,.43,.036,.43)
 for(const [X,Z,A] of [[-10.72,-.74,0],[-11.95,.49,PI/2],[-9.49,.49,PI/2]]){
   const h=folds.create(X,.1,Z,.98)
   for(let j=-2;j<=2;j++)add(shape('gothic arcade'),paper,cream,X+.49*j*Math.cos(A),.12,Z-.49*j*Math.sin(A),.49,.86,1,A,0,0,h)
   block(slate,X,1,Z,2.56,.12,.39,A,0,0,h)
 }
 for(let j=0;j<3;j++)add(oval,paper,[oak,cream,'#57a5bf'][j],-10.72,.15+j*.062,.49,1-j*.12,1-j*.12,2.5,0,-PI/2)
 for(let s of [-1,1]){
   for(let j=0;j<9;j++)block(oak,5.7+s*(.72+.33*j),.34,7.28-s*j*.19,.074,.67,.078)
   for(const y of [.28,.51])block('#b08150',5.7+s*2.05,y,7.28-s*.76,3.15,.069,.076,.52)
   block(cream,5.7+s*.72,.72,7.28,.39,1.44,.39)
   block(slate,5.7+s*.72,1.41,7.28,.5,.11,.5)
   add(b.box,ink('lantern'),null,5.7+s*.72,1.61,7.28,.23,.34,.23)
   block(oak,5.7+s*.72,1.83,7.28,.34,.11,.34)
   for(let j=-3;j<=3;j++){
     block(oak,15+j*.39,.33,2.4+s*1.27,.035,.61,.032)
     add(flag,paper,colours[(j+4)%4],15+j*.39,.48,2.4+s*1.27,.29,.152,.55)
   }
 }
 // The crown is cut from hanging strips, leaving the stair mouth clear.
 const willow=shape('drooping willow',()=>cut([[0,0],[.06,.46],[.2,.73],[.39,.85],[.58,.87],[.85,.75],[1,.44],[.96,.04],[.87,.35],[.82,.16],[.74,.53],[.53,.7],[.32,.7],[.18,.56]],.05))
 const h=folds.create(5.18,.02,3.98,1.13)
 for(let i=0;i<10;i++){
   const a=i*PI/5
   add(willow,paper,['#596b3b','#879342','#bda445'][i%3],5.18,.38+r()*.52,3.98,(Math.cos(a)<-.5?.87:1+r()*.69),1.69+r()*.65,1,a,0,0,h)
   block(oak,5.18+.13*Math.sin(a),.84,3.98+.13*Math.cos(a),.113,1.64,.12,a,.13,0,h)
 }
 // Forest landmarks
 for(let j=0;j<6;j++){
   const a=j*PI/3
   block('#968062',10.35+1.13*Math.sin(a),.45,-10.3+1.13*Math.cos(a),.3,.85+r()*.42,.32,a)
   add(hoop,paper,'#f2e3bd',15,1,-8.1,1+j,1+j,.42)
   block(cream,15,1,-8.1,1.92,.018,.02,0,0,a/2)
 }
}
