import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {fps,count,cues} from './shots.js'
import {pending,digest} from '../tools/guard.js'
import './test.js'

const full=process.argv.includes('--full'),type=full?'full':'sample'
const dir=fs.readFileSync('.cache/film-'+type+'.txt','utf8')
const meta=JSON.parse(fs.readFileSync(dir+'/manifest.json'))
const {frames,width,height}=meta
if(dir!=='.cache/frames-'+meta.id||width!==(full?1920:768)||height!==width*9/16||
  meta.fps!==fps||JSON.stringify(meta.cues)!==JSON.stringify(cues)||
  frames.length!==(full?count:32)||pending(frames).length)throw Error('Incomplete source or wrong take')
const file=full?'活点地图·夜游.mp4':'活点地图·夜游·分镜预览.mp4'
const music='film/sound/music-30s-092789b58af3.wav'
if(digest(fs.readFileSync(music))!=='786163a9985ce27db4bc3a8f3051d00e99e745008f835d2360ef2c70999c514d')throw Error('Score mismatch')
const input=['-framerate',String(fps),'-i',dir+'/%d.jpg']
const filters=['scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','format=yuv420p','setsar=1']
if(full){
 if(frames.some(({file},i)=>file!==dir+'/'+i+'.jpg'))throw Error('Frame numbers do not match')
}else{
 // An animatic assembled entirely from the 32 existing storyboard panels.
 const cuts=[0,46,96,112,127,150,181,210,229,248,267,286,302,319,338,353,370,387,402,419,431,443,456,473,491,517,543,569,590,613,636,662,count]
 const list=frames.map(({file},i)=>"file '"+file.split('/').pop()+"'\noption framerate "+fps+"\nduration "+(cuts[i+1]-cuts[i])/fps).join('\n')
 fs.writeFileSync(dir+'/panels.txt',list+"\nfile '695.jpg'\noption framerate "+fps+"\n")
 input.splice(0,input.length,'-f','concat','-safe','0','-i',dir+'/panels.txt')
 filters.push('fps='+fps,'fade=t=out:st=29.25:d=0.70')
}
const tmp=dir+'/edit.mp4'
const seconds=String(count/fps)
execFileSync('ffmpeg',['-v','error','-xerror','-y',...input,'-i',music,'-t',seconds,
 '-vf',filters.join(','),'-c:v','libx264','-preset','fast','-threads','3','-crf','16',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p',
 '-af','volume=12.6dB','-c:a','aac','-b:a','224k','-ar','48000','-movflags','+faststart',
 '-metadata','title=活点地图 · 夜游',tmp])
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=codec_name,nb_read_frames,width,height,duration,avg_frame_rate,sample_rate,channels','-of','json',tmp]))
const [v,a]=streams
if(v.codec_name!=='h264'||v.width!==width||v.height!==height||+v.nb_read_frames!==count||v.avg_frame_rate!==fps+'/1'||
 a.codec_name!=='aac'||a.channels!==2||+a.sample_rate!==48000||streams.some(s=>Math.abs(+s.duration-count/fps)>.025))throw Error('Stream mismatch '+JSON.stringify(streams))
execFileSync('ffmpeg',['-v','error','-xerror','-i',tmp,'-f','null','-'])
const info={file,id:meta.id,streams,bytes:fs.statSync(tmp).size,sha256:digest(fs.readFileSync(tmp))}
fs.renameSync(tmp,file)
fs.writeFileSync(dir+'/verify.json',JSON.stringify(info,null,2))
console.log(info)
