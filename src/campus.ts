import {village} from './village'
import {glade} from './glade'
import {stadium} from './stadium'
import {glasshouses} from './glasshouses'
import {lakeEdge} from './ferry.js'
import {english,onLanguageChange,t} from './language.js'
import {PI,cut,texture,random} from './bank'
const cream='#fce4ac',oak='#885335',slate='#405668',gold='#e7aa3c'
export function campus(b,folds){
 const {add,block,paper,shape,ink}=b
 const oval=shape('oval',()=>cut(Array.from({length:80},(_,i)=>[.5*Math.sin(i*PI/40),.5*Math.cos(i*PI/40)]),.025))
 const flag=shape('swallowtail')
 const colours=['#a43726','#266562','#e29a26','#345488']
 stadium(b,folds,oval)
 // Lake contour, inlet and deeper paper inlays. The last two bends meet the river strip.
 const shore=shape('lake edge',()=>cut(lakeEdge,.016))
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
 for(let i=0;i<27;i++)block(i%2?oak:'#ab8356',-7.85,.145,5+i*.098,.82,.08,.09)
 for(let s of [-1,1])for(let j=0;j<4;j++)if(s<0||j!==1)block(oak,-7.85+s*.39,.17,5+j*.61,.06,.34,.07)
 // An open gangway between the two rows of boats. Both sides are flush
 // with their gunwales at the end of the crossing.
 for(let j=0;j<43;j++)block(j%2?oak:'#ab8356',-8.31-j*.098,.145,7.35,.093,.08,.42)
 // The side landing clears the boathouse. Leave its entrance free of posts.
 for(let j=0;j<5;j++)block(j%2?oak:'#ab8356',-7.39+j*.1,.145,5.64,.095,.08,.4)
 for(let j=0;j<4;j++)block(j%2?oak:'#ab8356',-7.19+j*.037,.105-j*.035,5.38-j*.12,.46,.077,.114)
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
       g.font=english?'bold 33px Georgia':'bold 43px Songti SC';g.textAlign='center';g.fillText(t(mark),128,english?43:47,234)
     },12,onLanguageChange)}))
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
 village(b,folds)
 // Preserve the seeded willow silhouette after separating the village.
 for(let i=0;i<19;i++)r()
 glasshouses(b,folds)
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
 glade(b,folds)
}
