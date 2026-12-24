import {PI,cut} from './bank'
import {drums,lift,metres} from './keep.js'
import {brass,edge,shade,slate,stone,timber,dark,red} from './joinery'

// Keep the roof lines continuous across the cut. All measurements here are metres.
export function shell(t,b){
 const {part,box,drum,arch,panel,window,join}=t
 const roof=b.ink('shingles'),wall=b.ink('tracery')
 const facet=b.shape('roof fold',()=>cut([[-.5,0],[.5,0],[0,1]],.025))
 const pennant=b.shape('castle silk',()=>cut([[0,0],[1,.13],[.74,.52],[1,1],[0,1]],.05))
 const peak=b.shape('hood',()=>cut([[-.5,0],[.5,0],[.5,.6],[0,1],[-.5,.6]],.06))
 const stoneDrum=(n,x,y,z,r,h,c)=>part(n===12?t.dodec:t.round,t.paper,c,x,y,z,2*r/Math.cos(PI/n),h,2*r/Math.cos(PI/n))
 function dormer(x,y,z,w,a){
   part(peak,b.ink('dormer'),'#fff0bb',x,y,z,w,w*1.55,7,a)
   for(const k of [-1,1])box(slate,x+k*w*.26*Math.cos(a),y+w*1.25,z-k*w*.26*Math.sin(a),w*.95,.36,1.94,a,0,-k*.88)
 }
 function hat(x,z,r,y,h,n,flag=false){
   const alpha=PI/n,R=r*1.16,d=R/Math.cos(alpha)
   for(let i=0;i<n;i++){
     const a=i*2*alpha,s=Math.sin(a),c=Math.cos(a)
     part(facet,roof,'#ffffff',x+s*R,y,z+c*R,2*R*Math.tan(alpha)+.09,Math.hypot(h,R),3,a,-Math.atan2(R,h))
     box('#bea776',x+.5*d*Math.sin(a+alpha),y+h/2,z+.5*d*Math.cos(a+alpha),.145,Math.hypot(h,d),.145,a+alpha,-Math.atan2(d,h))
     box(edge,x+R*s,y,z+R*c,2*R*Math.tan(alpha)+.21,.39,.54,a)
     if(r>8&&i%2===0)dormer(x+s*R*.945,y+.13,z+c*R*.945,r*.29,a)
   }
   drum(brass,x,y+h+.65,z,.223,2.4)
   drum(brass,x,y+h+1.83,z,.597,.77)
   if(flag){
     drum(timber,x,y+h+3.52,z,.16,4.73)
     part(pennant,t.paper,red,x,y+h+2.4,z,6,3.4,1,-.21)
   }
 }
 function shaft(x,z,r,base,top,n,open,peakH,levels=[]){
   const span=2*r*Math.tan(PI/n)
   for(let j=0;j<n;j++){
     const a=j*2*PI/n,s=Math.sin(a),c=Math.cos(a)
     const place=(m,tint,y,w,h,d,delta=0,u=0)=>panel(m,tint,x+(r+delta)*s+c*u,y,z+(r+delta)*c-s*u,w,h,d,a)
     const band=(tint,y,w,h,d,delta=0,u=0)=>place(t.paper,tint,y,w,h,d,delta,u)
     const first=c>.28&&open?open:base,H=top-first
     if(H>.5){
       const rows=Math.max(1,Math.round(H/12))
       for(let l=0;l<rows;l++)place(wall,'#fff5da',first+(l+.5)*H/rows,span+.06,H/rows,.58)
       band(edge,(first+top)*.5,.59,H,1.02,.16,span*.472)
       for(let l=0;l<rows;l++)band(shade,first+l*H/rows,span+.32,.37,.93)
     }
     for(const [v,col] of [[-1.8,shade],[-1.23,edge],[-.57,timber],[0,edge]] as const)band(col,top+v,span+.84,.57,1.81)
     if(r>5)for(let k=-1;k<2;k++)band(stone,top-2.66,.49,1.35,1.18,.18,span*.282*k)
     if(open&&c<.28)for(const k of levels)band(k===0?shade:edge,lift(k)-.22,span+.04,.37,.66,-r*.065)
   }
   if(open)for(const i of levels){
     const half=b.shape('open tower '+n,()=>cut(Array.from({length:n/2+2},(_,j)=>{
       const a=(j-.5)*PI*2/n
       return [Math.cos(a)/Math.cos(PI/n),Math.sin(a)/Math.cos(PI/n)]
     }),1))
     part(half,t.paper,stone,x,lift(i)-.23,z,r,r,.44,0,-PI/2)
   }
   hat(x,z,r,top,peakH,n,r>11)
 }
 function spire(x,z,r,start,y,h){shaft(x,z,r,start,y,8,0,h)}
 function crags(x,z,r,floor){
   for(let i=0;i<7;i++){
     const a=i*PI*2/7
     const X=x+Math.sin(a)*r*.62,Z=z+Math.cos(a)*r*.62
     const h=floor+18.7+Math.sin(i*3.7)*.69
     stoneDrum(8,X,h/2-19,Z,r*.61,h,['#7c6a5c','#9b8670','#8f806b'][i%3])
     stoneDrum(8,X,h-19,Z,r*.62,.69,'#a59e71')
     for(let k=1;k<4;k++)stoneDrum(8,X,h-19-k*2.64,Z,r*(.609+k*.012),.29,'#b9a087')
   }
 }
 function bridge(deck,alt,drop=0){
   const [X1,Z1]=metres(deck),[X2,Z2]=metres(deck.slice(2))
   const step=11.8/Math.hypot(X2-X1,Z2-Z1)
   const x=X1+step*(X2-X1),z=Z1+step*(Z2-Z1),u=X2-step*(X2-X1),v=Z2-step*(Z2-Z1)
   const n=deck[4],w=Math.hypot(u-x,v-z)/n,a=Math.atan2(z-v,u-x)
   join(x,z,u,v,alt-1.42,2.8,6.6,shade)
   join(x,z,u,v,alt-.17,.44,7.4,edge)
   join(x,z,u,v,alt+5.51,.55,7.3,slate)
   for(let i=0;i<n;i++)for(const k of [-1,1]){
     const X=x+(u-x)*(i+.5)/n+k*3.13*Math.sin(a),Z=z+(v-z)*(i+.5)/n+k*3.13*Math.cos(a)
     const h=w*.62
     arch(X,alt-h-2,Z,w,h,a)
     for(let j=0;j<3;j++){
       const dx=(j-1)*w/3
       arch(X+dx*Math.cos(a),alt+2.73,Z-dx*Math.sin(a),w/3,2.67,a)
       box(stone,X+(dx-w/6)*Math.cos(a),alt+2.72,Z-(dx-w/6)*Math.sin(a),.61,5.46,.65,a)
     }
     if(i!==0){
       const X0=X-w/2*Math.cos(a),Z0=Z+w/2*Math.sin(a)
       box(stone,X0,(alt-19-drop)/2,Z0,3.52,alt+19+drop,1.86,a)
       box(edge,X0,alt-h-2,Z0,4.23,1.11,2.33,a)
     }
   }
 }
 function turret(id,opening=0,levels=[]){
   const {at:[x,z],r,sides,top,spire:h}=drums[id]
   shaft(x,z,r,-6,top,sides,opening,h,levels)
   crags(x,z,r+1,-6.2)
 }
 return {turret,bridge,spire,crags,dormer,hat}
}
