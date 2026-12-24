import {services} from './services'
import {lesson} from './lessons'
import {stone,edge,shade,dark,timber,brass,slate,red,moss,houses} from './joinery'
import {residence} from './houses'
import {PI} from './bank'

// Dimensions below are full-size metres. Keep the centre aisle clear in rooms with a front door.
export function furnish(t,n,X,Z,w,d,detail){
 const {box,drum,mat,candle,banner,arch,pier}=t
 const name=n.title
 const i=n.id.charCodeAt(n.id.length-1)
 const c=/格兰|礼堂/.test(name)?red:/斯莱|草药/.test(name)?moss:/赫奇/.test(name)?'#cf8623':/拉文|图书/.test(name)?slate:houses[(i+n.f)%4]
 const table=(x,z,l,b,h=.83)=>{
   box(dark,x,h-.16,z,l-.12,.18,b-.08)
   box(timber,x,h-.036,z,l,.106,b)
   for(const s of [-1,1])for(const k of [-1,1])box(dark,x+s*(l/2-.12),h*.43,z+k*(b/2-.12),.12,h*.86,.12)
   box(brass,x,h-.103,z+b/2,l-.11,.025,.02)
 }
 const chair=(x,z,direction=1)=>{
   box(dark,x,.23,z,.43,.45,.42);box(c,x,.51,z,.56,.13,.54)
   box(dark,x,.87,z+.27*direction,.56,.84,.095)
   box(timber,x,1.26,z+.27*direction,.64,.12,.15)
 }
 const books=(x,z,l,h)=>{
   const rows=Math.max(2,Math.round(h/.509)),dy=h/rows
   box(dark,x,h/2,z-.17,l,h,.28)
   for(const s of [-1,1])box(timber,x+s*l/2,h/2,z,.118,h+.19,.54)
   for(let j=0;j<rows;j++){
     box(timber,x,j*dy+.084,z,l,.088,.51)
     const count=Math.ceil(l/(detail?.133:.41))
     for(let k=0;k<count;k++){
       const H=dy*(.51+.28*Math.sin(k*34+j*15)**2)
       const u=x-l/2+(k+.5)*l/count
       box([red,slate,'#af793a',moss,timber,'#653049','#466b76'][(k*7+j*4+Math.floor(k*.73))%7],u,j*dy+.127+H/2,z+.082,l/count*.936,H,.29)
       if(detail&&k%3!==2)box(brass,u,j*dy+.127+H*.76,z+.231,l/count*.85,.022,.02)
     }
   }
   box(timber,x,h+.045,z,l+.26,.17,.66)
   box(brass,x,h+.121,z,l+.34,.042,.71)
 }
 function hearth(x,z){
   box(shade,x,1.67,z,3.04,3.34,.72)
   box(dark,x,.87,z+.43,1.97,1.74,.24)
   for(let j=-3;j<=3;j++)drum(j%2?'#ec6531':brass,x+j*.216,.43,z+.58,.16,.64+.3*Math.cos(j*2))
   for(let s of [-1,1])pier(x+s*1.18,z+.39,2.12,.196)
   box(edge,x,2.13,z+.31,3.22,.21,.92)
   banner(x,3.1,z+.59,1.23,1.62,c)
 }
 function sofa(x,z,a){
   const place=(color,u,y,v,W,H,D)=>box(color,x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),W,H,D,a)
   place(dark,0,.22,0,2.63,.34,1.06);place(c,0,.82,-.45,2.58,1.08,.32)
   for(const k of [-1,1]){
     place(c,k*.54,.47,.075,1.049,.29,.815);place(c,k*1.19,.63,.06,.25,.69,.92)
     place(k===1?brass:edge,k*.69,.864,-.22,.55,.56,.23)
   }
 }
 if(residence(t,n,X,Z,w,d,detail,{sofa,table,books,chair}))return
 if(lesson(t,n,X,Z,w,d,detail,{table,chair,books,sofa}))return
 const rear=Z-d*.5

 if(n.zone==='keep'){
   // Secondary gallery follows the dodecagon. Keep the centre stair and eastern door free.
   const axis=-14.2
   for(let j=3;j<=9;j++){
     const a=j*PI/6,s=Math.sin(a),q=Math.cos(a)
     if(!detail&&j===9)continue
     const strip=(c,u,y,r,W,H,D)=>box(c,X+s*r+q*u,y,axis+q*r-s*u,W,H,D,a)
     strip(dark,0,2.72,19.45,10.42,.31,2.74)
     strip(brass,0,2.98,18.17,9.88,.13,.14)
     strip(timber,0,3.81,18.17,9.88,.19,.16)
     for(let k=-7;k<=7;k++)strip(timber,k*.62,3.33,18.17,.091,.944,.105)
     if(/图书馆/.test(name)){
       if(detail){
         for(let tier=0;tier<2;tier++){
           const y=2.94+tier*3.37
           strip(dark,0,y+1.41,20.35,9.83,2.84,.41)
           for(let k=0;k<5;k++){
             strip(timber,0,y+.14+k*.545,19.96,9.79,.132,.66)
             for(let l=-14;l<=14;l++)strip([slate,timber,moss,red,'#663041','#c78d4d'][(j+k+l+18)%6],l*.329,y+.412+k*.545,19.91,.295,.399,.42)
           }
           for(const side of [-1,1])strip(brass,side*4.88,y+1.49,19.69,.198,3.05,.215)
           strip(timber,0,y+3.16,19.37,10.43,.41,2.79)
           if(tier===0){
             strip(brass,0,y+4.27,18.07,9.99,.129,.12)
             for(let k=-7;k<=7;k++)strip(timber,k*.63,y+3.69,18.07,.093,1.1,.1)
           }
         }
         for(const k of [-1,1])strip(timber,4.79*k,5.21,17.83,.42,10.42,.49)
         arch(X+17.79*s,7.13,axis+17.79*q,9.55,3.39,a)
         if(j===5||j===7){
           for(let i=0;i<15;i++)strip(edge,0,.26+i*.41,15.32+i*.169,1.32,.117,.16)
           for(let k of [-1,1])box(timber,X+16.58*s+.66*k*q,3.17,axis+16.58*q-.66*k*s,.131,6.89,.15,a,.39)
         }
       }
       strip(dark,0,1.27,20.05,8.73,2.54,.49)
       for(let k=0;k<5;k++){
         strip(timber,0,.202+k*.529,19.64,8.76,.119,.68)
         const m=detail?38:12
         for(let l=0;l<m;l++)strip([slate,red,timber,'#885241',moss,'#bb8643'][(k+j+l)%6],(l-(m-1)/2)*8.43/m,.464+k*.529,19.59,8.27/m,.324+.08*Math.sin(l*4),.375)
       }
     }else strip(houses[j%4],0,1.29,20.31,2.37,2.52,.12)
   }
   if(/图书馆|自习室|小礼堂|教工/.test(name))for(const k of [-1,1]){
     for(let j=0;j<4;j++){
       const x=X+k*12.1,z=axis-6+j*3.39
       table(x,z,3.48,1.16);chair(x-.659,z+.919);chair(x+.659,z+.919)
       candle(x,.9,z,.61)
       box(edge,x-.77,.887,z,.77,.05,.45,.18)
     }
     sofa(X+k*7.3,axis+8,Math.PI)
     table(X+k*7.3,axis+6.3,2.51,.89,.47)
   }
   if(/图书馆/.test(name)){
     for(const k of [-1,1])for(let j=0;j<2;j++)books(X+k*6.71,axis+1.23+j*3.1,5.61,3.23)
   }
 }
 if(services(t,n,X,Z,w,d,detail,{table,chair,books,sofa,hearth}))return
 if(name==='小礼堂'||name==='集会厅'){
   mat(c,X,Z,Math.min(3.4,w*.27),d*.86)
   for(const s of [-1,1]){
     const x=X+s*w*.255
     table(x,Z,1.44,d*.71)
     for(let j=-3;j<=3;j++){
       const z=Z+j*d*.092
       for(const k of [-1,1]){
         drum(edge,x+k*.45,.907,z,.214,.064)
         box(dark,x+k*1.17,.285,z,.6,.57,.55)
         box(c,x+k*1.17,.61,z,.62,.11,.56)
         box(timber,x+k*1.49,.95,z,.119,1.06,.55)
       }
       if(j%2===0)candle(x,.89,z,.73)
     }
   }
   hearth(X,rear+.78)
 }else if(/厨房/.test(name)){
   const count=name==='厨房'?4:2
   for(let j=0;j<count;j++){
     const x=X+(j-(count-1)/2)*w/count
     if(name==='厨房'){
       hearth(x,rear+1)
       for(const s of [-1,1]){
         const u=x+s*2.88
         for(const y of [.32,1.05,1.77,2.46]){
           box(timber,u,y,rear+.72,2.19,.13,.68)
           for(let k=-2;k<=2;k++)drum(k%2?edge:'#aa5535',u+k*.37,y+.276,rear+.72,.15,.39)
         }
         for(const k of [-1,1])box(dark,u+k*1.04,1.41,rear+.71,.122,2.82,.694)
       }
       for(const s of [-1,1])drum(dark,x+s*2.56,1.51,Z,.076,3.02)
       for(const v of [-.53,.53])box(timber,x,3.07,Z+v,5.31,.18,.14)
       for(let k=-3;k<=3;k++){
         const u=x+k*.635
         drum(brass,u,2.75,Z-.51,.034,.61)
         drum('#b6602a',u,2.46,Z-.51,.286,.24)
       }
     }
     table(x,Z,Math.min(6,w/count*.7),1.39)
     for(let k=-1;k<=1;k++){
       const u=x+k*Math.min(1.57,w/count*.2)
       drum('#bd6b36',u,1.08,Z,.385,.46);drum(dark,u,1.33,Z,.41,.09);drum(brass,u,1.44,Z,.087,.13)
       drum(timber,u,.65,Z+d*.29,.473,1.3)
       for(const y of [.24,1.03])drum(dark,u,y,Z+d*.29,.495,.108)
     }
   }
 }else if(/校医院|病房|康复|宿舍|医务/.test(name)){
   const ward=!/宿舍/.test(name),colour=ward?'#84aead':c
   for(const k of [-1,1])for(let j=0;j<Math.min(4,Math.floor(d/3.6));j++){
     const x=X+k*(w/2-2.22),z=rear+2.61+j*3.29
     if(ward){
       const u=x+k*.899,v=z+.1+1.07
       box(timber,u,.486,v,.64,.971,.58)
       box(edge,u,1.01,v,.73,.084,.647)
       for(const y of [.254,.633])box(brass,u-k*.325,y,v,.093,.079,.227)
       drum('#406b60',u,1.237,v,.126,.36)
       drum(edge,u,1.45,v,.075,.107)
       for(const s of [-1,1])box(brass,x+s*1.14,1.169,z,.107,.076,1.43)
     }
     box(dark,x,.29,z,2.41,.57,1.44)
     box(edge,x,.67,z,2.32,.28,1.41);box(colour,x-k*.36,.81,z,1.64,.12,1.456)
     box('#fffae4',x+k*.76,.936,z,.51,.254,1.16)
     for(const s of [-1,1])for(const a of [-1,1])drum(ward?brass:dark,x+s*1.146,ward?.61:1.53,z+a*.71,.083,ward?1.22:3.06)
     if(!ward){
       box(c,x,3.07,z,2.62,.18,1.68)
       for(const s of [-1,1])box(c,x+k*.81,1.86,z+s*.74,.64,2.31,.079)
     }else if(j%2===0)box('#c8ded0',x,1.04,z-1.48,2.94,2.08,.076)
   }
   mat(colour,X,Z,1.97,d*.8)
 }else if(/书|手稿|档案|参考|目录|阅览|期刊/.test(name)){
   if(name==='禁书区'){
     for(let l=-7;l<=7;l++)drum(slate,X+l*.722,2.26,Z+d*.376,.076,4.52)
     for(const y of [.22,3.71,4.5])box(dark,X,y,Z+d*.376,11,.12,.211)
     t.hoop(brass,X,1.88,Z+d*.39,.783)
   }
   const num=Math.min(5,Math.floor((w-1)/2.53))
   for(let j=0;j<num;j++)books(X+(j-(num-1)*.5)*2.53,rear+1.3,2.38,3.89)
   mat(c,X,Z+.57,Math.min(5,w*.44),d*.69)
   for(const k of [-1,1]){
     for(let j=0;j<Math.min(3,Math.floor(d/5));j++)books(X+k*w*.30,Z-d*.177+j*3.18,Math.min(w*.259,4.41),2.76)
   }
   for(let j=-1;j<=1;j++){
     const z=Z+j*2.57
     table(X,z,2.48,1.1);chair(X-.53,z+1)
     box(edge,X-.51,.885,z,.66,.059,.422,.127)
     candle(X+.81,.89,z,.44)
   }
 }else if(/浴/.test(name)){
   const wide=w*.68,deep=d*.59
   for(let i=0;i<5;i++)box([shade,edge,'#417a7a',brass,'#6db7b7'][i],X,.061+i*.12,Z,wide-i*.389,.136,deep-i*.389)
   for(let j=-3;j<=3;j++){
     const x=X+j*wide*.097,z=Z-deep*.49
     drum(brass,x,1.12,z,.085,1.19);box(brass,x,1.69,z+.29,.109,.13,.69)
     drum(houses[Math.abs(j)],x,1.81,z,.148,.149)
   }
   for(const s of [-1,1])for(const k of [-1,1])pier(X+s*wide/2,Z+k*deep/2,4,.24)
 }else if(/教工|会客|休息|办公室|等候|导师/.test(name)){
   hearth(X,rear+1.03)
   mat(c,X,Z,w*.69,d*.64)
   for(const s of [-1,1]){
     if(w>8)books(X+s*w*.306,rear+1.05,Math.min(2.6,w*.22),2.61)
     sofa(X+s*w*.247,Z,s*-PI/2)
   }
   const office=/校长|办公室/.test(name)
   if(!office)sofa(X,Z+d*.211,PI)
   else chair(X,Z-1.46,-1)
   table(X,Z,2.02,1.19,office?.92:.53)
   candle(X+.571,office?.98:.59,Z,.43)
   box(edge,X-.36,office?.967:.574,Z,.5,.067,.36,.14)
 }else if(/奖品|盔甲|古物|展厅|肖像|长廊|禁廊/.test(name)){
   mat(c,X,Z,Math.min(3.05,w*.35),d*.89)
   const rows=Math.max(1,Math.floor((d-2)/3.25))
   for(let j=0;j<rows;j++)for(const k of [-1,1]){
     const x=X+k*(w/2-1.33),z=Z+(j-(rows-1)/2)*3.17
     box(shade,x,.49,z,1.22,.98,1.16)
     box(edge,x,1.03,z,1.35,.146,1.27)
     const metal=/盔甲|入口/.test(name)?slate:brass
     drum(dark,x,1.2,z,.52,.195)
     if(/肖像|长廊|禁廊/.test(name)){
       for(const [q,W,H,C] of [[0,.28,2.56,timber],[.07,.22,2.39,brass],[.12,.19,2.17,c]] as const)
         box(C,x+k*(.29-q),2.41,z,W,H,H*.72)
       box(dark,x-k*.02,2.06,z,.14,.68,.96)
       drum(edge,x-k*.06,2.71,z,.214,.55)
     }else if(metal===slate){
       for(const s of [-1,1]){
         drum(slate,x+.19*s,1.73,z,.151,1.02)
         drum(brass,x+.41*s,2.55,z,.169,.34)
         drum(slate,x+.444*s,2.27,z,.106,.54)
       }
       drum(slate,x,2.33,z,.357,.74);drum(brass,x,2.05,z,.39,.09)
       drum(slate,x,2.99,z,.28,.54);drum(dark,x,3.01,z,.296,.115)
       box(red,x,3.37,z-.16,.089,.45,.51,0,.46)
     }else{
       drum(brass,x,1.46,z,.37,.24)
       drum(metal,x,1.78,z,.114,.43)
       drum(metal,x,2.21,z,.394,.56)
       drum(edge,x,2.53,z,.447,.09)
       for(const s of [-1,1])drum(brass,x+s*.43,2.34,z,.09,.36)
     }
   }
   if(/禁廊/.test(name)){
     box(timber,X,.06,Z,3.42,.12,3.25)
     box('#14121a',X,.13,Z,3.01,.035,2.88)
     for(let i=-3;i<=3;i++)box(timber,X+i*.41,1.64,Z-1.77,.39,3.05,.14,0,-.16)
     for(const s of [-1,1])box(dark,X,1.64+s,Z-1.65-s*.16,3.15,.21,.11,0,-.16)
     t.hoop(brass,X,2.33,Z-1.63,.69)
   }
 }else if(/音乐/.test(name)){
   for(let j=-10;j<=10;j++){
     const h=2.9+1.28*Math.cos(j*.51)
     drum(brass,X+j*.28,h/2+.35,rear+.91,.116,h)
     drum(dark,X+j*.28,1.26,rear+.91,.124,.16)
   }
   table(X,rear+1.82,4.26,.89,1.15)
   for(let j=-16;j<=16;j++)box(j%3===1?dark:edge,X+j*.121,1.26,rear+1.94,.112,.081,.58)
   mat(c,X,Z,w*.62,d*.52)
   for(const k of [-1,1])for(let j=0;j<3;j++){
     const x=X+k*w*.253,z=Z-2.16+j*2.54
     chair(x,z+.74);drum(dark,x,.75,z-.28,.066,1.5)
     box(timber,x,1.48,z-.28,.87,.61,.08,0,-.39)
     box(edge,x,1.48,z-.2,.72,.52,.066,0,-.39)
   }
 }else if(/储藏|衣帽|更衣|器材/.test(name)){
   for(const k of [-1,1])for(let j=0;j<Math.floor(d/2.08);j++){
     const x=X+k*(w/2-.91),z=rear+1.1+j*2.07
     box(dark,x,1.47,z,1.06,2.94,1.95)
     for(const a of [-1,1]){
       box(timber,x-k*.573,1.44,z+a*.48,.137,2.64,.907)
       drum(brass,x-k*.72,1.36,z+a*.14,.078,.206)
     }
     box(timber,x,2.94,z,1.24,.19,2.08)
   }
   table(X,Z,1.49,d*.45,.56)
 }else if(/棋盘|魔鬼网|魔镜|钥匙|巨怪/.test(name)){
   if(name==='巨型棋盘'){
     for(let j=0;j<8;j++)for(let k=0;k<8;k++){
       const x=X+j-3.5,z=Z+k-3.5
       box((j+k)%2?slate:edge,x,.098,z,1,.18,1)
       if(k<2||k>5){drum(k<2?dark:stone,x,.75,z,.27,1.12);drum(k<2?dark:stone,x,1.21,z,.342,.29)}
     }
   }else if(name==='厄里斯魔镜'){
     box(brass,X,2.6,Z,3.58,5.2,.41);box('#91b4ba',X,2.6,Z+.24,3.16,4.89,.18)
     arch(X,4.77,Z,3.58,2)
   }else if(name==='飞钥匙室'){
     for(let j=0;j<27;j++){
       const x=X+Math.sin(j*2)*5,y=1.51+Math.sin(j*11)*1.13+1.79,z=Z+Math.sin(j*.7)*4
       t.hoop(brass,x,y+.37,z,.41)
       box(brass,x,y,z,.079,.71,.079);box(brass,x+.119,y-.32,z,.27,.12,.083)
       for(const s of [-1,1])box(edge,x+s*.43,y+.38,z,.82,.09,.34,0,0,s*.46)
     }
   }else if(name==='巨怪室'){
     box(timber,X,.53,Z,6.78,.64,.69,.41)
     for(let j=-2;j<=2;j++)drum(j%2?shade:dark,X+2.1+j*.39,.81,Z-.94,.95,1.62)
     for(let k=0;k<18;k++)box(shade,X+Math.sin(k)*5,.19,Z+Math.cos(k*2)*3,1.32,.39,.97,k)
   }else{
     for(let j=0;j<11;j++)for(let k=0;k<21;k++){
       const a=k*.38+j*.68,R=5.36-k*.19
       box(j%2?moss:'#254437',X+R*Math.sin(a),.29+Math.cos(a*3)*.22+j*.14,Z+R*Math.cos(a),R*.41,.227,.29,a)
     }
   }
 }else throw Error('No room program for '+n.id+' '+name)
}
