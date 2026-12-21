import {watch} from 'node:fs'
import {spawn} from 'node:child_process'
let queued=false,running=false,t
function run(){
 if(running){queued=true;return}
 running=true;queued=false
 spawn('npm',['run','build'],{stdio:'inherit'}).on('exit',code=>{
   running=false
   console.log(code?'Check failed · previous release retained':'Passed · watching')
   if(queued)run()
 })
}
for(const file of ['src','tools','checks','package.json','package-lock.json']){
 watch(file,{recursive:true},()=>{clearTimeout(t);t=setTimeout(run,700)})
}
run()
