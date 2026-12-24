import {Matrix4,Vector3} from 'three'
import {foldAngle} from '../src/spring.js'
import {pictures,readBook} from './chronicle.js'
import {nodes} from '../src/network.js'
import {layers,bays} from '../src/display.js'
import {interaction} from './interaction.js'
const samples=[['0:F', '斯莱特林'], ['0:G', '赫奇帕奇'], ['8:D', '拉文克劳'], ['lionBed', '格兰芬多宿舍'], ['eagleBed', '拉文克劳宿舍'], ['0:D', '斯莱特林宿舍'], ['0:H', '赫奇帕奇宿舍'], ['office', '校长室'], ['2:C','魔法史'],['6:K','算术占卜'],['6:M','古代如尼文'],['2:I','麻瓜研究'],['0:A', '魔药课'], ['2:M', '黑魔法防御'], ['2:A', '变形术'], ['4:F', '魔咒课'], ['8:E', '占卜教室']]
export const extra=['草药温室','马人营地','手机密道','地下穿行','暗道','全员登岸','英文地图', '掠夺者抵达', '英文编年史', '入城远景',...Object.values(pictures),'手机渡湖','关卡行迹','手机编年史','湖岸分层','塔楼分层','教学分层','西塔内景','东塔内景','教室连廊','校长室与书库','湖岸剖景','手机整堡','手机西塔',...samples.map(s=>s[1]),'大楼梯','月夜剖景','城堡剖景','白昼剖景','门厅','天文塔桥门','白昼前厅','月夜礼堂','楼层俯视','挑空','西廊','双桥','前厅','校医院','公共休息室','厨房','图书馆','礼堂','球场','湖畔','村庄','蜘蛛谷','同行','地底','跨层','手机分层']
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
 await seek(11.1)
 const [x,y]=await page.evaluate(()=>window.atlas.shoe)
 await page.mouse.click(x,y)
 r.footprintClick=await page.evaluate(()=>window.atlas.following)
 if(!r.footprintClick)errors.push('Tap on ink did not follow')
 await click('#home')
 await page.mouse.move(778,480);await page.mouse.down();await page.mouse.move(840,482);await page.mouse.up()
 await seek(11.1)
 if(Math.abs((await page.evaluate(()=>window.atlas.shoe[0]))-x)<50)errors.push('Pan failed')
 await click('#home')
 await interaction(page,r,errors,shot)
 await click('#enter')
 const rest=await page.evaluate(()=>window.atlas.foldSamples)
 for(const ms of [0,390,850,1800]){
   const {state,samples}=await page.evaluate(ms=>({
     state:window.atlas.foldFrame(ms),samples:window.atlas.foldSamples
   }),ms)
   r.castleHinges=state.hinges
   if(state.active!==(ms<1800)||state.hinges<30||Object.keys(samples).length!==state.hinges)
     errors.push('Castle fold '+ms+' '+JSON.stringify(state))
   for(const [id,{m,delay,from,hx=0,hy,hz=0,sx=0,sz=1}] of Object.entries(rest)){
     const expected=new Matrix4().fromArray(m)
     if(id!=='page'){
       const turn=new Matrix4().makeRotationAxis(new Vector3(sz,0,-sx),foldAngle(ms/1000-delay,from))
       expected.premultiply(new Matrix4().makeTranslation(-hx,-hy,-hz))
         .premultiply(turn).premultiply(new Matrix4().makeTranslation(hx,hy,hz))
     }
     const actual=samples[id]?.m
     if(!actual||expected.elements.some((v,i)=>!(Math.abs(v-actual[i])<=(ms===1800?0:.00004))))
       errors.push('Castle crease '+id+' at '+ms+'ms')
   }
 }
 await shot('城堡剖景');await verify('vista')
 const illustrated=await page.evaluate(()=>window.atlas.tray)
 const scale=await page.evaluate(()=>window.atlas.scaleCheck)
 r.modelScale=scale
 if(!Object.values(scale).every(Number.isFinite)||Math.abs(scale.facade-3)>1e-6||Math.abs(scale.interior*20-scale.facade)>1e-6||Math.abs(scale.shoe-.345)>1e-6)errors.push('Inconsistent model and sole scales')
 r.vistaInstances=illustrated.instances;r.vistaTriangles=illustrated.triangles
 errors.push(...illustrated.invalid)
 r.vistaTiming=await page.evaluate(()=>window.atlas.sectionTiming())
 if(await page.locator('#names.ribbons button:visible').count()!==10)errors.push('Missing ribbon')
 await click('[data-m=moon]');await seek(5);await shot('月夜剖景')
 await click('#keys')
 const points=await page.evaluate(()=>window.atlas.exhibitPoints())
 r.vistaParts=await page.evaluate(()=>window.atlas.roomParts)
 r.vistaIds=points.map(([id])=>id)
 for(const id of ['8:K','8:D','0:F','0:G','lionBed','eagleBed','0:D','0:H','office','0:A','8:E','4:F','2:M','2:A','6:K','2:C'])if(!r.vistaIds.includes(id)||!(r.vistaParts[id]>100))errors.push('Missing vista '+id)
 for(const [id,x,y] of points){
   await page.mouse.click(x,y)
   if(await page.evaluate(()=>window.atlas.focus)!==id)errors.push('Diorama hit '+id)
   if(bays[id]&&await page.evaluate(id=>window.atlas.roomParts[id],id)!==r.vistaParts[id])errors.push('Detail mismatch '+id)
   if(id==='1:S')await shot('大楼梯')
   await page.mouse.click(91,182)
   if(await page.evaluate(()=>window.atlas.focus)!=='vista')errors.push('Failed to return from '+id)
 }
 await click('#keys')
 await click('[data-m=day]');await seek(5);await shot('白昼剖景')
 await click('[data-m=dusk]')
 if(await page.locator('#skip,#index,#front,#middle,#rear').count()||await page.locator('#enter').innerText()!=='城堡内部')errors.push('Obsolete controls')
 await click('#cut');await shot('门厅')
 await click('#keys');await click('#plan');await verify('plan')
 if(await page.locator('#names button:visible').count())errors.push('Room keys still visible')
 await shot('楼层俯视')
 await page.mouse.click(...await page.evaluate(()=>window.atlas.layerPoint('1:T')))
 if(await page.evaluate(()=>window.atlas.focus)!=='1:T')errors.push('Hall hit test')
 await page.mouse.click(91,182)
 if(!await page.locator('#plan').isVisible()||await page.locator('#plan').textContent()!=='斜剖')errors.push('Lost plan')
 await click('#plan');await click('#keys')
 r.sectionTiming=await page.evaluate(()=>window.atlas.sectionTiming())
 r.floorInstances=[];r.floorTriangles=[]
 for(let f=0;f<9;f++){
   await click('#floors button:nth-child('+(f+1)+')')
   await verify('floor '+f)
   if(await page.locator('#story').innerText()!==['B1','G','1F','2F','3F','4F','5F','6F','7F'][f])errors.push('Floor label '+f)
   const n=await page.evaluate(()=>window.atlas.tray)
   if(n.instances<100||!n.triangles)errors.push('Empty floor '+f)
   errors.push(...n.invalid)
   r.floorInstances.push(n.instances);r.floorTriangles.push(n.triangles)
   const counts=await page.evaluate(()=>window.atlas.roomParts)
   if(Object.keys(counts).filter(k=>k.startsWith('level-')).length!==f)errors.push('Missing lower storeys '+f)
   for(let below=0;below<f;below++){
     const room=below?below+':S':'0:F'
     if(!(counts['under:'+room]>20))errors.push('Missing open room '+room+' under '+f)
   }
   for(const {id} of layers[f]){
     if(id!=='8:G'&&!counts[id])errors.push('Absent from leaf '+id)
     if(bays[id]&&counts[id]!==r.vistaParts[id])errors.push('Leaf mismatch '+id)
   }
   const frame={0:'湖岸分层',2:'教学分层',8:'塔楼分层'}[f]
   if(frame)await shot(frame)
   for(const id of f===0?['0:F','0:G']:f===8?['8:D','8:K']:[]){
     if(!await page.locator('[id="'+id+'"]').isVisible())errors.push('Missing house label '+id)
   }
   const rooms=layers[f].filter(n=>bays[n.id])
   if(rooms.length){
     await click('#keys')
     if(f===8){
       // West shore lounge through the front opening at 1280 × 800.
       await page.mouse.click(508,649)
       if(await page.evaluate(()=>atlas.focus)!=='0:F')throw Error('Picking a lower room')
       await page.getByRole('button',{name:'返回',exact:true}).click()
       if(!await page.evaluate(()=>!atlas.focus&&document.querySelector('#story').textContent.startsWith('7F')))errors.push('Return to stacked view')
     }
     for(const {id} of rooms){
       await page.mouse.click(...await page.evaluate(id=>window.atlas.layerPoint(id),id))
       if(await page.evaluate(()=>window.atlas.focus)!==id)throw Error('Leaf hit '+id)
       await page.mouse.click(91,182)
       if(await page.evaluate(()=>window.atlas.focus))errors.push('Leaf return '+id)
     }
     await click('#keys')
   }
 }
 if(await page.locator('#survey,#time').count())errors.push('Legacy controls')
 for(const [f,file] of [[2,'挑空'],[3,'西廊'],[6,'双桥']]){
   await click('#floors button:nth-child('+(f+1)+')')
   await shot(file)
 }
 await click('#cut')
 await verify('section')
 r.cutTiming=await page.evaluate(()=>window.atlas.sectionTiming())
 const cut=await page.evaluate(()=>window.atlas.tray)
 r.cutBatches=cut.batchesUsed;r.cutInstances=cut.instances;r.cutTriangles=cut.triangles
 errors.push(...cut.invalid)
 if(cut.instances!==r.vistaInstances)errors.push('Wrong wing')
 await page.mouse.click(...await page.evaluate(()=>window.atlas.exhibitPoints().find(([id])=>id==='1:T').slice(1)))
 if(await page.evaluate(()=>window.atlas.focus)!=='1:T')errors.push('Wing hit test')
 await click('[data-m=moon]');await seek(5);await shot('月夜礼堂')
 await page.mouse.click(91,182)
 if(await page.evaluate(()=>window.atlas.focus)!=='vista')errors.push('Lost cut')
 await click('[data-m=day]')
 await page.keyboard.press('i');await click('[data-id="1:H"]')
 await shot('白昼前厅')
 await click('[data-m=dusk]')
 await page.keyboard.press('i');await click('[data-id="8:@A"]')
 for(let step=0;step<2;step++)await page.getByRole('button',{name:'下楼'}).click()
 if(await page.evaluate(()=>window.atlas.focus)!=='6:@A')errors.push('Tower descent failed')
 await shot('天文塔桥门')
 for(const w of [768,1024]){
   await page.setViewportSize({width:w,height:820})
   await click('#enter');await verify('tablet '+w)
 }
 await page.setViewportSize({width:1280,height:800})
 await readBook(page,r,errors,shot)
 const audit=await page.evaluate(()=>window.atlas.auditRooms())
 r.roomsChecked=audit.count
 if(audit.count<139)errors.push('Missing room detail')
 errors.push(...audit.invalid)
 const inv=r.withInterior=await page.evaluate(()=>window.atlas.inventory)
 errors.push(...inv.invalid)
 for(const t of inv.textures)if(![t.width,t.height].every(x=>Number.isInteger(x)&&x>0&&x<=r.maxTexture))errors.push('Bad indoor texture '+t.name)
 const bytes=o=>o.textures.reduce((v,t)=>v+t.width*t.height*4*(t.mips?4/3:1),o.bufferBytes)
 r.gpuWithInteriorEstimateMB=+(r.gpuEstimateMB+(bytes(inv)-bytes(r))/1048576).toFixed(2)
 const details={glass:3,pitch:6,grove:2,village:3}
 r.landmarks={}
 const verifyLandmark=async id=>{
   const hits=await page.evaluate(id=>window.atlas.visibleDetails(id),id)
   const key=id+'-'+page.viewportSize().width
   r.landmarks[key]=hits.filter(Boolean).length
   if(hits.length!==details[id]||hits.includes(false))errors.push('Missing or obscured print '+key+' '+hits)
 }
 for(const [id,image] of [...samples,['1:H','前厅'],['3:A','校医院'],['8:K','公共休息室'],['0:T','厨房'],['1:T','礼堂'],['5:A','图书馆'],['glass','草药温室'],['grove','马人营地'],['pitch','球场'],['lake','湖畔'],['village','村庄'],['hollow','蜘蛛谷']]){
   await page.keyboard.press('i');await click('[data-id="'+id+'"]');await seek(5)
   await shot(image);await verify(id)
   if(details[id])await verifyLandmark(id)
   if(id==='5:A'){
     await page.getByRole('button',{name:'返回',exact:true}).click()
     if(await page.evaluate(()=>atlas.focus==='5:A'))errors.push('Library back')
     await page.keyboard.press('i');await click('[data-id="castle"]')
     await click('#actions button:first-child')
     await page.evaluate(()=>atlas.travel(8))
     await click('#follow');await click('[data-id="5:A"]')
     for(let i=0;i<5;i++)await click('#next')
     await shot('跨层')
     if(!await page.locator('#next').isDisabled())errors.push('Library routing')
   }
 }
 const walk=dt=>page.evaluate(dt=>window.atlas.travel(dt),dt)
 const position=()=>page.evaluate(()=>{
   const m=document.querySelector('#journey path').getCTM()
   return [m.e,m.f]
 })
 r.tunnels=[]
 for(const [i,id] of ['sweets','shack','chamber','trial5','inn',null].entries()){
   await click('#pass');await click('.passage:nth-child('+(i+1)+')')
   if(!id){
     if(await page.evaluate(()=>atlas.focus!=='5:m'||!!document.querySelector('[data-below]')))errors.push('Collapsed passage opened')
     continue
   }
   await walk(.75)
   const [x,y]=await position()
   await walk(1.76)
   const [u,v]=await position()
   if(Math.hypot(x-u,y-v)<24)errors.push('Static mouth '+id)
   await walk(2)
   if(!await page.locator('#excavation').isVisible())errors.push('No underground path '+id)
   const [a,b]=await position()
   await walk(2.85)
   if(i===1)await shot('地下穿行')
   if(i===2)await shot('暗道')
   if(i===3)await shot('地底')
   await walk(2.91)
   const [c,d]=await position()
   await walk(1)
   const destination=await page.evaluate(()=>atlas.focus||document.body.dataset.mode)
   if(destination!==id||Math.hypot(a-c,b-d)<120||!await page.locator('#journey').isVisible()||await page.locator('#excavation').isVisible())errors.push('Incomplete crossing '+id)
   r.tunnels.push({destination,span:Math.round(Math.hypot(a-c,b-d))})
 }
 await page.keyboard.press('i');await click('[data-id="castle"]')
 await page.keyboard.press('ArrowUp')
 if(!await page.evaluate(()=>atlas.focus==='1:H'&&!document.querySelector('#journey').hasAttribute('hidden')))errors.push('Gate blocked')
 await walk(2)
 for(let i=0;i<55;i++)await page.keyboard.press('w')
 if(!await page.evaluate(()=>atlas.focus==='1:S'))errors.push('Blocked nave')
 for(let i=0;i<30;i++)await page.keyboard.press('ArrowUp')
 if(!await page.evaluate(()=>atlas.focus==='2:S'))errors.push('Blocked stair landing')
 for(let i=0;i<17;i++)await page.keyboard.press('s')
 if(!await page.evaluate(()=>atlas.focus==='1:S'))errors.push('Stair descent')
 await click('#floors button:nth-child(3)')
 for(let i=0;i<5;i++)await walk(8)
 if(!await page.evaluate(()=>!atlas.focus&&document.querySelector('#journey:not([hidden])')&&document.querySelector('#story').textContent.startsWith('1F')))errors.push('Lost walker on 1F')
 await click('#cut');await click('#cut')
 if(!await page.locator('#journey').isVisible())errors.push('Lost walker on overview switch')
 await click('#floors button:nth-child(2)')
 for(let i=0;i<5;i++)await walk(8)
 if(!await page.evaluate(()=>!atlas.focus&&document.querySelector('#journey:not([hidden])')&&document.querySelector('#story').textContent.startsWith('G')))errors.push('Lost walker on G')
 await page.mouse.click(...await page.evaluate(()=>atlas.layerPoint('1:T')))
 for(let i=0;i<5;i++)await walk(8)
 if(!await page.evaluate(()=>atlas.focus==='1:T'&&document.querySelector('#journey:not([hidden])')))errors.push('Lost walker in hall')
 await click('#follow');await click('[data-id="2:A"]')
 for(let i=0;i<6;i++)await walk(8)
 if(!await page.evaluate(()=>atlas.focus==='2:A'&&document.querySelector('#hint').textContent.includes('到达')))errors.push('Classroom arrival')
 await click('#home')
 // Traverse the actual bilingual picker, including the four non-room landings.
 const ids=Object.values(nodes).filter(n=>n.title).map(n=>n.id)
 const unreachable=await page.evaluate(ids=>{
   const bad=[]
   for(const id of ids){
     document.querySelector('#ink').click()
     document.querySelector('[data-id="'+id+'"]').click()
     for(let j=0;j<22&&!document.querySelector('#route').hidden;j++)atlas.travel(8)
     atlas.travel(2)
     const m=document.querySelector('#journey path').getCTM()
     if(!m||!(m.e>=0&&m.e<=innerWidth&&m.f>=0&&m.f<=innerHeight)||
         (atlas.focus||document.body.dataset.mode)!==id||document.querySelector('#journey').hasAttribute('hidden')||
         !document.querySelector('#hint').textContent.includes('到达'))bad.push(id)
   }
   return bad
 },ids)
 r.walkedDestinations=ids.length-unreachable.length
 if(unreachable.length)errors.push('Unreachable destinations '+unreachable.join(', '))
 await click('#home')
 await page.keyboard.press('i');await click('#group');await click('#close')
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
 await seek(7)
 await verify('moving group')
 await page.keyboard.press('i');await click('#group');await click('#close')
 await click('#pass');await click('.passage:nth-child(2)')
 await walk(4);await walk(2.4)
 await verify('mobile underground')
 await page.screenshot({path:'.cache/手机密道.png'})
 await click('#end')
 if(await page.locator('#excavation').isVisible()||await page.locator('#journey').isVisible())errors.push('Passage cancel')
 for(const id of Object.keys(details)){
   await page.keyboard.press('i');await click('[data-id="'+id+'"]');await seek(5)
   await verifyLandmark(id);await verify('mobile '+id)
 }
 await click('#home')
 await click('#enter');await verify('mobile cut');await click('#cut');await shot('手机分层');await verify('mobile page')
 await page.setViewportSize({width:1280,height:800});await click('#home');await click('[data-m=dusk]')
 await click('#looks .language')
 const checkEnglish=async where=>{
   const leaks=await page.evaluate(()=>document.body.innerText.split('\n').filter(s=>/[\u4e00-\u9fff]/.test(s.replaceAll('中文',''))))
   if(leaks.length)errors.push(where+' untranslated '+leaks.slice(0,5).join(', '))
   await verify(where)
 }
 await checkEnglish('English map');await shot('英文地图')
 await seek(6)
 await page.keyboard.press('ArrowRight')
 const pos=()=>page.evaluate(()=>{
   const m=document.querySelector('#journey path').getCTM(),label=document.querySelector('#ink').getBoundingClientRect()
   return [m.e,m.f,label.x+label.width/2,label.y+label.height/2]
 })
 const start=await pos()
 for(let i=0;i<4;i++)await page.keyboard.press('d')
 const end=await pos()
 r.keyboardShift=end[0]-start[0]
 if(r.keyboardShift<8||Math.abs(end[2]-end[0])>8||Math.abs(end[3]-end[1])>40)errors.push('Keyboard following '+[...start,...end])
 await page.keyboard.press('/')
 await checkEnglish('English destinations')
 await page.fill('#query','library')
 await page.keyboard.press('Enter')
 await page.evaluate(()=>{for(let i=0;i<12;i++)window.atlas.travel(8)})
 if(!await page.evaluate(()=>window.atlas.focus==='5:A'&&document.querySelector('#journey:not([hidden]) path')&&document.querySelector('#hint').textContent.includes('Arrived')))errors.push('Marauder arrival')
 await checkEnglish('English library');await shot('掠夺者抵达')
 const here=await pos()
 for(const key of ['ArrowLeft','w','ArrowRight','s']){
   await page.keyboard.press(key)
   const step=await pos()
   if(Math.hypot(step[0]-here[0],step[1]-here[1])>2){r.roomKeyboard=true;break}
 }
 if(!r.roomKeyboard)errors.push('Keyboard in library')
 await page.keyboard.press('PageUp')
 await page.evaluate(()=>{for(let i=0;i<12;i++)window.atlas.travel(8)})
 if(!await page.evaluate(()=>window.atlas.focus==='6:S'))errors.push('Keyboard upstairs')
 await click('#follow');await click('[data-id="trial5"]')
 await page.evaluate(()=>{for(let i=0;i<16;i++)window.atlas.travel(8)})
 if(!await page.evaluate(()=>window.atlas.focus==='trial5'))errors.push('Marauder underground')
 await click('#home')
 await page.setViewportSize({width:390,height:844})
 await seek(7);await checkEnglish('English mobile')
 await click('#history')
 await page.evaluate(()=>{
   const slider=document.getElementById('minutes')
   slider.value='0';slider.dispatchEvent(new Event('input'))
   window.atlas.sampleStory(3300)
 })
 await checkEnglish('English reader');await shot('英文编年史')
 const translated=await page.evaluate(()=>{
   const slider=document.getElementById('minutes'),volume=document.getElementById('volume')
   const select=i=>{slider.value=i;slider.dispatchEvent(new Event('input'))}
   const missing=[]
   for(let i=0;i<=+slider.max;i++){
     select(i)
     if(/[\u4e00-\u9fff]/.test(volume.innerText.replaceAll('中文','')))missing.push(i)
   }
   select(0);window.atlas.sampleStory(3300)
   return missing
 })
 if(translated.length)errors.push('Untranslated scenes '+translated)
 await click('#bookTools .language')
 await page.setViewportSize({width:1280,height:800})
 await page.evaluate(()=>window.atlas.sampleStory(10800))
 if(await page.inputValue('#minutes')!=='1')errors.push('Playback reset on language change')
 await shot('入城远景')
 const playback=await page.evaluate(()=>{
   const slider=document.getElementById('minutes'),read=document.getElementById('read')
   const states=[]
   for(let i=1;i<=66;i++){
     states.push([+slider.value,read.getAttribute('aria-pressed')])
     window.atlas.sampleStory(i===1?6800:6900)
   }
   return states
 })
 r.continuousPlayback=playback.every(([id,state],i)=>id===Math.min(i+1,65)&&state===(i<65?'true':'false'))
 if(!r.continuousPlayback)errors.push('Interrupted playback '+JSON.stringify(playback.slice(-5)))
 await click('#leave')
}
