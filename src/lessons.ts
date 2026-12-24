import {brass,edge,shade,stone,timber,dark,red,slate,moss} from './joinery'
import {plant,orrery} from './houses'
import {PI} from './bank'
const palette=[moss,'#ae4940','#6f4571','#36908d','#d98633']
const both=[-1,1]
export function chalk(g,w,h){
 g.fillStyle='#223e39';g.fillRect(0,0,w,h)
 g.strokeStyle='#e1d2a9';g.fillStyle='#e6dcba';g.lineWidth=2
 for(let j=0;j<3;j++){
   const X=84+j*171
   for(let i=0;i<3;i++){g.beginPath();g.arc(X,123,37+17*i,0,2*PI);g.stroke()}
   for(let i=0;i<5;i++){
     const a=i*2*PI/5,b=a+.8*PI;g.beginPath();g.moveTo(X+68*Math.sin(a),123+68*Math.cos(a));g.lineTo(X+68*Math.sin(b),123+68*Math.cos(b));g.stroke()
   }
 }
 g.font='italic 22px Georgia';g.fillText('     I.   Prima       ·       II.   Forma       ·       III.   Mutatio',14,33)
 g.fillText('       ☽      ✧       ☉       ✧       ♃       ✧       ☿       ✧       ♄',8,231)
}
function charts(g,w,h){
 g.fillStyle='#e8cb95';g.fillRect(0,0,w,h)
 g.strokeStyle='#845132';g.lineWidth=1.5
 for(let j=0;j<27;j++){
   g.beginPath()
   for(let i=0;i<=128;i++){
     const x=i*w/128
     g.lineTo(x,8*j+11*Math.sin(.065*x+j*.215)+7*Math.cos(.117*x-j*.32))
   }
   g.stroke()
 }
 g.strokeStyle='#38656b';g.lineWidth=9;g.beginPath();g.moveTo(12,17);g.bezierCurveTo(45,255,316,16,461,267);g.stroke()
}
export function lesson(t,n,X,Z,w,d,detail,f){
 const {box,ball,drum,pier,arch,hoop,mat,candle,panel}=t
 const {table,books,chair,sofa}=f
 const name=n.title,back=Z-d/2,left=X-w/2,right=X+w/2
 const bottle=(u,y,v,k)=>{
   const c=palette[Math.abs(k)%5]
   drum(c,u,y+.231,v,.143,.461);drum(dark,u,y+.498,v,.072,.112)
   box(edge,u,y+.239,v+.147,.183,.112,.034)
 }
 const jars=(x,z)=>{
   box(dark,x,1.96,z,3.53,3.92,.65)
   for(let j=0;j<5;j++){
     box(timber,x,.184+.724*j,z+.292,3.55,.12,.84)
     for(let i=-4;i<=4;i++)bottle(x+i*.368,.246+.724*j,z+.435,j*3+i)
   }
 }
 function board(x,z){
   box(timber,x,2.59,z,5.31,3.01,.303)
   panel(t.print('chalk diagrams',512,256,chalk),'#ffffff',x,2.59,z+.145,4.91,2.64,.085)
   box(edge,x,1.18,z+.21,5.47,.114,.369)
 }
 function scroll(x,y,z){
   box(edge,x,y,z,1.56,.077,.96)
   for(const s of both)box(shade,x+s*.73,y+.085,z,.131,.153,1.044)
 }
 const cage=(x,y,z)=>{
   drum(timber,x,y+.061,z,.534,.116)
   for(let j=0;j<10;j++){
     const a=j*PI/5
     drum(brass,x+.462*Math.sin(a),y+.561,z+.462*Math.cos(a),.025,1.021)
   }
   for(const a of [0,PI/2])hoop(brass,x,y+1.05,z,1.029,a)
   ball(shade,x,y+.28,z,.21,.272);ball(dark,x+.181,y+.355,z,.117)
 }
 if(name==='魔药谜题'){
   table(X,Z,8.97,1.73)
   scroll(X,1.01,Z+.39)
   for(let j=-3;j<=3;j++){
     const x=X+j*1.11,r=[.29,.37,.18,.42,.28,.21,.33][j+3]
     ball(palette[(j+5)%5],x,1+r,Z-.38,r,2.73*r)
     drum(brass,x,1+2.7*r,Z-.38,.11,.46)
   }
   for(const k of both)for(let j=-9;j<=9;j++){
     const h=2.83+Math.sin(j*7.51)
     box(k>0?'#542c75':'#1c293c',X+j*.452,h/2,Z+k*5.31,.49,h,.34,0,0,Math.sin(j)*.15)
   }
   return true
 }
 if(/魔药|药房/.test(name)){
   for(const s of both)jars(X+s*2.16,back+1.23)
   for(const k of both){
     for(let j=0;j<(d>17?4:3);j++){
       const v=back+4.14+j*(d-6.25)/(d>17?3:2),x=X+k*w*.246
       table(x,v,w*.381,1.68,.92)
       drum(dark,x,1.078,v,.69,.21);drum('#ed8139',x,1.233,v,.481,.237)
       ball('#292e3a',x,1.778,v,.765,1.059)
       drum('#69523d',x,2.137,v,.776,.172);drum(palette[(j+2+k)%5],x,2.234,v,.643,.068)
       for(const s of both)hoop(brass,x+s*.757,1.92,v,.387)
       box(timber,x-.136,2.699,v,.081,1.348,.08,0,0,.36)
       for(let l=-1;l<2;l++)bottle(x+k*1.34,.983,v+l*.428,j+l)
       if(detail)for(let l=0;l<=2;l++)ball('#e0d190',x+.23*Math.sin(l+j),2.28+l*.228,v+.145*l,.069)
     }
     for(let j=0;j<3;j++){
       const u=X+k*(w/2-.62),v=Z+(j-1)*d*.33
       pier(u,v,3.19,.291)
       if(k===1)arch(X,3.19,v,w-1.24,2.37)
     }
   }
   return true
 }
 if(name==='黑魔法防御'){
   mat(red,X,Z+.31,2.79,d*.722)
   for(let j=0;j<3;j++)box(j%2?shade:timber,X,.184+j*.299,back+2.17-j*.17,w*.74,.326,3.63-j*.35)
   board(X,back+.93)
   for(const k of both){
     const x=X+k*w*.328
     box(timber,x,1.911,back+1.56,1.78,3.82,1.239)
     for(let l of both)box(dark,x+l*.421,1.816,back+2.189,.745,3.17,.13)
     arch(x,3.4,back+2.19,1.76,1.44)
     for(let j=0;j<4;j++){
       const z=Z-4.1+j*3.38
       drum(shade,x,.153,z,.758,.288);drum(timber,x,1.63,z,.113,3.05)
       box(dark,x,2.01,z,1.77,.286,.16)
       ball(stone,x,2.89,z,.371)
       for(let a=0;a<3;a++)t.part(t.round,t.paper,[dark,edge,red][a],x,1.727,z+.2+a*.081,1.59-a*.497,.085,1.59-a*.497,0,PI/2)
     }
   }
   // Suspended articulated skeleton above the practice aisle.
   for(let j=0;j<20;j++){
     const z=Z+(j-10)*.613,x=X+.671*Math.sin(.44*j),y=5.38+.413*Math.sin(j*.6)
     box(edge,x,y,z,.24,.24,.739,.386*Math.cos(j*.44))
     if(j>4&&j<15){
       const size=1.3-.093*Math.abs(9-j)
       for(let s of both){
         box(edge,x+s*size*.53,y-.195,z,size*1.16,.103,.122,0,0,-s*.42)
         box(stone,x+s*size,y-.838,z,.113,.845,.121,0,0,-s*.159)
       }
     }
     if(j===8||j===11)for(const s of both){
       box(stone,x+s*2.26,y+.166,z+.558,.219,.206,4.81,s*1.29)
       for(let l=0;l<4;l++)box(edge,x+s*(4.29-l*.464),y+.14,z+2.67,.14,.118,3.71,-s*l*.277)
     }
   }
   ball(edge,X+.69,4.975,Z+6.31,.771,.92)
   for(const s of both)ball(dark,X+.69+s*.443,5.18,Z+6.79,.195)
   return true
 }
 if(name==='变形术'){
   board(X,back+.86)
   table(X,back+2.74,5.6,1.47)
   cage(X-1.84,.91,back+2.71)
   for(let j=-1;j<2;j++)drum(brass,X+1.123+j*.41,1.159,back+2.7,.18,.46)
   for(let k of both)for(let j=0;j<4;j++){
     const x=X+k*w*.257,z=Z-4.51+j*3.56
     table(x,z,4.13,1.63)
     chair(x-1.34,z+1.17);chair(x+1.34,z+1.17)
     if((j+k+1)%2===0)cage(x,.887,z)
     else{
       drum(brass,x,1.134,z,.199,.586);ball('#d2e8cf',x,1.56,z,.389)
       drum(edge,x,1.87,z,.381,.109)
     }
     for(const s of both){scroll(x+s*1.31,.91,z);box(dark,x+s*1.28,.986,z+.23,.052,.056,1,.43)}
   }
   return true
 }
 if(name==='魔咒课'||name==='排练厅'){
   board(X,back+.86)
   const range=w*.324
   for(let j=0;j<3;j++){
     const r=range*(.45+j*.24),h=.43*j
     for(let i=-3;i<=3;i++){
       const a=i*.384,x=X+r*Math.sin(a),z=back+2.38+(d-4.3)*(.41+j*.27)*Math.cos(a)
       const L=r*.345
       box(shade,x,h*.5,z,L,h+.079,1.76,a)
       box(timber,x,h+.473,z+.44,L,.231,.572,a)
       box(dark,x,h+.918,z-.224,L,.13,.63,a)
       if(name==='魔咒课'){
         const Y=h+1.59+.92*Math.cos(i*4+j)**2
         box(edge,x,Y,z,.131,.084,.956,a,.52,.42)
         for(const s of both)box('#f4dfa2',x+s*.089,Y,z,.177,.042,.61,a,.52,s*.39)
       }
     }
   }
   for(let j=0;j<7;j++)box(j%2?red:slate,X,.156+j*.242,back+2.5,1.96,.239,1.27,j*.081)
   return true
 }
 if(/魔法史|古代如尼文|算术占卜/.test(name)){
   board(X,back+.89)
   const history=name==='魔法史',runes=name==='古代如尼文'
   for(let j=0;j<(d>14?4:2);j++)for(const k of both){
     const x=X+k*w*.256,z=back+3.86+j*(d>14?4.08:2.8)
     table(x,z,Math.min(w*.389,4.5),1.52);chair(x,z+1.1)
     if(history){
       scroll(x,.926,z);for(const s of both)drum(timber,x+s*1.41,1.233,z,.294,.772)
       box(dark,x+k*1.96,1.85,z,1.034,3.69,.65)
       for(let l=0;l<4;l++)box(brass,x+k*1.96,.83+l*.767,z+.353,.769,.071,.091)
     }else if(runes){
       // Dictionary, translation parchment and orange cat hairs.
       scroll(x,.92,z+.43)
       for(let i=0;i<3;i++)box('#c27b38',x+i*.1,.967,z+.53,.018,.012,.44,i*.4)
       for(let k=0;k<2;k++)box(k?edge:moss,x+1.75,.97+k*.131,z,.74,.13,1.06,.09)
       for(let l=-1;l<=1;l++){
         box(shade,x+1.03*l,1.74,z-.34,.893,1.702,.396)
         for(let m=0;m<4;m++)box(brass,x+1.03*l,1.275+m*.303,z-.128,.61,.054,.048,0,0,Math.sin(l*7+j*4+m))
       }
     }else{
       for(let m=0;m<4;m++){
         box(brass,x,1.228+.29*m,z,2.24,.038,.038)
         for(let l=0;l<4;l++)ball(palette[m],x+.26*l-.77+Math.sin(j+m)*.31,1.228+.29*m,z,.109)
       }
       for(let s of both)box(timber,x+s*1.09,1.57,z,.114,1.39,.16)
     }
   }
   return true
 }
 if(/地图室|星图|图表|仪器室|麻瓜研究|工坊|工作室/.test(name)){
   const star=/星图|仪器/.test(name)
   if(star)orrery(t,X,Z,.02,Math.min(2.15,w*.17))
   else{
     table(X,Z,w*.52,d*.46)
     if(/地图|图表/.test(name)){
       panel(t.print('contour survey',512,256,charts),'#fffad6',X,.936,Z,w*.487,d*.421,.053,0,-PI/2)
       for(let j=0;j<10;j++)drum(brass,X+Math.sin(j*4)*w*.17,1.152,Z+Math.sin(j)*d*.17,.078,.41)
     }else{
       box(timber,X,1.45,Z,2.67,1.22,1.24)
       hoop(brass,X-1.33,2.43,Z,1.92);hoop(brass,X+1.33,2.43,Z,1.92)
       for(let j=0;j<9;j++)box(edge,X+.26*(j-4),1.354,Z+.72,.126,.39,.071)
       if(name==='麻瓜研究'){
         for(let s of both){hoop(dark,X+s*1.38,1.01,back+2.36,1.98);box(slate,X+s*.62,1.24,back+2.36,1.84,.117,.1,0,0,-s*.53)}
         box(slate,X,1.64,back+2.36,1.42,.171,.14)
         // Bicycle spokes, chain ring, pedals and handlebars.
         for(const k of both){
           for(let i=0;i<8;i++)box(shade,X+k*1.38,1.01,back+2.36,.024,1.87,.029,0,0,i*PI/8)
           box(dark,X+k*1.17,1.45,back+2.39,.091,1.64,.085,0,0,k*.21)
           box(dark,X+k,2.22,back+2.34,.57,.11,k>0?.87:.36)
         }
         hoop(brass,X,.87,back+2.42,.57)
         box(dark,X,.87,back+2.46,.75,.09,.14,0,0,.76)
       }
     }
   }
   for(const k of both){
     const x=X+k*w*.351
     if(star){
       for(let j=-1;j<2;j++){const v=Z+j*d*.294;drum(brass,x,.842,v,.14,1.68);box(slate,x,2.19,v,.49,.48,3.3,.37,.59)}
     }else{
       table(x,back+2.51,1.81,1.38)
       for(let i=0;i<5;i++)box(i%2?edge:dark,x+.3*(i-2),1.17,back+2.51,.169,.65,.59)
     }
   }
   return true
 }
 return false
}
