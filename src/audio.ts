// Procedural Web Audio paper "flap" synthesizer for hinged cardstock folds.
export function sound(){
 let ac:AudioContext|null=null
 let noise:AudioBuffer|null=null
 let lastFlap=-1
 function unlock(){
   try{
     const Ctor=globalThis.AudioContext||(globalThis as any).webkitAudioContext
     if(!Ctor)return false
     if(!ac){
       ac=new Ctor()
       const len=Math.floor(ac.sampleRate*.26)
       noise=ac.createBuffer(1,len,ac.sampleRate)
       const data=noise.getChannelData(0)
       // Pink-tilted cardstock texture noise so folds sound warm, not harsh static.
       let b0=0,b1=0,b2=0
       for(let i=0;i<len;i++){
         const w=Math.random()*2-1
         b0=.997*b0+w*.029
         b1=.985*b1+w*.032
         b2=.950*b2+w*.048
         data[i]=Math.max(-1,Math.min(1,(b0+b1+b2+w*.38)*1.35))
       }
     }
     if(ac.state==='suspended')ac.resume().catch(()=>{})
     return true
   }catch{return false}
 }
 // pitch: ~0.72 (heavy headland) to ~1.65 (light paper tree/crown)
 // weight: 0.35 (tiny cutout) to 1.0 (major wing/base)
 // pan: -0.6 (west) to +0.6 (east)
 function flap(pitch=1,weight=.7,pan=0){
   if(!ac||!noise||ac.state!=='running')return
   const now=ac.currentTime
   if(now-lastFlap<.016)return
   lastFlap=now
   try{
     const jitter=.93+Math.random()*.14
     const p=Math.max(.55,Math.min(2.1,pitch*jitter))
     const dur=(.075+.065*weight)/Math.pow(p,.35)
     const level=(.028+.038*weight)
     const out=ac.createGain()
     out.gain.value=1
     if(typeof ac.createStereoPanner==='function'){
       const sp=ac.createStereoPanner()
       sp.pan.value=Math.max(-.6,Math.min(.6,pan))
       out.connect(sp).connect(ac.destination)
     }else out.connect(ac.destination)

     // 1. Airy cardstock crease rustle with slight upward pitch sweep as the card lifts.
     const src=ac.createBufferSource()
     src.buffer=noise
     const band=ac.createBiquadFilter()
     band.type='bandpass'
     band.Q.value=1.7+.6*(1-weight)
     const f0=920*p
     band.frequency.setValueAtTime(f0*.76,now)
     band.frequency.exponentialRampToValueAtTime(f0*1.48,now+dur*.45)
     band.frequency.exponentialRampToValueAtTime(f0*.95,now+dur)
     const env=ac.createGain()
     env.gain.setValueAtTime(.0001,now)
     env.gain.linearRampToValueAtTime(level,now+.009)
     env.gain.exponentialRampToValueAtTime(.0001,now+dur)
     src.connect(band).connect(env).connect(out)
     src.start(now,Math.random()*.04,dur+.015)

     // 2. Crisp paper flick / snap transient.
     const snap=ac.createBufferSource()
     snap.buffer=noise
     const hi=ac.createBiquadFilter()
     hi.type='bandpass'
     hi.Q.value=2.8
     hi.frequency.setValueAtTime(2150*p,now)
     const snapEnv=ac.createGain()
     const snapAt=now+dur*.22
     snapEnv.gain.setValueAtTime(.0001,snapAt)
     snapEnv.gain.linearRampToValueAtTime(level*.52,snapAt+.004)
     snapEnv.gain.exponentialRampToValueAtTime(.0001,snapAt+.032/Math.pow(p,.3))
     snap.connect(hi).connect(snapEnv).connect(out)
     snap.start(snapAt,Math.random()*.08,.045)

     // 3. Soft cardboard body thump for heavier structural tiles.
     if(weight>=.45){
       const osc=ac.createOscillator()
       osc.type='triangle'
       const body=ac.createGain()
       osc.frequency.setValueAtTime(165*p,now)
       osc.frequency.exponentialRampToValueAtTime(68*p,now+.042)
       body.gain.setValueAtTime(.0001,now)
       body.gain.linearRampToValueAtTime(level*.26*weight,now+.005)
       body.gain.exponentialRampToValueAtTime(.0001,now+.046)
       osc.connect(body).connect(out)
       osc.start(now)
       osc.stop(now+.05)
     }
   }catch{}
 }
 function toggle(){unlock()}
 function play(paper=false){if(unlock())flap(paper?1.35:.82,paper?.65:.45,0)}
 return {toggle,unlock,flap,play}
}
