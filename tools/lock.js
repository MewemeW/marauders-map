import fs from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

// The dev watcher and a manual build publish the same set of screenshots.
// Publish the owner atomically so another process never sees an empty PID.
export async function lockBuild(){
 const lock='.cache/check.lock',ticket=lock+'.'+process.pid
 fs.writeFileSync(ticket,String(process.pid))
 process.on('exit',()=>{
   if(fs.existsSync(lock)&&fs.readFileSync(lock,'utf8')===String(process.pid))fs.unlinkSync(lock)
   if(fs.existsSync(ticket))fs.unlinkSync(ticket)
 })
 for(;;){
   try{fs.linkSync(ticket,lock);return}
   catch(e){if(e.code!=='EEXIST')throw e}
   try{
     const owner=fs.readFileSync(lock,'utf8')
     try{process.kill(Number(owner),0)}catch(e){
       if(e.code==='ESRCH'&&fs.readFileSync(lock,'utf8')===owner)fs.unlinkSync(lock)
     }
   }catch(e){if(e.code!=='ENOENT')throw e}
   await delay(600)
 }
}
