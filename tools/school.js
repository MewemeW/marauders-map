import {pictures,readBook} from './chronicle.js'
import {layers,bays} from '../src/display.js'
import {interaction} from './interaction.js'
const samples=[['0:F', '斯莱特林'], ['0:G', '赫奇帕奇'], ['8:D', '拉文克劳'], ['lionBed', '格兰芬多宿舍'], ['eagleBed', '拉文克劳宿舍'], ['0:D', '斯莱特林宿舍'], ['0:H', '赫奇帕奇宿舍'], ['office', '校长室'], ['0:A', '魔药课'], ['2:M', '黑魔法防御'], ['2:A', '变形术'], ['4:F', '魔咒课'], ['8:E', '占卜教室']]
export const extra=[...Object.values(pictures),'关卡行迹','手机编年史','湖岸分层','塔楼分层','教学分层','西塔内景','东塔内景','教室连廊','校长室与书库','湖岸剖景','手机整堡','手机西塔',...samples.map(s=>s[1]),'大楼梯','月夜剖景','城堡剖景','白昼剖景','整堡剖面','门楼剖面','后塔剖面','门厅','天文塔桥门','白昼前厅','月夜礼堂','东西纵剖','楼层俯视','挑空','西廊','双桥','前厅','校医院','公共休息室','厨房','图书馆','礼堂','球场','湖畔','村庄','同行','地底','跨层','手机分层']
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
 await interaction(page,r,errors,shot)
 await click('#enter')
 await shot('城堡剖景');await verify('vista')
 const illustrated=await page.evaluate(()=>window.atlas.tray)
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
 await click('[data-m=dusk]');await click('#middle')
 await shot('整堡剖面')
 for(const [id,file] of [['front','门楼剖面'],['rear','后塔剖面']]){
   await click('#'+id);await shot(file);await verify(id)
   const tray=await page.evaluate(()=>window.atlas.tray)
   errors.push(...tray.invalid)
   r[id+'Instances']=tray.instances
 }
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
   const n=await page.evaluate(()=>window.atlas.tray)
   if(n.instances<100||!n.triangles)errors.push('Empty floor '+f)
   errors.push(...n.invalid)
   r.floorInstances.push(n.instances);r.floorTriangles.push(n.triangles)
   const counts=await page.evaluate(()=>window.atlas.roomParts)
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
     for(const {id} of rooms){
       await page.mouse.click(...await page.evaluate(id=>window.atlas.layerPoint(id),id))
       if(await page.evaluate(()=>window.atlas.focus)!==id)throw Error('Leaf hit '+id)
       await page.mouse.click(91,182)
       if(await page.evaluate(()=>window.atlas.focus))errors.push('Leaf return '+id)
     }
     await click('#keys')
   }
 }
 await click('#survey')
 for(const [f,file] of [[2,'挑空'],[3,'西廊'],[6,'双桥']]){
   await click('#floors button:nth-child('+(f+1)+')')
   await shot(file)
 }
 await click('#cut')
 await click('#middle')
 await verify('section')
 await shot('东西纵剖')
 r.cutTiming=await page.evaluate(()=>window.atlas.sectionTiming())
 const cut=await page.evaluate(()=>window.atlas.tray)
 r.cutBatches=cut.batchesUsed;r.cutInstances=cut.instances;r.cutTriangles=cut.triangles
 errors.push(...cut.invalid)
 if(cut.instances<=Math.max(...r.floorInstances))errors.push('Missing vertical section')
 await page.mouse.click(738,586)
 if(await page.evaluate(()=>window.atlas.focus)!=='1:T')errors.push('Vertical section hit test')
 await click('[data-m=moon]');await seek(5);await shot('月夜礼堂')
 await page.mouse.click(91,182)
 if(await page.evaluate(()=>window.atlas.focus)!=='cut')errors.push('Lost cut')
 await click('#survey');await click('[data-m=day]')
 await click('#index');await click('[data-id="1:H"]')
 await shot('白昼前厅')
 await click('[data-m=dusk]')
 await click('#index');await click('[data-id="8:@A"]')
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
 for(const [id,image] of [...samples,['1:H','前厅'],['3:A','校医院'],['8:K','公共休息室'],['0:T','厨房'],['1:T','礼堂'],['5:A','图书馆'],['pitch','球场'],['lake','湖畔'],['village','村庄']]){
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
 await click('#enter');await verify('mobile cut');await click('#cut');await shot('手机分层');await verify('mobile page')
 await page.setViewportSize({width:1280,height:800});await click('#home');await click('[data-m=dusk]')
}
