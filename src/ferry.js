// Lake traffic is in paper coordinates, with +X towards the bow. The hull,
// railings, lamps and seated passengers all inherit this rigid transform.
export const deck=.215
// The deck must sit above the hull, with the bottom of the planks
// slightly embedded so their side faces meet the hull without gaps.
export const hullDepth=.105, plankDepth=.016, deckRise=.014
export const hullToDeck=hullDepth/2+deckRise
export const crossings=[
 [-12.8,6.42,-9.29,6.67],
 [-12.3,8.9,-9.29,8.03],
 [-15.1,6.31,-11.61,6.67],
 [-14.7,8.62,-11.61,8.03]
]
export function boat(index,phase){
 const [x,z,u,v]=crossings[index]
 const p=Math.max(0,Math.min(1,phase)),t=p*p*(3-2*p)
 const a=.18*(1-t),c=Math.cos(a),s=Math.sin(a)
 return {x:x+(u-x)*t,z:z+(v-z)*t,a,c,s}
}
export function seat(i,phase){
 const index=i<4?0:i===4?1:i<9?2:3
 const {x,z,c,s}=boat(index,phase)
 const n=i>4?i-5:i
 const u=i===4?0:n%2?.30:-.30,v=i===4?0:n%4<2?-.164:.164
 return {index,x:x+c*u+s*v,z:z-s*u+c*v,y:deck,dx:c,dz:-s}
}
export const lakeEdge=[[-10,1],[-9,2.7],[-6,3.42],[-4,3.54],[-3,3.24],[-1,2.6],[1,3.16],[2.3,2.87],[3.5,2.65],[4.8,2.08],[6,1.52],[6.58,.94],[6.5,-.06],[7,-1.32],[5.4,-1.67],[4.54,-2.66],[3,-3.71],[.11,-3.3],[-1.5,-4],[-3,-4.1],[-6,-3.8],[-9,-2.35]]
