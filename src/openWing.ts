import {PI} from './bank'
import {edge,shade,dark,timber,stone,brass,slate,red} from './joinery'
import {portrait,fire,trunk,zodiac,water,plant,orrery} from './houses'
import {chalk} from './lessons'

const both=[-1,1], gold='#ffcf75'
const houses=['#b22639','#2356a3','#107469','#e89e2d']
// Each stage is 16 wide. The cut stops just beyond the furniture.
// Back arcade and diagonal springers stay in place when the front wall is lifted.
function stage(t,id,x,y,z,s,H,colour,draw){
 t.origin(x,z,s,id);t.level(y)
 const {box,pier,window,arch,panel,drum}=t
 box(shade,0,-.31,0,16.6,.55,8.6)
 panel(t.tile,edge,0,-.064,0,16,.128,8)
 box(stone,0,H/2,-4,16.4,H,.48)
 for(const k of both){
   box(stone,8*k,H/2,-.5,.46,H,7.5)
   box(dark,k*7.73,1.13,-.41,.17,2.26,7.04)
   for(const v of [-3.4,2.87])pier(k*7.81,v,H-.48,.32)
   arch(k*7.59,H-3.49,-.24,6.34,3,PI/2)
   window(k*7.7,-.5,2.31,H-3.12,-k*PI/2,2.38)
   box(timber,k*7.56,2.24,-.37,.3,.22,6.27)
   // Lanterns spring from the fluted responds on either side of the cut.
   const u=k*7.35
   box(dark,u,3.22,2.83,.73,.13,.82)
   t.part(t.round,t.glow,gold,u,3.91,3,.42,1.12,.42)
   for(const h of [3.36,4.48])drum(brass,u,h,3,.36,.16)
   for(const q of both)drum(dark,u+q*.22,3.91,3.11,.035,1.07)
   // Pair of crossing ribs, truncated by the plane of the opening.
   arch(0,H-3.51,-.26,16.74,3.07,k*.382)
 }
 drum(brass,0,H-.64,-.26,.38,.48)
 for(const i of [-1,0,1]){
   const u=i*5.1
   box(dark,u,1.08,-3.65,5.1,2.16,.32)
   for(let j=-2;j<=2;j++)box(timber,u+j*.95,1.14,-3.49,.82,1.65,.12)
   box(brass,u,2.13,-3.44,5.1,.12,.28)
   window(u,-3.71,2.52,H-3.03,0,2.28)
   arch(u,H-3.04,-3.23,5.1,2.66)
   if(i!==1)pier(u+2.55,-3.22,H-3,.24)
 }
 for(const [h,c,w] of [[-.58,dark,.15],[-.365,colour,.29],[-.16,brass,.107],[-.047,edge,.13]] as const)box(c,0,h,4.26,16.74,w,.42)
 draw()
 t.origin(0,0);t.level(0)
}
function dorm(t,i){
 const {box,ball,drum}=t,c=houses[i]
 t.mat(c,0,2.56,14.7,2.25)
 for(let j=-1;j<=1;j++){
   const x=j*5
   box(dark,x,.6,-.34,2.99,.72,4.28)
   box(edge,x,1,-.34,2.96,.37,4.26)
   box(c,x,1.23,.23,2.98,.27,3.17)
   box(gold,x,1.38,1.35,3,.05,.17)
   box('#fff4db',x,1.42,-1.79,2.23,.47,.94)
   box(timber,x,1.46,-2.5,3.04,2.85,.2)
   for(const k of both){
     for(const a of both){
       drum(dark,x+1.44*k,2.5,-.34+2.1*a,.116,5)
       ball(brass,x+1.44*k,5.17,-.34+2.1*a,.19)
     }
     for(let q=0;q<5;q++)box(q%2?c:dark,x+1.44*k,3.04,-2.29+q*.24,.25,3.62,.27)
     box(gold,x+1.44*k,2.76,-1.81,.33,.23,1.3)
     box(c,x+1.44*k,4.64,-.34,.2,.54,4.32)
     if(i===0)box(c,x+.78*k,5.34,-.34,1.72,.17,4.67,0,0,-k*.38)
   }
   box(c,x,4.75,-1.67,3.11,.34,1.83)
   box(i===2?'#afdcd6':gold,x,4.73,1.8,3.12,.21,.22)
   for(const k of both){
     box(c,x+k*1.32,4.21,1.79,.39,1.01,.24,0,0,-k*.18)
     box(gold,x+k*1.21,3.78,1.79,.42,.11,.31)
     box(gold,x+k*.96,1.39,.21,.047,.038,1.75)
   }
   box(gold,x,1.39,.24,.49,.052,.49,PI/4)
   drum(timber,x-2, .62,-1.32,.42,1.24);t.candle(x-2,1.24,-1.32,.81)
   trunk(t,x,2.51,c)
   if(i===3)plant(t,x+1.95,-1.16,0,1.18)
 }
}
function chair(t,x,z,a,c){
 const p=(col,u,y,v,w,h,d)=>t.box(col,x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,a)
 p(dark,0,.35,0,3.72,.52,1.76)
 p(c,0,1.28,-.81,3.75,2.16,.46)
 for(const k of both){
   p(c,k*.78,.83,.14,1.53,.56,1.47)
   p(c,k*1.73,1.03,0,.46,1.2,1.84)
   p(k===1?gold:edge,k*.93,1.42,-.34,.84,.82,.41)
   p(brass,k*1.73,1.68,0,.37,.09,1.81)
 }
}
function common(t,i){
 const c=houses[i],{drum,box}=t
 t.mat(c,0,.64,13.76,5.75)
 if(i===1){
   t.part(t.dodec,t.print('star atlas',512,512,zodiac),'#ffffff',0,.12,.76,6,.08,6)
   orrery(t,0,-.57,.14,2.23)
   for(const k of both){
     const x=k*5
     box(dark,x,1.66,-2.79,4.5,3.32,1)
     for(let j=0;j<5;j++){
       box(timber,x,j*.64+.19,-2.21,4.62,.09,.63)
       for(let l=-6;l<=6;l++)box([red,slate,brass,edge][(l+6+j)%4],x+l*.334,j*.64+.49,-2.12,.29,.45,.38)
     }
   }
 }else if(i===2){
   for(const k of both){
     t.panel(t.print('lake light',256,256,water),'#ffffff',k*5,3.75,-3.12,4.27,5.12,.15)
     t.hoop('#a2ccae',k*5,3.7,-2.97,4.16)
     for(let j=-1;j<=1;j++)box('#89beac',k*5+j*1.22,3.7,-2.93,.14,5.23,.25)
   }
   fire(t,0,-2.19,c)
   for(let j=0;j<3;j++)drum(j===1?gold:c,0,.12+j*.05,2.12,1.72-j*.26,.07)
 }else if(i===3){
   for(let j=0;j<3;j++)t.part(t.round,t.paper,[dark,gold,timber][j],0,2.73,-3.1+j*.15,5.38-.45*j,.25,5.38-.45*j,0,PI/2)
   t.ball(gold,1.53,2.68,-2.48,.22)
   for(const k of both)for(let j=-1;j<=1;j++){
     const x=k*5.01+j*1.49
     drum(timber,x,1.19,-2.36,.77,2.36)
     for(const y of [.32,1.99])drum(dark,x,y,-2.36,.8,.13)
     plant(t,x,-2.36,2.4,j?1.24:2.1)
   }
   drum(timber,0,.6,.91,.59,1.2);drum(brass,0,1.27,.91,2.15,.24)
   for(let j=-1;j<=1;j++)drum(edge,j,1.54,1.62,.31,.34)
   plant(t,0,.41,1.38,1)
 }else{
   fire(t,0,-2.19,c)
   for(const k of both)portrait(t,4.92*k,3.57,-3.18,2.82)
   drum(timber,0,.54,2.12,1.42,1)
   for(let u=0;u<6;u++)for(let v=0;v<6;v++)box((u+v)%2?edge:dark,(u-2.5)*.32,1.1,2.12+(v-2.5)*.32,.32,.12,.32)
 }
 if(i===0||i===2)for(let j=-2;j<=2;j++){
   t.part(t.round,t.glow,gold,j*.42,.96,-.56,.3,1.02-.22*Math.abs(j),.25)
 }
 for(const k of both)chair(t,k*4.94,.76,-k*.85,c)
}
export function residenceTower(t,s,west,x,z,b){
 const i=west?1:0,c=houses[i]
 t.box(stone,x,9.59,z,33.6,9.47,17)
 for(let k=-2;k<=2;k++)t.panel(b.ink("tracery"),edge,x+6.57*k,10,z+8.58,6.58,8.64,.36)
 t.box(dark,x,49.78,z+8.72,34,.46,.56)
 t.box(edge,x,50.19,z+8.74,34,.41,.72)
 for(const k of both){
   t.panel(b.ink("shingles"),edge,x+k*13.71,51.38,z,7.32,.55,17.2,0,0,-k*.46)
 }
 for(let j=-2;j<=2;j++){
   const u=x+j*6.57
   t.arch(u,10.68,z+8.93,6.52,3.47)
   for(const k of both)t.box(edge,u+k*3.19,10,z+8.87,.43,8.97,.62)
 }
 for(let j=0;j<2;j++)stage(t,west?(j?"eagleBed":"8:D"):(j?"lionBed":"8:K"),x,15+j*17,z,2,8.5,c,()=>j?dorm(t,i):common(t,i))
 t.box(stone,x,49,z,33.5,1.45,17.6)
 for(const k of both)s.spire(x+16*k,z-6,2.51,6,48,14)
}

