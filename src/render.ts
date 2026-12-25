import * as T from 'three'
import {macro} from './post'
export function render(){
 const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.setClearColor(0xd9b780)
 renderer.info.autoReset=false
 document.body.prepend(renderer.domElement)
 const lens=macro(renderer)
 function size(){
   renderer.setPixelRatio(Math.min(devicePixelRatio,2))
   renderer.setSize(innerWidth,innerHeight)
   lens.resize()
 }
 size()
 return {renderer,size,samples:lens.samples,paint(scene,camera,dirty){
    renderer.info.reset()
    if(dirty)renderer.shadowMap.needsUpdate=true
    lens.draw(scene,camera)
 }}
}
