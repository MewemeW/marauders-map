import * as T from 'three'
import {cut,texture,random} from './bank'
import {ease} from './motion'

// The ornaments share the scene clock but never invalidate the static shadow atlas.
export function magic(scene,b){
 const {sin,cos,PI}=Math,seed=random(37)
 const batches:T.InstancedMesh[]=[]
 function batch(name,g,m,n){
   const group=new T.InstancedMesh(g,m,n)
   group.name=name;group.frustumCulled=false
   group.instanceMatrix.setUsage(T.DynamicDrawUsage)
   batches.push(group);scene.add(group)
   return group
 }
 const candles=[[-5.86,2.25,1.28],[-5.43,2.77,1.53],[-4.15,2.39,1.32],[-3.75,3.04,1.19],[-1.66,2.89,-1.88],[-1.21,3.18,-1.85],[-.83,2.75,-1.83]]
 const flies=Array.from({length:28},(_,i)=>[i<10?.4+seed()*2.5:2.8+seed()*5.4,.37+seed()*2.46,i<10?1.55-seed()*3.91:1.63-seed()*4.74,seed()*6])
 const wax=batch('wax',b.box,b.ink('ivory wax',()=>({color:0xffeac0,emissive:0xe69848})),candles.length)
 const flames=batch('flames',b.shape('folded flame',()=>new T.OctahedronGeometry(1)),new T.MeshBasicMaterial({color:0xffefaa}),candles.length)
 const haloMap=texture('candlelight',64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   for(const [r,color] of [[0,'#ffffea'],[.11,'#ffef99'],[.22,'#ffd56375'],[.48,'#ffb13435'],[1,'#ffb13400']] as const)g.addColorStop(r,color)
   c.fillStyle=g;c.fillRect(0,0,64,64)
 },0)
 const sparks=batch('fireflies and haloes',b.shape('inset',()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true}),candles.length+flies.length)
 const curl=b.shape('smoke curl',()=>cut([[-.44,.2],[-.25,.07],[.2,0],[.48,.24],[.5,.53],[.28,.64],[.23,.9],[-.08,1],[-.27,.89],[-.28,.63],[-.5,.47]],.07))
 const smoke=batch('paper smoke',curl,b.ink('mist',()=>({color:0xfff1cf,transparent:true,opacity:.77,depthWrite:false})),5)
 const owl=batch('paper owl',b.box,b.paper,16)
 const wing=b.shape('owl wing',()=>cut([[0,0],[.34,-.1],[.77,.1],[.53,.13],[.67,.22],[.43,.23],[.54,.33],[.28,.29],[0,.22]]))
 const wings=batch('paper wings',wing,b.paper,2)
 const bird=new T.Object3D(),tmp=new T.Object3D(),ink=new T.Color()
 tmp.rotation.order='YXZ';bird.rotation.order='YXZ'
 function put(group,x,y,z,w,h,d,rx=0,ry=0,rz=0,parent=null,color=null){
   const i=group.count++
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz)
   tmp.updateMatrix()
   if(parent)tmp.matrix.premultiply(parent)
   group.setMatrixAt(i,tmp.matrix)
   if(color!==null&&!initialized)group.setColorAt(i,ink.set(color))
 }
 let initialized=false
 function flight(t,s){
   bird.scale.setScalar(s)
   const a=t*.31-1.67
   bird.position.set(-.76+1.62*sin(a),4.65+.26*sin(2*a),.18+2.47*cos(a))
   bird.rotation.set(.06*cos(a*2),Math.atan2(1.62*cos(a),-2.47*sin(a)),-.16*cos(a))
   bird.updateMatrix()
   const p=bird.matrix
   put(owl,0,0,-.07,.22,.19,.41,-.16,0,0,p,0x875332)
   put(owl,0,.11,.14,.255,.23,.21,.05,0,0,p,0xad7340)
   put(owl,0,-.054,-.35,.18,.035,.26,-.12,0,0,p,0x67402a)
   put(owl,0,.06,.265,.047,.058,.045,0,0,.78,p,0xd78022)
   const flap=.23+.51*sin(6*t)*ease(.55+.6*sin(1.6*t))
   for(const k of [-1,1]){
     put(owl,.057*k,.127,.25,.106,.114,.028,0,0,.71,p,0xffe4af)
     put(owl,.055*k,.13,.27,.045,.045,.016,0,0,.7,p,0x291c17)
     put(owl,.094*k,.235,.144,.062,.082,.073,0,0,-k*.61,p,0x714028)
     // Fold each wing around its shoulder and mirror its flight feathers.
     tmp.rotation.order='ZXY'
     put(wings,k*.07,.041,.064,1,1,1,-PI/2,k>0?0:PI,k*flap,p,0xe1b87d)
     tmp.rotation.order='YXZ'
   }
 }
 let last=-1,lastGlow=-1
 return (t,glow)=>{
   if(t===last&&glow===lastGlow)return false
   last=t;lastGlow=glow
   const s=ease((t-2.38)/.62)
   for(const g of batches){g.count=0;g.visible=s>0}
   if(!s)return true
   flight(t,s)
   for(let i=0;i<5;i++){
     const u=(t*.176+i/5)%1,size=s*.39*Math.pow(sin(PI*u),.72)
     put(smoke,8.383+u*u*.45+.05*sin(9*u),1.59+u*.8,-.269,size*.53,size*.45,size*.53,-.26,.16,-u*.88)
   }
   const lit=glow*s
   if(lit>.002){
     wax.material.emissiveIntensity=glow*.52
     sparks.material.opacity=lit
     candles.forEach(([x,y,z],i)=>{
       y+=.09*sin(t*1.23+i*1.8)
       const h=(.25+.07*cos(i*4))*lit
       put(wax,x,y,z,.069*lit,h,.069*lit)
       y+=.5*h+.096*lit
       put(flames,x,y,z,.05*lit,(.11+.014*sin(4*t+i))*lit,.05*lit,0,0,.14*sin(t*2+i))
       put(sparks,x,y,z,.74,.74,1,-.56)
     })
     for(const [x,y,z,a] of flies){
       const r=.26+.144*sin(t*1.71+a*4)
       put(sparks,x+.21*sin(t*.77+a),y+.18*sin(t*.93+a),z+.16*cos(t*.62+a),r,r,1,-.57)
     }
   }
   initialized=true
   for(const g of batches)if(g.count)g.instanceMatrix.needsUpdate=true
   return true
 }
}
