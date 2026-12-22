import {places,walks,coord} from './site.js'
import {chinese,levels,plans,shafts} from './plans.js'
export const titles=levels.map((s,i)=>['B1','G','1F','2F','3F','4F','5F','6F','7F'][i]+' · '+s).concat('夹页 · 地底秘室')
export const nodes={},links={},edges=[]
function node(id,title,f,x,z,kind=''){
 if(nodes[id])throw Error('Duplicate '+id)
 nodes[id]={id,title,f,x,z,kind};links[id]=[]
}
function link(a,b,kind=''){
 if(!nodes[a]||!nodes[b])throw Error(a+' / '+b)
 links[a].push([b,kind]);links[b].push([a,kind]);edges.push([nodes[a],nodes[b],kind])
}
for(const [id,[name,x,z]] of Object.entries(places))node(id,name,-1,x,z,'land')
for(const walk of walks){
 let prev
 for(const p of walk){
   const id=String(p)
   if(!nodes[id])node(id,'',-1,...coord(p))
   if(prev)link(prev,id)
   prev=id
 }
}
link('lake','dock','boat')
for(const [f,plan] of plans.entries()){
 const key=k=>f+':'+k
 const add=(k,name,[x,z],type)=>node(key(k),name,f,(x-800)/200,(z-510)/175,type)
 plan.rooms.forEach((pt,i)=>add(String.fromCharCode(i+65),chinese[f][i],pt,'room'))
 for(const [k,p] of Object.entries(plan.pts)){
   const shaft=shafts.find(s=>'@'+s[0]===k)
   let title=shaft?.[4]||({S:'中央楼梯',T:f?'礼堂':'厨房',z:'橡木大门',Z:'前庭'})[k]||''
   if(f===8)title=({'@W':'猫头鹰棚屋','@N':'占卜教室','@R':'拉文克劳休息室'})[k]||title
   if(f===4&&k==='d')title='独眼女巫'
   if(f===5&&k==='m')title='镜后通道'
   add(k,title,p,shaft||k==='S'?'stair':k==='T'?'room':'')
   if(f&&(shaft||k==='S'))link(key(k),(f-1)+':'+k,'stairs')
 }
 for(const path of plan.paths.split(';')){
   const ids=path.split(' ').map(key)
   for(let i=1;i<ids.length;i++)link(ids[i-1],ids[i])
 }
}
link('1:z','castle','door')
node('office','校长室',8,3.44,.55,'room');link('8:M','office')
node('chamber','密室',9,2.4,1,'room');node('pipe','蛇纹水池',9,-2.4,1,'room')
link('3:H','pipe','secret');link('pipe','chamber')
const trials=['魔鬼网','飞钥匙室','巨型棋盘','巨怪室','魔药谜题','厄里斯魔镜']
trials.forEach((t,i)=>{
 node('trial'+i,t,9,i*1.32-3.3,-1,'room')
 link(i?'trial'+(i-1):'4:E','trial'+i,i?'':'secret')
})
link('4:d','sweets','secret');link('willow','shack','secret');link('8:G','inn','late')
export const passages=[
 ['4:d','sweets','独眼女巫 → 蜂蜜公爵地窖','城堡 3F · 中译四楼'],
 ['willow','shack','打人柳 → 尖叫棚屋','掀起树根下的翻板'],
 ['3:H','chamber','桃金娘盥洗室 → 密室','蛇纹水池下的管道'],
 ['4:E','trial5','禁廊活板门 → 魔镜','第一学年 · 六道关卡'],
 ['8:G','inn','有求必应屋 → 猪头酒吧','后期开放 · 仅在夹页标记'],
 ['5:m',null,'镜后通道 · 已坍塌','止于入口 · 另四条去村庄的路端点未明']
]
export function path(a,b,allow=false){
 const q=new Set([a]),d={[a]:0},prev={}
 while(q.size){
   let u
   for(const id of q)if(!u||d[id]<d[u])u=id
   if(u===b){const route=[];while(u){route.unshift(nodes[u]);u=prev[u]}return route}
   q.delete(u)
   for(const [id,type] of links[u]){
     if(!allow&&['secret','late'].includes(type))continue
     const p=nodes[u],v=nodes[id]
     const n=d[u]+(p.f===v.f?Math.hypot(p.x-v.x,p.z-v.z):.4)
     if(n<(d[id]??Infinity)){prev[id]=u;d[id]=n;q.add(id)}
   }
 }
 return []
}

// Local offsets for the thickness of the walls on the paper model.
for(const [id,[x,z]] of Object.entries({
 '0:J':[2.44,-.05],'1:B':[-1.47,-1.47],'1:C':[1.47,-1.44],'1:M':[3.41,-.85],
 '1:G':[2.94,1.08],'2:C':[1.03,-1.72],'2:G':[1.04,1.72],'3:K':[-.88,.46],
 '4:B':[-1.06,-1.65],'6:F':[-.81,1.58],'7:C':[.41,-1.43],'7:L':[.54,.85],
 '8:E':[-2.46,1.55],'8:L':[-1.44,1.01],'8:N':[1.91,.55]
}))Object.assign(nodes[id],{x,z})
export function footprint(n){
 if(n.kind==='stair')return [.48,.5]
 if(n.id.endsWith(':T'))return [1.98,.76]
 return [n.id==='chamber'?1.99:.87,.72]
}
