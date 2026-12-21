import {PI,cut} from './bank'
export function architecture(b,prints,folds){
 const {shape,add,box,block,paper}=b
 const {wall,entry,roof,banner}=prints
 const gold='#e2aa57',trim='#ffedc2',brown='#925737'
 const roofFace=shape('slate face',()=>cut([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],.045))
 const facet=shape('roof fold',()=>cut([[-.5,0],[.5,0],[0,1]],.025))
 const flag=shape('swallowtail',()=>cut([[0,0],[1,.1],[.7,.53],[1,1],[0,1]]))
 const fold=(x,z,t)=>folds.create(x,.04,z,t)
 function tower(x,z,r,h,spire,n=8,t=.65,door=false,maroon=false){
   const a=PI/n, side=2*r*Math.tan(a), slope=r*1.21
   const top=.055+h
   const base=fold(x,z,t);base.radius=r; base.kind='tower'
   const panelTint=maroon?'#cb986f':'#fff8e7'
   for(let i=0;i<n;i++){
     const ang=2*i*a,s=Math.sin(ang),c=Math.cos(ang)
     const px=x+r*s,pz=z+r*c
     add(box,door&&i===0?entry:wall,panelTint,px,h*.5+.055,pz,side+.008,h,.045,ang,0,0,base)
     const rib=side*.066
     block(trim,px+.48*c*side,top-h/2,pz-.48*s*side,rib,h,.086,ang,0,0,base)
     for(const [y,d,clr] of [[.115,.135,brown],[.19,.07,trim],[top-.09,.14,brown],[top-.023,.065,trim]] as const){
       block(clr,px,y,pz,side+.054,d,.105,ang,0,0,base)
     }
     add(facet,maroon?b.ink('copper',()=>({map:roof.map,color:0xff9054})):roof,null,x+slope*s,top,z+slope*c,side*1.22,Math.hypot(spire,slope),1,ang,-Math.atan2(slope,spire),0,base)
   }
   block(gold,x,top+spire+.06,z,.039,.32,.039,0,0,0,base)
   block(gold,x,top+spire+.22,z,.09,.09,.09,0,0,PI/4,base)
   if(spire>1.65){
     block(brown,x,top+spire+.24,z,.026,.58,.026,0,0,0,base)
     add(flag,paper,'#a53424',x,top+spire+.24,z,.6,.25,.7,-.1,0,0,base)
   }
 }
 function hall(x,z,w,h,d,t,gate=false){
   const top=h+.05,a=fold(x,z,t),n=Math.ceil(w/.77),p=w/n
   for(let j=0;j<n;j++){
     const X=x-w/2+p*(j+.5)
     add(box,gate&&j===Math.floor(n/2)?entry:wall,null,X,top-h/2,z,p,h,d,0,0,0,a)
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
   hall(-4.5,-2.1,5.4,2.3,1.38,.54)
   tower(-5.7,-2.7,1.07,4.25,2.53,10,.26)
   tower(-3.54,-3.28,.69,3.65,2.17,8,.6)
   tower(-2.13,-2.85,.47,2.51,1.63,8,.89)
   tower(-7.08,-1.61,.59,2.67,1.72,8,.77)
   hall(-4.85,-.64,3.53,1.69,1.35,.24,true)
   tower(-6.61,-.06,.54,2.22,1.36,8,.44)
   tower(-3.1,-.1,.46,2.02,1.45,8,.55)
   // Twin pairs of paper lancets cut through the covered passage.
   const edge=shape('gothic arcade',()=>cut([[-.5,0],[-.37,0],[-.37,.56],[-.29,.69],[0,.87],[.29,.69],[.37,.56],[.37,0],[.5,0],[.5,1],[-.5,1]],.064))
   const arcade=fold(-4.85,.23,.49)
   for(const side of [-1,1]){
     for(const n of [0,1]){
       const x=-4.85+side*(.67+n*.47)
       add(edge,paper,'#eacb95',x,.057,.443,.465,1.14,1,0,0,0,arcade)
       block('#ae7b4a',x,1.19,.31,.475,.06,.385,0,0,0,arcade)
       block('#516072',x,1.29,.29,.485,.055,.45,0,.48,0,arcade)
       block('#dfb576',x,.086,.28,.475,.075,.39,0,0,0,arcade)
     }
   }
   for(let i=0;i<4;i++)tower(-5.98+i*.74,-.85,.171,2.39,.63,6,.48+i*.095)
 }
 function hut(){
   tower(4.34,-.22,1.095,1.35,1.52,8,1.31,true,true)
   tower(5.46,-.34,.685,1.14,.96,8,1.31,true,true)
   const h=fold(4.93,-.56,1.31)
   for(const [y,w,H] of [[2.43,.28,1.48],[3.1,.39,.19],[3.26,.33,.15]]){
     block('#a55d40',4.93,y,-.56,w,H,w,0,0,0,h)
   }
   for(let j=0;j<3;j++)block('#c18754',4.34,.085+.055*j,1.26-.14*j,.77,.09,.26,0,0,0,h)
 }
 return {castle,hut}
}
