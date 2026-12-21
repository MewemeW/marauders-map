import {createHash} from 'node:crypto'
import fs from 'node:fs'
export const digest=data=>createHash('sha256').update(data).digest('hex')
export function review(r,old={}){
 const errors=[...r.invalid], warnings=[], delta={}
 for(const t of r.textures){
   if(![t.width,t.height].every(n=>Number.isInteger(n)&&n>0&&n<=(r.maxTexture||16384))) errors.push('Invalid texture '+JSON.stringify(t))
   else if(Math.max(t.width,t.height)>4096) warnings.push('Large texture '+t.name)
 }
 if(r.freeMB<r.requiredMB) errors.push('Insufficient space')
 if(r.duplicates) warnings.push('Duplicate meshes '+r.duplicates)
 if(r.heavy?.length) warnings.push('Review modifiers '+r.heavy)
 if(r.uncached?.length) warnings.push('Uncached simulation '+r.uncached)
 for(const [k,n] of Object.entries(r)){
   if(typeof n!=='number') continue
   if(!Number.isFinite(n)||n<0) errors.push('Invalid metric '+k)
   if(typeof old[k]!=='number') continue
   delta[k]=+(n-old[k]).toFixed(3)
   if(/Fps$|^fps$/.test(k)&&n<old[k]*.8)warnings.push(k+' decreased')
   if(/^(instances|freeMB|openingFps|followFps|maxTexture|availableMB|deviceMB|fps|cachedFrames)$/.test(k))continue
   const noisy=/Ms|heap|rss/i.test(k)
   if(n>old[k]*(noisy?1.4:1.2)&&delta[k]>(noisy?2:0))warnings.push(k+' '+old[k]+' → '+n)
 }
 return {errors,warnings,delta}
}
export function pending(frames){
 return frames.flatMap(({file,hash},i)=>hash&&fs.existsSync(file)&&digest(fs.readFileSync(file))===hash?[]:[i])
}
