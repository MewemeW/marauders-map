import * as T from 'three'
export function render(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.LinearToneMapping
 renderer.setClearColor(0xd9b780)
 document.body.prepend(renderer.domElement)
 function size(){
   renderer.setPixelRatio(Math.min(devicePixelRatio,2))
   renderer.setSize(innerWidth,innerHeight)
 }
 size()
 return {renderer,size,paint(scene,camera,dirty){
    if(dirty)renderer.shadowMap.needsUpdate=true
    renderer.render(scene,camera)
 }}
}
