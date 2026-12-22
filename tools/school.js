export const extra=['门厅','图书馆','礼堂','球场','湖畔','村庄','同行','地底','跨层','手机分层']
export async function school(page,r,errors){
 const click=s=>page.locator(s).first().click()
 const shot=file=>page.screenshot({path:'.cache/'+file+'.png'})
 const seek=t=>page.evaluate(t=>window.atlas.seek(t),t)
 const verify=async key=>{
   const problem=await page.evaluate(()=>{
     const rects=[...document.querySelectorAll('header,nav,#names button,#party button,#hint')].map(e=>[e.id||e.tagName,e.getBoundingClientRect()]).filter(([,r])=>r.width)
     for(const [i,[name,a]] of rects.entries()){
       if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)return name+' clipped'
       for(const [n,b] of rects.slice(i+1))if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)return name+' overlaps '+n
     }
   })
   if(problem)errors.push(key+' '+problem)
 }
 await verify('home')
 await seek(5.5)
 const [x,y]=await page.evaluate(()=>window.atlas.shoe)
 await page.mouse.click(x,y)
 r.footprintClick=await page.evaluate(()=>window.atlas.following)
 if(!r.footprintClick)errors.push('Tap on ink did not follow')
 await click('#home')
 await page.mouse.move(778,480);await page.mouse.down();await page.mouse.move(840,482);await page.mouse.up()
 await seek(5.5)
 if(Math.abs((await page.evaluate(()=>window.atlas.shoe[0]))-x)<50)errors.push('Pan failed')
 await click('#home')
 await click('#enter')
 await shot('门厅')
 r.floorInstances=[]
 for(let f=0;f<9;f++){
   await click('#floors button:nth-child('+(f+1)+')')
   await verify('floor '+f)
   const n=await page.evaluate(()=>window.atlas.tray)
   if(n<100)errors.push('Empty floor '+f)
   r.floorInstances.push(n)
 }
 for(const [id,image] of [['1:T','礼堂'],['5:A','图书馆'],['pitch','球场'],['lake','湖畔'],['village','村庄']]){
   await click('#index');await click('[data-id="'+id+'"]');await seek(5)
   await shot(image);await verify(id)
   if(id==='5:A'){
     await click('#actions button:last-child')
     for(let i=0;i<5;i++)await click('#next')
     await shot('跨层')
     if(!await page.locator('#next').isDisabled())errors.push('Library routing')
   }
 }
 for(let i=0;i<6;i++){
   await click('#pass');await click('.passage:nth-child('+(i+1)+')')
   if(i===3){await click('#next');await shot('地底')}
   if(i<5&&!(await page.locator('#thread path').first().getAttribute('d')))errors.push('Missing line '+i)
 }
 await click('#home')
 await click('#index');await click('#group');await click('#track');await click('#close')
 for(const [style,w] of [['moon',1280],['day',390]]){
   await page.setViewportSize({width:w,height:w===390?844:800})
   await click('[data-m="'+style+'"]')
   const before=await page.evaluate(()=>window.atlas.span)
   await page.mouse.move(w/2,406);await page.mouse.wheel(0,-320)
   await page.waitForFunction(previous=>{window.atlas.seek(4);return window.atlas.span<previous*.85},before)
   for(const t of [4,5.5,7,12,19]){
     await seek(t)
     await verify('group '+style+' '+t)
     if(await page.locator('#party button:visible').count()!==3)errors.push('Missing name')
     if(t===5.5&&w===1280)await shot('同行')
   }
   await click('#home')
 }
 await click('#index');await click('#track');await click('#close')
 await seek(7)
 await verify('fixed group')
 await click('#index');await click('#group');await click('#close')
 await click('#enter');await shot('手机分层');await verify('mobile page')
 await page.setViewportSize({width:1280,height:800});await click('#home');await click('[data-m=dusk]')
}
