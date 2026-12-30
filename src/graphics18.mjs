import * as T from 'three'
const V=T.Vector3,clamp=T.MathUtils.clamp
const tools=[]
function add(key,title,code='',setup=null,header=''){tools.push({key,title,code,setup,header})}
export function editor(old,save){
 const d=document.createElement('dialog')
 d.id='graphics18'
 d.innerHTML=`<style>
 #graphics18{background:#10202d;color:#e3eef6;width:min(720px,94vw);padding:20px;border:1px solid #436074;border-radius:12px;max-height:90vh;overflow:auto}
 #graphics18 h2{margin:0}#graphics18 p{color:#b0c6d9;line-height:1.5}
 #graphics18 article{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:5px}
 #graphics18 label{display:flex;align-items:center;gap:9px;padding:8px;margin:0;background:#203649;color:#e2ebef;border-radius:5px}
 #graphics18 input{width:90px;margin-left:auto}
 #graphics18 input[type=checkbox]{width:16px;margin:0;accent-color:#70dbc5}
 #graphics18 footer{position:sticky;bottom:-20px;background:#10202d;padding:12px 0;display:flex;gap:8px}
 #graphics18 button:last-child{background:#71d9ba;color:#142127;margin-left:auto}
 </style><h2>Driving graphics</h2><p>Enable effects for Play. Save the project to keep these settings. Start with a few effects and check frame time on your device.</p>
 <article>${tools.map(t=>'<label><input type="checkbox" name="'+t.key+'">'+t.title+'</label>').join('')}
 <label>Target FPS<input type="number" name="fps" min="20" max="144" value="60" required></label>
 <label>LOD threshold (pixels)<input type="number" name="lodPixels" value="180" min="20" max="1200" required></label>
 <label>Paint tint<input type="color" name="tint" value="#eb6936"></label><label>Body roughness<input type="number" name="rough" min="0.06" max="1" step="0.01" value="0.22" required></label>
 <label>Clear coat<input type="number" name="coat" min="0" max="1" value="0.9" step="0.05" required></label>
 <label>Initial road wetness %<input name="wetness" type="number" min="0" max="100" value="35" required></label>
 <!-- settings --></article><footer><button id="off18">Clear effects</button><button id="cancel18">Cancel</button><button id="apply18">Apply</button></footer>`
 const track=document.createElement('details')
 track.id='track18';track.innerHTML='<summary style="cursor:pointer;margin:12px 0">Camera keyframes · relative to vehicle</summary><p>Duration to next shot in seconds. X is right, Y is height, Z is behind. The camera looks at the vehicle. Last shot blends back to the first.</p><div></div><button>Add keyframe</button>'
 d.querySelector('footer').before(track)
 const rows=track.querySelector('div')
 function keyframe(data){
  if(rows.children.length>=24)return
  const line=document.createElement('div')
  line.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:5px 0'
  for(const [i,title] of ['Seconds','X','Y','Z','FOV'].entries()){
   const input=document.createElement('input'),label=document.createElement('label')
   Object.assign(input,{type:'number',step:'any',min:[.2,-100,-10,-100,15][i],max:[120,100,100,100,120][i],required:true,value:data[i]})
   input.style.width='58px';label.append(title,input);line.append(label)
  }
  const b=document.createElement('button');b.textContent='Remove';b.onclick=()=>{if(rows.children.length>1)line.remove()}
  line.append(b);rows.append(line)
 }
 for(const row of old?.shots||[[4,4,2,5,45],[4,-4,2,5,50],[4,-5,1,-4,46],[4,4,1,-5,44]])keyframe(row)
 track.querySelector(':scope > button').onclick=()=>keyframe([3,3,2,6,50])
 const inputs=[...d.querySelectorAll('[name]')]
 for(const e of inputs)if(old?.[e.name]!=null){
  if(e.type==='checkbox')e.checked=old[e.name]
  else e.value=old[e.name]
 }
 d.querySelector('#off18').onclick=()=>inputs.forEach(e=>{if(e.type==='checkbox')e.checked=false})
 d.querySelector('#cancel18').onclick=()=>d.close()
 d.querySelector('#apply18').onclick=()=>{
  if(inputs.some(e=>!e.reportValidity()))return
  if([...rows.querySelectorAll('input')].some(e=>!e.checkValidity())){track.open=true;rows.querySelector(':invalid')?.reportValidity();return}
  const shots=[...rows.children].map(row=>[...row.querySelectorAll('input')].map(e=>+e.value))
  save({shots,...Object.fromEntries(inputs.map(e=>[e.name,e.type==='checkbox'?e.checked:e.type==='number'?+e.value:e.value]))})
  d.close()
 }
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
const common=`
uniform bool cabin18;
varying vec2 uv18;
uniform sampler2D colorTex,depthTex,history;
uniform mat4 vp,invVP,previous;
uniform vec3 eye;
uniform vec2 pixel;
uniform float clock,frame;
vec3 world(vec2 uv){
 vec4 p=invVP*vec4(uv*2.-1.,texture2D(depthTex,uv).x*2.-1.,1.);
 return p.xyz/p.w;
}
float rand18(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
bool inside(vec2 p){return min(p.x,p.y)>0.&&max(p.x,p.y)<1.;}
`
export function play(c,api){
 if(c?.wipers)c={...c,drops:true}
 const active=tools.filter(t=>c?.[t.key])
 if(!active.length)return
 const {r,camera}=api,targets=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false}))
 const hud=document.createElement('details')
 hud.id='fx18';hud.open=true
 hud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:12px;max-height:33vh;max-width:54vw;overflow:auto;background:#071924ed;border-radius:8px;padding:7px 12px;color:#bdede6;z-index:44;font:12px/1.55 system-ui'
 hud.innerHTML='<summary style="cursor:pointer">RENDER · LIVE</summary><div></div>'
 document.body.append(hud)
 const uniforms={},pre=[],post=[],clean=[],stats={},previous=new T.Matrix4()
 function uniform(k,value){uniforms[k]={value}}
 for(const name of ['colorTex','depthTex','history','vp','invVP','previous','eye','pixel','clock','frame'])uniform(name,null)
 const f={...api,c,hud,pre,post,clean,stats,uniform,uniforms,frame:0,time:0,scale:1,
  action(title,fn){
   const b=document.createElement('button');b.textContent=title;b.style.margin='3px'
   b.onclick=()=>{b.blur();fn(b)};hud.append(b);return b
  }}
 for(const t of active)t.setup?.(f)
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 uv18;void main(){uv18=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:common+active.map(t=>t.header).join('\n')+`
 void main(){
  vec2 uv=uv18;
  vec3 col=texture2D(colorTex,uv).rgb;
  vec3 p=world(uv),ray=normalize(p-eye);
  float dist=distance(p,eye);
  vec3 normal=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-10));
  if(dot(normal,ray)>0.)normal=-normal;
  ${active.map(t=>'{'+t.code+'}').join('\n')}
  gl_FragColor=vec4(col,texture2D(depthTex,uv).x);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material),screen=new T.Camera()
 quad.frustumCulled=false
 return {
  get frozen(){return !!f.freeze},
  before(ms){
   const dt=f.freeze?0:clamp(ms/1000,0,.1)
   f.time+=dt
   for(const fn of pre)fn(dt,ms)
  },
  pass(input,matrix){
   const out=targets[f.frame%2],last=targets[1-f.frame%2]
   const {width,height}=input
   const valid=last.width===width&&last.height===height
   out.setSize(width,height)
   const data={colorTex:input.texture,depthTex:input.depthTexture,history:last.texture,vp:matrix,invVP:matrix.clone().invert(),previous,eye:camera.position,pixel:new T.Vector2(1/width,1/height),clock:f.time,frame:valid?f.frame:0}
   for(const k in data)uniforms[k].value=data[k]
   r.setRenderTarget(out);r.render(quad,screen);r.setRenderTarget(null)
   previous.copy(matrix);f.frame++
   return out.texture
  },
  after(){
   for(const fn of post)fn()
   const canvas=r.domElement
   canvas.dataset.fx18=active.map(t=>t.key).join(',')
   canvas.dataset.frames18=f.frame
   if(f.frame%4===1||f.frame<3){
    hud.querySelector('div').textContent=[canvas.width+' × '+canvas.height,...active.map(t=>stats[t.key]||t.title)].join(' · ')
   }
  },
  close(){
   for(const fn of clean)fn()
   for(const t of targets)t.dispose()
   material.dispose();quad.geometry.dispose();hud.remove()
   delete r.domElement.dataset.fx18;delete r.domElement.dataset.frames18
  }
 }
}
// Diffuse single-bounce irradiance from visible surfaces. Each tap samples a projected patch.
add('gi','Global illumination',`
 if(dist<90.){
  vec3 energy=vec3(0.);
  for(int i=0;i<12;i++){
   float a=float(i)*2.39996;
   vec2 q=uv+vec2(cos(a),sin(a))*pixel*(5.+float(i)*3.5);
   if(!inside(q))continue;
   vec3 s=world(q),L=s-p;
   vec3 n=normalize(cross(world(q+vec2(pixel.x,0.))-s,world(q+vec2(0.,pixel.y))-s)+vec3(1e-9));
   float d2=dot(L,L);
   L*=inversesqrt(.0001+d2);
   float form=max(0.,dot(normal,L))*max(0.,dot(n,-L))/(1.+d2*.35);
   energy+=texture2D(colorTex,q).rgb*form;
  }
  col+=min(col,vec3(1.))*energy*(2./12.);
 }`)
add('ssr','Screen-space reflections',`
 if(dist<85.){
  vec3 rd=reflect(ray,normal),origin=p+normal*.055;
  for(int i=1;i<=22;i++){
   float t=float(i);vec3 probe=origin+rd*(.025*t*t+.05);
   vec4 projected=vp*vec4(probe,1.);
   if(projected.w<=0.)break;
   vec2 q=projected.xy/projected.w*.5+.5;
   if(!inside(q))break;
   float gap=distance(eye,probe)-distance(eye,world(q));
   if(gap>0.&&gap<.13+.035*t){
    vec2 edge=min(q,1.-q);
    float fresnel=.12+.48*pow(1.-clamp(dot(-ray,normal),0.,1.),4.);
    col=mix(col,texture2D(colorTex,q).rgb,fresnel*smoothstep(0.,.08,min(edge.x,edge.y)));break;
   }
  }
 }`)
// Trace secondary shadow and reflected rays against bounded scene proxies in the fragment processor.
add('rays','GPU ray tracing',`
 if(dist<100.){
  vec3 rd=reflect(ray,normal),o=p+.045*normal;
  float nearest=85.;vec3 bounce=vec3(0.);bool shade=false;
  for(int i=0;i<24;i++){
   if(i>=boxes18)break;
   vec3 lo=min18[i],hi=max18[i];
   if(all(greaterThan(o,lo-.05))&&all(lessThan(o,hi+.05)))continue;
   float t=box18(o,rd,lo,hi);
   if(t>0.&&t<nearest){nearest=t;bounce=tint18[i];}
   if(dot(normal,sun18)>0.&&box18(o,sun18,lo,hi)>0.)shade=true;
  }
  if(shade)col*=.72;
  if(nearest<85.)col=mix(col,bounce,.23/(1.+nearest*.13));
 }`,f=>{
 const lo=[],hi=[],colors=[]
 for(let i=0;i<24;i++){lo.push(new V());hi.push(new V());colors.push(new T.Color())}
 f.uniform('min18',lo);f.uniform('max18',hi);f.uniform('tint18',colors)
 f.uniform('boxes18',0);f.uniform('sun18',new V())
 const gl=f.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
 const mode=/swiftshader|llvmpipe|software/i.test(name)?'Software WebGL':'WebGL'
 f.pre.push(()=>{
  let count=0
  for(const m of [f.player(),...f.meshes]){
   if(count===24)break
   if(!m?.visible||count&&m===f.player())continue
   const box=new T.Box3().setFromObject(m)
   if(box.isEmpty()||box.distanceToPoint(f.camera.position)>85)continue
   lo[count].copy(box.min);hi[count].copy(box.max)
   colors[count].set(m.material?.color||f.g.objects[f.meshes.indexOf(m)]?.color||0x988f88)
   count++
  }
  f.uniforms.boxes18.value=count;f.uniforms.sun18.value.copy(f.sun.position).normalize()
  f.stats.rays=mode+' rays · '+count+' bounds'
 })
},`
uniform vec3 min18[24],max18[24],tint18[24],sun18;
uniform int boxes18;
float box18(vec3 o,vec3 d,vec3 lo,vec3 hi){
 vec3 a=(lo-o)/(d+vec3(.000001)),b=(hi-o)/(d+vec3(.000001));
 vec3 t=min(a,b),s=max(a,b);
 float entry=max(t.x,max(t.y,t.z)),exitT=min(s.x,min(s.y,s.z));
 return entry<exitT&&entry>.001?entry:-1.;
}`)
add('taa','Temporal anti-aliasing',`
 vec4 old=previous*vec4(p,1.);
 vec3 coord=old.xyz/old.w*.5+.5;
 if(frame>0.&&old.w>0.&&inside(coord.xy)){
  vec4 saved=texture2D(history,coord.xy);
  vec3 lo=col,hi=col;
  for(int i=0;i<4;i++){
   vec2 d=i<2?vec2(i==0?1.:-1.,0.):vec2(0.,i==2?1.:-1.);
   vec3 tap=texture2D(colorTex,uv+d*pixel).rgb;
   lo=min(lo,tap);hi=max(hi,tap);
  }
  float keep=1.-smoothstep(.0003,.0015,abs(saved.a-coord.z));
  col=mix(col,clamp(saved.rgb,lo,hi),keep*.82);
 }`,f=>{
 const jitter=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]]
 const base=new T.Matrix4()
 f.pre.push(()=>{
  const [x,y]=jitter[f.frame%8],m=f.camera.projectionMatrix
  base.copy(m)
  m.elements[8]+=(x-.5)*2/f.r.domElement.width;m.elements[9]+=(y-.5)*2/f.r.domElement.height
  f.camera.projectionMatrixInverse.copy(m).invert()
  f.stats.taa='TAA · sample '+(f.frame%8+1)
 })
 f.post.push(()=>{f.camera.projectionMatrix.copy(base);f.camera.projectionMatrixInverse.copy(base).invert()})
})
add('dynamic','Dynamic resolution','',f=>{
 let avg=1000/f.c.fps
 const start=f.r.getPixelRatio()
 f.pre.push((dt,ms)=>{
  avg+=.18*(Math.min(ms,150)-avg)
  if(f.frame%8===3){
   const budget=1000/f.c.fps
   f.scale=clamp(f.scale+(avg>budget*1.12?-.1:avg<budget*.85?.05:0),.5,1)
   const scale=start*f.scale
   if(f.r.getPixelRatio()!==scale)f.r.setPixelRatio(scale)
  }
  f.stats.dynamic='Render scale '+Math.round(f.scale*100)+'% · '+avg.toFixed(1)+' ms'
 })
 f.clean.push(()=>f.r.setPixelRatio(start))
})
// Ballistic motion and recycling are evaluated per vertex on the GPU.
function plume(f,count,smoke=false){
 const geometry=new T.BufferGeometry(),seeds=new Float32Array(count*3)
 for(let i=0;i<seeds.length;i++)seeds[i]=((i*16807+23)%65521)/65521
 geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
 const uniforms={clock:{value:0},origin:{value:new V()},side:{value:new V()},motion:{value:new V()},strength:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`uniform float clock,strength;uniform vec3 origin,side,motion;varying float fade;
 void main(){
  float t=fract(clock*${smoke?'.54':'1.15'}+position.x);
  vec3 v=motion+vec3((position.y-.5)*2.,.3+position.z*1.7,(position.x-.5)*2.);
  vec3 p=origin+side*sign(position.y-.5)+v*t;
  p.y+=${smoke?'t*t*.65':'-1.25*t*t'};
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp((${smoke?'24.+t*245.':'6.+position.z*24.'})/max(1.,-eye.z),1.,90.);
  fade=strength*(1.-t);
 }`,fragmentShader:`varying float fade;void main(){
  float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(${smoke?'.67,.71,.73':'.74,.54,.32'},a*fade*${smoke?'.095':'.52'});
 }`})
 const points=new T.Points(geometry,mat);points.frustumCulled=false;f.scene.add(points)
 f.clean.push(()=>{points.removeFromParent();mat.dispose();geometry.dispose()})
 f.pre.push(()=>{
  const player=f.player(),q=f.rig()?.rotation||player.quaternion,s=f.state()
  uniforms.clock.value=f.time
  uniforms.origin.value.set(0,-.58,1.35).applyQuaternion(q).add(player.position)
  uniforms.side.value.set(.9,0,0).applyQuaternion(q)
  uniforms.motion.value.set(0,0,clamp(Math.abs(s.speed)*.55,1,12)).applyQuaternion(q)
  uniforms.strength.value=smoke?f.smoke||0:clamp(Math.abs(s.speed)*.38,0,1)
  points.visible=uniforms.strength.value>.005
  if(!smoke)f.stats.gpu='GPU dust · '+(points.visible?count:0)+' particles'
 })
}
add('gpu','GPU particles','',f=>plume(f,2048))
function staticMeshes(f,visit){
 for(const [i,root] of f.meshes.entries()){
  const o=f.g.objects[i]
  if(o.rig||o.shape==='Truck'||o.role==='Player'||o.role==='Building')continue
  root.traverse(m=>{
   const g=m.geometry
   if(m.isMesh&&!m.isSkinnedMesh&&!m.isInstancedMesh&&!Array.isArray(m.material)&&g?.attributes.position?.count>120&&!Object.keys(g.morphAttributes).length)visit(m,g)
  })
 }
}
add('pages','Virtualized geometry','',f=>{
 const pages=[],sources=[]
 staticMeshes(f,(m,g)=>{
  const pos=g.attributes.position,idx=g.index?.array||Array.from({length:pos.count},(_,i)=>i)
  const triangles=[]
  for(let i=0;i<idx.length;i+=3)triangles.push(i)
  function split(ids){
   const bounds=new T.Box3(),v=new V()
   for(const i of ids)for(let j=0;j<3;j++)bounds.expandByPoint(v.fromBufferAttribute(pos,idx[i+j]))
   if(ids.length<=192){
    pages.push({m,g,bounds,indices:ids.flatMap(i=>[idx[i],idx[i+1],idx[i+2]])});return
   }
   const d=bounds.getSize(new V()),axis=d.x>d.y&&d.x>d.z?'getX':d.y>d.z?'getY':'getZ'
   ids.sort((a,b)=>pos[axis](idx[a])-pos[axis](idx[b]))
   const n=ids.length>>1;split(ids.slice(0,n));split(ids.slice(n))
  }
  split(triangles)
  sources.push({m,original:m.material})
  m.material=m.material.clone();m.material.visible=false
 })
 function drop(p){
  if(!p.mesh)return
  f.releaseLOD?.(p.mesh);p.mesh.removeFromParent();p.mesh.geometry.dispose();p.mesh=null
 }
 const frustum=new T.Frustum(),tmp=new T.Box3(),vp=new T.Matrix4()
 f.pre.push(()=>{
  f.camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(f.camera.projectionMatrix,f.camera.matrixWorldInverse))
  let resident=0
  for(const p of pages){
   p.m.updateWorldMatrix(true,false)
   tmp.copy(p.bounds).applyMatrix4(p.m.matrixWorld)
   if(!frustum.intersectsBox(tmp)||tmp.distanceToPoint(f.camera.position)>350){drop(p);continue}
   if(!p.mesh){
    const geo=new T.BufferGeometry()
    for(const [name,attr] of Object.entries(p.g.attributes)){
     const a=new attr.array.constructor(p.indices.length*attr.itemSize)
     let i=0
     for(const index of p.indices)for(let j=0;j<attr.itemSize;j++)a[i++]=attr.isInterleavedBufferAttribute?attr.array[index*attr.data.stride+attr.offset+j]:attr.array[index*attr.itemSize+j]
     geo.setAttribute(name,new T.BufferAttribute(a,attr.itemSize,attr.normalized))
    }
    p.mesh=new T.Mesh(geo,sources.find(q=>q.m===p.m).original)
    p.mesh.castShadow=p.m.castShadow;p.mesh.receiveShadow=p.m.receiveShadow
    p.m.add(p.mesh);f.registerLOD?.(p.mesh,geo)
   }
   resident++
  }
  f.stats.pages='Resident pages '+resident+' / '+pages.length
 })
 f.clean.push(()=>{pages.forEach(drop);for(const {m,original} of sources){m.material.dispose();m.material=original}})
})
function simplify(g,cells){
 const pos=g.attributes.position,index=g.index?.array||Array.from({length:pos.count},(_,i)=>i)
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new V()),origin=g.boundingBox.min,map=new Map(),vertices=[]
 for(let i=0;i<pos.count;i++){
  const v=new V().fromBufferAttribute(pos,i).sub(origin)
  const k=['x','y','z'].map(a=>Math.round(v[a]*cells/(size[a]||1))).join(',')
  if(!map.has(k))map.set(k,i)
  vertices.push(map.get(k))
 }
 const kept=[]
 for(let i=0;i<index.length;i+=3){
  const a=vertices[index[i]],b=vertices[index[i+1]],c=vertices[index[i+2]]
  if(a!==b&&a!==c&&b!==c)kept.push(a,b,c)
 }
 const out=g.clone()
 if(kept.length){out.setIndex(kept);out.clearGroups();out.computeVertexNormals()}
 return out
}
add('lod','Automatic LOD','',f=>{
 const list=[]
 function register(m,g){
  g.computeBoundingSphere()
  const levels=[g,simplify(g,9),simplify(g,4)]
  list.push({m,levels})
 }
 if(!f.c.pages)staticMeshes(f,register)
 f.registerLOD=register
 f.releaseLOD=m=>{
  const i=list.findIndex(e=>e.m===m)
  if(i<0)return
  const {levels}=list.splice(i,1)[0]
  m.geometry=levels[0];levels.slice(1).forEach(g=>g.dispose())
 }
 f.pre.push(()=>{
  let saved=0
  for(const {m,levels} of list){
   m.updateWorldMatrix(true,false)
   const s=levels[0].boundingSphere.clone().applyMatrix4(m.matrixWorld)
   const pixels=s.radius*f.r.domElement.height/(Math.max(.01,s.center.distanceTo(f.camera.position))*Math.tan(f.camera.fov*Math.PI/360))
   const level=pixels>f.c.lodPixels?0:pixels>f.c.lodPixels*.45?1:2
   m.geometry=levels[level]
   saved+=(levels[0].index?.count||levels[0].attributes.position.count)-(m.geometry.index?.count||m.geometry.attributes.position.count)
  }
  f.stats.lod='LOD · '+list.length+' meshes · '+Math.round(saved/3)+' triangles saved'
 })
 f.clean.push(()=>{for(const q of [...list])f.releaseLOD(q.m)})
})
add('pom','Parallax occlusion',`
 if(dist<42.&&normal.y>.65){
  vec2 coord=p.xz*1.65;
  vec2 stepUV=ray.xz*.046/(max(.15,abs(ray.y))*12.);
  float layer=0.;
  for(int i=0;i<12;i++){
   float height=stone18(coord);
   if(layer>=1.-height)break;
   coord+=stepUV;layer+=1./12.;
  }
  float cavity=stone18(coord);
  float rim=stone18(coord+vec2(.006,.004));
  col*=mix(1.,clamp(.77+.28*cavity+(cavity-rim)*.75,.5,1.35),1.-smoothstep(20.,42.,dist));
 }`,null,`
 float stone18(vec2 p){
  vec2 q=fract(p);
  float edge=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
  return smoothstep(.005,.07,edge)*(.67+.2*rand18(floor(p*32.)));
 }`)
add('terrain','Tessellated terrain','',f=>{
 const terrain=f.terrainMesh
 if(!terrain){f.stats.terrain='Add terrain to subdivide';return}
 const src=terrain.geometry,dim=96,scale=terrain.scale.x/4
 const g=new T.PlaneGeometry(dim*scale/3,dim*scale/3,dim,dim).rotateX(-Math.PI/2)
 const pos=g.attributes.position
 const colors=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3)
 g.setAttribute('color',colors)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.frustumCulled=false;m.receiveShadow=true;f.scene.add(m)
 function sample(a,k,x,z,channel){
  const raw=i=>a.array[i*a.itemSize+channel]
  return raw(k)*(1-Math.max(x,z))+raw(k+258)*Math.min(x,z)+(x>z?raw(k+1)*(x-z):raw(k+257)*(z-x))
 }
 let prior=''
 f.pre.push(()=>{
  const p=f.player().position,x=clamp(Math.round(p.x/scale)+112,0,223),z=clamp(Math.round(p.z/scale)+112,0,223)
  const key=x+','+z+','+src.attributes.position.version
  if(prior===key)return
  prior=key
  m.position.set((x-112)*scale,0,(z-112)*scale)
  for(let i=0;i<pos.count;i++){
   const a=i%(dim+1),b=Math.floor(i/(dim+1)),k=x+Math.floor(a/3)+(z+Math.floor(b/3))*257
   const u=a%3/3,v=b%3/3
   const edge=clamp(Math.min(a,b,dim-a,dim-b)/6,0,1)
   const micro=.017*edge*(1+Math.sin((a+3*x)*1.81)*Math.cos((b+3*z)*2.69))
   pos.setY(i,sample(src.attributes.position,k,u,v,1)+micro)
   for(let j=0;j<3;j++)colors.array[3*i+j]=sample(src.attributes.color,k,u,v,j)
  }
  pos.needsUpdate=colors.needsUpdate=true;g.computeVertexNormals()
  f.stats.terrain='Terrain · '+g.index.count/3+' near triangles'
 })
 f.clean.push(()=>{m.removeFromParent();m.material.dispose();g.dispose()})
})
function finish(f){
 const painted=[]
 for(const [i,root] of f.meshes.entries()){
  if(!f.g.objects[i]?.rig&&f.g.objects[i]?.shape!=='Truck')continue
  const panels=root.userData.panels?.map(p=>p.m)||[]
  root.traverse(m=>{
   const old=m.material
   if(!m.isMesh||!old?.isMeshStandardMaterial)return
   const rig=!!m.geometry.attributes.wearMask
   if(!rig&&(!panels.includes(m)||/Cab|glass|window|lamp|Tire|Bumper|Frame|Engine|Grille/i.test(m.name)))return
   const mat=new T.MeshPhysicalMaterial()
   T.MeshStandardMaterial.prototype.copy.call(mat,old)
   mat.defines={STANDARD:'',PHYSICAL:''}
   mat.metalness=.54;mat.roughness=f.c.rough??.22
   mat.sheen=.24;mat.sheenColor.set(f.c.tint||'#eb6936')
   if(!rig)mat.color.copy(mat.sheenColor)
   mat.onBeforeCompile=shader=>{
    old.onBeforeCompile(shader,f.r)
    if(rig){
     shader.uniforms.tint18={value:mat.sheenColor}
     shader.fragmentShader='uniform vec3 tint18;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(diffuseColor.r>diffuseColor.b*1.25) diffuseColor.rgb=tint18;')
    }
    if(f.c.flake){
     shader.vertexShader='varying vec3 flakePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflakePos='+(rig?'restPos':'position')+';')
     shader.fragmentShader='varying vec3 flakePos;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      vec3 cell=floor(flakePos*175.);
      float speckle=fract(sin(dot(cell,vec3(9.17,41.4,16.8)))*42752.);
      float fleck18=smoothstep(.89,.995,speckle)*clamp(10./length(vViewPosition),0.,1.);
      roughnessFactor=mix(roughnessFactor,.1,fleck18);
      diffuseColor.rgb+=vec3(.28,.22,.13)*fleck18;`)
    }
   }
   mat.customProgramCacheKey=()=>'relay18-'+rig+'-'+!!f.c.flake
   m.material=mat;painted.push(mat)
   f.clean.push(()=>{m.material=old;mat.dispose()})
  })
 }
 return painted
}
add('paint','Automotive paint','',f=>{
 f.paint=finish(f);f.stats.paint='Physical paint · '+f.paint.length+' panels'
})
add('flake','Metallic flakes and clear coat','',f=>{
 f.paint??=finish(f)
 for(const mat of f.paint){mat.clearcoat=f.c.coat??.9;mat.clearcoatRoughness=.085;mat.needsUpdate=true}
 f.stats.flake='Clear coat '+Math.round((f.c.coat??.9)*100)+'% · flakes on '+f.paint.length
})
function cabin(f){
 if(f.cabin)return
 const u={view:true,car:null}
 f.cabin=u
 f.uniform('cabin18',true)
 f.action('Toggle cockpit',()=>u.view=!u.view)
 f.pre.push(()=>{
  const m=f.player(),camera=f.camera
  const active=u.view&&!f.directing
  f.uniforms.cabin18.value=active
  if(!active)return
  const q=f.rig()?.rotation||m.quaternion
  camera.position.set(-.32,.69,-.25).applyQuaternion(q).add(m.position)
  camera.quaternion.copy(q);camera.rotateX(-.07)
  camera.updateMatrixWorld()
  u.car=m;u.visible=m.visible;m.visible=false
 })
 f.post.push(()=>{if(u.car){u.car.visible=u.visible;u.car=null}})
}
add('glass','Windshield refraction',`
 if(cabin18){
  vec2 q=uv*2.-1.;
  vec3 incident=normalize(vec3(q*vec2(.85,.48),-1.));
  vec3 n=normalize(vec3(q.x*.17,.32+q.y*.09,1.));
  vec3 path=refract(incident,n,1./1.52);
  vec2 offset=.009*(path.xy/abs(path.z)-incident.xy);
  float fresnel=.04+.96*pow(1.-max(0.,dot(n,-incident)),5.);
  col=mix(texture2D(colorTex,clamp(uv+offset,0.,1.)).rgb*vec3(.93,.985,.97),vec3(.54,.69,.81),fresnel);
  float frameEdge=max(abs(q.x)*(1.+.055*q.y),abs(q.y)*.98);
  col=mix(col,vec3(.026,.037,.05),smoothstep(.93,.96,frameEdge));
 }`,f=>{
 cabin(f)
 for(const root of f.meshes)for(const {m} of root.userData.panels||[])if(m.name==='Cab'){
  const old=m.material
  const glass=new T.MeshPhysicalMaterial({ior:1.52,transmission:.76,thickness:.008,color:0xa3c2cb,roughness:.09})
  m.material=glass;f.clean.push(()=>{m.material=old;glass.dispose()})
 }
 f.pre.push(()=>f.stats.glass=f.uniforms.cabin18.value?'Glass · IOR 1.52':'Glass · exterior')
})
function rain(f){
 if(f.rain)return
 cabin(f)
 const data=new Uint8Array(256*128)
 const tex=new T.DataTexture(data,256,128,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter
 f.uniform('rain18',tex)
 let wash=0
 f.action('Washer spray',()=>wash=2)
 const drops=[]
 function spawn(n){
  while(n-->0&&drops.length<280)drops.push({x:Math.random()*256,y:Math.random()*128,r:Math.random()*1.5+.55})
 }
 f.rain=drops
 f.pre.push(dt=>{
  const s=f.state()
  if(s.weather==='Rain'||wash>0)spawn(Math.ceil(dt*95))
  wash-=dt
  data.fill(0)
  for(let i=drops.length-1;i>=0;i--){
   const d=drops[i]
   d.y+=dt*(Math.abs(s.speed)*.4-2.5)*d.r*d.r;d.x+=dt*(d.x-128)*.022
   if(d.y<0||d.y>128||d.x<0||d.x>256||f.swept?.(d)){drops.splice(i,1);continue}
   for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
    const x=Math.floor(d.x)+k,y=Math.floor(d.y)+j
    if(x<0||y<0||x>=256||y>=128)continue
    const h=1-((x-d.x)**2+(y-d.y)**2)/(d.r*d.r)
    if(h>0)data[x+y*256]=Math.round(255*Math.sqrt(h))
   }
  }
  tex.needsUpdate=true
  f.stats.drops='Glass drops '+drops.length
 })
 f.clean.push(()=>tex.dispose())
}
const rainShader=`
 if(cabin18){
  float h=texture2D(rain18,uv).r;
  vec2 n=vec2(texture2D(rain18,uv+vec2(.004,0.)).r-h,texture2D(rain18,uv+vec2(0.,.008)).r-h);
  col=mix(col,texture2D(colorTex,uv+n*.032).rgb+max(n.y,0.)*.65,min(1.,h*2.));
 }`
