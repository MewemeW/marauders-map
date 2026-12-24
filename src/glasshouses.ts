import {PI,cut,random} from './bank'
import {ivory,wood,honey,spruce,join,pattern,signs,line,rosette} from './district'

// Printed vellum has a dark layer of climbing leaves, pale reflected strips,
// then narrow metal glazing bars. Raised roof vents expose the planting below.
export function glasshouses(b,folds){
 const pane=pattern(b,'fern glass',256,384,(g,w,h)=>{
   const r=random(341)
   const wash=g.createLinearGradient(0,0,0,h)
   wash.addColorStop(0,'#d2efe2');wash.addColorStop(.53,'#75b8ac');wash.addColorStop(1,'#275f59')
   g.fillStyle=wash;g.fillRect(0,0,w,h)
   for(let i=0;i<13;i++){
     g.save();g.translate(r()*w,h+6);g.rotate(r()-.5)
     const height=76+r()*264
     line(g,'#29624c',3,0,0,0,-height)
     for(let j=0;j<9;j++)for(let s of signs){
       const v=j/9
       g.fillStyle=['#357557aa','#1b5e5088','#b7d36b99','#448968bb'][i%4]
       g.beginPath();g.ellipse(s*(14-8*v),-v*height-10,6,23-11*v,.96*s,0,2*PI);g.fill()
     }
     g.restore()
   }
   for(const x of [18,42,185])line(g,'#ffffed52',x===42?29:7,x+89,0,x-51,h)
   for(const y of [124,253])line(g,'#306d5a',6,0,y,w,y)
   line(g,'#385e49',6,128,0,128,h)
   line(g,ivory,2,131,0,131,h)
 })
 const leaf=b.shape('cork leaf',()=>cut([[0,0],[-.35,.22],[-.44,.61],[-.19,.85],[0,1],[.42,.57],[.29,.18]],.012))
 const urn=b.shape('flowerpot',()=>cut([[-.34,0],[.34,0],[.47,.8],[.5,.8],[.5,1],[-.5,1],[-.5,.8],[-.47,.8]],.16))
 const jewel=rosette(b)
 const colour=['#c74536','#f9b335','#886091']
 for(let j=0;j<3;j++){
   const X=-10.11+1.95*j,Z=-9.94,base=folds.create(X,0,Z,.69+j*.18)
   const {box,piece,print,face,lamp}=join(b,base,X,Z)
   const eave=j===1?1.04:.84,rise=j===1?.68:.54,top=eave+rise
   const span=.81,angle=Math.atan2(rise,span),len=Math.hypot(rise,span)
   function pot(x,y,z,size,i){
     piece(urn,b.paper,'#b4522d',x,y,z,size,size*.8,size*4)
     box('#ef995a',x,y+size*.73,z,size*1.06,size*.18,size*.77)
     for(let k=-1;k<=1;k++){
       piece(leaf,b.paper,['#639f4a','#23745e','#9cab39'][k+1],x,y+size*.78,z,size*.7,size*(k?1.25:1.86),.7,k*.42,.23*k,k*.82)
     }
     piece(jewel,b.paper,colour[i%3],x,y+size*2.3,z+.03,size*.88,size*.87,.75)
   }
   box('#8b4d35',0,.115,0,1.64,.23,2.66)
   box('#e5b780',0,.237,0,1.68,.058,2.68)
   box(spruce,0,.27,0,1.6,.043,2.64)
   for(const s of signs){
     for(let k=0;k<6;k++){
       const z=(k-2.5)*.43
       piece(b.box,pane,null,s*.78,(eave+.26)/2,z,.425,eave-.26,.035,s*PI/2)
       // Lift alternate hatches on the west pitch.
       const open=s<0&&k===1+j
       const a=open?angle-.52:angle
       if(open){
         box(spruce,s*.394,top-rise*.5-.084,z,len,.03,.43,0,0,-s*angle)
         face('folded ferns','#83a343',s*.64,eave+.05,z,.25,.24,PI/2)
         box(wood,s*.93,eave+.23,z,.023,.46,.025,0,0,.42)
       }
       piece(b.box,pane,k%2?'#d1f9ff':null,s*len*Math.cos(a)*.5,top-len*Math.sin(a)*.5,z,.428,len,.025,s*PI/2,a-PI/2)
       if(open)box(ivory,s*len*Math.cos(a),top-len*Math.sin(a),z,.035,.04,.45)
     }
     for(let k=-3;k<=3;k++){
       box(ivory,s*.8,(eave+.24)/2,k*.43,.05,eave-.23,.041)
       box(ivory,s*.406,eave+rise*.5+.023,k*.43,len+.05,.048,.043,0,0,-s*angle)
     }
     for(const [x,y,w] of [[.81,eave,.082],[.405,eave+rise*.5+.02,.024]]){
       box(spruce,x*s,y,0,w,w,2.71)
     }
     for(const k of signs){
       piece(b.box,pane,null,k*.51,(eave+.26)/2,s*1.29,.53,eave-.26,.037)
       box(ivory,k*.275,eave*.5,s*1.32,.047,eave,.06)
       box(honey,k*.4,top-rise*.5,s*1.332,len,.039,.05,0,0,-k*angle)
       pot(k*.55,.04,s*1.51,.205,j)
     }
     face('roof fold',spruce,0,eave,1.3*s,1.59,rise)
     box(ivory,0,eave,s*1.32,1.66,.056,.062)
     for(let k=-2;k<=2;k++){
       const a=k*.5
       box(ivory,.24*Math.sin(a),eave+.25*Math.cos(a),1.327*s,.023,.48,.028,0,0,-a)
     }
     piece(b.shape('roundel'),b.ink('rose'),null,0,eave-.012,1.36*s,.338,.338,.8)
     print('portal',0,eave*.48,1.32*s,.49,eave*.95,.055)
     box(wood,0,.066,1.45*s,.62,.12,.29)
     box('#d8b382',0,.031,1.62*s,.72,.058,.134)
     box(honey,0,top+.075,1.3*s,.044,.24,.044)
     piece(jewel,b.paper,honey,0,top+.23,1.3*s,.19,.246)
   }
   box(spruce,0,top+.035,0,.114,.1,2.72)
   box(honey,0,top+.103,0,.035,.044,2.76)
   for(let i=-5;i<=5;i++)if(j!==1||Math.abs(i)>1)box(honey,0,top+.12,i*.212,.025,.109,.108,0,PI/4)
   for(const s of signs)lamp(s*.29,eave*.76,1.412,.069)
   // A vented lantern crowns the propagation house.
   if(j===1){
     for(let k=0;k<8;k++){
       const a=k*PI/4
       const p=join(b,base,X,Z,a)
       p.piece(b.box,pane,null,0,top+.075,.248,.206,.379,.026)
       p.box(ivory,.1,top+.066,.252,.033,.41,.029)
       p.box(honey,0,top+.25,.252,.232,.038,.063)
       p.face('roof fold',k%2?spruce:'#34807e',0,top+.27,.327,.272,.474,0,-.761)
     }
     box(honey,0,top+.69,0,.035,.226,.035)
     piece(jewel,b.paper,honey,0,top+.844,0,.238,.29,1,-.37)
   }
   for(const s of signs){
     piece(b.shape('flowering hedge'),b.ink('floral block'),s<0?'#ffcd87':null,.886,.032,s*.69,1.19,.29,1,PI/2)
   }
   // Numbered enamel medallions over the three entrances.
   const badge=pattern(b,'hothouse '+j,128,128,g=>{
     g.fillStyle=spruce;g.fillRect(0,0,128,128)
     g.strokeStyle=honey;g.lineWidth=6;g.beginPath();g.arc(64,64,56,0,PI*2);g.stroke()
     g.font='bold 69px Georgia';g.fillStyle=ivory;g.textAlign='center';g.fillText('I'.repeat(j+1),64,88,92)
   })
   piece(b.shape('roundel'),badge,null,0,eave+.006,1.394,.296,.296,.52)
   if(j===0){
     for(let i=-1;i<=1;i++){
       box(wood,-1.28,.09,i*.91,.64,.166,.85)
       box('#593124',-1.28,.18,i*.91,.57,.04,.76)
       for(const s of signs)box('#d99460',-1.28+s*.301,.184,i*.91,.048,.062,.85)
       for(let k=-1;k<=1;k++)for(const s of signs){
         face('folded ferns',['#508443','#9ca83e','#3d7461'][i+1],-1.28+s*.143,.20,i*.91+.236*k,.205,.31+.068*Math.sin(i+k),k*.84+s*.76)
       }
       pot(-1.28,.2,i*.91,.18,i+1)
     }
   }
 }
}
