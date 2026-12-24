import {PI,cut,random,texture} from './bank'
import {english,t,onLanguageChange} from './language.js'
import {join,ivory,wood,inkBlue,honey,spruce,signs,pattern,line,star} from './district'
import {places} from './site.js'

const timber='#603624',brick='#aa5533'
const shops=[
 ['sweets',1.61,1.19,1.06,'#33816f','#be3942','#ffd5a5'],
 ['pub',1.81,1.41,1.0,'#8b3121','#cc9244','#e7c391'],
 ['inn',1.47,1.14,1.07,'#464738','#843c29','#cab483']
] as const
// Side streets continue past the shop row. Width, eave, depth, yaw and
// ridge direction are independent so the main path stays open to the station.
const cottages=[
 [8.34,8.52,1.08,1.07,.87,.23,1],[8.86,7.36,1.29,1.16,.84,-.12,0],
 [10.23,7.38,.91,1.34,.88,.08,1],[11.35,7.02,.88,1.35,.83,.16,1],
 [12.64,7.0,1.14,1.09,.87,-.08,0],[13.75,7.96,.83,1.36,.82,.15,1],
 [14.98,8.03,1.16,1.19,.96,-.17,0],[15.58,9.23,.91,.81,.83,-.26,1],
 [8.29,10.93,1.03,.78,.82,-.25,1],[9.49,11.45,.94,.68,.78,-.17,0],
 [12.88,11.82,1.35,.73,.84,.15,0],[14.26,11.72,1.02,.68,.83,.23,0],
 [15.42,11.04,.74,.68,.69,.29,1]
]
export function village(b,folds){
 const slate=b.shape('slate face'),tiles=b.ink('shingles')
 const roofColours=['#e4e2ff','#fdaf79','#81bec0','#e9f7ed','#f0a575']
 const plaza=pattern(b,'setts',512,256,(g,w,h)=>{
   const r=random(473)
   g.fillStyle='#a57547';g.fillRect(0,0,w,h)
   for(let i=0;i<20;i++)for(let j=-1;j<24;j++){
     g.fillStyle=['#e0bb86','#f3cf95','#f9daa3','#e7ba83','#dab17c'][Math.floor(r()*5)]
     g.beginPath();g.roundRect(j*22+(i%2)*11,i*13,21.5,12.5,3);g.fill()
   }
 })
 const paving=b.shape('market square',()=>cut([[-3.45,.49],[-2.63,1.13],[-.27,1.49],[1.68,1.04],[2.43,.67],[3.77,.54],[4.07,.04],[3.38,-.61],[1.16,-.96],[.39,-1.36],[-1.26,-1.28],[-1.72,-.85],[-3.38,-.53]],.023))
 b.add(paving,plaza,null,11.52,.018,10.17,1,1,1,0,-PI/2)
 const walls=pattern(b,'half timber',256,256,g=>{
   g.fillStyle='#ffedc3';g.fillRect(0,0,256,256)
   for(let i=0;i<8;i++)for(let j=-1;j<5;j++){
     g.strokeStyle='#ac6b454a';g.lineWidth=1.5;g.strokeRect(64*j+(i%2)*32,32*i,64,32)
   }
   for(const x of [5,62,194,251])line(g,wood,9,x,0,x,256)
   for(const y of [5,87,242])line(g,wood,11,0,y,256,y)
   line(g,wood,8,0,85,61,0,128,81,192,0,256,85)
 })
 function roof(p,w,d,y,rise,tint,front=false){
   const run=(front?w:d)*.5+.08,length=(front?d:w)+.19
   const l=Math.hypot(run,rise),theta=Math.atan2(run,rise)
   for(let s of signs){
     p.piece(slate,tiles,tint,front?s*run*.5:0,y+rise*.5,front?0:s*run*.5,length,l,.91,front?s*PI/2:s<0?PI:0,-theta)
     p.face('roof fold',ivory,front?0:s*w/2,y,front?s*d/2:0,2*run,rise,front?0:PI/2)
     p.box(ivory,front?s*run:0,y,front?0:s*run,front?.053:length,.045,front?length:.053)
     if(front){
       p.box(timber,s*run*.5,y+rise*.5,d*.5+.048,l,.059,.05,0,0,-s*(PI/2-theta))
       p.box(timber,s*.126,y+.125,d*.5+.039,.042,.36,.041,0,0,-s*.78)
     }
   }
   p.box(honey,0,y+rise,0,front?.049:length,.044,front?length:.049)
   if(front)p.box(wood,0,y+rise*.45,d*.5+.042,.055,rise*.94,.052)
 }
 function chimney(p,x,y,z,n=1){
   p.box(brick,x,y-.14,z,.163,.72,.176)
   p.box(wood,x,y+.14,z,.197,.055,.21)
   p.box(ivory,x,y+.2,z,.206,.06,.219)
   for(let i=0;i<n;i++)p.box(wood,x+(i-(n-1)/2)*.096,y+.29,z,.076,.129,.089)
 }
 function dormer(p,x,y,z,size,col){
   p.piece(b.shape('gable'),b.ink('dormer'),null,x,y,z,size,size*1.46,1.13)
   for(let s of signs)p.box(col,x+s*size*.273,y+size*1.18,z-.09,size*.91,.039,.31,0,0,-s*.9)
   p.box(ivory,x,y,z,size+.04,.041,.1)
 }
 function shell(p,w,h,d,wash){
   p.piece(b.box,walls,wash,0,h/2,0,w,h,d)
   p.box(wood,0,.088,0,w+.075,.17,d+.066)
   p.box(wood,0,h-.02,0,w+.095,.113,d+.086)
   for(let s of signs)p.print('dormer',s*(w+.018)/2,h*.51,0,.366*d,h*.76,.041,s*PI/2)
 }
 for(const [i,[x,z,w,h,d,yaw,front]] of cottages.entries()){
   const p=join(b,folds.create(x,0,z,1.04+.056*i),x,z,yaw)
   const rise=(front?w:d)*(.54+(i%4)*.097)
   const wash=['#fff3cf','#e7c495','#ffb994','#dfefeb'][i%4]
   const trim=[spruce,brick,inkBlue,'#77372c'][i%4]
   shell(p,w,h,d,wash)
   roof(p,w,d,h,rise,roofColours[i%5],!!front)
   chimney(p,(front?-.21:.26)*w,h+rise*.91,-d*.16,i%2+1)
   p.print('portal',-.18*w,.38*h,d*.5+.025,w*.354,h*.76,.06)
   p.print('dormer',.211*w,.47*h,d*.5+.022,.325*w,h*.71,.065)
   p.box(trim,.215*w,.255*h,d*.5+.077,.375*w,.083,.125)
   for(let s of signs)p.box(trim,(.21+s*.171)*w,h*.462,d*.5+.062,.052,h*.342,.051)
   if(!front)dormer(p,-.158*w,h+.054,d*.462,.259,trim)
   else p.piece(b.shape('roundel'),b.ink('rose'),null,0,h+.088,d*.5+.08,.221,.221,.66)
   if(i===3){
     // The high ridge carries an open bell lantern, visible above the inns.
     p.box(wood,0,h+rise,0,.525,.154,.52)
     for(let s of signs)for(let k of signs)p.box(ivory,.164*s,h+rise+.22,.164*k,.041,.42,.041)
     p.print('lantern',0,h+rise+.205,0,.202,.232,.201)
     for(let j=0;j<4;j++){
       const a=j*PI/2
       p.face('roof fold',inkBlue,.31*Math.sin(a),h+rise+.4,.31*Math.cos(a),.62,.618,a,-.525)
     }
     p.box(honey,0,h+rise+1,0,.039,.29,.039)
     p.face('swallowtail',brick,0,h+rise+1,0,.29,.135)
   }
 }
 for(const [i,[id,w,h,d,trim,accent,wash]] of shops.entries()){
   const [title,x,z]=places[id],p=join(b,folds.create(x,0,z-d/2,1.11+i*.19),x,z-d/2)
   const f=d*.5,rise=i===1?.938:.708
   shell(p,w,h,d,wash)
   roof(p,w,d,h,rise,roofColours[i+1])
   chimney(p,w*.339,h+rise*.968,-.131,2)
   if(i===1)chimney(p,-w*.391,h+rise*.91,-.091)
   for(let k=-1;k<=1;k++){
     if(!k&&i!==1)continue
     dormer(p,k*w*.289,h+.057,f*.86,k===0?.408:.312,trim)
   }
   const shop=b.ink('placard '+title,()=>({map:texture(title,384,80,g=>{
     g.fillStyle=trim;g.fillRect(0,0,384,80)
     g.strokeStyle=honey;g.lineWidth=4;g.strokeRect(5,5,374,70)
     g.fillStyle=ivory;g.font=english?'bold 36px Georgia':'bold 51px Songti SC'
     g.textAlign='center';g.fillText(t(title),192,english?53:58,307)
     for(let x of [22,362])star(g,x,40,10,honey)
   },15,onLanguageChange)}))
   p.print('portal',0,h*.393,f+.022,w*.276,.776*h,.077)
   p.box(wood,0,.049,f+.114,.53,.092,.263)
   p.box(trim,0,h*.875,f+.05,w,.271,.11)
   p.piece(b.box,shop,null,0,h*.882,f+.118,w*.84,.268,.043)
   for(let s of signs){
     p.box(trim,s*(w*.5-.033),h/2,f+.025,.092,h,.102)
     const cx=s*w*.303
     p.box(trim,cx,h*.39,f+.09,w*.305,h*.619,.17)
     p.print(i===1?'lancet':'tracery',cx,h*.414,f+.19,w*.269,h*.518,.047)
     p.box(accent,cx,.153,f+.127,w*.321,.095,.271)
     p.box(wood,cx,h*.692,f+.158,w*.321,.047,.34)
     if(i===0){
       for(let k=-2;k<=2;k++){
         p.box(k%2?ivory:accent,cx+.105*k,h*.683,f+.24,.107,.04,.33,0,.375)
         p.box(k%2?ivory:accent,cx+.105*k,h*.599,f+.391,.107,.104,.026)
       }
     }else if(i===2){
       for(let k of signs)p.box(wood,cx+.116*k,.48,f+.219,.048,.55,.039,0,0,.18)
     }
     p.lamp(s*.251,h*.552,f+.162,.075)
   }
   if(i===1){
     // Three tied brooms fan out above the ridge-facing sign.
     for(let k=-1;k<=1;k++){
       p.box(wood,k*.096,h+.328,f+.034,.033,.508,.036,0,0,-k*.46)
       p.face('roof fold',honey,k*.207,h+.508,f+.041,.159,.228,0,0,-k*.46)
     }
   }
 }
 // A handcart at the edge of the square, with two spoked card wheels.
 const cart=join(b,folds.create(10.33,.02,10.62,1.51),10.33,10.62,.32)
 cart.box(wood,0,.192,0,.56,.066,.354)
 for(const s of signs){
   cart.box(wood,-.41,.19,s*.119,.413,.043,.043,0,0,-.22)
   for(let i=0;i<2;i++)cart.box(i?wood:brick,0,.245+i*.074,.16*s,.576,.068,.041)
   cart.piece(b.shape('goal ring'),b.paper,wood,.04,.194,s*.217,.91,.91,.91)
   for(let k=0;k<4;k++)cart.box(honey,.04,.194,s*.217,.31,.023,.03,0,0,k*PI/4)
   cart.box(wood,.04,.194,s*.224,.056,.056,.056)
 }
 for(let k=-1;k<=1;k++)for(let j of signs)cart.box(k===j?brick:honey,k*.145,.333,j*.071,.129,.122,.103,0,.35,k*.38)
 // The outlying boarded shack is kept at its passage landing.
 const [,sx,sz]=places.shack
 for(let i=0;i<2;i++){
   const p=join(b,folds.create(sx,0,sz-.49,1.35),sx+i*.804,sz-.512+i*.18,i?-.13:.058)
   const w=i?.74:1.29,h=i?.83:1.48,d=i?.76:1
   shell(p,w,h,d,'#ac9f88')
   roof(p,w,d,h,i?.51:1.04,'#9d997d',!i)
   p.print('portal',0,h*.405,d*.5+.036,w*.43,h*.79,.051)
   for(let s of signs)p.box(wood,0,h*(.429+.14*s),d*.5+.089,w*.585,.092,.048,0,0,s*.32)
   if(!i)chimney(p,-.285,2.26,-.183)
 }
 // The market edges leave the paths to all three signs unobstructed.
 for(let [i,[x,z,a]] of [[8.36,9.54,.21],[11.89,10.93,-.204],[14.91,10.46,-.13]].entries()){
   const p=join(b,folds.create(x,0,z,1.32+i*.109),x,z,a)
   const col=[brick,spruce,'#b07526'][i]
   p.box(wood,0,.134,0,.817,.253,.386)
   for(const s of signs)p.box(wood,s*.365,.327,0,.041,.651,.042)
   for(let k=-3;k<=3;k++){
     for(let s of signs)p.box(k%2?col:ivory,k*.13,.632,s*.157,.131,.042,.37,0,s*.536)
     p.box(k%2?col:ivory,k*.13,.492,.313,.13,.122,.038)
     p.box(k%3?honey:brick,k*.106,.302,.055,.091,.093,.122,.29,0,.25)
   }
 }
 for(const [x,z] of [[8.89,9.69],[10.9,9.5],[13.32,9.67],[15.18,10.31],[10.22,11.22],[12.42,11.21]]){
   const p=join(b,folds.create(x,0,z,1.4),x,z)
   p.box(inkBlue,0,.374,0,.047,.741,.05)
   p.box(wood,0,.133,0,.118,.264,.118)
   p.lamp(0,.808,0,.102)
 }
 for(const [x,z,w,a] of [[8.45,12.04,1.49,-.16],[13.44,12.53,2.42,.1],[15.52,10.55,.78,.17],[7.71,9.21,1.26,1.34]]){
   const p=join(b,folds.create(x,0,z,1.36),x,z,a)
   for(let y of [.128,.237])p.box('#ac6c42',0,y,0,w,.051,.035)
   const n=Math.round(w/.194)
   for(let j=0;j<=n;j++)p.box(wood,w*(j/n-.5),.167,0,.053,.337,.058)
   for(let s of signs)p.piece(b.shape('flowering hedge'),b.ink('floral block'),null,s*w*.245,.025,.085,w*.46,.301,1.21)
 }
}
