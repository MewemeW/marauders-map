import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
 const page=await browser.newPage({viewport:{width:1320,height:840}})
 const errors=[]
 page.on('pageerror',err=>{console.error(err.message);errors.push(err.message)})
 page.setDefaultTimeout(7000)
 await page.goto(pathToFileURL('活点地图·夜游·分镜台.html').href)
 await page.waitForSelector('#stage canvas')
 const list=page.locator('nav button')
 assert.equal(await list.count(),9)
 for(const i of [0,1,2,3,4,5,6,7,8,1]){
  await list.nth(i).click()
  assert.equal(await list.nth(i).getAttribute('aria-current'),'true')
 }
 await page.screenshot({path:'.cache/film-desktop.jpg'})
 await page.locator('#play').click()
 await page.waitForFunction(()=>+document.querySelector('#scrub').value>181)
 await page.locator('#play').click()
 const pos=await page.locator('#scrub').inputValue()
 await page.setViewportSize({width:390,height:844})
 await page.screenshot({path:'.cache/film-phone.jpg'})
 assert.equal(await page.locator('#scrub').inputValue(),pos)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('Verified nine views, playback, pause and phone layout')
}finally{await browser.close()}
