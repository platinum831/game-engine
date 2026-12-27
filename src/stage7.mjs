
import * as T from '../src/package/build/three.module.js'
export function settings(b,g,input){
 const toggle=(key,title)=>{g[key]??='Off';input(b,g,key,title,['Off','On'])}
 toggle('ssao','Ambient occlusion')
 // fields
}
const switches=['ssao']
const fragmentShader=`
varying vec2 v;
uniform sampler2D colorTex,depthTex;
uniform mat4 invVP,oldVP;
uniform vec2 pixel;
uniform vec3 eye,sunDir;
uniform float clock,light;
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
 // effects
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
let pass
function create(){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType})
 const uniforms={}
 for(const k of [...switches,'invVP','oldVP','colorTex','depthTex','pixel','clock','eye','sunDir','light'])uniforms[k]={value:null}
 const material=new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 return {target,uniforms,quad,cam:new T.Camera()}
}
export function render(r,scene,camera,sun,g){
 const enabled=switches.filter(k=>g[k]==='On')
 if(!enabled.length){r.render(scene,camera);return}
 const p=pass??=create()
 const size=r.getDrawingBufferSize(new T.Vector2())
 p.target.setSize(size.x,size.y)
 r.setRenderTarget(p.target);r.render(scene,camera);r.setRenderTarget(null)
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const u=p.uniforms
 for(const k of switches)u[k].value=enabled.includes(k)
 const props={colorTex:p.target.texture,depthTex:p.target.depthTexture,eye:camera.position,
  invVP:vp.clone().invert(),oldVP:p.previous||vp,pixel:new T.Vector2(1/size.x,1/size.y),
  sunDir:sun.position.clone().normalize(),clock:performance.now()/1000,light:sun.intensity}
 for(const k in props)u[k].value=props[k]
 p.previous=vp
 r.render(p.quad,p.cam)
 r.domElement.dataset.pass=enabled.join(',')
}
