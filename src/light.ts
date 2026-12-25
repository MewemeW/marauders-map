import {mapScale} from './scale.js'
import * as T from 'three'
export const moods={
 dusk:{sky:0xffe8d1,bounce:0xf5b68b,ambient:1.32,key:0xffd4a1,strength:2.31,exposure:1.03,shade:'#752f1331',tone:'#5a2819',base:'#f5dfb6',skyline:'#a97742'},
 day:{sky:0xfff9f2,bounce:0xf1f7ff,ambient:1.86,key:0xfff6e0,strength:1.72,exposure:1,shade:'#8d64421a',tone:'#29473c',base:'#fff1cf',skyline:'#6e8458'},
 moon:{sky:0xbcd8ff,bounce:0x8e94c6,ambient:.92,key:0xbfdcff,strength:.89,exposure:.88,shade:'#00133a80',tone:'#ffe2a1',base:'#273046',skyline:'#b58d5b'}
}
import {lightingAt} from './time.js'
export function light(scene,b){
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),fill=new T.DirectionalLight(0x80abef,.47)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 const span=25*mapScale
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.3*mapScale,far:85*mapScale})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.021*mapScale;sun.shadow.bias=-.00015;sun.shadow.radius=3.1
 fill.position.set(3,5,-5)
 scene.add(sky,sun,fill)
 const lanterns=[]
 for(let [x,z] of [[8.1,.67],[-4.8,.7],[2.95,4.18],[-1.03,2.16]]){
   const l=new T.PointLight(0xff9b39,0,2.54*mapScale,1.65)
   l.position.set(x,z>4?.35:x< -4?1.65:.86,z);scene.add(l);lanterns.push(l)
 }
 const windows=['lancet','portal','tracery','rose','dormer'].map(key=>{
   const mat=b.ink(key)
   const source=mat.map.image,c=document.createElement('canvas')
   c.width=source.width;c.height=source.height
   const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(source,0,0)
   const pixels=g.getImageData(0,0,c.width,c.height),data=pixels.data
   for(let i=0;i<data.length;i+=4){
     const lit=data[i]>180&&data[i+1]>90&&data[i+2]<145&&data[i]-data[i+2]>112
     if(!lit)data[i]=data[i+1]=data[i+2]=0
   }
   g.putImageData(pixels,0,0)
   mat.emissiveMap=new T.CanvasTexture(c);mat.emissiveMap.name='lamps-'+key
   mat.emissive.set(0xff9a32)
   return mat
 })
 const end=new T.Color()
 let lastSun=-1
 return (hour,renderer)=>{
   const m=lightingAt(hour)
   const mix=(target,j)=>target.setHex(m.a[j]).lerp(end.setHex(m.b[j]),m.t)
   mix(sky.color,1);mix(sky.groundColor,2);sky.intensity=m.ambient
   mix(sun.color,4);sun.intensity=m.key
   if(Math.abs(hour-lastSun)>.075){
     sun.position.set(...m.sun).multiplyScalar(2.4);renderer.shadowMap.needsUpdate=true;lastSun=hour
   }
   for(const l of lanterns){
     l.intensity=(l.position.z>4?.17:l.position.z>2?.187:1)*m.lamps*1.45*mapScale**l.decay
     l.visible=!scene.userData.section&&l.intensity>0
   }
   mix(b.ink('folio').color,10);mix(b.ink('stream').color,11)
   mix(b.ink('shingles').color,12);mix(b.ink('woodcut').color,13)
   b.ink('lantern').emissiveIntensity=m.lamps*1.8
   b.ink('copper').color.set('#ffaf61')
   // Different wings go quiet after curfew. Ease both ends across midnight.
   const late=Math.min(1,Math.max(0,hour>=21?(hour-21)/2:(5.7-hour)/1.5))
   const dim=[.62,.09,.84,.81,0]
   windows.forEach((mat,i)=>{mat.emissiveIntensity=Math.max(0,m.lamps*1.74-(i%3)*.32)*(1-dim[i]*late)})
   renderer.toneMappingExposure=m.exposure
   scene.userData.glow=T.MathUtils.smoothstep(m.lamps,.05,.78)
   return m.label
 }
}
