// A 120-second day. Solar time is independent of the opening and the walking loop.
export const presets={day:12,dusk:18,moon:22}
export const advance=(h,dt,running)=>running?(h+dt/5)%24:h
export function clockFace(h){
 const minutes=Math.floor(h*60+1e-7)%1440
 return [Math.floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':')
}
// Sky, bounce, ambient level, direct light, strength, sun xyz, lamplight,
// paper, water, roof, tree, exposure. Dawn rises opposite sunset.
const keys=[
 [0,0xb4caff,0x948ec5,.84,0xb1d6ff,1.02,-8,14,-6,1.58,0x7896c2,0x95c6ea,0xb0ccff,0xaddce8,.89],
 [4,0x9aa9f5,0x8386c6,.79,0xbcd6ff,.77,6,12,-8,1.4,0x779acf,0xbfd4ff,0xbacbff,0xc7e7ff,.87],
 [6,0xffd9d6,0xfcb78e,1.13,0xffbc78,1.68,16,8,-3,.62,0xffeee1,0xbfdcff,0xddcaff,0xe4ecda,1.02],
 [9,0xfff4dd,0xe6eee6,1.66,0xffe6be,2.03,10,16,6,.03,0xfffbf3,0xbeffff,0xa2e3ff,0xdeffb3,1.02],
 [12,0xfffafa,0xe4f3f6,1.79,0xfff2cc,1.9,1,21,9,0,0xfffdf7,0xc1fbff,0x8bddff,0xeaffca,1.02],
 [16,0xfff3e5,0xf5c897,1.39,0xffe5c6,2.11,-9,17,8,.12,0xfff8ed,0xb4e2ee,0xc1deff,0xf6ffe6,1.03],
 [18,0xffecd9,0xefad7e,1.28,0xffcf98,2.42,-13,12,5,.83,0xfff8ed,0xb5dfe8,0xd6e4ff,0xf8ffe6,1.04],
 [19.5,0xe5d6ff,0xc484a1,1.01,0xffa563,1.86,-15,8,1,1.45,0xffdcbb,0xb9e1ee,0xbad8ff,0xc1efe9,.96],
 [22,0xb8d4ff,0x8b90ce,.97,0xbce0ff,1.03,-11,13,-5,1.66,0x819cc6,0x8eb1f8,0xcde5ff,0xd1ecff,.9]
]
keys.push([24,...keys[0].slice(1)])
export function lightingAt(hour){
 const h=((hour%24)+24)%24,i=keys.findIndex(row=>row[0]>h)
 const a=keys[i-1],b=keys[i],t=(h-a[0])/(b[0]-a[0])
 const mix=j=>a[j]+t*(b[j]-a[j])
 return {a,b,t,sun:[mix(6),mix(7),mix(8)],ambient:mix(3),key:mix(5),lamps:mix(9),exposure:mix(14),
   label:h<5||h>=20.5?'moon':h>=8&&h<16.6?'day':'dusk'}
}
