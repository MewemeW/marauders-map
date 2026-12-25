import {mapScale} from './scale.js'
import {moods} from './light'
export function grade(name){
 const m=moods[name]
 for(const k of ['tone','base','shade','skyline'])document.documentElement.style.setProperty('--'+k,m[k])
 document.body.dataset.look=name
}

import * as T from 'three'
// One colour/depth pass feeds both crevice shadowing and the macro focus fall-off.
export function macro(renderer){
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const samples=Math.min(devicePixelRatio,2)>=1.5?2:4
 const rt=new T.WebGLRenderTarget(1,1,{samples,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),colorSpace:T.SRGBColorSpace})
 const u={section:{value:0},glow:{value:1},ink:{value:rt.texture},zbuf:{value:rt.depthTexture},pixel:{value:new T.Vector2()},span:{value:1},exposure:{value:1},closeUp:{value:0}}
 const shader=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:u,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D ink,zbuf;
 uniform vec2 pixel;
 uniform float span,exposure,closeUp,glow,section;
 float Z(vec2 p){return texture2D(zbuf,p).r*99.9;}
 float occlusion(float dz, float dist){
   return smoothstep(.006,.45*dist+.01,dz)*(1.-smoothstep(.8*dist+.1,2.8*dist+.18,dz));
 }
 void main(){
   vec3 col=texture2D(ink,v).rgb;
   float depth=Z(v);
   float pitch=span*pixel.x;
   float ao=0.;
   if(depth<99.8){
     vec2 ray=vec2(.917,.398);
     for(int j=0;j<8;j++){
       float radius=1.65+float(j*j)*.28;
       vec2 d=ray*pixel*radius;
       float dz1=depth-Z(v+d),dz2=depth-Z(v-d);
       // A planar slope has equal and opposite depth changes.
       float curvature=smoothstep(.004,.038+radius*pitch*.16,dz1+dz2);
       ao+=(occlusion(dz1,pitch*radius)+occlusion(dz2,pitch*radius))*curvature;
       ray=mat2(.36236,.93204,-.93204,.36236)*ray;
     }
     ao=clamp(ao*.079,0.,.59);
   }
   float distanceToFocus=abs(v.y-.49);
   float coc=smoothstep(.24-closeUp*.12,.535,distanceToFocus);
   float blur=mix(2.4,6.4,closeUp)*coc*min(1.8,1./(pixel.y*850.));
   vec3 halo=vec3(0.);
   if(blur>.19){
     vec3 avg=col;
     vec2 sampleDir=vec2(.024,.99);
     for(int j=0;j<14;j++){
       vec2 p=v+pixel*sampleDir*(sqrt(float(j)+.5)*.30*blur);
       avg+=texture2D(ink,p).rgb;
       sampleDir=mat2(-.73737,.67549,-.67549,-.73737)*sampleDir;
     }
     col=mix(col,avg/15.,min(blur,1.));
   }
   if(glow>0.){
     vec2 offset=pixel*3.;
     for(int j=0;j<6;j++){
       vec3 c=texture2D(ink,v+offset).rgb;
       halo+=max(c.r-.78,0.)*smoothstep(.21,.52,c.g)*max(0.,c.r-c.b)*vec3(.47,.23,.06);
       offset=mat2(.5,.866,-.866,.5)*offset;
     }
   }
   col=col*(1.-vec3(.88,.97,1.)*ao)*exposure+halo*.58*glow*smoothstep(.05,.28,col.r);
   // Compress bright paper toward a soft shoulder without flattening shadow contrast.
   float peak=max(col.r,max(col.g,col.b));
   if(peak>.62)col*=mix((.62+.32*(1.-exp(-((peak-.62)/.32))))/peak,1.,glow);
   vec3 result=pow(max(vec3(0.),col),vec3(.45455));
   // Trace fine umber strokes on cut edges only. Opposed samples cancel sloping planes.
   if(section>.5&&depth<99.8){
     vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
     float stroke=max(2.*depth-Z(v+dx)-Z(v-dx),2.*depth-Z(v+dy)-Z(v-dy));
     float opacity=smoothstep(1.2*pitch,5.*pitch,stroke);
     result=mix(result,result*vec3(.69,.6,.52),opacity*(1.-.45*smoothstep(4.,10.,span)));
   }
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   result+=grain*.035;
   gl_FragColor=vec4(result,1.);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);quad.frustumCulled=false;screen.add(quad)
 function resize(){
   const {width:w,height:h}=renderer.domElement;rt.setSize(w,h);u.pixel.value.set(1/w,1/h)
 }
 function draw(scene,camera){
   u.glow.value=scene.userData.glow
   u.section.value=scene.userData.section?1:0
   u.span.value=(camera.right-camera.left)/mapScale
   u.closeUp.value=scene.userData.section?0:Math.min(1,Math.max(0,(21-u.span.value)/12))
   u.exposure.value=renderer.toneMappingExposure
   renderer.setRenderTarget(rt);renderer.render(scene,camera)
   renderer.setRenderTarget(null);renderer.render(screen,ortho)
 }
 return {resize,draw,samples}
}
