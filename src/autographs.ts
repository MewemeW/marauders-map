// Fit small signatures around the actual contact points. Never mutate the
// actor position for layout. Reuse the last successful offset where possible.
export function arrange(rows,points,top,bottom){
 const used=[]
 const margin=12
 for(const row of rows){
   const {a,u,v}=row,w=a.width/2,h=a.height/2
   const left=margin+w,right=innerWidth-margin-w
   let best=null,cost=Infinity
   function tryAt(x,y){
     x=Math.max(left,Math.min(right,x))
     if(y<top+h||y>bottom-h)return
     if(used.some(r=>Math.abs(x-r.x)<w+r.w+7&&Math.abs(y-r.y)<h+r.h+5))return
     if(points.some(p=>Math.abs(x-p.u)<w+6&&Math.abs(y-p.v)<h+5))return
     const delta=a.offset?Math.hypot(x-u-a.offset.x,y-v-a.offset.y):0
     const d=Math.hypot((x-u)*.81,y-v)+(y>v?3:0)+Math.min(21,delta*.43)
     if(d<cost){best={x,y,w,h};cost=d}
   }
   if(a.offset)tryAt(u+a.offset.x,v+a.offset.y)
   for(let ring=0;ring<32;ring++){
     const dy=h+10+ring*(2*h+6)
     if(dy>cost+24)break
     for(const side of [-1,1]){
       for(const dx of [0,-w*.64,w*.64,-w-9,w+9,-2*w-14,2*w+14])tryAt(u+dx,v+side*dy)
       if(!ring)tryAt(u+side*(w+13),v)
     }
   }
   if(!best){
     for(let y=top+h;y<=bottom-h;y+=2*h+5)
       for(let x=left;x<=right;x+=6)tryAt(x,y)
   }
   a.tag.hidden=!best
   if(!best)continue
   used.push(best)
   a.offset={x:best.x-u,y:best.y-v}
   a.tag.style.left=best.x+'px';a.tag.style.top=best.y+'px'
 }
}
