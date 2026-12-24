import {brass,dark,edge,slate,timber,red,stone,moss,shade} from './joinery'
import {PI} from './bank'
import {portrait} from './houses'

const sides=[-1,1],ivory='#fff4d2',wine='#7d2643',jade='#418f83',ink='#24313b'
const books=[slate,red,moss,wine,timber]
const subjects={
 '0:A':['Potions','Antidotes',jade],'2:A':['Transfiguration','Transfiguro',red],
 '2:M':['Defence','Riddikulus',slate],'2:C':['History of Magic','1612',moss],
 '4:F':['Charms','Wingardium Leviosa','#356695'],'6:K':['Arithmancy','Numerology',wine],
 '8:E':['Divination','Tasseography',wine]
}
export const teaching=id=>!!subjects[id]
function board(t,id){
 const [name,text]=subjects[id]
 const map=t.print('lesson '+name,512,256,g=>{
   g.fillStyle='#1e3834';g.fillRect(0,0,512,256)
   g.fillStyle=g.strokeStyle='#f2dfae';g.lineWidth=2;g.textAlign='center'
   g.font='italic 35px Georgia';g.fillText(name,256,49)
   g.strokeRect(10,10,492,236)
   g.beginPath();g.moveTo(84,63);g.lineTo(428,63);g.stroke()
   g.font='italic 27px Georgia';g.fillText(text,256,221)
   g.lineWidth=3
   if(id==='2:A'){
     g.stroke(new Path2D('M81 160L167 98M85 166L171 104M218 131H282L262 116M282 131L262 146M331 168L430 91'))
     for(const [x,y] of [[169,101],[426,94]]){g.beginPath();g.ellipse(x,y,14,6,-.65,0,7);g.stroke()}
   }else if(id==='4:F'){
     g.stroke(new Path2D('M67 155Q140 36 218 125T429 105L401 115M429 105L422 133'))
     g.setLineDash([5,6]);g.stroke(new Path2D('M327 78V174M67 175H443'))
   }else if(id==='6:K'){
     for(let j=0;j<3;j++)g.fillText(['8    1    6','3    5    7','4    9    2'][j],256,103+j*35)
   }else if(id==='2:C'){
     g.stroke(new Path2D('M52 172H460M120 162V95H202V162M120 109H202M311 165V117L339 83L367 117V165M311 118H367M330 166V141H348V166'))
   }else{
     for(let i=0;i<3;i++){g.beginPath();g.arc(256,125,24+i*13,0,2*PI);g.stroke()}
     g.stroke(new Path2D('M80 169L135 83L178 169ZM335 86L378 169L429 86Z'))
   }
 })
 t.box(dark,0,3.7,-5.84,6.62,3.75,.39)
 t.panel(map,ivory,0,3.7,-5.6,6.31,3.35,.14)
 t.box(brass,0,1.9,-5.52,6.8,.14,.46)
}
function book(t,x,y,z,i=0,a=0){
 t.box(books[i%5],x,y+.115,z,1.28,.23,.88,a)
 t.box(edge,x,y+.117,z+.045,1.23,.135,.864,a)
}
function desk(t,x,z,w=4.36){
 for(const s of sides){
   t.box(dark,x+s*(w*.5-.28),.62,z,.23,1.24,1.28)
   t.box(timber,x+s*(w*.5-.28),.13,z,.38,.24,1.48)
 }
 t.box(dark,x,.44,z,w-.4,.16,.19)
 t.box(timber,x,1.25,z,w,.22,1.64)
 t.box(brass,x,1.22,z+.824,w,.055,.031)
}
function quill(t,x,z){
 t.drum(ink,x,1.5,z,.16,.28)
 t.box(brass,x,1.93,z,.042,1.02,.043,0,0,-.34)
 t.box(ivory,x+.21,2.24,z,.235,.83,.05,0,0,-.34)
}
function laboratory(t){
 const {box,ball,drum,hoop}=t
 for(const s of sides){
   const x=s*5.68
   box(dark,x,2.64,-5.31,6.36,5.29,1.14)
   for(let j=0;j<4;j++){
     const y=.27+j*1.22
     box(timber,x,y,-4.77,6.41,.15,1.06)
     for(let i=0;i<7;i++){
       const X=x+(i-3)*.84,h=.44+.23*Math.sin(i*j+2)**2
       drum([jade,wine,'#b66a28','#79955b',slate][(j*2+i)%5],X,y+.1+h/2,-4.61,.32,h)
       drum(brass,X,y+.2+h,-4.61,.17,.21)
       box(edge,X,y+.34,-4.31,.37,.21,.036)
     }
   }
   for(let i=0;i<5;i++){
     const X=x+i*.69-1.4
     drum(shade,X,6.48,-4.57,.043,1.99)
     for(const k of sides)box(k>0?moss:'#83934c',X+k*.13,5.91,-4.53,.26,.85,.16,0,0,k*.35)
   }
   for(let j=0;j<2;j++){
     const X=s*(j?4.68:4.22),z=j?3.08:-1.87
     desk(t,X,z,6.66)
     drum(dark,X,1.47,z,1,.21)
     for(let i=-2;i<=2;i++)t.part(t.round,t.glow,'#ff871c',X+i*.27,1.71,z+.43,.19,.28+.32*Math.cos(i),.18)
     ball(ink,X,2.39,z,1.09,1.4)
     drum('#534336',X,2.96,z,1.08,.19)
     drum(j?jade:'#a4bf60',X,3.07,z,.948,.058)
     for(let i=0;i<5;i++)ball('#d2df98',X+.56*Math.sin(i*5),3.12+(i%3)*.13,z+.4*Math.cos(i),.081+.031*(i%2))
     for(const k of sides)hoop(brass,X+k*1.03,2.65,z,.61)
     box(timber,X+s*.31,3.45,z,.11,2.01,.11,0,0,-s*.39)
     drum(shade,X+2,1.64,z,.51,.55)
     for(let i=-2;i<=2;i++)box(edge,X+2+i*.11,2,z,.052,1.01,.06,0,0,-i*.14)
     book(t,X-2,1.37,z,2+j,.16)
     drum('#9a3c23',X-2.88,1.61,z,.22,.49)
     drum(edge,X-2.88,1.96,z,.1,.23)
   }
 }
 // Suspended brass scales, with chains on both sides of each pan.
 drum(brass,0,1.82,-4.82,.086,3.64)
 box(brass,0,3.52,-4.82,3.95,.12,.16)
 for(const s of sides){
   drum(brass,s*1.62,2.08,-4.82,.68,.15)
   for(const k of sides)box(brass,s*1.62+k*.29,2.84,-4.82,.04,1.53,.04,0,0,k*.4)
 }
}
function teaRoom(t){
 const {box,drum,ball,hoop}=t
 t.mat(wine,0,0,17.25,11.82)
 function cup(x,y,z){
   drum(ivory,x,y+.04,z,.35,.083)
   drum(edge,x,y+.24,z,.23,.32)
   drum('#552e23',x,y+.41,z,.177,.032)
   hoop(brass,x+.249,y+.25,z,.26)
 }
 for(const s of sides){
   const x=5.9*s
   box(dark,x,2.34,-5.22,5.47,4.67,1.26)
   for(let j=0;j<4;j++){
     box(timber,x,.42+j,-4.59,5.6,.15,.91)
     for(let k=-2;k<=2;k++)cup(x+k,.5+j,-4.49)
   }
   for(let i=0;i<7;i++){
     box(i%2?wine:'#97324a',s*(.48+i*.94),6.84,-5.54,.98,3.61,.21+i%2*.25)
   }
   for(let j=0;j<2;j++){
     const X=s*7.55,Z=-2.58+j*6.56
     drum(brass,X,7.63,Z,.04,2.7)
     ball('#b83e4b',X,6.12,Z,.68,1.32)
     drum(brass,X,5.69,Z,.62,.14)
     t.part(t.round,t.glow,ivory,X,5.44,Z,.44,.39,.44)
   }
 }
 box(shade,0,1.74,-5,5.44,3.48,1.85)
 box(ink,0,1.34,-4.05,3.6,2.68,.13)
 box(timber,0,3.5,-4.93,5.81,.28,2.16)
 for(let j=-4;j<=4;j++)t.part(t.orb,t.glow,'#ff942a',j*.32,.8,-3.91,.43,1.83-.8*Math.sin(j*3.6),.41)
 ball('#cb6221',0,1.14,-3.36,.88,1.44)
 hoop(dark,0,1.78,-3.36,1.47)
 box(brass,.89,1.54,-3.36,.31,1.35,.31,0,0,-.84)
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=(i-2)*3.44,z=-2.23+j*2.44
   drum(dark,x,.59,z,.29,1.03)
   drum(j%2?wine:'#9d464d',x,1.11,z,1.04,.25)
   drum(brass,x,1.24,z,1.02,.044)
   if((i+j)%3===0){
     drum(brass,x,1.36,z,.41,.18)
     ball('#8dccd9',x,1.89,z,.48)
     ball(ivory,x-.21,2.13,z+.33,.084)
   }else cup(x,1.27,z)
   for(const k of sides){
     const X=x+k*1.14
     drum('#cc8946',X,.37,z+.83,.385,.63)
     drum(k>0?wine:red,X,.68,z+.83,.397,.18)
   }
 }
}
export function classroom(t,id,x,y,z,s,H){
 t.origin(x,z,s,id);t.level(y)
 const {box,drum,ball,pier,arch,window}=t
 const c=subjects[id][2]
 box(shade,0,-.38,0,19.8,.59,13.6)
 t.panel(t.tile,edge,0,-.065,0,19.42,.13,13.33)
 box(stone,0,H/2,-6.42,19.65,H,.5)
 for(let j=-2;j<=2;j++){
   const X=j*3.74
   box(dark,X,1.06,-6.09,3.72,2.12,.25)
   window(X,-6.09,2.32,H-2.84,0,2.26)
   arch(X,H-2.67,-5.91,3.74,2.26)
 }
 for(const k of sides){
   box(stone,k*9.58,H/2,-.12,.46,H,12.85)
   for(let i=0;i<3;i++){
     const v=i*4.06-4.05
     window(k*9.32,v,2.59,H-2.83,-k*PI/2,2.27)
     box(dark,k*9.24,1.03,v,.26,2.07,4.01)
     box(brass,k*9.06,2.1,v,.19,.14,4.03)
     arch(k*9.16,H-2.94,v,4.06,2.6,PI/2)
   }
   for(let j=0;j<4;j++)pier(k*9.08,j*4.08-6.1,H-.18,.29)
   for(const v of [-2.04,6.1]){
     box(dark,k*8.73,3.46,v,.83,.16,.75)
     t.part(t.round,t.glow,ivory,k*8.73,4.11,v,.47,1.21,.47)
     for(const h of [3.57,4.69])drum(brass,k*8.73,h,v,.37,.13)
   }
   arch(k*6.24,H-3.88,-4.12,6.89,3.51,k*.56)
 }
 for(const [h,col] of [[-.56,dark],[-.36,c],[-.16,brass]] as const)box(col,0,h,6.72,19.88,.19,.3)
 if(id==='0:A')laboratory(t)
 else if(id==='8:E')teaRoom(t)
 else{
   board(t,id)
   t.mat(c,0,.49,3.36,11.83)
   if(id==='2:M'){
     // Boggart wardrobe with an open panel and a brass keyhole.
     const X=-6.15
     box(dark,X,3.14,-4.27,4.41,6.28,2.71)
     box(ink,X,3.11,-2.87,4,5.83,.22)
     box(timber,X-1,3.09,-2.69,1.87,5.76,.21)
     box(timber,X+1.59,3.09,-1.78,1.93,5.76,.24,-1.14)
     for(let j=0;j<3;j++){
       box(dark,X-1,1.24+j*1.85,-2.54,1.47,1.57,.13)
       box(shade,X-1,1.24+j*1.85,-2.44,1.23,1.27,.1)
     }
     ball(brass,X-.31,2.88,-2.31,.15)
     t.arch(X,6.11,-2.96,4.39,1.41)
     for(let j=-1;j<=1;j++){
       const u=5.71+j*1.41
       drum(timber,u,4.72,-4.67,.04,7.35)
       for(let i=0;i<6;i++)ball(edge,u+.143*(i%2),2.19+i*.39,-4.66,.237,.42)
     }
     for(const k of sides)for(let j=0;j<2;j++){
       const X=k*(j?6.86:3.47),Z=2.53-j*2
       drum(dark,X,.16,Z,.93,.32);drum(timber,X,1.67,Z,.13,3.33)
       for(let i=0;i<4;i++)t.part(t.round,t.paper,[red,edge,red,brass][i],X,2.29,Z+.19+i*.08,2.67-i*.69,.13,2.67-i*.69,0,PI/2)
     }
   }else{
     for(const k of sides){
       if(id==='2:C')portrait(t,k*6.31,4.02,-5.91,3.33)
       else t.banner(k*5.64,4.14,-5.45,1.89,4.31,c)
       for(let j=0;j<3;j++){
         const X=k*5.08,Z=-2.53+j*3.29
         desk(t,X,Z,5.73)
         for(const a of sides){
           const u=X+a*1.52
           drum(dark,u,.44,Z+1.29,.38,.88)
           drum(timber,u,.89,Z+1.29,.49,.16)
           box(edge,u,1.39,Z,1.44,.052,.94,a*.093)
           box(dark,u+.26,1.46,Z+.22,.053,.057,1.27,.69)
         }
         quill(t,X+2.47,Z-.34)
         if(id==='2:A'){
           const silver=k>0&&j===2
           for(const a of sides){
             const u=X+1.49*a
             box(silver?'#becbd2':brass,u,1.47,Z-.14,.95,.085,.079)
             if(silver)t.hoop(ivory,u-.5,1.48,Z-.14,.176,0,PI/2)
             else box(red,u-.49,1.48,Z-.14,.19,.15,.16)
           }
           if(j!==1){
             drum(dark,X,1.44,Z,.7,.14)
             for(let i=0;i<12;i++)drum(brass,X+.61*Math.sin(i*PI/6),2.17,Z+.61*Math.cos(i*PI/6),.025,1.39)
             for(const a of [0,PI/2])t.hoop(brass,X,2.78,Z,1.29,a)
             ball(shade,X,1.78,Z,.34,.47);ball(dark,X+.27,1.88,Z+.08,.19)
           }
         }else if(id==='4:F'){
           const Y=2.28+.97*Math.sin(j*2+k)
           for(let i=-5;i<=5;i++){
             const w=.69-.101*Math.abs(i)
             box(ivory,X+i*.166,Y+i*.093,Z,.224,.057,w,-.29,0,.51)
           }
           box(brass,X-.14,Y-.02,Z+.01,2.43,.05,.045,0,0,.51)
         }else if(id==='6:K'){
           for(const a of sides)box(dark,X+a*1.21,2.37,Z,.14,2.04,.22)
           for(let i=0;i<4;i++){
             const h=1.66+i*.49
             box(brass,X,h,Z,2.44,.05,.05)
             for(let l=-2;l<=2;l++)ball(books[i],X+l*.332+.32*Math.sin(j+i),h,Z,.147)
           }
         }else{
           for(let i=0;i<2+j;i++)book(t,X,1.36+i*.23,Z,i+j,.14*i)
           for(let i=0;i<2;i++)drum(edge,X-2.56+.32*i,1.81,Z,.148,.89)
         }
       }
     }
     desk(t,0,-3.67,3.61)
     book(t,0,1.37,-3.67,1)
     quill(t,1.33,-3.77)
     if(id==='4:F')for(let j=0;j<7;j++)book(t,-1.06,j*.23,-2.12,j,.17*Math.sin(j))
     if(id==='2:A'){
       ball('#ce8773',0,2.13,-3.57,.77,1.09)
       for(const k of sides){
         ball(dark,k*.27,2.31,-2.897,.055)
         box('#a55641',k*.47,2.64,-3.53,.32,.39,.16,0,0,-k*.38)
       }
       ball('#f1ae93',0,2.07,-2.87,.29,.32)
       for(const k of sides)ball(dark,k*.113,2.06,-2.607,.044)
     }
   }
 }
 t.origin(0,0);t.level(0)
}
