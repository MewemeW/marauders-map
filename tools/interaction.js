// Exercise the offline file with normal mouse and touch input. Only projections and
// the paused test clock come from the page. No calls to the navigation handlers.
export async function interaction(page,r,errors,shot){
 const view=()=>page.evaluate(()=>[window.atlas.focus,window.atlas.span,...window.atlas.exhibitPoints().flat()])
 const seek=()=>page.evaluate(()=>window.atlas.seek(5))
 const check=async id=>{
   const actual=await page.evaluate(()=>window.atlas.focus)
   if(actual!==id)errors.push('Expected '+id+' got '+actual)
 }
 const click=(x,y)=>page.mouse.click(x,y)
 const drag=async(x,y,u,v)=>{
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(u,v,{steps:3});await page.mouse.up()
   await seek()
 }
 const hide=async p=>{
   for(const key of ['ink','hidePlaces','close'])await p.click('#'+key)
   if(await p.locator('#names button:visible').count())errors.push('Exterior labels still visible')
 }
 await hide(page)
 await click(858,387) // hut
 await click(1038,524) // village
 await check('')
 await drag(468,264,495,270)
 await check('')
 await page.click('#home')
 await click(492,274)
 await check('vista')
 for(const key of ['ink','hidePlaces','close'])await page.click('#'+key)
 await page.click('#keys')
 await drag(490,347,542,359)
 await page.keyboard.down('Shift')
 await drag(438,340,461,340)
 await page.keyboard.up('Shift')
 await page.mouse.move(476,331);await page.mouse.wheel(0,-710)
 await page.waitForFunction(()=>{window.atlas.seek(5);return window.atlas.span<10})
 await check('vista')
 const before=await view()
 const [,x,y]=await page.evaluate(()=>window.atlas.exhibitPoints().find(([id])=>id==='2:M'))
 await click(x,y);await check('2:M')
 await click(640,400);await check('2:M')
 await drag(120,150,194,162);await check('2:M')
 await click(89,153);await check('vista')
 const after=await view()
 r.returnDriftPx=Math.max(...after.map((v,i)=>typeof v==='number'?Math.abs(v-before[i]):0))
 if(r.returnDriftPx>.01)errors.push('Lost vista camera')
 await page.click('#enter')
 for(const [id,file,k] of [['8:D','西塔内景',3.45],['2:M','教室连廊',2.95],['office','校长室与书库',3.02],['0:A','湖岸剖景',1.83],['8:K','东塔内景',3.45]]){
   const [,x,y]=await page.evaluate(id=>window.atlas.exhibitPoints().find(a=>a[0]===id),id)
   await drag(x,y,640,id==='office'?435:id.startsWith('8:')?424:421)
   await page.mouse.move(640,400);await page.mouse.wheel(0,-Math.log(k)*1000)
   await page.waitForFunction(k=>{window.atlas.seek(5);return window.atlas.span<17.6/k},k)
   await shot(file);await page.click('#enter')
 }
 await page.click('#keys')
 await page.click('#home')
 // A fresh touch-enabled context keeps the intro and storage tests independent.
 const p=await page.context().browser().newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 try{
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(page.url());await p.waitForFunction(()=>window.atlas?.ready)
   await p.tap('#home')
   await hide(p)
   const tap=(x,y)=>p.touchscreen.tap(x,y)
   const state=()=>p.evaluate(()=>{window.atlas.seek(5);return [window.atlas.focus,window.atlas.span]})
   await tap(150,384)
   const [f,width]=await state()
   if(f!=='vista')throw Error('Touch castle '+f)
   await p.screenshot({path:'.cache/手机整堡.png'})
   await p.tap('#regions button:first-child')
   if(!await p.locator('#names button:visible').count())errors.push('Missing local captions')
   await p.tap('#keys')
   const [,w]=await state()
   if(w>=width*.5)errors.push('West wing view did not zoom')
   await p.screenshot({path:'.cache/手机西塔.png'})
   const [,u,v]=await p.evaluate(()=>window.atlas.exhibitPoints().find(a=>a[0]==='8:D'))
   await tap(u,v)
   if((await state())[0]!=='8:D')errors.push('Touch common room')
   await tap(28,594)
   const [back,span]=await state()
   if(back!=='vista'||span!==w)errors.push('Touch wing return')
   await tap(24,220)
   if((await state())[1]!==width)errors.push('Touch overview return')
   const cdp=await p.context().newCDPSession(p)
   for(const [type,d] of [['touchStart',30],['touchMove',49],['touchMove',71],['touchEnd',0]]){
     await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d?[-1,1].map((s,id)=>({x:195+s*d,y:425,id})):[]})
   }
   const [final,pinch]=await state()
   if(final!=='vista'||pinch>=width*.8)errors.push('Pinch triggered a click or missed zoom')
   r.touchSpans={width,w,pinch}
   for(const [num,id] of [[9,'lionBed'],[1,'0:F'],[3,'2:A']]){
     await p.tap('#floors button:nth-child('+num+')')
     const point=()=>p.evaluate(id=>{window.atlas.seek(5);return window.atlas.layerPoint(id)},id)
     const [x,y]=await point()
     await tap(x,y)
     if((await state())[0]!==id)throw Error('Touch folded room '+id)
     await tap(28,594)
     if((await state())[0])throw Error('Touch layer return '+id)
     const [u,v]=await point()
     if(Math.hypot(x-u,y-v)>.01)errors.push('Touch layer drift '+id)
   }
   await p.tap('#history')
   await p.tap('#autographs button:first-child')
   if(await p.locator('#steps .chosen').count()!==1)errors.push('Touch signature')
   await p.tap('#autographs button:first-child')
   await p.tap('#after');await p.tap('#trailView')
   if(!await p.locator('#traceMap').isVisible()||await p.locator('nav:visible').count())errors.push('Touch chronicle controls')
   await p.tap('#leave')
   if(await p.locator('#story').innerText()!=='1F')errors.push('Touch chronicle return')
 }finally{await p.close()}
}
