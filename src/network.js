import {places,walks,coord} from './site.js'
import {layOut} from './keep.js'
import {chinese,levels} from './plans.js'
export const titles=levels.map((s,i)=>['B1','G','1F','2F','3F','4F','5F','6F','7F'][i]+' · '+s).concat('夹页 · 地底秘室')
export const nodes={},links={},edges=[]
function node(id,title,f,x,z,kind='',w=0,d=0,zone='',alt=undefined){
 if(nodes[id])throw Error('Duplicate '+id)
 title??=chinese[f][id.at(-1).charCodeAt(0)-65]
 nodes[id]={id,title,f,x,z,kind,w,d,zone,alt};links[id]=[]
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
for(let f=0;f<9;f++)layOut(f,node,link)
link('1:z','castle','door')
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
 ['8:G','inn','有求必应屋 → 猪头酒吧','后期开放 · 穿过画像后的隧道'],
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

export function footprint(n){
 if(n.kind==='loft')return [0,0]
 if(n.f<9)return [n.w/20,n.d/20]
 return [n.id==='chamber'?1.99:.87,.72]
}
