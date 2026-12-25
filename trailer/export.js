import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {duration,shot,dialogue} from './edit.js'
import {digest,pending} from '../tools/guard.js'
const mode=process.argv[2]||'preview',dir=fs.readFileSync('.cache/trailer/'+mode,'utf8')
const {id,frames,width,height,rate}=JSON.parse(fs.readFileSync(dir+'/manifest.json'))
const master=mode==='master',name=master?'Welcome back, Mr Potter':'Welcome back, Mr Potter - Preview',dest=name+'.mp4'
const n=duration*rate
if(dir!=='.cache/frames-'+id||frames.length!==n+1||pending(frames).length||frames.some((f,i)=>f.file!==dir+'/'+(i===n?'poster':i)+'.jpg'||f.index!==(i===n?-1:i*24/rate)))throw Error('Incomplete take')
if(width!==(master?1920:960)||height!==width*9/16||rate!==(master?24:12))throw Error('Dimensions')
for(let i=0;i<1440;i++){
 const {pose,name}=shot(i)
 if(!pose&&!['Crossing','Welcome','Oath','Silence'].includes(name)||pose?.some(v=>!Number.isFinite(v)))throw Error('Camera '+i)
}
if(dialogue.some(([s,e,d],i)=>!d||/\p{Script=Han}/u.test(d)||s>=e||i>0&&s<dialogue[i-1][1]))throw Error('Captions')
const run=(name,args)=>execFileSync(name,['-v','error',...args])
const tmp=dir+'/edit.mp4'
run('ffmpeg',['-xerror','-y','-framerate',String(rate),'-i',dir+'/%d.jpg','-i','.cache/trailer/mix.wav',
 '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1',
 '-t','60','-c:v','libx264','-threads','4','-preset',master?'fast':'veryfast','-crf',master?'16':'17',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart',
 '-metadata','title=Welcome back, Mr Potter.',tmp])
if(master){
 const covered=dir+'/covered.mp4'
 run('ffmpeg',['-xerror','-y','-i',tmp,'-i',dir+'/poster.jpg','-map','0','-map','1:v','-c','copy','-disposition:v:1','attached_pic','-movflags','+faststart',covered])
 fs.renameSync(covered,tmp)
 const poster=run('ffmpeg',['-i',tmp,'-map','0:v:1','-c','copy','-f','image2pipe','-'])
 if(!poster.equals(fs.readFileSync(dir+'/poster.jpg')))throw Error('Cover mismatch')
}
const streams=JSON.parse(run('ffprobe',['-count_frames','-show_entries','stream=codec_name,width,height,nb_read_frames,duration,sample_rate,channels,avg_frame_rate:stream_disposition=attached_pic','-of','json',tmp])).streams
const [v,a]=streams
if(+v.nb_read_frames!==n||v.width!==width||v.height!==height||v.avg_frame_rate!==rate+'/1'||a.channels!==2||+a.sample_rate!==48000||[v,a].some(s=>+s.duration!==duration)||master&&!streams[2]?.disposition.attached_pic)throw Error(JSON.stringify(streams))
run('ffmpeg',['-xerror','-i',tmp,'-f','null','-'])
const report={id,streams,bytes:fs.statSync(tmp).size,sha256:digest(fs.readFileSync(tmp))}
fs.writeFileSync(dir+'/audit.json',JSON.stringify(report,null,2))
fs.renameSync(tmp,dest)
if(master){
 fs.copyFileSync(dir+'/poster.jpg',name+'.jpg')
 fs.writeFileSync(name+'.html',`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Welcome back, Mr Potter.</title><style>body{margin:0;background:black;display:grid;place-items:center;height:100dvh}video{width:min(100vw,177.7778dvh);max-height:100dvh}</style><video controls playsinline preload="none" poster="${name}.jpg" src="${dest}"></video></html>`)
}
console.log(report)
