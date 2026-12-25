// Export a nine-second inspection cut from the same master plates and mix.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pending} from '../tools/guard.js'
import {fps,shot} from './edit.js'
const dir=fs.readFileSync('.cache/trailer/master','utf8')
const {id,width,height,rate,frames}=JSON.parse(fs.readFileSync(dir+'/manifest.json'))
const start=16,end=25,n=(end-start)*fps,clip=frames.slice(start*fps,end*fps)
if(dir!=='.cache/frames-'+id||width!==1920||height!==1080||rate!==24||clip.length!==n||
   clip.some((f,i)=>f.index!==start*fps+i||f.file!==dir+'/'+f.index+'.jpg')||pending(clip).length)throw Error('Check master capture')
const hold=clip.filter(f=>shot(f.index).name==='Silence')
if(hold.length!==4||new Set(hold.map(f=>f.hash)).size!==1)throw Error('Unexpected black interval')
const out=dir+'/door.mp4'
execFileSync('ffmpeg',['-v','error','-xerror','-y','-framerate',String(rate),'-start_number',String(start*fps),'-i',dir+'/%d.jpg',
 '-ss',String(start),'-i','.cache/trailer/mix.wav','-t',String(end-start),
 '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1',
 '-af','afade=t=in:d=0.15,afade=t=out:st=8.68:d=0.32','-c:v','libx264','-threads','3','-crf','16','-preset','fast',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart',
 '-metadata','title=Through the Doors',out])
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=nb_read_frames,duration','-of','json',out]))
if(+streams[0].nb_read_frames!==n||streams.length!==2||streams.some(s=>+s.duration!==end-start))throw Error('Check transition duration')
fs.renameSync(out,'Through the Doors.mp4')
console.log(streams)
