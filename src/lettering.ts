// Pen paths for the three anonymous signatures. The lettering travels with the offline page.
import {english,t} from './language.js'
const glyphs={
 掠:'M1 8L8 7M5 2L5 21L2 19M1 15L8 11M14 1L16 4M9 6L22 5M11 9L20 8L19 13L11 14ZM15 14L15 22L12 20M10 16L7 20M18 16L22 20',
 夺:'M3 6L21 5M12 1Q12 10 2 13M12 6L21 12M4 15L21 14M15 11L15 22L11 20M7 16L10 19',
 夜:'M10 1Q12 2 12 4 M2 7Q10 5 21 5 M8 8Q5 13 1 15 M6 12L5 22 M14 7Q12 12 8 15 M13 10L20 9Q17 17 9 22 M12 13Q14 18 22 21 M15 12L16 13',
 游:'M2 4L4 6 M1 10L3 11 M1 19L5 14 M8 3L10 5 M6 9L13 7 M9 9Q8 17 5 21 M9 12L12 11Q11 21 9 21L8 19 M17 2L14 8 M16 6L22 5 M15 10L21 9L18 13Q20 19 18 22L15 20 M13 16L23 14',
 者:'M5 6L15 5 M11 2L10 10 M2 12Q10 10 22 9 M20 3Q12 13 2 17 M8 15L8 22 M9 14L18 13L17 22 M8 18L16 17 M8 21L17 21',
 巡:'M3 3L6 6 M1 12L6 10L4 17 M1 20Q5 16 9 19Q14 22 23 20 M12 3L9 10L12 16 M17 2L14 9L17 15 M22 2L19 9L22 16',
 人:'M13 2Q11 16 2 21 M12 9Q15 17 22 21',
 守:'M10 2L13 5 M4 6L2 10 M4 7L21 5L19 9 M2 13Q14 11 22 11 M15 8L15 21L11 19 M6 15L9 18',
 林:'M2 9L10 8 M7 3L6 21 M6 10L1 17 M7 11L10 14 M12 9L22 7 M17 2L16 22 M16 9Q14 15 10 18 M17 10Q19 15 23 17'
}

export function signature(el,name){
 el.setAttribute('aria-label',t(name))
 if(english||name!=='掠夺者'){el.innerHTML='<em>'+t(name)+'</em>';return}
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 78 26">'+[...name].map((ch,j)=>'<path transform="translate('+(3+j*25)+' '+(j%2?2:1)+') skewX(-5)" d="'+glyphs[ch]+'"/>').join('')+'</svg>'

}
