// Shared setting-out schedule. World coordinates stay identical to the approved exterior.
export const ranges={
 transept:[-4.53,-2.1,5.52,2.17,1.38,.54],
 vestibule:[-4.85,-.64,3.53,1.69,1.35,.24,true]
}
export const towers={
 west:[-8.76,.65,.56,1.92,1.43,8,.51],
 astronomy:[.57,-3.85,.574,2.57,1.89,8,1.01],
 keep:[-4.82,-2.81,1.06,4.11,2.94,12,.26],
 north:[-3.48,-3.61,.48,3.26,2.02,8,.6],
 east:[-2.43,-2.92,.58,2.64,2.08,8,.89],
 raven:[-7.32,-1.77,.58,2.96,1.87,8,.77],
 southwest:[-6.61,-.06,.54,2.22,1.36,8,.44],
 southeast:[-3.1,-.1,.46,2.02,1.45,8,.55]
}
export const bridges={west:[-8.76,.65,-7.4,-1.71,3,1.25,.59],east:[-2.42,-2.66,.64,-3.92,4,1.98,.92]}
export const datum=[ranges.vestibule[0],ranges.transept[1]]
export const metres=([x,z])=>[(x-datum[0])*20,(z-datum[1])*20]
export const drums=Object.fromEntries(Object.entries(towers).map(([id,p])=>[id,{id,at:metres(p),r:p[2]*20,sides:p[5]}]))
export const bridgesAt={3:['west','raven'],6:['east','astronomy']}
export const hallBay=[35.3,.25,38.6,14.2]
export const lift=f=>(f-1)*5
// Room letters retain the old register. The plan is set out from the clock gate, facing north.
const order=[
 'ABDFEHKGICJLMN','AJICBMNDFKGLEH','ACMEIBGDKFHJLN','ABDECHMGIKJLFN',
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
   const [x,w]=[[-36.25,9.5],[-27.25,8.5],[-18.75,8.5]][j]
   bay(j,x,-2.6,w-.01,20.99)
   feed(j,x)
 }
 const turret=(i,k,dx=0,dz=0)=>{
   const {at:[x,z],r}=drums[k],s=(r-2)*1.22
   bay(i,x+dx,z+dz,s,s,k)
 }
 // A wider reading room in the central drum and a separate stair landing.
 bay(3,.6,-21.3,19.4,15.8,'keep')
 turret(4,'raven',0,-2.8);turret(5,'east');turret(6,'north',0,2)
 const stairs={
   S:['中央楼梯',0,1,9,11],
   '@W':['西塔',...drums.west.at,7,7],
   '@A':['天文塔',...drums.astronomy.at,7,7],
   '@R':['拉文克劳',-49.4,13.2,4.8,4.8],
   '@G':['大理石楼梯',-35.2,34,4.6,4.6],
   '@E':['东南塔',35,34,4.4,4.4],
   '@N':['北塔',27.4,-36.1,4.4,4.4]
 }
 for(const [id,[title,x,z,w,d]] of Object.entries(stairs)){
   const special=f===8&&({'@W':'猫头鹰棚屋','@N':'占卜教室','@R':'拉文克劳休息室'})[id]
   put(id,special||title,x,z,w,d,'stair')
   if(f)link(key(id),(f-1)+':'+id,'stairs')
 }
 tie(core,'S');tie('@R',junction(-42));tie(row[4],'@R')
 put('bypass','',10.6,-15.5);tie(junction(10.6),'bypass')
 tie(row[3],'bypass')
 put('bend','',27.4,-15.5);tie('bend',row[5]);tie('bend',row[6]);tie('bend','bypass');tie(row[6],'@N')
 if(bridgesAt[f])tie(f===3?'@W':'@A',f===3?row[4]:row[5],'bridge')
 for(const side of [-1,1]){
   const left=side<0,i=left?7:9
   const high=f>=4
   for(let j=0;j<2;j++){
     const q=side*(14.75+j*13)
     if(high&&j===1){
       const x=25.65+(left?0:19.3)
       bay(i+j,x,.25,19.29,14.2,'upper')
       feed(i+j,x)
     }else{
       const x=high?side*21.25:q
       bay(i+j,x,23.1,high?25.99:12.99,14.4,'court')
       feed(i+j,x)
     }
   }
   const corner=left?11:12,stairs=left?'@G':'@E'
   turret(corner,left?'southwest':'southeast',0,2.6)
   tie(row[corner],stairs)
   put('side'+side,'',side*37,22)
   tie(stairs,'side'+side);tie('side'+side,junction(side*37))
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
   add('office','校长室',8,-27.25/20,-17.8/20,'room',8.4,8,'office')
   link('office',key('M'))
 }
 const aisle=[...spine.entries()].sort((a,b)=>a[0]-b[0])
 for(let i=1;i<aisle.length;i++)tie(aisle[i-1][1],aisle[i][1])
}

// Only the rooms intersected by the east-west cut are visible in this projection.
export const sectionBays=n=>['range','upper','hall'].includes(n.zone)

export const stairTower={'@A':'astronomy','@W':'west','@G':'southwest','@E':'southeast','@R':'raven','@N':'north'}
// Face numbers run clockwise from the south wall. Both ends open only at deck level.
export function bridgeDoor(f,k){
 const pair=bridgesAt[f]
 if(!pair?.includes(k))return -1
 const [x,z]=drums[k].at,[u,v]=drums[pair.find(id=>id!==k)].at
 const sides=drums[k].sides
 return (sides+Math.round(Math.atan2(u-x,v-z)*sides/(2*Math.PI)))%sides
}
