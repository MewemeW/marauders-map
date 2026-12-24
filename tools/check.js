import {lockBuild} from './lock.js'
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
await lockBuild()
const output=await build({entryPoints:['src/main.ts'],bundle:true,write:false,minify:true,legalComments:'inline',metafile:true})
const license=read('node_modules/three/LICENSE')+'\n'+read('src/brush-license.txt')+'\n'+read('src/quill-license.txt')
const html=read('src/index.html').replace('/*PAPER*/',fs.readFileSync('src/vellum.jpg').toString('base64')).replace('/*STYLE*/',()=>read('src/style.css')).replace('/*APP*/',()=>output.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--\n'+license+'\n-->'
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
   const closeSpan=await page.evaluate(()=>{window.atlas.seek(11.1);return window.atlas.span})
   await page.screenshot({path:'.cache/校地近览.png'})
   const r=await page.evaluate(()=>window.atlas.measure())
   r.exploreZoom=+(await page.evaluate(()=>window.atlas.span)/closeSpan).toFixed(2)
   if(r.exploreZoom<2)errors.push('Missing enlarged campus')
   const shoe=await page.locator('#overviewInk path').first().boundingBox()
   if(!shoe||Math.max(shoe.width,shoe.height)<10)errors.push('Overview ink is too small')
   const cdp=await browser.newBrowserCDPSession()
   const {processInfo}=await cdp.send('SystemInfo.getProcessInfo')
   const rss=execFileSync('ps',['-o','rss=','-p',processInfo.map(p=>p.id).join(',')],{encoding:'utf8'}).trim().split(/\s+/).map(Number)
   const projectMB=mb(['src','checks','tools','package.json','package-lock.json','AGENTS.md'].reduce((n,f)=>n+size(f),0)+Buffer.byteLength(html)+Buffer.byteLength(story))
   Object.assign(r,{hash,viewport,chrome:browser.version(),projectMB,htmlBytes:Buffer.byteLength(html),volumeBytes:Buffer.byteLength(story),deviceMB:mb(os.totalmem()),rssMB:mb(rss.reduce((a,x)=>a+x,0)*1024),freeMB,requiredMB,dependenciesMB:mb(size('node_modules')),cacheMB:mb(size('.cache'))})
   const baseline=json('report.json')
   const comparable=baseline.renderer===r.renderer&&baseline.chrome===r.chrome&&JSON.stringify(baseline.viewport)===JSON.stringify(viewport)
   const prev=comparable?baseline:{}
   const images=['手机口令','羊皮纸','校地近览','全景','密道','手机','白昼','月夜','跟拍','钟楼','禁林','林缘',...extra]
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
       const [u,v]=window.atlas.shoe
       return [rect.x+rect.width/2-u,rect.y+rect.height/2-v,rect.width]
     })
     if(path.some(p=>p[2]<=0))return Infinity
     return Math.max(...path.map(([x,y])=>Math.hypot(x,y)))
   })
   r.labelDistancePx=await labelShift()
   await page.evaluate(()=>window.atlas.seek(4))
   for(const [id,image] of [['castle','钟楼'],['forest','禁林'],['hut','林缘']]){
     await page.locator('#'+id).click()
     await page.evaluate(()=>window.atlas.seek(3.5))
     if(await page.locator('body').getAttribute('data-mode')!==id)errors.push('Unreachable '+id)
     await page.screenshot({path:'.cache/'+image+'.png'})
     await page.locator('#home').click()
   }
   await page.locator('#follow').click()
   r.labelDistancePx=Math.max(r.labelDistancePx,await labelShift())
   if(r.labelDistancePx>52)errors.push('Detached walker label '+r.labelDistancePx)
   await page.evaluate(()=>window.atlas.seek(11.1))
   await page.screenshot({path:'.cache/跟拍.png'})
   if(!await page.evaluate(()=>window.atlas.following))errors.push('Follow unavailable')
   await page.click('#pass');await page.click('#entries button:last-child')
   await page.evaluate(()=>window.atlas.seek(9))
   if(!await page.evaluate(()=>window.atlas.open))errors.push('Tunnel inaccessible')
   await page.evaluate(()=>atlas.travel(2.14))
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
   await page.waitForSelector('#vellum[open]')
   r.cover={width:1536,height:1024,bytes:fs.statSync('src/vellum.jpg').size,decodedEstimateMB:6}
   if(await page.locator('#vellum img').evaluate(async el=>{await el.decode();return el.naturalWidth!==1536||el.naturalHeight!==1024}))errors.push('Parchment texture')
   const cover=async()=>page.evaluate(async()=>{
     const root=document.getElementById('vellum')
     const vow=root.querySelector('#vow'),ink=vow.querySelector('svg')
     const words=[...ink.querySelectorAll('g')]
     const delays=words.map(g=>parseFloat(getComputedStyle(g).animationDelay))
     await Promise.all(root.getAnimations({subtree:true}).map(a=>a.finished))
     const box=el=>el.getBoundingClientRect()
     const text='I solemnly swear that I am up to no good.'
     const trail=box(root.querySelector('#imprints'))
     return !root.querySelector('#unseal')&&getComputedStyle(vow).outlineStyle==='none'&&
       vow.lang==='en'&&vow.getAttribute('aria-label')===text&&vow.querySelectorAll('svg').length===1&&
       words.length===10&&delays.every((d,i)=>!i||d>delays[i-1])&&
       words.every((g,i)=>getComputedStyle(g).opacity==='1'&&g.children.length===text.split(' ')[i].length&&
         [...g.children].every(letter=>letter.getBBox().width>0))&&
       box(root.querySelector('#plate')).top>0&&box(ink).left>0&&box(ink).right<innerWidth&&
       box(ink).bottom<trail.top&&trail.bottom<innerHeight
   })
   await page.emulateMedia({reducedMotion:'no-preference'})
   if(!await cover())errors.push('Phone cover reveal')
   await page.screenshot({path:'.cache/手机口令.png'})
   await page.setViewportSize(viewport)
   if(!await cover())errors.push('Desktop cover reveal')
   await page.screenshot({path:'.cache/羊皮纸.png'})
   await page.mouse.click(18,viewport.height-18)
   if(!await page.locator('body.opening').isVisible())errors.push('No first-run reveal')
   await page.waitForSelector('body:not(.opening) #tabs:visible')
   await page.reload()
   if(await page.locator('#vellum').isVisible()||await page.locator('body.opening').isVisible())errors.push('Intro repeated on reload')
   await page.locator('#replay').click()
   if(await page.locator('#vellum').isVisible()||!await page.locator('body.opening').isVisible())errors.push('Replay failure')
   await page.waitForSelector('body:not(.opening) #tabs:visible')
   await page.evaluate(()=>sessionStorage.clear())
   await page.reload()
   await page.waitForSelector('#vellum[open]')
   await page.keyboard.press('Enter')
   if(!await page.locator('body.opening').isVisible())errors.push('Keyboard cover reveal')
   await page.waitForSelector('body:not(.opening) #tabs:visible')
   if(await page.locator('#pause,#sound,#secret').count())errors.push('Legacy controls')
   await page.evaluate(()=>document.activeElement.blur())
   await page.keyboard.press('Space')
   const lightState=()=>page.evaluate(()=>document.body.dataset.look)
   const stopped=await lightState()
   await page.waitForTimeout(225)
   if(await lightState()!==stopped)errors.push('Light changed when paused')
   await page.keyboard.press('Space')
   await page.click('#pass')
   await page.click('.passage:nth-child(2)')
   await page.waitForSelector('body[data-below]')
   await page.keyboard.press('Space')
   const stamp=()=>page.getAttribute('#journey path','transform')
   const frozen=await stamp()
   await page.waitForTimeout(440)
   if(!frozen||frozen!==await stamp())errors.push('Moving tunnel while paused')
   await page.keyboard.press('Space')
   await page.waitForTimeout(840)
   if(frozen===await stamp())errors.push('Stalled tunnel on resume')
   await page.waitForSelector('body[data-mode=shack]')
   if(!await page.locator('#journey').isVisible())errors.push('No exit prints')
   r.willowPlayback=true
   await page.locator('[data-m=moon]').click()
   await page.waitForTimeout(225)
   if(await lightState()!=='moon')errors.push('Moon preset drifted')
   await page.locator('#cycle').click()
   if(await page.locator('#cycle').getAttribute('aria-pressed')!=='true')errors.push('Cycle disabled')
   await page.setViewportSize(viewport)
   await page.click('#home')
   await page.waitForTimeout(600)
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.mouse.click(492,274)
   await page.waitForSelector('body[data-rising]')
   await page.waitForSelector('body[data-rising]',{state:'detached'})
   await page.click('#cut')
   await page.click('#cut')
   if(await page.locator('body[data-rising]').count())errors.push('Repeated castle fold')
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.click('#home');await page.click('#enter')
   if(await page.locator('body[data-rising]').count())errors.push('Reduced motion fold')
   await page.emulateMedia({reducedMotion:'no-preference'})
   write('.cache/memory.html',story)
   await page.goto(pathToFileURL('.cache/memory.html').href)
   await page.waitForSelector('#volume:visible')
   await page.waitForSelector('#autographs button:visible')
   if(await page.locator('#steps .leader,#time,#survey,#traceMap > path').count())errors.push('Unwanted leader or legacy controls')
   const inkPose=()=>page.evaluate(()=>[...document.querySelectorAll('#steps use')].map(m=>m.getAttribute('transform')).join('|'))
   const fixed=await inkPose()
   if(await page.getAttribute('#read','aria-pressed')!=='true')errors.push('No automatic playback')
   await page.click('#tempo')
   await page.waitForTimeout(790)
   await page.click('#read')
   const freeze=await inkPose()
   if(fixed===freeze)errors.push('Ferry did not leave')
   await page.waitForTimeout(430)
   if(freeze!==await inkPose())errors.push('Paused ink moved')
   await page.click('#read')
   await page.waitForFunction(()=>document.getElementById('minutes').value==='1')
   await page.waitForFunction(()=>document.getElementById('minutes').value==='2')
   if(await page.getAttribute('#read','aria-pressed')!=='true')errors.push('Playback interrupted after landing')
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
}catch(error){
 save('.cache/check-error.json',{hash,message:error.message,stack:error.stack})
 throw error
}finally{await browser.close()}
