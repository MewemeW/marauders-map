import {brass,stone,edge,dark,timber,slate,shade,moss,red} from './joinery'
import {chalk} from './lessons'
import {plant,orrery} from './houses'
import {PI} from './bank'
const both=[-1,1]
export function services(t,n,X,Z,w,d,detail,F){
 const {drum,ball,hoop,box,arch,pier,mat,candle}=t
 const {books,table,chair,sofa,hearth}=F
 const name=n.title,back=Z-d/2
 const barrel=(x,z,s)=>{
   drum(timber,x,.82*s,z,.681*s,1.64*s)
   for(const y of [.19,.88,1.43])drum(dark,x,y*s,z,.699*s,.102*s)
   drum(brass,x,.89*s,z+.665*s,.11*s,.214*s)
 }
 if(/洗涤|木桶|锅炉|食品|冷库|金库|布草/.test(name)){
   for(const k of both){
     const x=X+k*w*.287
     if(name==='锅炉'){
       drum(dark,x,1.72,Z,1.4,3.42)
       for(let i=0;i<4;i++)drum('#bc7140',x,.42+i,Z,1.49,.171)
       drum(slate,x,4,Z,.45,1.84)
       box(timber,x,.997,Z+1.36,1.42,1.25,.335);box('#f98b36',x,.977,Z+1.56,1.08,.84,.134)
       for(let i=-2;i<=2;i++)box(dark,x+i*.185,.995,Z+1.66,.072,.91,.12)
       hoop(brass,x,2.71,Z+1.51,1.19)
       for(let j=0;j<4;j++)box(brass,x,2.71,Z+1.55,.987,.094,.09,0,0,j*PI/4)
     }else if(name==='洗涤间'){
       for(let j=-1;j<=1;j++){
         drum(timber,x,.67,Z+2.55*j,1.04,1.36);drum('#619caa',x,1.35,Z+2.55*j,.893,.1)
         box(edge,x,1.54,Z+2.55*j,.872,.139,1.43,0,.51)
       }
     }else if(name==='木桶'){
       for(let j=0;j<4;j++)for(let m of both)barrel(x+.93*m,Z+(j-1.5)*2.08,1.22)
     }else{
       const vault=name==='金库',cold=name==='冷库',cloth=name==='布草间'
       for(let j=0;j<Math.floor(d/2.13);j++){
         const z=back+1.29+j*2.11
         box(vault?slate:timber,x,1.68,z,1.63,3.36,1.95)
         for(let l=0;l<4;l++){
           const y=.516+l*.788
           box(dark,x-k*.83,y,z,.083,.646,1.76)
           if(vault){
             box(brass,x-k*.886,y,z,.065,.522,1.57)
             drum(dark,x-k*.963,y,z,.082,.19)
           }else for(let m=-1;m<=1;m++){
             if(cloth)for(let q=0;q<3;q++)box(q%2?edge:'#92aaa4',x-k*.996,y-.169+.168*q,z+m*.53,.69,.154,.495)
             else if(cold)box('#b6dee3',x-k*1.053,y,z+m*.54,.694,.535,.483)
             else drum(m%2?red:moss,x-k*1.077,y,z+m*.543,.21,.546)
           }
         }
       }
       if(vault)for(let j=-3;j<=3;j++)for(let m=0;m<5;m++)box(brass,x*.39+X*.61,.22+m*.247,Z+j*.818,.844,.228,.571)
     }
   }
   return true
 }
 if(/盥洗|水池|密室/.test(name)){
   if(name==='密室'){
     for(const k of both)for(let i=0;i<6;i++){
       const x=X+(i-2.5)*6,z=Z+k*4.75
       pier(x,z,6,.71);ball(moss,x,5.91,z,.971)
       if(i<5)arch(x+3,4.17,z,6,2.41)
     }
     for(const s of both)box('#36726c',X,.058,Z+s*2.94,w,.091,1.49)
     return true
   }
   const center=name!=='盥洗室'
   const open=n.id==='3:H'&&detail
   if(open){
     for(let j=0;j<4;j++)drum([moss,brass,shade,'#100e13'][j],X,.04+.087*j,Z,1.43-.109*j,.091)
     for(let i=0;i<12;i++){
       const a=i*PI/6
       box(i%2?brass:moss,X+1.39*Math.sin(a),.138,Z+1.39*Math.cos(a),.66,.24,.28,a)
     }
   }
   if(center&&!open){drum(shade,X,1.96,Z,.86,3.89);hoop(brass,X,4,Z,2.24,0,PI/2)}
   for(let j=0;j<(center?8:5);j++){
     if(open&&!j)continue
     const r=open?2.46:1.63
     const a=j*PI/4,x=X+(center?Math.sin(a)*r:(j-2)*1.71),z=Z+(center?Math.cos(a)*r:-d*.25)
     drum(stone,x,.56,z,.272,1.13);drum(edge,x,1.16,z,.709,.36);drum('#5a9898',x,1.353,z,.531,.067)
     drum(j?brass:moss,x,1.67,z-.42,.067,.58);box(brass,x,1.934,z-.29,.093,.081,.422)
   }
   for(const s of both)for(const j of (d<7?[0]:[-1,0,1])){
     const x=X+s*(w/2-1.41),z=Z+(d<7?1.07:j*d*.231)
     box(moss,x,1.257,z,1.76,2.51,1.71);box(shade,x-s*.95,1.23,z,.14,2.29,1.51)
     ball(brass,x-s*1.093,1.23,z+.45,.081)
   }
   return true
 }
 if(/花园厅|占卜教室/.test(name)){
   const tea=name==='占卜教室'
   if(tea){
     drum('#55263e',X,.056,Z,6.47,.097);hoop(brass,X,.121,Z,11.78,0,PI/2)
     for(let j=0;j<7;j++){
       const a=j*2*PI/7,x=X+4.49*Math.sin(a),z=Z+4.49*Math.cos(a)
       drum(timber,x,.45,z,.324,.91);drum('#8f3b50',x,.956,z,1.36,.194)
       ball('#96d3d2',x,1.63,z,.497);drum(brass,x,1.169,z,.416,.175)
       for(const s of both){ball(red,x+1.53*s,.321,z,.59,.624);drum(edge,x+.811*s,1.19,z,.189,.281)}
       candle(x,1.06,z+.906,.636)
     }
     for(let j=-4;j<=4;j++){
       const a=j*.56,u=X+9.31*Math.sin(a),v=Z+8.42*Math.cos(a)
       if(j!==0&&Math.abs(j)<4)continue
       if(j!==0)books(u,v,2.36,3.4)
     }
     for(const k of both){
       for(let j=-2;j<=2;j++){
         const z=Z+j*2.83,x=X+k*8.12
         box(j%2?red:'#63375b',x,3.49,z,.22,6.92,2.81)
         box(brass,x-k*.138,5.83,z,.171,.138,2.837)
         plant(t,x-k*.924,z,0,1.16)
       }
     }
     orrery(t,X,Z,.19,1.053)
   }else{
     for(const k of both)for(let j=0;j<3;j++){
       const z=Z+(j-1)*3.17,x=X+k*3.7
       box(timber,x,.536,z,2.4,1.083,2.87)
       for(let i=-1;i<=1;i++)plant(t,x,z+i*.842,1.08,1.07+.377*Math.cos(j+i))
     }
     drum(shade,X,.467,Z,1.95,.94);drum('#719ba2',X,.966,Z,1.76,.046);plant(t,X,Z,1,1.57)
   }
   return true
 }
 if(/校长室入口|拉文克劳入口|天文塔楼梯/.test(name)){
   const eagle=name==='拉文克劳入口'
   for(let j=0;j<35;j++){
     const a=j*.184
     box(stone,X+1.422*Math.sin(a),j*.24,Z+1.41*Math.cos(a),.589,.23,2.89,a)
     drum(brass,X+2.684*Math.sin(a),j*.24+.52,Z+2.684*Math.cos(a),.065,1.05)
   }
   drum(shade,X,4.17,Z,.308,8.35)
   if(name==='天文塔楼梯')orrery(t,X,Z+4.17,0,.918)
   else{
     const z=Z+4.59
     box(timber,X,1.31,z,2.27,2.62,1.72)
     const c=eagle?brass:shade
     ball(c,X,3.47,z,.754,1.81);ball(c,X,4.61,z,.562)
     box(brass,X,4.61,z+.554,.301,.23,.601,0,.313)
     for(const s of both)for(let i=0;i<7;i++)
       box(c,X+s*(.71+i*.213),3.66+i*.147,z,.268,1.32+.119*i,.215,0,0,-s*.483)
     if(eagle)hoop(brass,X,2.37,z+.969,1.46)
   }
   return true
 }
 if(/研讨室|练习室|自习室|闲置教室|教室|有求必应屋|抄写室|接待|门房|护士长室/.test(name)){
   if(/接待|门房|护士/.test(name)){
     table(X,Z,5.14,1.33,1.16);chair(X,Z-1.46,-1)
     for(let j=-3;j<=3;j++){
       box(edge,X+.623*j,1.24,Z,.49,.079,.7,j*.061)
       if(name==='门房')hoop(brass,X+.59*j,2.14,back+.97,.43)
     }
     books(X,back+.95,4.89,3.44)
     if(name==='护士长室')for(let j=-1;j<=1;j++)drum(moss,X+j*.443,1.42,Z,.161,.472)
     else sofa(X,Z+3,PI)
   }else if(name==='研讨室'){
     const R=Math.min(d,w)*.24
     drum(timber,X,.487,Z,.61,.977);drum(timber,X,1.016,Z,R,.145)
     for(let j=0;j<10;j++){
       const a=j*PI/5
       drum(moss,X+(R+.639)*Math.sin(a),.393,Z+(R+.639)*Math.cos(a),.476,.78)
       box(edge,X+.772*R*Math.sin(a),1.13,Z+.772*R*Math.cos(a),.677,.07,.501,a)
     }
     orrery(t,X,Z,1.134,.69)
   }else if(name==='练习室'){
     mat(red,X,Z,w*.29,d*.775)
     for(let s of both){
       const z=Z+s*d*.288
       for(let i=0;i<3;i++)hoop([edge,brass,dark][i],X,1.99,z,3.4-i*.941)
       for(let k of both)drum(timber,X+k*1.61,1.081,z,.102,2.161)
       for(let j=-2;j<=2;j++)box(timber,X+s*w*.344,.576,Z+j*1.491,1.051,1.15,1.44)
     }
   }else if(/闲置|有求/.test(name)){
     for(let k of both)for(let j=0;j<Math.min(6,Math.floor((d-.4)/4.05));j++){
       const z=back+2.4+j*4.05,x=X+k*4.17
       for(let i=0;i<=j%4;i++)box(i%2?timber:shade,x,.537+i*1.05,z,3.8,1.06,2.11,i*.14)
       if(j%2===0)chair(x,z+1.27)
     }
     if(name==='有求必应屋'){
       box(brass,X,3.36,back+1.21,5.2,6.71,.591);box('#1e1820',X,3.09,back+1.57,4.56,6.19,.24)
       for(const s of both){
         pier(X+s*2.45,back+1.88,3.88,.24)
         candle(X+s*2.43,1.67,back+2.23,1.01)
       }
       arch(X,3.88,back+1.74,4.85,2.3)
       for(let j=0;j<6;j++)box(shade,X,.14*j,back+2.96-j*.21,4.08-j*.48,.14,.26)
       box(timber,X+3.43,3.14,back+3.35,4.01,6.28,.29,-1.06)
       t.banner(X+3.21,3.26,back+3.43,3.28,5.22,red,-1.06)
     }
   }else{
     const copy=name==='抄写室',study=name==='自习室'
     if(study)books(X,back+1.07,Math.min(6,w*.67),3.69)
     else{box(dark,X,2.12,back+1,5.32,2.56,.24);table(X,back+2.53,3.2,1.1)}
     if(name==='教室'){
       t.panel(t.print('chalk diagrams',512,256,chalk),edge,X,2.12,back+1.16,5.02,2.26,.12)
       for(const k of both){
         t.banner(X+k*3.66,2.77,back+1.01,1.18,3.76,[moss,slate,red,brass][n.f%4])
         for(let j=0;j<4;j++)box(j%2?red:slate,X+k*.91,.97+.19*j,back+2.53,1.04,.18,.69,.11*j)
       }
     }
     const cols=Math.max(2,Math.floor(w/4.2)),rows=Math.max(1,Math.floor((d-2.7)/3.37))
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
       const x=X+((i+.5)/cols-.5)*w,z=back+4.39+j*3.21
       table(x,z,2.73,1.37);chair(x,z+1.19)
       if(name==='教室'){
         // Unassigned classrooms display different practice exercises.
         const u=x+.26
         if(n.id==='2:H'){
           drum(brass,u,1.12,z,.16,.45);ball('#82c6c3',u,1.45,z,.33,.31)
           hoop(brass,u+.29,1.38,z,.29)
         }else if(n.id==='2:L'){
           for(let l=0;l<3;l++)box([slate,red,moss][l],u,.97+l*.14,z,.88,.13,.64,l*.18)
           box(edge,u,1.42,z,.86,.05,.62,.39)
         }else if(n.id==='3:K'){
           drum('#ae6c3d',u,1.11,z,.32,.42)
           for(let l=-1;l<=1;l++)box(moss,u+.13*l,1.61,z,.19,.71,.14,0,.14,-.5*l)
           for(let k of both)ball(dark,u+.42*k,1.08,z+.31,.157)
         }else if(n.id==='4:L'){
           for(let k of both)box(edge,u+.13*k,1.74+.36*Math.sin(i+j),z,.21,.14,1.13,.35,.48,k*.46)
         }else{
           drum(shade,u,1.02,z,.33,.19)
           for(let a of [0,PI/2])hoop(brass,u,1.62,z,1.02,a)
           ball(j%2?slate:moss,u,1.62,z,.27)
         }
       }
       if(study){box(timber,x,1.33,z-.63,2.7,1,.12);box(timber,x-1.34,1.23,z,.09,.86,1.41)}
       for(let k=0;k<(copy?6:1);k++)box(edge,x-.13,.916+.062*k,z,.97,.061,.77,.11*k)
       candle(x+.982,.921,z,.471)
       drum(dark,x-.921,1.023,z,.122,.289);box(edge,x-.801,1.498,z,.071,.931,.052,0,0,-.319)
     }
   }
   return true
 }
 return false
}