function lesson(t,id){
 const {box,ball,hoop,drum,mat,candle,panel}=t
 function desk(x,z,w){
   for(const k of both)box(dark,x+k*(w/2-.32),.59,z,.37,1.18,1.46)
   box(timber,x,1.23,z,w,.28,1.79)
   box(brass,x,1.19,z+.89,w,.08,.08)
   box(edge,x-1,1.42,z+.18,1.19,.08,.89,-.24)
 }
 if(id==='0:A'){
   for(const k of both){
     box(dark,k*4,2.31,-2.87,7.13,4.6,.93)
     for(let j=0;j<4;j++){
       box(timber,k*4,j+ .37,-2.39,7.17,.17,1)
       for(let i=-4;i<=4;i++){
         const x=k*4+i*.73
         drum([red,brass,'#639790','#ac709c'][4+i+j&3],x,j+.78,-2.26,.27,.63)
         drum(gold,x,j+1.16,-2.26,.14,.13)
       }
     }
   }
   for(let j=-1;j<=1;j++){
     const x=j*4.9,z=j?.4:2.11
     desk(x,z,4.23)
     drum('#ee7021',x,1.62,z,1.08,.5)
     ball('#263345',x,2.64,z,1.38,1.86)
     drum(dark,x,3.32,z,1.33,.22)
     drum(['#91de72','#b682c3','#59cec1'][j+1],x,3.48,z,1.19,.11)
     for(const k of both)hoop(brass,x+k*1.32,2.99,z,.81)
     box(timber,x+.39,4.11,z,.17,2.3,.17,0,0,-.37)
   }
   return
 }
 if(id==='8:E'){
   mat('#72264d',0,.43,14,6.53)
   for(let i=-1;i<=1;i++){
     const x=i*4.81,z=i?-.6:1.67
     drum(dark,x,.64,z,.51,1.29)
     drum('#832c55',x,1.32,z,2.08,.41)
     drum(brass,x,1.64,z,.87,.27)
     ball('#99dfe2',x,2.67,z,1.01)
     ball(edge,x-.41,3.14,z+.79,.17)
     for(const k of both){
       drum(red,x+k*1.29,.53,z+1.51,.72,1.06)
       drum(edge,x+k*1.3,1.79,z+.5,.28,.54)
       box('#843357',x+k*1.87,3.93,-2.71,.85,7.49,.32)
       box(brass,x+k*1.87,2.75,-2.71,1,.28,.48)
     }
   }
   return
 }
 if(id==='office'){
   mat('#293862',0,.64,11,6.45)
   orrery(t,-5,-.84,0,1.71)
   for(const k of both)portrait(t,k*4.97,3.81,-3.18,2.4)
   box(dark,0,2.32,-1.23,2.94,4.64,.55)
   box(red,0,2.51,-.89,2.49,3.61,.31)
   for(const k of both){drum(brass,k*1.44,2.57,-1.13,.125,5.14);ball(gold,k*1.44,5.21,-1.13,.29)}
   desk(0,1.42,7.6)
   box(dark,0,.61,2.04,6.82,1.2,.22)
   for(let i=-2;i<=2;i++)box(timber,1.32*i,.66,2.19,1.12,.87,.15)
   for(let j=0;j<4;j++)box(j%2?slate:red,-2.75,1.53+j*.25,1.49,1.39,.24,.94,j*.21)
   drum(brass,1,1.61,1,.31,.58)
   box(edge,1.39,2.98,1,.34,2.56,.13,0,0,-.33)
   for(const j of [-1,0,1])candle(2.81+j*.39,1.39,1.61,1.28-.3*Math.abs(j))
   drum(stone,5.65,1.32,.48,.79,2.63)
   drum(gold,5.65,2.71,.48,1.46,.47)
   drum('#7eced5',5.65,2.98,.48,1.29,.11)
   return
 }
 box(timber,0,3.45,-2.87,7.69,4.38,.43)
 panel(t.print('chalk diagrams',512,256,chalk),'#ffffff',0,3.45,-2.63,7.2,3.87,.14)
 if(id==='2:C'){
   for(const k of both){
     portrait(t,k*5.64,4,-3,2.87)
     desk(k*4,1.64,5.57)
     for(let j=0;j<4;j++)box(j%2?slate:red,k*4,1.53+j*.29,1.49,2.13,.26,1.28,j*.21)
   }
   orrery(t,0,.47,0,1.64)
 }else if(id==='2:M'){
   mat(red,0,.54,4.23,6.7)
   for(const k of both)for(const j of [-1,1]){
     const x=k*(4.81+j),z=j*1.87
     drum(dark,x,.19,z,1.21,.38);drum(timber,x,1.76,z,.21,3.52)
     for(let a=0;a<3;a++)t.part(t.round,t.paper,[red,edge,red][a],x,2.33,z+.23+a*.11,2.45-a*.78,.16,2.45-a*.78,0,PI/2)
   }
   for(let j=-9;j<=9;j++){
     const x=j*.68,y=5.23+.49*Math.sin(j*.61)
     box(edge,x,y,1,.85,.27,.38,0,0,.41*Math.cos(j*.61))
     if(Math.abs(j)<6)for(const k of both){
       box(edge,x,y-.29,1+k*.59,.13,.16,1.4,0,k*.47)
       box(stone,x,y-1.06,1+k*1.21,.16,1.02,.16)
     }
   }
   ball(edge,6.34,4.89,1,.96,1.31);ball(dark,6.43,5,1.94,.25)
 }else if(id==='4:F'){
   for(let j=0;j<3;j++)for(let k=-3;k<=3;k++){
     const a=k*.38,r=3+j*1.92,x=r*Math.sin(a),z=-2.8+r*.89*Math.cos(a)
     box(dark,x,.39+j*.26,z,r*.37,.78+j*.52,1.19,a)
     box(timber,x,.85+j*.52,z,r*.39,.17,1.21,a)
     for(const s of both)box(edge,x+s*.29,1.06+j*.52,z,.59,.097,.82,a,0,s*.28)
     if(j===2)box('#fff8cd',x,3.61+.62*Math.cos(k*4),z,.28,.19,1.68,a,.78,.45)
   }
 }else{
   for(const k of both)for(const j of [-1,1]){
     const x=k*3.65,z=j*1.91
     desk(x,z,6.52)
     for(const s of both)box(dark,x+s*1.52,.56,z+1.32,1.44,1.12,.67)
     if(id==='2:A'){
       drum(timber,x,1.51,z,.95,.26)
       for(let l=0;l<12;l++)drum(brass,x+.86*Math.sin(l*PI/6),2.47,z+.86*Math.cos(l*PI/6),.057,1.78)
       for(const a of [0,PI/2])hoop(gold,x,3.26,z,1.87,a)
       ball(shade,x,2,z,.51);ball(dark,x+.36,2.21,z,.28)
     }else{
       for(const h of [1.57,3.89])box(dark,x,h,z,3.42,.21,.29)
       for(let l=-2;l<=2;l++){
         drum(brass,x+l*.69,2.69,z,.053,2.3)
         for(let m=0;m<3;m++)ball(m===2?red:gold,x+l*.69,1.9+m*.46+.42*Math.cos(l*2)**2,z,.25,.4)
       }
     }
   }
 }
}
// Drawing and clicking use the same cut centres.
export const wings=[
 ['0:D',-73,-9,40,1.53,9.6,2],['0:F',-47,-9,40,1.55,9.6,2],['0:A',-21,-9,40,1.54,9.6],
 ['0:G',32,-9,46,1.56,9.6,3],['0:H',58,-9,46,1.56,9.6,3],
 ['2:A',-59,21,-51,1.6,9],['2:M',-32,21,-51,1.6,9],
 ['8:E',-59,35.4,-51,1.6,9],['6:K',-32,35.4,-51,1.6,9],
 ['4:F',22,21,-52,1.67,10],['2:C',49.8,21,-52,1.67,10],['office',-9,63,0,1.65,9]
] as const
export function openWings(t,b,s){
 const {box,panel,arch}=t
 for(const [id,x,y,z,size,h,i] of wings){
   const c=houses[i]||timber
   stage(t,id,x,y,z,size,h,c,()=>i===undefined?lesson(t,id):id==='0:D'||id==='0:H'?dorm(t,i):common(t,i))
   if(y<0){
     box(shade,x,-13.55,z,16.82*size,7.2,8.99*size)
     for(let j=-1;j<=1;j++){
       panel(b.ink('tracery'),'#88c3bb',x+j*8.4,-13.56,z+4.49*size,8.45,7.18,.42)
       arch(x+j*8.4,-14.62,z+4.49*size+.21,8.4,4.27)
     }
     box(stone,x,5.98,z,16.85*size,.99,8.86*size)
     box(edge,x,6.54,z+4.39*size,16.85*size,.41,.55)
   }
 }
 for(const [x,y,z,w] of [[-45.5,49.8,-51,54],[35.9,37.65,-52,55.6]]){
   box(edge,x,y,z,w,.77,15.34)
   if(x>0){
     for(const [u,w] of [[10.6,6.3],[57.8,10.2]]){
       panel(b.ink('shingles'),edge,u,y+3,z,w,.73,16.73,0,.38)
       s.dormer(u,y+.23,z+7.67,2.48,0)
     }
     continue
   }
   for(const k of both){
     panel(b.ink('shingles'),edge,x,y+4.23,z+k*3.95,w+.7,.57,11.83,0,k*.821)
     s.spire(x+k*26,z-4,3.38,19,53,14)
   }
   for(let j=-3;j<=3;j++)s.dormer(x+j*7.39,51,z+7.68,2.44,0)
   box(slate,x,58.46,z,55,.52,.72)
 }
}
