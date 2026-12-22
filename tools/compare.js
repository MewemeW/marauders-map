import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {digest} from './guard.js'
const prefix=process.argv.includes('--approved')?'.cache/approved-eca6f52/':process.argv.includes('--v2')?'.cache/v2/':process.argv.includes('--baseline')?'.cache/baseline/':'.cache/previous-'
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
   times[v].push({loadMs,frameMs,cycleMs,openingMs,followMs,heapMB,p95Ms})
   await page.close()
 }
 for(const [k,series] of Object.entries(times))median[k]=Object.fromEntries(Object.keys(series[0]).map(metric=>[metric,series.map(x=>x[metric]).sort((a,b)=>a-b)[1]]))
 console.log(median)
 fs.writeFileSync('comparison.json',JSON.stringify({from,to,viewport,chrome:b.version(),median,...times},null,2)+'\n')
}finally{await b.close()}
