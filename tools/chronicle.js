import {events} from '../src/chronicle.js'
export const pictures={'0':'渡湖','18':'万圣节','25':'圣诞礼物','34':'魔镜之夜','47':'送龙','62':'镜中之石'}
export async function readBook(page,r,errors,shot){
 const click=s=>page.locator(s).click()
 const snapshot=()=>page.evaluate(()=>{window.atlas.seek(5);return window.atlas.exhibitPoints().flatMap(([,x,y])=>[x,y])})
 const before=await snapshot()
 await click('#history')
 r.memories=0
 for(const [i,e] of events.entries()){
   const state=await page.evaluate(i=>{
     const s=document.getElementById('minutes')
     s.value=i;s.dispatchEvent(new Event('input'))
     return [document.querySelector('#episode').textContent,document.querySelector('#account').textContent,window.atlas.memory]
   },i)
   if(state[0]!==e.title||state[1]!==e.text||!state[2])errors.push('Broken memory '+i)
   if(pictures[i])await shot(pictures[i])
   if(e.other){
     await click('#alternate')
     if(!await page.locator('#alternate').innerText().then(t=>t.includes('回到')))errors.push('Missing other place '+i)
     await click('#alternate')
   }
   if([6,30,58,59].includes(i)){
     await click('#trailView')
     if(!await page.locator('#traceMap').isVisible()||!(await page.locator('#traceMap path').first().getAttribute('d')))errors.push('Missing trail '+i)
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
 await page.selectOption('#chapters','4')
 if(await page.locator('nav:visible').count())errors.push('Atlas controls over chronicle')
 await shot('手机编年史')
 await click('#leave')
 await page.setViewportSize({width:1280,height:800})
 const after=await snapshot()
 r.chronicleDriftPx=Math.max(...after.map((v,i)=>Math.abs(v-before[i])))
 if(r.chronicleDriftPx>.01)errors.push('Chronicle lost map camera '+r.chronicleDriftPx)
}
