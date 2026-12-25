import {mapScale} from './scale.js'
import {rooms} from './rooms'
import {campus} from './campus'
import {magic} from './magic'
import * as T from 'three'
import {bank} from './bank'
import {architecture} from './architecture'
import {printAssets} from './print'
import {landscape} from './landscape'
import {woods} from './woods'
import {hollow} from './hollow'
import {grounds} from './grounds'
import {folds} from './motion'
import {footsteps} from './footprints'
import {light} from './light'
export function world(){
 const scene=new T.Scene(),b=bank(scene),hinges=folds()
 scene.scale.setScalar(mapScale)
 const buildings=architecture(b,printAssets(b),hinges)
 grounds(scene,b,hinges)
 buildings.castle();b.inset(4.34,0,8.1,0,.48,buildings.hut)
 landscape(b,hinges)
 woods(b,hinges)
 campus(b,hinges)
 hollow(b,hinges)
 b.assemble()
 const atmosphere=magic(scene,b)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const step=footsteps(scene,b),illuminate=light(scene,b)
 const outside=scene.children.filter(o=>o.isMesh),tray=rooms(scene,b)
 let indoors=false
 function update(t,secret,follow,cam,hour,floor=-1,focus='',prop='',sailing=0,chess=null){
   const switched=tray(floor,focus,scene.userData.glow,hour,prop)
   if(indoors!==(floor>=0)){
     indoors=floor>=0
     for(const o of outside)o.visible=!indoors
   }
   if(indoors){
     const played=focus==='trial2'&&scene.getObjectByName('castle section').userData.playPawn?.(chess?.[0]??0,chess?.[1]??0)
     return {point:null,dirty:switched||!!played}
   }

   const state=step(t,secret>.7)
   const dirty=hinges.update(t,secret,follow?state.point:null,cam,sailing)
   if(buildings.clock(hour)||dirty)b.update()
   const ambient=atmosphere(reduced.matches&&t>=3?4:t,scene.userData.glow)
   return {...state,dirty:dirty||switched,ambient}
 }
 return {scene,update,illuminate}
}
