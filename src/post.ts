import {moods} from './light'
export function grade(name){
 const m=moods[name]
 for(const k of ['tone','base','shade','skyline'])document.documentElement.style.setProperty('--'+k,m[k])
 document.body.dataset.look=name
}
