import {ornament} from '../src/frontispiece'
import glyphs from '../src/quill.json'
import extra from './greeting.json'
import {englishLines} from '../src/vow.js'
import {solePath} from '../src/ink'
import {ease,dialogue} from './edit.js'

export async function cards(c){
 ornament()
 const paper=new Image(),plate=new Image(),corner=new Image()
 paper.src='../src/vellum.jpg'
 for(const [image,id,w,h] of [[plate,'plate',1440,527],[corner,'rule',260,260]] as const){
   const svg=document.querySelector('#'+id+' svg')!
   svg.setAttribute('width',String(w));svg.setAttribute('height',String(h));svg.setAttribute('color','#562411')
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 }
 await Promise.all([paper.decode(),plate.decode(),corner.decode(),document.fonts.ready])
 const letters=[...englishLines[0]],advance=ch=>glyphs.advance[ch]+(ch===' '?26:0)
 const paths=letters.map(ch=>new Path2D(glyphs[ch])),width=letters.reduce((a,ch)=>a+advance(ch),0)
 const soles=[...document.querySelectorAll('#imprints path')].map(p=>p.transform.baseVal.consolidate().matrix)
 const foot=new Path2D(solePath)
 function oath(t){
   c.save()
   c.drawImage(paper,0,0,1920,1080)
   c.strokeStyle='#733c1c';c.lineWidth=2;c.strokeRect(44,44,1832,992)
   for(const a of [-1,1])for(const b of [-1,1]){
     c.save();c.translate(a>0?44:1876,b>0?44:1036);c.scale(a,b);c.drawImage(corner,0,0,146,146);c.restore()
   }
   c.translate(960,540)
   const push=1+.021*ease(t/3)
   c.scale(push,push);c.drawImage(plate,-371,-316,742,272)
   c.save();c.fillStyle='#35190d';c.translate(-602,-52);c.rotate(-.018);c.scale(1204/width,1204/width)
   for(const [i,ch] of letters.entries()){
     const p=ease(t*(letters.length+4)-i)
     c.save()
     if(p<1){c.beginPath();c.rect(-65,0,p*(advance(ch)+139),400);c.clip()}
     c.fill(paths[i]);c.restore();c.translate(advance(ch),0)
   }
   c.restore()
   c.save();c.translate(-339,188);c.scale(1.1,1.1);c.fillStyle='#4b2315'
   for(const [i,m] of soles.entries()){
     c.save();c.globalAlpha=.84*ease((t-.36-i*.101)*9);c.transform(m.a,m.b,m.c,m.d,m.e,m.f);c.fill(foot);c.restore()
   }
   c.restore()
   if(t>1.49){
     const u=ease((t-1.49)/1.14)
     c.translate(785-682*u,560-511*u)
     const click=1-.19*Math.sin(Math.PI*ease((t-2.75)/.21))
     c.scale(click,click);c.lineWidth=2.4;c.lineJoin='round';c.strokeStyle='white';c.fillStyle='#0f0a09'
     const pointer=new Path2D('M0 0L2 35L10 27L17 41L23 38L16 24L28 24Z')
     c.stroke(pointer);c.fill(pointer)
   }
   c.restore()
 }
 // Same Italianno outlines and scale as the oath, including the slight slope.
 const welcome=[...'Welcome back, Mr Potter.']
 const script={...glyphs,...extra},metrics={...glyphs.advance,...extra.advance}
 const lettersOut=welcome.map(ch=>{
   if(!Number.isFinite(metrics[ch])||(!script[ch]&&ch!==' '))throw Error('Missing greeting glyph '+ch)
   return {path:new Path2D(script[ch]||''),step:metrics[ch]+(ch===' '?26:0)}
 })
 const lineWidth=lettersOut.reduce((sum,item)=>sum+item.step,0)
 function title(t,cover=false){
   c.save()
   if(!cover){
     c.fillStyle='#000';c.fillRect(0,0,1920,1080)
     c.globalAlpha=ease((t-55)/.16)*(1-ease((t-59.03)/.9))
     c.translate(960,540);c.rotate(-.018);c.scale(1204/width,1204/width)
     c.translate(-lineWidth/2,-157)
     c.fillStyle='#f4dfb8'
     for(const [i,{path,step}] of lettersOut.entries()){
       const p=ease((t-55.04)*(lettersOut.length+3)-i)
       if(p<=0)break
       c.save()
       if(p<1){c.beginPath();c.rect(-65,0,p*(step+139),400);c.clip()}
       c.fill(path);c.restore();c.translate(step,0)
     }
     c.restore()
     return
   }
   c.textAlign='center'
   const g=c.createLinearGradient(0,600,0,1080)
   g.addColorStop(0,'#150b0900');g.addColorStop(1,'#100706e6')
   c.fillStyle=g;c.fillRect(0,0,1920,1080)
   c.translate(960,942)
   c.font='bold 132px "Snell Roundhand","Apple Chancery",serif'
   c.shadowColor='#000';c.shadowBlur=15
   const gold=c.createLinearGradient(0,-112,0,35)
   gold.addColorStop(0,'#e6b76b');gold.addColorStop(.5,'#fff1c0');gold.addColorStop(1,'#ce9550')
   c.fillStyle=gold
   c.fillText('The Marauder’s Map',0,0,1580)
   c.restore()
 }
 const vignette=c.createRadialGradient(960,510,306,960,510,1150)
 vignette.addColorStop(0,'#15070b00');vignette.addColorStop(.68,'#1a090f0f');vignette.addColorStop(1,'#1c071565')
 function grade(t){
   c.save();c.fillStyle=vignette;c.fillRect(0,0,1920,1080)
   const d=dialogue.find(([a,b])=>t>=a&&t<b)
   if(d){
     const g=c.createLinearGradient(0,805,0,1080)
     g.addColorStop(0,'#0c090600');g.addColorStop(1,'#0c0906b0')
     c.fillStyle=g;c.fillRect(0,805,1920,275);c.textAlign='center'
     c.font='bold 49px Baskerville,Georgia,serif';c.fillStyle='#fffaf0'
     c.shadowColor='#000';c.shadowBlur=6;c.shadowOffsetY=3;c.strokeStyle='#170e08ad';c.lineWidth=3
     c.strokeText(d[2],960,987);c.fillText(d[2],960,987)
   }
   c.restore()
 }
 return {oath,title,grade}
}
