import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const prefix=process.argv.includes('--v2')?'.cache/v2/':process.argv.includes('--baseline')?'.cache/baseline/':'.cache/previous-'
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
 const times={before:[],after:[]},name='活点地图·折纸样板.html'
 for(const v of ['before','after','after','before','before','after']){
   const page=await b.newPage({viewport:{width:1280,height:800}})
   await page.goto(pathToFileURL((v==='before'?prefix:'')+name).href+'?test=1')
   await page.waitForFunction(()=>window.atlas?.ready)
   const {loadMs,frameMs,cycleMs,openingMs,followMs,heapMB,p95Ms}=await page.evaluate(()=>window.atlas.measure())
   times[v].push({loadMs,frameMs,cycleMs,openingMs,followMs,heapMB,p95Ms})
   await page.close()
 }
 console.log(times)
 const getHash=file=>JSON.parse(fs.readFileSync(file)).hash
 fs.writeFileSync('comparison.json',JSON.stringify({from:getHash(prefix+'report.json'),to:getHash('report.json'),...times},null,2))
}finally{await b.close()}
