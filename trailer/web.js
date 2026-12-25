// Encode web-delivery 1080p master (for Git/Pages, < 45 MB) and compact 720p cut
// (<= 9.5 MB for GitHub README attachment) directly from cached master plates + mix.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {duration} from './edit.js'
import {digest,pending} from '../tools/guard.js'

const dir=fs.readFileSync('.cache/trailer/master','utf8').trim()
const {id,frames,width,height,rate}=JSON.parse(fs.readFileSync(dir+'/manifest.json','utf8'))
const n=duration*rate
if(dir!=='.cache/frames-'+id||frames.length!==n+1||pending(frames).length||width!==1920||height!==1080||rate!==24)
 throw Error('Incomplete master plates in '+dir)

const run=(bin,args)=>execFileSync(bin,['-v','error',...args])
const baseVf='scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1'

function encodeTwoPass({out,vf,vBitrate,maxrate,bufsize,aBitrate,cover,passPrefix}){
 const common=[
  '-xerror','-y','-framerate',String(rate),'-i',dir+'/%d.jpg',
  '-vf',vf,'-t',String(duration),'-c:v','libx264','-threads','4','-preset','slow',
  '-profile:v','high','-level','4.1','-pix_fmt','yuv420p',
  '-b:v',vBitrate,'-maxrate',maxrate,'-bufsize',bufsize,
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'
 ]
 run('ffmpeg',[...common,'-pass','1','-passlogfile',passPrefix,'-an','-f','null','-'])
 const tmp=passPrefix+'.mp4'
 run('ffmpeg',[
  '-xerror','-y','-framerate',String(rate),'-i',dir+'/%d.jpg','-i','.cache/trailer/mix.wav',
  '-vf',vf,'-t',String(duration),'-c:v','libx264','-threads','4','-preset','slow',
  '-profile:v','high','-level','4.1','-pix_fmt','yuv420p',
  '-b:v',vBitrate,'-maxrate',maxrate,'-bufsize',bufsize,
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-pass','2','-passlogfile',passPrefix,
  '-c:a','aac','-b:a',aBitrate,'-ar','48000','-ac','2','-movflags','+faststart',
  '-metadata','title=Welcome back, Mr Potter.',tmp
 ])
 if(cover){
  const covered=passPrefix+'-covered.mp4'
  run('ffmpeg',['-xerror','-y','-i',tmp,'-i',dir+'/poster.jpg','-map','0','-map','1:v','-c','copy','-disposition:v:1','attached_pic','-movflags','+faststart',covered])
  fs.renameSync(covered,tmp)
  const poster=run('ffmpeg',['-i',tmp,'-map','0:v:1','-c','copy','-f','image2pipe','-'])
  if(!poster.equals(fs.readFileSync(dir+'/poster.jpg')))throw Error('Cover mismatch')
 }
 for(const ext of ['-0.log','-0.log.mbtree']){
  if(fs.existsSync(passPrefix+ext))fs.unlinkSync(passPrefix+ext)
 }
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.renameSync(tmp,out)
}

function audit(file,expW,expH,expectCover,maxBytes){
 const streams=JSON.parse(run('ffprobe',[
  '-count_frames','-show_entries','stream=codec_name,width,height,nb_read_frames,duration,sample_rate,channels,avg_frame_rate:stream_disposition=attached_pic',
  '-of','json',file
 ])).streams
 const [v,a]=streams
 if(+v.nb_read_frames!==n||v.width!==expW||v.height!==expH||v.avg_frame_rate!==rate+'/1'||
    a.channels!==2||+a.sample_rate!==48000||[v,a].some(s=>Math.abs(+s.duration-duration)>0.05)||
    (expectCover&&!streams[2]?.disposition.attached_pic))
  throw Error('Stream audit failed: '+JSON.stringify(streams))
 run('ffmpeg',['-xerror','-i',file,'-f','null','-'])
 const bytes=fs.statSync(file).size
 if(bytes>maxBytes)throw Error(`${file} is ${bytes} bytes (> ${maxBytes})`)
 return {file,bytes,mb:+(bytes/1048576).toFixed(2),sha256:digest(fs.readFileSync(file)),width:v.width,height:v.height,frames:+v.nb_read_frames,duration:+v.duration}
}

const target=process.argv[2]||'all'
const results=[]

if(target==='all'||target==='web'){
 const out='media/welcome-back-mr-potter.mp4'
 encodeTwoPass({
  out,vf:baseVf,vBitrate:'4200k',maxrate:'6500k',bufsize:'13000k',aBitrate:'192k',
  cover:true,passPrefix:'.cache/trailer/pass-web'
 })
 fs.copyFileSync(dir+'/poster.jpg','media/welcome-back-mr-potter.jpg')
 fs.writeFileSync('media/trailer.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Welcome back, Mr Potter. — The Marauder’s Map</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background:#0e0c0a;color:#e8dcc4;font-family:Georgia,"Times New Roman",serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px}
video{width:min(100%,calc((100dvh - 76px) * 16 / 9));max-width:1920px;max-height:calc(100dvh - 76px);background:#000;border-radius:4px;box-shadow:0 18px 60px rgba(0,0,0,.65)}
nav{display:flex;gap:18px;align-items:center;font-size:14px;letter-spacing:.03em;opacity:.9}
a{color:#e6c88a;text-decoration:none;border-bottom:1px solid rgba(230,200,138,.35);padding-bottom:1px}
a:hover{color:#fff0cc;border-bottom-color:#fff0cc}
</style>
</head>
<body>
<video controls playsinline preload="metadata" poster="welcome-back-mr-potter.jpg" src="welcome-back-mr-potter.mp4"></video>
<nav>
  <a href="./">✦ 展开活点地图 / Open Interactive Map</a>
  <a href="welcome-back-mr-potter.mp4" download="Welcome back, Mr Potter.mp4">下载 1080p MP4</a>
</nav>
</body>
</html>
`)
 results.push(audit(out,1920,1080,true,45*1024*1024))
}

if(target==='all'||target==='readme'){
 const out='.cache/trailer/readme-inline.mp4'
 encodeTwoPass({
  out,vf:'scale=1280:720:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1',
  vBitrate:'1060k',maxrate:'1700k',bufsize:'3400k',aBitrate:'128k',
  cover:false,passPrefix:'.cache/trailer/pass-readme'
 })
 results.push(audit(out,1280,720,false,9_800_000))
}

fs.writeFileSync('.cache/trailer/web-audit.json',JSON.stringify({id,results},null,2)+'\n')
console.log(JSON.stringify(results,null,2))
