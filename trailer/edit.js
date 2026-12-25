// Times are in seconds on the master edit. A frame is always addressed at 24 Hz.
export const fps=24, duration=60
export const clamp=x=>Math.max(0,Math.min(1,x))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
const blend=(a,b,p)=>a.map((x,i)=>x+(b[i]-x)*p)
export const dialogue=[
 [21.5,22.95,'Is that Hogwarts?'],[23.2,24.25,'Yeah.'],
 [35.4,36.6,'A troll!'],[36.86,38.46,"Where’s Hermione?"],
 [42.75,44.04,'What do you see?'],[44.45,45.93,'My family.'],[51.08,52.95,'Go. I’ll stay.']
]
// Paper-space aim, horizontal field, slope, azimuth.
const campus=[-1.2,1.4,.1,31.5,.96,-.08],near=[-2.45,3.06,-.79,22.6,.89,-.105]
const approach=[-3.1,3.04,-.88,22.47,.83,.134]
export const shots=[
 [0,'Oath'],[3,'Unfold',campus,campus,18],[6,'Hogwarts',near,approach,18],
 [11,'Discover',approach,[-.65,.426,2,2.78,1.6,.13],18],
 [15,'Crossing'],[19.25,'Threshold',[0,.05,2.174,.57,1.36,-.07],[0,.07,1.824,.88,1.07,0],18,'1:H'],
 [490/24,'Silence'],
 [494/24,'Lake',[-13.8,.17,7.58,7.26,1.04,-.43],[-9.8,.77,6.96,9.2,.67,-.19],19.4],
 [23.5,'First sight',[-6.75,3.2,-.83,19.7,.61,-.34],[-5,3.35,-1.62,19.8,.58,-.19],19.4],
 [25,'Great Hall',[-.36,.3,0,1.33,.42,-.51],[.13,.51,0,1.57,.3,-.14],18.4,'1:T'],
 [27,'Glass',[-8.94,.61,-9.92,8.57,.99,-.52],[-8.34,.71,-9.61,8.16,.88,-.37],14],
 [29,'Pitch',[-17.48,1.07,-5.69,13.42,1.02,-.16],[-16.89,1.15,-5.62,13.23,.88,.22],15],
 [31,'Library',[-.31,.28,0,1.26,.5,-.31],[.23,.32,0,1.53,.52,-.14],17,'5:A'],
 [33,'Firelight',[-.05,.16,0,.82,.53,-.3],[0,.13,-.015,.61,.44,-.03],19,'8:K'],
 [35,'Halloween',[.17,.6,.07,1.74,.29,.15],[-.14,.45,.068,1.19,.21,-.22],19.6,'1:T','pumpkins'],
 [38,'Stairs',[-.14,.19,.19,1.1,.29,-.38],[.14,.33,.17,.87,.28,-.19],21,'1:S'],
 [39.5,'Potions',[.07,.16,0,.81,.83,.15],[-.07,.11,0,.71,.72,-.22],18.66,'0:A'],
 [41,'Christmas',[-.51,.3,.05,1.28,.43,.09],[-.577,.29,.03,1.05,.34,.12],18.4,'1:T','tree'],
 [41.75,'Presents',[.01,.08,.07,.87,.78,-.17],[0,.091,.115,.697,.67,.025],18.1,'lionBed','presents'],
 [42.5,'Mirror',[-.035,.146,1.48,.94,.74,-.38],[0,.134,1.34,.621,.38,-.04],21,'5:F','5:F'],
 [46,'Forest',[10.3,.67,-10.3,5.83,.89,-.093],[10.42,.71,-10.3,4.17,.77,-.02],19.6],
 [47.5,'Bridge',[.21,3.47,-3.53,11.7,.72,.37],[.76,3.81,-3.89,10.64,.54,.08],21.45],
 [49,'Passage',[2.84,.013,4.1,4.51,1.54,-.31],[2.95,-.12,4.05,3.28,1.71,.15],19.24],
 [50,'Keys',[-2.04,.185,-1,.619,.51,-.4],[-1.93,.168,-1,.365,.24,.14],19,'trial1'],
 [51,'Chess',[-.66,.056,-1,.91,1.45,.19],[-.66,.044,-.99,.593,1.16,-.25],19.12,'trial2'],
 [53,'Fall',[-.68,.051,-.997,.332,.83,-.4],[-.68,.051,-.99,.265,.71,-.29],19.12,'trial2'],
 [53.708333333333,'Run',[0,.04,2.19,.54,1.48,-.22],[0,.043,1.78,.52,1.4,.1],19.13,'1:H'],
 [54.416666666666,'Stone',[3.3,.094,-.972,.396,.19,.15],[3.3,.071,-.96,.224,.11,0],19.8,'trial5','trial5'],
 [55,'Welcome']
]
export function shot(frame){
 const t=frame/24,k=shots.findLastIndex(([s])=>t>=s)
 const [start,name,a,b,hour,id,prop]=shots[k],end=shots[k+1]?.[0]??60
 const u=clamp((t-start)/(end-start)),p=u*.6+ease(u)*.4
 if(name==='Crossing'){
   const walk=50.24+11.38*clamp((t-15)/4.13)
   return {name,u,time:walk,hour:18,follow:true}
 }
 if(!a)return {name,u}
 let pose=blend(a,b,p),time=t-3
 if(name==='Unfold'){time=t-3;pose=blend(a,near,ease((t-5)/1))}
 if(name==='Hogwarts')time=3+(t-6)
 if(name==='Discover'){
   const r=ease(u)
   pose=blend(a,b,r)
   pose[3]=a[3]*(b[3]/a[3])**r
   time=50.24
 }
 const sailing=name==='Lake'?.07+.76*u:name==='First sight'?.83+.17*u:0
 const secret=name==='Passage'?ease(u*1.7):0
 return {name,u,pose,time,hour,id,prop,sailing,secret}
}
