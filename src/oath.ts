import {ornament} from './frontispiece'
import glyphs from './brush.json'
import {englishLines} from './vow.js'

// Center both lines using the brush font's advance widths. Word timing
// continues across the line break, even when the map interface is Chinese.
function writeVow(seal:HTMLButtonElement){
 const en=seal.querySelector('svg')!
 const step=(c:string)=>glyphs.advance[c]+(c===' '?30:7)
 const width=(line:string)=>[...line].reduce((sum,c)=>sum+step(c),0)
 const span=Math.max(...englishLines.map(width))+48
 seal.setAttribute('aria-label',englishLines.join(' '))
 en.setAttribute('viewBox','0 0 '+span+' 622')
 let beat=0
 en.innerHTML=englishLines.map((line,row)=>{
   let x=(span-width(line))/2
   return line.split(' ').map(word=>{
     const letters=[...word].map(c=>{
       const at=x
       x+=step(c)
       return '<path transform="translate('+at+' 0)" d="'+glyphs[c]+'"/>'
     }).join('')
     x+=step(' ')
     return '<g style="--n:'+beat+++'" transform="translate(0 '+(15+row*302)+')">'+letters+'</g>'
   }).join('')
 }).join('')
}

const key='atlas.unsealed'
export function needsOath(){
 try{return performance.getEntriesByType('navigation')[0]?.['type']!=='reload'||!sessionStorage.getItem(key)}
 catch{return true}
}
export function cover(enter){
 const paper=document.querySelector<HTMLDialogElement>('#vellum')!
 const seal=document.querySelector<HTMLButtonElement>('#vow')!
 ornament()
 paper.oncancel=e=>e.preventDefault()
 paper.onclick=()=>{
   if(!paper.open)return
   try{sessionStorage.setItem(key,'1')}catch{}
   paper.close()
   enter()
 }
 writeVow(seal)
 return ()=>paper.showModal()
}
