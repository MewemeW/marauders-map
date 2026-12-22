import {brass,shade,stone,edge,red,moss,dark,timber,slate} from './joinery'
import {PI} from './bank'
const gold='#ebbb62',blue='#22447a',wine='#862336',sea='#245047',honey='#ce8539'
const sides=[-1,1]
export function water(g,w,h){
 const wash=g.createLinearGradient(0,0,0,h)
 for(const [p,c] of [[0,'#abe8ce'],[.28,'#4ba792'],[.85,'#154252'],[1,'#0c2933']])wash.addColorStop(p,c)
 g.fillStyle=wash;g.fillRect(0,0,w,h)
 for(let i=0;i<28;i++){
   g.fillStyle='#e1ffee1a';g.beginPath();g.moveTo(i*12,0);g.lineTo(i*12+9,0);g.lineTo(i*12-113,h*.76);g.fill()
   g.strokeStyle='#163e3c';g.lineWidth=4;g.beginPath();g.moveTo(i*11,h)
   g.quadraticCurveTo(i*11+16,h*.76,i*11-4,h*(.65+.28*Math.sin(i)));g.stroke()
   g.fillStyle='#d5eaca';g.beginPath();g.arc((i*41)%w,(i*103)%h,i%3+.91,0,2*PI);g.fill()
 }
 for(let i=0;i<5;i++){
   g.fillStyle='#10373c';g.beginPath();const x=31+i*38,y=70+31*Math.sin(i*5)
   g.ellipse(x,y,13,4,.12,0,2*PI);g.moveTo(x+7,y);g.lineTo(x+18,y+6);g.lineTo(x+18,y-4);g.fill()
 }
}
export function zodiac(g,w,h){
 g.fillStyle='#172e57';g.fillRect(0,0,w,h);g.translate(w/2,h/2)
 g.strokeStyle='#f4c98a';g.lineWidth=2
 for(const r of [58,66,148,194,219,227,249]){g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
 for(let i=0;i<72;i++){
   g.rotate(PI/36);g.fillStyle='#edca87';g.fillRect(-1,228,2,i%3===0?20:10)
   if(i%6===0){
     g.beginPath();g.moveTo(-12,8);g.lineTo(0,128);g.lineTo(12,8);g.closePath();g.fill()
     g.textAlign='center';g.font='27px Georgia';g.fillText('✦',0,182)
   }
   g.beginPath();g.arc(49*Math.sin(i*12),92+107*Math.sin(i),1+i%2,0,PI*2);g.fill()
 }
}
export function plant(t,x,z,y,s){
 const {drum,box,ball}=t
 drum('#994c2a',x,y+.32*s,z,s*.41,.64*s)
 drum(honey,x,y+.61*s,z,.49*s,.17*s)
 for(let j=0;j<9;j++){
   const a=j*2.4,L=s*(.78+.61*Math.sin(j*4)**2)
   const X=x+.41*L*Math.sin(a),Z=z+.41*L*Math.cos(a)
   box(j%3?moss:'#779344',X,y+.6*s+.36*L,Z,.28*s,.06*s,L*1.22,a,-.74)
   if(j%3===0)ball(j%2?gold:'#f5d6b4',X,y+.67*s+.71*L,Z,s*.16)
 }
}
export function orrery(t,x,z,y,r){
 t.drum(brass,x,y+r*.11,z,.47*r,.22*r)
 t.drum(timber,x,y+.41*r,z,.13*r,.71*r)
 t.ball(blue,x,y+1.37*r,z,.57*r)
 for(let i=0;i<4;i++)t.hoop(gold,x,y+1.37*r,z,r*(2.06-i*.13),i*.72,.37*i)
 t.ball(gold,x,y+2.49*r,z,r*.119)
}
export function portrait(t,x,y,z,size,a=0){
 const draw=(c,h,w,d,off)=>t.box(c,x+Math.sin(a)*off,y+h*size,z+Math.cos(a)*off,w*size,d*size,.11,a)
 draw(dark,0,1,1.37,0);draw(gold,0,.93,1.29,.075);draw('#573035',0,.813,1.17,.141)
 draw(slate,-.29,.59,.56,.212);draw(edge,-.081,.38,.125,.272)
 t.ball('#d99e65',x+.245*Math.sin(a),y+.156*size,z+.245*Math.cos(a),size*.185,.52*size)
 draw('#d5c5a5',.383,.417,.134,.281)
}
export function fire(t,X,Z,col){
 const {box,drum,arch,pier,banner}=t
 for(const [w,h,d,c] of [[5.5,6.44,1.65,shade],[4.96,5.62,1.83,stone],[4.33,4.13,2.13,shade],[3.55,2.49,2.33,dark]] as const)
   box(c,X,h/2,Z,w,h,d)
 for(const s of sides)pier(X+2.02*s,Z+1.23,3.11,.37)
 box(edge,X,3.19,Z+.46,5.68,.37,2.71)
 box(brass,X,3.45,Z+.46,5.57,.14,2.52)
 box(shade,X,.15,Z+1.41,5.11,.31,2.22)
 arch(X,1.21,Z+1.33,3.4,1.68)
 for(let j=-5;j<=5;j++){
   drum(j%2?'#d95221':'#ffb32b',X+j*.221,.73,Z+1.58,.19,.89+.58*Math.sin(j*11))
   box(dark,X+j*.219,.68,Z+1.94,.063,.74,.08)
 }
 box(timber,X,.68,Z+1.98,2.76,.13,.157)
 banner(X,5.26,Z+1,2.03,3.07,col)
 for(const k of [-2,-1,1,2])t.candle(X+k*1.04,3.54,Z+1.32,k%2?.87:1.2)
}
export function trunk(t,x,z,col){
 t.box(timber,x,.35,z,1.32,.71,.81)
 t.box(col,x,.68,z,1.39,.23,.85)
 for(const s of sides)t.box(brass,x+s*.47,.43,z,.08,.78,.89)
 t.box(gold,x,.49,z+.429,.23,.25,.07)
}
function beds(t,n,X,Z,w,d){
 const {box,drum,mat,ball,hoop}=t
 const lion=n.id==='lionBed',eagle=n.id==='eagleBed',snake=n.title.includes('斯莱')
 const c=lion?wine:eagle?blue:snake?sea:honey
 const count=lion?5:eagle?4:Math.min(6,2*Math.floor((d-1)/3.51))
 const ring=lion||eagle||n.zone==='east'||n.zone==='raven'
 if(ring){drum(c,X,.03,Z,w*.22,.051);hoop(gold,X,.071,Z,w*.396,0,PI/2)}
 else mat(c,X,Z,1.57,d*.79)
 for(let i=0;i<count;i++){
   const a=ring?(i-(count-1)/2)*(lion?.99:count>4?.796:1.17):i%2?PI/2:-PI/2
   const u=ring?X-w*.326*Math.sin(a):X+(i%2?-1:1)*(w/2-2.22)
   const v=ring?Z-w*.326*Math.cos(a):Z+(Math.floor(i/2)-(count/2-1)/2)*Math.min(5,d/(count/2))
   const at=(x,z)=>[u+x*Math.cos(a)+z*Math.sin(a),v-x*Math.sin(a)+z*Math.cos(a)]
   const lay=(color,x,y,z,W,H,D)=>{const [p,q]=at(x,z);box(color,p,y,q,W,H,D,a)}
   lay(dark,0,.41,0,1.75,.44,2.69);lay(edge,0,.736,0,1.66,.24,2.57)
   lay(c,0,.926,.33,1.693,.18,1.935);lay(gold,0,1.024,1.03,1.71,.039,.095)
   lay('#fff3dc',0,.987,-.944,1.21,.31,.573)
   for(const s of sides){
     for(const k of sides){
       const [x,z]=at(s*.84,k*1.31)
       drum(snake?'#758f8a':timber,x,1.62,z,.102,3.239)
       ball(brass,x,3.32,z,.154)
     }
     if(lion||snake||eagle){
       for(let j=0;j<6;j++)lay(j%2?c:dark,s*.871,1.93,-1.22+j*.136,.13,2.42,.15)
       lay(brass,s*.87,1.77,-.88,.18,.13,.83)
       lay(c,s*.86,2.99,0,.19,.39,2.76)
     }else{
       const [x,z]=at(s*.91,-1.21);plant(t,x,z,1.51,.66)
     }
   }
   if(lion){
     for(const k of [-1,1]){
       const [x,z]=at(k*.49,0)
       box(c,x,3.36,z,1.081,.12,2.94,a,0,-k*.317)
       lay(gold,k*.91,3.17,0,.087,.118,2.97)
     }
     lay(brass,0,3.59,0,.11,.104,3.01)
   }
   else if(eagle){lay(blue,0,3.14,-.72,1.86,.19,1.43);lay(gold,0,3.19,-.12,1.9,.22,.12)}
   else if(snake)for(const k of [-1,0,1])lay('#78978b',0,3.1,k*1.3,1.76,.116,.106)
   else{lay(honey,0,1.14,-1.29,1.97,1.92,.214);lay(honey,0,3.12,-1.16,2.18,.24,.58)}
   // Each bay has its own locker, valance and folded bedside runner.
   const [rx,rz]=at(0,1.98)
   t.panel(t.rug,c,rx,.087,rz,2.43,.085,1.02,a)
   if(ring){
     lay(timber,-1.32,1.07,-.93,.72,2.11,.86)
     lay(dark,-1.32,1.04,-.49,.58,1.81,.062)
     lay(gold,-1.32,1.03,-.45,.114,.184,.076)
   }
   const [x,z]=at(1.35,-.89)
   drum(timber,x,.494,z,.39,.989);t.candle(x,1,z,.53)
   if(ring){const [p,q]=at(0,1.99);trunk(t,p,q,c)}
   else{const [p,q]=at(-1.31,.23);trunk(t,p,q,c)}
 }
}
export function residence(t,n,X,Z,w,d,detail,f){
 const {box,ball,hoop,mat,drum,part,arch,pier,window,panel}=t
 const {sofa,table,books,chair}=f
 if(n.title.includes('宿舍')){
   const circle=n.zone==='raven'||n.zone==='east'
   beds(t,n,X,Z,circle?20:w,d)
   if(circle)for(const k of sides)for(let j=-1;j<=1;j++){
     const u=X+k*8.63,v=Z+j*3.47
     if(n.zone==='east')plant(t,u,v,0,1.27)
     else t.banner(u,2.45,v,1.89,3.47,sea,PI/2)
   }
   return true
 }
 if(!['8:K','8:D','0:G','0:F'].includes(n.id))return false
 const lion=n.id==='8:K',snake=n.id==='0:F',eagle=n.id==='8:D'
 if(lion||snake){
   const z=-14.2
   const col=lion?wine:sea
   if(snake){
     const lake=t.print('lake light',256,256,water)
     lake.emissiveMap=lake.map;lake.emissive.set('#4aa68e');lake.emissiveIntensity=.68
     for(let j=-3;j<=3;j++){
       const a=j*.465,u=X-16*Math.sin(a),v=z-16*Math.cos(a)
       panel(lake,'#ffffff',u,2.32,v,6.73,4.86,.25,a)
       arch(u+.19*Math.sin(a),2.57,v+.19*Math.cos(a),6.84,2.28,a)
       for(let s of sides){
         pier(u+3.4*s*Math.cos(a),v-3.4*s*Math.sin(a),2.72,.349)
         box('#688e7d',u+s*1.11*Math.cos(a)+.18*Math.sin(a),2.16,v-s*1.11*Math.sin(a)+.18*Math.cos(a),.14,4.41,.22,a)
       }
     }
     for(const s of sides){
       for(let j=0;j<3;j++){
         const x=X+10.5*s,v=z-6+j*5.35
         pier(x,v,4.16,.53);drum('#87dac0',x,4.49,v,.485,.72)
         for(const k of sides)box('#709388',x+1.64*k,4.47,v,3.67,.153,.195,0,0,k*.234)
       }
       table(X+s*6.76,z+1.7,1.55,9.84,.51)
       for(const k of [-1,0,1])sofa(X+s*8.38,z+1.7+3.17*k,-s*PI/2)
     }
     for(let j=0;j<4;j++)drum([dark,'#809d86',sea,'#374e47'][j],X,.11+.13*j,z,5.3-j*.44,.128)
     hoop('#c8d8c5',X,.605,z,7.23,0,PI/2)
     for(let i=0;i<36;i++){
       const a=i*.213,r=2.85-i*.057
       ball('#acbfb3',X+r*Math.sin(a),.61,z+r*Math.cos(a),.282,.084)
     }
     fire(t,X,z-11,sea);sofa(X,z-5.91,PI)
   }else{
     fire(t,X,z-15,wine)
     mat(wine,X,z-5,14.8,12.05)
     for(const s of sides){
       for(let j=0;j<3;j++){
         const a=s*(j*.378+.445),u=X-16.9*Math.sin(a),v=z-16.9*Math.cos(a)
         t.banner(u,3.02,v,4.33,5.26,j%2?red:wine,a)
         portrait(t,u+Math.sin(a)*.14,3.36,v+Math.cos(a)*.14,2.49,a)
       }
       books(X+s*8.45,z-8.84,4.77,3.44)
       for(let j=0;j<2;j++)sofa(X+s*4.78,z-8+j*3.88,-s*PI/2)
       sofa(X+s*1.67,z-.86,PI)
       for(let j=0;j<2;j++){
         const x=X+s*11,v=z-3.3+j*6.46
         drum(timber,x,.414,v,.47,.82);drum(timber,x,.924,v,2.12,.19)
         for(let k=0;k<6;k++)drum(wine,x+Math.sin(k*PI/3)*2.55,.33,v+Math.cos(k*PI/3)*2.55,.475,.65)
         if(j===0)for(let m=0;m<8;m++)for(let l=0;l<8;l++){
           const u=x+(m-3.5)*.305,b=v+(l-3.5)*.305
           box((l+m)%2?edge:dark,u,1.046,b,.306,.044,.306)
           if(l<2||l>5)drum(l<2?dark:gold,u,1.23,b,.091,.356)
         }
         else for(let m=0;m<12;m++)box(m%2?gold:slate,x+1.14*Math.cos(m),1.07+m*.022,v+Math.sin(m*2),.83,.085,.53,m)
       }
       trunk(t,X+s*6.8,z+4.04,wine)
     }
     table(X,z-5,4.6,2.44,.59)
     for(let j=-2;j<=2;j++)t.candle(X+.363*j,.67,z-5,.98-.209*Math.abs(j))
     for(let j=0;j<19;j++){
       const a=2*PI*j/19
       box(timber,X+7.5+1.12*Math.sin(a),.28*j+.17,z+9+1.12*Math.cos(a),.51,.262,2.2,a)
     }
     drum(brass,X+7.5,2.73,z+9,.175,5.52)
   }
 }else if(eagle){
   const z=Z+2.8
   part(t.dodec,t.print('star atlas',512,512,zodiac),'#ffffff',X,.034,z-1.6,14,.06,14)
   for(let j=-3;j<=3;j++){
     const a=j*.439,x=X-9*Math.sin(a),v=z-9*Math.cos(a)
     const strip=(c,u,y,r,W,H,D)=>box(c,x+Math.cos(a)*u+Math.sin(a)*r,y,v-Math.sin(a)*u+Math.cos(a)*r,W,H,D,a)
     strip(dark,0,1.51,0,3.81,3.03,.563)
     for(let q=0;q<5;q++){
       strip(brass,0,.42+q*.52,.14,3.85,.092,.44)
       const m=detail?18:6
       for(let k=0;k<m;k++)strip([blue,red,timber,gold,sea][(q+k)%5],(k+.5-m/2)*3.72/m,.675+q*.52,.29,3.6/m,.395,.285)
     }
     if(detail){
       pier(x,v,5.12,.222)
       for(let k=0;k<9;k++){
         const p=(k+.5)*PI/18

         const R=9*Math.cos(p)
         box(gold,X-R*Math.sin(a),5.13+4*Math.sin(p),z-R*Math.cos(a),.136,.155,Math.hypot(4*Math.cos(p),9*Math.sin(p))*.19,a,-Math.atan2(4*Math.cos(p),9*Math.sin(p)))
       }
     }
   }
   orrery(t,X,z-1.61,.09,1.77)
   for(const s of sides)for(let j=0;j<3;j++){
     const v=z-4+j*3.09,u=X+s*5.53
     table(u,v,2.14,1.25);chair(u,v+.95)
     box(edge,u,.932,v,1.27,.07,.77,-s*.12)
     t.candle(u+s*.838,.914,v,.62)
   }
 }else{
   const rear=Z-d*.5+.62
   for(let j=-2;j<=2;j++){
     const x=X+j*2.33
     box(honey,x,1.81,rear,2.36,3.62,.62)
     const entry=j===0
     const r=entry?1.17:.859
     const y=entry?1.25:2.31
     part(t.round,t.paper,entry?timber:'#afd3ae',x,y,rear+.362,r*2,.21,r*2,0,PI/2)
     hoop(dark,x,y,rear+.47,2*r+.12)
     hoop(gold,x,y,rear+.52,2*r-.13)
     if(entry)ball(brass,x+.57,y,rear+.64,.135)
     else{
       box(timber,x,y,rear+.54,.087,1.6,.102);box(timber,x,y,rear+.54,1.6,.087,.12)
       plant(t,x,rear+1.21,0,.83)
     }
   }
   for(const s of sides){
     for(let i=-1;i<=1;i++){
       const x=X+s*4.71,v=Z+i*3.54
       drum(timber,x,.74,v,.817,1.49)
       for(const y of [.23,1.28])drum(dark,x,y,v,.846,.134)
       plant(t,x,v,1.51,1.01)
       if(i===1)plant(t,x-s*.93,v+.68,0,.84)
     }
     sofa(X+3.16*s,Z,-s*PI/2)
     for(let k=-1;k<2;k++)drum(honey,X+k*1.121,.34,Z+s*2.37,.492,.67)
     box(timber,X+s*3.2,3.17,Z, .34,.39,11.49)
     for(let j=-2;j<3;j++)plant(t,X+s*3.21,Z+j*2.41,3.36,.61)
   }
   drum(moss,X,.021,Z,3.06,.048)
   drum(timber,X,.461,Z,.366,.92);drum(honey,X,.944,Z,1.82,.196)
   ball('#d98143',X,1.36,Z,.421);hoop(timber,X-.389,1.47,Z,.517)
   for(let j=0;j<6;j++){
     const u=X+1.34*Math.sin(j*PI/3),v=Z+1.34*Math.cos(j*PI/3)
     drum(edge,u,1.084,v,.286,.062);drum(gold,u,1.209,v,.143,.226)
   }
 }
 return true
}
// The upper apartments sit above the regular register and have separate stair landings.
export function loft(t,n,detail){
 const {box,drum,arch,pier,window,hoop,ball}=t
 const X=n.x*20,Z=n.z*20
 const office=n.id==='office',lion=n.id==='lionBed'
 const r=office?8.3:lion?12.5:8.69
 function drumBay(x,z,r){
   for(let j=0;j<3;j++)t.part(t.dodec,t.paper,[shade,edge,timber][j],x,-1.17+j*.462,z,2*r+.56-j*.19,.47,2*r+.56-j*.19)
   for(let j=-3;j<=3;j++){
     const a=j*PI/6,u=x-r*.945*Math.sin(a),v=z-r*.945*Math.cos(a),W=r*.515
     if(!office||x===X&&Math.abs(j)<3||x!==X&&Math.sign(u-X)===Math.sign(x-X)){
       box(stone,u,3.35,v,W+.28,6.71,.57,a)
       box(edge,u,6.76,v,W+.26,.28,.81,a)
       window(u+.35*Math.sin(a),v+.35*Math.cos(a),W*.61,4.97,a,1.28)
       pier(u-W*.5*Math.cos(a),v+W*.5*Math.sin(a),6.71,.245)
     }
   }
 }
 drumBay(X,Z,r)
 if(!office){
   beds(t,n,X,Z,r*2,r*2)
   for(let k=-2;k<=2;k++){
     const a=k*PI/5,x=X-(r-1.1)*Math.sin(a),z=Z-(r-1.1)*Math.cos(a)
     t.banner(x,4.27,z,1.42,3.33,lion?wine:blue,a)
   }
   if(detail){
     const entry=Z+r*.64
     for(const k of sides){
       const x=X+k*r*.32
       box(timber,x,.446,entry,2.47,.89,.94)
       box(dark,x,.96,entry,2.62,.16,1.04)
       box(edge,x,.53,entry+.48,2.29,.089,.074)
       if(lion){
         for(let i=-2;i<=2;i++){
           box([wine,timber,shade][(i+3)%3],x+i*.41,1.39,entry,.37,.68+.11*Math.cos(i*3),.62)
           box(gold,x+i*.41,1.53,entry+.32,.321,.074,.044)
         }
       }else{
         box(brass,x,1.84,entry,.19,1.63,.18)
         box(slate,x,2.75,entry,2.13,.35,.37,0,0,k*.57)
         box(gold,x+k*.83,3.28,entry,.19,.49,.48,0,0,k*.57)
       }
     }
     for(let i=-3;i<=3;i++){
       const a=PI*i/6
       for(let j=0;j<6;j++){
         const u=(j+.5)/6,R=r*(.923-.61*u)
         box(lion?timber:gold,X-R*Math.sin(a),6.57+2.29*Math.sin(u*PI/2),Z-R*Math.cos(a),.138,.17,r*.119,a,-Math.atan2(3.61*Math.cos(u*PI/2),r*.61))
       }
     }
     hoop(lion?timber:gold,X,8.84,Z,r*.645,0,PI/2)
     for(let i=0;i<12;i++){
       const a=i*PI/6,x=X+r*.307*Math.sin(a),z=Z+r*.307*Math.cos(a)
       drum(brass,x,8.87,z,.19,.34)
       t.candle(x,8.98,z,.571)
     }
   }
   if(!lion)orrery(t,X,Z,.11,1.19)
   else{drum(timber,X,.62,Z,.57,1.24);drum(brass,X,1.31,Z,1.47,.24);for(let j=-3;j<=3;j++)t.candle(X+j*.29,1.47,Z,1.2-.18*Math.abs(j))}
   return
 }
 for(const s of sides){
   const x=X+s*9.41
   drumBay(x,Z-1.2,5.13)
   for(let j=-1;j<=1;j++){
     const u=x+j*2.41,v=Z-4.79+Math.abs(j)*.59
     box(dark,u,1.92,v,2.37,3.84,.68)
     for(let l=0;l<6;l++){
       const y=.21+l*.611
       box(timber,u,y,v+.24,2.39,.116,.83)
       for(let k=-3;k<=3;k++){
         const q=u+k*.301
         if(s>0){
           drum(k%2?'#70a9aa':'#c1d7c2',q,y+.289,v+.414,.111,.377)
           drum(gold,q,y+.512,v+.414,.065,.12)
           box(edge,q,y+.31,v+.524,.184,.107,.022)
         }else box([red,sea,honey,blue][(k+3+l)%4],q,y+.304,v+.422,.264,.484,.376)
       }
     }
     for(const k of sides)box(brass,u+1.08*k,1.92,v+.61,.081,3.88,.095)
     portrait(t,u,4.96,v+.422,1.39)
   }
   arch(X+s*6.31,3.52,Z-1.12,6.21,3.34,PI/2)
   for(const k of sides)pier(X+s*6.31,Z-1.12+k*3.1,3.52,.41)
   if(s<0)orrery(t,x,Z-.6,.08,1.67)
   else{
     for(const [y,R,h,c] of [[.18,1.54,.34,shade],[.38,1.28,.21,edge],[.91,.741,1.06,stone],[1.49,1.13,.24,brass],[1.71,1.47,.33,stone],[1.95,1.69,.19,edge],[2.06,1.45,.049,'#84d1d5']] as const)drum(c,x,y,Z,R,h)
     hoop(gold,x,2.1,Z,2.84,0,PI/2)
   }
   for(let j=0;j<3;j++){
     const x=X+s*(2.4+j*1.66),z=Z-6.83+j*.94
     portrait(t,x,3.67,z,1.68,-s*.33)
     drum(timber,x,1.21,z,.29,2.42);ball(brass,x,2.51,z,.428)
   }
 }
 if(detail){
   for(let s of sides){
     const x=X+s*3.36,v=Z+2.39
     box(timber,x,.46,v,1.78,.92,1.57)
     box(wine,x,1.01,v,1.7,.26,1.54)
     box(dark,x,1.32,v+.7,1.8,1.96,.27)
     for(let k of sides)box(gold,x+.82*k,1.14,v,.14,.73,1.57)
   }
   // A folded cap on a high shelf and the brass writing instruments.
   box(timber,X-4.21,3.11,Z-3.41,2.18,.19,1.57)
   drum(dark,X-4.21,3.28,Z-3.41,.89,.12)
   for(let j=0;j<6;j++)drum(j%2?dark:'#754126',X-4.21-.127*Math.max(j-2,0),3.39+.183*j,Z-3.41,.611-j*.088,.225)
   drum(slate,X-1.31,2.34,Z-1.82,.203,.416)
   for(let i=0;i<5;i++)box(edge,X-1.31-i*.085,2.55+i*.142,Z-1.82,.12+i*.054,.23,.034,0,0,.5)
   for(let j=0;j<5;j++)box(j%2?red:moss,X+1.23,2.22+.121*j,Z-1.61,.94,.106,.63,j*.21)
 }
 t.part(t.dodec,t.print('star atlas',512,512,zodiac),'#fff5da',X,.038,Z+.88,10,.073,10)
 for(let j=0;j<3;j++)box(j%2?edge:timber,X,.142+j*.225,Z-2.09-j*.245,9-j*.53,.24,5.51-j*.49)
 box(timber,X,1.31,Z-1.78,5.24,1.29,1.82)
 box(dark,X,2.01,Z-1.78,5.55,.24,1.96)
 for(let s=-2;s<=2;s++){
   box(shade,X+s,.992+ .32,Z-.845,.869,.982,.134)
   box(brass,X+s,1.32,Z-.76,.043,.824,.061)
 }
 box(wine,X,2.39,Z-3.48,1.62,3.46,.54)
 arch(X,3.61,Z-3.48,1.77,1.24)
 for(let j=-1;j<2;j++)box(edge,X+j*.18,2.19+j*.024,Z-1.68,1.55,.067,.78,j*.17)
 for(const s of sides)for(let j=-1;j<=1;j++)t.candle(X+s*2.1+j*.21,2.15,Z-1.59,1-j*j*.39)
}
