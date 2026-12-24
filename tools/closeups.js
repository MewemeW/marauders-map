// Offline full-resolution plates without controls. Use only a verified release.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {digest} from './guard.js'

const file='活点地图·全校.html'
const report=JSON.parse(fs.readFileSync('report.json','utf8'))
if(report.errors.length||digest(fs.readFileSync(file)).slice(0,16)!==report.hash)throw Error('Release does not match the last successful build')
const plates=[
 ['glass','草药温室','day',3],['pitch','魁地奇球场','day',6],
 ['grove','禁林马人营地','dusk',2],['village','霍格莫德村','dusk',3]
]
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1200}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(file).href+'?test=1')
 await page.waitForFunction(()=>window.atlas?.ready)
 for(const [id,name,style,n] of plates){
   await page.keyboard.press('i')
   await page.click('[data-id="'+id+'"]')
   const {image,hits}=await page.evaluate(([id,style])=>{
     window.atlas.style(style)
     return {image:window.atlas.still(5),hits:window.atlas.visibleDetails(id)}
   },[id,style])
   if(errors.length||hits.length!==n||!hits.every(Boolean))throw Error(name+' '+errors+' '+hits)
   const png=Buffer.from(image.split(',')[1],'base64')
   if(png.readUInt32BE(16)!==1920||png.readUInt32BE(20)!==1200)throw Error('Dimensions '+name)
   fs.writeFileSync('.cache/'+name+'近景.png',png)
   console.log(report.hash,name,png.length)
 }
 for(const [,name] of plates)fs.renameSync('.cache/'+name+'近景.png',name+'近景.png')
}finally{await browser.close()}
