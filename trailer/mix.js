// Edit existing takes only. Source, in, out, screen time, gain, fade in/out, treatment.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {digest} from '../tools/guard.js'
// Score, paper and environmental sounds, Christmas instrumental. No speech track.
const files=['film/sound/music-30s-092789b58af3.wav','trailer/audio/music-24s-09c8ac9aae5f.wav','trailer/audio/music-5s-ea433e1a9f9a.wav']
const cuts=[
 [0,0,19.99,0,9.5,.08,.39],
 [0,3.19,15.53,21.16,9,.9,.89,'atempo=0.89'],
 [0,15.5,20.48,35.27,8,.4,.51],
 [0,0,4.71,40.55,11,.15,.63],
 [0,5.14,12.2,45.69,10,.41,.26,'atempo=0.80'],
 [2,0,5,55,-1.8,.16,.52,'highpass=f=115,treble=g=3:f=2800,lowpass=f=4700,aecho=0.80:0.70:68|121|202|290|412:0.37|0.30|0.23|0.16|0.11'],
 [1,0,1.27,0,4,.03,.2],
 [1,1.54,2.04,2.673,-6],
 [1,2.55,4.34,2.93,-4,.022,.22,'atempo=0.78'],
 [1,2.61,4.3,3.87,-9,.04,.28],
 [1,6.45,10.9,15,-7,.13,.12,'lowpass=f=3000'],
 [1,20.39,21.78,18.67,-7,.12,.21,'aecho=0.96:0.96:73|148|283|441:0.24|0.17|0.105|0.062'],
 [1,13.08,16.78,19.96,27,.43,.5],
 [1,16.68,18.24,35,-4,.03,.25],
 [1,7,8.9,37.77,-8,.24,.28],
 [1,2.615,3.65,41,-14,.04,.26],
 [1,18.45,20.29,47.02,3,.39,.37],
 [1,2.55,3.55,48.96,-7,.05,.16],
 [1,18.5,20.27,49.71,11,.08,.33],
 [1,20.3,22.05,52.83,0,.04,.2],
 [1,9.16,10.48,53.6,-9,.18,.22],
]
const list=cuts.map(([src,a,b,start,db,fi=.024,fo=.07,fx],i)=>{
 const end=Math.min(b-a,60-start)
 return '['+src+':a]atrim=start='+a+':end='+b+',asetpts=PTS-STARTPTS,volume='+db+'dB,afade=t=in:d='+fi+',afade=t=out:st='+(end-fo)+':d='+fo+','+(fx?fx+',':'')+'adelay='+Math.round(1000*start)+':all=1[m'+i+']'
})
list.push(cuts.map((_,i)=>'[m'+i+']').join('')+'amix=inputs='+cuts.length+':normalize=0,apad,atrim=end=60,volume=2dB,alimiter=limit=0.86:level=0:latency=1,afade=t=out:st=59.05:d=0.84[out]')
execFileSync('ffmpeg',['-v','error','-y',...files.flatMap(f=>['-i',f]),'-filter_complex',list.join(';'),'-map','[out]','-ar','48000','-ac','2','.cache/trailer/mix.wav'])
fs.writeFileSync('trailer/audio/sources.json',JSON.stringify(files.map(file=>({file,sha256:digest(fs.readFileSync(file))})),null,2))
