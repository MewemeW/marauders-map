import fs from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {pathToFileURL} from 'node:url'
import {digest,pending} from '../tools/guard.js'
import {shots,duration,fps} from './edit.js'
const mode=process.argv[2]||'stills'
const [width,rate]={stills:[768,24],preview:[960,12],master:[1920,24]}[mode],height=width*9/16
const report=JSON.parse(fs.readFileSync('report.json'))
if(report.errors.length||digest(fs.readFileSync('活点地图·全校.html')).slice(0,16)!==report.hash)throw Error('Build check required')
const bundle=await build({entryPoints:['trailer/camera.ts'],write:false,bundle:true,minify:true,plugins:[{
 name:'unlettered-signs',setup(b){
   b.onLoad({filter:/\/(grounds|village|campus)\.ts$/},({path})=>({
     contents:fs.readFileSync(path,'utf8').replace(/[cg]\.fillText\([^;\n]+\)/g,'void 0'),loader:'ts'
   }))
 }
}]})
const html='<meta charset=utf-8><div id=plate></div><div id=rule></div><div id=imprints></div><script>'+bundle.outputFiles[0].text.replaceAll('</script','<\\/script').replace('../src/vellum.jpg','data:image/jpeg;base64,'+fs.readFileSync('src/vellum.jpg').toString('base64'))+'</script>'
const id=digest(html+JSON.stringify([width,height,rate,report.chrome])).slice(0,16),dir='.cache/frames-'+id
const seq=mode==='stills'?[0,.49,1,2.8,3.4,4,5.5,6.2,9,11.8,12.8,13.8,15,15.9,16.75,17.25,17.75,18.5,19.2,19.7,20.5,...shots.filter(([t])=>t>=21).flatMap(([a],j)=>[.16,.84].map(u=>a+u*((shots[shots.findIndex(x=>x[0]===a)+1]?.[0]||60)-a))),57.5].map(t=>Math.round(t*24)):Array.from({length:duration*rate},(_,i)=>i*fps/rate)
fs.mkdirSync(dir,{recursive:true})
const manifest=dir+'/manifest.json',prev=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest)):{}
const frames=[...seq,-1].map((index,i)=>({index,file:dir+'/'+(index<0?'poster':i)+'.jpg',hash:prev.frames?.[i]?.index===index?prev.frames[i].hash:undefined}))
const todo=pending(frames),disk=fs.statfsSync('.')
if(disk.bavail*disk.bsize<width*height*4*todo.length+256*1024**2)throw Error('Space')
const save=()=>{fs.writeFileSync(manifest+'.tmp',JSON.stringify({id,width,height,rate,mode,frames}));fs.renameSync(manifest+'.tmp',manifest)}
const start=Date.now()
console.log(dir,todo.length,'pending')
if(todo.length){
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
  if(report.chrome!==browser.version())throw Error('Browser mismatch')
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const file='.cache/trailer/'+id+'.html'
  fs.writeFileSync(file,html)
  await page.goto(pathToFileURL(file).href)
  if(errors.length)throw Error(errors.join(' '))
  await page.waitForFunction(()=>window.take!==undefined,null,{timeout:6500})
  for(const j of todo){
   const f=frames[j]
   const buf=Buffer.from((await page.evaluate(i=>window.take(i),f.index)).split(',')[1],'base64')
   if(buf.length<1000||buf.readUInt16BE(buf.length-2)!==0xffd9||errors.length)throw Error('Bad frame '+f.index+' '+errors)
   fs.writeFileSync(f.file+'.tmp',buf);fs.renameSync(f.file+'.tmp',f.file);f.hash=digest(buf)
   save()
   if((j+1)%120===0)console.log(j+1,(Date.now()-start)/1000)
  }
 }finally{await browser.close()}
}
if(pending(frames).length)throw Error('Incomplete frames')
fs.writeFileSync('.cache/trailer/'+mode,dir)
console.log({mode,seconds:(Date.now()-start)/1000,MB:Math.round(frames.reduce((n,f)=>n+fs.statSync(f.file).size,0)/1048576)})
