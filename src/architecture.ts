import {ranges,towers} from './keep.js'
import {ramparts,gateHeight} from './ramparts'
import {PI,cut,texture} from './bank'
export function architecture(b,prints,folds){
 const {shape,add,box,block,paper}=b
 const {wall,entry,roof,banner,dormer,tracery,rose}=prints
 const gold='#e2aa57',trim='#ffedc2',brown='#925737'
 const roofFace=shape('slate face',()=>cut([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],.045))
 const facet=shape('roof fold',()=>cut([[-.5,0],[.5,0],[0,1]],.025))
 const disc=shape('roundel',()=>cut(Array.from({length:48},(_,j)=>[.5*Math.cos(j*PI/24),.5+.5*Math.sin(j*PI/24)]),.04))
 const peak=shape('gable',()=>cut([[-.5,0],[.5,0],[.5,.57],[0,1],[-.5,.57]],.056))
 const flag=shape('swallowtail',()=>cut([[0,0],[1,.1],[.7,.53],[1,1],[0,1]]))
 const fold=(x,z,t)=>{
   const lift=x>2?0:x>0?1.37:x< -10?.58:z> -1.16?gateHeight:x< -6.65?1.08:1.14
   return Object.assign(folds.create(x>2?8.1+(x-4.34)*.48:x,.04+lift,x>2?z*.48:z,t),{lift})
 }
 function tower(x,z,r,h,spire,n=8,t=.65,door=false,maroon=false){
   const a=PI/n, side=2*r*Math.tan(a), slope=r*1.21
   const top=.055+h
   const base=fold(x,z,t);base.radius=r; base.kind='tower'
   const panelTint=maroon?'#cb986f':'#fff8e7'
   for(let i=0;i<n;i++){
     const ang=2*i*a,s=Math.sin(ang),c=Math.cos(ang)
     const px=x+r*s,pz=z+r*c
     add(box,door&&i===0?entry:maroon?dormer:((h>3&&i%2===0)||r<.4)?tracery:wall,panelTint,px,h*.5+.055,pz,side+.008,h,.045,ang,0,0,base)
     const rib=side*.066
     block(trim,px+.48*c*side,top-h/2,pz-.48*s*side,rib,h,.086,ang,0,0,base)
     for(const [y,d,clr] of [[.115,.135,brown],[.19,.07,trim],[top-.09,.14,brown],[top-.023,.065,trim]] as const){
       block(clr,px,y,pz,side+.054,d,.105,ang,0,0,base)
     }
     if(!maroon&&r>.38){
       for(const y of [top-.21,top*.47]){
         block('#875536',px,y,pz,side+.084,.063,.11,ang,0,0,base)
         block('#ffe4b7',px,y+.04,pz,side+.087,.026,.14,ang,0,0,base)
       }
       block('#fbe1b7',px+s*.06,top-.154,pz+c*.06,side*.21,.2,.072,ang,0,0,base)
     }
     add(facet,maroon?b.ink('copper',()=>({map:roof.map,color:0xff9054})):roof,null,x+slope*s,top,z+slope*c,side*1.22,Math.hypot(spire,slope),1,ang,-Math.atan2(slope,spire),0,base)
     // Raised ridge folds with a pale cut edge on either side of the slate.
     const run=slope/Math.cos(a),angle=ang+a
     block(maroon?'#b57e48':'#98a6a1',x+.5*run*Math.sin(angle),top+spire*.5,z+.5*run*Math.cos(angle),.018,Math.hypot(run,spire),.028,angle,-Math.atan2(run,spire),0,base)
     block('#f3d3a2',x+slope*s,top-.012,z+slope*c,side*1.222,.035,.042,ang,0,0,base)
     if(r>.58&&!maroon&&(i%2===0||r>1)){
       const wh=.54*side,H=wh*1.77,ex=x+s*slope*.954,ez=z+c*slope*.954
       add(peak,dormer,'#f8d7a2',ex,top+.104,ez,wh,H,1,ang,0,0,base)
       block('#efd3a5',ex,top+.113,ez,wh*1.05,.045,.112,ang,0,0,base)
       for(const k of [-1,1]){
         block('#566477',ex+c*k*wh*.28-s*.13,top+.104+H*.778,ez-s*k*wh*.28-c*.13,wh*1.06,.048,.35,ang,0,-k*1.02,base)
       }
     }
   }
   block(gold,x,top+spire+.06,z,.039,.32,.039,0,0,0,base)
   block(gold,x,top+spire+.22,z,.09,.09,.09,0,0,PI/4,base)
   if(spire>2.2){
     block(brown,x,top+spire+.24,z,.026,.58,.026,0,0,0,base)
     add(flag,paper,'#a53424',x,top+spire+.24,z,.6,.25,.7,-.1,0,0,base)
   }
 }
 function hall(x,z,w,h,d,t,gate=false){
   const top=h+.05,a=fold(x,z,t),n=Math.ceil(w/.77),p=w/n
   for(let j=0;j<n;j++){
     const X=x-w/2+p*(j+.5)
     add(box,gate&&j===Math.floor(n/2)?entry:tracery,null,X,top-h/2,z,p,h,d,0,0,0,a)
     block(trim,X-p/2,top-h/2,z,.078,h,d+.18,0,0,0,a)
   }
   block(brown,x,.15,z,w+.13,.19,d+.24,0,0,0,a)
   block(trim,x,top-.1,z,w+.11,.17,d+.15,0,0,0,a)
   for(const k of [1,-1]){
     const rise=d*.65,deep=d*.63
     add(roofFace,roof,null,x,top+rise/2,z+k*deep/2,w+.3,Math.hypot(rise,deep),1,k<0?PI:0,-Math.atan2(deep,rise),0,a)
     add(facet,paper,trim,x+k*w/2,top,z,d,rise,1,k*PI/2,0,0,a)
   }
   block(gold,x,top+d*.65,z,w+.34,.056,.06,0,0,0,a)
   if(gate)for(let k of [-1,1])add(box,banner,null,x+k*w*.33,top-.6,z+d/2+.11,.37,1.1,.035,0,0,0,a)
 }
 function castle(){
   ramparts(b,folds,roofFace)
   b.castle(castleWalls)
 }
 function castleWalls(){
   tower(...towers.west)
   tower(...towers.astronomy)
   tower(2-0.01,-4.09,.218,2.47,1.19,6,1.08)
   for(const k of ['westWing','northWing','library','refectory'])hall(...ranges[k])
   hall(-5.84,-2.46,.81,1.27,.54,.71)
   tower(...towers.keep)
   tower(...towers.north)
   tower(...towers.east)
   tower(...towers.raven)
   tower(-9.3,-1.46,.29,2.5,1.39,6,.66)
   tower(-6.1,-2.86,.32,4.31,1.7,8,.62)
   tower(-4.09,-2.74,.26,4.78,1.45,8,.67)
   tower(-2.02,-2.06,.24,2.22,1.45,8,.85)
   for(const [x,z,h,spire] of [[-6.2,-1.81,3.17,1.6],[-3.34,-1.57,3.01,1.25],[-7.8,-2.38,2.67,1.15],[-2.72,-2,2.75,1.4]]){
     tower(x,z,.2,h+.88,spire,6,.63)
   }
   hall(...ranges.vestibule)
   tower(...towers.southwest)
   tower(...towers.southeast)
   // Twin pairs of paper lancets cut through the covered passage.
   const edge=shape('gothic arcade',()=>cut([[-.5,0],[-.37,0],[-.37,.56],[-.29,.69],[0,.87],[.29,.69],[.37,.56],[.37,0],[.5,0],[.5,1],[-.5,1]],.064))
   const arcade=fold(-4.85,.23,.49)
   for(const side of [-1,1]){
     for(const n of [0,1,2]){
       const x=-4.85+side*(.67+n*.47)
       add(edge,paper,'#eacb95',x,.057,.443,.465,1.14,1,0,0,0,arcade)
       block('#ae7b4a',x,1.19,.31,.475,.06,.385,0,0,0,arcade)
       block('#516072',x,1.29,.29,.485,.055,.45,0,.48,0,arcade)
       block('#dfb576',x,.086,.28,.475,.075,.39,0,0,0,arcade)
     }
   }
   for(const side of [-1,1]){
     tower(-4.85+side*1.68,-.76,.208,3.62,.97,6,.55)
     tower(-4.85+side*.83,-.41,.18,3.43,1.1,6,.69)
   }
   gatehouse()
 }
 const hands=[]
 function gatehouse(){
   const x=-4.85,h=fold(x,.26,.31)
   // Separate sheets form the backing, clock gable, archivolts and archivolt caps.
   block('#bd895b',x,1.57,-.29,1.29,3.02,.95,0,0,0,h)
   add(peak,paper,'#70462e',x,1.6,.22,1.52,2.7,1.6,0,0,0,h)
   add(peak,paper,'#fbe2b3',x,1.6,.278,1.4,2.53,1,0,0,0,h)
   add(peak,paper,'#b87947',x,1.66,.32,1.17,2.22,.75,0,0,0,h)
   add(box,entry,null,x,1.035,.277,.97,2.01,.15,0,0,0,h)
   add(disc,rose,null,x,3.11,.358,.46,.46,.88,0,0,0,h)
   for(const k of [-1,1]){
     const X=x+k*.578
     block('#825335',X,1.61,.355,.155,3.18,.135,0,0,0,h)
     block('#ffe7b7',X,1.62,.411,.094,3.19,.094,0,0,0,h)
     for(const y of [.21,1.19,1.84,2.88,3.14])block('#ffe3ad',X,y,.399,.185,.079,.183,0,0,0,h)
     add(facet,roof,null,X,3.16,.405,.214,.63,2.4,0,0,0,h)
     block('#364961',x+k*.398,3.71,-.15,1.49,.11,1.12,0,0,-k*.988,h)
     block('#e7c993',x+k*.39,3.72,.443,1.47,.048,.068,0,0,-k*.988,h)
   }
   add(flag,paper,'#8a2b24',x,4.55,0,.57,.21,.9,0,0,0,h)
   block(gold,x,4.46,0,.03,.68,.03,0,0,0,h)
   const dial=b.ink('dial',()=>({map:texture('dial',384,384,(c)=>{
     c.translate(192,192)
     for(const [r,col] of [[192,'#684029'],[181,'#f8d188'],[170,'#3b2d2b'],[153,'#5c3930'],[111,'#f9de9d'],[106,'#213640'],[78,'#2d5056']]){
       c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=col;c.fill()
     }
     c.textAlign='center';c.fillStyle='#ffe7ac';c.font='bold 32px Georgia'
     for(let i=0;i<60;i++){
       c.fillRect(-2,-169,4,i%5?8:15)
       if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-120)
       c.rotate(PI/30)
     }
   },19)}))
   add(disc,dial,null,x,1.98,.442,1,1,1.95,0,0,0,h)
   for(let i=0;i<2;i++){
     const hand={matrix:h.matrix.clone(),dirty:true,lift:h.lift}
     hands.push({hand,parent:h,x,y:2.48+h.lift})
     block('#fff2b4',x,2.48+(i?.147:.1),.507+i*.021,.042,i?.406:.277,.025,0,0,0,hand)
   }
   block(gold,x,2.48,.554,.081,.081,.03,0,0,PI/4,h)
 }
 let shown=-1
 function clock(hour){
   const minute=Math.floor(hour*60)
   for(const [i,{hand,parent,x,y}] of hands.entries()){
     hand.dirty=parent.dirty||minute!==shown
     if(hand.dirty){
       const a=-2*PI*minute/(i?60:720)
       const rotation=hand.matrix.makeRotationZ(a)
       rotation.setPosition(x-x*Math.cos(a)+y*Math.sin(a),y-x*Math.sin(a)-y*Math.cos(a),0)
       rotation.premultiply(parent.matrix)
     }
   }
   const changed=shown!==minute;shown=minute;return changed
 }
 function hut(){
   tower(4.34,-.22,1.095,1.35,1.52,8,1.31,true,true)
   tower(5.46,-.34,.685,1.14,.96,8,1.31,true,true)
   const h=fold(4.93,-.56,1.31)
   // The hut porch is a folded sheet on two independent struts.
   for(const k of [-1,1]){
     block('#67402d',4.34+k*.362,.61,1.29,.066,1.18,.062,0,0,0,h)
     block('#a0643a',4.34+k*.362,1.03,1.14,.082,.46,.062,0,.64,0,h)
     block('#985c35',4.34+k*.245,1.27,1.13,.66,.06,.6,0,0,-k*.67,h)
     block('#f9cb86',4.34+k*.245,1.29,1.412,.68,.044,.052,0,0,-k*.67,h)
   }
   add(facet,paper,'#7c4525',4.34,1.072,1.37,.91,.398,1,0,0,0,h)
   add(disc,rose,null,4.34,1.107,1.408,.197,.197,.8,0,0,0,h)
   for(const [y,w,H] of [[2.43,.28,1.48],[3.1,.39,.19],[3.26,.33,.15]]){
     block('#a55d40',4.93,y,-.56,w,H,w,0,0,0,h)
   }
   for(let j=0;j<3;j++)block('#c18754',4.34,.085+.055*j,1.26-.14*j,.77,.09,.26,0,0,0,h)
 }
 return {castle,hut,clock}
}
