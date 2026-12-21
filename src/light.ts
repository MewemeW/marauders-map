import * as T from 'three'
export const moods={
 dusk:{sky:0xffead7,bounce:0xf5b68b,ambient:1.32,key:0xffddae,strength:2.31,exposure:1.03,shade:'#752f1331',tone:'#5a2819',base:'#f5dfb6',skyline:'#a97742'},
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
   l.position.set(x,z>4?-.21:.79,z);scene.add(l);lanterns.push(l)
 }
 return (name,renderer)=>{
   const m=moods[name]
   sky.color.set(m.sky);sky.groundColor.set(m.bounce);sky.intensity=m.ambient
   sun.color.set(m.key);sun.intensity=m.strength
   sun.position.set(-11,name==='day'?22:13,name==='moon'?-5:7)
   for(const l of lanterns)l.intensity=name==='moon'?3.3:name==='day'?0:.68
   for(const key of ['lancet','portal']){
     const mat=b.ink(key)
     mat.emissiveMap=mat.map;mat.emissive.set(name==='moon'?0x47240a:0x120a02)
   }
   renderer.shadowMap.needsUpdate=true
   renderer.toneMappingExposure=m.exposure
 }
}
