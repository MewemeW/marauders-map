import * as T from 'three'
import {PI,cut,random} from './bank'
import {brass,stone,edge,shade,dark,slate,timber,red,moss} from './joinery'
import {shell} from './castle'
import {furnish} from './furnish'
import {hall} from './greatHall'
import {well} from './section'
import {nodes} from './network.js'
import {lift,datum} from './keep.js'
import {orrery} from './houses'

// A stepped, unfolded illustration. Each cut has a room id, a pick volume and a ribbon anchor.
// The cadastral floor plans and the true vertical sections retain the closed survey.
export const exhibits=[
 ['1:S','大楼梯',[-9,37,0,26,63,19],[-34,80,-2]],
 ['5:A','大图书馆',[36,40,-55,42,23,20],[55,56,-55]],
 ['1:T','礼堂',[46,18,31,40,30,16],[45,-6,46]],
 ['0:F','湖下地牢',[-51,-3,35,35,13,26],[-96,-11,44]],
 ['8:@A','天文塔',[125,30,-18,22,84,22],[99,61,-20]],
 ['8:@W','猫头鹰棚屋',[-118,27,-35,23,77,24],[-94,54,-39]],
 ['0:A','',[-23,-3,35,20,13,25],[]],
 ['1:H','',[1,5,55,23,28,14],[]]
] as const
const sides=[-1,1]
function headland(t,b){
 const {part,box,drum,join}=t
 const rand=random(602)
 const rock=b.shape('cliff fold',()=>new T.CylinderGeometry(.36,.5,1,7))
 function sheet(id,p,y,c,h){
   const g=b.shape(id,()=>cut(p.map(([x,z])=>[x,-z]),1))
   part(g,t.paper,c,0,y-h/2,0,1,1,h,0,-PI/2)
 }
 const shore=[[-149,-42],[-134,-56],[-94,-54],[-63,-74],[8,-79],[52,-70],[90,-57],[122,-45],[148,-23],[149,-4],[141,17],[128,23],[115,41],[100,45],[84,61],[60,67],[30,75],[4,86],[-23,82],[-32,76],[-76,71],[-99,65],[-117,46],[-141,35],[-148,19],[-144,-7]]
 sheet('inked bank',shore,-17.2,'#385e5a',1.35)
 sheet('inlet',shore.map(([x,z])=>[x*.991,z*.982]),-16.9,'#60aa9f',.36)
 for(let i=0;i<420;i++){
   const x=rand()*285-143,z=rand()*140-60
   if((x/145)**2+(z/70)**2>.97)continue
   box(i%3?'#a9d9bb':'#397f82',x,-16.84,z,rand()*6+1,.045,.12+rand()*.18,-.2)
 }
 function cliff(x,z,r,y){
   const a=rand()*6,H=y+17.63
   // Pleated outcrops along the lower shoreline.
   if(H>9)for(let j=0;j<6;j++){
     const phi=a+j*PI/3,x0=x+.77*r*Math.sin(phi),z0=z+.77*r*Math.cos(phi)
     part(b.shape('rock strata'),t.paper,['#837462','#968373','#726558'][j%3],x0,-17,z0,r*.82,H*(.67+.19*Math.sin(j+x)),r*1.86,phi,.19)
   }
   part(rock,t.paper,['#857963','#99826b','#756857','#ab9077'][Math.floor(rand()*4)],x,y-H*.5,z,r*2,H,r*1.92,a,.27*rand()-.14,.33*rand()-.15)
   if(y>0){
     part(rock,t.paper,'#b9a276',x,y-.49,z,r*1.52,1.31,r*1.5,a)
     part(rock,t.paper,'#abb261',x,y+.26,z,r*1.45,.45,r*1.44,a)
   }
 }
 const land=[[-79,-48],[-56,-66],[30,-67],[70,-53],[81,-26],[75,25],[62,40],[19,51],[13,59],[-12,58],[-15,46],[-68,45],[-83,26],[-89,-12]]
 sheet('rock core',land,-8,'#736151',9.5)
 const upper=[...land.slice(0,6),[66,36],[27,36],[23,49],[15,49],[15,34],[-12,34],[-13,20],[-69,20],[-74,32],...land.slice(12)]
 sheet('rock ledge',upper,5.35,'#907960',13.46)
 sheet('rock ledge',upper,6,'#afaf67',.66)
 for(const [i,[x,z]] of upper.entries()){
   if(i>=9&&i<=13)continue
   const [u,v]=upper[(i+1)%upper.length],n=Math.ceil(Math.hypot(u-x,v-z)/6)
   for(let j=0;j<n;j++){
     const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
     if(X< -10&&X> -72&&Z>18||Math.abs(X)<16&&Z>34||X>=25&&X<=66&&Z>=35)continue
     cliff(X,Z,7+rand()*5,rand()*5.5-.4)
     cliff(X*1.117,Z*1.16,3+rand()*6,-6-rand()*10)
   }
 }
 for(const [x,z] of [[-118,-35],[125,-18]]){
   cliff(x,z,18,6)
   for(let i=0;i<15;i++){
     const a=i*2*PI/15
     cliff(x+14*Math.sin(a),z+13*Math.cos(a),7+rand()*6,rand()*12-8)
   }
 }
 for(const s of sides)for(let i=0;i<4;i++)cliff(1+15*s,51+i*6,6,1-i*5)
 for(let i=0;i<23;i++)cliff(27+rand()*38,39+rand()*9,4+rand()*3,-10-rand()*6)
 // Fractured slate and folded pines break up the large rock faces.
 const shard=b.shape('rock strata')
 for(let i=0;i<90;i++){
   const a=i*.81,x=i<50?-79+rand()*11:69+rand()*10,z=i<50?rand()*33+5:rand()*37-8
   part(shard,t.paper,['#aa9376','#b49e80','#7d7467'][i%3],x,-16.8,z,4+rand()*8,7+rand()*14,17+rand()*14,a,.16)
 }
 for(const [X,Z,Y] of [[-132,-28,5],[-113,-19,2],[-83,7,5],[-77,18,5],[-63,15,6],[74,13,5],[120,-4,3],[137,-12,4],[19,42,5],[-8,41,4],[-76,-31,4]]){
   for(let i=0;i<4;i++){
     const x=X+rand()*6-3,z=Z+rand()*5-2,r=1.3+rand()*1.9
     drum(timber,x,Y-1,z,.24,4)
     for(let j=0;j<3;j++)part(b.shape('pleated bough'),t.paper,['#3b5639','#69803f','#889449'][j],x,Y-1,z,r,r*2.42,1,j*PI/3)
   }
 }
 // Tiny folded silhouettes indicate the scale of the courts and arcades.
 const cape=b.shape('folded cloak',()=>cut([[-.51,0],[-.22,.89],[0,1],[.22,.89],[.51,0]],.21))
 for(const [x,z] of [[-33,9],[-34.1,10.3],[-39,-19],[-37.3,-20],[-24,12],[4,17],[5.6,16],[19,26],[20.3,28],[22,27.5],[26,-20],[28,-21],[-49,16]]){
   const y=z<0?6.84:6.53,a=Math.sin(x)*1.5
   part(cape,t.paper,slate,x,y,z,.82,1.51,1,a)
   drum(timber,x,y+1.62,z,.171,.32)
   box(x%2?red:brass,x,y+1.31,z,.44,.127,.29,a)
 }
 // Upper terrace and the two open quadrangles
 box(stone,-1,5.94,-16,143,1.04,75)
 box(stone,26,5.87,25,75,1.26,21)
 box(stone,1,5.81,27,24,1.38,17)
 for(const k of sides){
   box(stone,1+k*9.4,3.43,43,6.48,6.06,16.5)
   box(edge,1+k*9.4,6.54,43,6.77,.24,16.72)
   for(const q of sides){
     box(stone,1+k*9.4+q*3,7.16,43,.55,1.23,17)
     box(edge,1+k*9.4+q*3,7.83,43,.75,.18,17)
   }
 }
 for(const [x,z,w,d] of [[-31,11.86,71,14],[16,18,22,32],[.5,26,13,16]]){
   for(let j=0;j<Math.floor(w/4);j++)box('#b7a17f',x-w*.5+4*j,6.484,z,.068,.05,d)
   for(let j=0;j<Math.floor(d/4);j++)box('#b7a17f',x,6.48,z-d*.5+4*j,w,.05,.066)
 }
 for(const [x,z] of [[-58,18],[-35,18],[-15,18],[10,32],[-9,32],[24,33],[23,6]]){
   drum(shade,x,6.94,z,.74,.91);drum(dark,x,8.66,z,.19,4.16)
   drum(brass,x,10.19,z,.67,.36);drum('#ffc965',x,10.96,z,.59,1.22);drum(slate,x,11.71,z,.66,.36)
 }
 for(const [x,z,w,d] of [[-44,-22,43,37],[29,-24,47,32]]){
   for(let i=0;i<3;i++)box([shade,edge,'#94ae52'][i],x,6.54+i*.08,z,w-i*1.06,.12,d-i*1.06)
   for(const s of sides){
     join(x-w*.45,z+s*d*.46,x+w*.45,z-s*d*.46,6.81,.08,1.48,'#e7d49c')
     for(const k of sides){
       const u=x+s*(w*.5-3),v=z+k*(d*.5-3)
       drum(shade,u,7.11,v,.93,.86);drum('#4c713b',u,8.16,v,1.28,1.98)
     }
   }
   drum(edge,x,6.89,z,4,.18);drum(shade,x,7.18,z,2.36,.54);drum('#68b5ad',x,7.47,z,2.1,.09)
   drum(stone,x,8.25,z,.36,1.7);drum(edge,x,9.1,z,1.17,.36)
 }
}
function cloisters(t,b,shell){
 const {box,part,arch,panel,pier}=t
 const roof=b.ink('shingles'),wall=b.ink('tracery')
 const tympanum=b.shape('ridge end',()=>cut([[-.5,0],[.5,0],[0,1]],1))
 function gallery(x,z,n,length,a=0,low=false){
   const c=Math.cos(a),s=Math.sin(a),w=length/n,r=low?3.8:5,H=low?7:14.5,p=low?3.7:6.4
   const X=(u,v)=>x+u*c+v*s,Z=(u,v)=>z-u*s+v*c
   t.level(6.5)
   for(const k of sides){
     const v=k*(r-.63)
     for(let j=0;j<n;j++){
       const u=(j+.5-n*.5)*w
       arch(X(u,v),3.56,Z(u,v),w,3.42,a)
       if(!low){
         panel(wall,'#fff9e9',X(u,v),10.51,Z(u,v),w,7.64,.69,a)
         box(edge,X(u-w/2,v),10.53,Z(u-w/2,v),.51,7.08,1.02,a)
         if(k===1&&j%2===1)shell.dormer(X(u,v),H+.27,Z(u,v),2,a)
       }
     }
     for(let i=0;i<=n;i++)pier(X((i-n/2)*w,v),Z((i-n/2)*w,v),3.66,.48)
     panel(roof,'#dae6f0',X(0,k*r/2),H+p/2,Z(0,k*r/2),length+.64,.47,Math.hypot(r,p),a,k*Math.atan2(p,r))
     for(const y of [6.94,H])box(edge,X(0,v),y,Z(0,v),length,.48,1.28,a)
     part(tympanum,t.paper,stone,X(k*length/2,0),H,Z(k*length/2,0),r*2,p,.49,a+PI/2)
   }
   box(slate,x,H+p,z,length+.89,.52,.78,a)
   box(stone,x,6.82,z,length,.64,2*r-1,a)
   if(!low)for(let i=-1;i<=1;i+=2){
     const u=length*.31*i
     box(stone,X(u,0),H+p,Z(u,0),1.95,7.58,1.66,a)
     box(shade,X(u,0),H+p+3.61,Z(u,0),2.34,.81,2.16,a)
   }
   t.level(0)
 }
 gallery(-43,-47,9,57);gallery(29,-48,10,65)
 gallery(-70,-23,8,52,PI/2);gallery(59,-23,8,52,PI/2)
 gallery(-9,-30,5,33,PI/2)
 gallery(18,12,3,19,PI/2,true)
 gallery(-44,2.4,8,49,0,true);gallery(30,-1,8,55,0,true)
 for(const [x,z,r,y,h] of [[-70,-45,7.7,33,20],[-70,0,8.2,26,17],[-9,-46,6.4,37,21],[61,-45,7,32,21],[63,-2,8.6,35,23],[-24,-.1,3.3,26,16],[7,0,3.4,23,15]]){
   shell.spire(x,z,r,5,y,h)
 }
}
function stairs(t,b,s){
 t.origin(-9,0)
 const {box,part,window,panel}=t
 for(let f=1;f<=8;f++){
   t.level(lift(f)+6.5)
   const H=lift(f+1)-lift(f)
   if(f<8)well(t,f)
   if(f===1||f===8)box(stone,0,-.37,3,24,.74,9)
   for(let i=-3;i<=3;i++){
     const a=PI*i/6,u=12.1*Math.sin(a),v=-12.1*Math.cos(a)
     box(stone,u,H/2,v,6.77,H,.84,-a)
     box(edge,u,H-.26,v,6.99,.49,1.24,-a)
     window(u-.46*Math.sin(a),v+.46*Math.cos(a),3.77,H-1.66,-a,.84)
   }
   for(const k of sides){
     const a=-k*PI/3
     panel(b.ink('tracery'),'#fff9dc',k*10.56,H/2,6.1,6.69,H,1.15,a)
     box(edge,9*k,H/2,8.97,.72,H,1)
     box(shade,9*k,H-.23,8.97,.86,.49,1.22)
   }
 }
 t.level(0)
 s.hat(0,0,12.75,70.4,28,12,true)
 for(const k of sides)s.spire(k*10.34,-6.9,2.36,50,77,12)
 t.origin(0,0)
}
// The near leaf of each steep roof has been lifted, leaving the rafters, ribs and end gables.
function vault(t,b,s,X,Z,Y,library=false){
 const {part,box,arch,pier,drum,panel,window}=t
 const H=library?15:21.48,D=library?9:7.1,L=38.6,P=10
 t.level(Y)
 if(!library)hall(t,X,Z)
 else{
   box(shade,X,-.49,Z,L,1,D*2)
   panel(t.tile,edge,X,-.12,Z,L,.27,D*2)
   box(stone,X,H/2,Z-D,L,H,.78)
   for(let i=-2;i<3;i++){
     const u=X+i*7.3
     box(dark,u,6.5,Z-D+.68,7.36,13,.87)
     for(let row=0;row<17;row++){
       const y=row*.74
       box(timber,u,y+.21,Z-D+1.11,7.4,.145,.68)
       for(let j=-7;j<=7;j++)box([red,slate,moss,shade,timber][(j+row*3+10)%5],u+j*.461,y+.541,Z-D+1.14,.41,.48+.14*Math.sin(row+j),.49)
     }
     for(const k of sides)box(timber,u+k*3.58,6.59,Z-D+1.08,.28,13.21,.86)
     for(const y of [4.5,9.67]){
       box(dark,u,y,Z-D+2,7.35,.41,3.22)
       box(brass,u,y+1.19,Z-D+3.5,7.35,.12,.13)
       for(let j=-6;j<=6;j++)box(timber,u+j*.56,y+.68,Z-D+3.5,.089,1.08,.09)
     }
     const z=Z+2.31
     box(dark,u,.63,z,4.9,1.26,1.93)
     box(timber,u,1.26,z,5.28,.25,2.19)
     for(const k of sides){
       box(edge,u+k*1.33,1.42,z,1.21,.08,.87,k*.27)
       for(const j of sides)box(timber,u+k*1.41,.41,z+j*1.7,.86,.81,.76)
     }
     t.candle(u,1.38,z,1.3)
   }
   for(const k of sides){
     const x=X+k*13
     for(let j=0;j<17;j++)box(edge,x,.32+j*.59,Z-1-j*.25,1.45,.12,.19)
     for(const q of sides)box(brass,x+q*.71,5,Z-3,.14,10.89,.15,0,-.4)
   }
 }
 const hyp=Math.hypot(D,P),pitch=Math.atan2(P,D)
 const gable=b.shape('vault gable '+H,()=>cut([[-.5,0],[.5,0],[.5,1],[0,1+P/H],[-.5,1]],1))
 for(const k of sides){
   const x=X+k*L/2
   part(gable,t.paper,stone,x,0,Z,D*2,H,1.08,PI/2)
   window(x-k*.62,Z,D*1.18,H*.86,-k*PI/2,2.1)
   if(!library&&k<0){
     panel(b.ink('portal'),'#fff3df',x-.61,6.38,Z,8.65,12.76,.34,-PI/2)
     arch(x-.92,7,Z,9.51,6.68,-PI/2)
     panel(b.ink('rose'),'#ffffff',x-.6,18.27,Z,7.84,7.84,.29,-PI/2)
   }else window(x+k*.62,Z,D*1.18,H*.86,k*PI/2,2.1)
   for(const j of sides){
     box(edge,x,H+P/2,Z+j*D/2,1.17,.92,hyp+.9,0,j*pitch)
     box(edge,x,H*.5,Z+j*(D-.35),1.26,H,1.32)
   }
   drum(brass,x,H+P+1,Z,.25,3.12)
   t.ball(brass,x,H+P+2.3,Z,.57)
 }
 panel(b.ink('shingles'),'#e3ebf2',X,H+P/2,Z-D/2,L+.52,.56,hyp+.78,0,-pitch)
 for(const y of [H+P,H+P-.59])box(y===H+P?slate:timber,X,y,Z,L+1,.51,.72)
 for(let i=-3;i<=3;i++){
   const x=X+i*L/6
   box(timber,x,H+P/2-.44,Z-D/2,.55,.46,hyp,0,-pitch)
   box(dark,x,H+1.45,Z-D/2,.47,3.82,.45)
   box(timber,x,H-.26,Z-D/2,.54,.54,D)
   box(timber,x,H-1.91,Z-D*.72,.52,.52,D*.73,0,-.73)
   if(i<3)arch(x+L/12,H-3.11,Z-D+.77,L/6,3.12)
 }
 for(const y of [-.26,-.83])box(y>-.6?edge:dark,X,y,Z+D,L+.7,.46,.83)
 t.level(0)
 if(library){
   box(stone,X,(Y+5)/2,Z,L,Y-6,2*D)
   for(let i=-2;i<=2;i++)panel(b.ink('tracery'),edge,X+i*7.6,16,Z+D,7.64,19,.59)
   s.spire(X+19,Z-5,2.69,Y-6,Y+H+1,15)
 }else{
   box(shade,X,-6,Z,L,23,D*2)
   for(let j=0;j<4;j++){
     const x=X+(j-1.5)*L/4
     panel(b.ink('portal'),'#91775e',x,-.87,Z+D,8.14,12.87,.27)
     arch(x,-1.88,Z+D+.27,9.65,7.67)
     box(stone,x-4.82,-5.63,Z+D,1.38,22.58,1.79)
     for(let k=-1;k<=1;k++){
       drum(timber,x+k*2.15,-5.74,Z+D+1.07,.98,2.88)
       for(let y of [-6.58,-4.87])drum(dark,x+k*2.15,y,Z+D+1.07,1,.213)
     }
   }
   for(const k of sides)s.spire(X+k*20,Z-6,2.57,4.3,31,13)
   s.spire(X+19.6,Z+7,3.54,-11,28,14)
 }
}
function dungeons(t,b){
 const {box,panel,pier,arch}=t
 t.level(-6)
 box(shade,-41,-5.55,33,57,11,27)
 box('#8b9384',-41,4.25,20,56,8.81,1.6)
 for(let j=0;j<8;j++){
   const x=-65.5+j*7
   panel(t.tile,'#b6c6b1',x,-.09,33,7,.18,26)
   arch(x,4.31,21.1,7,4.09)
   pier(x-3.5,21.1,4.31,.45)
   panel(b.ink('tracery'),'#80c6b4',x,-5.56,46.62,7,10.98,.71)
   arch(x,-6.46,47,6.65,6.14)
   box(edge,x-3.5,-5.33,46.93,.65,10.65,1.21)
 }
 for(const y of [-.46,.32,1])box(y===.32?stone:edge,-41,y,46.45,57.32,.67,1.29)
 for(const x of [-69,-34,-13]){
   for(let i=0;i<3;i++){
     pier(x,21+i*8.4,4.31,.53)
     arch(x,4.31,25.2+i*8.4,8.4,4.14,PI/2)
   }
   pier(x,46.2,4.31,.53)
   box(edge,x,8.4,33.5,1.13,.52,26)
 }
 t.origin(0,51.4)
 furnish(t,nodes['0:F'],-51,-21.3,19,15,false)
 t.origin(0,0)
 furnish(t,nodes['0:A'],-23.5,33.5,17,21,false)
 t.level(0)
}
function crossing(t,b,s){
 const {part,box,arch,drum,window,panel}=t
 for(const west of [true,false]){
   const [x,z,u,v,y,r]=west?[-118,-35,-70,-3,46,9.1]:[125,-18,63,-3,46,10.12]
   const deck=[x/20+datum[0],z/20+datum[1],u/20+datum[0],v/20+datum[1],west?3:4]
   s.bridge(deck,west?15:23)
   const a=Math.atan2(z-v,u-x)
   for(const [p,q,toward] of [[x,z,1],[u,v,-1]]){
     const cx=p+toward*10*Math.cos(a),cz=q-toward*10*Math.sin(a),Y=west?15:23
     box(stone,cx,Y-2.23,cz,6.12,4.25,6.79,a)
     box(slate,cx,Y+5.51,cz,6.12,.56,7.28,a)
     for(const k of sides)box(stone,cx+k*3*Math.sin(a),Y+2.56,cz+k*3*Math.cos(a),.74,5.34,.74,a)
   }
   const span=r*2*Math.tan(PI/8)
   drum(stone,x,-4.65,z,r*1.18,22)
   for(let i=0;i<8;i++){
     const a=PI*i/4,q=Math.sin(a),c=Math.cos(a),X=x+q*r,Z=z+c*r
     for(let j=0;j<3;j++)panel(b.ink('tracery'),edge,X,6+(j+.5)*(y-6)/3,Z,span+.04,(y-6)/3,.66,a)
     arch(X,y+4.55,Z,span,4.58,a)
     box(stone,X+c*span/2,y+2.44,Z-q*span/2,.86,5.36,1.01,a)
     for(const h of [y-1.28,y,y+9.19])box(h===y?edge:shade,X,h,Z,span+.83,.71,2,a)
     for(let j=-1;j<=1;j++)box(stone,X+c*j*2,y-2.03,Z-q*j*2,.46,2.32,1.31,a)
     if(west&&i%2===1)s.spire(X,Z,1.57,y-2,y+8.52,8.8)
   }
   drum(stone,x,y,z,r*1.14,.69)
   s.hat(x,z,r,y+9.26,west?16:18,8)
   if(!west){
     for(let j=0;j<162;j++){
       const a=j*.062-3.73,Y=6+j*40/161
       for(const [R,w,h,d,c,H] of [[12,.94,.68,4,edge,0],[13.75,.94,1.78,.55,stone,.65],[13.75,.94,.25,.77,slate,1.61]] as const)
         box(c,x+Math.sin(a)*R,Y+H,z+Math.cos(a)*R,w,h,d,a)
     }
     orrery(t,x-8,z+5,y+8,2.89)
     s.spire(x+9.41,z-2,2.96,4,49,14)
   }
 }
 // Clock gate and its two landings
 const peak=b.shape('gate pediment',()=>cut([[-.5,0],[.5,0],[.5,.69],[0,1],[-.5,.69]],1))
 for(const z of [50,59])part(peak,t.paper,stone,1,-8,z,17,27,1)
 for(const k of sides){
   panel(b.ink('shingles'),'#ffffff',1+k*4.5,15,54.5,12.48,.72,10.89,0,0,-k*.772)
   box(stone,1+k*7.96,2,54.5,1.08,20,9)
   s.spire(1+k*8.34,59,1.91,-10,13,7.55)
   window(1+k*5.3,59.65,1.77,5.54,0,1.11)
 }
 panel(b.ink('portal'),'#fff9de',1,-2.21,59.58,8.48,11.58,.49)
 arch(1,-2,60,8.54,6.81)
 panel(b.ink('dial'),'#ffffff',1,10.17,59.72,8.21,8.21,.48)
 t.hoop(brass,1,10.17,60.12,8.13)
 for(const [z,y,h,n] of [[35,6.49,14.49,21],[60,-8,8.73,21]]){
   for(let j=0;j<n;j++){
     const H=y-(j+1)*h/n,Z=z+j*.74
     box(stone,1,(H-17)/2,Z,12,H+17,.75)
     box(edge,1,H,Z,12.32,.17,.79)
     for(let k of sides)box(stone,1+6.28*k,H+.44,Z,.72,1.22,.79)
   }
 }
 box(stone,1,-12.45,54.51,17,8.9,10)
 for(const k of sides){
   for(let j=0;j<24;j++){
     const Y=6.51-j*.419
     box(stone,1+k*11.97,(Y-15)/2,51.43+j*.63,5.34,Y+15,.645)
     box(edge,1+k*11.97,Y,51.43+j*.63,5.42,.166,.685)
     box(stone,1+k*14.71,Y+.28,51.43+j*.63,.61,1.22,.685)
   }
 }

 drum(brass,1,10.17,60.36,.38,.72)
}
export function vista(t,b){
 const s=shell(t,b)
 headland(t,b)
 cloisters(t,b,s)
 stairs(t,b,s)
 vault(t,b,s,46,31,6.5)
 vault(t,b,s,36,-55,29,true)
 dungeons(t,b)
 crossing(t,b,s)
 // Isolate the hands so a change of minute never rebuilds the castle.
 const material=b.ink('gate hands',()=>({}))
 let mesh,shown=-1
 for(let j=0;j<2;j++)mesh=t.part(b.box,material,edge,0,0,0,1,1,1)
 mesh.castShadow=false
 const hand=new T.Object3D()
 return hour=>{
   const minute=Math.floor(hour*60)
   if(minute===shown)return
   shown=minute
   for(let j=0;j<2;j++){
     const a=2*PI*minute/(j?60:720),L=j?3.14:2.14
     hand.position.set(1+.5*L*Math.sin(a),10.17+.5*L*Math.cos(a),60.23+j*.09)
     hand.scale.set(.235,L,.08);hand.rotation.z=-a;hand.updateMatrix()
     mesh.setMatrixAt(j,hand.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
}
