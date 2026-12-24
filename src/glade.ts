import {cut,PI,random} from './bank'
import {places} from './site.js'
import {ivory,wood,honey,inkBlue,signs,join,pattern,line,star,rosette} from './district'

// One two-sided cut, inked on both faces. Turning the second card around
// reverses the stance without a negative determinant on an instance.
function watchmen(b,folds,X,Z){
 const profile=[
  [0,20],[4,37],[9,47],[15,50],[21,54],[29,55],[44,53],[53,55],[57,61],[59,70],
  [53,67],[46,66],[51,70],[47,70],[57,76],[58,84],[61,89],[67,91],[73,88],[74,83],
  [76,80],[74,79],[74,76],[70,75],[69,72],[74,68],[78,63],[88,64],[90,68],[93,68],
  [94,65],[91,60],[77,58],[71,61],[69,55],[71,49],[72,41],[69,34],[77,26],[75,20],
  [68,13],[69,10],[64,10],[65,15],[71,24],[63,30],[60,21],[62,6],[65,1],[58,1],
  [56,19],[54,30],[42,29],[32,31],[30,24],[37,7],[41,2],[34,2],[24,19],[23,25],
  [18,18],[14,4],[17,0],[9,0],[12,20],[16,30],[14,43],[10,41],[10,31],[6,22],[5,28]]
 const figure=b.shape('glade archer',()=>cut(profile.map(([x,y])=>[(x-47)*.01,y*.01]),.023))
 const print=pattern(b,'saddle cloth',376,364,g=>{
   g.scale(4,-4);g.translate(0,-91)
   g.fillStyle='#974227';g.fillRect(0,0,94,91)
   g.fillStyle='#462722';g.fillRect(0,0,11,60);g.fillRect(0,0,89,6)
   g.fillStyle='#d5854c';g.fillRect(57,57,37,35)
   g.fillStyle='#392122';g.beginPath();g.moveTo(39,65);g.lineTo(62,94);g.lineTo(77,91);g.lineTo(74,86);g.lineTo(68,84);g.lineTo(62,68);g.fill()
   line(g,inkBlue,13,38,64,38,38)
   line(g,honey,1.4,29,54,29,40,38,34,47,40,47,54)
   line(g,'#472525',2,69,82,72,82)
   line(g,ivory,1.4,59,55,70,70)
   line(g,'#4d2923',3,56,55,71,54)
   line(g,honey,1,57,53,70,52)
   line(g,'#693021',1.8,60,70,65,64,72,64)
   star(g,38,45,5,honey)
 })
 const bow=b.shape('longbow',()=>cut([[0,0],[.139,.14],[.17,.33],[.14,.48],[.015,.66],[.107,.48],[.136,.33],[.112,.15]],.011))
 for(const s of signs){
   const u=X+s*.81,v=Z+(s>0?.36:.19),hinge=folds.create(u,.048,v,1.53+.08*s)
   const {box,piece}=join(b,hinge,u,v,s>0?PI+.22:-.32)
   const h=s>0?.89:1.04
   box('#756243',-.1,.071,0,.64,.045,.128)
   piece(figure,print,s<0?null:'#b5ceeb',0,.09,0,h,h,1)
   piece(bow,b.paper,honey,h*.375,.09+h*.314,0,h*.76,h,.9)
   box(ivory,h*.378,.09+h*.644,0,.008,h*.65,.009)
 }
}
export function glade(b,folds){
 const [,X,Z]=places.grove
 const leaf=rosette(b)
 const {piece,box,face}=join(b,folds.create(X,.03,Z,1.1),X,Z)
 const disc=b.shape('oval')
 const map=pattern(b,'celestial wheel',512,512,g=>{
   g.fillStyle='#967044';g.fillRect(0,0,512,512)
   g.translate(256,256)
   for(const [r,c] of [[247,'#e2b66d'],[240,'#364b4c'],[209,'#c49054'],[204,'#ac7847'],[176,'#d59950'],[164,'#683c2b']] as const){
     g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,PI*2);g.fill()
   }
   for(let j=0;j<32;j++){
     g.rotate(PI/16)
     star(g,0,225,j%2?4:10,ivory)
     line(g,'#e6b267',2,0,111,0,207)
     if(j%4===0)line(g,'#f1c77c',4,-34,113,0,196,34,113)
   }
   for(let j=0;j<75;j++){
     g.rotate(2.4)
     line(g,honey,2,0,247,0,256)
   }
 })
 piece(disc,b.paper,'#715233',0,.024,0,2.9,2.9,1.6,0,-PI/2)
 piece(disc,map,null,0,.051,0,2.81,2.81,.9,0,-PI/2)
 const sail=pattern(b,'woven shelter',256,320,g=>{
   g.fillStyle='#ffe2b6';g.fillRect(0,0,256,320)
   for(let x=0;x<256;x+=8)line(g,'#8f613533',2,x,0,x,320)
   for(let y of [12,23,266,303,314])line(g,'#753324',y===266?9:4,0,y,256,y)
   for(let i=0;i<6;i++)line(g,'#b1522c',6,i*43,273,i*43+21,297,i*43+43,273)
   for(let x of [20,236])line(g,'#673729',4,x,0,x,320)
   for(let j=0;j<5;j++)star(g,130+45*Math.sin(j*1.3),65+38*j,j%2?12:22,'#83422a')
 })
 // Two folded lean-tos face the embers. Their ridge poles cross above the flap.
 for(let s of signs){
   const x=X+s*.98,z=Z-.85
   const hut=join(b,folds.create(x,0,z,1.18+.15*s),x,z,-s*.54)
   const H=s<0?1.1:.92,D=.94
   for(let k of signs){
     const slope=Math.atan2(.55,H)
     hut.piece(b.shape('slate face'),sail,k===s?'#e87e51':'#9ec8be',k*.275,.06+H/2,0,D,Math.hypot(.55,H),.62,k*PI/2,-slope)
     hut.box('#6d412b',k*.215,H*.62+.06,D/2+.01,.047,Math.hypot(.55,H)*1.29,.055,0,0,k*slope)
     hut.box(honey,k*.072,H*.938,D/2+.02,.057,.09,.066,0,0,k*slope)
     hut.face('roof fold',k===1?'#bd542b':'#d8783b',k*.372,.068,D/2-.023,.32,H*.63)
   }
   hut.face('roof fold','#632d24',0,.06,-D/2,1.1,H)
   hut.box(wood,0,H+.078,0,.07,.066,D+.32)
   hut.lamp(.0,H*.65,D/2+.048,.09)
   hut.box(honey,0,H*.87,D/2+.05,.013,H*.26,.017)
 }
 const stone=b.shape('standing stone',()=>cut([[-.5,0],[-.42,.8],[-.18,1],[.28,.94],[.48,.75],[.49,0]],.143))
 const runes=pattern(b,'constellation',128,256,g=>{
   g.fillStyle='#4d5953';g.fillRect(0,0,128,256)
   line(g,honey,3,65,36,42,85,83,129,61,188,39,144,83,129)
   for(let [x,y] of [[65,36],[42,85],[83,129],[61,188],[39,144]])star(g,x,y,13,ivory)
   for(let j=0;j<4;j++)line(g,honey,2,18,209+8*j,108,209+8*j)
 })
 for(let s of signs)for(let j=0;j<3;j++){
   const a=s*[1.56,1.01,.51][j]
   piece(stone,runes,null,1.5*Math.sin(a),.014,1.52*Math.cos(a),.287,[.8,.57,.34][j],1,a-s*1.15)
 }
 // Brass armillary on a forked plinth, a star suspended inside the rings.
 const ring=b.shape('goal ring')
 const sky=join(b,folds.create(X,0,Z-1.17,1.25),X,Z-1.17)
 for(let s of signs)sky.box(wood,s*.123,.41,0,.067,.782,.083,0,0,s*.22)
 sky.box(honey,0,.75,0,.45,.063,.15)
 for(let j=0;j<3;j++)sky.piece(ring,b.paper,j===1?ivory:honey,0,1.152,0,2.39-j*.23,2.39-j*.23,.64,j===2?.78:0,j===1?1.08:0,j*.41)
 sky.piece(leaf,b.paper,'#ffc54d',0,1.152,0,.38,.49)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   sky.box(honey,.401*Math.sin(a),1.152+.401*Math.cos(a),0,.066,.079,.065,0,0,PI/4-a)
 }
 const fire=b.shape('paper flame',()=>cut([[-.44,0],[-.55,.38],[-.34,.26],[-.25,.78],[.018,.51],[.16,1],[.48,.48],[.42,0]],.015))
 for(let j=0;j<11;j++){
   const a=j*2*PI/11
   box(j%2?'#896d50':'#b69972',.318*Math.sin(a),.127,.318*Math.cos(a)-.415,.166,.134,.142,a,0,.09*Math.sin(j))
 }
 for(let j=0;j<3;j++){
   const a=j*PI/3
   box('#4c2819',0,.157+j*.024,-.415,.56,.079,.092,a)
   piece(fire,b.paper,j===0?'#b9301c':'#fd7c1b',0,.2,-.415,.41,.54-.06*j,1,a)
   piece(fire,b.ink('lantern'),'#ffdc54',.09*Math.sin(a),.19,-.415+.09*Math.cos(a),.26,.33,1,a)
 }
 const r=random(481)
 for(let i=0;i<36;i++){
   const a=(i+.5)*PI/18,d=1.5+r()*.42
   if(Math.abs(Math.sin(a))<.24||Math.abs(Math.cos(a))<.13)continue
   face('folded ferns',['#a7b448','#59824c','#d58c34'][i%3],d*Math.sin(a),.017,d*Math.cos(a),.23+r()*.18,.12+r()*.29,a)
 }
 watchmen(b,folds,X,Z)
}
