
import * as T from '../src/package/build/three.module.js'
export function settings(b,g,input){
 const toggle=(key,title)=>{g[key]??='Off';input(b,g,key,title,['Off','On'])}
 toggle('ssao','Ambient occlusion')
 toggle('shafts','Volumetric sunlight')
 toggle('clouds','Moving cloud layer')
 toggle('lens','Bloom and camera motion blur')
 toggle('lamps','Vehicle headlights')
 toggle('mirror','Rear-view mirror')
 toggle('finish','Rig paint wear and dirt')
 g.detailPreset??='Original'
 input(b,g,'detailPreset','Quality',['Original','Economy','Balanced','High','Adaptive'])
 // fields
}
const switches=['lens','clouds','shafts','ssao']
const fragmentShader=`
varying vec2 v;
uniform sampler2D colorTex,depthTex;
uniform mat4 invVP,oldVP;
uniform vec2 pixel;
uniform vec3 eye,sunDir;
uniform float clock,light;
uniform bool shafts;
uniform mat4 vpNow;
uniform bool clouds;
float hash1(float n){return fract(sin(n)*43758.5453);}
float noise3(vec3 p){
 vec3 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float n=dot(cell,vec3(1.,57.,113.));
 return mix(mix(mix(hash1(n),hash1(n+1.),f.x),mix(hash1(n+57.),hash1(n+58.),f.x),f.y),
 mix(mix(hash1(n+113.),hash1(n+114.),f.x),mix(hash1(n+170.),hash1(n+171.),f.x),f.y),f.z);
}
uniform bool lens;

uniform bool ssao;
vec3 pointAt(vec2 p){
 vec4 q=invVP*vec4(p*2.-1.,texture2D(depthTex,p).r*2.-1.,1.);
 return q.xyz/q.w;
}
void main(){
 vec3 col=texture2D(colorTex,v).rgb;
 vec3 pos=pointAt(v),ray=normalize(pos-eye);
 float dist=length(pos-eye);
 vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
 if(ssao&&dist<120.){
  float ao=0.;
  for(int i=0;i<12;i++){
   float a=float(i)*2.4;
   vec2 offset=vec2(cos(a),sin(a))*pixel*(3.+float(i)*1.7);
   vec3 delta=pointAt(v+offset)-pos;
   ao+=max(0.,dot(normal,delta)/max(.001,length(delta))-.06)*(1.-smoothstep(.1,1.6,length(delta)));
  }
  col*=1.-min(.62,ao*.14);
 }
 if(shafts){
  float optical=min(dist,90.);
  float scatter=0.;
  for(int j=0;j<12;j++){
   vec3 probe=eye+ray*optical*(float(j)+.5)/12.+sunDir*4.;
   vec4 projected=vpNow*vec4(probe,1.);
   vec3 uvz=projected.xyz/projected.w*.5+.5;
   float lit=1.;
   if(projected.w>0.&&all(greaterThan(uvz.xy,vec2(0.)))&&all(lessThan(uvz.xy,vec2(1.))))
    lit=step(uvz.z-.00005,texture2D(depthTex,uvz.xy).x);
   scatter+=lit;
  }
  float phase=.22+pow(max(0.,dot(ray,sunDir)),10.);
  col+=vec3(1.,.87,.65)*phase*light*scatter/12.*(1.-exp(-optical*.009));
 }
 if(clouds){
  if(ray.y>.03){
   float start=max(0.,(32.-eye.y)/ray.y);
   float stop=min(dist,(49.-eye.y)/ray.y);
   float stepSize=max(0.,stop-start)/10.;
   float trans=1.;vec3 sky=vec3(0.);
   for(int j=0;j<10;j++){
    vec3 p=eye+ray*(start+(float(j)+.5)*stepSize);
    float h=clamp((p.y-32.)/17.,0.,1.);
    p.x+=clock*.72;
    float density=smoothstep(.44,.68,noise3(p*.043)*.72+noise3(p*.124)*.28)*4.*h*(1.-h);
    float alpha=1.-exp(-density*stepSize*.19);
    sky+=trans*alpha*mix(vec3(.29,.35,.46),vec3(1.,.96,.89),h)*(.15+light*.45);
    trans*=1.-alpha;
   }
   col=col*trans+sky;
  }
 }
 if(lens){
  vec4 prior=oldVP*vec4(pos,1.);
  vec2 drift=clamp(v-(prior.xy/prior.w*.5+.5),vec2(-.035),vec2(.035));
  vec3 glow=vec3(0.),blur=vec3(0.);
  for(int i=0;i<12;i++){
   float j=float(i);
   vec2 dir=vec2(cos(j*2.4),sin(j*2.4));
   vec3 c=texture2D(colorTex,v+dir*pixel*(2.+j*1.6)).rgb;
   glow+=max(vec3(0.),c-.95);
   blur+=texture2D(colorTex,v-drift*(j/12.)).rgb;
  }
  col+=glow*.04+(blur/12.-texture2D(colorTex,v).rgb)*.65;
 }
 // effects
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
let pass
function create(){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType})
 const uniforms={}
 for(const k of [...switches,'vpNow','invVP','oldVP','colorTex','depthTex','pixel','clock','eye','sunDir','light'])uniforms[k]={value:null}
 const material=new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 return {target,uniforms,quad,cam:new T.Camera()}
}
export function render(r,scene,camera,sun,g,fx){
 const enabled=switches.filter(k=>g[k]==='On')
 if(!enabled.length&&!fx){r.render(scene,camera);return}
 const p=pass??=create()
 const size=r.getDrawingBufferSize(new T.Vector2())
 p.target.setSize(size.x,size.y)
 r.setRenderTarget(p.target);r.render(scene,camera);r.setRenderTarget(null)
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const u=p.uniforms
 for(const k of switches)u[k].value=enabled.includes(k)
 const props={vpNow:vp,colorTex:fx?fx.pass(p.target,vp):p.target.texture,depthTex:p.target.depthTexture,eye:camera.position,
  invVP:vp.clone().invert(),oldVP:p.previous||vp,pixel:new T.Vector2(1/size.x,1/size.y),
  sunDir:sun.position.clone().normalize(),clock:performance.now()/1000,light:sun.intensity}
 for(const k in props)u[k].value=props[k]
 p.previous=vp
 r.render(p.quad,p.cam)
 r.domElement.dataset.pass=enabled.join(',')
}







const forward=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
function basis(player,rig){
 if(rig){forward.copy(rig.forward);side.copy(rig.side);up.copy(rig.up)}
 else{
  forward.set(0,0,-1).applyQuaternion(player.quaternion)
  side.set(1,0,0).applyQuaternion(player.quaternion)
  up.set(0,1,0).applyQuaternion(player.quaternion)
 }
}
let lamps=[]
export function headlights(scene,g,player,rig,active){
 if(!active||g.lamps!=='On'){
  for(const l of lamps){l.removeFromParent();l.target.removeFromParent();l.dispose()}
  lamps=[];return 0
 }
 basis(player,rig)
 if(!lamps.length)for(const sign of [-1,1]){
  const spot=new T.SpotLight(0xfff1ce,520,65,.39,.62,1.6)
  spot.userData.sign=sign
  scene.add(spot,spot.target);lamps.push(spot)
 }
 for(const l of lamps){
  l.position.copy(player.position).addScaledVector(side,l.userData.sign*.69).addScaledVector(forward,1.9)
  l.target.position.copy(l.position).addScaledVector(forward,22).addScaledVector(up,-1.8)
  l.target.updateMatrixWorld()
 }
 return lamps.length
}

const rear=new T.PerspectiveCamera(44,3.6,.12,250)
let mirrorBuffer
export function mirror(r,scene,player,rig,width,height){
 basis(player,rig)
 rear.position.copy(player.position).addScaledVector(up,1.14).addScaledVector(forward,-.45)
 rear.up.copy(up)
 rear.lookAt(rear.position.clone().sub(forward))
 // Flip the image after rendering to preserve the winding of single-sided meshes.
 if(!mirrorBuffer){
  const target=new T.WebGLRenderTarget(576,160)
  target.texture.repeat.x=-1;target.texture.offset.x=1
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:target.texture,depthTest:false}))
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=1
  mirrorBuffer={target,screen,camera}
 }
 const buffer=mirrorBuffer
 const w=Math.round(width*.31),h=Math.round(w/3.6),x=Math.round((width-w)/2),y=height-h-18
 const visible=player.visible
 player.visible=false
 try{
  r.setRenderTarget(buffer.target)
  r.render(scene,rear)
  r.setRenderTarget(null)
  r.setScissorTest(true);r.setViewport(x,y,w,h);r.setScissor(x,y,w,h)
  r.render(buffer.screen,buffer.camera);r.domElement.dataset.mirror='live'
 }
 finally{r.setRenderTarget(null);player.visible=visible;r.setScissorTest(false);r.setViewport(0,0,width,height)}
}

export function paint(geometry,material,positions){
 geometry.setAttribute('wearMask',new T.Float32BufferAttribute(new Float32Array(positions*2),2))
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 wearMask;varying vec2 wear;varying vec3 rest;attribute vec3 restPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwear=wearMask;rest=restPos;')
  shader.fragmentShader='varying vec2 wear;varying vec3 rest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fleck=fract(sin(dot(floor(rest*47.),vec3(13.,57.,113.)))*4375.);
   float scratch=smoothstep(.87,.99,sin(rest.y*280.+rest.z*22.+rest.x*18.+fleck*.4));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.47,.48),wear.x*scratch);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.105,.046),wear.y*(.45+.55*fleck));`)
 }
}
export function mark(u,speed,sliding){
 if(u.n.hub||speed<1)return
 u.scuff=Math.min(1,(u.scuff||0)+.045*speed+.005*sliding)
}

export function adjustScale(scale,ms){
 return Math.min(1.5,Math.max(.55,scale+(ms>24?-.15:ms<15?.1:0)))
}
let frames=0,total=0,scale=1,lastPreset
export function quality(renderer,mode='Original',ms){
 if(mode!==lastPreset){frames=total=0;scale=1;lastPreset=mode}
 if(mode==='Adaptive'&&ms>0&&ms<1000){
  total+=ms
  if(++frames>=45){scale=adjustScale(scale,total/frames);total=frames=0}
 }
 const base=Math.min(devicePixelRatio,2)
 const value=({Economy:base*.65,Balanced:Math.min(1,base),High:base,Adaptive:Math.min(2,base*scale)})[mode]||base
 if(renderer.getPixelRatio()!==value)renderer.setPixelRatio(value)
 renderer.shadowMap.enabled=mode!=='Economy'
 renderer.domElement.dataset.quality=mode
}
