import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {digest} from './guard.js'
const autographs=process.argv.includes("--autographs")
const unfolded=autographs||process.argv.includes("--unfolded")
const courts=unfolded||process.argv.includes("--courts")
const interior=courts||process.argv.includes('--interior')
const prefix=autographs?'.cache/volume-65cf73c/':unfolded?'.cache/open-22a87a5/':courts?'.cache/courts-8ac7e0e/':interior?'.cache/interior-0a3ab72/':process.argv.includes('--school')?'.cache/school-77400ff/':process.argv.includes('--approved')?'.cache/approved-eca6f52/':process.argv.includes('--v2')?'.cache/v2/':process.argv.includes('--baseline')?'.cache/baseline/':'.cache/previous-'
const name='活点地图·全校.html'
const paths={before:prefix+(fs.existsSync(prefix+name)?name:'活点地图·折纸样板.html'),after:name}
const [from,to]=[prefix,''].map(k=>JSON.parse(fs.readFileSync(k+'report.json')).hash)
for(const v of ['before','after'])if(digest(fs.readFileSync(paths[v])).slice(0,16)!==(v==='before'?from:to))throw Error('Build mismatch '+v)
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
 const times={before:[],after:[]},median={},viewport={width:1280,height:800}
 for(const v of ['before','after','after','before','before','after']){
   const page=await b.newPage({viewport})
   await page.goto(pathToFileURL(paths[v]).href+'?test=1')
   await page.waitForFunction(()=>window.atlas?.ready)
   const {loadMs,frameMs,cycleMs,openingMs,followMs,heapMB,p95Ms}=await page.evaluate(()=>window.atlas.measure())
   const sample={loadMs,frameMs,cycleMs,openingMs,followMs,heapMB,p95Ms}
   if(interior||process.argv.includes('--school')){
     await page.locator('#enter').click()
     const vista=await page.locator('#vista').isVisible()
     if(courts)sample.vistaMs=await page.evaluate(async()=>(await window.atlas.sectionTiming()).median)
     if(vista)await page.locator('#cut').click()
     sample.groundFloorMs=await page.evaluate(async()=>{
       const gl=document.querySelector('canvas').getContext('webgl2')
       const pixel=new Uint8Array(4),values=[]
       for(let k=0;k<36;k++){
         await new Promise(requestAnimationFrame)
         const start=performance.now()
         window.atlas.seek(4+k*.05)
         gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
         if(k>=6)values.push(performance.now()-start)
       }
       return +values.sort((a,b)=>a-b)[15].toFixed(2)
     })
   }
   if(interior){
     await page.locator('#cut').click()
     if(await page.locator('#middle').isVisible())await page.locator('#middle').click()
     sample.sectionMs=await page.evaluate(async()=>(await window.atlas.sectionTiming()).median)
   }
   times[v].push(sample)
   await page.close()
 }
 for(const [k,series] of Object.entries(times))median[k]=Object.fromEntries(Object.keys(series[0]).map(metric=>[metric,series.map(x=>x[metric]).sort((a,b)=>a-b)[1]]))
 console.log(median)
 fs.writeFileSync('comparison.json',JSON.stringify({from,to,viewport,chrome:b.version(),median,...times},null,2)+'\n')
}finally{await b.close()}
