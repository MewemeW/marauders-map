import {school,extra} from './school.js'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {digest,review,pending} from './guard.js'
import os from 'node:os'
const read=f=>fs.readFileSync(f,'utf8'),json=f=>fs.existsSync(f)?JSON.parse(read(f)):{}
const write=(f,data)=>{fs.writeFileSync(f+'.tmp',data);fs.renameSync(f+'.tmp',f)}
const save=(f,r)=>write(f,JSON.stringify(r,null,2)+'\n')
const size=f=>fs.statSync(f).isDirectory()?fs.readdirSync(f).reduce((a,x)=>a+size(f+'/'+x),0):fs.statSync(f).size
const mb=n=>+(n/1048576).toFixed(2),stats=fs.statfsSync('.')
const frames=process.argv.includes('--frames')
const viewport={width:1280,height:800}
const requiredMB=mb(viewport.width*viewport.height*4*(frames?9:80))+64
const freeMB=mb(stats.bavail*stats.bsize)
if(freeMB<requiredMB)throw Error('Not enough disk space for this preview')
fs.mkdirSync('.cache',{recursive:true})
const output=await build({entryPoints:['src/main.ts'],bundle:true,write:false,minify:true,legalComments:'inline',metafile:true})
const license=read('node_modules/three/LICENSE')+'\n'+read('src/brush-license.txt')
const html=read('src/index.html').replace('/*STYLE*/',()=>read('src/style.css')).replace('/*APP*/',()=>output.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--\n'+license+'\n-->'
const hash=digest(html).slice(0,16), candidate='.cache/candidate.html'
write(candidate,html)
const release='活点地图·全校.html',volume='活点地图之魔法石.html'
const story=html.replace('<body>','<body data-volume>').replace('活点地图 · 纸上霍格沃茨','活点地图之魔法石 · 第一学年')
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--enable-precise-memory-info']})
try{
 const page=await browser.newPage({viewport})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('https://**/*',r=>r.abort())
 page.setDefaultTimeout(15000)
 await page.goto(pathToFileURL(candidate).href+'?test=1')
 if(errors.length)throw Error(errors.join('\n'))
 await page.waitForFunction(()=>window.atlas?.ready)
 const shot=async(time,file)=>{
   const data=await page.evaluate(t=>window.atlas.still(t),time)
   write(file,Buffer.from(data.split(',')[1],'base64'))
 }
 if(frames){
   const dir='.cache/frames-'+hash
   fs.mkdirSync(dir,{recursive:true})
   const log=dir+'/index.json', index=json(log)
   const list=Array.from({length:7},(_,i)=>({file:dir+'/'+i+'.png',hash:index[i]}))
   const missing=pending(list)
   for(const i of missing){
     await shot(i/2,list[i].file)
     index[i]=list[i].hash=digest(fs.readFileSync(list[i].file))
     save(log,index)
   }
   if(pending(list).length||errors.length)throw Error('Incomplete preview '+errors)
   console.log({dir,recomputed:missing,cached:list.length-missing.length})
   fs.unlinkSync(candidate)
 }else{
   const r=await page.evaluate(()=>window.atlas.measure())
   const cdp=await browser.newBrowserCDPSession()
   const {processInfo}=await cdp.send('SystemInfo.getProcessInfo')
   const rss=execFileSync('ps',['-o','rss=','-p',processInfo.map(p=>p.id).join(',')],{encoding:'utf8'}).trim().split(/\s+/).map(Number)
   const projectMB=mb(['src','checks','tools','package.json','package-lock.json','AGENTS.md'].reduce((n,f)=>n+size(f),0)+Buffer.byteLength(html)+Buffer.byteLength(story))
   Object.assign(r,{hash,viewport,chrome:browser.version(),projectMB,htmlBytes:Buffer.byteLength(html),volumeBytes:Buffer.byteLength(story),deviceMB:mb(os.totalmem()),rssMB:mb(rss.reduce((a,x)=>a+x,0)*1024),freeMB,requiredMB,dependenciesMB:mb(size('node_modules')),cacheMB:mb(size('.cache'))})
   const baseline=json('report.json')
   const comparable=baseline.renderer===r.renderer&&baseline.chrome===r.chrome&&JSON.stringify(baseline.viewport)===JSON.stringify(viewport)
   const prev=comparable?baseline:{}
   const images=['全景','密道','手机','白昼','月夜','跟拍','钟楼','禁林','林缘',...extra]
   await page.evaluate(()=>window.atlas.seek(4))
   await page.screenshot({path:'.cache/全景.png'})
   for(const [m,file] of [['day','白昼'],['moon','月夜'],['dusk',null]]){
     await page.evaluate(m=>{window.atlas.style(m);window.atlas.seek(4)},m)
     if(file)await page.screenshot({path:'.cache/'+file+'.png'})
   }
   await school(page,r,errors)
   const labelShift=()=>page.evaluate(()=>{
     const path=[4,5,6,7.5,9.5,11,13,18,21,24].map(t=>{
       window.atlas.seek(t)
       const el=document.querySelector('#ink'),rect=el.getBoundingClientRect()
       return [rect.x,rect.y,rect.width]
     })
     if(path.some(p=>p[2]<=0))return Infinity
     return Math.max(...path.map(([x,y])=>Math.hypot(x-path[0][0],y-path[0][1])))
   })
   r.labelShiftPx=await labelShift()
   await page.evaluate(()=>window.atlas.seek(4))
   for(const [id,image] of [['castle','钟楼'],['forest','禁林'],['hut','林缘']]){
     await page.locator('#'+id).click()
     await page.evaluate(()=>window.atlas.seek(3.5))
     if(await page.locator('body').getAttribute('data-mode')!==id)errors.push('Unreachable '+id)
     await page.screenshot({path:'.cache/'+image+'.png'})
     await page.locator('#home').click()
   }
   await page.locator('#follow').click()
   r.labelShiftPx=Math.max(r.labelShiftPx,await labelShift())
   if(r.labelShiftPx>.5)errors.push('Unstable walker label')
   await page.evaluate(()=>window.atlas.seek(5.5))
   await page.screenshot({path:'.cache/跟拍.png'})
   if(!await page.evaluate(()=>window.atlas.following))errors.push('Follow unavailable')
   await page.locator('#secret').click()
   await page.evaluate(()=>window.atlas.seek(9))
   if(!await page.evaluate(()=>window.atlas.open))errors.push('Tunnel inaccessible')
   await page.screenshot({path:'.cache/密道.png'})
   await page.locator('#home').click()
   await page.setViewportSize({width:390,height:844})
   await page.evaluate(()=>window.atlas.seek(4))
   await page.screenshot({path:'.cache/手机.png'})
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push('Mobile overflow')
   const overlaps=await page.evaluate(()=>{
     const rects=[...document.querySelectorAll('#names button,#ink')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect())
     return rects.some((a,i)=>rects.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
   })
   if(overlaps)errors.push('Overlapping location labels')
   // Exercise the real offline entry, without the deterministic test clock.
   await page.goto(pathToFileURL(candidate).href)
   if(!await page.locator('#skip').isVisible())errors.push('No first-run reveal')
   await page.locator('#skip').click()
   await page.reload()
   if(await page.locator('#skip').isVisible())errors.push('Intro repeated on reload')
   await page.locator('#replay').click()
   if(!await page.locator('#skip').isVisible())errors.push('Replay failure')
   await page.locator('#skip').click()
   await page.locator('#pause').click()
   if(await page.locator('#pause').textContent()!=='继续')errors.push('Pause failure')
   const stopped=await page.locator('#time').textContent()
   await page.waitForTimeout(225)
   if(await page.locator('#time').textContent()!==stopped)errors.push('Clock runs when paused')
   await page.locator('#pause').click()
   await page.locator('[data-m=moon]').click()
   await page.waitForTimeout(225)
   if(await page.locator('#time').textContent()!=='22:00')errors.push('Moon preset drifted')
   await page.locator('#cycle').click()
   await page.waitForFunction(()=>document.querySelector('#time').textContent!=='22:00')
   write('.cache/memory.html',story)
   await page.goto(pathToFileURL('.cache/memory.html').href)
   await page.waitForSelector('#volume:visible')
   await page.waitForSelector('#autographs button:visible')
   const step=()=>page.locator('#steps use').first().getAttribute('transform')
   const initial=await step()
   await page.click('#tempo');await page.click('#read')
   await page.waitForFunction(x=>document.querySelector('#steps use').getAttribute('transform')!==x,initial)
   await page.click('#read')
   const freeze=await step()
   await page.waitForTimeout(430)
   if(freeze!==await step())errors.push('Paused ink moved')
   await page.click('#read')
   await page.waitForFunction(()=>document.getElementById('minutes').value==='1')
   await page.click('#read');await page.click('#leave')
   if(!(await page.locator('#enter').isVisible()))errors.push('Cannot exit book')
   r.volumeHash=digest(story).slice(0,16)
   r.invalid.push(...errors)
   Object.assign(r,review(r,prev),{compared:prev.hash||null})
   console.log(JSON.stringify(r,null,2))
   if(r.errors.length){save('.cache/failed.json',r);throw Error('Blocked. Last release unchanged.')}
   if(baseline.hash&&baseline.hash!==hash){
     for(const name of ['report.json',release,volume,...images.map(n=>n+'.png')]){
       if(fs.existsSync(name))fs.copyFileSync(name,'.cache/previous-'+name)
     }
   }
   for(const name of images)fs.renameSync('.cache/'+name+'.png',name+'.png')
   if(!fs.existsSync(release)||digest(read(release))!==digest(html))write(release,html)
   write(volume,story)
   save('report.json',r)
   fs.unlinkSync(candidate)
 }
}finally{await browser.close()}
