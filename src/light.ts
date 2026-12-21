import * as T from 'three'
export const moods={
 dusk:{sky:0xffe8d1,bounce:0xf5b68b,ambient:1.32,key:0xffd4a1,strength:2.31,exposure:1.03,shade:'#752f1331',tone:'#5a2819',base:'#f5dfb6',skyline:'#a97742'},
 day:{sky:0xfff9f2,bounce:0xf1f7ff,ambient:1.86,key:0xfff6e0,strength:1.72,exposure:1,shade:'#8d64421a',tone:'#29473c',base:'#fff1cf',skyline:'#6e8458'},
 moon:{sky:0xbcd8ff,bounce:0x8e94c6,ambient:.92,key:0xbfdcff,strength:.89,exposure:.88,shade:'#00133a80',tone:'#ffe2a1',base:'#273046',skyline:'#b58d5b'}
}
export function light(scene,b){
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
 sun.position.set(-10,14,7);sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.3,far:45})
 sun.shadow.normalBias=.016;sun.shadow.bias=-.00014;sun.shadow.radius=3
 scene.add(sky,sun)
 const lanterns=[]
 for(let [x,z] of [[4.4,1.34],[-4.8,.7],[2.95,4.18]]){
   const l=new T.PointLight(0xff982b,0,2.57,1.65)
   l.position.set(x,z>4?.35:.79,z);scene.add(l);lanterns.push(l)
 }
 return (name,renderer)=>{
   const m=moods[name]
   sky.color.set(m.sky);sky.groundColor.set(m.bounce);sky.intensity=m.ambient
   sun.color.set(m.key);sun.intensity=m.strength
   sun.position.set(-11,name==='day'?22:13,name==='moon'?-5:7)
   for(const l of lanterns)l.intensity=(l.position.z>4?.17:1)*(name==='moon'?3.3:name==='day'?0:.68)
   const day=name==='day',night=name==='moon'

   b.ink('folio').color.set(day?'#fffdf7':night?'#8999be':'#fff8ed')

   b.ink('shingles').map.anisotropy=8
   b.ink('stream').color.set(day?'#a0f8ff':night?'#8eb1f8':'#afd5df')
   // Reuse each print in all moods. Keep daytime colour blocks clean.
   for(const key of ['woodcut','shingles','lancet','portal','copper']){
     const mat=b.ink(key)
     mat.userData.print??=mat.map
     const printed=mat.userData.print
     if(day){
       if(!mat.userData.flat){
         const c=document.createElement('canvas');c.width=256;c.height=512
         const g=c.getContext('2d');g.scale(2,2)
         g.fillStyle='#fffcdf';g.fillRect(0,0,128,256)
         if(key==='woodcut'){
           g.fillStyle='#bed3b3';g.fillRect(64,0,64,256)
           g.fillStyle='#fff6b8';g.fillRect(63,0,2,221)
           g.strokeStyle='#fbf6c077';g.lineWidth=3
           for(let j=0;j<6;j++){
             g.beginPath();g.moveTo(0,j*37+66);g.lineTo(64,j*37+12);g.lineTo(128,j*37+66);g.stroke()
           }
         }else{
           g.globalAlpha=key==='shingles'||key==='copper'?.22:.82
           g.drawImage(printed.image,0,0,128,256)
         }
         mat.userData.flat=new T.CanvasTexture(c);mat.userData.flat.colorSpace=T.SRGBColorSpace
         mat.userData.flat.anisotropy=4;mat.userData.flat.name='colour block '+key
       }
       mat.map=mat.userData.flat
     }else mat.map=printed
   }
   b.ink('shingles').color.set(day?'#487395':'#cde5ff')
   b.ink('copper').color.set(day?'#dd6736':'#ff9150')
   b.ink('woodcut').color.set(day?'#bcffcf':night?'#c1ecff':'#fff8dd')
   for(const key of ['lancet','portal']){
     const mat=b.ink(key)
     if(!mat.emissiveMap){
       const source=mat.userData.print.image,c=document.createElement('canvas')
       c.width=source.width;c.height=source.height
       const g=c.getContext('2d');g.drawImage(source,0,0)
       const pixels=g.getImageData(0,0,c.width,c.height),data=pixels.data
       for(let i=0;i<data.length;i+=4){
         const lit=data[i]>188&&data[i+1]>92&&data[i+2]<129&&data[i]-data[i+2]>121
         if(!lit)data[i]=data[i+1]=data[i+2]=0
       }
       g.putImageData(pixels,0,0)
       mat.emissiveMap=new T.CanvasTexture(c);mat.emissiveMap.name='lamps-'+key
     }
     mat.emissive.set(night?0xff9e37:day?0x000000:0xff9523)
     mat.emissiveIntensity=night?2.45:1.08
   }
   renderer.shadowMap.needsUpdate=true
   renderer.toneMappingExposure=m.exposure
 }
}
