import * as T from 'three'
export const moods={
 dusk:{sky:0xffe8d1,bounce:0xf5b68b,ambient:1.32,key:0xffd4a1,strength:2.31,exposure:1.03,shade:'#752f1331',tone:'#5a2819',base:'#f5dfb6',skyline:'#a97742'},
 day:{sky:0xfff9f2,bounce:0xf1f7ff,ambient:1.86,key:0xfff6e0,strength:1.72,exposure:1,shade:'#8d64421a',tone:'#29473c',base:'#fff1cf',skyline:'#6e8458'},
 moon:{sky:0x9dbcf9,bounce:0x8e94c6,ambient:.76,key:0xabcaff,strength:.89,exposure:.88,shade:'#00133a80',tone:'#ffe2a1',base:'#273046',skyline:'#b58d5b'}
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
   b.ink('woodcut').color.set(day?'#c6ff91':night?'#83bccc':'#edf5cd')
   b.ink('folio').color.set(day?'#fffdf7':night?'#8999be':'#fff8ed')
   b.ink('shingles').color.set(day?'#93cdfd':night?'#b3cdee':'#b4d3ff')
   b.ink('shingles').map.anisotropy=8
   b.ink('stream').color.set(day?'#a0f8ff':night?'#8eb1f8':'#afd5df')
   for(const key of ['lancet','portal']){
     const mat=b.ink(key)
     if(!mat.emissiveMap){
       const source=mat.map.image,c=document.createElement('canvas')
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
