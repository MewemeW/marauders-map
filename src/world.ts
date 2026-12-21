import * as T from 'three'
import {bank} from './bank'
import {architecture} from './architecture'
import {printAssets} from './print'
import {landscape} from './landscape'
import {woods} from './woods'
import {grounds} from './grounds'
import {folds} from './motion'
import {footsteps} from './footprints'
import {light} from './light'
export function world(){
 const scene=new T.Scene(),b=bank(scene),hinges=folds()
 const buildings=architecture(b,printAssets(b),hinges)
 grounds(scene,b,hinges)
 buildings.castle();buildings.hut()
 landscape(b,hinges)
 woods(b,hinges)
 b.assemble()
 const step=footsteps(scene,b),illuminate=light(scene,b)
 function update(t,secret,follow,cam,hour){
   const state=step(t,secret>.7)
   const dirty=hinges.update(t,secret,follow?state.point:null,cam)
   if(buildings.clock(hour)||dirty)b.update()
   return {...state,dirty}
 }
 return {scene,update,illuminate}
}
