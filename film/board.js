// A self-contained, on-demand storyboard player. No frame export or network calls.
import {build} from 'esbuild'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {cues,fps} from './shots.js'
import {pending} from '../tools/guard.js'
const dir=fs.readFileSync('.cache/film-sample.txt','utf8')
const meta=JSON.parse(fs.readFileSync(dir+'/manifest.json'))
if(pending(meta.frames).length||JSON.stringify(meta.cues)!==JSON.stringify(cues))throw Error('Sample mismatch')
const score=execFileSync('ffmpeg',['-v','error','-i','film/sound/music-30s-092789b58af3.wav','-af','volume=12.6dB','-b:a','192k','-f','mp3','-'],{maxBuffer:2e6})
const main=await build({entryPoints:['film/camera.ts'],bundle:true,write:false,minify:true,legalComments:'inline',
 define:{innerWidth:'1280',innerHeight:'720',devicePixelRatio:'1'}})
const js=main.outputFiles[0].text.replaceAll('</script','<\\/script').replace('../src/vellum.jpg','data:image/jpeg;base64,'+fs.readFileSync('src/vellum.jpg').toString('base64'))
const chosen=[75,175,261,331,396,490,528,633,695]
const descriptions=[
 '纸上先响起几声拨弦。一行墨印从雕版城堡下方走过。','弦乐铺开，镜头从高处斜推向城门。屋顶和尖塔沿折痕依次弹起。',
 '切到桥面，沿着栏杆向左移。灯柱之间，一串新脚印追上了旧脚印。','脚印转向城门。镜头贴着九级台阶抬升，停在门槛前。',
 '从拱门抬到罗马数字表盘。分针赶到十二点的位置，时间慢下来。','门楼后面又展开一页。桥廊架起，宿舍和书库从两侧立起。',
 '循着第一声清亮的钟音，镜头掠过长桌，抬向四面院旗和彩窗。','从同一片窗光切回城外。暮色退到纸边，黑湖与村庄一起进入画面。','最后一串脚印回到羊皮纸上。琴声散尽，墨迹淡出。'
]
const panels=cues.map(([n,title],i)=>{
 const thumb=execFileSync('ffmpeg',['-v','error','-i',dir+'/'+chosen[i]+'.jpg','-vf','scale=240:135','-q:v','3','-f','image2pipe','-c:v','mjpeg','-'])
 return `<button data-start="${n}" data-still="${chosen[i]}" data-desc="${descriptions[i]}"><img alt="" src="data:image/jpeg;base64,${thumb.toString('base64')}"><span><small>${String(i+1).padStart(2,'0')}　 ${(n/fps).toFixed(2)} s</small>${title}</span></button>`
}).join('')
const html=fs.readFileSync('film/board.html','utf8').replace('<!--panels-->',()=>panels).replace('/*score*/',()=>score.toString('base64')).replace('/*camera*/',()=>js)
const license=['node_modules/three/LICENSE','src/brush-license.txt','src/quill-license.txt'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
fs.writeFileSync('活点地图·夜游·分镜台.html',html+'\n<!--\n'+license+'\n-->')
