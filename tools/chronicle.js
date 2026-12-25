import {castAt} from '../src/signatories.js'
function visibleInk(names){
 const tags=[...document.querySelectorAll('#autographs button')]
 const rects=tags.map(t=>t.getBoundingClientRect())
 const busy=['mast','reader','pin','legs'].map(id=>document.getElementById(id).getBoundingClientRect()).filter(r=>r.width)
 const overlap=(a,b)=>a.left<b.right+6&&b.left<a.right+6&&a.top<b.bottom+4&&b.top<a.bottom+4
 if(tags.length!==names.length)return 'wrong cast'
 for(const [i,a] of rects.entries()){
   if(!a.width||tags[i].getAttribute('aria-label')!==names[i])return 'hidden or incorrect '+names[i]
   if([...busy,...rects.slice(i+1)].some(b=>overlap(a,b)))return 'overlap '+names[i]
   if(tags[i].textContent!==names[i]&&tags[i].querySelectorAll('svg path').length!==names[i].length)return 'missing character'
   const prints=document.getElementById('steps').children[i].querySelectorAll('use[visibility=visible]')
   if(prints.length){
     const m=prints[0].getCTM(),length=18*Math.hypot(m.a,m.b)
     if(length<(innerWidth<701?8.5:9.5)||length>(innerWidth<701?12.5:15))return 'unreadable shoe '+names[i]
   }
   if(prints.length<2||!prints[0].getBoundingClientRect().width)return 'missing steps '+names[i]
 }
 return ''
}
import {events} from '../src/chronicle.js'
export const pictures={'0':'渡湖','1':'船坞','45':'抬箱上楼','55':'中央楼梯','24':'球场看台','18':'万圣节','25':'圣诞礼物','34':'魔镜之夜','47':'送龙','62':'镜中之石'}
// Invert the deck projection to verify each toe and heel against the
// rendered boat, including the turn near the pier.
function checkDecks(landed=false){
 const decks=window.atlas.decks
 const actors=[...document.querySelectorAll('#steps g')]
 if(actors.length!==13||decks.length!==4)throw Error('Incorrect crossing group')
 const seats=[0,0,0,0]
 for(const [i,g] of actors.entries()){
   if(landed&&i<5)continue
   const j=i<4?0:i===4?1:i<9?2:3
   const [[x,z],[a,b],[c,d]]=decks[j]
   const det=(a-x)*(d-z)-(b-z)*(c-x)
   const soles=g.querySelectorAll('use[visibility=visible]')
   if(soles.length!==2||g.getAttribute('visibility')==='hidden')throw Error('Missing passenger '+i)
   for(const sole of soles){
     const m=sole.getCTM()
     for(const u of [-9,9])for(const v of [-3.5,3.5]){
       const X=m.e+m.a*u+m.c*v-x,Z=m.f+m.b*u+m.d*v-z
       const across=((a-x)*Z-(b-z)*X)/det,along=(X*(d-z)-Z*(c-x))/det
       if(!Number.isFinite(along)||Math.abs(along)>.61||Math.abs(across)>.44)throw Error('Passenger off deck '+[i,along,across])
     }
   }
   seats[j]++
 }
 return seats
}
export async function readBook(page,r,errors,shot){
 const click=s=>page.locator(s).click()
 const snapshot=()=>page.evaluate(()=>{window.atlas.seek(5);return window.atlas.exhibitPoints().flatMap(([,x,y])=>[x,y])})
 const before=await snapshot()
 await click('#history')
 if(await page.getAttribute('#read','aria-pressed')!=='true')errors.push('Book did not start playing')
 await click('#read')
 const check=async(e,branch=false)=>{
   const issue=await page.evaluate(visibleInk,castAt(e,branch))
   if(issue)errors.push(e.title+' '+issue)
 }
 r.movingScenes=0
 r.memories=0
 for(const [i,e] of events.entries()){
   const state=await page.evaluate(i=>{
     const s=document.getElementById('minutes')
     s.value=i;s.dispatchEvent(new Event('input'))
     return [document.querySelector('#episode').textContent,document.querySelector('#account').textContent,window.atlas.memory]
   },i)
   if(state[0]!==e.title||state[1]!==e.text||!state[2])errors.push('Broken memory '+i)
   await check(e)
   if(!i){
     await click('#autographs button:first-child')
     if(await page.locator('#steps .chosen').count()!==1||await page.locator('#steps .muted').count()!==12)errors.push('Signature highlight')
     await click('#autographs button:first-child')
   }
   if(e.id==='trial2'){
     const pawn=()=>page.evaluate(()=>window.atlas.pawn)
     const initial=await pawn()
     const sample=ms=>page.evaluate(t=>window.atlas.sampleStory(t),ms)
     const restart=()=>page.evaluate(()=>document.getElementById('minutes').dispatchEvent(new Event('input')))
     await click('#read');await sample(3200);const mid=await pawn()
     await sample(2700);const fallen=await pawn()
     await click('#read');await sample(300)
     if(initial?.[2]!==7||!(mid[0]<initial[0]&&fallen[0]<mid[0]&&Math.abs(fallen[1])<1e-6)
       ||String(await pawn())!==String(fallen))errors.push('Chess movement or pause')
     await restart()
     if(String(await pawn())!==String(initial))errors.push('Chess replay failed')
     await page.emulateMedia({reducedMotion:'reduce'})
     await click('#read');await sample(5600);await click('#read')
     if(String(await pawn())!==String(initial))errors.push('Reduced motion chess')
     await page.emulateMedia({reducedMotion:'no-preference'})
     await restart()
   }
   if(pictures[i])await shot(pictures[i])
   if(i===1)await page.evaluate(checkDecks,true)
   {
     if(!i)r.ferrySeats=await page.evaluate(checkDecks)
     const ink=()=>page.evaluate(()=>Array.from(document.querySelectorAll('#steps g'),g=>g.firstElementChild.getAttribute('transform')).join('|'))
     const start=await ink()
     await click('#read')
     for(const t of [3200,3250]){
       await page.evaluate(t=>window.atlas.sampleStory(t),t)
       await check(e)
       if(!i)await page.evaluate(checkDecks)
       if(start===await ink())errors.push('No movement '+e.title)
       if(i===1&&t===3250)await shot('全员登岸')
     }
     if(i===1){
       await page.evaluate(()=>window.atlas.sampleStory(7100))
       await check(e)
       const after=(await ink()).split('|')
       const before=start.split('|')
       r.disembarked=after.filter((v,k)=>v!==before[k]).length
       if(r.disembarked!==13)errors.push('Missing passengers after landing')
     }
     if(start!==await ink())r.movingScenes++
     await click('#read')
     const stop=await ink()
     await page.evaluate(()=>window.atlas.sampleStory(200))
     if(stop!==await ink())errors.push('Paused position changed '+e.title)
   }
   if(e.other){
     await click('#alternate')
     await check(e,true)
     if(!await page.locator('#alternate').innerText().then(t=>t.includes('回到')))errors.push('Missing other place '+i)
     await click('#alternate')
   }
   if([0,6,30,58,59].includes(i)){
     await click('#trailView')
     await check(e)
     if(!await page.locator('#traceMap').isVisible()||await page.locator('#traceMap > path,#steps .leader').count())errors.push('Missing trail '+i)
     if(i===6)await click('#legs button:first-child')
     if(i===59){
       if(!await page.locator('#prints path').getAttribute('d'))errors.push('Missing footsteps')
       await shot('关卡行迹')
     }
     await click('#trailView')
   }
   r.memories++
 }
 await page.setViewportSize({width:390,height:844})
 for(const [i,e] of events.entries()){
   await page.evaluate(i=>{
     const s=document.getElementById('minutes')
     s.value=i;s.dispatchEvent(new Event('input'))
   },i)
   await check(e)
   if(!i){
     await page.evaluate(checkDecks)
     await click('#read')
     await page.evaluate(()=>window.atlas.sampleStory(3200))
     await click('#read')
     await page.evaluate(checkDecks)
     await shot('手机渡湖')
   }
   await page.evaluate(()=>document.getElementById('trailView').click())
   await check(e)
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.selectOption('#chapters','0')
 const mark=()=>page.locator('#steps use').first().getAttribute('transform')
 const original=await mark()
 await click('#read')
 await page.evaluate(()=>window.atlas.sampleStory(3500))
 await click('#read')
 if(original===await mark())errors.push('Reduced motion froze all crossings')
 await page.evaluate(checkDecks)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.selectOption('#chapters','4')
 if(await page.locator('nav:visible').count())errors.push('Atlas controls over chronicle')
 await shot('手机编年史')
 await click('#leave')
 await page.setViewportSize({width:1280,height:800})
 const after=await snapshot()
 r.chronicleDriftPx=Math.max(...after.map((v,i)=>Math.abs(v-before[i])))
 if(r.chronicleDriftPx>.01)errors.push('Chronicle lost map camera '+r.chronicleDriftPx)
}
