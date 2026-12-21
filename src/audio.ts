export function sound(){
 let ac,noise
 function toggle(){
   if(!ac){
     ac=new AudioContext()
     noise=ac.createBuffer(1,ac.sampleRate*.34,ac.sampleRate)
     const data=noise.getChannelData(0)
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   if(ac.state==='suspended')ac.resume()
 }
 function play(paper=false){
   if(!ac)return
   const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain()
   n.buffer=noise;filter.type='bandpass';filter.frequency.value=paper?2100:520
   const t=ac.currentTime
   vol.gain.value=0;vol.gain.linearRampToValueAtTime(paper?.085:.045,t+.012)
   vol.gain.exponentialRampToValueAtTime(.0001,t+(paper?.32:.1))
   n.connect(filter).connect(vol).connect(ac.destination);n.start()
 }
 return {toggle,play}
}
