import {random} from './bank'
// One tile of pressed fibres for the frame, the clock and the folded control strip.
export function stationery(){
 const tile=document.createElement('canvas'),seed=random(730)
 tile.width=384;tile.height=256
 const c=tile.getContext('2d')!
 c.fillStyle='#e6bc7b';c.fillRect(0,0,384,256)
 for(let i=0;i<380;i++){
   const x=384*seed(),y=256*seed(),r=2+seed()*43
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,i%2?'#7c3a0a1a':'#fff1b92e');g.addColorStop(1,'#fff0')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const img=c.getImageData(0,0,384,256),data=img.data
 for(let i=0;i<data.length;i+=4){
   const n=44*(seed()+seed()-1)
   for(let k=0;k<3;k++)data[i+k]+=n
 }
 c.putImageData(img,0,0)
 for(let i=0;i<3400;i++){
   const x=384*seed(),y=256*seed()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+10*seed()-5,y+6*seed()-3)
   c.lineWidth=.3+seed()*.64;c.strokeStyle=i%3?'#66361e3b':'#fff7d870';c.stroke()
 }
 document.documentElement.style.setProperty('--kraft','url('+tile.toDataURL()+')')
 const frame=document.getElementById('frame')!
 const corner=`<svg viewBox="0 0 112 112" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-width="1.25">
 <path d="M3 108V3H108M9 98V42Q42 42 42 9H98M13 95V49Q49 49 49 13H95"/>
 <path d="M13 70Q22 22 70 13M22 45C41 50 33 18 44 22S32 34 34 25M45 22C50 41 18 33 22 44S34 32 25 34"/>
 <path d="M13 76Q28 49 20 52T19 61M76 13Q49 28 52 20T61 19"/>
 <circle cx="15" cy="15" r="10"/><circle cx="15" cy="15" r="6"/>
 </g><g fill="currentColor"><path d="M15 4L17 13L26 15L17 17L15 26L13 17L4 15L13 13Z M85 9L94 6L103 9L94 12Z M9 85L12 94L9 103L6 94Z"/>
 <circle cx="30" cy="30" r="2.8"/><circle cx="74" cy="9" r="2"/><circle cx="9" cy="74" r="2"/></g></svg>`
 frame.innerHTML=corner.repeat(4)
 const icons={
   home:'M2 18V9L8 12L12 10L16 12L22 9V18L16 21L12 19L8 21ZM8 12V21M16 12V21M9 6L12 2L15 6L12 10Z',
   follow:'M7 12C3 12 2 4 5 3S10 5 9 11ZM5 15L9 14L10 17Q6 20 5 15ZM16 16C13 12 17 5 20 8S20 17 16 16ZM15 18L19 19L18 22L14 21Z',
   secret:'M3 21V11Q4 4 12 2Q20 4 21 11V21ZM7 21V12Q7 8 12 6Q17 8 17 12V21M7 18H12V15H17',
   pause:'M5 4H9V20H5ZM15 4H19V20H15Z',
   replay:'M4 11A8 8 0 1 1 6 18M4 4V11H11M12 8V13L15 15',
   sound:'M2 9H6L12 4V20L6 15H2ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
   day:'M8 12A4 4 0 1 1 16 12A4 4 0 1 1 8 12M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M19 5L17 7M7 17L5 19',
   dusk:'M2 16H22M5 20H19M6 16A6 6 0 0 1 18 16M12 3V7M4 7L6 9M18 9L20 7',
   moon:'M19 16Q7 18 10 3A9 9 0 1 0 19 16ZM17 3V9M14 6H20'
 }
 for(const el of document.querySelectorAll<HTMLButtonElement>('nav button')){
   const d=icons[el.id||el.dataset.m]
   if(d)el.style.setProperty('--icon','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="black" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" d="'+d+'"/></svg>')+'")')
 }
}
