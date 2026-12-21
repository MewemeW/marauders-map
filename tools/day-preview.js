// Fixed 8-second study, no production export. Sequential frames, one Chrome context.
import {chromium} from 'playwright'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {digest,pending} from './guard.js'
const src='活点地图·折纸样板.html',width=960,height=600,fps=15,count=fps*8
const disk=fs.statfsSync('.'),need=width*height*4*count+64*1024*1024
if(disk.bavail*disk.bsize<need)throw Error('Insufficient preview space')
const hash=digest(fs.readFileSync(src)).slice(0,16)
if(JSON.parse(fs.readFileSync('report.json')).hash!==hash)throw Error('Check build first')
const dir='.cache/solar-'+hash+'-'+digest(fs.readFileSync('tools/day-preview.js','utf8').split('// Verify the completed movie')[0]).slice(0,8)
fs.mkdirSync(dir,{recursive:true})
const manifest=dir+'/manifest.json'
const entries=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest)):Array.from({length:count},(_,i)=>({file:dir+'/'+i+'.jpg'}))
const todo=pending(entries)
if(todo.length){
 const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
   const page=await b.newPage({viewport:{width,height}})
   await page.goto(pathToFileURL(src).href+'?test=1')
   await page.waitForFunction(()=>window.atlas?.ready)
   for(const i of todo){
     const url=await page.evaluate(({i,count,fps})=>{
       window.atlas.seek(3.7+i/fps)
       window.atlas.hour((14+i*24/count)%24)
       return document.querySelector('canvas').toDataURL('image/jpeg',.96)
     },{i,count,fps})
     const buf=Buffer.from(url.split(',')[1],'base64')
     if(buf.length<10000)throw Error('Empty frame '+i)
     fs.writeFileSync(entries[i].file,buf)
     entries[i].hash=digest(buf)
     fs.writeFileSync(manifest+'.tmp',JSON.stringify(entries))
     fs.renameSync(manifest+'.tmp',manifest)
   }
 }finally{await b.close()}
}
if(pending(entries).length||entries.length!==count)throw Error('Missing frames')
const file=dir+'/proof.mp4'
execFileSync('ffmpeg',['-v','error','-y','-framerate',String(fps),'-i',dir+'/%d.jpg','-frames:v',String(count),'-c:v','libx264','-threads','1','-preset','fast','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',file])
// Verify the completed movie
const n=Number(JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','json',file])).streams[0].nb_read_frames)
if(n!==count)throw Error('Incomplete encode')
fs.renameSync(file,'昼夜流转·八秒预览.mp4')
console.log({dir,frames:n,cached:count-todo.length})