add('drops','Rain droplets',rainShader,rain,'uniform sampler2D rain18;')
add('wipers','Windshield wipers',`
 if(cabin18){
  for(int i=0;i<2;i++){
   vec2 rel=(uv-vec2(.16+.47*float(i),.025))*vec2(2.,1.);
   vec2 dir=vec2(cos(angle18),sin(angle18));
   float t=clamp(dot(dir,rel),0.,.81);
   float d=length(rel-dir*t);
   col=mix(col,vec3(.012),1.-smoothstep(.006,.014,d));
  }
 }`,f=>{
 rain(f)
 let sweeping=true,phase=0
 f.uniform('angle18',.09)
 f.action('Toggle wipers',()=>sweeping=!sweeping)
 f.pre.unshift(dt=>{
  const old=f.uniforms.angle18.value
  if(sweeping||phase>0)phase+=dt*4.1
  if(phase>2*Math.PI)phase=sweeping?phase-2*Math.PI:0
  const angle=.09+.95*(1-Math.cos(phase))
  f.uniforms.angle18.value=angle
  f.swept=d=>[.16,.63].some(x=>{
   const a=(d.x/256-x)*2,b=d.y/128-.025,t=Math.atan2(b,a)
   return old!==angle&&Math.hypot(a,b)<.82&&t>=Math.min(old,angle)-.02&&t<=Math.max(old,angle)+.02
  })
  f.stats.wipers=sweeping?'Wipers sweeping':'Wipers parking'
 })
},'uniform float angle18;')
add('wet','Dynamic wet roads',`
 if(normal.y>.8&&dist<70.){
  float puddle=smoothstep(.12,.92,wet18+.17*sin(p.x*1.5)*cos(p.z*1.2));
  float film=clamp(wet18*.57+puddle*.43,0.,1.);
  vec3 r=reflect(ray,normal);
  float highlight=pow(max(0.,dot(r,light18)),70.);
  float fresnel=pow(1.-abs(dot(normal,ray)),3.);
  col*=1.-film*.36;
  col+=film*(highlight*.68+fresnel*vec3(.17,.23,.28));
 }`,f=>{
 let water=(f.c.wetness??35)/100
 f.uniform('wet18',water);f.uniform('light18',new V())
 f.action('Soak road',()=>water=1)
 f.pre.push(dt=>{
  water=clamp(water+dt*(f.state().weather==='Rain'?.18:-.015),0,1)
  f.uniforms.wet18.value=water;f.uniforms.light18.value.copy(f.sun.position).normalize()
  f.stats.wet='Road film '+Math.round(water*100)+'%'
 })
},'uniform float wet18;uniform vec3 light18;')
add('smoke','Tire smoke','',f=>{
 f.smoke=0
 f.pre.push(dt=>{
  const s=f.state()
  const skid=Math.max(s.slip,s.brake?.67:0)
  const power=clamp((skid-.12)*Math.abs(s.speed)*.32,0,1)
  f.smoke=Math.max(power,f.smoke*Math.exp(-dt*1.8))
  f.stats.smoke='Tire smoke '+Math.round(f.smoke*100)+'%'
 })
 plume(f,480,true)
})
add('heat','Engine heat distortion',`
 if(heat18.z>0.){
  vec2 d=(uv-heat18.xy)*vec2(2.6,1.);
  float mask=(1.-smoothstep(.01,.18,length(d)))*heat18.z;
  vec2 wobble=vec2(sin(uv.y*147.+clock*5.),cos(uv.x*184.-clock*7.));
  col=mix(col,texture2D(colorTex,uv+.006*wobble*mask).rgb,mask);
 }`,f=>{
 const point=new V()
 f.uniform('heat18',point)
 f.pre.push(()=>{
  const player=f.player()
  f.camera.updateMatrixWorld()
  point.set(.58,-.08,2).applyQuaternion(f.rig()?.rotation||player.quaternion).add(player.position)
  point.y+=.48
  point.project(f.camera)
  const heat=clamp(f.state().rpm/4700,0,1)
  point.set(.5+.5*point.x,.5+.5*point.y,point.z<1&&point.z>0?heat:0)
  f.stats.heat='Exhaust shimmer '+Math.round(100*heat)+'%'
 })
},'uniform vec3 heat18;')
add('director','Cinematic camera','',f=>{
 const shots=f.c.shots||[[5,4,2,5,45]]
 const original=f.camera.fov
 let play=true,index=0,time=0
 f.directing=true
 f.action('Pause shot',b=>{play=!play;b.textContent=play?'Pause shot':'Resume shot'})
 f.action('Next shot',()=>{index=(index+1)%shots.length;time=0})
 f.action('Driving camera',b=>{
  f.directing=!f.directing;b.textContent=f.directing?'Driving camera':'Cinematic camera'
  f.camera.fov=original;f.camera.updateProjectionMatrix()
 })
 f.pre.unshift(dt=>{
  if(!f.directing){f.stats.director='Driving camera';return}
  if(play)time+=dt
  if(time>=shots[index][0]){time=0;index=(index+1)%shots.length}
  const a=shots[index],b=shots[(index+1)%shots.length],t=time/a[0],k=t*t*(3-2*t)
  const position=new V(...a.slice(1,4)),next=new V(...b.slice(1,4))
  position.lerp(next,k)
  if(position.length()<1.5)position.y+=2
  const car=f.player()
  position.applyQuaternion(f.rig()?.rotation||car.quaternion).add(car.position)
  f.camera.position.copy(position)
  f.camera.lookAt(car.position.clone().add(new V(0,.4,0)))
  f.camera.fov=a[4]+(b[4]-a[4])*k;f.camera.updateProjectionMatrix();f.camera.updateMatrixWorld()
  f.stats.director='Shot '+(index+1)+' / '+shots.length+' · '+f.camera.fov.toFixed(1)+'°'
 })
 f.clean.push(()=>{f.camera.fov=original;f.camera.updateProjectionMatrix()})
})
// Software WebGL may expose a live canvas track but deliver no frames to MediaRecorder.
// Feed timestamped frames directly to the browser VP8 encoder and mux the video-only WebM.
function webm18(frames,width,height){
 function uint(n,len=1){
  const a=new Uint8Array(len)
  for(let i=len-1;i>=0;i--){a[i]=n%256;n=Math.floor(n/256)}
  return a
 }
 function tag(id,...parts){
  const content=new Blob(parts)
  let len=1
  while(content.size>=2**(7*len)-1)len++
  const head=uint(content.size,len);head[0]|=1<<(8-len)
  return new Blob([uint(id,Math.ceil(Math.log2(id+1)/8)),head,content])
 }
 const header=tag(0x1a45dfa3,tag(0x4286,uint(1)),tag(0x42f7,uint(1)),tag(0x42f2,uint(4)),tag(0x42f3,uint(8)),tag(0x4282,'webm'),tag(0x4287,uint(2)),tag(0x4285,uint(2)))
 const duration=new DataView(new ArrayBuffer(8))
 duration.setFloat64(0,frames.at(-1).time+33)
 const info=tag(0x1549a966,tag(0x2ad7b1,uint(1000000,3)),tag(0x4d80,'Relay'),tag(0x5741,'Relay'),tag(0x4489,duration))
 const tracks=tag(0x1654ae6b,tag(0xae,tag(0xd7,uint(1)),tag(0x73c5,uint(1)),tag(0x83,uint(1)),tag(0x86,'V_VP8'),tag(0xe0,tag(0xb0,uint(width,2)),tag(0xba,uint(height,2)))))
 const clusters=frames.map(({key,time,bytes})=>tag(0x1f43b675,tag(0xe7,uint(time,4)),tag(0xa3,new Uint8Array([129,0,0,key?128:0]),bytes)))
 return new Blob([header,tag(0x18538067,info,tracks,...clusters)],{type:'video/webm'})
}
function encode18(surface,button){
 const {width,height}=surface,frames=[],start=performance.now()
 let count=0
 const encoder=new VideoEncoder({
  output(chunk){const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);frames.push({time:Math.round(chunk.timestamp/1000),bytes,key:chunk.type==='key'})},
  error(){button.textContent='Encoding failed'}
 })
 encoder.configure({codec:'vp8',width,height,framerate:30,bitrate:5000000,latencyMode:'realtime',hardwareAcceleration:'prefer-software'})
 return {
  state:'recording',
  push(){
   if(encoder.state!=='configured'||encoder.encodeQueueSize>4)return
   const frame=new VideoFrame(surface,{timestamp:Math.round((performance.now()-start)*1000)})
   encoder.encode(frame,{keyFrame:count++%60===0});frame.close()
  },
  async stop(){
   if(encoder.state!=='configured')return
   try{
    await encoder.flush()
    if(frames.length)download18(webm18(frames,width,height),'Relay-drive.webm')
    else button.textContent='No frames · retry'
   }catch{button.textContent='Encoding failed'}
   finally{if(encoder.state!=='closed')encoder.close()}
  }
 }
}
function download18(blob,file){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=file
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
add('capture','Photo and video','',f=>{
 const canvas=f.r.domElement
 let snap=false,rec=null,stream,angle=0,zoom=1,last=0
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d',{willReadFrequently:true})
 const gl=f.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=ext&&/swiftshader|software|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 let pixels
 function copyFrame(){
  if(cpu){
   const w=canvas.width,h=canvas.height
   if(!pixels||pixels.width!==w||pixels.height!==h)pixels=new ImageData(w,h)
   const bytes=new Uint8Array(pixels.data.buffer)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
   for(let i=0;i<Math.floor(h/2);i++){
    const first=i*w*4,last=(h-i-1)*w*4,row=bytes.slice(first,first+w*4)
    bytes.copyWithin(first,last,last+w*4);bytes.set(row,last)
   }
   ctx.putImageData(pixels,0,0)
  }else ctx.drawImage(canvas,0,0,surface.width,surface.height)
  rec?.push?.()
  stream?.getVideoTracks()[0]?.requestFrame?.()
 }
 const base=new V(),q=new T.Quaternion()
 function stop(){
  if(rec?.state==='recording')rec.stop()
  else stream?.getTracks().forEach(t=>t.stop())
  rec=null
 }
 f.action('Photo mode',b=>{
  f.freeze=!f.freeze;b.textContent=f.freeze?'Resume driving':'Photo mode'
  if(f.freeze){
   base.copy(f.camera.position);q.copy(f.camera.quaternion)
   zoom=1;angle=0
  }
 })
 f.action('Orbit left',()=>angle-=.23);f.action('Orbit right',()=>angle+=.23)
 f.action('Zoom in',()=>zoom=Math.max(.35,zoom*.85))
 f.action('Zoom out',()=>zoom=Math.min(4,zoom*1.15))
 f.action('Save PNG',()=>snap=true)
 f.action('Record video',b=>{
  if(rec){stop();b.textContent='Record video';return}
  try{
   const type=['video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t))
   if(!type||!canvas.captureStream)throw Error('Capture unavailable')
   surface.width=canvas.width+(canvas.width%2);surface.height=canvas.height+(canvas.height%2)
   if(cpu&&globalThis.VideoEncoder&&globalThis.VideoFrame){
    rec=encode18(surface,b);last=0;b.textContent='Stop video';return
   }
   stream=surface.captureStream(30)
   const captured=stream
   const chunks=[]
   rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8000000})
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onstop=()=>{captured.getTracks().forEach(t=>t.stop());if(!chunks.length){b.textContent='No frames · retry';return}download18(new Blob(chunks,{type}),'Relay-drive.'+(type.includes('mp4')?'mp4':'webm'))}
   rec.start();last=0;b.textContent='Stop video'
  }catch(e){stop();b.textContent='Video unavailable'}
 })
 f.pre.push(()=>{
  if(f.freeze){
   const target=f.player().position
   f.camera.position.copy(base).sub(target).applyAxisAngle(new V(0,1,0),angle).multiplyScalar(zoom).add(target)
   if(angle||zoom!==1)f.camera.lookAt(target)
   else f.camera.quaternion.copy(q)
   f.camera.updateMatrixWorld()
  }
  f.stats.capture=rec?'Recording':f.freeze?'Photo paused':'Ready to capture'
 })
 f.post.push(()=>{
  if(rec?.state==='recording'&&performance.now()-last>=33){copyFrame();last=performance.now()}
  if(!snap)return
  snap=false
  canvas.toBlob(b=>{if(b)download18(b,'Relay-photo.png')},'image/png')
 })
 f.clean.push(stop)
})
// passes

