// Sample the route by distance, independently of ankle offsets and print timing.
// A symmetric time kernel rounds turns and stops without adding camera lag.
export function trajectory(nodes,seconds){
 const d=[0]
 for(let i=1;i<nodes.length;i++){
   const [x,z]=nodes[i-1]
   d.push(d[i-1]+Math.hypot(nodes[i][0]-x,nodes[i][1]-z))
 }
 const length=d.at(-1)
 // Precompute a cyclic cubic B-spline. In particular both ends have zero velocity.
 const n=Math.max(4,Math.round(seconds*1.55)),knots=[]
 for(let j=0;j<2*n;j++){
   const s=(n-Math.abs(n-j))*length/n
   let i=1
   while(i<d.length-1&&d[i]<s)i++
   const k=(s-d[i-1])/(d[i]-d[i-1])
   knots.push(nodes[i].map((v,a)=>nodes[i-1][a]*(1-k)+v*k))
 }
 return (t,out={x:0,z:0})=>{
   const phase=((t*n/seconds)%(2*n)+2*n)%(2*n),i=Math.floor(phase),u=phase-i
   const a=knots[(i+2*n-1)%(2*n)],b=knots[i],c=knots[(i+1)%(2*n)],e=knots[(i+2)%(2*n)]
   const wa=(1-u)**3/6,wb=(4-6*u*u+3*u**3)/6,wc=(1+3*u+3*u*u-3*u**3)/6,we=u**3/6
   out.x=wa*a[0]+wb*b[0]+wc*c[0]+we*e[0]
   out.z=wa*a[1]+wb*b[1]+wc*c[1]+we*e[1]
   return out
 }
}
