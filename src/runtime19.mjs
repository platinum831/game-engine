import * as T from 'three'
import {mergeGeometries} from './package/examples/jsm/utils/BufferGeometryUtils.js'
import {wasm} from './kernel19.mjs'
const V=T.Vector3,clamp=T.MathUtils.clamp,features=[]
function add(id,title,start){features.push({id,title,start})}
export function editor(old,save){
 const d=document.createElement('dialog')
 d.id='runtime19'
 d.innerHTML=`<style>
 #runtime19{color:#d9ebf5;background:#122432;border:1px solid #536d7e;border-radius:12px;width:min(730px,94vw);padding:18px;max-height:88vh;overflow:auto}
 #runtime19 p{line-height:1.45;color:#aec7d4}
 #runtime19 article{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:5px}
 #runtime19 label{background:#20394b;border-radius:5px;display:flex;align-items:center;gap:8px;padding:7px;color:#d9ebf5;margin:0}
 #runtime19 input,#runtime19 select{width:92px;margin-left:auto}
 #runtime19 input[type=checkbox]{width:16px;margin:0;accent-color:#72d9be}
 #runtime19 footer{display:flex;gap:6px;flex-wrap:wrap;background:#122432;padding:10px 0;position:sticky;bottom:-18px}
 #runtime19 button:last-child{background:#79d8c3;color:#163343}
 </style><h2>Simulation runtime</h2><p>Apply to keep your scene or start a new vehicle test range. The range replaces the scene. Undo restores it. Enable features here and press Play.</p>
 <article>${features.map(t=>'<label><input type="checkbox" name="'+t.id+'">'+t.title+'</label>').join('')}
 <label>Physics Hz<select name="hz"><option>120</option><option>60</option><option>240</option></select></label><label>Render cap<select name="cap"><option>60</option><option>30</option><option>90</option><option>144</option></select></label>
 <label>Rebase grid m<input type="number" name="gridSize" min="8" max="4096" value="16" required></label>
 <label>Benchmark<select name="course"><option>Sprint</option><option>Slalom</option><option>Pileup</option></select></label>
 <label>Slowdown %<input type="number" name="threshold" min="1" max="200" value="15" required></label>
 <!-- fields --></article><footer><button id="cancel19">Cancel</button><button id="clear19">Clear options</button><button id="range19">New test range</button><button id="apply19">Apply</button></footer>`
 const inputs=[...d.querySelectorAll('[name]')]
 for(const e of inputs)if(old?.[e.name]!=null){
  if(e.type==='checkbox')e.checked=old[e.name];else e.value=old[e.name]
 }
 d.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  const id=e.target.id
  if(id==='clear19'){for(const i of inputs)if(i.type==='checkbox')i.checked=false;return}
  if(id!=='cancel19'){
   if(inputs.some(i=>!i.reportValidity()))return
   const c=Object.fromEntries(inputs.map(i=>[i.name,i.type==='checkbox'?i.checked:i.type==='number'?+i.value:i.value]))
   save(c,id==='range19')
  }
  d.close()
 }
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
import {attach} from './physics31.mjs'
export function start(c,api){
 const available=features.slice()
 c=attach(c,api,available)
 if(c?.regression)c={...c,bench:true}
 const active=available.filter(t=>c?.[t.id])
 if(!active.length)return
 const hud=document.createElement('details')
 hud.open=true;hud.id='live19'
 hud.style.cssText='position:fixed;left:12px;bottom:75px;z-index:47;color:#cdf3e9;background:#0b1c2bec;border:1px solid #426072;border-radius:8px;padding:9px 12px;max-width:360px;max-height:44vh;overflow:auto;font:12px/1.6 system-ui'
 hud.innerHTML='<summary style="cursor:pointer">RUNTIME · LIVE</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 function action(text,fn){
  const b=document.createElement('button');b.textContent=text;b.style.margin='3px';hud.append(b)
  b.onclick=()=>{b.blur();fn(b)};return b
 }
 const pre=[],post=[],draw=[],after=[],clean=[],stats={}
 const w={...api,c,hud,pre,post,draw,after,clean,stats,action,time:0,steps:0,frames:0,
  tick(dt){w.time+=dt;w.steps++;for(const fn of pre)fn(dt)},
  end(dt){for(const fn of post)fn(dt)},
  render(ms){
   w.frames++
   for(const fn of draw)fn(ms)
   if(w.frames%3===1)hud.querySelector('div').textContent=Object.values(stats).join('\n')
  },
  close(){w.closed=true;for(const fn of clean.reverse())fn();hud.remove()}
 }
 for(const t of active)t.start(w)
 return w
}
add('native','C++ beam solver',w=>{
 const core=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(wasm),s=>s.charCodeAt(0)))).exports
 w.native31=core
 const x=new Float64Array(core.memory.buffer,core.positions(),350*7)
 const y=new Float64Array(core.memory.buffer,core.links(),3200*10)
 let solved=0,fallback=0
 w.solve=(s,h)=>{
  if(s.nodes.length>350||s.beams.length>3200||s.beams.some(b=>b.e.type==='Spring'&&(b.e.springKind==='Leaf'||b.e.springKind==='Air'||b.a.n.layout==='Independent'))){fallback++;return false}
  let i=0
  for(const a of s.nodes){
   a.p.toArray(x,i);a.old.toArray(x,i+3);x[i+6]=a.w;i+=7
  }
  i=0
  for(const b of s.beams){
   const e=b.e
   // Node indices, rest length, stiffness, damping, initial length, spring flag, previous length, multiplier, force cap.
   y[i++]=b.broken?-1:e.a;y[i++]=e.b;y[i++]=b.rest;y[i++]=w.rate(b)
   y[i++]=e.c*Math.sqrt(1+(e.layers||0));y[i++]=b.initial
   y[i++]=+(e.type==='Spring');y[i++]=b.previous;y[i++]=0;y[i++]=e.stroke?(b.maxForce??(e.ramForce??80)*1000)*h*h:0
  }
  if(w.worker31)return w.worker31(x,y,s.nodes.length,s.beams.length,h).then(commit)
  return commit(core.solve(s.nodes.length,s.beams.length,h))
  function commit(n){
  if(n<0){fallback++;return false}
  solved+=n
  s.nodes.forEach((u,j)=>u.p.fromArray(x,7*j))
  s.beams.forEach((b,j)=>b.lambda=y[j*10+8])
  return true
  }
 }
 w.draw.push(()=>statsLine())
 function statsLine(){w.stats.native='C++ / Wasm · '+solved+' constraints · '+fallback+' fallback batches'}
})
// Partition dynamic roadside props into independent islands, each owned by a worker.
function island(){
 let objects=[]
 self.onmessage=({data})=>{
  if(data.init){objects=data.init;return}
  const {dt,car,ground}=data
  let hits=0,jx=0,jz=0
  for(let k=0;k<objects.length;k++){
   const o=objects[k]
   for(let s=0;s<4;s++){
    const h=dt/4
    o.vy-=9.81*h;o.x+=o.vx*h;o.y+=o.vy*h;o.z+=o.vz*h
    if(o.y<ground[k]+.22){o.y=ground[k]+.22;o.vy=Math.abs(o.vy)*.3;o.vx*=.96;o.vz*=.96}
    const dx=o.x-car[0],dz=o.z-car[2],d=Math.hypot(dx,dz)
    if(d<1.65&&Math.abs(o.y-car[1])<1.5){
     const speed=Math.min(15,(1.65-d)*45)
     o.vx=speed*dx/(d||1);o.vz=speed*dz/(d||1);o.vy=2
     jx-=o.vx*.002;jz-=o.vz*.002;hits++
    }
    for(let j=0;j<k;j++){
     const b=objects[j],x=o.x-b.x,y=o.y-b.y,z=o.z-b.z,l=Math.hypot(x,y,z)
     if(l>0&&l<.44){const a=(.44-l)*.5/l;o.x+=x*a;o.y+=y*a;o.z+=z*a;b.x-=x*a;b.y-=y*a;b.z-=z*a}
    }
   }
  }
  self.postMessage({objects,hits,jx,jz})
 }
}
add('workers','Multithreaded physics',w=>{
 const url=URL.createObjectURL(new Blob(['('+island.toString()+')()'],{type:'text/javascript'}))
 let hits=0
 const islands=[-1,1].map(side=>{
  const worker=new Worker(url),origin=w.player().position
  const list=Array.from({length:24},(_,i)=>({x:origin.x+side*(.7+i%3*.52),y:origin.y+.8,z:origin.z-4-Math.floor(i/3)*2,vx:0,vy:0,vz:0}))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(.44,.44,.44),new T.MeshStandardMaterial({color:0xe69835}),list.length)
  mesh.visible=false;mesh.frustumCulled=false;w.scene.add(mesh)
  const q={worker,list,busy:false,ticks:0,time:0}
  worker.onmessage=({data})=>{
   if(w.closed)return
   q.list=data.objects;q.busy=false;q.ticks++;hits+=data.hits
   w.impulse(data.jx,0,data.jz)
   const matrix=new T.Matrix4()
   q.list.forEach((o,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(o.x,o.y,o.z)))
   mesh.instanceMatrix.needsUpdate=true;mesh.visible=true
  }
  worker.postMessage({init:list})
  w.clean.push(()=>{worker.terminate();mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()})
  return q
 })
 w.clean.push(()=>URL.revokeObjectURL(url))
 w.post.push(dt=>{
  for(const q of islands){
   q.time+=dt
   if(q.busy||q.time<1/60)continue
   q.busy=true;q.worker.postMessage({dt:Math.min(q.time,.06),car:w.player().position.toArray(),ground:q.list.map(o=>{const y=w.ground(o.x,o.z);return Number.isFinite(y)?y:0})});q.time=0
  }
  w.stats.workers='Worker ticks '+islands.map(q=>q.ticks).join(' / ')+' · prop hits '+hits
 })
})
// RGBA32F ping-pong textures. Left half stores positions, right half velocities.
add('compute','GPU compute physics',w=>{
 const r=w.renderer
 if(!r.capabilities.isWebGL2||!r.extensions.has('EXT_color_buffer_float')){
  w.stats.compute='GPU physics unavailable · float targets required';return
 }
 const targets=[0,1].map(()=>new T.WebGLRenderTarget(64,32,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}))
 const uniforms={state:{value:null},car:{value:new V()},dt:{value:0},floorY:{value:0},first:{value:true}}
 const compute=new T.ShaderMaterial({uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 uniform sampler2D state;uniform float dt,floorY;uniform bool first;uniform vec3 car;
 void main(){
  vec2 id=vec2(mod(gl_FragCoord.x,32.),gl_FragCoord.y),uv=id/vec2(64.,32.);
  vec3 p=texture2D(state,uv).xyz,v=texture2D(state,uv+vec2(.5,0.)).xyz;
  if(first){p=car+vec3((id.x-16.)*.18,1.+.18*sin(id.y),-2.-id.y*.35);v=vec3(0.);}
  v.y-=9.81*dt;p+=v*dt;
  if(p.y<floorY+.065){p.y=floorY+.065;v.y=abs(v.y)*.36;v.xz*=.87;}
  vec2 d=p.xz-car.xz;
  if(length(d)<1.65&&abs(p.y-car.y)<1.35){v.xz=normalize(d+vec2(.001))*4.;v.y=2.6;}
  gl_FragColor=vec4(gl_FragCoord.x<32.?p:v,1.);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),compute),camera=new T.Camera()
 quad.frustumCulled=false
 const geo=new T.BufferGeometry(),coords=[]
 for(let i=0;i<1024;i++)coords.push((i%32+.5)/64,(Math.floor(i/32)+.5)/32,0)
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const visible=new T.ShaderMaterial({uniforms:{state:{value:null}},vertexShader:`
 uniform sampler2D state;void main(){
  vec3 p=texture2D(state,position.xy).xyz;
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;gl_PointSize=clamp(52./max(.1,-eye.z),1.,18.);
 }`,fragmentShader:'void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(.47,.36,.24,1.);}'})
 const cloud=new T.Points(geo,visible);cloud.frustumCulled=false;w.scene.add(cloud)
 let time=0,frame=0,startY
 w.draw.push(()=>{
  if(time>=w.time)return
  const out=targets[frame%2],old=r.getRenderTarget(),p=w.player().position
  uniforms.car.value.copy(p);uniforms.dt.value=Math.min(.06,w.time-time);time=w.time
  const floor=w.ground(p.x,p.z);uniforms.floorY.value=Number.isFinite(floor)?floor:0
  uniforms.state.value=targets[1-frame%2].texture
  r.setRenderTarget(out);r.render(quad,camera);r.setRenderTarget(old)
  uniforms.first.value=false;visible.uniforms.state.value=out.texture
  if(frame===0||frame===5){
   const result=new Float32Array(4);r.readRenderTargetPixels(out,0,0,1,1,result)
   if(!frame)startY=result[1]
   else w.stats.compute='GPU bodies 1024 · fall '+(startY-result[1]).toFixed(4)+' m'
  }
  frame++
 })
 w.clean.push(()=>{cloud.removeFromParent();geo.dispose();visible.dispose();quad.geometry.dispose();compute.dispose();targets.forEach(t=>t.dispose())})
})
add('sleep','Sleep idle vehicles',w=>{
 let woke=0
 function wake(s){if(s.asleep19)woke++;s.asleep19=false;s.idle19=0}
 w.action('Wake fleet',()=>w.fleet.forEach(wake))
 w.sleep=(s,dt)=>{
  const busy=s.ai21||s===w.driver()||s.machine||s.fixture||s.obj.wind||s.obj.behavior&&s.obj.behavior!=='Coast'||
    w.fleet.some(t=>t!==s&&t.mesh.position.distanceTo(s.mesh.position)<5.5)
  if(busy||s.nodes.some(u=>u.v.lengthSq()>.075)){wake(s);return false}
  s.idle19=(s.idle19||0)+dt
  if(s.idle19>.65&&!s.asleep19){s.asleep19=true;for(const u of s.nodes){u.v.set(0,0,0);u.old.copy(u.p)}}
  return s.asleep19
 }
 w.draw.push(()=>{w.stats.sleep='Sleeping '+w.fleet.filter(s=>s.asleep19).length+' · wakes '+woke})
})
add('grid','Spatial partitioning',w=>{
 const groups=new Map()
 let checked=0,culled=0
 const cell=x=>Math.floor(x/6)
 for(const s of w.fleet){
  const bins=new Map(),big=[]
  for(const a of s.colliders){
   const {min,max}=a.box
   if(!Number.isFinite(min.x)||a.m.range||a.m.parentId||a.m.spin||a.m.script||a.m.role!=='Solid'||(cell(max.x)-cell(min.x)+1)*(cell(max.z)-cell(min.z)+1)>128){big.push(a);continue}
   for(let x=cell(min.x-3);x<=cell(max.x+3);x++)for(let z=cell(min.z-3);z<=cell(max.z+3);z++){
    const key=x+','+z
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(a)
   }
  }
  for(const [key,list] of bins)bins.set(key,list.concat(big).sort((a,b)=>a.i-b.i))
  groups.set(s,{bins,big})
 }
 w.candidates=(u,r)=>{
  const s=u.own,q=groups.get(s)
  if(!q||u.old.distanceTo(u.p)+r>3)return s.colliders
  const list=q.bins.get(cell(u.p.x)+','+cell(u.p.z))||q.big
  checked+=s.colliders.length;culled+=s.colliders.length-list.length
  return list
 }
 w.draw.push(()=>w.stats.grid='Collider grid · '+culled+' / '+checked+' tests avoided')
})
add('adaptive','Adaptive physics substeps',w=>{
 let peak=0,steps=6
 w.substeps=dt=>{
  let speed=0,urgent=false
  for(const s of w.fleet)if(!s.asleep19){
   for(const n of s.nodes)speed=Math.max(speed,n.v.length())
   if(s.fresh||s.beams.some(b=>!b.broken&&Math.abs(b.strain)>.5*b.e.yieldAt))urgent=true
  }
  steps=Math.ceil(clamp(Math.max(urgent?8:4,speed*dt/.035,dt*480),4,18))
  peak=Math.max(steps,peak)
  return steps
 }
 w.draw.push(()=>w.stats.sub='Substeps '+steps+' · peak '+peak)
})
add('rates','Independent simulation rates',w=>{
 const hz=[60,120,240].includes(+w.c.hz)?+w.c.hz:120
 w.dt=1/hz
 let next=0
 w.skip=now=>{
  if(now+.25<next)return true
  next=Math.max(next,now-10)+1000/(+w.c.cap||60)
  return false
 }
 w.draw.push(()=>w.stats.rate=hz+' Hz · '+w.steps+' ticks / '+w.frames+' draws')
})
async function decode(src){
 const image=await (await fetch(src)).blob()
 return createImageBitmap(image,{imageOrientation:'flipY'})
}
add('assets','Background asset loading',w=>{
 if(w.c.textures)return
 let done=0
 const textures=new Map()
 for(const [i,o] of w.g.objects.entries()){
  if(!/^data:image\/(png|jpeg|webp);base64,/.test(o.tex)||o.rig||o.shape!=='Box')continue
  const mat=w.meshes[i].material,prior=mat.map
  if(!textures.has(o.tex))textures.set(o.tex,decode(o.tex))
  textures.get(o.tex).then(bitmap=>{
   if(w.closed)return
   const t=new T.Texture(bitmap)
   t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(o.repeat||1);t.needsUpdate=true
   mat.map=t;mat.needsUpdate=true;done++
   w.clean.push(()=>{if(mat.map===t)mat.map=prior;t.dispose()})
  }).catch(()=>{w.stats.assets='Texture decode failed'})
 }
 w.clean.push(()=>{for(const task of textures.values())task.then(b=>b.close()).catch(()=>{})})
 w.draw.push(()=>{if(done||!textures.size)w.stats.assets='Async textures '+done+' · sources '+textures.size})
})
add('disk','Disk world streaming',w=>{
 let loaded=0,saved=0,db
 const prefix=JSON.stringify([w.g.width,w.g.hills,w.g.land])
 const ready=new Promise((resolve,reject)=>{
  const open=indexedDB.open('relay-terrain-v1',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('tiles')
  open.onsuccess=()=>{db=open.result;if(w.closed)db.close();resolve(db)}
  open.onerror=()=>reject(open.error)
 })
 const io=(key,data)=>ready.then(d=>new Promise((resolve,reject)=>{
  const store=d.transaction('tiles',data?'readwrite':'readonly').objectStore('tiles')
  const req=data?store.put(data,key):store.get(key)
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 }))
 w.tile=async(id,generate)=>{
  const key=prefix+'/'+id
  try{
   const cached=await io(key)
   if(cached instanceof Float32Array&&cached.length===1089){loaded++;return cached}
   const values=generate()
   await io(key,values);saved++
   return values
  }catch{w.stats.diskError='Disk unavailable · procedural fallback';return generate()}
 }
 w.action('Reload sectors',w.reload)
 w.draw.push(()=>w.stats.disk='Sector reads '+loaded+' · writes '+saved)
 w.clean.push(()=>db?.close())
})
add('origin','Floating render origin',w=>{
 // Preserve double precision simulation coordinates and subtract the same origin from all render transforms.
 const shift=new V(),old=new V(),eye=new V(),sunTarget=new V()
 w.rebase=()=>{
  const p=w.player().position,size=w.c.gridSize||16
  shift.set(Math.round(p.x/size)*size,0,Math.round(p.z/size)*size)
  old.copy(w.scene.position);eye.copy(w.camera.position)
  w.scene.position.sub(shift);w.camera.position.sub(shift)
  if(!w.sun.target.parent){sunTarget.copy(w.sun.target.position);w.sun.target.position.sub(shift);w.sun.target.updateMatrixWorld()}
  w.camera.updateMatrixWorld();w.scene.updateMatrixWorld(true)
  w.stats.origin='Origin '+shift.x+' / '+shift.z+' m · local Z '+(p.z-shift.z).toFixed(2)
 }
 w.restore=()=>{
  w.scene.position.copy(old);w.camera.position.copy(eye)
  if(!w.sun.target.parent){w.sun.target.position.copy(sunTarget);w.sun.target.updateMatrixWorld()}
  w.scene.updateMatrixWorld(true);w.camera.updateMatrixWorld()
 }
})
function scenery(w){
 return w.meshes.flatMap((m,i)=>{
  const o=w.g.objects[i]
  if(!m.isMesh||o.model||o.rig||o.parentId||o.spin||o.range||o.script||o.rules?.length||!['Decor','Solid'].includes(o.role)||m.material.transparent)return []
  return [{m,o,b:new T.Box3().setFromObject(m)}]
 })
}
add('occlude','Occlusion culling',w=>{
 const entries=scenery(w),covers=entries.filter(({o})=>o.shape==='Box'&&o.r.every(v=>v===0))
 const ray=new T.Ray(),corner=new V(),hit=new V(),hidden=[]
 function covered(a,b){
  if(a===b||!b.m.visible||b.b.containsPoint(ray.origin)||a.b.intersectsBox(b.b))return false
  for(let i=0;i<8;i++){
   corner.set((i&1?a.b.max:a.b.min).x,(i&2?a.b.max:a.b.min).y,(i&4?a.b.max:a.b.min).z)
   ray.direction.subVectors(corner,ray.origin).normalize()
   if(!ray.intersectBox(b.b,hit)||ray.origin.distanceToSquared(hit)>=ray.origin.distanceToSquared(corner))return false
  }
  return true
 }
 w.draw.push(()=>{
  ray.origin.copy(w.camera.position)
  for(const a of entries)if(a.m.visible&&covers.some(b=>covered(a,b))){hidden.push(a.m);a.m.visible=false}
  w.stats.occlude='Occluded '+hidden.length+' / '+entries.length
 })
 w.after.push(()=>{for(const m of hidden)m.visible=true;hidden.length=0})
})
function groupStatic(w,mode){
 const groups=new Map()
 for(const q of scenery(w)){
  const {m,o}=q
  if(!m.visible||m.userData.group19||o.tex||m.material.map||m.children.length||!m.geometry.index)continue
  const key=[mode==='instances'?m.geometry.uuid:'batch',o.color,o.rough,o.metal,o.glow,o.alpha,m.castShadow,m.receiveShadow].join(':')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(q)
 }
 return [...groups.values()].filter(g=>g.length>1)
}
add('instances','GPU instancing',w=>{
 const groups=groupStatic(w,'instances')
 let count=0
 for(const list of groups){
  const {geometry,material}=list[0].m
  const batch=new T.InstancedMesh(geometry,material,list.length)
  batch.castShadow=list[0].m.castShadow;batch.receiveShadow=list[0].m.receiveShadow;batch.frustumCulled=false
  w.scene.add(batch)
  for(const {m} of list)m.userData.group19=true
  count+=list.length
  w.draw.push(()=>{
   let n=0
   for(const {m} of list)if(m.visible){m.updateWorldMatrix(true,false);batch.setMatrixAt(n++,m.matrixWorld);m.visible=false}
   batch.count=n;batch.instanceMatrix.needsUpdate=true
  })
  w.after.unshift(()=>{for(const {m} of list)m.visible=true})
  w.clean.push(()=>{for(const {m} of list)delete m.userData.group19;batch.removeFromParent();batch.dispose()})
 }
 w.stats.instances='Instanced '+count+' objects in '+groups.length+' draws'
})
add('textures','Texture streaming',w=>{
 const entries=scenery(w).filter(({o})=>o.shape==='Box'&&/^data:image\/(png|jpeg|webp);base64,/.test(o.tex))
 const cache=new Map()
 function release(q){
  const slot=q.slot
  if(!slot)return
  q.slot=null
  q.m.material.map=q.prior;q.m.material.needsUpdate=true
  if(!--slot.refs){cache.delete(slot.key);slot.tex?.dispose();slot.tex?.image.close()}
 }
 for(const q of entries)q.prior=q.m.material.map
 w.draw.push(()=>{
  let near=0,low=0
  for(const q of entries){
   const d=q.b.distanceToPoint(w.player().position),tier=d<(q.slot?.high?13:10)?2:d<80?1:0
   if(q.slot?.tier!==tier){
    release(q)
    if(!tier)continue
    const key=[tier,q.o.repeat,q.o.tex].join('/')
    let s=cache.get(key)
    if(!s){
     s={key,tier,high:tier===2,refs:0};cache.set(key,s)
     s.ready=fetch(q.o.tex).then(r=>r.blob()).then(blob=>createImageBitmap(blob,{imageOrientation:'flipY',...(!s.high?{resizeWidth:64}:{})})).then(b=>{
      if(!s.refs){b.close();return}
      const t=s.tex=new T.Texture(b)
      t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(q.o.repeat||1);t.needsUpdate=true
     }).catch(()=>w.stats.decode='Texture unavailable')
    }
    q.slot=s;s.refs++
    s.ready.then(()=>{if(q.slot===s&&s.tex){q.m.material.map=s.tex;q.m.material.needsUpdate=true}})
   }
   if(q.slot?.tex)q.slot.high?near++:low++
  }
  w.stats.textures='Resident '+near+' full · '+low+' preview'
 })
 w.clean.push(()=>entries.forEach(release))
})
add('batch','Automatic mesh batching',w=>{
 let count=0,calls=0
 for(const group of groupStatic(w,'batch')){
  const parts=group.map(({m})=>{m.updateWorldMatrix(true,false);return m.geometry.clone().applyMatrix4(m.matrixWorld)})
  const geometry=mergeGeometries(parts)
  parts.forEach(p=>p.dispose())
  if(!geometry)continue
  const first=group[0].m,batch=new T.Mesh(geometry,first.material)
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow
  w.scene.add(batch);count+=group.length;calls++
  w.draw.push(()=>{
   batch.visible=group.every(({m})=>m.visible)
   if(batch.visible)for(const {m} of group)m.visible=false
  })
  w.after.unshift(()=>{if(batch.visible)for(const {m} of group)m.visible=true})
  w.clean.push(()=>{batch.removeFromParent();geometry.dispose()})
 }
 w.stats.batch='Batched '+count+' meshes · '+calls+' draws'
})
add('memory','Memory profiler',w=>{
 let peak=0
 const mb=b=>(b/1048576).toFixed(2)+' MiB'
 w.action('Reset peak',()=>peak=0)
 w.draw.push(()=>{
  if(w.frames%15!==1)return
  const buffers=new Set(),maps=new Set()
  w.scene.traverse(m=>{
   if(!m.geometry)return
   for(const a of [m.geometry.index,m.instanceMatrix,...Object.values(m.geometry.attributes)])if(a?.array)buffers.add(a.array.buffer)
   for(const mat of [].concat(m.material||[]))for(const value of Object.values(mat))if(value?.isTexture)maps.add(value)
  })
  const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
  peak=Math.max(bytes,peak)
  const info=w.renderer.info.memory
  w.stats.memory='Mesh buffers '+mb(bytes)+' · peak '+mb(peak)+'\nGPU resources '+info.geometries+' geometries · '+info.textures+' textures · '+maps.size+' bound maps'+(performance.memory?'\nJS heap '+mb(performance.memory.usedJSHeapSize):'')
 })
})
add('timing','Physics bottleneck analyzer',w=>{
 let last,totals={},ticks=0
 w.mark=label=>{
  const now=performance.now()
  if(label)totals[label]=(totals[label]||0)+now-last
  last=now
 }
 w.post.push(()=>{
  if(++ticks<30)return
  const rank=Object.entries(totals).sort((a,b)=>b[1]-a[1])
  w.stats.timing='Costliest '+rank[0][0]+' · ms/tick (30 ticks)\n'+rank.map(([k,n])=>k+' '+(n/ticks).toFixed(3)).join(' · ')
  totals={};ticks=0
 })
})
function save19(name,value){
 const a=document.createElement('a')
 a.download=name+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
add('dumps','Crash dump analyzer',w=>{
 const history=[]
 let frozen
 function analyze(d){
  if(d?.format!=='Relay dump 1'||!Array.isArray(d.frames)||!d.frames.length||d.frames.length>120)throw Error()
  let max=0,bad=0,broken=0
  for(const frame of d.frames){
   if(!Number.isInteger(frame.tick)||!Array.isArray(frame.fleet))throw Error()
   for(const car of frame.fleet){
    if(![car.speed,car.bad,car.broken].every(Number.isFinite))throw Error()
    max=Math.max(max,car.speed);bad=Math.max(bad,car.bad);broken=Math.max(broken,car.broken)
   }
  }
  return d.frames.length+' samples · peak node '+max.toFixed(1)+' m/s · '+bad+' invalid nodes · '+broken+' broken beams · '+String(d.reason).slice(0,240)
 }
 function snapshot(reason){
  return {format:'Relay dump 1',reason,scene:w.g.title,settings:w.c,frames:history.slice()}
 }
 function freeze(reason){
  if(frozen||!history.length)return
  frozen=snapshot(reason);w.stats.dumps=analyze(frozen)
  w.hud.querySelector('div').textContent=w.stats.dumps
 }
 const error=e=>freeze(e.error?.stack||e.message||String(e.reason))
 for(const k of ['error','unhandledrejection']){
  window.addEventListener(k,error)
  w.clean.push(()=>window.removeEventListener(k,error))
 }
 w.post.push(()=>{
  if(frozen)return
  const fleet=w.fleet.map(s=>{
   let speed=0,bad=0
   for(const n of s.nodes){
    const v=n.v.length()
    if(Number.isFinite(v+n.p.lengthSq()))speed=Math.max(speed,v)
    else bad++
   }
   return {position:s.mesh.position.toArray(),bad,speed,broken:s.beams.filter(b=>b.broken).length}
  })
  history.push({tick:w.steps,fleet});if(history.length>120)history.shift()
  if(fleet.some(s=>s.bad))freeze('Non-finite state at tick '+w.steps)
 })
 w.action('Save dump',()=>{
  if(!history.length)return
  const dump=frozen||snapshot('Manual capture')
  w.stats.dumps=analyze(dump);save19('Relay-dump',dump)
 })
 const input=document.createElement('input')
 input.type='file';input.accept='.json';input.hidden=true;w.hud.append(input)
 input.onchange=async()=>{
  try{
   const f=input.files[0];if(f.size>8e6)throw Error()
   w.stats.dumps='Imported '+analyze(JSON.parse(await f.text()))
  }catch{w.stats.dumps='Invalid dump or over 8 MB'}
  input.value=''
 }
 w.action('Analyze dump',()=>input.click())
})
function autopilot(w,limit){
 if(w.auto)return
 w.auto=true
 const release=()=>{for(const k of ['KeyW','KeyA','KeyD','KeyS'])w.controls()[k]=false}
 w.pre.push(()=>{
  if(w.steps>limit)return
  const k=w.controls(),turn=w.c.course==='Slalom'?Math.sin(w.time*6):0
  k.KeyW=true;k.KeyS=false;k.KeyA=turn<-.75;k.KeyD=turn>.75
 })
 w.post.push(()=>{if(w.steps===limit)release()})
 w.clean.push(release)
}
add('bench','Automated benchmark scenes',w=>{
 const limit=Math.round(3/(w.dt||1/120)),samples=[]
 let last,start,tickTime=0,begin,first
 autopilot(w,limit)
 w.pre.push(()=>begin=performance.now())
 w.post.push(()=>{
  if(w.steps<=limit&&w.steps>limit/6)tickTime+=performance.now()-begin
 })
 w.draw.push(()=>{
  if(w.result)return
  const now=performance.now()
  if(w.steps<=limit/6){w.stats.bench='Warming up';return}
  if(last)samples.push(now-last)
  else{start=now;first=w.steps}
  last=now
  w.stats.bench=w.c.course+' · '+Math.min(100,Math.floor(100*w.steps/limit))+'%'
  if(w.steps<limit||!samples.length)return
  samples.sort((a,b)=>a-b)
  const fps=samples.length*1000/(now-start),p95=samples[Math.ceil(samples.length*.95)-1],ms=tickTime/(limit-limit/6)
  w.result={course:w.c.course,vehicles:w.fleet.length,scene:w.g.title,settings:w.c,first,limit,frames:samples.length,fps,p95,ms}
  w.stats.bench=w.c.course+' complete · '+w.fleet.length+' vehicles · '+fps.toFixed(1)+' FPS · p95 '+p95.toFixed(2)+' ms · tick '+ms.toFixed(3)+' ms'
  w.action('Save results',()=>save19('Relay-benchmark',w.result))
  w.action('Run again',()=>w.reset())
 })
})
const replay=new WeakMap()
add('repeatRun','Deterministic simulation testing',w=>{
 const limit=Math.round((w.c.bench?3:1)/(w.dt||1/120))
 autopilot(w,limit)
 const ref=replay.get(w.g),trace=[]
 replay.delete(w.g)
 let mismatch=0
 w.post.push(()=>{
  if(w.steps>limit)return
  // Hash quantized positions, velocities and beam states in simulation order.
  let hash=2166136261
  function mix(v){hash=Math.imul(hash^Math.round(v*1e5),16777619)}
  function vector(v){mix(v.x);mix(v.y);mix(v.z)}
  vector(w.player().position)
  for(const s of w.fleet){
   for(const n of s.nodes){vector(n.p);vector(n.v)}
   for(const b of s.beams){mix(b.rest);mix(+!!b.broken)}
  }
  if(ref&&ref[trace.length]!==hash&&!mismatch)mismatch=w.steps
  trace.push(hash)
  if(w.steps===limit){
   w.stats.repeatRun=(ref?(mismatch?'Diverged at tick '+mismatch:'Replay PASS'):'Recorded')+' · '+limit+' ticks'
   w.action('Replay inputs',()=>{replay.set(w.g,ref||trace);w.reset()})
   w.action('Export trace',()=>save19('Relay-trace',{trace,mismatch,settings:w.c}))
  }
 })
})
add('regression','Performance regression testing',w=>{
 const {threshold=15,...options}=w.c
 const scene=JSON.stringify([w.g.title,w.g.objects.map(o=>[o.name,o.shape,o.p,o.s,o.role,o.rig?.nodes?.length]),options,innerWidth,innerHeight,devicePixelRatio])
 let id=0
 for(let i=0;i<scene.length;i++)id=Math.imul(31,id)+scene.charCodeAt(i)|0
 const key='Relay19.benchmark.'+id
 let done=false
 function compare(){
  try{
   const base=JSON.parse(localStorage.getItem(key))
   if(!base){w.stats.compare='No baseline for this setup';return}
   const delta=[w.result.ms/base.ms-1,w.result.p95/base.p95-1,base.fps/w.result.fps-1].map(v=>100*v)
   w.stats.compare=(Math.max(...delta)>threshold?'REGRESSION':'Within budget')+' · tick / p95 / frame '+delta.map(v=>v.toFixed(1)+'%').join(' / ')
  }catch{w.stats.compare='Baseline unavailable'}
 }
 w.draw.push(()=>{
  if(!w.result||done)return
  done=true;compare()
  w.action('Set baseline',()=>{
   try{
    if(!(w.result.ms>0&&w.result.fps>0&&w.result.p95>0)){w.stats.compare='Insufficient samples';return}
    localStorage.setItem(key,JSON.stringify(w.result));compare()
   }catch{w.stats.compare='Storage unavailable'}
  })
  w.action('Clear baseline',()=>{
   try{localStorage.removeItem(key);compare()}catch{w.stats.compare='Storage unavailable'}
  })
 })
})
