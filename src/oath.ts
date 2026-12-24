import {ornament} from './frontispiece'
import glyphs from './quill.json'
import {englishLines} from './vow.js'

// Center the single-line oath using the quill script's advance widths and
// reveal each letter stroke-by-stroke through a matching nib mask.
function writeVow(seal:HTMLButtonElement){
 const en=seal.querySelector('svg')!
 const line=englishLines.join(' ')
 const step=(c:string)=>glyphs.advance[c]+(c===' '?26:0)
 const width=[...line].reduce((sum,c)=>sum+step(c),0)
 const span=width+120
 seal.setAttribute('aria-label',line)
 en.setAttribute('viewBox','0 30 '+span+' 305')
 let x=(span-width)/2,time=.16
 const strokes:string[]=[]
 const words=line.split(' ').map(word=>{
   const start=time
   const letters=[...word].map(c=>{
     const at=x,dur=c==='.'?.1:.24
     x+=step(c)
     strokes.push('<path class="nib" pathLength="1" style="--d:'+time.toFixed(3)+'s;--t:'+dur+'s" transform="translate('+at+' 0)" d="'+glyphs[c]+'"/>')
     time+=c==='.'?.08:.068
     return '<path transform="translate('+at+' 0)" d="'+glyphs[c]+'"/>'
   }).join('')
   x+=step(' ')
   time+=.075
   return '<g style="--d:'+start.toFixed(3)+'s" mask="url(#quillMask)">'+letters+'</g>'
 }).join('')
 en.innerHTML='<defs><mask id="quillMask" maskUnits="userSpaceOnUse" x="0" y="30" width="'+span+'" height="305">'+strokes.join('')+'</mask></defs>'+words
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
