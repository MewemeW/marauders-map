// Flat split soles. The same outline is stamped on terrain and on the reading overlay.
export const solePath='M-3 -2.8 L-3 2.8 Q-9 3.6 -9 0 Q-9 -3.2 -3 -2.8 Z M-1 -2.3 Q1 -4.2 5 -3.5 C10 -3.3 11 2.7 6 3.8 Q3 4.7 1 2.7 L-1 2 Z'
export function ribbon(el){
 el.insertAdjacentHTML('afterbegin',`<svg class="scroll" viewBox="0 0 144 40" preserveAspectRatio="none" aria-hidden="true">
 <g stroke="#542b17" stroke-linejoin="round" stroke-width="1.15">
 <path fill="#d9ad70" d="M28 15Q9 10 1 18L12 24L4 37Q14 32 34 35L110 34Q128 30 141 36L133 24L143 15Q129 9 115 14Z"/>
 <path fill="#754124" d="M21 30L34 35L31 23M123 28L110 34L114 22"/>
 <path fill="var(--paper,#ffebbd)" d="M20 5C48 -2 68 11 99 4Q113 1 124 4Q121 16 123 29C98 25 82 36 55 31Q35 26 21 31Q23 18 20 5Z"/>
 <path fill="none" stroke="currentColor" opacity=".6" stroke-width=".65" d="M25 8C52 3 71 14 99 7Q111 5 119 7M26 27C52 22 62 36 97 27Q110 24 118 26M23 12l7 -1M23 15l5 -1M23 18l6 -1M23 21l4 -1M120 11l-6 1M120 14l-4 1M120 17l-6 1M120 20l-4 1"/>
 </g></svg>`)
}
export function trail(pts,k){
 // A single stop is a landing rather than an invented approach.
 if(pts.length===1){
   const [x,y]=pts[0]
   return 'M'+(x-2.2*k)+' '+(y-1*k)+'q-1 -9 4 0Z M'+(x-2*k)+' '+(y+1*k)+'q2 7 4 0Z'
 }
 let ink='',next=10*k
 for(let i=1;i<pts.length;i++){
   const [u,v]=pts[i-1],dx=pts[i][0]-u,dy=pts[i][1]-v,L=Math.hypot(dx,dy)
   for(;next<L;next+=21*k){
     const at=(a,b)=>[(u+((next+a*k)*dx-b*k*dy)/L).toFixed(1),(v+((next+a*k)*dy+b*k*dx)/L).toFixed(1)].join(' ')
     ink+='M'+at(-1,-2)+'Q'+at(10,-4)+' '+at(5,2)+'L'+at(-1,2)+'ZM'+at(-3,-1.6)+'Q'+at(-9,0)+' '+at(-3,1.6)+'Z'
   }
   next-=L
 }
 return ink
}
