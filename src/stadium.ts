import * as T from 'three'
import {PI,cut,random,texture} from './bank'
import {join,pattern,ivory,honey,wood,inkBlue,line,star,signs} from './district'
import {places} from './site.js'
const teams=['#ae3129','#21715b','#e4a330','#305885']

export function stadium(b,folds,oval){
 const [,x,z]=places.pitch
 const turf=b.ink('striped turf',()=>({map:texture('pitch',1024,512,(g,w,h)=>{
   for(let j=0;j<16;j++){
     g.fillStyle=j%2?'#8ca957':'#769450';g.fillRect(j*64,0,64,h)
   }
   const chalk='#ffedbd'
   function ring(x,y,r,d,n){
     g.beginPath();g.ellipse(x,y,r,d,0,0,2*PI);g.strokeStyle=chalk;g.lineWidth=n;g.stroke()
   }
   ring(512,256,480,228,5);ring(512,256,490,238,2)
   ring(512,256,91,91,5);ring(512,256,81,81,2)
   line(g,chalk,4,512,28,512,165);line(g,chalk,4,512,347,512,484)
   for(const x of [62,962])ring(x,256,129,123,5)
   for(let j=0;j<14;j++)star(g,512+67*Math.cos(j*PI/7),256+67*Math.sin(j*PI/7),6,chalk)
   // A gilt winged ball stamped into the centre circle.
   for(const s of signs)for(let j=0;j<4;j++)line(g,chalk,4,512+s*13,253+j*4,512+s*(49-j*6),235+j*9)
   g.beginPath();g.arc(512,256,16,0,PI*2);g.fillStyle=honey;g.fill();g.stroke()
 },34)}))
 for(const [i,m] of [b.paper,b.paper,turf].entries())b.add(oval,m,[wood,ivory,null][i],x,.03+.029*i,z,8.65-i*.2,4.43-i*.17,1,0,-PI/2)
 const hoop=b.shape('goal ring',()=>new T.TorusGeometry(.171,.024,5,24))
 for(const s of signs)for(let k=-1;k<=1;k++){
   const X=x+s*(3.27-.145*(1-k*k)),Z=z+k*.67,h=1.38-.153*k
   const {piece,box}=join(b,folds.create(X,.1,Z,.7+.12*k),X,Z)
   box(wood,0,h/2,0,.053,h,.053)
   box(honey,0,h*.56,.026,.016,h*.82,.012)
   for(let y of [.14,h-.05])box(honey,0,y,0,.096,.092,.096)
   piece(hoop,b.paper,'#ffbe42',0,h+.153,0,1,1,1,s*.65)
 }
 const crowd=pattern(b,'grandstand',512,128,g=>{
   const r=random(17)
   g.fillStyle='#4d2921';g.fillRect(0,0,512,128)
   for(let j=0;j<3;j++){
     for(let k=0;k<22;k++){
       const x=(k+.5)*23,y=j*38+11+r()*12
       g.fillStyle=[...teams,ivory,'#843624','#ae7447'][Math.floor(r()*7)]
       g.fillRect(x-10,y,20,27)
       g.fillStyle=['#ffd392','#e8a46f','#7f4932'][Math.floor(r()*3)]
       g.beginPath();g.arc(x,y,8,0,2*PI);g.fill()
     }
     line(g,'#cd9452',5,0,43+j*38,512,43+j*38)
   }
 })
 const shield=b.shape('league shield',()=>cut([[-.5,.5],[.5,.5],[.47,-.15],[.29,-.34],[0,-.55],[-.29,-.34],[-.47,-.15]],.026))
 const fabrics=teams.map((c,i)=>pattern(b,'check '+i,192,384,g=>{
   for(let k=0;k<4;k++)for(let j=0;j<9;j++){
     g.fillStyle=(k+j)%2?c:i===2?inkBlue:ivory;g.fillRect(k*48,j*43,48,43)
   }
   for(const x of [5,187])line(g,wood,10,x,0,x,384)
 }))
 const badges=teams.map((c,i)=>pattern(b,'shield '+i,128,144,g=>{
   g.fillStyle=honey;g.fillRect(0,0,128,144)
   g.fillStyle=i===2?inkBlue:c;g.beginPath();g.moveTo(9,9);g.lineTo(119,9);g.lineTo(114,92);g.lineTo(64,133);g.lineTo(14,92);g.fill()
   g.font='bold 82px Georgia';g.textAlign='center';g.fillStyle=ivory;g.fillText('GSHR'[i],64,95)
   star(g,64,112,10,honey)
 }))
 const step=PI/24
 for(let i=0;i<48;i++){
   const a=i*step,s=Math.sin(a),c=Math.cos(a)
   const X=x+4.52*s,Z=z+2.38*c,yaw=Math.atan2(2.38*s,4.52*c)
   const hinge=folds.create(X,0,Z,.47+i*.019)
   const {box,piece,face}=join(b,hinge,X,Z,yaw)
   const team=Math.floor(i/4)%4,col=teams[team]
   // Walk-in opening on the southeast path. The chords follow the ellipse.
   if(i===3||i===4)continue
   const width=2*Math.sin(step/2)*Math.hypot(4.52*c,2.38*s)
   for(let j=0;j<3;j++){
     const w=width*(1+(j-1)*.065)+.018
     box(j===1?'#af7044':wood,0,.115+j*.066,(j-1)*.146,w,.23+j*.132,.155)
     box(j===2?ivory:col,0,.238+j*.132,(j-1)*.146,w,.032,.174)
   }
   piece(b.box,crowd,null,0,.406,-.026,width+.018,.363,.021,PI,-.79)
   box(col,0,.31,.207,width+.024,.32,.05)
   if(![2,5,10,14,18,22,26,30,34,38,43,46].includes(i)){
     face('roof fold',i%2?honey:ivory,0,.46,.238,width*.66,.185,0,0,PI)
     continue
   }
   const H=c>0?.87+.07*(team%2):1.52+.17*(team%2)
   piece(b.box,fabrics[team],null,0,H*.5,0,.555,H,.555)
   for(const k of signs)for(const l of signs){
     box(wood,k*.266,H*.5,l*.266,.047,H,.048)
     box(ivory,k*.302,H+.36,l*.302,.045,.46,.045)
   }
   box(wood,0,.111,0,.62,.19,.62)
   box(honey,0,H-.17,0,.637,.061,.631)
   box(col,0,H,0,.736,.299,.73)
   box(ivory,0,H+.149,0,.79,.052,.79)
   box(wood,0,H+.54,0,.823,.07,.81)
   for(let j=0;j<4;j++){
     const ang=j*PI*.5,side=join(b,hinge,X,Z,yaw+ang)
     if(j%2===0)side.piece(shield,badges[team],null,0,H-.023,.392,.388,.422)
     else side.box(honey,0,H,.375,.54,.034,.034)
     side.face('roof fold',j%2?inkBlue:col,0,H+.58,.447,.896,.765,0,-.624)
     side.box(ivory,0,H+.59,.448,.91,.043,.04)
   }
   box(honey,0,H+1.319,0,.033,.655,.033)
   box(honey,0,H+1.654,0,.068,.068,.069,0,0,PI/4)
   face('swallowtail',col,0,H+1.35,0,i===5?.295:.51,.213,-yaw-.13)
 }
}
