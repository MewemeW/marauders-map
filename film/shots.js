// Frame-accurate edit at 24 fps. Poses use the atlas survey units, then
// horizontal span, vertical slope and azimuth in radians.
export const fps=24, count=720
export const cues=[
 [0,'羊皮纸上的脚印'],[96,'校地立起'],[210,'过桥'],[286,'登阶'],[370,'钟楼'],
 [419,'城堡剖景'],[491,'烛光礼堂'],[569,'灯火入夜'],[662,'恶作剧完毕']
]
export const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const mix=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p)
export function shot(i){
 if(i>=676)return {card:true}
 const k=cues.findLastIndex(([at])=>i>=at), s=(i-cues[k][0])/fps
 const u=s*fps/((cues[k+1]?.[0]??count)-cues[k][0]),p=.35*u+.65*ease(u)
 switch(k){
 case 0:return {card:true}
 case 1:return {time:.04+s*.735,hour:17.65,
  pose:mix([-1.7,.92,-.2,35,1.57,-.38],[-3.2,2.86,-1.27,21.6,.85,.005],p)}
 case 2:return {time:49.26+s*1.18,hour:18.12,
  pose:mix([.12,.33,2,3.62,1.72,.23],[-1.58,.43,2,2.19,1.36,-.28],u)}
 case 3:return {time:58.45+s*.908,hour:18.23,
  pose:mix([-4.69,.095,1.82,2.22,1.76,-.25],[-4.85,.927,.59,1.89,1.18,.09],u)}
 case 4:return {time:62+s,hour:18.25+.751*ease(u),
  pose:mix([-4.85,2.67,.5,3.95,.37,.28],[-4.85,3.29,.51,2.28,.13,.015],p)}
 case 5:return {time:64+s,hour:19.001,room:'vista',fold:.045+s*.94,
  pose:mix([-.16,1.12,0,20.8,.76,-.27],[.3,1.51,-.03,16.85,.42,.028],p)}
 case 6:return {time:67+s,hour:19.3,room:'1:T',
  pose:mix([-.317,.28,0,1.13,.41,-.43],[.154,.45,0,1.53,.28,-.21],p)}
 case 7:case 8:{
  const v=ease((i-569)/99)
  return {time:5+(i-569)/fps,hour:19.3+2.31*ease((i-569)/80),
   pose:mix([-4.12,3.18,-1.66,18.6,.68,.23],[-.39,.52,.22,49.9,1.29,-.064],v)}
 }
 }
}
