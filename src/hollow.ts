import * as T from 'three'
import {PI,random,texture} from './bank'
import {
  HOLLOW_X,HOLLOW_Z,HOLLOW_FLOOR_Y,HOLLOW_TIERS,
  DOME_X,DOME_Z,ARAGOG_POS,hollowLocal,hollowPoint,hollowElevation
} from './hollowShape.js'

// Stepped organic paper-cut contour ring for the sunken hollow slope.
// Built directly in XZ/Y so top faces point +Y and inner cut rims catch light.
function hollowTierGeometry(n=48){
  const pos:number[]=[], uv:number[]=[], rim:number[]=[], idx:number[]=[]
  const quad=(a:number[],b:number[],c:number[],d:number[],rVal:number)=>{
    const base=pos.length/3
    pos.push(...a,...b,...c,...d)
    uv.push(0,0, 1,0, 1,1, 0,1)
    rim.push(rVal,rVal,rVal,rVal)
    idx.push(base,base+1,base+2, base,base+2,base+3)
  }
  const outer=Array.from({length:n},(_,i)=>hollowLocal(2*PI*i/n,1.08))
  const inner=Array.from({length:n},(_,i)=>hollowLocal(2*PI*i/n,.88))
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    const [ox0,oz0]=outer[i], [ox1,oz1]=outer[j]
    const [ix0,iz0]=inner[i], [ix1,iz1]=inner[j]
    // Top horizontal shelf (+Y normal)
    quad([ox0,0,oz0],[ix0,0,iz0],[ix1,0,iz1],[ox1,0,oz1],0)
    // Inner cut-paper kraft lip (inward normal)
    quad([ix0,0,iz0],[ix0,-.026,iz0],[ix1,-.026,iz1],[ix1,0,iz1],.54)
    // Inner shaded earth riser below lip (inward normal, overlaps lower tier)
    quad([ix0,-.026,iz0],[ix0,-.135,iz0],[ix1,-.135,iz1],[ix1,-.026,iz1],.05)
    // Outer raised rim edge (outward normal, visible on Tier 0 lip)
    quad([ox0,0,oz0],[ox1,0,oz1],[ox1,-.024,oz1],[ox0,-.024,oz0],.48)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('cutRim',new T.Float32BufferAttribute(rim,1))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

function hollowFloorGeometry(n=48){
  const pos:number[]=[0,0,0], uv:number[]=[.5,.5], rim:number[]=[0], idx:number[]=[]
  for(let i=0;i<n;i++){
    const [x,z]=hollowLocal(2*PI*i/n,.74)
    pos.push(x,0,z)
    uv.push(.5+x/2.5,.5+z/2.5)
    rim.push(0)
    idx.push(0,1+(i+1)%n,1+i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('cutRim',new T.Float32BufferAttribute(rim,1))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

// Organic vaulted hemispherical cobweb dome with a smooth arched burrow mouth facing +Z.
function webDomeGeometry(segPhi=32,segV=10){
  const archHalf=.56
  const archBase=(phi:number)=>{
    const d=Math.abs(phi)
    return d>=archHalf?0:.58*Math.pow(Math.cos((d/archHalf)*PI*.5),.74)
  }
  const pos:number[]=[], uv:number[]=[], idx:number[]=[]
  for(let i=0;i<=segPhi;i++){
    const u=i/segPhi
    const phi=(u-.5)*2*PI // -PI..PI; phi=0 is front (+Z)
    const v0=archBase(phi)
    for(let j=0;j<=segV;j++){
      const t=j/segV
      const v=v0+(1-v0)*t
      // Softly draped organic cobweb silhouette with flared ground skirt and subtle rib tension
      const scallop=1+.038*Math.cos(10*phi)*(1-v*.68)*Math.sin(v*PI)+.02*Math.sin(5*phi+1.1)*(1-v)
      const r=(Math.pow(Math.cos(v*PI*.5),.80)+.22*Math.pow(1-v,2.4))*scallop
      const y=Math.pow(Math.sin(v*PI*.5),.92)
      pos.push(r*Math.sin(phi), y, r*Math.cos(phi))
      uv.push(u, v)
    }
  }
  const stride=segV+1
  for(let i=0;i<segPhi;i++)for(let j=0;j<segV;j++){
    const a=i*stride+j, b=(i+1)*stride+j, c=a+1, d=b+1
    idx.push(a,b,c, b,d,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

// Graceful sagging gossamer cobweb anchor drape stretching softly from the dome flank down to the slope.
function webDrapeGeometry(segU=8,segV=5){
  const pos:number[]=[], uv:number[]=[], idx:number[]=[]
  for(let i=0;i<=segU;i++){
    const u=i/segU // 0 at dome flank -> 1 at floor/slope anchor
    // Upper catenary curve sags softly downward from dome shoulder to melt into the floor
    const yTop=.76*Math.pow(1-u,1.85)+.02
    const yBot=.05*Math.sin(u*PI)*(1-u)
    const zCurve=.05*Math.sin(u*PI)
    for(let j=0;j<=segV;j++){
      const v=j/segV
      const y=yBot+(yTop-yBot)*v
      const z=zCurve*(1-v*.4)
      pos.push(u, y, z)
      // Feather uv.y toward 0 at the outer tip (u -> 1) so the texture alpha melts into the dead leaves
      uv.push(.08+u*.24, (1-u*.82)*(.14+v*.64))
    }
  }
  const stride=segV+1
  for(let i=0;i<segU;i++)for(let j=0;j<segV;j++){
    const a=i*stride+j, b=(i+1)*stride+j, c=a+1, d=b+1
    idx.push(a,b,c, b,d,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

// Low-poly faceted paper-fold spider body segment (cephalothorax / abdomen).
function spiderShellGeometry(){
  const g=new T.SphereGeometry(.5,8,5).toNonIndexed()
  g.computeVertexNormals()
  g.setAttribute('cutRim',new T.BufferAttribute(new Float32Array(g.attributes.position.count),1))
  return g
}

// Arched jointed 2-segment paper-cut arachnid leg with subtle dark-velvet cut rim.
function spiderLegGeometry(){
  const pts=[
    [0,.13],[.18,.47],[.40,.77],[.49,.75],[.75,.34],[1,0],
    [.93,0],[.68,.30],[.44,.63],[.22,.35],[0,.05]
  ]
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const thickness=.028
  const g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false})
  g.translate(0,0,-thickness/2)
  const {position,normal}=g.attributes
  const edge=new Float32Array(position.count)
  // Soft dark rim (0.20) preserves paper-craft silhouette without bright yellow stripes on black spiders
  for(let i=0;i<position.count;i++)edge[i]=Math.abs(normal.getZ(i))>.9?0:.20
  g.setAttribute('cutRim',new T.BufferAttribute(edge,1))
  g.clearGroups()
  return g
}

export function hollow(b,folds){
  const {add,block,paper,shape,ink}=b
  const r=random(409)

  // 1. Recessed stepped paper-cut hollow terraces & dead-leaf clearing floor
  const tierGeo=shape('hollow tier',()=>hollowTierGeometry(48))
  for(const t of HOLLOW_TIERS){
    add(tierGeo,paper,t.color,HOLLOW_X,t.y,HOLLOW_Z,t.scale,1,t.scale)
  }

  const floorGeo=shape('hollow floor',()=>hollowFloorGeometry(48))
  const floorInk=ink('hollow floor',()=>({map:texture('hollow floor',256,256,(c,w,h)=>{
    const q=random(887)
    c.fillStyle='#2e291f';c.fillRect(0,0,w,h)
    const g=c.createRadialGradient(w*.51,h*.40,12,w*.5,h*.5,w*.52)
    g.addColorStop(0,'#1e1b18')
    g.addColorStop(.36,'#2f291f')
    g.addColorStop(.76,'#3a3424')
    g.addColorStop(1,'#24221a')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    // Dappled dead-leaf litter across the clearing floor
    for(let i=0;i<300;i++){
      const a=q()*PI*2,d=Math.sqrt(q())*w*.46
      c.fillStyle=['#6d4727c8','#8a5c31ba','#4c331fd4','#a2713aa8','#3a3524c0'][i%5]
      c.beginPath()
      c.ellipse(w*.5+Math.cos(a)*d,h*.5+Math.sin(a)*d,2.2+q()*4.4,1.2+q()*2.2,q()*PI,0,PI*2)
      c.fill()
    }
    // Misty cobweb base halo & delicate silk anchor filaments radiating across the dead leaves
    const cx=w*.515, cy=h*.392
    const mist=c.createRadialGradient(cx,cy,18,cx,cy,76)
    mist.addColorStop(0,'#eae5d75c')
    mist.addColorStop(.48,'#dad5c52c')
    mist.addColorStop(1,'#dad5c500')
    c.fillStyle=mist;c.beginPath();c.arc(cx,cy,76,0,PI*2);c.fill()
    c.strokeStyle='#e3ddd060';c.lineWidth=1.1
    for(let i=0;i<22;i++){
      const a=i*PI/11+q()*.12, len=42+q()*48
      c.beginPath();c.moveTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16)
      c.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len);c.stroke()
    }
  },18)}))
  add(floorGeo,floorInk,null,HOLLOW_X,HOLLOW_FLOOR_Y,HOLLOW_Z,1,1,1)

  // 2. Central misty domed web: dark cavernous interior lining first
  const domeGeo=shape('web dome',()=>webDomeGeometry(32,10))
  const webLining=ink('web lining',()=>({color:'#19171d',side:T.DoubleSide}))
  const domeYaw=-.16
  const domeHinge=folds.create(DOME_X,HOLLOW_FLOOR_Y,DOME_Z,1.35)
  add(domeGeo,webLining,null,DOME_X,HOLLOW_FLOOR_Y,DOME_Z,.44,.52,.44,domeYaw,0,0,domeHinge)

  // 3. Aragog & his Acromantula offspring (instanced from 2 shared geometries + box)
  const shellGeo=shape('spider shell',spiderShellGeometry)
  const legGeo=shape('spider leg',spiderLegGeometry)

  const parent=new T.Matrix4(), child=new T.Matrix4(), tmpPos=new T.Vector3(), tmpQuat=new T.Quaternion(), tmpScale=new T.Vector3(), tmpEuler=new T.Euler(0,0,0,'YXZ')
  function putPart(geo:any,color:string,lx:number,ly:number,lz:number,sx:number,sy:number,sz:number,rx=0,ry=0,rz=0,hinge=null){
    child.compose(new T.Vector3(lx,ly,lz),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz))
    child.premultiply(parent)
    child.decompose(tmpPos,tmpQuat,tmpScale)
    tmpEuler.setFromQuaternion(tmpQuat,'YXZ')
    add(geo,paper,color,tmpPos.x,tmpPos.y,tmpPos.z,tmpScale.x,tmpScale.y,tmpScale.z,tmpEuler.y,tmpEuler.x,tmpEuler.z,hinge)
  }

  function spider(x:number,y:number,z:number,s:number,yaw:number,pitch:number,bodyCol:string,legCol:string,isAragog=false,hinge=null){
    parent.compose(
      new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),
      new T.Vector3(1,1,1)
    )
    // Bulbous abdomen (rear) & cephalothorax (front)
    putPart(shellGeo,bodyCol,0,.38*s,-.48*s,1.06*s,.84*s,1.34*s,-.16,0,0,hinge)
    putPart(shellGeo,isAragog?'#393840':bodyCol,0,.32*s,.34*s,.76*s,.60*s,.84*s,.08,0,0,hinge)
    if(isAragog){
      // Weathered silver-grey markings across Aragog's aged grey-black back ("黑中带灰")
      putPart(shellGeo,'#5b5a63',0,.57*s,-.45*s,.68*s,.35*s,.88*s,-.14,0,0,hinge)
      putPart(shellGeo,'#52515b',0,.47*s,.32*s,.44*s,.26*s,.48*s,.06,0,0,hinge)
    }
    // 8 long arched jointed legs (4 each side, fanning from front to rear)
    // Local +Z is forward; rotateY(ry) maps +X to (cos(ry), 0, -sin(ry)), so negative ang reaches +Z (forward).
    const fan=[[-.64,1.22],[-.22,1.14],[.22,1.08],[.64,1.16]]
    for(const side of [-1,1]){
      for(let k=0;k<4;k++){
        const [ang,reach]=fan[k]
        const ry=side>0?ang:PI-ang
        const zOff=(.34-k*.17)*s
        const xOff=side*.18*s
        const hMul=1.08-(k%2)*.10
        putPart(legGeo,legCol,xOff,.02*s,zOff,reach*1.12*s,hMul*.88*s,1.15*s,0,ry,0,hinge)
      }
      // Twin curved black pincers (chelicerae / 大螯) protruding forward (+Z)
      const pLen=isAragog?.46:.34
      putPart(legGeo,isAragog?'#222127':'#141317',side*.13*s,.12*s,.60*s,pLen*s,.30*s,1.05*s,.28,-PI/2+side*.26,0,hinge)
    }
    // Eyes: Aragog's distinct milky-white blind eyes ("每只眼睛都蒙着一层白翳"); subtle glints on offspring
    if(isAragog){
      for(const [ex,ey,ez,es] of [
        [-.07,.47,.73,.052],[.07,.47,.73,.052],
        [-.19,.44,.68,.046],[.19,.44,.68,.046],
        [-.12,.38,.74,.038],[.12,.38,.74,.038],
        [-.25,.38,.61,.036],[.25,.38,.61,.036]
      ]){
        putPart(b.box,'#eef3ec',ex*s,ey*s,ez*s,es*s,es*s,es*s,0,0,0,hinge)
      }
    }else{
      for(const ex of [-.11,.11]){
        putPart(b.box,'#b0a78e',ex*s,.41*s,.70*s,.052*s,.052*s,.052*s,0,0,0,hinge)
      }
    }
  }

  // Hero: Aragog slowly emerging from the arched mouth of his misty domed web
  spider(ARAGOG_POS[0],ARAGOG_POS[1],ARAGOG_POS[2],.245,-.16,0,'#2b2a30','#3a3841',true,domeHinge)

  // Carthorse-sized black Acromantulas descending the steep slopes & ringing the clearing floor
  const colony:[number,number,number,number,number,string,string][]=[
    // Descending the steep terraced slopes from west, northwest, north, northeast, east
    [13.86,-8.24,.145, 1.48,.28,'#1b191e','#232127'],
    [14.12,-8.98,.152,  .68,.30,'#1f1d22','#27252b'],
    [15.08,-9.26,.148, -.04,.32,'#1a181d','#222026'],
    [15.96,-8.88,.140, -.76,.28,'#221f25','#2b272f'],
    [16.16,-8.02,.150,-1.65,.28,'#1b191e','#242228'],
    // Flanking the dead-leaf clearing floor around the web dome
    [14.18,-7.66,.138, 1.05,0,'#1e1c21','#27242b'],
    [15.70,-7.62,.146,-1.18,0,'#1a181d','#232027'],
    [15.56,-7.22,.126,-2.15,0,'#211f25','#2a272f']
  ]
  for(const [sx,sz,sc,yaw,pitch,bc,lc] of colony){
    const sy=hollowElevation(sx,sz)
    const h=folds.create(sx,sy,sz,1.42+r()*.36)
    spider(sx,sy,sz,sc,yaw,pitch,bc,lc,false,h)
  }

  // 4. Encircling gnarled roots, low fallen mossy logs, bank rocks, undergrowth & dead leaves
  // Reuse existing shapes from landscape.ts & woods.ts (zero extra geometries/draw calls!)
  const bark=shape('oak branches')
  const shard=shape('rock strata')
  const sprig=shape('folded ferns')
  const leaf=shape('willow leaf')
  const tree=shape('slotted spruce')
  const tier=shape('pleated bough')
  const woodcut=ink('woodcut')
  const pineTips=ink('pine tips')

  // Low exposed gnarled roots clinging down the steep rim around the back & sides (never cluttering front entrance)
  const rootAngles=[-2.85,-2.18,-1.42,-.58,2.52,3.05]
  for(let i=0;i<rootAngles.length;i++){
    const a=rootAngles[i]
    const [rx,rz]=hollowPoint(a,1.03)
    const h=folds.create(rx,0,rz,1.28+r()*.42)
    const inward=Math.atan2(HOLLOW_X-rx,HOLLOW_Z-rz)
    // Lay root claws low across the lip so they hug the steep bank organically
    add(bark,paper,i%2?'#3a291b':'#4c3724',rx+Math.sin(inward)*.08,-.05,rz+Math.cos(inward)*.08,.50+r()*.16,.40+r()*.14,1,inward+PI/2,1.04,.18,h)
  }

  // Two weathered fallen mossy logs resting low along the eastern & western clearing rim
  for(const [a,len,rad] of [[.88,.54,.085],[2.12,.48,.078]]){
    const [lx,lz]=hollowPoint(a,1.05)
    const h=folds.create(lx,.04,lz,1.32)
    block('#493422',lx,.055,lz,len,rad,rad,a+1.4,.04,.06,h)
    block('#3a4a2b',lx+.04,.092,lz-.02,len*.42,rad*.36,rad*.9,a+1.4,.04,.06,h)
  }

  // Dark mossy rock strata embedded naturally into the steep hollow embankment
  // Orient strata gently facing the viewer (like landscape.ts) so broad layered faces show instead of edge-on cards.
  const rockCols=['#49463c','#595448','#3c3932','#665f50']
  for(const [a,s,y] of [
    [-2.58,.96,-.11],[-1.82,.94,-.11],[-1.05,.95,-.11],[-.38,.94,-.11],
    [2.02,.95,-.11],[2.74,.92,-.11]
  ]){
    const [rx,rz]=hollowPoint(a,s)
    const h=folds.create(rx,y,rz,1.1+r()*.4)
    const baseYaw=.14+(r()-.5)*.46
    for(let k=0;k<3;k++){
      const sc=.24+r()*.14
      add(shard,paper,rockCols[(k+Math.round(Math.abs(a*3)))%rockCols.length],
        rx,y-.01,rz+k*.048,sc*(1-.13*k),sc*(.62-.1*k),.78,baseYaw+(r()-.5)*.14,0,0,h)
    }
  }

  // Subtle dark brambles & forest ferns tucked around the rim (back & sides, leaving south approach open)
  const brambleCols=['#2a3b27','#374229','#463b27','#243323']
  for(const a of [-2.95,-2.48,-1.92,-1.35,-.82,-.25,.35,2.22,2.78]){
    const [bx,bz]=hollowPoint(a,1.10+r()*.12)
    const h=folds.create(bx,.02,bz,1.38+r()*.4)
    for(let k=0;k<2;k++){
      const sc=.22+r()*.20
      add(sprig,paper,brambleCols[(Math.round(Math.abs(a*4))+k)%brambleCols.length],bx+(r()-.5)*.20,.02,bz+(r()-.5)*.20,sc,sc*(.78+r()*.28),1,a+k*.7,0,0,h)
    }
  }

  // Dead fallen paper leaves carpeting the sunken clearing floor and terraced slopes
  const leafCols=['#6f4726','#8b5d31','#4d3420','#a2713a','#3f2c1c','#7c532c']
  for(let i=0;i<78;i++){
    const a=r()*2*PI, u=.30+Math.sqrt(r())*.76
    const [lx,lz]=hollowPoint(a,u)
    if(Math.hypot(lx-DOME_X,lz-DOME_Z)<.48)continue
    const ly=hollowElevation(lx,lz)+.014+r()*.008
    const sc=.065+r()*.09
    add(leaf,paper,leafCols[i%leafCols.length],lx,ly,lz,sc*.62,sc,.6,r()*6.28,-PI*.47)
  }

  // Brooding dark ancient Forbidden Forest pines framing the northern, western & eastern rim
  // (Never placed in the southern foreground sightline so the hollow stays completely open to view.)
  const rimPines:[number,number,number][]=[
    [13.18,-8.82,2.45],[14.08,-10.06,2.68],[15.58,-10.12,2.52],
    [16.68,-9.48,2.38],[17.02,-8.02,2.24]
  ]
  for(let i=0;i<rimPines.length;i++){
    const [px,pz,ph]=rimPines[i]
    const w=ph*.46, yaw=r()*.9-.45
    const pal=['#18302c','#23423b','#34574c','#516d57']
    for(const k of [0,1]){
      const axis=k?'z':'x', hinge=folds.create(px,.04,pz,1.25+r()*.65,k?1.51:-1.51,axis)
      hinge.kind='tree';hinge.radius=.53*w
      const a=yaw+k*PI/2
      add(tree,woodcut,pal[0],px,.08,pz,w*.84,ph*.95,1,a,0,0,hinge)
      for(let j=0;j<3;j++){
        const off=(k?-.03:.03)*(j+1)
        add(tier,pineTips,pal[j+1],px+off*Math.sin(a),.08+ph*(.18+j*.21),pz+off*Math.cos(a),w*(1-j*.21),ph*(.48-j*.026),1,a,k?.068:-.068,0,hinge)
      }
    }
  }

  // 5. Outer misty gossamer web dome & soft sagging cobweb anchor drapes
  // Registered LAST so transparent silk blends cleanly over dark cavity & Aragog!
  const mistyWeb=ink('misty web',()=>({
    map:texture('misty web',512,512,(c,w,h)=>{
      const q=random(773)
      c.clearRect(0,0,w,h)
      // Ethereal translucent misty silk veil: airy enough to let the dark lair show through,
      // denser around the misty crown, melting cleanly to transparent at the flared ground skirt
      const veil=c.createLinearGradient(0,0,0,h)
      veil.addColorStop(0,'rgba(246,243,233,.66)')
      veil.addColorStop(.28,'rgba(236,233,222,.46)')
      veil.addColorStop(.68,'rgba(224,221,210,.32)')
      veil.addColorStop(.90,'rgba(216,214,204,.16)')
      veil.addColorStop(1,'rgba(214,212,202,0)')
      c.fillStyle=veil;c.fillRect(0,0,w,h)

      // Soft cloudy mist billows across the silk dome
      for(let i=0;i<72;i++){
        const mx=q()*w, my=q()*h*.86, mr=24+q()*54
        const mg=c.createRadialGradient(mx,my,2,mx,my,mr)
        const light=i%3!==0
        mg.addColorStop(0,light?'rgba(252,249,240,.22)':'rgba(88,85,84,.14)')
        mg.addColorStop(1,'rgba(252,249,240,0)')
        c.fillStyle=mg;c.beginPath();c.arc(mx,my,mr,0,PI*2);c.fill()
      }

      // Crisp hand-spun radial silk ribs from dome apex down to ground
      const spokes=14
      const xs=Array.from({length:spokes+1},(_,i)=>i*w/spokes)
      c.strokeStyle='rgba(66,62,60,.24)';c.lineWidth=2.6
      for(const x of xs){
        c.beginPath();c.moveTo(x+1.8,0);c.lineTo(x+1.8,h*.97);c.stroke()
      }
      c.strokeStyle='rgba(254,251,242,.92)';c.lineWidth=2.1
      for(const x of xs){
        c.beginPath();c.moveTo(x,0);c.lineTo(x,h*.98);c.stroke()
      }

      // Irregular sagging catenary spiral web threads spanning between radial spokes
      const rings=18
      for(let j=1;j<=rings;j++){
        const y=Math.pow(j/rings,1.10)*h*.93
        const sag=4+j*1.12
        c.strokeStyle=j%3===0?'rgba(255,253,246,.92)':'rgba(246,242,231,.76)'
        c.lineWidth=j%3===0?2.0:1.25
        for(let i=0;i<spokes;i++){
          const x0=xs[i], x1=xs[i+1], xm=(x0+x1)/2
          const jitter=(q()-.5)*4.2
          c.beginPath();c.moveTo(x0,y)
          c.quadraticCurveTo(xm,y+sag+jitter,x1,y)
          c.stroke()
        }
      }

      // Wispy ragged cobweb filaments & hanging fringe near the lower hem & arch edge
      c.strokeStyle='rgba(250,247,238,.62)';c.lineWidth=1.05
      for(let i=0;i<54;i++){
        const x0=q()*w, y0=h*(.52+q()*.44)
        c.beginPath();c.moveTo(x0,y0)
        c.quadraticCurveTo(x0+(q()-.5)*34,y0+14+q()*22,x0+(q()-.5)*58,y0+q()*18)
        c.stroke()
      }
    },10,null,true),
    transparent:true,
    depthWrite:false,
    side:T.DoubleSide
  }))

  // Primary misty domed web + slightly wider outer hazy shroud for genuine "雾气迷蒙" depth
  add(domeGeo,mistyWeb,'#f8f5ec',DOME_X,HOLLOW_FLOOR_Y,DOME_Z,.51,.61,.51,domeYaw,0,0,domeHinge)
  add(domeGeo,mistyWeb,'#e5e9e4',DOME_X,HOLLOW_FLOOR_Y-.01,DOME_Z,.58,.66,.58,domeYaw,0,0,domeHinge)

  // Soft translucent cobweb anchor drapes curving down from dome flanks onto the lower slopes
  const drapeGeo=shape('web drape',()=>webDrapeGeometry(8,5))
  for(const [ang,len,ht] of [
    [-2.58,.72,.52],[-1.88,.78,.55],[-1.18,.64,.46],
    [ 1.24,.66,.46],[ 1.94,.78,.54],[ 2.64,.70,.50]
  ]){
    const x=DOME_X+Math.sin(ang)*.40, z=DOME_Z+Math.cos(ang)*.40
    add(drapeGeo,mistyWeb,'#eeeae0',x,HOLLOW_FLOOR_Y,z,len,ht,1,ang-PI/2,0,0,domeHinge)
  }
}
