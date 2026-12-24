import {crossings,deck,hullDepth,plankDepth,hullToDeck} from './ferry.js'
import {cut,PI} from './bank'

// Low, open clinker hulls. Leave the footwells clear on either side of
// the thwart so that the floor and all four seat positions are visible.
export function fleet(b,folds){
 const hull=b.shape('lake punt',()=>cut([[-.96,0],[-.63,-.47],[.61,-.47],[.96,0],[.61,.47],[-.63,.47]],hullDepth))
 const colours=['#99432b','#356675','#52664e','#9d6033']
 crossings.forEach((_,i)=>{
   const h=folds.create(0,.11,0,1.4+i*.055)
   h.boat=i
   const plank=(color,x,y,z,w,height,d,a=0)=>b.block(color,x,y,z,w,height,d,a,0,0,h)
   b.add(hull,b.paper,'#ab693d',0,deck-hullToDeck,0,1,1,1,0,-PI/2,0,h)
   for(let j=-4;j<=4;j++)plank(j%2?'#ffe4ac':'#edbc7f',0,deck-plankDepth/2,j*.092,1.74-Math.abs(j)*.122,plankDepth,.087)
   for(const k of [-1,1]){
     const edge=(x,z,len,a)=>{
       plank(colours[i],x,.226,z,len,.174,.057,a)
       plank('#ffe4ab',x,.321,z,len+.014,.03,.071,a)
     }
     const exit=k===(i%2?-1:1)
     if(exit)for(const end of [-1,1])edge(end*.55,k*.45,.155,0)
     else edge(0,k*.45,1.255,0)
     for(const end of [-1,1])edge(end*.779,k*.225,.57,k*end*.93)
     // Brass pins in each gunwale and a dark inner stringer.
     if(!exit)plank('#71412d',0,.251,k*.406,1.23,.054,.036)
     for(const j of (exit?[-1,1]:[-1,0,1]))plank('#dda052',j*.54,.344,k*.45,.048,.024,.065)
     plank('#743b21',k*.535,.28,0,.104,.123,.858)
     plank('#f5c481',k*.535,.349,0,.128,.033,.887)
   }
   plank('#693321',.771,.344,0,.043,.34,.047)
   plank('#523127',.77,.553,0,.156,.04,.148)
   b.add(b.box,b.ink('lantern'),null,.77,.472,0,.104,.125,.103,0,0,0,h)
   plank('#f8d683',.77,.608,0,.055,.074,.053)
 })
}
