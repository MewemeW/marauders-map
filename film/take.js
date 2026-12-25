// Run from paper-atlas. Default is a small contact sheet, --all is the 30 s short.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {digest,pending} from '../tools/guard.js'
import {fps,count,cues} from './shots.js'
const all=process.argv.includes('--all')
const width=all?1920:768,height=width*9/16
const report=JSON.parse(fs.readFileSync('report.json'))
if(report.errors.length||digest(fs.readFileSync('活点地图·全校.html')).slice(0,16)!==report.hash)throw Error('Build check required')
const select=all?Array.from({length:count},(_,i)=>i):[12,75,108,127,148,175,209,210,237,261,285,286,307,331,357,369,370,396,418,419,432,444,461,490,491,528,568,569,602,633,661,695]
const result=await build({entryPoints:['film/camera.ts'],write:false,bundle:true,minify:true})
const html='<meta charset="utf-8"><div id="plate"></div><div id="rule"></div><div id="imprints"></div><script>'+result.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>'
const id=digest(html+digest(fs.readFileSync('src/vellum.jpg'))+JSON.stringify([width,height,fps,report.chrome])).slice(0,16)
const dir='.cache/frames-'+id,log=dir+'/manifest.json'
fs.mkdirSync(dir,{recursive:true})
const prev=fs.existsSync(log)?JSON.parse(fs.readFileSync(log)):{}
const frames=select.map(i=>({file:dir+'/'+i+'.jpg',hash:prev.frames?.find(f=>f.file===dir+'/'+i+'.jpg')?.hash}))
const todo=pending(frames)
const required=width*height*4*todo.length+128*1024**2, disk=fs.statfsSync('.')
if(disk.bavail*disk.bsize<required)throw Error('Insufficient space')
const save=()=>{fs.writeFileSync(log+'.tmp',JSON.stringify({id,width,height,fps,cues,frames}));fs.renameSync(log+'.tmp',log)}
const start=Date.now()
console.log(dir,todo.length,'frames pending')
if(todo.length){
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
  if(browser.version()!==report.chrome)throw Error('Chrome version changed')
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  const file='.cache/film-'+id+'.html';fs.writeFileSync(file,html.replace('../src/vellum.jpg','data:image/jpeg;base64,'+fs.readFileSync('src/vellum.jpg').toString('base64')))
  await page.goto(pathToFileURL(file).href)
  if(errors.length)throw Error(errors.join(' '))
  await page.waitForFunction(()=>window.capture!==undefined)
  for(const j of todo){
   const data=await page.evaluate(i=>window.capture(i),select[j])
   const buf=Buffer.from(data.split(',')[1],'base64')
   if(errors.length||buf.length<1600||buf.readUInt16BE(buf.length-2)!==0xffd9)throw Error('Invalid frame '+select[j]+' '+errors)
   const f=frames[j];fs.writeFileSync(f.file+'.tmp',buf);fs.renameSync(f.file+'.tmp',f.file)
   f.hash=digest(buf);save()
   if((j+1)%120===0)console.log(j+1,(Date.now()-start)/1000)
  }
 }finally{await browser.close()}
}
if(pending(frames).length)throw Error('Incomplete batch')
fs.writeFileSync('.cache/film-'+(all?'full':'sample')+'.txt',dir)
console.log({seconds:(Date.now()-start)/1000,frames:frames.length,MB:Math.round(frames.reduce((n,f)=>n+fs.statSync(f.file).size,0)/1048576)})
