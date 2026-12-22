// Metres from the clock gate. Shell, rooms, bridge decks and camera share this survey.
export const heights=[-6,0,8,15,22,30,41,48,55,64]
export const lift=f=>heights[f]
export const rise=f=>lift(f+1)-lift(f)
export const ranges={
 transept:[-5.05,-2.1,6.08,1.67,1.38,.54],
 vestibule:[-4.85,-.71,4.45,3.18,1.32,.24,true],
 westWing:[-7.05,-2.29,2.08,1.725,1.17,.54],
 northWing:[-7.05,-3.51,2.08,2.925,1.31,.56],
 library:[-2.99,-3.12,1.99,2.87,1.12,.73],
 refectory:[-3.085,-2.0875,1.98,.77,.93,.65]
}
export const datum=[ranges.vestibule[0],ranges.transept[1]]
export const metres=([x,z])=>[(x-datum[0])*20,(z-datum[1])*20]
const survey={
 west:[-121,-4,12.6,65,29,8,.51,.58],
 astronomy:[129,-51,14.4,72,39,8,1.01,1.37],
 keep:[.6,-14.2,21.2,85,53,12,.26,1.14],
 north:[22,-48,12,70,37,8,.6,1.14],
 east:[52,-43,13,65,34,8,.89,1.14],
 raven:[-78,4,13,73,33,8,.77,1.08],
 southwest:[-46,39,11.6,65,28,8,.44,.81],
 southeast:[44,39,11,65,27,8,.55,.81]
}
export const drums=Object.fromEntries(Object.entries(survey).map(([id,[x,z,r,top,spire,sides]])=>[id,{id,at:[x,z],r,top,spire,sides}]))
export const towers=Object.fromEntries(Object.entries(survey).map(([k,[x,z,r,top,spire,n,t,base]])=>[k,[datum[0]+x/20,datum[1]+z/20,r/20,.81+top/20-base,spire/20,n,t]]))
export const bridgesAt={3:['west','raven'],6:['east','astronomy']}
const deck=(f,n,t)=>[...bridgesAt[f].flatMap(k=>towers[k].slice(0,2)),n,.81+lift(f)/20,t]
export const bridges={west:deck(3,3,.59),east:deck(6,5,.92)}
export const hallBay=[35.3,.25,38.6,14.2]
export const lofts=[['office','校长室','keep',74,'M'],['lionBed','格兰芬多宿舍','keep',64,'K'],['eagleBed','拉文克劳宿舍','raven',64,'D']]
// Room letters retain the old register. The plan is set out from the clock gate, facing north.
const order=[
 'ABDFEHJCIGKLMN','AJICBMNDFKGLEH','ACMEIBGDKFHJLN','ABDECHMGIKJLFN',
 'ABICDMEFGHJKLN','BDCAIMNHKEJLGF','BCMELHDGAFIJKN','ABMCNIDGHEJKLF','AMIKDNECFHJLBG'
]
export function layOut(f,add,link){
 const key=k=>f+':'+k
 const put=(k,name,x,z,w=0,d=0,kind='',zone='')=>add(key(k),name,f,x/20,z/20,kind,w,d,zone)
 const tie=(a,b,type='')=>link(key(a),key(b),type)
 const row=order[f]
 if(new Set(row).size!==14)throw Error('Incomplete register '+f)
 const bay=(i,x,z,w,d,zone='range')=>put(row[i],null,x,z,w,d,'room',zone)
 // The rear gallery lands on the central stair. A side aisle reaches the north and east drums.
 const spine=new Map()
 function junction(x){
   if(!spine.has(x)){
     const id='aisle'+x
     spine.set(x,id);put(id,'',x,11)
   }
   return spine.get(x)
 }
 const core=junction(0)
 const feed=(i,x)=>tie(row[i],junction(x))
 for(let j=0;j<3;j++){
   const x=-57+13*j
   bay(j,x,f>=6?-25:-2.6,12.99,20.99,f>=6?'northWing':'range')
   if(f<6)feed(j,x)
   else{
     put('back'+j,'',x,-12)
     tie(row[j],'back'+j)
     if(j)tie('back'+j,'back'+(j-1))
     if(j===2){put('return','',-23,-12);tie('return','back2');tie('return',junction(-23))}
   }
 }
 const turret=(i,k,dx=0,dz=0)=>{
   const {at:[x,z],r}=drums[k],s=(r-2)*1.22
   bay(i,x+dx,z+dz,s,s,k)
 }
 // A wider reading room in the central drum and a separate stair landing.
 bay(3,.6,-21.3,19.4,15.8,'keep')
 turret(4,'raven',0,-2.8);turret(5,'east');turret(6,'north',0,2)
 const stairs={
   S:['中央楼梯',0,1,24,11.5],
   '@W':['西塔',...drums.west.at,7,7],
   '@A':['天文塔',...drums.astronomy.at,7,7],
   '@R':['拉文克劳',-78,11.4,4.8,4.8],
   '@G':['大理石楼梯',-46,31.6,4.6,4.6],
   '@E':['东南塔',44,31.6,4.4,4.4],
   '@N':['北塔',22,-55.4,4.4,4.4]
 }
 for(const [id,[title,x,z,w,d]] of Object.entries(stairs)){
   const special=f===8&&({'@W':'猫头鹰棚屋','@N':'北塔旋梯','@R':'拉文克劳旋梯'})[id]
   put(id,special||title,x,z,w,d,'stair')
   if(f)link(key(id),(f-1)+':'+id,'stairs')
 }
 tie(core,'S');tie('@R',junction(-68));tie(row[4],'@R')
 put('bypass','',10.6,-15.5);tie(junction(10.6),'bypass')
 tie(row[3],'bypass')
 put('bend','',12.4,-31);put('cross','',36,-31);tie('bend','cross')
 tie('cross',row[5]);tie('bend',row[6]);tie('bend','bypass');tie(row[6],'@N')
 if(bridgesAt[f])tie(f===3?'@W':'@A',f===3?row[4]:row[5],'bridge')
 for(const side of [-1,1]){
   const left=side<0,i=left?7:9
   const high=f>=4
   for(let j=0;j<2;j++){
     const q=side*(16.5+j*16.4)
     if(high&&j===1){
       const x=25.65+(left?0:19.3)
       bay(i+j,x,-20,19.29,14.2,'upper')
       put('north'+side,'',x,-31);tie(i+j===8?row[8]:row[10],'north'+side);tie('north'+side,'cross')
     }else{
       const x=high?side*24.7:q
       bay(i+j,x,23.1,high?32.79:16.39,14.4,'court')
       feed(i+j,x)
     }
   }
   const corner=left?11:12,stairs=left?'@G':'@E'
   turret(corner,left?'southwest':'southeast',0,2.6)
   tie(row[corner],stairs)
   put('side'+side,'',side*44,22)
   tie(stairs,'side'+side);tie('side'+side,junction(side*44))
 }
 // Clock gate and the open entrance nave.
 if(f===2||f===3){
   bay(13,0,43.3,13,6,'loft')
   put('walk','',6.9,40);tie('walk',junction(6.9));tie('walk',row[13])
 }else{
   bay(13,0,30,15.8,29,'gate')
   tie(row[13],core)
 }
 if(f<=1){
   put('T',f?'礼堂':'厨房',...hallBay,'room','hall')
   put('porch','',13.2,.25);tie('porch',junction(13.2));tie('porch','T')
 }
 if(f===1){
   put('z','橡木大门',0,48);put('Z','前庭',0,54)
   tie('z','Z');tie(row[13],'z')
 }
 if(f===4||f===5){
   const id=f===4?'d':'m'
   put(id,f===4?'独眼女巫':'镜后通道',f===4?23:-29,11);spine.set(f===4?23:-29,id)
 }
 if(f===8){
   for(const [id,label,k,level,gate] of lofts){
     const [x,z]=drums[k].at
     add(id,label,8,x/20,z/20,'loft',k==='keep'?27:16,k==='keep'?21:14,k,level)
     if(gate!=='M')link(id,key(gate),'spiral')
   }
   link('office',key('M'))
 }
 const aisle=[...spine.entries()].sort((a,b)=>a[0]-b[0])
 for(let i=1;i<aisle.length;i++)tie(aisle[i-1][1],aisle[i][1])
}

// Only the rooms intersected by the east-west cut are visible in this projection.
export const sectionBays=n=>['range','northWing','upper','hall'].includes(n.zone)

export const stairTower={'@A':'astronomy','@W':'west','@G':'southwest','@E':'southeast','@R':'raven','@N':'north'}
// Face numbers run clockwise from the south wall. Both ends open only at deck level.
export function bridgeDoor(f,k){
 const pair=bridgesAt[f]
 if(!pair?.includes(k))return -1
 const [x,z]=drums[k].at,[u,v]=drums[pair.find(id=>id!==k)].at
 const sides=drums[k].sides
 return (sides+Math.round(Math.atan2(u-x,v-z)*sides/(2*Math.PI)))%sides
}
