import {solePath} from './ink'

// Engraved frontispiece. Shared plates for the lancets, roofs and corner roses.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/10})" fill="currentColor" d="M0-12 1-2 7-6 3-1 10 0 2 1 6 6 1 2 0 12-1 2-6 6-2 1-10 0-2-1-6-6-1-2Z"/>`
const block=(x,y,w,h,roof,flag=false)=>{
 const apex=-h-roof,r=w/2
 return `<g transform="translate(${x} ${y})">
 <path fill="#edd29e" d="M${-r} 0v${-h}h${w}V0Z"/>
 <path fill="url(#hatch)" d="M0 0V${-h}H${r}V0Z"/>
 <path fill="url(#slates)" d="M${-r-3} ${-h}L0 ${apex} ${r+3} ${-h}Z"/>
 <path fill="currentColor" d="M2 ${-h}L0 ${apex} ${r+2} ${-h}Z"/>
 <path d="M0 ${apex}v-10M${-r-1} ${-h+3}h${w+2}M${-r} -6h${w}"/>
 ${flag?`<path fill="currentColor" d="M0 ${apex-10}q7 4 17 1l-6 4 6 3Q7 ${apex-3} 0 ${apex-5}Z"/>`:''}
 ${repeat(Math.floor((h-4)/13),i=>repeat(Math.floor(w/7),j=>`<path fill="currentColor" d="M${(j-(Math.floor(w/7)-1)/2)*6-1} ${-h+i*13+13}v-5l1-2 1 2v5Z"/>`))}
 </g>`
}

export function ornament(){
 const plate=document.getElementById('plate')!
 plate.innerHTML=`<svg viewBox="0 0 560 205" stroke="currentColor" fill="none" stroke-linejoin="round">
 <defs>
 <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 4L4 0M3 5L5 3" stroke-width=".8"/></pattern>
 <pattern id="slates" width="4" height="2.6" patternUnits="userSpaceOnUse"><path d="M0 1H4" stroke-width="1.6"/></pattern>
 </defs>
 <g stroke-width=".85" opacity=".84">
 <path d="M152 156a128 128 0 0 1 256 0M159 156a121 121 0 0 1 242 0"/>
 <path stroke-dasharray="1 5" stroke-width="4" d="M145 156a135 135 0 0 1 270 0"/>
 ${repeat(49,i=>`<path transform="rotate(${(i-24)*3.75} 280 156)" d="M280 31v-${i%4?3:10}"/>`)}
 <path fill="url(#hatch)" d="M347 62a16 16 0 1 0 12 24 19 19 0 0 1-12-24Z"/>
 ${[[126,95,7],[184,66,5],[216,78,8],[255,52,3],[311,57,5],[381,120,4],[431,92,9],[449,104,3],[87,114,4],[102,164,6],[467,163,5]].map(p=>star(...p)).join('')}
 <path d="M54 142h120m-91-4h72m245-2h92m-69-4h57M108 119h79m-41-3h54m183-5h67m-8 4h-33"/>
 </g>
 ${block(248,157,34,61,30)}${block(300,157,32,48,29)}
 ${block(277,158,26,80,56,true)}${block(318,158,13,52,31)}
 ${block(212,161,17,44,38,true)}${block(352,159,21,38,36)}
 ${block(235,164,14,48,25)}${block(181,165,15,29,28)}
 ${block(391,164,13,27,35,true)}
 <path fill="#edd29e" d="M122 164v-13h64v-9h67v-7l28-25 30 25v6h68v8h62v15Z"/>
 <path fill="url(#slates)" d="M182 142l14-12h57l-3 12Zm126 0v-16h63l14 16ZM246 138l35-35 36 35h-7l-29-28-28 28Z"/>
 ${repeat(24,i=>`<path fill="url(#hatch)" stroke-width="1.4" d="M${125+i*13} 164v-${i<5||i>19?6:12}q4-10 8 0V164Z"/>`)}
 <path fill="currentColor" d="M271 164v-12q9-19 18 0v12Z"/>
 <circle cx="280" cy="128" r="7"/>${star(280,128,5)}
 ${block(251,165,11,24,21)}${block(310,165,11,24,23)}
 ${repeat(2,i=>`<g transform="${i?'translate(560) scale(-1 1)':''}">
 ${repeat(9,j=>`<path transform="translate(${105+j*9} 166) scale(${.42+Math.sin(j*8)*.16+j*.04})" fill="currentColor" d="M0 0v-37l-6 15 4-1-8 14 5-2-9 11Z"/>`)}
 <path d="M16 169H264M50 173h183M99 177h101M10 169q7-9 14 0-7 9-14 0Zm155 14h58l17-5h14q8 0 8 5t-7 1"/>
 </g>`)}
 <path d="M268 176l12 13 12-13-12-12Z"/>${star(280,176,7)}
 </svg>`
 const corner=`<svg viewBox="0 0 116 116" stroke="currentColor" fill="none">
 <path d="M0 0h116M0 0v116M7 93V7h86M13 85a72 72 0 0 0 72-72 M13 78a65 65 0 0 0 65-65M8 55Q64 64 55 8"/>
 <circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="15" stroke-dasharray="1 3"/>
 ${star(32,32,11)}${star(11,11,4)}${star(68,13,4)}${star(13,68,4)}
 </svg>`
 document.getElementById('rule')!.innerHTML=corner.repeat(4)
 document.getElementById('imprints')!.innerHTML=`<svg viewBox="0 0 620 100" fill="currentColor">
 ${[[18,80,-12],[43,60,-21],[81,62,-6],[116,47,0],[152,60,10],[189,51,5],[228,72,4],[266,63,-5],[307,75,-10],[344,53,-15],[379,58,-12],[408,37,-8],[442,54,2],[468,39,-2],[504,49,-14],[544,45,-26],[567,17,-35],[603,10,-41]].map(([x,y,a],i)=>`<path style="--n:${i}" transform="translate(${x} ${y}) rotate(${a}) scale(.84 ${i%2?.84:-.84})" d="${solePath}"/>`).join('')}
 </svg>`
}
