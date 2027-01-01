import {gameplay} from './gameplay.mjs'
import * as worlds from './phase9.mjs'
import * as equipment from './equipment.mjs'
import * as earth from './terrain.mjs'
import * as sound7 from './vehicleSound.mjs'
import * as stage7 from './stage7.mjs'
import * as graphics from './graphics.mjs'
import * as P4 from './phase4.mjs'
import {engineLab,differential,differentials,shaft,clutch,dimensions,validateEngine,litres,induction,inductionStep,protectionStep} from './powertrain.mjs'
import {barsFor,rollStep,wheelTilt,tireRate,tireAir} from './suspension.mjs'
import * as workshop from './workshop.mjs'
import * as T from 'three'
import {OrbitControls} from './package/examples/jsm/controls/OrbitControls.js'
import {TransformControls} from './package/examples/jsm/controls/TransformControls.js'
import {GLTFLoader} from './package/examples/jsm/loaders/GLTFLoader.js'
const $=id=>document.getElementById(id),V=T.Vector3,B=T.Box3,rad=Math.PI/180,standalone=JSON.parse($('data').textContent),view=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.05,2000),renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;view.prepend(canvas)
const orbit=new OrbitControls(camera,canvas),gizmo=new TransformControls(camera,canvas),grid=new T.GridHelper(80,80,0x607797,0x9caac0),sun=new T.DirectionalLight(0xfff3df,2.3),root=new T.Group()
grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.33
sun.position.set(9,16,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26});sun.shadow.normalBias=.025
scene.add(root,grid,gizmo,sun,new T.HemisphereLight(0xe7f3ff,0xffdbc8,1.7));gizmo.setSize(.82)
function home(){camera.position.set(12,11,17);orbit.target.set(0,1,0);orbit.update()}home()
new ResizeObserver(()=>{let w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}).observe(view)
function item(shape,role,x,y,z,s=[1,1,1],color='#65b5e9',name=role==='Solid'?shape:role){return {shape,role,name,p:[x,y,z],s,r:[0,0,0],color,spin:role==='Pickup'?85:0,range:0}}
function project(){return {relaySchema:2,title:'Skyline',sky:'#adcbe3',speed:6,jump:9,gravity:23,cam:'Third person',objects:[item('Box','Solid',0,-.5,0,[14,1,18],'#537179','Courtyard'),item('Capsule','Player',0,.92,5,[.9,1.8,.9],'#ff814b')]}}
let g=project(),idx=1,running=false,past=[],future=[],meshes=[],cache=new Map(),keys={},snap=false,pressed,dragging=false
const a=g.objects
for(let side of [-1,1])for(let i=0;i<4;i++){
let x=side*6,z=i*5-7,h=2+(i%3)*.75
a.push(item('Cylinder','Solid',x,h/2,z,[.48,h,.48],'#975c45','Trunk'),item('Cone','Decor',x,h+.8,z,[2.6,3.6,2.6],side>0?'#239784':'#207464','Pine'))}
a.push(item('Box','Solid',-2,.45,0,[4,.9,3],'#87a6ad','Step 01'),item('Box','Solid',1,1,-4,[4,2,3],'#7f9cae','Step 02'),item('Ring','Goal',1,3.4,-4.6,[2.6,2.6,.45],'#67ffcd','Portal'),item('Box','Hazard',2,.12,1,[3,.24,1],'#ff495b','Lava'))
for(let p of [[0,.9,3],[-2,1.8,0],[1,2.9,-3.3]])a.push(item('Crystal','Pickup',...p,[.7,.98,.7],'#ffd345'))
const geo={Box:new T.BoxGeometry(),Sphere:new T.SphereGeometry(.5,32,20),Cylinder:new T.CylinderGeometry(.5,.5,1,32),Cone:new T.ConeGeometry(.5,1,12),Capsule:new T.CapsuleGeometry(.5,1,8,20).scale(1,.5,1),Crystal:new T.OctahedronGeometry(.5),Ring:new T.TorusGeometry(.42,.08,12,48).scale(1,1,6.25)}
function apply(m,o){m.position.fromArray(o.p);m.rotation.set(...o.r.map(v=>v*rad));m.scale.fromArray(o.s)}
var liveReflection
function build(){
liveReflection?.dispose();liveReflection=null
fill(g,options);if(g.extent==="Endless"&&!g.land)g.land=Array(4225).fill(0)
settings()
if(brush){brush=false;painting=false;marker.visible=false;$('brushes').hidden=true;$('terrain').classList.remove('active')}landMesh()
for(const o of g.objects)if(o.parentId&&!g.objects.some(a=>a.nodeId===o.parentId))delete o.parentId;gizmo.detach();for(const child of root.children)if(child.name==='Structure preview')child.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});graphics.release(root);for(const m of meshes)vehicles22.release(m);root.clear();for(let m of meshes)if(m.isMesh){m.material.dispose()}else if(m.userData.draw){m.traverse(n=>{n.geometry?.dispose();n.material?.dispose();if(n.isInstancedMesh)n.dispose()})}else if(m.userData.wheels){m.traverse(n=>Array.isArray(n.material)?n.material.forEach(t=>t.dispose()):n.material?.dispose());m.userData.panels?.forEach(p=>p.m.geometry.dispose())}
meshes=g.objects.map((o,i)=>{
let m=o.vehicle22?vehicles22.model(o):o.rig?vehicleMesh(o.rig):o.shape==='Truck'?truck(o):o.model?cache.get(o.model).clone():new T.Mesh(geo[o.shape],new T.MeshStandardMaterial({color:o.color,roughness:.68,emissive:o.color,emissiveIntensity:['Goal','Pickup','Hazard'].includes(o.role)?.42:0}))
surfaceMaterial(m,o);if(o.kind==='Glass'){m.material.transparent=true;m.material.opacity=.42;m.material.depthWrite=false}m.traverse(n=>{n.castShadow=n.receiveShadow=true;n.userData.index=i});apply(m,o);worlds.restoreDamage(m,o,i);root.add(m);return m})
previewStructure()
liveReflection=graphics.reflections(T,g.objects,meshes)
scene.background=new T.Color(g.sky);if(!running)select(idx)
}
function historyLabels(){ dispatchEvent(new Event("history30")); $('undo').title='Undo · '+past.length; $('redo').title='Redo · '+future.length }
function checkpoint(){queueSave();past.push(structuredClone(g));future=[];historyLabels()}
function restore(from,to){if(!from.length||running)return;to.push(g);g=from.pop();queueSave();historyLabels();idx=Math.min(idx,g.objects.length-1);build();world()}
function click(id,f){$(id).onclick=f}
function button(parent,text,f){let b=document.createElement('button');b.textContent=text;b.onclick=f;parent.append(b);return b}
const marked=new Set()
const folded30=new WeakSet()
function list(){
 const l=$('list')
 l.replaceChildren()
 for(const obj of marked)if(!g.objects.includes(obj))marked.delete(obj)
 const ordered=[],seen=new Set(),children=new Map()
 for(const o of g.objects){if(!children.has(o.parentId))children.set(o.parentId,[]);children.get(o.parentId).push(o)}
 function visit(o){if(seen.has(o))return;seen.add(o);ordered.push(o);if(o.nodeId)children.get(o.nodeId)?.forEach(visit)}
 g.objects.filter(o=>!o.parentId).forEach(visit);g.objects.forEach(visit)
 ordered.forEach(o=>{
  const i=g.objects.indexOf(o)
  if(!$('filter').value&&ancestors(o).some(a=>folded30.has(a)))return
  if(!o.name.toLowerCase().includes($('filter').value.toLowerCase()))return
  const line=row(l),box=document.createElement('input')
  box.type='checkbox';box.checked=marked.has(o);box.setAttribute('aria-label','Batch edit '+o.name)
  box.onchange=()=>{if(box.checked)marked.add(o);else marked.delete(o);batchLabel()}
  line.append(box)
  if(o.nodeId&&children.has(o.nodeId))button(line,folded30.has(o)?'▸':'▾',()=>{if(folded30.has(o))folded30.delete(o);else folded30.add(o);list()}).style.width='28px'
  line.dataset.role=o.role;line.title=o.role+' · '+o.shape
  const depth=ancestors(o).length,b=button(line,(depth?'↳ ':'◇  ')+o.name,()=>select(i));b.style.paddingLeft=(8+depth*10)+'px';b.classList.toggle('active',idx===i)
 })
 batchLabel()
}
function batchLabel(){
 $('batch').hidden=!marked.size
 $('batchCount').textContent=marked.size+' selected'
}
click('unmark',()=>{marked.clear();list()})
click('batchMove',()=>{
 const delta=['mx','my','mz'].map(id=>Number($(id).value))
 if(!delta.every(Number.isFinite))return
 checkpoint()
 for(const o of marked){if(ancestors(o).some(a=>marked.has(a)))continue;const before=objectMatrix(o);o.p=o.p.map((x,i)=>x+delta[i]);moveFamily(o,before)}
 build()
})
click('batchTint',()=>{
 checkpoint()
 for(const o of marked)o.color=$('batchColor').value
 build()
})
click('batchCopy',()=>{
 checkpoint()
 const copies=duplicateGroup(marked).map(c=>{
  c.name+=' copy';c.p[0]+=3
  if(c.role==='Player')c.role='Decor'
  return c
 })
 marked.clear()
 copies.forEach(o=>{marked.add(o);g.objects.push(o)})
 idx=g.objects.length-1;build()
})
click('batchDelete',()=>{
 if(!confirm('Delete '+marked.size+' selected objects?'))return
 checkpoint();g.objects=g.objects.filter(o=>!marked.has(o));idx=-1;build()
})
$('filter').oninput=list
function field(parent,title,obj,key,type='number',min=-500,max=500){
let label=document.createElement('label'),n=document.createElement(Array.isArray(type)?'select':'input');label.textContent=title
if(Array.isArray(type))for(let v of type)n.add(new Option(v,v));else n.type=type
if(type==='number'){n.step='any';n.min=min;n.max=max}
n.value=obj[key];n.onchange=()=>{checkpoint();const owner=g.objects[idx],prior=owner&&[owner.p,owner.r,owner.s].includes(obj)?objectMatrix(owner):null;if(key==='role'&&n.value==='Player')for(let o of g.objects)if(o.role==='Player')o.role='Decor'
obj[key]=type==='number'?T.MathUtils.clamp(+n.value,min,max):n.value;n.value=obj[key];moveFamily(owner,prior);build()};label.append(n);parent.append(label);return n
}
function row(parent){let d=document.createElement('div');d.className='row';parent.append(d);return d}
function select(i){
idx=i;gizmo.detach();list();let panel=$('props'),o=g.objects[i];panel.replaceChildren();$('status').textContent=g.objects.length+' objects'
if(!o){panel.textContent='Select an object or add one below the viewport.';return}
if(!brush)gizmo.attach(meshes[i]);field(panel,'Name',o,'name','text');parentField(panel,o);button(panel,'Save prefab',()=>savePrefab(o))
for(let [key,label] of [['p','Position'],['r','Rotation °'],['s','Scale']]){
if((o.rig||o.shape==='Truck')&&key==='s')continue;panel.append(label);let d=row(panel);for(let j=0;j<3;j++)field(d,'XYZ'[j],o[key],j,'number',key==='s'?.05:-1000,1000).id=key+j}
if(o.rig||o.shape==='Truck')button(panel,'Mechanical setup',()=>drive14.configure(o,checkpoint))
if(o.rig){button(panel,'Edit frame',beginLab);o.launch??=0;o.behavior??='Coast';field(panel,'Launch · km/h',o,'launch','number',0,140);field(panel,'When not driving',o,'behavior',['Coast','Accelerate','Brake'])}else if(!o.model)field(panel,'Material',o,'color','color')
field(panel,'Behavior',o,'role',['Solid','Player','Decor','Pickup','Goal','Hazard','Bounce','Building','Spikes'])
field(panel,'Spin °/s',o,'spin');if(['Hazard','Decor','Pickup'].includes(o.role))field(panel,'Travel along X ±',o,'range','number',0,100)
if(o.shape==='Truck'){
damageFields(o,panel)
for(let [key,name,min,max] of [['mass','Mass (kg)',400,4000],['force','Drive force (N)',100,30000],['spring','Suspension stiffness',10,120],['grip','Tire grip',.1,12],['steer','Steering limit °',5,55]])field(panel,name,o,key,'number',min,max)}
button(panel,'Materials & texture',()=>studio('Materials'));button(panel,'Visual logic',()=>studio('Logic'));if(o.model||o.shape==='Truck')button(panel,'Vehicle builder',()=>studio('Vehicles'))
scriptButton(panel,o)
let d=row(panel);button(d,'Duplicate',duplicate);button(d,'Delete',del)
}
function world(){$('name').value=g.title;let w=$('world');w.replaceChildren();field(w,'Camera',g,'cam',['Third person','First person','Overhead']);field(w,'Sky',g,'sky','color');field(w,'Speed',g,'speed','number',1,30);field(w,'Jump',g,'jump','number',0,30);field(w,'Gravity',g,'gravity','number',1,60);soilPanel(w)}
function add(o){checkpoint();idx=g.objects.push(o)-1;build();$('list').lastChild?.scrollIntoView({block:'nearest'})}
function duplicate(){if(idx<0)return;let [o]=duplicateGroup([g.objects[idx]]);o.p[0]+=o.rig?3:1;o.name+=' copy';if(o.role==='Player')o.role='Decor';add(o)}
function del(){if(idx<0)return;checkpoint();g.objects.splice(idx,1);idx=-1;build()}
for(let shape of Object.keys(geo))button($('assets'),'+ '+shape,()=>add(item(shape,'Solid',Math.round(orbit.target.x),Math.max(.5,orbit.target.y),Math.round(orbit.target.z))))
button($('assets'),'Import GLB',()=>$('model').click())
for(let mode of ['translate','rotate','scale'])click(mode,()=>{if(brush)terrainMode(false);gizmo.setMode(mode);for(let b of ['translate','rotate','scale'])$(b).classList.toggle('active',mode===b)})
$('translate').click()
click('snap',()=>{snap=!snap;$('snap').classList.toggle('active',snap);gizmo.setTranslationSnap(snap?.5:null);gizmo.setRotationSnap(snap?15*rad:null);gizmo.setScaleSnap(snap?.25:null)})
click('grid',()=>grid.visible=!grid.visible)
click('focus',()=>{if(idx<0)return home();let target=meshes[idx].position,dir=camera.position.clone().sub(orbit.target).normalize();orbit.target.copy(target);camera.position.copy(target).addScaledVector(dir,Math.max(4,...g.objects[idx].s)*2);orbit.update()})
gizmo.addEventListener('dragging-changed',e=>{orbit.enabled=!e.value;if(e.value){dragging=true;checkpoint()}})
gizmo.addEventListener('objectChange',()=>{let o=g.objects[idx],m=meshes[idx],prior=objectMatrix(o);if(o.rig||o.shape==='Truck')m.scale.setScalar(1);m.scale.max(new V(.05,.05,.05));o.p=m.position.toArray();o.r=m.rotation.toArray().slice(0,3).map(v=>v/rad);o.s=m.scale.toArray();moveFamily(o,prior);for(let k of ['p','r','s'])o[k].forEach((v,i)=>{if($(k+i))$(k+i).value=+v.toFixed(3)})})
canvas.addEventListener('pointerdown',e=>{pressed=[e.clientX,e.clientY];dragging=false},true)
canvas.addEventListener('pointerup',e=>{if(brush||running||dragging||e.button||!pressed||Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])>4)return
let r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);select(ray.intersectObjects(meshes,true)[0]?.object.userData.index??-1)})
let player,velocity,grounded,won,elapsed,boxes,oldGrid,yaw,pitch,remaining
function reset(){
fleet=[];player=meshes[g.objects.findIndex(o=>o.role==='Player')];pausedRig=false
rig=null;clearRuntime();
cleanCrash();slow=inspectCar=showBeams=false;
settings();if(g.land)refreshLand();changed=false;peak=0
velocity=elapsed=yaw=0;pitch=.36;grounded=won=false;keys={};remaining=0
boxes=meshes.map((m,i)=>{let o=g.objects[i];apply(m,o);m.visible=true;if(o.role==='Pickup')remaining++;return new B().setFromObject(m)})
bindFamily();physics();initRuntime();begin16();begin17();begin18();begin19();scriptReset();close20=dev20.start({g,scene,meshes,player,editor:!standalone,hot(i,code){
 const vm=code.trim()?compile((g.extension||'')+'\n'+code):null
 g.objects[i].script=code
 const n=scripts.findIndex(s=>s.i===i&&!s.plugin)
 if(n>=0)scripts.splice(n,1)
 if(vm)scripts.push({vm,i})
 scripts.sort((a,b)=>Number(!!b.plugin)-Number(!!a.plugin)||a.i-b.i)
 fault='';queueSave()
},driver:()=>rig,read:()=>({objects:g.objects.length,speed:rig?.speed||Math.abs(velocity),rpm:rig?.rpm||0,damage:rig?.damage||0,score,notice,time:elapsed})});bag={...entryBag};score=entryPoints;player.visible=g.cam!=='First person'
}
window.addEventListener('pointerdown',()=>{if(running)sound7.unlock()})
window.addEventListener('keydown',()=>{if(running)sound7.unlock()})
let mode30="edit"
function start(){
if(!standalone)sound7.unlock()
if(!g.objects.some(o=>o.role==='Player'))return alert('Assign Player behavior first.');flushSave();beginCampaign()
if(studio29.mount(g))build()
player=meshes[g.objects.findIndex(o=>o.role==='Player')];if(!player)return alert('Assign Player behavior to an object first.')
if(brush)terrainMode(false);orbit.saveState();orbit.enabled=false;gizmo.detach();oldGrid=grid.visible;grid.visible=false;running=true;reset();playTools.begin();studio29.start({g,driver:()=>rig,reset,keys:()=>keys,player:()=>player,score:()=>score})
$('play').textContent='■ Stop';document.activeElement.blur();for(let n of document.querySelectorAll('aside,nav,header>*:not(#play)'))n.inert=true
}
function stop(){mode30='edit';studio29.close();realism27.clear();crash26.dispose();crash26.clear();dynamics25.dispose();dynamics25.clear();playTools.stop();sound7.silence();fleet=[];$('fleetHud').hidden=true;rig=null;clearRuntime();cleanCrash();if(initialGame){g=initialGame;initialGame=null;idx=Math.min(idx,g.objects.length-1);world()}$('crashHUD').hidden=true;slow=inspectCar=showBeams=false;running=false;groundHUD();grid.visible=oldGrid;orbit.enabled=true;orbit.reset();$('hud').textContent='';$('play').textContent='▶ Play';for(let n of document.querySelectorAll('[inert]'))n.inert=false;build()}
canvas.addEventListener('pointermove',e=>{if(running&&e.buttons&&g.cam!=='Overhead'){yaw-=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.005,-1.35,1.4)}})
// Synchronous for the normal engine. A worker batch yields between constraint
// passes while the renderer continues drawing the last committed scene.
let pending31=null
function dispatch31(iterator){
 if(pending31)return
 const job={iterator}
 function resume(value){
  if(pending31!==job)return
  let result
  try{result=iterator.next(value)}catch(err){pending31=null;throw err}
  if(result.done){pending31=null;return}
  result.value.then(resume,err=>{if(pending31===job){pending31=null;throw err}})
 }
 pending31=job;resume()
}
function step(dt){dispatch31(stepTask31(dt))}
function* stepTask31(dt){if(studio29.paused())return;studio29.tick(dt);if(studio29.paused()&&!studio29.stepping())return;if(g.publish24?.haptic)publish24.feedback(g.publish24,rig,dt,keys.Space||pad.brake);dev20.runTest(dt,keys);trial23?.step(dt);district21?.step(dt);drivers28?.step(dt);perf?.tick(dt);perf?.mark?.();yield* simulateTick(dt);perf?.mark?.('Other');perf?.end(dt);if(attachments.length)followFamily()}
function* simulateTick(dt){
if(going){going=false;goNext();return}if(won)return
extraCalls=0
if(liquid){
 waterLine=earth.flood(g,waterLine,lastClimate,dt)
 if(iceSheet)iceSheet.position.y=waterLine-g.sea
}
live16?.tick(dt,player.position,keys)
live17?.tick(dt)
if(falling.length)rockslide(dt);earthTools(dt);elapsed+=dt
let p=player.position,b=rig?rigBounds():new B().setFromObject(player)
actorsTick(dt,b);if(execute(dt,b)||won||going)return
if(mobile22){const v=mobile22.step(dt);heading=v.yaw;velocity=v.speed;b.setFromObject(player)}else if(rig){yield* solveRig(dt);b=rigBounds()}else if(car){drive(dt);b.setFromObject(player)}else{
let dir=new V((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),0,(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)).normalize().applyAxisAngle(new V(0,1,0),yaw).multiplyScalar(g.speed*dt)
dir.add(new V(pad.turn,0,-pad.power).applyAxisAngle(new V(0,1,0),yaw).multiplyScalar(g.speed*dt)).clampLength(0,g.speed*dt);if((keys.Space||pad.jump)&&grounded)velocity=g.jump
grounded=false;velocity=Math.max(-35,velocity-g.gravity*dt);dir.y=velocity*dt
for(let k of ['x','z','y']){
let d=dir[k];if(!d)continue
p[k]+=d;b.min[k]+=d;b.max[k]+=d
for(let i=0;i<boxes.length;i++){
let box=boxes[i],role=g.objects[i].role
if((role!=='Solid'&&role!=='Bounce'&&role!=='Building')||!box.intersectsBox(b))continue
let correction=d>0?box.min[k]-b.max[k]-.0001:box.max[k]-b.min[k]+.0001
p[k]+=correction;b.min[k]+=correction;b.max[k]+=correction
if(k==='y'){grounded=d<0;velocity=grounded&&role==='Bounce'?Math.max(12,g.jump*1.6):0}
}}
let groundY=iceFloor(p.x,p.z,b.min.y,780,velocity,dt,groundSample(p.x,p.z))
if(b.min.y<=groundY&&velocity<=0){if(velocity< -5&&canDig()){stamp(p.x,p.z,1.15,-Math.min(.48,(-velocity-5)*.032)*g.impact*softness(),true);groundY=groundSample(p.x,p.z)}p.y+=groundY-b.min.y+.0001;velocity=0;grounded=true;b.setFromObject(player)}
}
if(p.y< -60){reset();return}
let goal=false
for(let i=0;i<meshes.length;i++){
let m=meshes[i],o=g.objects[i];if(!m.visible||m===player)continue
if(o.spin)m.rotation.y+=o.spin*rad*dt
if(o.range&&['Hazard','Pickup','Decor'].includes(o.role))m.position.x=o.p[0]+o.range*Math.sin(elapsed*1.6)
if(o.spin||o.range)boxes[i].setFromObject(m)
if(!boxes[i].intersectsBox(b))continue
if(o.role==='Hazard'){reset();return}
if(o.role==='Pickup'){give(o.item||o.name);remaining--;m.visible=false}
if(o.role==='Goal')goal=true
}
if(goal&&!remaining){if(stage+1<sceneList.length)going=true;else won=true}
}
function follow(){
groundHUD();crashView()
let target=player.position.clone();target.y+=player.scale.y*.28
let theta=yaw+((rig||car||mobile22)?heading:0)
if(mobile22&&g.cam==='Third person'){
 const long=mobile22.camera>15
 theta+=long?.77:.28
 target.y+=.55
 if(long)target.addScaledVector(new V(Math.sin(heading),0,Math.cos(heading)),5)
}
raceHud();if(rig){target.y+=.22}else if(car)target.y+=.65
let offset=new V(Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),Math.cos(theta)*Math.cos(pitch))
if(rig&&matchCam)sideCamera();else if(inspectCar){target.y-=.7;camera.position.copy(target).addScaledVector(offset,5.7);camera.lookAt(target)}else if(g.cam==='First person'){camera.position.copy(target);camera.lookAt(target.sub(offset))}
else{camera.position.copy(target).add(g.cam==='Overhead'?new V(0,16,3):offset.multiplyScalar(mobile22?mobile22.camera:car?9:7));camera.lookAt(target)}
$('hud').textContent=fault||((notice?notice+'  ·  ':'')+(score?'Score '+score+'  ·  ':'')+(won?'Level complete!   ·   R to replay':(remaining?remaining+(remaining===1?' pickup left   ·   ':' pickups left   ·   '):'')+(mobile22?'Vehicles · R reset':rig?Math.round(rig.speed*3.6)+' km/h · WASD drive · Space brake · R reset':car?Math.round(body.velocity.length()*3.6)+' km/h  ·  WASD drive  ·  Space brake  ·  R reset':'WASD move   ·   Space jump   ·   Drag to look   ·   R reset')))
if(standalone){publish24.localize($('hud'));publish24.caption(rig,pad.brake||keys.Space)}
}
let last=performance.now(),acc=0
function frame(now){body32.render();motor33.draw(rig);
 if(pending31){renderViews();return}
 const delta=now-last,t0=performance.now();let dt=Math.min(.08,(now-last)/1000);last=now
if(running&&mode30!=="pause")playTools.tick();if(running&&mode30!=="pause"&&!playTools.paused&&!fx18?.frozen){if(pausedRig||studio29.paused())dt=0;pad=padState();acc+=dt*(slow?.25:1);const fixed=perf?.dt||1/120;dispatch31((function*(){
let steps31=0
while(acc>=fixed){
 if(steps31&&perf?.defer31?.(performance.now()-t0,acc)){acc=Math.min(acc,.25);break}
 acc-=fixed;steps31++;yield* stepTask31(fixed)
}
})())
follow();updateVisuals(dt*(slow?.25:1));sound7.update(g,camera,car&&!rig?sound7.standard(player,car,tune,body.velocity.length(),keys.KeyW||keys.KeyS?1:pad.power,crush):fleet)}
if(perf?.skip?.(now)){return}
if(!(fx18&&g.graphics18?.dynamic))stage7.quality(renderer,g.detailPreset,delta);frame18=delta;perf?.render(delta);const t1=performance.now();try{renderViews();publish24.sides?.()}finally{perf?.after.forEach(fn=>fn())}sampleFrame(delta,t1-t0,performance.now()-t1)}
click('play',()=>running?stop():start())
click('undo',()=>restore(past,future));click('redo',()=>restore(future,past))
$('name').onchange=()=>{checkpoint();g.title=$('name').value}
click('fresh',()=>{if(confirm('Start a new floor and player? Undo restores the previous scene.')){checkpoint();g=project();g.title='Untitled';idx=1;home();build();world()}})
function download(text,ext){
let link=document.createElement('a');link.download=(g.title||'Relay')+'.'+ext;link.href=URL.createObjectURL(new Blob([text],{type:ext==='html'?'text/html':'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
click('save',()=>download(JSON.stringify(g),'json'))
const template=document.documentElement.cloneNode(true)
click('export',()=>publish(false))
import {addProtectedExport} from './protect.mjs'
if(!standalone)addProtectedExport($('export'),exportPage,download)
function publish(exe){const html=exportPage();if(html)download(html,'html')}
function exportPage(source=g){
if(scenes(g).some(s=>!s.objects.some(o=>o.role==='Player')))return alert('Every scene needs a player.')
const output=dev20.buildProfile(source?.objects?source:g)
let page=template.cloneNode(true);page.querySelector('canvas')?.remove();page.querySelector('title').textContent=output.title;page.querySelector('#data').textContent=JSON.stringify(output).replaceAll('<','\\u003c');
let html='<!doctype html>'+page.outerHTML
return html}
click('open',()=>$('file').click())
async function model(src){
if(cache.has(src))return
if(!src.startsWith('data:model/gltf-binary;base64,'))throw Error('Invalid model')
let bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)),dv=new DataView(bytes.buffer)
if(dv.getUint32(0,true)!==0x46546c67)throw Error('Expected a GLB model')
let json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+dv.getUint32(12,true))))
if([...(json.buffers||[]),...(json.images||[])].some(b=>b.uri&&!b.uri.startsWith('data:')))throw Error('Embed all model assets in your GLB')
let manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('External asset');return url})
let result=await new GLTFLoader(manager).parseAsync(bytes.buffer,''),m=result.scene,b=new B().setFromObject(m),size=b.getSize(new V()),max=Math.max(...size.toArray())
if(!max)throw Error('Empty model')
let wrapper=new T.Group(),inner=new T.Group();inner.add(m);inner.position.copy(b.getCenter(new V())).negate().divideScalar(max);inner.scale.setScalar(1/max);wrapper.add(inner);cache.set(src,wrapper)
}
async function loadBoundMesh(src){
 await model(src)
 workshop.checkMesh(cache.get(src))
}
async function prepare(data){
dev20.migrate(data)
motor33.validate(data)
if(data.edits&&Object.entries(data.edits).some(([k,d])=>!Number.isInteger(+k)||+k<0||+k>=N*N||!Number.isFinite(d)||Math.abs(d)>6))throw Error('Invalid ground edits')
if(!Array.isArray(data.objects)||!['speed','jump','gravity'].every(k=>Number.isFinite(data[k]))||!data.objects.every(o=>typeof o.name==='string'&&(o.rig||o.model||o.shape==='Truck'||Object.hasOwn(geo,o.shape))&&[o.p,o.r,o.s].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))))throw Error('Select a Relay 3D project')
if(data.land&&(!Array.isArray(data.land)||data.land.length!==4225||!data.land.every(Number.isFinite)))throw Error('Invalid terrain')
await studio29.assets(data,rigCheck,prepare)
const loadAsset=async o=>{vehicles22.validate(o);if(o.rig){rigCheck(o.rig);if(o.rig.binding)await loadBoundMesh(o.rig.binding.src)}if(o.model)await model(o.model);if(o.skin)await model(o.skin)}
const batch=data.runtime19?.assets?4:1
for(let j=0;j<data.objects.length;j+=batch)await Promise.all(data.objects.slice(j,j+batch).map(loadAsset))
for(let level of data.levels||[])await prepare(level)
}
$('model').onchange=async e=>{try{let f=e.target.files[0],data=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)}),src='data:model/gltf-binary;base64,'+data.split(',')[1];await model(src);if(!running)add({...item('Model','Decor',orbit.target.x,1,orbit.target.z,[2,2,2],undefined,f.name),model:src})}catch(err){alert('GLB import failed. '+err.message)}finally{e.target.value=''}}
$('file').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());await prepare(data);if(running)return;checkpoint();g=data;idx=0;home();build();world()}catch(err){dispatchEvent(new CustomEvent('issue30',{detail:err.message}));alert(err.message)}finally{e.target.value=''}}
window.onkeydown=e=>{
if($('arenaDlg').open||lab.open||e.target.matches('input,select,textarea')||$('dialog').open||setup.open)return
if(playTools.paused||running&&$('tapeDialog').open)return;if(running){inputExtra(e);if(!e.repeat){fleetKey(e.code);toggleDamage(e.code)};keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(e.code==='KeyR')reset();if(e.code==='Escape'&&!standalone)stop();return}
let action=e.ctrlKey?{KeyS:'save',KeyZ:'undo',KeyY:'redo',KeyD:duplicate}[e.code]:{KeyW:'translate',KeyE:'rotate',KeyR:'scale',KeyF:'focus',Delete:del}[e.code]
if(action){e.preventDefault();typeof action==='string'?$(action).click():action()}}
window.onkeyup=e=>keys[e.code]=false;window.onblur=()=>keys={}
import * as C from './cannon/package/dist/cannon-es.js'
let brush=false,painting=false,terrainMesh,marker=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({color:0xffdf6a,side:T.DoubleSide,depthTest:false,transparent:true}))
marker.rotation.x=-Math.PI/2;marker.visible=false;marker.renderOrder=10;scene.add(marker)
let sizeFactor=1,scaleLand=4;const N=257,baseSurface=new Float32Array(N*N),surface=new Float32Array(N*N)
let snowCover=new Float32Array(257*257),snowTimer=0,hasSnow=false
let packing={}
let collider=null,groundBody=null,diffs={},lastWheel=[],changed=false,peak=0,extraCalls=0
const meadow=new T.Color('#639775'),sand=new T.Color('#ae935b'),stone=new T.Color('#456877'),clay=new T.Color('#704128'),deep=new T.Color('#402d27'),paint=new T.Color()
function settings(){
g.soil??='Loam';g.depth??=.36;g.impact??=1;g.dig??='Enabled'
}
function soilPanel(w){
settings()
let title=document.createElement('h3');title.textContent='World deformation';w.append(title)
field(w,'Ground',g,'soil',['Rigid','Packed dirt','Loam','Mud','Sand'])
field(w,'Maximum rut depth (m)',g,'depth','number',.03,1.5)
field(w,'Landing strength',g,'impact','number',0,4)
field(w,'J / K earthmoving',g,'dig',['Enabled','Disabled'])
let tip=document.createElement('small');tip.textContent='Works on terrain. J digs, K builds up. Keep ground stops play and saves the changes to this scene.';w.append(tip)
button(w,'Clear saved deformation',()=>{if(g.edits){checkpoint();delete g.edits;delete g.packing;build()}})
}
function writeVertex(k,d){
let h=baseSurface[k]+d+snowCover[k];surface[k]=h
let a=terrainMesh.geometry.attributes
a.position.setY(k,h)
paint.copy(meadow).lerp(sand,T.MathUtils.clamp(h/4,0,1)).lerp(stone,T.MathUtils.clamp(-h/3,0,1))
const soil=earth.layer(g,-d)
if(soil==='Sand')paint.set('#d6b678')
paint.lerp(d<-.11?deep:clay,Math.min(.96,Math.abs(d)*13))
if(soil!==g.soil)paint.set(({Mud:'#523323',Sand:'#c89951',Loam:'#67442a','Packed dirt':'#9a7948',Rigid:'#666877'})[soil]||'#986847')
if(g.paintTiles?.[k]!=null)paint.lerp(new T.Color(g.paintTiles[k]),Math.max(0,1-Math.abs(d)*8))
if(live16?.frozen)paint.lerp(new T.Color(0xbddaea),live16.frozen*.6)
if(snowCover[k])paint.lerp(new T.Color(0xeff8ff),Math.min(1,snowCover[k]*45))
a.color.setXYZ(k,paint.r,paint.g,paint.b)
if(collider)collider.setHeightValueAtIndex(k%N,N-1-Math.floor(k/N),h)
}
function upload(){
let a=terrainMesh.geometry.attributes
a.position.needsUpdate=a.color.needsUpdate=true
}
function refreshLand(){
if(!g.land)return
collider=groundBody=null;snowCover.fill(0);snowTimer=0;hasSnow=false;packing={...g.packing};diffs={...g.edits};changed=false;peak=0;lastWheel=[]
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
let k=i+j*N;baseSurface[k]=baseHeight(i/4-32,j/4-32);writeVertex(k,diffs[k]||0)}
upload()
}
function landMesh(){
sizeFactor=[64,128,256,512].includes(+g.width)?+g.width/64:1;scaleLand=4/sizeFactor
if(!g.land){if(terrainMesh){scene.remove(terrainMesh);terrainMesh.geometry.dispose();terrainMesh.material.dispose();terrainMesh=null}collider=groundBody=null;return}
if(!terrainMesh){
let geom=new T.PlaneGeometry(64,64,N-1,N-1).rotateX(-Math.PI/2)
let indices=geom.index.array
for(let j=0,n=0;j<N-1;j++)for(let i=0;i<N-1;i++){
let k=i+j*N;indices.set([k,k+N,k+N+1,k,k+N+1,k+1],n);n+=6}
geom.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(N*N*3),3))
geom.boundingBox=new B(new V(-32,-32,-32),new V(32,32,32));geom.boundingSphere=new T.Sphere(new V(),60)
terrainMesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}));terrainMesh.receiveShadow=true;scene.add(terrainMesh)}
terrainMesh.scale.set(sizeFactor,1,sizeFactor);refreshLand()
}
function height(x,z){
x/=sizeFactor;z/=sizeFactor;
if(!g.land||Math.abs(x)>32||Math.abs(z)>32)return -Infinity
if(!terrainMesh)return baseHeight(x,z)
let u=(x+32)*4,v=(z+32)*4,i=Math.min(N-2,Math.floor(u)),j=Math.min(N-2,Math.floor(v)),k=i+N*j;u-=i;v-=j
return surface[k]*(1-Math.max(u,v))+surface[k+N+1]*Math.min(u,v)+(u>=v?surface[k+1]*(u-v):surface[k+N]*(v-u))
}
function groundInfo(x,z){
 const k=earth.index(x,z,scaleLand),cut=-(diffs[k]||0)
 const mud=earth.mudDepth(g,k,cut,lastClimate)
 return {k,mud,material:earth.layer(g,cut),grip:(live16?.grip??1)*earth.mudGrip(mud)*(snowCover[k]>.01?.65:1)}
}
function canDig(){return !!g.land&&g.soil!=='Rigid'}
function stamp(x,z,r,amount,rut=false){
if(!canDig()||![x,z,r,amount].every(Number.isFinite)||!amount)return
if(!rut&&amount<0)amount*=live16?.soft??1
r=T.MathUtils.clamp(r,.25,6)
let removed=0
let cx=x*scaleLand+128,cz=z*scaleLand+128,rr=Math.max(1.08,r*scaleLand)
for(let j=Math.max(0,Math.ceil(cz-rr));j<=Math.min(N-1,cz+rr);j++)for(let i=Math.max(0,Math.ceil(cx-rr));i<=Math.min(N-1,cx+rr);i++){
let f=((i-cx)**2+(j-cz)**2)/(rr*rr);if(f>=1)continue
let k=i+j*N,old=diffs[k]||0,falloff=(1-f)**2,delta=amount*falloff
if(earth.layer(g,-old)==='Rigid'&&delta<0)continue
if(rut){delta*=1-.8*(packing[k]||0);let floor=(g.edits?.[k]||0)-g.depth;delta*=T.MathUtils.clamp((old-floor)/g.depth,0,1);delta=Math.max(Math.min(0,floor-old),delta)}
let d=T.MathUtils.clamp(old+delta,-6,6)
if(Math.abs(d-old)<.0000001)continue
if(live16?.reserve)d=old+live16.reserve(k,d-old)
live16?.deformed?.(k,d-old)
removed+=Math.max(0,old-d)
diffs[k]=d;writeVertex(k,d);peak=Math.max(peak,Math.abs(d-(g.edits?.[k]||0)));changed=true
}
if(removed>0)earth.pile(cx,cz,rr,live16?.stock?live16.stock()*scaleLand**2:removed*(rut?.65:1),(k,v)=>{
 const prior=diffs[k]||0,room=Math.min(6-prior,v)
 const d=diffs[k]=prior+(live16?.reserve?live16.reserve(k,room):room)
 writeVertex(k,d)
})
if(changed)upload()
}
function softness(){return (live16?.soft??1)*({'Packed dirt':.32,Loam:1,Mud:1.85,Sand:1.35}[g.soil]||0)}
function compactAt(x,z,load,h){
 if(!canDig())return
 if(groundInfo(x,z).material==='Rigid')return
 const k=earth.index(x,z,scaleLand),amount=earth.compact(packing,k,load,h)
 if(amount>0){
  snowCover[k]*=1-Math.min(1,amount*8)
  const d=diffs[k]=Math.max(-6,(diffs[k]||0)-amount*.045)
  writeVertex(k,d);changed=true;upload()
 }
}
function tracks(dt,drop){
if(!canDig())return
car.wheelInfos.forEach((w,i)=>{
let hit=w.raycastResult
if(hit.body!==groundBody){lastWheel[i]=null;return}
let {x,z}=hit.hitPointWorld,prev=lastWheel[i],travel=prev?Math.hypot(x-prev.x,z-prev.z):0
compactAt(x,z,w.suspensionForce,dt)
if(!prev&&drop>3.8)stamp(x,z,.85,-Math.min(.38,(drop-3.8)*.05)*g.impact*softness(),true)
if(travel>.0006){
let load=T.MathUtils.clamp(w.suspensionForce/(950*9.81/4),.15,2.5)
const local=groundInfo(x,z)
if(local.mud)body.velocity.scale(Math.exp(-local.mud*dt*.38),body.velocity)
let amount=-.095*softness()*load*(keys.Space||w.sliding?1.55:1)*Math.min(.5,travel)
stamp(x,z,.38,amount,true)
}
lastWheel[i]={x,z}
})
}
function earthTools(dt){
if(!canDig())return
if(g.dig==='Enabled'&&!live16?.deformed){
let theta=yaw+((rig||car||mobile22)?heading:0),dist=car?4:2.4,p=player.position
let x=p.x-Math.sin(theta)*dist,z=p.z-Math.cos(theta)*dist
if(keys.KeyJ||keys.KeyK)stamp(x,z,1.7,(keys.KeyJ?-1:1)*dt*1.35)
}
}
function groundHUD(){
let show=running&&canDig()
$('groundHUD').hidden=!show
$('keep').hidden=!show||!!standalone
$('keep').disabled=!changed
if(show)$('groundStats').textContent=g.soil+' · '+Math.round(groundInfo(player.position.x,player.position.z).mud*100)+' cm mud · '+Math.round(peak*100)+' cm max change'+(g.dig==='Enabled'?'  ·  J dig  /  K raise':'')
}
click('keep',()=>{if(running&&changed){checkpoint();g.packing={...packing};g.edits={...diffs};if(initialGame){let levels=scenes(initialGame);levels[stage].edits=g.edits;levels[stage].packing=g.packing;initialGame=unpack(levels,stage)}stop();$('status').textContent='Ground kept · Save project to write to disk'}})
function bindGround(vm){
L.lua_pushjsfunction(vm,v=>{
if(extraCalls++>=8)return 0
let args=[1,2,3,4].map(i=>A.luaL_checknumber(v,i))
stamp(args[0],args[1],args[2],T.MathUtils.clamp(args[3],-3,3));return 0})
L.lua_setglobal(vm,S('deform'))
L.lua_pushjsfunction(vm,v=>{let id=J(A.luaL_checkstring(v,1));L.lua_pushnumber(v,Number(bag[id])||0);return 1});L.lua_setglobal(vm,S('countItem'))
L.lua_pushjsfunction(vm,v=>{give(J(A.luaL_checkstring(v,1)));return 0});L.lua_setglobal(vm,S('giveItem'))
L.lua_pushjsfunction(vm,v=>{going=true;return 0});L.lua_setglobal(vm,S('nextScene'))
L.lua_pushjsfunction(vm,v=>{let h=groundSample(A.luaL_checknumber(v,1),A.luaL_checknumber(v,2));if(Number.isFinite(h))L.lua_pushnumber(v,h);else L.lua_pushnil(v);return 1})
L.lua_setglobal(vm,S('ground'))
}

function baseHeight(x,z){
if(!g.land||Math.abs(x)>32||Math.abs(z)>32)return -Infinity
let u=x+32,v=z+32,i=Math.min(63,Math.floor(u)),j=Math.min(63,Math.floor(v)),k=i+65*j,h=g.land
u-=i;v-=j
return u+v<=1?h[k]*(1-u-v)+h[k+1]*u+h[k+65]*v:h[k+66]*(u+v-1)+h[k+1]*(1-v)+h[k+65]*(1-u)
}
function terrainMode(active){
brush=active;painting=false;marker.visible=false;$('brushes').hidden=!active;$('terrain').classList.toggle('active',active);if(active){gizmo.detach();if(!g.land){checkpoint();g.land=Array(4225).fill(0);landMesh()}}
else if(!running)select(idx)
}
click('terrain',()=>terrainMode(!brush))
click('soilSettings',()=>{$('world').lastChild.scrollIntoView({block:'end'})})
click('clearLand',()=>{checkpoint();delete g.land;delete g.edits;landMesh();terrainMode(false)})
function sculpt(e){
let r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
let hit=ray.intersectObject(terrainMesh)[0];marker.visible=!!hit;if(!hit)return
let {x,z}=hit.point,radius=+$('radius').value,power=+$('power').value/100,mode=$('brush').value
marker.position.copy(hit.point);marker.scale.setScalar(radius)
if(!painting)return
x/=sizeFactor;z/=sizeFactor;radius=radius/sizeFactor+.5;let h=g.land,old=h.slice()
for(let j=0;j<65;j++)for(let i=0;i<65;i++){
let d=Math.hypot(i-32-x,j-32-z);if(d>radius)continue
let k=j*65+i,w=power*(1-d/radius),avg=(old[k-(i>0?1:0)]+old[k+(i<64?1:0)]+old[k-(j>0?65:0)]+old[k+(j<64?65:0)])/4
h[k]=T.MathUtils.clamp(h[k]+w*(mode==='Smooth'?avg-h[k]:mode==='Flatten'?-h[k]:mode==='Lower'?-1:1),-15,15)}
refreshLand()
}
canvas.addEventListener('pointerdown',e=>{if(brush&&!running&&!e.button&&!e.altKey){e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);painting=true;checkpoint();sculpt(e)}},true)
canvas.addEventListener('pointermove',e=>{if(brush&&!running&&terrainMesh)sculpt(e)})
canvas.addEventListener('lostpointercapture',()=>painting=false)
canvas.addEventListener('pointerup',()=>painting=false,true)
function vehicle(x,y,z){return {...item('Truck','Player',x,y,z,[1,1,1],'#ff8739','Trail truck'),mass:950,force:5600,grip:3.6,spring:38,steer:30}}
let crush=null,slow=false,inspectCar=false,showBeams=false
function defaults(o){
fill(o,config)
o.damageMode??='Soft frame';o.strength??=1;o.mounts??=1;o.split??='Enabled'
}
function damageFields(o,panel){
defaults(o)
let title=document.createElement('h3');title.textContent='Crash physics';panel.append(title)
field(panel,'Structure',o,'damageMode',['Soft frame','Node contacts','Rigid'])
field(panel,'Frame strength',o,'strength','number',.35,4)
field(panel,'Part attachment strength',o,'mounts','number',.35,4)
field(panel,'Breakaway parts',o,'split',['Enabled','Disabled'])
}
function rigTruck(group,o){
let panels=group.userData.panels=[]
function panel(name,x,y,z,w,h,d,color,limit=0){
if(o.frameType!=='Pickup'&&['Tailgate','Bed rail'].includes(name)||o.frameType==='Cab only'&&['Bed','Tail lamp','Rear bumper'].includes(name))return
let geo=new T.BoxGeometry(w,h,d,Math.ceil(w*5),Math.ceil(h*5),Math.ceil(d*5))
let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.51,side:T.DoubleSide}))
m.name=name;m.position.set(x,y,z);group.add(m)
panels.push({m,limit,size:new V(w,h,d),center:m.position.clone(),orig:geo.attributes.position.array.slice()})
}
let c=o.color,black='#192630',trim='#465461',glass='#25485a'
panel('Frame',0,-.14,0,1.7,.26,3.83,black)
panel('Sill',0,.025,0,1.79,.24,3.85,c)
panel('Engine',0,.21,-1.41,1.08,.21,.8,trim)
panel('Hood',0,.35,-1.49,1.51,.09,.94,c,19)
panel('Grille',0,.095,-1.95,.97,.3,.085,black,9)

panel('Bumper',0,-.16,-2,1.95,.2,.17,trim,7.2)
panel('Rear bumper',0,-.16,1.99,1.95,.19,.16,trim,7.2)
panel('Tailgate',0,.22,1.9,1.78,.4,.11,c,10)
panel('Bed',0,.17,1.28,1.54,.08,1.09,black)
panel('Cab',0,.54,-.16,1.6,.62,1.65,glass)
panel('Roof',0,.875,-.16,1.72,.095,1.79,c,21)
for(let s of [-1,1]){
panel('Headlamp',.709*s,.155,-1.95,.39,.205,.088,'#fff4bc',5.5)
panel('Tail lamp',.73*s,.23,1.967,.24,.23,.06,'#ff3529',5.5)
panel('Fender',.825*s,.206,-1.43,.195,.36,.96,c,14)
panel('Door',.865*s,.18,-.16,.105,.37,1.55,c,12)
panel('Mirror',1.003*s,.514,-.84,.29,.13,.135,black,4.2)
panel('Bed rail',.842*s,.25,1.281,.157,.37,1.25,c,14)
for(let z of [-.962,.115,.64])panel('Pillar',.803*s,.57,z,.094,.58,.085,c)
}
}
function cleanCrash(){
if(!crush)return
for(let {m,orig,center} of crush.parts){
if(m.parent!==player)player.add(m)
m.position.copy(center);m.quaternion.identity();m.geometry.attributes.position.array.set(orig);m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();m.material.wireframe=false
}
scene.remove(crush.lines);crush.lines.geometry.dispose();crush.lines.material.dispose()
crush=null
}
function createFrame(){
defaults(driver)
if(driver.damageMode==='Rigid')return
let nodes=[],links=[],parts=player.userData.panels
for(let k=0;k<11;k++)for(let j=0;j<4;j++)for(let i=0;i<5;i++){
let rest=new V((i-2)*.46,-.3+j*.4,(k-5)*.4)
nodes.push({rest,p:rest.clone(),prev:rest.clone(),home:rest.clone(),v:new V(),weight:Math.abs(k-5)<=2&&j<2?.32:1})
}
for(let a=0;a<nodes.length;a++)for(let b=a+1;b<nodes.length;b++){
let u=nodes[a],v=nodes[b],len=u.rest.distanceTo(v.rest)
if(len<.74)links.push({u,v,len,base:len,broken:false})
}
let geometry=new T.BufferGeometry()
for(let kind of ['position','color'])geometry.setAttribute(kind,new T.Float32BufferAttribute(new Float32Array(links.length*6),3))
let lines=new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true,depthTest:false,transparent:true,opacity:.62}))
lines.frustumCulled=false;lines.renderOrder=12;scene.add(lines)
for(let part of parts){
let {m,orig,center}=part;part.bind=new Float32Array(orig.length/3*4);part.loose=false
for(let n=0;n<orig.length;n+=3){
let x=T.MathUtils.clamp((orig[n]+center.x)/.46+2,0,3.99999),y=T.MathUtils.clamp((orig[n+1]+center.y+.3)/.4,0,2.99999),z=T.MathUtils.clamp((orig[n+2]+center.z)/.4+5,0,9.99999)
let a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),weights=[]
x-=a;y-=b;z-=c
part.bind.set([a+b*5+c*20,x,y,z],n/3*4)
}
}
let contacts=[]
if(driver.damageMode==='Node contacts'){
for(let k=0;k<=10;k++)for(let j=0;j<=3;j++)for(let i=0;i<=4;i++){
if(j===2||j===3&&(k<3||k>6)||i!==0&&i!==4&&k!==0&&k!==10||i%2)continue
let point=nodes[k*20+j*5+i]
let index=body.shapes.length;body.addShape(new C.Sphere(.105),new C.Vec3(...point.p.toArray()));contacts.push({index,point})
}
body.updateMassProperties()
}
crush={nodes,contacts,links,parts,lines,debris:[],peak:0,impact:0,fractures:0,last:-1,awake:0,damage:0,dirty:true,steer:0}
}
function skin(){
let {nodes,links,parts,lines}=crush
lines.position.copy(player.position);lines.quaternion.copy(player.quaternion);lines.visible=showBeams&&player.visible
if(!crush.dirty)return
for(let n of nodes)n.delta=new V().subVectors(n.p,n.rest)
for(let {m,orig,bind,loose} of parts){
if(loose)continue
let a=m.geometry.attributes.position
for(let i=0;i<bind.length/4;i++){
let x=0,y=0,z=0
let a0=bind[i*4],u=bind[i*4+1],v=bind[i*4+2],t=bind[i*4+3]
for(let k=0;k<8;k++){let node=nodes[a0+(k&1)+(k&2?5:0)+(k&4?20:0)],w=(k&1?u:1-u)*(k&2?v:1-v)*(k&4?t:1-t);x+=node.delta.x*w;y+=node.delta.y*w;z+=node.delta.z*w}
a.setXYZ(i,orig[3*i]+x,orig[3*i+1]+y,orig[3*i+2]+z)}
a.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
}
let attr=lines.geometry.attributes
links.forEach(({u,v,broken,len,base},i)=>{
let strain=Math.min(1,Math.max(Math.abs(len/base-1)*5,u.delta.length()*1.8,v.delta.length()*1.8))
attr.position.setXYZ(i*2,...u.p.toArray());attr.position.setXYZ(i*2+1,...(broken?u:v).p.toArray())
for(let j of [0,1])attr.color.setXYZ(i*2+j,strain,.97-strain*.82,1-strain)
})
attr.position.needsUpdate=attr.color.needsUpdate=true;crush.dirty=false
}
function detach(part,normal,speed,prior){
let {m,size,center}=part
part.loose=true
player.updateMatrixWorld(true);scene.attach(m)
let half=size.clone().multiplyScalar(.5).max(new V(.045,.045,.045))
let b=new C.Body({mass:Math.max(1,size.x*size.y*size.z*105),shape:new C.Box(new C.Vec3(...half.toArray())),linearDamping:.18,angularDamping:.32,collisionFilterGroup:2,collisionFilterMask:1})
let side=center.x===0?(center.z<0?-1:1):Math.sign(center.x)
let kick=new V(side*(1+speed*.13),1.7+speed*.09,0).addScaledVector(normal,speed*.26).applyQuaternion(player.quaternion)
b.position.copy(m.position);b.quaternion.copy(m.quaternion)
b.velocity.set(prior.x*.24+kick.x,prior.y*.24+kick.y,prior.z*.24+kick.z)
b.angularVelocity.set(side*5,center.z*2,side*speed*.6)
sim.addBody(b);crush.debris.push({b,m})
}
function collision(dt,prior,rotation){
let {nodes,links}=crush
let hits=[],strongest=0,inverse=player.quaternion.clone().invert()
for(let c of sim.contacts){
let first=c.bi===body
if(!first&&c.bj!==body)continue
let other=first?c.bj:c.bi
if(other.mass!==0)continue
let arm=new V().copy(first?c.ri:c.rj),normal=new V().copy(c.ni).multiplyScalar(first?-1:1)
let speed=-normal.dot(new V().crossVectors(rotation,arm).add(prior))
if(speed<2.6)continue
hits.push({point:arm.applyQuaternion(inverse),normal:normal.applyQuaternion(inverse),speed});strongest=Math.max(strongest,speed)
}
if(hits.length&&elapsed-crush.last>.125){
hits=hits.filter(h=>h.speed>strongest*.6)
crush.side=hits.reduce((t,h)=>t+h.point.x,0)<-.05?-1:1
crush.last=elapsed;crush.impact=strongest;crush.awake=.78
breakSystems(hits,strongest);burst(player.localToWorld(hits[0].point.clone()),"Sparks",12);let factor=Math.sqrt(driver.mass/950)/driver.strength
function forceAt(p){
let best=0,normal
for(let h of hits){
let d=p.distanceTo(h.point),force=h.speed*Math.exp(-d*d/1.46)
if(force>best){best=force;normal=h.normal}}
return {f:best,n:normal}
}
for(let node of nodes){
let {f,n}=forceAt(node.p),mag=Math.min(.94,Math.max(0,f*factor-2.1)*.061)*node.weight
if(!mag)continue
let change=n.clone().multiplyScalar(mag)
change.y+=mag*(node.rest.y>.05?.35:-.12)*Math.cos(node.rest.z*7)
node.home.add(change)
let d=node.home.clone().sub(node.rest).clampLength(0,1.06);node.home.copy(node.rest).add(d)
node.v.addScaledVector(change,17)
crush.peak=Math.max(crush.peak,d.length())
}
for(let part of crush.parts){
if(!part.limit||part.loose||driver.split==='Disabled')continue
let {f,n}=forceAt(part.center)
if(f*Math.sqrt(driver.mass/950)>part.limit*driver.mounts)detach(part,n,strongest,prior)
}
}
if(crush.awake>0){
crush.awake-=dt;crush.dirty=true
let d=new V()
for(let n of nodes){
n.prev.copy(n.p);n.v.multiplyScalar(.82).addScaledVector(d.subVectors(n.home,n.p),dt*1550);n.p.addScaledVector(n.v,dt)
}
for(let iter=0;iter<4;iter++)for(let link of links){
if(link.broken)continue
let {u,v}=link;d.subVectors(v.p,u.p);let len=d.length()
if(len<.00001)continue
let strain=len/link.len-1
if(iter===0&&len>link.base*1.48&&strain>.18){link.broken=true;crush.fractures++;continue}
if(iter===0&&Math.abs(strain)>.052)link.len=T.MathUtils.clamp(link.len+(len-link.len)*.68,link.base*.35,link.base*1.45)
let k=.27*(len-link.len)/len/(u.weight+v.weight)
u.p.addScaledVector(d,k*u.weight);v.p.addScaledVector(d,-k*v.weight)
}
for(let n of nodes)n.v.subVectors(n.p,n.prev).multiplyScalar(1/dt).clampLength(0,22)
updateEnvelope()
}
for(let {b,m} of crush.debris){m.position.copy(b.position);m.quaternion.copy(b.quaternion)}
}
function updateEnvelope(){
let {nodes}=crush,damage=0
for(let side=0;side<2;side++){
let left=side*2,front=0,rear=0
for(let i=left;i<=left+2;i++)for(let j=0;j<=1;j++){
front+=nodes[j*5+i].p.z+2;rear+=2-nodes[200+j*5+i].p.z}
front=T.MathUtils.clamp(front/6,0,.94);rear=T.MathUtils.clamp(rear/6,0,.94)
let box=body.shapes[side]
box.halfExtents.z=1.95-(front+rear)/2;body.shapeOffsets[side].z=(front-rear)/2
box.updateConvexPolyhedronRepresentation();box.updateBoundingSphereRadius()
let axle=car.wheelInfos[side*2].chassisConnectionPointLocal
axle.z=-driver.wheelBase/2+front*.62;car.wheelInfos[side*2+1].chassisConnectionPointLocal.z=driver.wheelBase/2-rear*.62
}
for(let {index,point} of crush.contacts)body.shapeOffsets[index].copy(point.p)
body.updateBoundingRadius();body.aabbNeedsUpdate=true
for(let n of nodes)damage=Math.max(damage,n.p.distanceTo(n.rest))
crush.damage=Math.min(1,damage/1.06)
crush.steer=(car.wheelInfos[0].chassisConnectionPointLocal.z-car.wheelInfos[2].chassisConnectionPointLocal.z)*.28
}
function crashView(){
$('pauseRig').hidden=!rig;if(!rig){$('tickRig').hidden=true;$('probeWrap').hidden=true}
if(rig){nodeHud();return}
let el=$('crashHUD');el.hidden=!crush
if(!crush)return
skin()
$('readout').textContent='Impact '+Math.round(crush.impact*3.6)+' km/h   ·   Crush '+Math.round(crush.damage*106)+' cm   ·   '+crush.debris.length+' parts off'
$('frameMode').textContent=showBeams?'Hide beams':'B · Beams'
$('sideView').textContent=inspectCar?'C · Chase':'C · Inspect'
$('slowTime').textContent=slow?'T · ¼ speed':'T · Slow motion'
}
function toggleDamage(key){
if(!crush&&!rig)return
if(key==='KeyP')pauseRig();if(key==='Period'&&pausedRig)step(1/120)
if(key==='KeyB')showBeams=!showBeams
if(key==='KeyC'){inspectCar=!inspectCar;yaw=inspectCar?(crush?.side||1)*1.43:0;pitch=inspectCar?.41:.36;player.visible=inspectCar||g.cam!=='First person'}
if(key==='KeyT')slow=!slow
}
for(let [id,k] of [['sideView','KeyC'],['frameMode','KeyB'],['slowTime','KeyT']])click(id,()=>{$(id).blur();toggleDamage(k)})
function yard(){
checkpoint();g=project();g.title='Impact Yard';g.sky='#a8c5dc'
let o={...item('Rig','Player',0,.025,22,[1,1,1],'#ef7535','Ridgeback'),rig:demoRig()}
g.objects=[o,item('Box','Solid',0,-.25,0,[42,.5,64],'#515e69','Test apron')]
function box(name,x,y,z,w,h,d,col,role='Decor'){g.objects.push(item('Box',role,x,y,z,[w,h,d],col,name))}
for(let s of [-1,1]){
box('Lane edge',s*2,.009,6,.08,.014,41,'#faf5d8')
for(let j=-3;j<=5;j++)box('Distance mark',s*2.35,.012,5*j,.65,.015,.12,'#ffe7a5')
for(let j=-3;j<=3;j++)box('Guard rail',s*18,.39,j*8,.4,.78,7.9,j%2?'#e8e7da':'#d45937','Solid')
}
box('Impact wall',0,.93,-12,6,1.86,1.5,'#c2c4bc','Solid')
for(let i=-5;i<=5;i++)box('Hazard stripe',i*.51,1.49,-11.23,.51,.41,.05,i%2?'#f9b139':'#222d37')
for(let x of [-11,11])box('Offset post',x,1.7,-6,.72,3.4,.72,'#ffc844','Solid')
box('Ramp',9,.25,6,4,.4,5,'#b7c0bd','Solid');g.objects.at(-1).r[0]=12
idx=0;world();build();orbit.target.set(0,1,19);camera.position.set(6,4.5,28);orbit.update()
}
click('yard',yard)

function truck(o){
let group=new T.Group()
function part(x,y,z,w,h,d,color,parent=group,geom=geo.Box){let m=new T.Mesh(geom,new T.MeshStandardMaterial({color,roughness:.58}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
fill(o,config);if(o.skin)autoRig(group,o);else rigTruck(group,o);extraRig(group,o)
group.userData.wheels=[]
for(let side of [-1,1]){
for(let z of [-1.29,1.29]){let w=new T.Group();w.position.set(side*o.track/2,-.36,Math.sign(z)*o.wheelBase/2);w.scale.setScalar(o.radius/.43);group.add(w);group.userData.wheels.push(w)
part(0,0,0,.85,.39,.85,'#18212c',w,geo.Cylinder).rotation.z=Math.PI/2
part(0,0,0,.46,.42,.46,'#99aabe',w,geo.Cylinder).rotation.z=Math.PI/2
for(let i=0;i<12;i++){let t=i*Math.PI/6;part(0,.42*Math.cos(t),.42*Math.sin(t),.4,.04,.09,'#303842',w).rotation.x=t}
}}
return group
}
let sim,car,body,steering,driver,heading
function physics(){
driver=g.objects[meshes.indexOf(player)];car=null;steering=0;heading=driver.r[1]*rad
if(driver.rig){setupFleet();return}if(driver.shape!=='Truck')return
sim=new C.World({gravity:new C.Vec3(0,-9.81,0)})
if(g.land){let matrix=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>surface[(N-1-j)*N+i]))
let ground=new C.Body({mass:0,shape:(collider=new C.Heightfield(matrix,{elementSize:1/scaleLand,minValue:-22,maxValue:22})),position:new C.Vec3(-32*sizeFactor,0,32*sizeFactor)})
ground.quaternion.setFromEuler(-Math.PI/2,0,0);groundBody=ground;sim.addBody(ground)}
g.objects.forEach((o,i)=>{if(!['Solid','Bounce','Building'].includes(o.role))return
let size=boxes[i].getSize(new V()).multiplyScalar(.5),p=boxes[i].getCenter(new V()),b=new C.Body({mass:0,position:new C.Vec3(...p.toArray()),shape:new C.Box(new C.Vec3(...size.toArray()))})
if(o.shape==='Box'){b.shapes[0]=new C.Box(new C.Vec3(...o.s.map(x=>x/2)));b.quaternion.copy(meshes[i].quaternion);b.updateBoundingRadius();b.aabbNeedsUpdate=true}
b.relay=i;sim.addBody(b)})
body=new C.Body({mass:driver.mass,position:new C.Vec3(...driver.p),linearDamping:.12,angularDamping:.46});for(let x of [-.46,.46])body.addShape(new C.Box(new C.Vec3(.46,.31,1.95)),new C.Vec3(x,.05,0));body.addShape(new C.Box(new C.Vec3(.8,.27,.82)),new C.Vec3(0,.62,-.16));body.quaternion.copy(player.quaternion)
car=new C.RaycastVehicle({chassisBody:body,indexRightAxis:0,indexUpAxis:1,indexForwardAxis:2})
for(let x of [-driver.track/2,driver.track/2])for(let z of [-driver.wheelBase/2,driver.wheelBase/2])car.addWheel({radius:driver.radius,directionLocal:new C.Vec3(0,-1,0),axleLocal:new C.Vec3(1,0,0),chassisConnectionPointLocal:new C.Vec3(x,driver.mechanics?.portalType==='Portal'?-.1:0,z),suspensionStiffness:driver.spring,suspensionRestLength:.42,dampingRelaxation:3.2,dampingCompression:4.6,frictionSlip:driver.grip,maxSuspensionForce:55000,rollInfluence:.16,maxSuspensionTravel:.28,isFrontWheel:z<0})
car.addToWorld(sim);createFrame()
}
function drive(dt){
let gas=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)
gas=clamp(gas+pad.power,-1,1);turn=clamp(turn-pad.turn,-1,1);steering+=(turn*driver.steer*rad/(1+body.velocity.length()*.055)-steering)*dt*6
for(let i=0;i<4;i++){car.setSteeringValue(i%2?0:steering+(crush?.steer||0),i);}
engineDrive(dt,gas);let prior=new V().copy(body.velocity),rotation=new V().copy(body.angularVelocity),drop=-body.velocity.y;sim.step(dt);trailerStep();impactBuildings(prior);tracks(dt,drop);player.position.copy(body.position);player.quaternion.copy(body.quaternion)
if(crush)collision(dt,prior,rotation)
let v=new V(0,0,1).applyQuaternion(player.quaternion);heading=Math.atan2(v.x,v.z)
player.userData.wheels.forEach((wheel,i)=>{if(tune.lost[i])return;car.updateWheelTransform(i);let t=car.wheelInfos[i].worldTransform;wheel.position.copy(t.position).sub(player.position).applyQuaternion(player.quaternion.clone().invert());wheel.quaternion.copy(player.quaternion).invert().multiply(new T.Quaternion().copy(t.quaternion))})
}
function setDriver(o){
checkpoint();for(let t of g.objects)if(t.role==='Player')t.role='Decor'
idx=g.objects.push(o)-1;build();$('focus').click()
}
click('truck',()=>setDriver(vehicle(Math.round(orbit.target.x),Math.max(1.2,orbit.target.y+1.2,height(orbit.target.x,orbit.target.z)+1.2),Math.round(orbit.target.z))))
function ridge(){
checkpoint();g=project();g.title='Ridge Run - Mud Trails';g.soil='Mud';g.land=Array.from({length:4225},(_,i)=>{let x=i%65-32,z=Math.floor(i/65)-32;return Math.max(0,Math.abs(x)-5)*(.21+.09*Math.cos(z*.36)+.06*Math.sin(x))+.75*Math.exp(-((z-6)**2)/14)+1.1*Math.exp(-((z+11)**2)/25)})
g.objects=[vehicle(0,1.25,23)]
for(let side of [-1,1])for(let z=-25;z<=25;z+=5){let x=side*(8+Math.cos(z)*2);g.objects.push(item('Cone','Solid',x,baseHeight(x,z)+2,z,[2.6,5,2.6],z%2?'#185e51':'#298271','Cedar'))}
for(let z of [14,1,-13])g.objects.push(item('Crystal','Pickup',0,baseHeight(0,z)+1.25,z,[1.1,1.6,1.1],'#ffbf24','Checkpoint'))
g.objects.push(item('Ring','Goal',0,2.3,-24,[5,5,.55],'#73ffce','Finish'))
g.objects[0].script='if remaining == 0 then\n  message = "Drive through the green ring"\nelse\n  message = "Collect the gold markers"\nend'
idx=0;world();build();orbit.target.set(0,1,16);camera.position.set(7,6,32);orbit.update()
}
click('ridge',ridge)
import * as F from './lua/package/dist/fengari-web.bundle.js'
const {lua:L,lauxlib:A,lualib:libs,to_luastring:S,to_jsstring:J}=F
let scripts=[],notice='',fault='',score=0
function compile(code){
let vm=A.luaL_newstate();bindGround(vm)
for(let [k,fn] of [['_G',libs.luaopen_base],['math',libs.luaopen_math]]){A.luaL_requiref(vm,S(k),fn,1);L.lua_pop(vm,1)}
for(let k of ['load','loadfile','dofile','collectgarbage','print','pcall','xpcall']){L.lua_pushnil(vm);L.lua_setglobal(vm,S(k))}
if(A.luaL_loadstring(vm,S(code)))throw Error(J(L.lua_tostring(vm,-1)))
L.lua_sethook(vm,v=>A.luaL_error(v,S('Script instruction limit reached')),L.LUA_MASKCOUNT,20000)
return vm
}
function scriptReset(){
scripts=[];notice=fault='';score=0
for(const plugin of g.plugins20||[]){
 if(!plugin.enabled)continue
 const i=g.objects.findIndex(o=>o.role===plugin.role)
 if(i>=0)try{scripts.push({vm:compile(plugin.tick),i,plugin:true})}catch(err){fault=err.message}
}
g.objects.forEach((o,i)=>{if(o.script?.trim())try{scripts.push({vm:compile((g.extension||"")+"\n"+o.script),i})}catch(err){fault=o.name+' · '+err.message}})
}
function execute(dt,b){
for(let s of scripts){
let {vm,i}=s,m=meshes[i],o=g.objects[i];if(!vm||(!m.visible&&m!==player))continue
try{
let p=m.position
let vars={engine:car?tune.engine:0,driveline:car?tune.shaft:0,fire:!!(car&&tune.fire),fuel:car?tune.fuel:0,rpm:rig?rig.rpm:car?tune.rpm:0,gear:rig?rig.gear+1:car?tune.gear:0,level:stage+1,damage:rig?.damage||crush?.damage||0,impact:rig?.impact||crush?.impact||0,detached:rig?.detached||crush?.debris.length||0,x:p.x,y:p.y,z:p.z,angle:m.rotation.y/rad,dt,time:elapsed,remaining,score,touching:b.intersectsBox(boxes[i]),space:!!keys.Space,action:!!keys.KeyE,px:player.position.x,py:player.position.y,pz:player.position.z,win:false,restart:false,message:''}
for(let [k,v] of Object.entries(vars)){if(typeof v==='boolean')L.lua_pushboolean(vm,v);else if(typeof v==='number')L.lua_pushnumber(vm,v);else L.lua_pushstring(vm,S(v));L.lua_setglobal(vm,S(k))}
L.lua_pushvalue(vm,1)
if(L.lua_pcall(vm,0,0,0)!==L.LUA_OK)throw Error(J(L.lua_tostring(vm,-1)))
function read(k){L.lua_getglobal(vm,S(k));let v=typeof vars[k]==='boolean'?L.lua_toboolean(vm,-1):k==='message'?L.lua_isstring(vm,-1)?J(L.lua_tostring(vm,-1)).slice(0,160):'':L.lua_tonumber(vm,-1);L.lua_pop(vm,1);if(typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid '+k);return v}
if(m!==player&&!(rig&&o.rig)){p.set(read('x'),read('y'),read('z'));m.rotation.y=read('angle')*rad;boxes[i].setFromObject(m)}
score=read('score');notice=read('message')||notice
if(read('win'))won=true
if(read('restart')){reset();return true}
}catch(err){s.vm=null;fault=o.name+' · '+err.message}
}}
function scriptButton(panel,o){
let btn=button(panel,o.script?'Edit Lua script':'＋ Lua script',()=>{let code=$('lua');code.value=o.script||'';$('check').textContent=o.name;$('dialog').showModal()
click('example',()=>code.value='if touching and action then\n  score = score + 1\n  message = "Switch pressed"\n  win = true\nend')
click('applyCode',()=>{try{if(code.value.trim())compile(code.value);checkpoint();o.script=code.value;$('dialog').close();select(idx)}catch(err){$('check').textContent=err.message}})})
btn.style.cssText='width:100%;margin:10px 0;color:#84efd1'
}



const setup=$('studio'),content=$('contents')
let tab='Scenes',draft,sourceIdx,initialGame=null,sceneList=[],stage=0,going=false,entryBag={},entryPoints=0
const options={width:'64',weather:'Clear',hour:13,day:0,water:'Off',sea:-1,waves:.2,extent:'Local',hills:3,pad:'Gamepad',steerAxis:0,gasAxis:1,brakeAxis:2,dead:.09,level:'Stage 1'}
const config={gearbox:'Automatic',drive:'4WD',diff:'Open',rangeMode:'High',ratios:'3.4,2.2,1.5,1.12,0.86',final:3.73,curve:'900:180,2800:330,4800:360,6500:245',psi:32,fuel:45,burn:1,trailer:'Off',wheelBase:2.58,track:1.86,radius:.43,frameType:'Pickup',skinYaw:'0',glass:'Enabled',failures:'Enabled',parts:[]}
const objDefaults={rough:.58,metal:0,alpha:1,glow:0,repeat:1,fx:'Off',npc:'Still',waypoints:[],pace:2,route:8,item:'Token',rules:[],frames:[],loop:'Loop',hp:20,custom:false}
function fill(o,d){for(let [k,v] of Object.entries(d))if(o[k]===undefined)o[k]=structuredClone(v);return o}
function simpleScene(o){let {levels,current,...rest}=o;return rest}
function scenes(o){let a=[...(o.levels||[])];a.splice(o.current||0,0,simpleScene(o));return a}
function unpack(a,i){return {...a[i],levels:a.filter((_,j)=>j!==i),current:i}}
function elem(tag,parent,txt='',cls=''){let n=document.createElement(tag);n.textContent=txt;n.className=cls;parent.append(n);return n}
function block(text){let d=elem('div',content,'','box');elem('h3',d,text);return d}
function input(d,o,k,name,type='number',lo=-10000,hi=10000){
let lab=elem('label',d,name),n=elem(Array.isArray(type)?'select':'input',lab);n.dataset.field=k
if(Array.isArray(type)){for(let v of type)n.add(new Option(v,v))}else n.type=type
if(type==='number'){n.step='any';n.min=lo;n.max=hi}
n.value=o[k]??'';n.oninput=()=>{o[k]=type==='number'?T.MathUtils.clamp(+n.value,lo,hi):n.value};n.onchange=()=>{n.oninput();n.value=o[k]};return n
}
function fields(d,o,list){for(let a of list)input(d,o,...a)}
function studio(t){
if(running)return;draft=structuredClone(g);sourceIdx=idx;tab=t;setup.showModal();drawStudio()
}
function drawStudio(){
content.replaceChildren();$('tabs').replaceChildren()
for(let v of ['Scenes','World','Build','Graphics','Audio','Materials','Animation','Logic','Vehicles','Input','Plugins'])button($('tabs'),v,()=>{tab=v;drawStudio()}).classList.toggle('active',tab===v)
let o=draft.objects[sourceIdx];fill(draft,options)
if(o)fill(o,objDefaults)
$('pickObject').replaceChildren(...draft.objects.map((m,i)=>new Option(m.name,i)));$('pickObject').value=sourceIdx
$('pickObject').onchange=()=>{sourceIdx=+$('pickObject').value;drawStudio()}
if(tab==='Audio'){sound7.settings(block('Audio Studio'),draft,input);sound7.studio(block('Preview'),draft,input);return}
if(tab==='Build'){worlds.buildPanel(block('Build'),draft,o);return}
if(tab==='Graphics'){stage7.settings(block('Rendering'),draft,input);return}
if(tab==='Scenes'){
let b=block('Campaign • goals advance to the next scene')
input(b,draft,'level','Current scene','text')
let a=scenes(draft),i=draft.current||0
function switchTo(n){draft=unpack(a,n);sourceIdx=0;drawStudio()}
a.forEach((s,j)=>{let r=row(b);button(r,(j+1)+'  '+(j===i?'● ':'')+(s.level||s.title),()=>switchTo(j))
if(j)button(r,'↑',()=>{[a[j-1],a[j]]=[a[j],a[j-1]];switchTo(j-1)})
if(a.length>1)button(r,'Remove',()=>{a.splice(j,1);switchTo(Math.min(i,a.length-1))})})
button(b,'+ New scene',()=>{a.push({...project(),level:'Stage '+(a.length+1),title:draft.title});switchTo(a.length-1)})
button(b,'Duplicate scene',()=>{a.push({...structuredClone(simpleScene(draft)),level:draft.level+' copy'});switchTo(a.length-1)})
elem('p',b,'Play starts in the selected scene. Export starts in scene 1. Create a Goal object to advance. Inventory and score carry over.')
let file=elem('input',b);file.type='file';file.accept='.json';file.onchange=async()=>{try{let s=JSON.parse(await file.files[0].text());await prepare(s);a.push({...simpleScene(s),level:s.level||s.title});switchTo(a.length-1)}catch(e){alert(e.message)}}
elem('p',b,'Choose a Relay project above to append its active scene.')
}else if(tab==='World'){
let b=block('Atmosphere')
fields(b,draft,[['weather','Weather',['Clear','Fog','Rain','Snow','Changing']],['hour','Start hour','number',0,24],['day','Seconds per day • 0 freezes time','number',0,3600],['water','Water',['Off','Lake','River']],['sea','Water level'],['waves','Wave height','number',0,3]])
b=block('Landscape');earth.controls(b,draft,input);fields(b,draft,[['extent','Terrain',['Local','Endless']],['width','Editable width (m)',['64','128','256','512']],['hills','Outer hill amplitude','number',0,25]])
button(b,'Create flat editable terrain',()=>{draft.land=Array(4225).fill(0);delete draft.edits;delete draft.packing;drawStudio()})
elem('p',b,'Endless streams seeded hills around the player. Width stretches the editable height grid, including saved tracks. Larger areas have coarser ground samples. Delete solid floors that cover it.')
}else if(tab==='Input'){
let b=block('Controller and steering wheel')
fields(b,draft,[['pad','Profile',['Gamepad','Wheel','Keyboard']],['steerAxis','Steering axis','number',0,15],['gasAxis','Throttle axis','number',0,15],['brakeAxis','Brake axis','number',0,15],['dead','Dead zone','number',0,.8]])
elem('p',b,'Gamepad uses left stick, triggers and A. Wheel uses separate pedals with released at +1 and pressed at −1. Press a device button to connect.')
button(b,'Read device',()=>{let p=padDevice();elem('p',b,p?p.id+' • '+p.axes.map((a,i)=>i+' = '+a.toFixed(2)).join(' / '):'No active gamepad detected')})
}else if(tab==='Plugins'){
let b=block('Lua extensions')
elem('p',b,'Define shared Lua functions here. Each object script gets its own copy at startup. Windows C# plug-ins are added separately through the desktop builder.')
let n=elem('textarea',b);n.value=draft.extension||'';n.oninput=()=>draft.extension=n.value;n.placeholder='function reward(n) score = score + n end'
button(b,'Check syntax',()=>{try{compile(n.value);elem('p',b,'Syntax OK')}catch(e){elem('p',b,e.message)}})
}else if(!o){elem('p',content,'Choose an object above.')}
else if(tab==='Materials'){
let b=block('Surface • '+o.name)
o.normalStrength??=1;o.occlusion??=1;o.emitColor??=o.color
fields(b,o,[['color','Base color','color'],['emitColor','Emission color','color'],['normalStrength','Normal strength','number',0,4],['occlusion','Occlusion strength','number',0,2]])
o.reflections??='Off';o.reflectionGain??=1
fields(b,o,[['reflections','Scene reflections',['Off','Live']],['reflectionGain','Reflection intensity','number',0,4]])
graphics.preview(T,b,o,setup)
o.surfaceSound??='Concrete'
input(b,o,'surfaceSound','Impact sound',['Concrete','Metal','Wood','Glass','Rubber','Dirt'])
graphics.mapInputs(b,o,drawStudio)
fields(b,o,[['rough','Roughness','number',0,1],['metal','Metalness','number',0,1],['alpha','Opacity','number',.05,1],['glow','Emission','number',0,4],['repeat','Texture tiling','number',1,32],['fx','Particles',['Off','Smoke','Fire','Sparks','Fountain']]])
let file=elem('input',b);file.type='file';file.accept='image/png,image/jpeg,image/webp'
let c=elem('canvas',b);c.width=c.height=256;c.style.cssText='position:static;width:210px;height:210px;touch-action:none;image-rendering:pixelated'
let ctx=c.getContext('2d');ctx.fillStyle=o.color;ctx.fillRect(0,0,256,256)
function show(src){let im=new Image;im.onload=()=>{ctx.drawImage(im,0,0,256,256);o.tex=c.toDataURL()};im.src=src}
if(o.tex)show(o.tex)
file.onchange=()=>{let reader=new FileReader;reader.onload=()=>show(reader.result);reader.readAsDataURL(file.files[0])}
let brush={color:'#ffb544',size:14};fields(b,brush,[['color','Brush color','color'],['size','Brush width','number',1,80]])
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);c.onpointermove(e)}
c.onpointermove=e=>{if(!e.buttons)return;ctx.fillStyle=brush.color;ctx.beginPath();ctx.arc(e.offsetX*256/c.clientWidth,e.offsetY*256/c.clientHeight,brush.size/2,0,7);ctx.fill();o.tex=c.toDataURL()}
button(b,'Clear texture',()=>{delete o.tex;drawStudio()})
}else if(tab==='Animation'){
let b=block('Transform keyframes • '+o.name)
input(b,o,'loop','Playback',['Loop','Once','Ping pong'])
elem('p',b,'Animate non-player objects. Time is in seconds. Enter world coordinates and Euler angles in degrees.')
o.frames.forEach((f,i)=>{let d=row(b);for(let k of ['time','x','y','z','rx','ry','rz'])input(d,f,k,k);button(d,'×',()=>{o.frames.splice(i,1);drawStudio()})})
button(b,'+ Keyframe',()=>{let [x,y,z]=o.p,[rx,ry,rz]=o.r;o.frames.push({time:o.frames.length?o.frames.at(-1).time+1:0,x,y,z,rx,ry,rz});drawStudio()})
}else if(tab==='Logic'){
let b=block('Behavior • '+o.name)
fields(b,o,[['npc','Movement',['Still','Patrol','Follow','Flee','Traffic']],['pace','Speed','number',0,30],['route','Patrol distance','number',1,100],['item','Item name','text'],['hp','Building strength','number',1,100]])
elem('p',b,'Set Behavior in the main inspector to Pickup, Building, Spikes or another role. Traffic follows a return route and slows for obstacles.')
b=block('Patrol and traffic path')
elem('p',b,'Add X/Z waypoints in driving order. The actor follows the loop from the starting position. Empty paths use a straight return route.')
o.waypoints.forEach((q,i)=>{let r=row(b);input(r,q,'x','X');input(r,q,'z','Z');button(r,'Remove',()=>{o.waypoints.splice(i,1);drawStudio()})})
button(b,'+ Waypoint',()=>{o.waypoints.push({x:o.p[0],z:o.p[2]-5*(o.waypoints.length+1)});drawStudio()})
b=block('Visual rules • event → action')
o.rules.forEach((f,i)=>{let d=row(b);input(d,f,'event','When',['Start','Touch','Interact','Timer','Has item','Crash']);input(d,f,'arg','Seconds / required item','text');input(d,f,'action','Then',['Message','Score','Give','Use','Hide','Win','Next','Weather','Destroy','Jump']);input(d,f,'value','Value','text');button(d,'×',()=>{o.rules.splice(i,1);drawStudio()})})
button(b,'+ Add rule',()=>{o.rules.push({event:'Touch',arg:'1',action:'Message',value:'Hello'});drawStudio()})
elem('p',b,'Interact uses E while touching. Timer repeats. Has item checks the inventory. Use removes one named item.')
}else if(tab==='Vehicles'){
if(o.rig||o.shape==='Truck')earth.hullFields(block('Water and buoyancy'),o,input)
if(o.model){let b=block('Automatic vehicle rig');elem('p',b,'Fits a four-wheel deformable cage to your model. Orient the nose toward −Z. Imported wheels and lights remain part of the skin unless supplied as separate meshes.');button(b,'Convert GLB to player vehicle',()=>{let v=vehicle(...o.p);v.skin=o.model;v.name=o.name;v.p[1]=Math.max(v.p[1],1.2);draft.objects.forEach(q=>{if(q.role==='Player')q.role='Decor'});draft.objects[sourceIdx]=v;drawStudio()});return}
if(o.rig){let b=block('Node and beam vehicle');elem('p',b,'Use Frame Lab in the main toolbar to edit this vehicle and its drivetrain.');return}
if(o.shape!=='Truck'){let b=block('Vehicle construction');button(b,'Create player truck',()=>{draft.objects.forEach(q=>{if(q.role==='Player')q.role='Decor'});sourceIdx=draft.objects.push(vehicle(0,1.25,0))-1;drawStudio()});return}
fill(o,config)
let b=block('Powertrain • '+o.name)
fields(b,o,[['gearbox','Transmission',['Automatic','Manual']],['drive','Transfer case',['4WD','RWD','FWD']],['diff','Differentials',['Open','Limited slip','Locked']],['rangeMode','Range',['High','Low']],['ratios','Forward ratios','text'],['final','Final drive','number',1,8],['curve','RPM : torque (Nm)','text'],['fuel','Starting fuel (L)','number',0,200],['burn','Fuel use multiplier','number',0,200]])
b=block('Chassis and equipment')
fields(b,o,[['frameType','Body',['Pickup','Flatbed','Cab only']],['skinYaw','Imported nose rotation',['0','90','180','270']],['wheelBase','Wheelbase (m)','number',1.7,3.2],['track','Track (m)','number',1.3,2.6],['radius','Tire radius (m)','number',.22,.72],['psi','Pressure (psi)','number',5,65],['trailer','Trailer',['Off','Cargo','Fifth wheel']],['glass','Glass breakage',['Enabled','Disabled']],['failures','Mechanical failures',['Enabled','Disabled']]])
o.parts.forEach((q,i)=>{let d=row(b);for(let k of ['x','y','z','w','h','d','limit'])input(d,q,k,k);input(d,q,'color','Tint','color');button(d,'×',()=>{o.parts.splice(i,1);drawStudio()})})
button(b,'+ Bolt-on panel',()=>{o.parts.push({x:0,y:1,z:0,w:1.5,h:.15,d:.6,limit:10,color:'#424954'});drawStudio()})
elem('p',b,'Position and size in meters. Limit sets detachment speed in m/s. Q / E shifts, L changes range and H releases or reconnects a nearby trailer.')
}
}
click('studioBtn',()=>studio('Scenes'))
click('accept',()=>{
for(let s of scenes(draft))for(let o of s.objects){if(o.frames)o.frames.sort((a,b)=>a.time-b.time)
if(o.shape==='Truck'){fill(o,config);if(!o.ratios.split(',').every(n=>+n>0&&+n<=15)||!o.curve.split(',').every(t=>/^\s*\d+:\d+\s*$/.test(t))||o.curve.split(',').length<2){alert('Check gear ratios and torque points');return}}}
checkpoint();g=draft;idx=sourceIdx;setup.close();build();world();if(sourceIdx===0&&meshes[0]&&meshes[0].position.distanceTo(orbit.target)>26)$('focus').click()
})
function beginCampaign(){entryBag={};entryPoints=0;initialGame=g;sceneList=scenes(g);stage=standalone?0:g.current||0;bag={};g={...sceneList[stage],levels:g.levels,current:stage};if(standalone){build()}}
function goNext(){
if(stage+1>=sceneList.length){won=true;return}
if(!sceneList[stage+1].objects.some(x=>x.role==='Player')){fault='Next scene needs a player';return}
rig=null;let points=score,items={...bag};entryBag=items;entryPoints=points;cleanCrash();clearRuntime();g={...sceneList[++stage]};idx=0;build();player=meshes[g.objects.findIndex(o=>o.role==='Player')];reset();score=points;bag=items;going=false;playTools.begin()
}

let bag={},effects=[],fragments=[],actors=[],tiles=new Map(),objectsWorld=[],tune={},liquid,cloud,ambient=scene.children.find(m=>m.isHemisphereLight),worldGroup=new T.Group(),lastClimate='',lastTile='',fxTime=0,netClock=0,selectedItem=0
scene.add(worldGroup)
const clamp=T.MathUtils.clamp
function padDevice(){try{return Array.from(navigator.getGamepads?.()||[]).find(p=>p)}catch{return null}}
function padState(){
const mapped=publish24.controls(g.publish24);if(mapped)return mapped
let p=g.pad==='Keyboard'?null:padDevice()
if(!p)return {turn:0,power:0,brake:false,jump:false}
let dead=v=>Math.abs(v)>g.dead?v:0,axis=n=>p.axes[Math.round(n)]||0,btn=i=>p.buttons[i]?.value||0
return {turn:dead(axis(g.steerAxis)),power:g.pad==='Wheel'?dead((axis(g.brakeAxis)-axis(g.gasAxis))*.5):dead(btn(7)-btn(6)||-axis(1)),brake:btn(1)>.5,jump:btn(0)>.5}
}
let pad={turn:0,power:0}
function surfaceMaterial(m,o){
if(o.rough===undefined&&!o.tex)return
const slots=graphics.textures(T,o)
let tex
if(!((g.runtime19?.assets||g.runtime19?.textures)&&o.shape==='Box')&&o.tex&&/^data:image\/(png|jpeg|webp);base64,/.test(o.tex)){tex=new T.TextureLoader().load(o.tex);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(o.repeat,o.repeat);tex.colorSpace=T.SRGBColorSpace;tex.userData.relayMap=true;if(o.model)tex.flipY=false}
m.traverse(q=>{if(!q.isMesh)return
let adjust=mat=>{let a=mat.clone();a.userData.relay=true;a.roughness=o.rough;a.metalness=o.metal;a.opacity=o.alpha;a.transparent=o.alpha<1;a.emissive?.set(o.color);a.emissiveIntensity=o.glow;if(tex){a.map=tex;a.color.set(0xffffff)}return graphics.bind(a,o,slots)}
q.material=Array.isArray(q.material)?q.material.map(adjust):adjust(q.material)})
}
function outer(x,z){
let r=Math.max(Math.abs(x),Math.abs(z)),edge=baseHeight(clamp(x,-32,32),clamp(z,-32,32))
let t=clamp((r-32)/22,0,1);return (Number.isFinite(edge)?edge:0)*(1-t)+t*g.hills*(Math.sin(x*.053)*Math.cos(z*.081)+.42*Math.sin((x+z)*.142))
}
function groundSample(x,z){return g.extent==='Endless'&&(Math.abs(x)>32*sizeFactor||Math.abs(z)>32*sizeFactor)?outer(x/sizeFactor,z/sizeFactor):height(x,z)}
function stream(){
if(g.extent!=='Endless'||!g.land)return
let tx=Math.floor((player.position.x/sizeFactor+32)/64),tz=Math.floor((player.position.z/sizeFactor+32)/64)
if(lastTile===tx+','+tz)return;lastTile=tx+','+tz
let want=new Set()
for(let i=tx-2;i<=tx+2;i++)for(let j=tz-2;j<=tz+2;j++){
if(!i&&!j)continue;let id=i+','+j;want.add(id);if(tiles.has(id))continue
let geometry=new T.PlaneGeometry(64,64,32,32).rotateX(-Math.PI/2),m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#639775',flatShading:true}))
const generate=()=>Float32Array.from({length:1089},(_,k)=>outer(i*64-32+(k%33)*2,j*64+32-Math.floor(k/33)*2))
const tile={m,rb:null};tiles.set(id,tile)
const install=heights=>{
if(tiles.get(id)!==tile||!running)return
let matrix=Array.from({length:33},(_,a)=>Array.from({length:33},(_,b)=>{let h=heights[b*33+a];geometry.attributes.position.setY((32-b)*33+a,h);return h}))
geometry.computeVertexNormals();m.scale.set(sizeFactor,1,sizeFactor);m.position.set(i*64*sizeFactor,0,j*64*sizeFactor);m.receiveShadow=true;worldGroup.add(m);let rb
if(car){rb=new C.Body({mass:0,shape:new C.Heightfield(matrix,{elementSize:2*sizeFactor}),position:new C.Vec3((i*64-32)*sizeFactor,0,(j*64+32)*sizeFactor)});rb.quaternion.setFromEuler(-Math.PI/2,0,0);sim.addBody(rb)}
tile.rb=rb}
if(perf?.tile)perf.tile(id,generate).then(install);else install(generate())}
for(let [id,t] of tiles)if(!want.has(id)){if(t.rb)sim.removeBody(t.rb);release(t.m);tiles.delete(id)}
}
function release(m){m.removeFromParent();if(!Object.values(geo).includes(m.geometry))m.geometry?.dispose();m.material?.dispose()}
import {configure,startWorld} from './world16.mjs'
let live16
const envButton=document.createElement('button')
envButton.id='worldLab';envButton.textContent='World Lab'
$('soilSettings').after(envButton)
envButton.onclick=()=>configure(g.environment16,(c,choice)=>{
 checkpoint()
 if(choice!=='apply16'){
  g=project();g.title='World Lab range';g.soil='Loam'
  const truck=vehicle(c.originX,1.25,c.originZ+5)
  if(choice==='rig16')Object.assign(truck,{shape:'Rig',rig:demoRig(),s:[1,1,1],p:[c.originX,.12,c.originZ+5]})
  g.objects=[truck];idx=0
 }
 if(['pressure','dam','ocean','under','debris'].some(k=>c['env_'+k])){
  if(!g.water||g.water==='Off')g.water='Lake'
  g.sea=c.sea16
 }
 g.environment16=c
 g.land??=Array(4225).fill(0)
 build();world()
})
import {editor as structureEditor,simulate as simulateStructure} from './structures17.mjs'
let live17
const structureButton=document.createElement('button')
structureButton.id='structures17';structureButton.textContent='Structures'
envButton.after(structureButton)
structureButton.onclick=()=>structureEditor(g.structure17,(c,id)=>{
 checkpoint()
 if(id==='truck17'||id==='rig17'){
  g=project();g.title='Structural test range';g.soil='Rigid'
  const truck=vehicle(c.x,1.15,c.z+7)
  if(id==='rig17')Object.assign(truck,{name:'Ridgeback',shape:'Rig',rig:demoRig(),s:[1,1,1],p:[c.x,.12,c.z+7]})
  g.objects=[truck];idx=0
  g.land=Array.from({length:4225},(_,i)=>{const z=Math.floor(i/65)-32;return c.kind==='Bridge'&&z<c.z&&z>c.z-c.span&&Math.abs(i%65-32-c.x)<7?-4:0})
 }
 g.structure17=c;build();world()
})
function previewStructure(){
 if(!g.structure17||running)return
 const group=new T.Group()
 group.name='Structure preview'
 simulateStructure(g.structure17,{group,preview:true,height:groundSample,box:()=>null})
 root.add(group)
}
import * as graphics18 from './graphics18.mjs'
let fx18,frame18=0
const visual18=document.createElement('button')
visual18.id='visual18';visual18.textContent='Driving FX'
structureButton.after(visual18)
visual18.onclick=()=>graphics18.editor(g.graphics18,c=>{checkpoint();g.graphics18=c;queueSave()})
import * as runtime19 from './runtime19.mjs'
let perf
import * as dev20 from './dev20.mjs'
let close20
function tools20(){
 dev20.openDev({g,start,library,prepare,async restore(data){const next=structuredClone(data);await prepare(next);checkpoint();g=next;idx=0;home();build();world()},read:()=>({speed:0,rpm:0,damage:0,score:0,time:0,objects:g.objects.length}),selected:idx,compile,commit(fn){checkpoint();fn();if(!running){build();world()}},running})
}
import * as living21 from './living21.mjs'
import * as vehicles22 from './vehicles22.mjs'
import {specimen} from './structures17.mjs'
import * as labs23 from './labs23.mjs'
let trial23
let mobile22
import * as traffic28 from './traffic28.mjs'
let drivers28
const driverButton=document.createElement('button')
driverButton.id='drivers28';driverButton.textContent='Drivers 28'
driverButton.onclick=()=>traffic28.edit(g.traffic28,(c,course)=>{
 checkpoint()
 if(course){
  g=project();g.title='Relay · Junction Park';g.course28=true;g.soil='Rigid';g.land=Array(4225).fill(0)
  const car=(name,role,x,z,yaw,color)=>({...item('Rig',role,x,.16,z,[1,1,1],color,name),r:[0,yaw,0],rig:demoRig()})
  g.objects=[car('Player','Player',4,18,0,'#ff963a'),car('Apex','Decor',0,16,0,'#37cabb'),car('Cross','Decor',-18,0,-90,'#bc85ed')]
  // fleet28
 }
 g.traffic28=c;build();world()
})
let district21
const perfButton=document.createElement('button')
perfButton.id='perf19';perfButton.textContent='Runtime';visual18.after(perfButton)
const devButton=document.createElement('button')
devButton.id='tools20';devButton.textContent='Developer';devButton.onclick=tools20;perfButton.after(devButton)
const townButton=document.createElement('button')
townButton.id='world21';townButton.textContent='Living world';devButton.after(townButton);townButton.after(driverButton)
const garage22=document.createElement('button')
garage22.id='garage22';garage22.textContent='Vehicles';townButton.after(garage22)
const labsButton=document.createElement('button')
labsButton.id='labsButton23';labsButton.textContent='Labs';garage22.after(labsButton)
import * as publish24 from './publish24.mjs'
const publishButton=document.createElement('button')
publishButton.id='publishButton24';publishButton.textContent='Publish';labsButton.after(publishButton)
import * as dynamics25 from './dynamics25.mjs'
import * as crash26 from './crash26.mjs'
import * as realism27 from './realism27.mjs'
realism27.configure(publishButton,()=>g.realism27,on=>{checkpoint();g.realism27=on})
crash26.configure(publishButton,()=>g.crash26,c=>{checkpoint();g.crash26=c})
dynamics25.configure(publishButton,()=>g.physics25,on=>{checkpoint();g.physics25=on})
import * as studio29 from './studio29.mjs'
const studioButton=document.createElement('button')
studioButton.id='studioButton29';studioButton.textContent='Studio 29';publishButton.after(studioButton)
studioButton.onclick=()=>studio29.edit({g,prepare,rigCheck,apply:async(c,ctx)=>{
 checkpoint();g.studio29=c;g.csSource=c.source;queueSave()
}})
publishButton.onclick=()=>publish24.edit(g,c=>{checkpoint();g.publish24=c},exportPage)
labsButton.onclick=()=>labs23.edit(g.labs23,(c,range)=>{
 checkpoint()
 if(range){
  g=project();g.lane23=true;g.title='Relay proving ground';g.soil=c.soils?c.soil:'Rigid';g.land=Array(4225).fill(0)
  g.objects=[{...item('Rig','Player',0,.16,20,[1,1,1],'#ea8d35','Test vehicle'),rig:demoRig()}]
  for(let i=0;i<12;i++)for(const side of [-1,1])g.objects.push(item('Box','Decor',side*4,.33,24-4*i,[.25,.66,.25],i%2?'#f1ac32':'#edfafe','Marker'))
  g.objects.push(item('Box','Solid',0,1.6,-22,[9,3.2,1],'#b25235','Impact barrier'))
  idx=0
 }
 if(c.structural&&(range||!g.structure17)){
  g.structure17=specimen(c.structure)
  if(range&&c.structure==='Bridge')g.land=g.land.map((v,i)=>Math.abs(i%65-32)<6&&Math.floor(i/65)>21&&Math.floor(i/65)<39?-4:v)
 }
 g.labs23=c;build();world()
})
garage22.onclick=()=>vehicles22.choose(g.objects.find(o=>o.role==='Player'),(type,color,course)=>{
 checkpoint()
 if(course){
  g=project();g.course22=true;g.title=type.name+' course';g.land=Array(4225).fill(0);g.soil='Rigid';g.objects=[]
  for(const x of [-10,10])for(let i=0;i<7;i++)g.objects.push(item('Box','Decor',x,.55,19-i*7,[.4,1.1,.4],i%2?'#f88838':'#e7f6fe','Marker'))
  type.course?.(g,item)
 }
 const index=g.objects.findIndex(o=>o.role==='Player'),old=g.objects[index]
 const obj=item('Box','Player',...(old?.p||[0,0,14]),[1,1,1],color,type.name)
 obj.vehicle22=type.id;if(type.spec)obj.spec22=type.spec;obj.r[1]=old?.r?.[1]||0
 if(index>=0)g.objects[index]=obj;else g.objects.unshift(obj)
 idx=Math.max(0,index);build();world()
})
townButton.onclick=()=>living21.edit(g.living21,(c,town)=>{
 checkpoint()
 if(town){
  g=project();g.district21=true;g.title='Riverbend district';g.soil='Rigid';g.land=Array.from({length:4225},(_,i)=>c.trail?3*Math.exp(-((i%65-26)**2+(Math.floor(i/65)-29)**2)/10):0)
  g.objects=[0,-4].map((x,i)=>({...item('Rig',i?'Decor':'Player',x,.16,i?15:12,[1,1,1],i?'#38a5d2':'#f58e42',i?'Traffic':'Player'),rig:demoRig()}))
  for(const side of [-1,1])for(let j=0;j<6;j++)g.objects.push(item('Box','Solid',side*15,2,17-j*8,[5,4,5],j%2?'#677e8a':'#916c54','Store'))
  g.objects.push(item('Box','Solid',0,1.5,-24,[24,3,1],'#8a614c','Barrier'))
  idx=0
 }
 if(town&&c.scenario)living21.generate(g,c,item)
 g.living21=c;build();world()
})
import {configure as configure31} from './physics31.mjs'
import * as body32 from './body32.mjs'
import * as motor33 from './motor33.mjs'
const motorButton=document.createElement('button')
motorButton.id='motorBtn33';motorButton.textContent='Motor 33';perfButton.after(motorButton)
motorButton.onclick=()=>motor33.edit(g,c=>{checkpoint();g.motor33=c})
const bodyButton=document.createElement('button')
bodyButton.id='bodyBtn32';bodyButton.textContent='Body 32';perfButton.after(bodyButton)
bodyButton.onclick=()=>body32.edit(g,cfg=>{
 const next=structuredClone(g)
 for(const o of next.objects)if(o.rig){body32.prepare(o.rig,cfg,point,link);rigCheck(o.rig)}
 checkpoint();g=next;g.body32=cfg;build();world()
})
const physicsButton=document.createElement('button')
physicsButton.textContent='Physics 31';physicsButton.id='physicsBtn31';perfButton.after(physicsButton)
physicsButton.onclick=()=>configure31(g.physics31,c=>{checkpoint();g.physics31=c})
perfButton.onclick=()=>runtime19.editor(g.runtime19,(c,range)=>{
 checkpoint()
 if(range){
  g=project();g.title='Runtime test range';g.soil='Rigid';g.land=Array(4225).fill(0)
  const make=(x,z,role)=>({...item('Rig',role,x,.16,z,[1,1,1],'#db6a33','Ridgeback'),rig:demoRig()})
  g.objects=[make(0,12,'Player'),make(6,0,'Decor')]
  for(let i=0;i<12;i++)for(const side of [-1,1])g.objects.push(item('Box','Solid',side*4,.5,13-i*3,[.5,1,2.7],'#547887','Barrier'))
  g.objects.push(item('Box','Solid',0,3,-21,[17,6,1],'#597580','End wall'),item('Box','Decor',0,1,-25,[1,1,1],'#ffaa27','Behind wall'))
  if(c.bench||c.regression){
   if(c.course==='Pileup')for(let z of [4,-2,-8])g.objects.push(make(0,z,'Decor'))
   if(c.course==='Slalom')for(let j=0;j<4;j++)g.objects.push(item('Box','Solid',j%2?1.8:-1.8,.7,7-6*j,[1,1.4,1],'#ff7448','Gate'))
  }
  if(c.assets||c.textures){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=256
   const ctx=canvas.getContext('2d');ctx.fillStyle='#1d4559';ctx.fillRect(0,0,256,256);ctx.fillStyle='#ffc654'
   for(let k=-4;k<8;k++){ctx.beginPath();ctx.moveTo(k*64,0);ctx.lineTo(k*64+32,0);ctx.lineTo(k*64-224,256);ctx.lineTo(k*64-256,256);ctx.fill()}
   const tex=canvas.toDataURL()
   for(const o of g.objects.slice(2,26))Object.assign(o,{tex,repeat:1,rough:.65,metal:0,alpha:1,glow:0})
  }
  idx=0
 }
 if(c.disk){g.extent='Endless';g.land??=Array(4225).fill(0)}
 g.runtime19=c;build();world()
})
function begin19(){
 trial23=labs23.start({g,scene,structure:live17,cut(x,z,r,amount){
 const a=Math.round(128+x*scaleLand),b=Math.round(128+z*scaleLand),radius=Math.ceil(r*scaleLand)
 function sum(){
  let result=0
  for(let i=Math.max(0,a-radius);i<=Math.min(256,a+radius);i++)for(let j=Math.max(0,b-radius);j<=Math.min(256,b+radius);j++)result+=surface[i+j*N]
  return result/(scaleLand*scaleLand)
 }
 const old=sum();stamp(x,z,r,-amount);return Math.max(0,old-sum())
},driver:()=>rig,ground:groundSample,stamp,keys:()=>keys})
 mobile22=vehicles22.start({g,scene,player,meshes,boxes,keys:()=>keys,pad:()=>pad,ground:groundSample,stamp,water:()=>waterLine})
 drivers28=traffic28.start({g,scene,player,fleet,driver:()=>rig,ground:groundSample})
 district21=living21.start({g,scene,player,fleet,driver:()=>rig,ground:groundSample,keys:()=>keys})
 perf=runtime19.start(g.runtime19,{g,scene,sun,camera,renderer,meshes,worldGroup,fleet,rate:sectionRate,player:()=>player,driver:()=>rig,ground:groundSample,
  reset,paused31:()=>mode30==="pause"||playTools.paused||pausedRig||studio29.paused(),controls:()=>keys,pad31:()=>pad,setPad31:value=>pad=value,
  reload(){for(const {m,rb} of tiles.values()){if(rb)sim.removeBody(rb);release(m)}tiles.clear();lastTile='';stream()},
  impulse(x,y,z){if(car){body.velocity.x+=x;body.velocity.y+=y;body.velocity.z+=z}
   if(rig)for(const u of rig.nodes){u.v.x+=x;u.v.y+=y;u.v.z+=z}}
 })
}
function begin18(){
 fx18=graphics18.play(g.graphics18,{r:renderer,scene,camera,sun,g,meshes,terrainMesh,worldGroup,player:()=>player,rig:()=>rig,
  state:()=>({speed:rig?rig.speed:car?body.velocity.length():0,rpm:rig?.rpm||tune.rpm||0,brake:keys.Space,slip:rig?Math.max(0,...rig.hubs.map(u=>Math.abs(u.slip||0))):car?.wheelInfos.some(w=>w.sliding)?.85:0,weather:lastClimate})})
}
function begin17(){
 for(const child of [...root.children])if(child.name==='Structure preview'){
  child.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});root.remove(child)
 }
 live17=simulateStructure(g.structure17,{
  group:worldGroup,height:groundSample,burst,player:()=>player.position,
  wind:()=>live16?.wind,
  shake(accel,dt){
   if(car)body.velocity.x+=accel*dt
   for(const s of fleet)for(const u of s.nodes)u.v.x+=accel*dt
  },
  vehicles:()=>car?[{p:player.position,m:body.mass}]:fleet.map(s=>({p:s.mesh.position,m:s.mass})),
  box(m,hit){
   if(!car)return
   const shape=new C.Box(new C.Vec3(...m.scale.toArray().map(v=>v*.5)))
   const rb=new C.Body({mass:0,shape})
   sim.addBody(rb)
   rb.addEventListener('collide',ev=>{
    if(ev.body!==body)return
    const v=new V().copy(body.velocity)
    const mass=body.mass,speed=v.length();queueMicrotask(()=>hit(speed,mass,v.normalize()))
   })
   return {remove:()=>sim.removeBody(rb),sync(){
    rb.position.copy(m.position);rb.quaternion.copy(m.quaternion)
    if(Math.abs(shape.halfExtents.y*2-m.scale.y)>.002||Math.abs(shape.halfExtents.x*2-m.scale.x)>.002){
     shape.halfExtents.set(m.scale.x*.5,m.scale.y*.5,m.scale.z*.5)
     shape.updateConvexPolyhedronRepresentation();shape.updateBoundingSphereRadius();rb.updateBoundingRadius()
    }
    rb.aabbNeedsUpdate=true
   }}
  }
 })
}
function begin16(){
 live16=startWorld(g.environment16,{
  camera,wave,burst,group:worldGroup,cell:1/scaleLand,surface,game:g,height:groundSample,
  index:(x,z)=>earth.index(x,z,scaleLand),
  recolor(){if(g.land){for(let k=0;k<surface.length;k++)writeVertex(k,diffs[k]||0);upload()}},
  tint(k,color){const c=new T.Color(color);terrainMesh.geometry.attributes.color.setXYZ(k,c.r,c.g,c.b)},
  set(k,d){if(!Number.isFinite(d)||k<0||k>=N*N)return 0
   const old=diffs[k]||0,next=clamp(old+d,-6,6)
   diffs[k]=next;writeVertex(k,next);changed=true;peak=Math.max(peak,Math.abs(next));return next-old
  },upload,sculpt:stamp,
  ahead(d){const a=heading+yaw;return new V(player.position.x-d*Math.sin(a),player.position.y,player.position.z-d*Math.cos(a))},
  solid(m,size){
   const box=new B().setFromCenterAndSize(m.position,new V(...size))
   if(car){
    const rb=new C.Body({mass:0,position:new C.Vec3(...m.position.toArray()),shape:new C.Box(new C.Vec3(...size.map(a=>a/2)))})
    sim.addBody(rb);return ()=>sim.removeBody(rb)
   }
   const hit={box}
   for(const s of fleet)(s.rock16??=[]).push(hit)
   return ()=>{for(const s of fleet)s.rock16=s.rock16?.filter(v=>v!==hit)}
  },
  extinguish(){if(car)tune.fire=false},
  stress(load){
   for(const a of actors)if(a.o.role==='Building'&&!a.broken)strike9(a,load*.006)
  },
  harm(amount){
   if(car)tune.engine=Math.max(0,tune.engine-amount)
   if(rig){rig.damage=Math.min(1,(rig.damage||0)+amount);rig.loss16=clamp((rig.loss16||0)+amount,0,1)}
  },
  ballast(kg,dt){
   if(car)body.velocity.y-=dt*9.81*kg/body.mass
   if(rig)for(const node of rig.nodes)node.v.y-=dt*9.81*kg/rig.mass
  },
  drag(f){if(car)body.velocity.scale(Math.exp(-f),body.velocity);if(rig)for(const n of rig.nodes)n.v.multiplyScalar(Math.exp(-f))},
  leak(){const m=(rig||tune)?.mechanics14;return (m?.dent>.4?.32:0)+(m?.radiator?.14:0)},
  push(x,y,z,dt){
   if(car){body.velocity.x+=x*dt;body.velocity.y+=y*dt;body.velocity.z+=z*dt}
   if(rig)for(const u of rig.nodes)u.v.addScaledVector(new V(x,y,z),dt)
  }
 })
}
function clearRuntime(){pending31=null;body32.close();motor33.close();
trial23?.close();trial23=null;mobile22?.close();mobile22=null;drivers28?.close();drivers28=null;district21?.close();district21=null;close20?.();close20=null;perf?.close();perf=null
fx18?.close();fx18=null
live17?.close();live17=null
live16?.close();live16=null
drive14.closeMechanics()
for(const a of actors){
 if(a.dormant)a.home?.add(a.m)
 if(a.cracks&&a.o.remainingHP==null)release(a.cracks)
 if(a.bent&&!a.o.dent){a.m.geometry.dispose();a.m.geometry=geo.Box}
}
document.getElementById('damageSave')?.remove()
for(let m of [...worldGroup.children]){if(m.userData.attachment)m.traverse(n=>{n.geometry?.dispose();n.material?.dispose()});release(m)}
for(let m of objectsWorld){m.visible=true}
objectsWorld=[];effects=[];fragments=[];tiles.clear();actors=[];lastTile=lastClimate='';liquid=cloud=null;going=false
scene.fog=null;sun.intensity=2.3;sun.position.set(9,16,7);ambient.intensity=1.7
$('telemetry').hidden=true;restoreCar()
}
let waterLine=0
let immersed=[],ripples=[],priorWet=new WeakMap()
function disturb(dt){
 for(const s of ripples){s.age+=dt;s.z+=earth.current(g,s.x)*dt}
 ripples=ripples.filter(s=>s.age<3)
 immersed=[]
 for(const target of (fleet.length?fleet.map(s=>s.mesh):[player])){
  const p=target.position
  if(!earth.wet(g,p.x)){priorWet.set(target,{x:p.x,y:p.y,z:p.z,depth:0,age:0});continue}
  const depth=clamp(waterLine-p.y+.85,0,1.4)
  if(depth>0)immersed.push({x:p.x,z:p.z,depth})
  const prev=priorWet.get(target)
  const speed=prev&&dt?Math.hypot(p.x-prev.x,p.z-prev.z)/dt:0
  let age=(prev?.age||0)+dt
  if(depth>0&&speed>1&&age>.15){
   ripples.push({x:p.x,z:p.z,age:0,strength:Math.min(.22,speed*.015)*depth})
   if(ripples.length>32)ripples.shift()
   age=0
  }
  const spray=earth.spray(prev,depth,prev&&dt?(p.y-prev.y)/dt:0,speed)
  if(spray&&(!prev.depth||age===0))burst(new V(p.x,wave(p.x,p.z),p.z),'Fountain',spray)
  priorWet.set(target,{x:p.x,z:p.z,y:p.y,depth,age})
 }
}
function wave(x,z){
 const displacement=earth.displacement(x,z,immersed)+earth.wakeHeight(x,z,ripples);if(!earth.wet(g,x))return -Infinity;z-=earth.current(g,x)*elapsed;return waterLine+(live16?.swell?.(x,z)??0)+(live16?.reservoir?.(x,z)??0)+displacement+g.waves*(Math.sin(x*.55+elapsed*1.6)+Math.sin(z*.45+elapsed*2.2))*.5}
function weather(){
let sky=rig?.lab23?.sky??live16?.sky??(g.weather==='Changing'?['Clear','Rain','Fog','Snow'][Math.floor(elapsed/30)%4]:g.weather)
if(lastClimate!==sky){
if(cloud)release(cloud);cloud=null;lastClimate=sky
if(sky==='Rain'||sky==='Snow'){
let positions=new Float32Array(2400);for(let i=0;i<positions.length;i++)positions[i]=(Math.random()-.5)*35
let geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(positions,3))
cloud=new T.Points(geom,new T.PointsMaterial({size:sky==='Snow'?.13:.068,color:sky==='Snow'?'#ffffff':'#abd1ff',transparent:true,opacity:.85}));worldGroup.add(cloud)}
}
let hour=(g.hour+(g.day?elapsed*24/g.day:0))%24,theta=(hour-6)*Math.PI/12,light=clamp(Math.sin(theta)+.12,.05,1)
sun.position.set(16*Math.cos(theta),19*Math.max(.03,Math.sin(theta)),7);sun.intensity=2.5*light;ambient.intensity=.27+1.5*light
scene.background.set(g.sky).multiplyScalar(light*(sky==='Clear'?1:.67))
scene.fog=new T.FogExp2(scene.background,sky==='Fog'?.069:sky==='Clear'?.006:.019)
scene.fog.density+=live16?.haze||0
if(live16?.submerged){scene.background.set(0x0c4155);scene.fog.color.copy(scene.background);scene.fog.density=.16}
return hour
}
let iceSheet,iceCells
function iceFloor(x,z,bottom,load,speed,dt,level){
 if(!iceSheet||Math.abs(x)>=32||Math.abs(z)>=32||bottom>waterLine+.16||bottom<waterLine-.5||level>=waterLine+.12)return level
 const id=Math.floor((z+32)/2)*32+Math.floor((x+32)/2)
 if(iceCells[id]>=1)return level
 if(earth.iceDamage(iceCells,id,load,speed,dt,g.iceStrength??1600)){
  iceSheet.setMatrixAt(id,new T.Matrix4().makeScale(0,0,0));iceSheet.instanceMatrix.needsUpdate=true
  burst(new V(x,waterLine,z),'Glass',8);return level
 }
 return waterLine+.12
}
let falling=[]
function rockslide(dt){
 for(const b of falling){
  earth.rockStep(b,dt,height)
  b.mesh.position.set(b.x,b.y,b.z);b.mesh.rotateZ(-dt*b.vx/b.r);b.mesh.rotateX(dt*b.vz/b.r)
  if(b.dead){release(b.mesh);continue}
  for(const s of fleet)for(const u of s.nodes){
   const delta=u.p.clone().sub(b.mesh.position),dist=delta.length()
   if(dist>=b.r+u.n.r||dist<.0001)continue
   delta.divideScalar(dist)
   const kick=Math.max(0,new V(b.vx,b.vy,b.vz).sub(u.v).dot(delta))
   u.v.addScaledVector(delta,kick*.8);u.p.addScaledVector(delta,(b.r+u.n.r-dist)*.4)
   b.vx-=delta.x*kick*.2;b.vz-=delta.z*kick*.2
  }
 }
 falling=falling.filter(b=>!b.dead)
}
function initRuntime(){
 waterLine=g.sea??0;immersed=[];ripples=[];priorWet=new WeakMap();iceSheet=null
 if(g.ice==='On'&&g.water==='Lake'){
  iceCells=new Float32Array(1024)
  iceSheet=new T.InstancedMesh(new T.BoxGeometry(1.995,.12,1.995),new T.MeshStandardMaterial({color:0xbce4ed,roughness:.16}),1024)
  for(let i=0;i<1024;i++)iceSheet.setMatrixAt(i,new T.Matrix4().makeTranslation(i%32*2-31,waterLine+.06,Math.floor(i/32)*2-31))
  worldGroup.add(iceSheet)
 }
 falling=[]
 if(g.land&&g.rocks==='On'){
  for(let k=258;k<surface.length-258&&falling.length<24;k+=11){
   if(k%257===0||k%257===256||surface[k]-surface[earth.downhill(surface,k)]<.65/scaleLand)continue
   const x=(k%257-128)/scaleLand,z=(Math.floor(k/257)-128)/scaleLand
   if(falling.some(a=>Math.hypot(a.x-x,a.z-z)<1.8))continue
   const r=.3+(k%5)*.08,mesh=new T.Mesh(new T.IcosahedronGeometry(r),new T.MeshStandardMaterial({color:0x665c52,flatShading:true}))
   worldGroup.add(mesh);falling.push({mesh,x,z,y:surface[k]+r,r,vx:0,vy:0,vz:0})
  }
 }
fill(g,options);bag={};selectedItem=0;netClock=0;fxTime=0;if(!g.runtime19?.disk)stream()
if(car){tune.bilge=0;tune.tank=0;tune.hydrolocked=false;tune.ingestion=0}
if(g.water==='Lake'||g.water==='River'){liquid=new T.Mesh(new T.PlaneGeometry(g.water==='River'?(g.riverWidth??15):150,150,72,72).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#3899ba',roughness:.18,transparent:true,opacity:.62,side:T.DoubleSide}));worldGroup.add(liquid)}
actors=g.objects.map((o,i)=>{
let m=meshes[i],rb=car?sim.bodies.find(b=>b.relay===i):null
if(o.role==='Traffic'||o.npc==='Traffic'){if(car&&!rb){let s=boxes[i].getSize(new V()).multiplyScalar(.5);rb=new C.Body({type:C.Body.KINEMATIC,shape:new C.Box(new C.Vec3(...s.toArray()))});rb.position.copy(m.position);sim.addBody(rb)}}
return {o,m,i,rb,bent:o.dent,health:o.remainingHP,cracks:m.children.find(n=>n.isLineSegments&&n.name==="Impact9"),dir:1,done:[],last:[],start:m.position.clone(),broken:false}
})
worlds.streamSites(actors,player.position,g,boxes)
if(car)initMotor()
if(!standalone){
 const save=document.createElement('button')
 save.id='damageSave';save.textContent='Save damaged scene'
 save.style.cssText='position:fixed;right:18px;bottom:56px;z-index:1000'
 save.onclick=()=>{
  if(!running||!initialGame)return
  const levels=scenes(initialGame)
  levels[stage]={...levels[stage],objects:worlds.damaged(levels[stage].objects,actors)}
  if(changed){levels[stage].edits={...diffs};levels[stage].packing={...packing}}
  const updated=unpack(levels,stage)
  stop();checkpoint();g=updated;idx=Math.min(idx,g.objects.length-1);world();build()
  download(JSON.stringify(g),'json')
 }
 document.body.append(save)
}
}
let slopeTime=0,slopeRow=1
function slopeTick(dt){
 if(!canDig()||(g.slides!=='On'&&g.erosion!=='On')||(slopeTime+=dt)<.1)return
 slopeTime=0
 for(let pass=0;pass<32;pass++){
  const row=slopeRow;slopeRow=slopeRow%255+1
  for(let i=1;i<256;i++){
   const k=i+257*row
   if(earth.layer(g,-(diffs[k]||0))==='Rigid')continue
   const rain=lastClimate==='Rain'
   const move=(g.slides==='On'&&earth.transport(surface,k,1/scaleLand,rain,'Slide'))||
    (g.erosion==='On'&&earth.transport(surface,k,1/scaleLand,rain,'Erode'))
   if(!move)continue
   const [to,want]=move,amount=Math.min(want,6+(diffs[k]||0),6-(diffs[to]||0))
   if(amount<=0)continue
   writeVertex(k,diffs[k]=(diffs[k]||0)-amount)
   writeVertex(to,diffs[to]=(diffs[to]||0)+amount)
   peak=Math.max(peak,Math.abs(diffs[k]));changed=true
  }
 }
 if(changed)upload()
}
function updateVisuals(dt){
 slopeTick(dt)
let hour=weather(),p=player.position
if(g.land&&(lastClimate==='Snow'||hasSnow)&&(snowTimer+=dt)>=.5){
 hasSnow=false
 for(let k=0;k<surface.length;k++){
  const depth=earth.snowStep(snowCover[k],lastClimate,g.snowRate??.008,snowTimer)
  if(depth>0)hasSnow=true
  if(depth!==snowCover[k]){snowCover[k]=depth;writeVertex(k,diffs[k]||0)}
 }
 upload();snowTimer=0
}
if(cloud){cloud.position.copy(p);let a=cloud.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(lastClimate==='Snow'?2:19);a.setY(i,y< -12?17:y)}a.needsUpdate=true}
if(liquid){disturb(dt);liquid.position.set(g.water==='River'?0:Math.round(p.x),0,Math.round(p.z));let a=liquid.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,wave(a.getX(i)+liquid.position.x,a.getZ(i)+liquid.position.z));a.needsUpdate=true;liquid.geometry.computeVertexNormals()}
for(let f of [...effects]){f.life-=dt;if(f.life<=0){release(f.m);effects.splice(effects.indexOf(f),1);continue}f.m.position.addScaledVector(f.v,dt);f.v.y-=f.gravity*dt;f.m.material.opacity=f.life/f.max;f.m.rotation.z+=dt*3}
for(let f of fragments)if(f.b){f.m.position.copy(f.b.position);f.m.quaternion.copy(f.b.quaternion)}
fxTime+=dt;if(fxTime>.06){fxTime=0;for(let a of actors)if(a.m.visible&&a.o.fx&&a.o.fx!=='Off')burst(a.m.position,a.o.fx,2)
if(car&&tune.fire)burst(p.clone().add(new V(0,.6,-1.45).applyQuaternion(player.quaternion)),'Fire',6)}
let inv=Object.entries(bag).filter(([k,v])=>v>0).map(([k,v],i)=>(i===selectedItem?'› ':'')+k+' ×'+v)
let text=[g.level, lastClimate+' '+Math.floor(hour).toString().padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')]
if(rig)text.push(rig.shaftBroken?'DRIVESHAFT BROKEN · R reset':'Shaft twist '+((rig.twist||0)/rad).toFixed(2)+'°')
if((rig||tune)?.hydrolocked)text.push('HYDROLOCK · R to reset')
else if((rig||tune)?.ingestion>0)text.push('Intake water '+Math.round((rig||tune).ingestion*100)+'%')
if((rig||car)&&driver.pump&&driver.pump!=='Off')text.push(driver.pump+' · Tank '+Math.round((rig||tune).tank||0)+' L')
if((rig||tune)?.bilge>0)text.push('Bilge '+Math.round((rig||tune).bilge)+' L')
if(liquid)text.push('Water '+waterLine.toFixed(2)+' m')
if(rig?.def.pumpDrive==='Mechanical')text.push('PTO '+Math.round(rig.ptoRPM||0)+' rpm · '+(rig.ptoKW||0).toFixed(1)+' kW')
if(rig?.machine?.label)text.push(rig.machine.label)
if(rig?.cylinders?.length)text.push(Math.round(rig.bar)+' bar · '+Math.round(rig.flow)+' L/min')
if(rig)text.push('X clutch · '+Math.round((rig.engagement||0)*100)+'% engaged · '+((rig.clutchWear||0)*100).toFixed(2)+'% worn')
if(rig)text.push(Math.round(rig.coolant??85)+' °C · Oil '+(rig.oilBar??0).toFixed(1)+' bar'+(rig.coolant>108?' · OVERHEAT':'')+(rig.oilBar<.65?' · LOW OIL':'')+(rig.engineDamage>.01?' · Engine damage '+Math.round(rig.engineDamage*100)+'%':''))
if(rig)text.push((rig.gas<0?'R':(rig.def.auto?'D':'M')+(rig.gear+1))+' · '+Math.round(rig.rpm)+' rpm · '+(rig.boost??0).toFixed(2)+' bar · '+rig.hubs.filter(u=>u.load>0).length+'/'+rig.hubs.length+' loaded · '+Math.round(rig.damage*100)+'% max permanent strain')
if(car)text.push(motorReadout())
if(inv.length)text.push(inv.join('   ')+'   [I] select  [U] use')
$('telemetry').textContent=text.join('   •   ');$('telemetry').hidden=false
}
function burst(p,type,count){
for(let i=0;i<count&&effects.length<320;i++){
let smoke=type==='Smoke'||type==='Fire'&&i%3===0,fire=type==='Fire'&&!smoke
let m=new T.Mesh(geo.Crystal,new T.MeshBasicMaterial({color:smoke?'#5b5961':fire?(i%2?'#ff571a':'#ffbe24'):type==='Fountain'?'#7bdcff':type==='Glass'?'#c2f1ff':'#ffbc51',transparent:true}))
m.scale.setScalar(smoke?.46:fire?.33:.112);m.position.copy(p);worldGroup.add(m)
let life=smoke?1.65:fire?.57:.94
effects.push({m,v:new V(Math.random()-.5,smoke?1.5:fire?2:3+Math.random()*2,Math.random()-.5).multiplyScalar(1.35),life,max:life,gravity:fire||smoke?0:12})
}}
function chunk(p,size,color,speed=3){
if(fragments.length>175)return
let m=new T.Mesh(geo.Box,new T.MeshStandardMaterial({color}));m.scale.copy(size);m.position.copy(p);m.castShadow=true;worldGroup.add(m)
let v=new V((Math.random()-.5)*speed,Math.random()*speed,(Math.random()-.5)*speed),b
if(car){b=new C.Body({mass:Math.max(.25,size.x*size.y*size.z*25),shape:new C.Box(new C.Vec3(size.x/2,size.y/2,size.z/2)),collisionFilterGroup:2,collisionFilterMask:1});b.velocity.copy(v);b.position.copy(p);b.angularVelocity.set(2,3,1);sim.addBody(b)}
fragments.push({m,b,v})
}
function strike9(a,force){
 if(!a||a.broken||a.dormant||force<3)return
 if(worlds.bend(a,player.position,boxes))return
 if(force>=(a.health??a.o.hp??20)){destroy(a);return}
 if(elapsed-(a.last9??-1)<.22)return
 a.last9=elapsed
 a.health=(a.health??a.o.hp??20)-force
 worlds.crack(a)
}
function destroy(a){
if(a.broken)return
if(a.o.siteId)for(const child of actors)if(child.o.siteParent===a.o.siteId){child.m.visible=false;child.broken=true;objectsWorld.push(child.m)}
a.broken=true;a.m.visible=false;objectsWorld.push(a.m);if(a.rb)sim.removeBody(a.rb)
if(a.o.kind==='Explosive'){
 const p=a.m.position,kick=worlds.pressure(p,player.position)
 burst(p,'Fire',65)
 if(car){body.velocity.x+=kick.x;body.velocity.y+=kick.y;body.velocity.z+=kick.z}
 else if(!rig)velocity+=kick.y
 worlds.blast(a,actors,fleet,(target,power)=>{
  if(power>2)worlds.ignite(target)
  strike9(target,power)
 })
}
if(a.o.kind==='Glass')burst(a.m.position,'Glass',42)
if(worlds.fracture(a,chunk,worldGroup)){boxes[a.i].makeEmpty();return}
let size=boxes[a.i].getSize(new V()),lo=boxes[a.i].min
for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<2;z++){
let s=new V(size.x/4,size.y/4,size.z/2);chunk(new V(x+.5,y+.5,z+.5).multiply(s).add(lo),s.multiplyScalar(.94),a.o.color,5)}
boxes[a.i].makeEmpty();notice=a.o.name+" destroyed";burst(a.m.position,'Smoke',14)
}
function give(k,n=1){if(typeof k!=='string'||!k||['__proto__','constructor','prototype'].includes(k))return;bag[k]=Math.max(0,(+bag[k]||0)+n)}
function use(k){if(!(bag[k]>0))return;give(k,-1);notice='Used '+k;if(k==='Fuel'&&car)tune.fuel+=10;if(k==='Repair'&&car){tune.engine=tune.shaft=1;tune.fire=false;tune.flat.fill(false)}}
function animateTrack(m,o){
let a=o.frames;if(!a?.length)return
let end=a.at(-1).time||1,t=o.loop==='Once'?Math.min(elapsed,end):o.loop==='Ping pong'?end-Math.abs(elapsed%(end*2)-end):elapsed%end
let j=a.findIndex(k=>k.time>=t);if(j<0)j=a.length-1
let b=a[j],f=a[Math.max(0,j-1)],n=clamp((t-f.time)/(b.time-f.time||1),0,1),v=k=>f[k]+(b[k]-f[k])*n
m.position.set(v('x'),v('y'),v('z'));m.rotation.set(v('rx')*rad,v('ry')*rad,v('rz')*rad)
}
function actorsTick(dt,box){
worlds.falling(worldGroup,dt)
worlds.fireTick(actors,dt,burst,destroy)
worlds.streamSites(actors,player.position,g,boxes)
stream()
for(let f of fragments)if(!f.b){f.v.y-=9.81*dt;f.m.position.addScaledVector(f.v,dt);let h=Math.max(groundSample(f.m.position.x,f.m.position.z),0);if(f.m.position.y<h){f.m.position.y=h;f.v.multiplyScalar(.15)}}
for(let a of actors){
let {o,m,i,rb}=a;if(a.broken||a.dormant)continue
if(m!==player&&!(rig&&o.rig)){
animateTrack(m,o)
if(o.npc&&o.npc!=='Still'){
let dir=new V().subVectors(player.position,m.position);dir.y=0
if(o.npc==='Patrol'||o.npc==='Traffic'){
let traffic=o.npc==='Traffic',k=traffic?'z':'x'
if(o.waypoints?.length){
let path=o.waypoints;a.node??=0;let pt=path[a.node]||a.start
dir.set(pt.x-m.position.x,0,pt.z-m.position.z)
if(dir.length()<.18)a.node=(a.node+1)%(path.length+1)
}else{
if((m.position[k]-a.start[k])*a.dir>=o.route)a.dir*=-1
dir.set(traffic?0:a.dir,0,traffic?a.dir:0)
}
if(traffic&&dir.lengthSq()>.01){
dir.normalize()
let angle=Math.atan2(-dir.x,-dir.z)-m.rotation.y
m.rotation.y+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-dt*4,dt*4)
let ray=new T.Ray(m.position,dir),ahead=new V()
let blocked=actors.some(t=>t!==a&&!t.broken&&(t.m===player||t.o.npc==='Traffic'||['Solid','Building'].includes(t.o.role))&&ray.intersectBox(t.m===player?box:boxes[t.i],ahead)&&ahead.distanceTo(m.position)<Math.max(3.25,o.pace*.9))
a.speed=clamp((a.speed||0)+(blocked?-12:3)*dt,0,o.pace)
dir.set(-Math.sin(m.rotation.y),0,-Math.cos(m.rotation.y))
}
}else if(o.npc==='Flee')dir.negate();else if(dir.length()<1.3)dir.setScalar(0)
m.position.addScaledVector(dir.normalize(),(a.speed??o.pace)*dt)}
if(o.frames?.length||o.npc&&o.npc!=='Still'){boxes[i].setFromObject(m);if(rb){rb.position.copy(m.position);rb.quaternion.copy(m.quaternion);rb.aabbNeedsUpdate=true}}}
let hit=box.intersectsBox(boxes[i])||(['Building','Solid'].includes(o.role)&&box.clone().expandByScalar(.06).intersectsBox(boxes[i]))
if(o.role==='Spikes'&&rig)for(const car of fleet)for(const u of car.hubs)if(boxes[i].distanceToPoint(u.p)<u.n.r)u.punctured=true
if(hit&&o.role==='Spikes'&&car)tune.flat.fill(true)
if(o.role==='Building'&&hit&&keys.KeyE&&elapsed-(a.strike||0)>.32){a.strike=elapsed;strike9(a,6)}
for(let [j,r] of (o.rules||[]).entries()){
let cond=({Start:true,Touch:hit,Interact:hit&&keys.KeyE,Timer:elapsed-(a.last[j]||0)>=Math.max(.05,+r.arg||1),'Has item':bag[r.arg]>0,Crash:crush?.last>0})[r.event]
if(cond&&!a.done[j]){
let v=r.value;a.last[j]=elapsed
switch(r.action){case 'Score':score+=+v||0;break;case 'Message':notice=v;break;case 'Give':give(v);break;case 'Use':use(v);break;case 'Hide':m.visible=false;boxes[i].makeEmpty();break;case 'Destroy':if(m!==player)destroy(a);break;case 'Win':won=true;break;case 'Next':going=true;break;case 'Weather':g.weather=v;break;case 'Jump':if(car)body.velocity.y=+v||7;else velocity=+v||7;break}
}a.done[j]=r.event!=='Timer'&&cond}
}
if(earth.wet(g,player.position.x)){
let depth=wave(player.position.x,player.position.z)-player.position.y
if(depth>-.2){const flow=earth.current(g,player.position.x);if(car){body.velocity.z+=flow*.85*dt;body.velocity.y+=earth.lift(driver,body.mass,depth,true)*dt;body.velocity.scale(1-.85*dt,body.velocity)}else{if(!rig)player.position.z+=flow*dt;velocity+=(clamp(depth+.2,0,1)*g.gravity*2+(keys.Space?12:0))*dt;velocity*=1-2*dt}}}
bridgeTick(dt)
}
function bridgeTick(dt){
if(!window.chrome?.webview)return
netClock+=dt;if(netClock<.05)return
window.chrome.webview.postMessage({dt:netClock,time:elapsed,x:player.position.x,y:player.position.y,z:player.position.z,score,damage:rig?.damage||crush?.damage||0,level:stage});netClock=0
}
window.chrome?.webview?.addEventListener('message',e=>{if(!running)return;let cmd=e.data;if(cmd.message)notice=String(cmd.message);if(Number.isFinite(cmd.points))score+=cmd.points;if(cmd.item)give(cmd.item);if(cmd.next)going=true;if(cmd.win)won=true})

function autoRig(group,o){
let src=cache.get(o.skin).clone(true);src.rotation.y+=Number(o.skinYaw||0)*rad;src.updateMatrixWorld(true)
let bounds=new B().setFromObject(src),size=bounds.getSize(new V()),center=bounds.getCenter(new V()),factor=new V(1.85,1.22,3.92).divide(size.max(new V(.01,.01,.01)))
group.userData.panels=[]
src.traverse(t=>{
if(!t.isMesh||!t.geometry.attributes.position)return
let geom=t.geometry.clone().applyMatrix4(t.matrixWorld).translate(-center.x,-center.y,-center.z).scale(...factor.toArray()).translate(0,.28,0)
geom.computeBoundingBox();let p=geom.boundingBox.getCenter(new V()),s=geom.boundingBox.getSize(new V())
if(/wheel|tire|tyre/i.test(t.name)&&s.z<1.6)return
geom.translate(-p.x,-p.y,-p.z);let m=new T.Mesh(geom,Array.isArray(t.material)?t.material.map(x=>x.clone()):t.material.clone());m.position.copy(p);m.name=t.name||'Shell';group.add(m)
group.userData.panels.push({m,limit:s.z>2.6||s.y>.9?0:11,size:s,center:p,orig:geom.attributes.position.array.slice()})
})
}
function extraRig(group,o){
for(let p of o.parts||[]){
let size=new V(Math.max(.02,p.w),Math.max(.02,p.h),Math.max(.02,p.d)),m=new T.Mesh(new T.BoxGeometry(...size.toArray(),5,3,5),new T.MeshStandardMaterial({color:p.color}));m.position.set(p.x,p.y,p.z);m.name='Custom panel';group.add(m);group.userData.panels.push({m,limit:p.limit,size,center:m.position.clone(),orig:m.geometry.attributes.position.array.slice()})}
}
function restoreCar(){
if(tune.wheels)for(let w of tune.wheels){if(w.parent!==tune.parent)tune.parent.add(w);w.visible=true;w.scale.setScalar(tune.radius/.43)}
for(let m of tune.brokenGlass||[])m.visible=true
tune={}
}
import * as drive14 from './drive14.mjs'
function initMotor(){
fill(driver,config)
tune={parent:player,wheels:player.userData.wheels,gear:1,rpm:900,radius:driver.radius,ratios:driver.ratios.split(',').map(Number),curve:driver.curve.split(',').map(x=>x.split(':').map(Number)).sort((a,b)=>a[0]-b[0]),fuel:driver.fuel,low:driver.rangeMode==='Low',flat:[false,false,false,false],lost:[false,false,false,false],engine:1,shaft:1,brokenGlass:[],fire:false,axles:[true,true]}
if(driver.trailer==='Cargo'||driver.trailer==='Fifth wheel'){
tune.fifth=driver.trailer==='Fifth wheel'
tune.plate=equipment.pinOffset(driver.wheelBase)
let trailer=new C.Body({mass:420,shape:new C.Box(new C.Vec3(.95,.28,1.6)),linearDamping:.04,angularDamping:.48})
body.pointToWorldFrame(new C.Vec3(0,0,tune.fifth?tune.plate+3.25:4.65),trailer.position);trailer.quaternion.copy(body.quaternion)
let tow=new C.RaycastVehicle({chassisBody:trailer,indexRightAxis:0,indexForwardAxis:2,indexUpAxis:1})
for(let x of [-.94,.94])for(let z of [-.48,.72])tow.addWheel({radius:.36,directionLocal:new C.Vec3(0,-1,0),axleLocal:new C.Vec3(1,0,0),chassisConnectionPointLocal:new C.Vec3(x,0,z),suspensionStiffness:42,suspensionRestLength:.42,frictionSlip:3.5,dampingCompression:4,dampingRelaxation:3})
tow.addToWorld(sim);tune.tow=tow;tune.trailer=trailer
tune.trailerMeshes=[]
for(let [x,y,z,w,h,d,c] of [[0,0,0,1.9,.55,3.2,'#667587'],...(tune.fifth?[[0,.68,-2.41,1.42,.15,1.94,'#49586b'],[0,.36,-1.51,1.45,.68,.2,'#49586b'],[0,.51,-3.25,.16,.34,.16,'#e1a449'],[0,.39,-3.25,.86,.09,.56,'#20232b']]:[[0,-.1,-2,.13,.14,1,'#383c45']]),[0,.56,0,1.72,.6,2.9,'#a4653e']]){
let m=new T.Mesh(geo.Box,new T.MeshStandardMaterial({color:c}));m.scale.set(w,h,d);m.castShadow=true;worldGroup.add(m);tune.trailerMeshes.push([m,new V(x,y,z)])}
tune.tires=tow.wheelInfos.map(()=>{let m=new T.Mesh(geo.Cylinder,new T.MeshStandardMaterial({color:'#19202a'}));m.scale.set(.72,.32,.72);worldGroup.add(m);return m})
hitch()
}
}
function hitch(){
if(!tune.trailer)return
if(tune.link){sim.removeConstraint(tune.link);tune.link=null;return}
if(tune.fifth){
 const pivotA=new C.Vec3(0,.4,tune.plate),pivotB=new C.Vec3(0,.4,-3.25)
 const dist=body.pointToWorldFrame(pivotA).distanceTo(tune.trailer.pointToWorldFrame(pivotB))
 if(dist>.55||body.velocity.length()>2){notice='Align the kingpin and slow down';return}
 tune.link=new C.HingeConstraint(body,tune.trailer,{pivotA,pivotB,axisA:new C.Vec3(0,1,0),axisB:new C.Vec3(0,1,0),collideConnected:false,maxForce:170000})
 sim.addConstraint(tune.link);return
}
let a=new C.Vec3(0,0,2.12),b=new C.Vec3(0,0,-2.53)
if(body.pointToWorldFrame(a).distanceTo(tune.trailer.pointToWorldFrame(b))>.9){notice='Back closer to the trailer';return}
tune.link=new C.PointToPointConstraint(body,a,tune.trailer,b,65000);sim.addConstraint(tune.link)
}
function motorReadout(){
let t=tune;return [t.reverse?'R':t.gear===0?'N':(driver.gearbox==='Manual'?'M':'D')+t.gear,Math.round(t.rpm)+' rpm',driver.drive+(t.low?' L':' H'),t.fuel.toFixed(2)+' L',t.tow?(t.link?(t.fifth?'Fifth wheel locked · H release':'Towing'):'Unhitched'):'',t.flat.some(Boolean)?'Flat tire':'',t.lost.some(Boolean)?'Wheel lost':'',t.fire?'FIRE':'',t.engine<=0?'Engine out':'',t.shaft<=0?'Driveline broken':''].filter(Boolean).join('  ')
}
function inputExtra(e){
if(e.repeat)return
if(e.code==='KeyI')selectedItem=(selectedItem+1)%Math.max(1,Object.keys(bag).filter(k=>bag[k]>0).length)
if(e.code==='KeyU')use(Object.keys(bag).filter(k=>bag[k]>0)[selectedItem])
if(rig&&!rig.def.auto&&['KeyQ','KeyE'].includes(e.code))rig.gear=clamp(rig.gear+(e.code==='KeyE'?1:-1),0,rig.ratios.length-1)
if(!car)return
if(e.code==='KeyH')hitch()
if(e.code==='KeyL')tune.low=!tune.low
if(driver.gearbox==='Manual'&&['KeyQ','KeyE'].includes(e.code))tune.gear=clamp(tune.gear+(e.code==='KeyE'?1:-1),0,tune.ratios.length)
}
function engineDrive(dt,gas){
let t=tune,d=driver,speed=Math.hypot(body.velocity.x,body.velocity.z),rpm=speed*60/(2*Math.PI*d.radius),ratio=d.final*(t.low?2.2:1)
const mech=drive14.machine(t,d)
ratio=(mech.range==='Stock'?ratio:d.final)*drive14.reduction(mech)
t.reverse=gas<0
if(!t.reverse&&d.gearbox==='Automatic'&&elapsed>(t.shift||0)){
let prev=t.gear
if(t.rpm>5300&&t.gear<t.ratios.length)t.gear++
else if(t.rpm<2000&&t.gear>1)t.gear--
if(prev!==t.gear)t.shift=elapsed+.36}
ratio*=t.reverse?3.2:t.ratios[t.gear-1]||0
t.grounded=car.wheelInfos.some((w,i)=>w.raycastResult.body&&!t.lost[i]&&t.axles[i%2]&&(mech.range==='Stock'?(i%2?d.drive!=='FWD':d.drive!=='RWD'):mech.range!=='2H'||i%2))
t.inputRPM=rpm*ratio
t.rpm=Math.max(850+Math.abs(gas)*450,rpm*ratio)
let table=t.curve,q=table.findIndex(a=>a[0]>=t.rpm),right=table[q<0?table.length-1:q],left=table[Math.max(0,q-1)]
let torque=q<0?0:T.MathUtils.lerp(left[1],right[1],clamp((t.rpm-left[0])/(right[0]-left[0]||1),0,1))
if(t.fire)t.engine=Math.max(0,t.engine-.18*dt)

const depth=wave(player.position.x,player.position.z)-player.position.y
earth.ingress(t,driver,depth,crush?.damage||0,dt)
body.velocity.y-=9.81*dt*(t.bilge+t.tank)/body.mass
t.gas=gas
torque*=earth.intake(t,g,wave(player.position.x,player.position.z)-player.position.y,dt)
torque*=drive14.engine(t,d,dt,gas,speed,keys.Space||pad.brake,true)
torque=torque*t.engine+drive14.motor(mech,gas)
let brake=keys.Space||pad.brake,force=!brake?gas*Math.min(d.force*(t.low?1.5:1),torque*ratio*.89/d.radius)*t.shaft*(t.variant??1):0
let axles=mech.range==='Stock'?[d.drive!=='RWD',d.drive!=='FWD']:[mech.range!=='2H',true],per=force/(axles.filter(Boolean).length||1)
for(let i=0;i<4;i++){
let w=car.wheelInfos[i],flat=t.flat[i],lost=t.lost[i]
w.radius=lost?.001:d.radius*(flat?.57:clamp(.9+d.psi*.003,.91,1.06))
w.frictionSlip=d.grip*(live16?.grip??1)*(flat?.26:clamp(1-Math.abs(d.psi-30)*.012,.48,1))
let contact=car.wheelInfos[i^2].raycastResult.body&&!t.lost[i^2],share=contact?.5:d.diff==='Locked'?1:d.diff==='Limited slip'?.73:0
car.applyEngineForce(!lost&&axles[i%2]&&t.axles[i%2]?per*share:0,i);car.setBrake(brake?48+(axles[i%2]?mech.regen*.06:0):flat?6:gas?0:1.4,i)
if(!lost)t.wheels[i].scale.setScalar(w.radius/.43)
}
}
function wheelLoss(i){
let t=tune;if(t.lost[i])return
t.lost[i]=true
let w=t.wheels[i];player.updateMatrixWorld(true);scene.attach(w)
let b=new C.Body({mass:24,shape:new C.Sphere(t.radius),collisionFilterGroup:2,collisionFilterMask:1});b.position.copy(w.position);b.velocity.copy(body.velocity);b.velocity.y+=3;b.velocity.x+=i<2?-3:3;b.angularVelocity.set(12,2,1);sim.addBody(b)
crush.debris.push({m:w,b})
let wheel=car.wheelInfos[i];wheel.chassisConnectionPointLocal.y=3;wheel.maxSuspensionForce=0
}
function breakSystems(hits,speed){
let t=tune
if(driver.failures==='Disabled')return
for(let {point:p,speed:v} of hits){
let i=(p.x>0?2:0)+(p.z>0?1:0)
drive14.collision(t,driver,p.z,v)
if(v>8)t.flat[i]=true
if(v>15*driver.mounts&&driver.split==='Enabled')wheelLoss(i)
if(v>19*driver.mounts&&driver.split==='Enabled'&&t.axles[i%2]){
t.axles[i%2]=false;wheelLoss(i^2)
let axle=player.localToWorld(new V(0,-.35,p.z>0?1.29:-1.29));chunk(axle,new V(driver.track,.13,.13),'#38414b',3)}
}
if(speed>10&&driver.glass==='Enabled'&&!t.brokenGlass.length){
for(let {m} of crush.parts)if(m.name==='Cab'||/glass|window|windshield/i.test(m.name)){
m.visible=false;t.brokenGlass.push(m)
let pos=player.localToWorld(new V(0,.64,-.92));burst(pos,'Glass',32)
for(let i=0;i<12;i++)chunk(pos.clone().add(new V(Math.random()-.5,.1,0)),new V(.12,.04,.08),'#90ddea',5)
}}
if(speed>9&&hits.some(h=>h.point.z<-.9))t.engine=clamp(t.engine-(speed-9)/12,0,1)
if(speed>18)t.shaft=0
if(t.engine<.25&&t.fuel>0)t.fire=true
}
function trailerStep(){
let t=tune;if(!t.tow)return
for(let [m,offset] of t.trailerMeshes){m.quaternion.copy(t.trailer.quaternion);m.position.copy(offset).applyQuaternion(m.quaternion).add(t.trailer.position)}
t.tires.forEach((m,i)=>{t.tow.updateWheelTransform(i);let w=t.tow.wheelInfos[i].worldTransform;m.position.copy(w.position);m.quaternion.copy(w.quaternion);m.rotateZ(Math.PI/2)})
}
function impactBuildings(prior){
for(let c of sim.contacts){
let b=c.bi===body?c.bj:c.bj===body?c.bi:null;if(!b)continue
let a=actors[b.relay];if(!a||a.broken)continue
let v=Math.abs(prior.dot(c.ni))
if(a.o.role==='Building')strike9(a,v*driver.mass/450)
}
}

let rig=null
const types={
 Frame:[2200000,3200,.065,.37],Brace:[1100000,1900,.078,.36],Crush:[465000,1300,.035,.56],Arm:[1800000,1800,.055,.28],Spring:[36000,2900,.65,.95]
}
const swatches={Frame:'#c5d3e3',Brace:'#6f8caa',Crush:'#ff9749',Arm:'#38d6d2',Spring:'#fbe56c'}
function blankRig(){return {self:true,compound:'Street',name:'New vehicle',nodes:[],beams:[],faces:[],torque:385,ratios:'3.5,2.16,1.52,1.15,0.91',final:3.85,steer:32,brake:1650,mu:1.07,psi:32,abs:true,tc:true,drag:.84,auto:true}}
function point(x,y,z,m=26){return {x,y,z,m,r:.068,hub:false,drive:false,turn:false,width:.28,brake:1}}
function link(a,b,type='Frame'){let [k,c,yieldAt,limit]=types[type];return {a,b,type,k,c,yieldAt,limit,pre:1}}
function demoRig(){
let r=blankRig();r.name='Ridgeback'
let make=(x,y,z,m)=>r.nodes.push(point(x,y,z,m))-1
let beam=(a,b,t)=>{if(!r.beams.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a))r.beams.push(link(a,b,t))}
let paint=(a,b,c,d,color='#ec6c2c')=>{r.faces.push({a,b,c,color},{a,b:c,c:d,color})}
let rows=[]
for(let [i,z] of [-2.12,-1.36,-.59,.58,1.36,2.01].entries()){
let x=!i?.64:.74,h=i===0?.78:i===5?.88:.96,m=i===0||i===5?10:i===1?44:30
let q=[make(-x,.43,z,m),make(x,.43,z,m),make(-x,h,z,m*.72),make(x,h,z,m*.72)]
rows.push(q)
let type=i===0||i===5?'Crush':'Frame'
for(let [a,b] of [[0,1],[0,2],[1,3],[2,3],[0,3],[1,2]])beam(q[a],q[b],type)
if(i){let p=rows[i-1],tip=i===1||i===5
for(let j=0;j<4;j++)for(let k=0;k<4;k++)if(j===k||(j^k)!==3)beam(p[j],q[k],tip?'Crush':j===k?'Frame':'Brace')
paint(p[0],q[0],q[2],p[2]);paint(p[1],q[1],q[3],p[3]);paint(p[2],p[3],q[3],q[2],i===5?'#37495b':'#ed732a')
}}
for(let j of [0,5]){let q=rows[j];paint(q[0],q[1],q[3],q[2],'#283544')}
let roof=[make(-.62,1.57,-.32,10),make(.62,1.57,-.32,10),make(-.62,1.57,.53,10),make(.62,1.57,.53,10)]
for(let i=0;i<4;i++){for(let j=i+1;j<4;j++)beam(roof[i],roof[j],'Brace')
for(let j=0;j<4;j++)if((i^j)!==3)beam(roof[i],rows[2+(j>>1)][2+j%2],'Frame')}
paint(roof[0],roof[1],roof[3],roof[2])
paint(rows[2][2],rows[2][3],roof[1],roof[0],'#27516a');paint(rows[3][2],rows[3][3],roof[3],roof[2],'#263844')
for(let j of [1,4])for(let s of [-1,1]){
let q=rows[j],side=s>0?1:0
let h=make(s*.995,.4,r.nodes[q[0]].z,32)
Object.assign(r.nodes[h],{hub:true,drive:true,turn:j===1,r:.372,width:.29,brake:j===1?1:.74})
beam(h,q[side+2],'Spring');beam(h,q[side],'Arm')
beam(h,rows[j===1?2:3][side],'Arm')
}
return r
}
function rigCheck(r,full=true){
if(r)validateEngine(r)
if(!r||!Array.isArray(r.nodes)||!Array.isArray(r.beams)||!Array.isArray(r.faces)||r.nodes.length>350||r.beams.length>3200||r.faces.length>2400)throw Error('Use up to 350 nodes, 3,200 beams and 2,400 panels.')
if(r.binding)workshop.bindingNodes(r)
if(full&&r.nodes.length<2)throw Error('Add two or more nodes.')
if(!String(r.ratios).split(',').every(n=>+n>0&&+n<=12))throw Error('Use positive gear ratios separated by commas.')
for(let k of ['steer','torque','brake','psi','mu','drag','final'])if(!Number.isFinite(r[k])||r[k]<0||r[k]>50000)throw Error('Check '+k)
for(let [i,p] of r.nodes.entries()){
if(p.pattern!=null&&!/^[0-7]{12}$/.test(p.pattern))throw Error('Invalid tread pattern')
if(p.sidewall!=null&&(!Number.isFinite(p.sidewall)||p.sidewall<10000||p.sidewall>200000))throw Error('Invalid tire sidewall stiffness')
if(p.bar!=null&&(!Number.isFinite(p.bar)||p.bar<0||p.bar>100000))throw Error('Invalid anti-roll rate')
if(p.split!=null&&(!Number.isFinite(p.split)||p.split<=0||p.split>10000))throw Error('Invalid hub torque weight')
if(p.friction!=null&&(!Number.isFinite(p.friction)||p.friction<0||p.friction>2))throw Error('Invalid contact friction')
if(![p.x,p.y,p.z,p.m,p.r,p.width,p.brake].every(Number.isFinite)||p.m<.5||p.r<.01||p.r>2)throw Error('Check node '+i)
}
for(let [i,e] of r.beams.entries()){
if(e.layers!=null&&(!Number.isFinite(e.layers)||e.layers<0||e.layers>6))throw Error('Invalid layers')
if(e.collapse!=null&&(!Number.isFinite(e.collapse)||e.collapse<0||e.collapse>0.95))throw Error('Invalid collapse')
if(e.weld!=null&&(!Number.isFinite(e.weld)||e.weld<0||e.weld>10000))throw Error('Invalid weld')
if(e.weldMPa!=null&&(!Number.isFinite(e.weldMPa)||e.weldMPa<0||e.weldMPa>2000))throw Error('Invalid weldMPa')
if(e.bolt!=null&&(!Number.isFinite(e.bolt)||e.bolt<0||e.bolt>100))throw Error('Invalid bolt')
if(e.fasteners!=null&&(!Number.isFinite(e.fasteners)||e.fasteners<0||e.fasteners>100))throw Error('Invalid fasteners')
if(e.gradeMPa!=null&&(!Number.isFinite(e.gradeMPa)||e.gradeMPa<0||e.gradeMPa>2000))throw Error('Invalid gradeMPa')
if(e.stroke!=null&&(!Number.isFinite(e.stroke)||e.stroke<0||e.stroke>3))throw Error('Invalid stroke')
if(e.ramSpeed!=null&&(!Number.isFinite(e.ramSpeed)||e.ramSpeed<0||e.ramSpeed>5))throw Error('Invalid ramSpeed')
if(e.ramForce!=null&&(!Number.isFinite(e.ramForce)||e.ramForce<0||e.ramForce>2000))throw Error('Invalid ramForce')
if(e.tear!=null&&(!Number.isFinite(e.tear)||e.tear<0||e.tear>2))throw Error('Invalid tear')
if(e.torsion!=null&&(!Number.isFinite(e.torsion)||e.torsion<0||e.torsion>200000))throw Error('Invalid torsion')
if(e.angleLimit!=null&&(!Number.isFinite(e.angleLimit)||e.angleLimit<0||e.angleLimit>180))throw Error('Invalid angleLimit')
if(e.area!=null&&(!Number.isFinite(e.area)||e.area<0||e.area>100000))throw Error('Invalid area')
if(e.life!=null&&(!Number.isFinite(e.life)||e.life<0))throw Error('Invalid fatigue life')
if(!Object.hasOwn(types,e.type)||!r.nodes[e.a]||!r.nodes[e.b]||!Number.isInteger(e.a)||!Number.isInteger(e.b)||!['k','c','yieldAt','limit','pre'].every(k=>Number.isFinite(e[k])&&e[k]>=0)||e.k<1||e.pre<.1||e.limit<=e.yieldAt)throw Error('Beam '+i+' needs valid ends and break strain above yield strain.')
if(new V().copy(r.nodes[e.a]).distanceTo(r.nodes[e.b])<.015)throw Error('Beam '+i+' is too short. Move a node.')}
for(let f of r.faces)if(![f.a,f.b,f.c].every(i=>Number.isInteger(i)&&r.nodes[i]))throw Error('Invalid panel node.')
}
function vehicleMesh(r){
const group=new T.Group(),wheelModels=[],up=new V(0,1,0),tmp=new T.Object3D()
let bars=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial({roughness:.48}),r.beams.length)
let markers=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial(),r.nodes.length)
let geom=new T.BufferGeometry()
for(let id of ['position','color'])geom.setAttribute(id,new T.Float32BufferAttribute(new Float32Array(r.faces.length*9),3))
let panels=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.52}))
group.add(bars,markers,panels)
stage7.paint(geom,panels.material,r.faces.length*3)
geom.setAttribute('restPos',new T.Float32BufferAttribute(r.faces.flatMap(f=>[f.a,f.b,f.c].flatMap(i=>[r.nodes[i].x,r.nodes[i].y,r.nodes[i].z])),3))
for(let [i,n] of r.nodes.entries())if(n.hub){
let w=new T.Group();group.add(w);wheelModels[i]=w
function cylinder(radius,len,color){let m=new T.Mesh(new T.CylinderGeometry(radius,radius,len,24),new T.MeshStandardMaterial({color}));m.rotation.z=Math.PI/2;w.add(m)}
treadMesh(w,n);cylinder(n.r*.62,n.width+.016,'#687786');cylinder(n.r*.27,n.width+.03,'#cdd7d9')
for(let j=0;j<(n.spokes15||6);j++){let q=j*2*Math.PI/(n.spokes15||6),spoke=new T.Mesh(new T.BoxGeometry(n.width+.026,n.r*.33,n.r*.115),new T.MeshStandardMaterial({color:n.rim15||'#202934'}));spoke.position.set(0,.441*n.r*Math.cos(q),.441*n.r*Math.sin(q));spoke.rotation.x=q;w.add(spoke)}
}
const mountBlocks=[]
for(const [i,n] of r.nodes.entries())if(n.mount){
 const block=new T.Mesh(new T.BoxGeometry(n.mount==='Engine'?.48:.32,.32,.5),new T.MeshStandardMaterial({color:n.mount==='Engine'?0xf28642:0x64c7de,metalness:.32}))
 group.add(block);mountBlocks.push({i,block})
}
const skin=r.binding?workshop.bindMesh(T,r,cache.get(r.binding.src),group):null
let trim=r.binding?.replace?()=>{}:trimVehicle(r,group);let pos=r.nodes.map(n=>new V().copy(n)),tint=new T.Color(),delta=new V()
const updateDetails=detailMeshes(r,group)
const pistons=equipment.pistons(group,r)
group.userData.draw=(state,wire=false)=>{
if(state)for(let i=0;i<pos.length;i++)pos[i].copy(state.nodes[i].p).sub(group.position)
for(let [i,n] of r.nodes.entries()){
tmp.position.copy(pos[i]);tmp.quaternion.identity();tmp.scale.setScalar(wire?.054:n.hub?.05:.03);tmp.updateMatrix();markers.setMatrixAt(i,tmp.matrix);markers.setColorAt(i,tint.set(n.hub?'#00eee0':'#ffdd8d'))
let w=wheelModels[i];if(w){w.position.copy(pos[i]);w.quaternion.identity()
if(state){let u=state.nodes[i];w.quaternion.copy(state.rotation);w.rotateY(u.steer);w.rotateZ((u.camber||0)+(u.bend26||0)*Math.sin(u.angle)/n.r);w.rotateX(u.angle);w.userData.flex(u);w.scale.set(1,u.flat?.61:1,u.flat?.61:1)}}
}
for(const {i,block} of mountBlocks){block.visible=!wire;block.position.copy(pos[i]);if(state)block.quaternion.copy(state.rotation)}
updateDetails(pos,state,wire);pistons(pos,state);trim(pos,state,wire);markers.visible=wire||!r.faces.length
let count=0
for(let [i,e] of r.beams.entries()){
let b=state?.beams[i];if(b?.broken&&!(wire&&state.heatMap)&&!(wire&&i===state.highlight))continue
let a=pos[e.a],v=pos[e.b],l=delta.subVectors(v,a).length()
tmp.position.lerpVectors(a,v,.5);tmp.quaternion.setFromUnitVectors(up,delta.normalize())
let thick=e.type==='Spring'?.043:wire?.018:e.type==='Brace'?.008:.022
tmp.scale.set(thick,l,thick);tmp.updateMatrix();bars.setMatrixAt(count,tmp.matrix)
tint.set(wire||e.type==='Spring'?swatches[e.type]:'#28323a')
if(b)tint.lerp(new T.Color('#ff3410'),Math.min(1,Math.max(Math.abs(b.strain),Math.abs(b.rest/b.initial-1))/e.yieldAt))
if(b?.peakJ32!=null)tint.setHSL(.61*(1-Math.min(1,b.peakJ32/100)),1,.55);else if(wire&&state?.heatMap)tint.setHSL(.49*(1-damageFraction(b)),.9,.55);else if(wire&&state?.highlight===i)tint.set(b.broken?"#ff1761":"#ffffff");bars.setColorAt(count++,tint)
}
bars.count=count
for(let m of [bars,markers]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingBox();m.computeBoundingSphere()}
let a=geom.attributes
r.faces.forEach((f,i)=>{let indices=[f.a,f.b,f.c];tint.set(f.color)
if(state?.body32?.cfg.energy){const heat=Math.max(...indices.map(id=>state.nodes[id].peakJ32||0));tint.setHSL(.61*(1-Math.min(1,heat/100)),.88,.55)}
if(state?.d25?.loose.has(i)||state&&indices.some((id,j)=>state.broken.has(edgeId(id,indices[(j+1)%3]))))indices.fill(f.a)
indices.forEach((id,j)=>{const u=state?.nodes[id]
a.wearMask.setXY(3*i+j,u?.scuff||0,(state?.grime||0)*Math.max(.15,Math.min(1,1.5-r.nodes[id].y)))
a.position.setXYZ(3*i+j,...pos[id].toArray());a.color.setXYZ(3*i+j,tint.r,tint.g,tint.b)})})
a.wearMask.needsUpdate=a.position.needsUpdate=a.color.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingBox();geom.computeBoundingSphere();panels.visible=!wire&&!r.binding?.replace;skin?.(pos,state,wire)
}
group.userData.draw(null)
return group
}
const edgeId=(a,b)=>Math.min(a,b)*1000+Math.max(a,b)
function makeSim(o,player){
let def=o.rig;rigCheck(def)
if(o.mechanics?.portalType==='Portal'){
 def=structuredClone(def)
 for(const n of def.nodes)if(!n.hub)n.y+=.1
}
let nodes=def.nodes.map(n=>{
let p=new V().copy(n).applyQuaternion(player.quaternion).add(player.position)
return {n,p,old:p.clone(),v:new V(),omega:0,angle:0,steer:0,load:0,slip:0,flat:false,w:1/n.m,active:true}
})
let beams=def.beams.map(e=>{
let a=nodes[e.a],b=nodes[e.b],initial=a.p.distanceTo(b.p)*e.pre
return {a,b,e,initial,rest:initial,lambda:0,strain:0,broken:false}
})
const twists=buildTwists(beams)
let mass=nodes.reduce((s,u)=>s+u.n.m,0)
let center=new V();for(let u of nodes)center.addScaledVector(u.n,u.n.m/mass)
let colliders=[]
g.objects.forEach((m,i)=>{if(!m.rig&&(['Solid','Bounce','Building'].includes(m.role)||m.npc==='Traffic')){
let q=meshes[i].quaternion.clone();colliders.push({i,m,q,inv:q.clone().invert(),half:new V().fromArray(m.s).multiplyScalar(.5),box:boxes[i]})}})
rig={nodes,beams,twists,def,broken:new Set(),colliders,mass,center,rotation:player.quaternion.clone(),impact:0,speed:0,gear:0,ratios:def.ratios.split(',').map(Number),rpm:850,shift:0,steer:0,damage:0,detached:0,forward:new V(0,0,-1),up:new V(0,1,0),side:new V(1,0,0),hubs:nodes.filter(u=>u.n.hub)}
rig.mesh=player;player.quaternion.identity();components(rig);rigBasis(rig)
}
function components(rig){
let adj=rig.nodes.map(()=>[])
for(let {e,broken} of rig.beams)if(!broken){adj[e.a].push(e.b);adj[e.b].push(e.a)}
let seen=new Set(),main=[],max=0
for(let i=0;i<adj.length;i++)if(!seen.has(i)){
let ids=[i],mass=0;seen.add(i)
for(let j of ids){mass+=rig.nodes[j].n.m;for(let k of adj[j])if(!seen.has(k)){seen.add(k);ids.push(k)}}
if(mass>max){main=ids;max=mass}}
for(let n of rig.nodes)n.active=false
for(let i of main)rig.nodes[i].active=true
rig.detached=adj.length-main.length
}
function rigBounds(){let b=new B();for(let u of rig.nodes)if(u.active)b.expandByPoint(u.p);return b.expandByScalar(.15)}
function rigBasis(rig){let player=rig.mesh
let x=new V(),z=new V(),pos=new V(),vel=new V(),ref=new V(),mass=0
for(let u of rig.nodes)if(u.active){const m=rig.c26||rig.payload31?1/u.w:u.n.m;mass+=m;ref.addScaledVector(u.n,m);pos.addScaledVector(u.p,m);vel.addScaledVector(u.v,m)}
ref.divideScalar(mass);pos.divideScalar(mass);vel.divideScalar(mass)
for(let u of rig.nodes)if(u.active){const m=rig.c26||rig.payload31?1/u.w:u.n.m;x.addScaledVector(u.p,m*(u.n.x-ref.x));z.addScaledVector(u.p,m*(u.n.z-ref.z))}
let y=new V().crossVectors(z,x)
if(y.lengthSq()>.00001&&z.lengthSq()>.00001){
z.normalize();y.normalize();x.crossVectors(y,z).normalize()
rig.rotation.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));rig.forward.copy(z).negate();rig.up.copy(y);rig.side.copy(x);heading=Math.atan2(z.x,z.z)}
player.position.copy(pos);rig.vel=vel;rig.speed=vel.length()
}
function power(dt,s){
let r=s.def
s.gas=clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+pad.power,-1,1)
s.braking=keys.Space||pad.brake;if(s===rig)studio29.control(s);s.lock=keys.ShiftLeft||pad.hand>.05
let input=clamp((keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)-pad.turn,-1,1)
if(s===rig&&mode30==='simulate'){s.gas=0;s.braking=false;s.lock=false;input=0}
if(s!==rig){s.gas=s.obj.behavior==='Accelerate'?1:0;s.braking=s.obj.behavior==='Brake';s.lock=false;input=0}
if(s.ai21&&s!==rig){s.gas=s.ai21.gas;s.braking=s.ai21.brake;input=s.ai21.turn}
if(s.ai28&&s!==rig){s.gas=s.ai28.gas;s.braking=s.ai28.brake;input=s.ai28.turn}
s.steer+=(input*r.steer*rad/(1+.043*s.speed)-s.steer)*(1-Math.exp(-dt*8))
const driven=drive14.driven(s)
const sum=driven.reduce((v,u)=>v+(u.n.split??1),0)||1
const rpm=driven.reduce((t,u)=>t+Math.abs(u.omega)*(u.n.split??1),0)/sum*9.55
motor33.split(s,driven,sum)
const shifter=s===rig?pad.gear:undefined
if(shifter!==undefined){
 s.gear=clamp(shifter-1,0,s.ratios.length-1)
 s.gas=shifter===0?-Math.abs(s.gas):Math.max(0,s.gas)
}else if(r.auto&&elapsed>s.shift&&s.gas>=0){
let old=s.gear
if(s.rpm>Math.min((r.redline??6900)*.9,r.redline===6900||!r.redline?5600:r.redline*.85))s.gear=Math.min(s.gear+1,s.ratios.length-1);else if(s.rpm<Math.min(2400,(r.redline??6900)*.42))s.gear=Math.max(0,s.gear-1)
if(old!==s.gear)s.shift=elapsed+.25}
let ratio=(s.gas<0?3.2:s.ratios[s.gear])*r.final*drive14.reduction(s.mechanics14)
const open=shifter===-1||shifter>s.ratios.length||s.hydrolocked||s.shaftBroken||(s===rig&&!!keys.KeyX)||elapsed<s.shift
const idle=r.idle??900,redline=r.redline??6900
const free=idle+Math.abs(s.gas)*(redline-idle-100)
const coupled=Math.max(idle+Math.abs(s.gas)*700,rpm*ratio)
s.rpm+=((open?free:coupled+(free-coupled)*(1-(s.engagement??0)))-s.rpm)*(1-Math.exp(-17*dt))
let torque=protectionStep(r,s,dt,motor33.power(s,dt,inductionStep(r,s,dt)))
s.lostMount=s.nodes.find(u=>u.n.mount&&(!u.active||!s.beams.some(b=>b.e.mount===u.n.mount&&!b.broken&&(b.a===u||b.b===u))))?.n.mount
const pMotor=s.mesh.position
const hullDepth=wave(pMotor.x,pMotor.z)-pMotor.y
earth.ingress(s,s.obj,hullDepth,s.damage||0,dt)
s.buoyancy=earth.lift(s.obj,s.mass,hullDepth)
torque*=earth.intake(s,g,hullDepth,dt)
s.inputRPM=rpm*ratio
torque*=1-(s.loss16||0)
torque*=drive14.engine(s,s.obj,dt,s.gas,Math.hypot(s.vel.x,s.vel.z),s.braking,s===rig)
torque=equipment.takeOff(s,torque+drive14.motor(s.mechanics14,s.gas))
if(s===rig)torque*=studio29.torque()
torque*=s.lab23?.torque??1
if(s.lab23){s.lab23.nm=torque;torque*=1-(s.lab23.absorb||0)}
const demand=s.lostMount||s.rpm>redline||s.braking?0:s.gas*torque
const delivered=s.m33?.c.converter?motor33.convert(s,demand,rpm*ratio,open,dt):clutch(r,s,demand,rpm*ratio,open,dt)
s.perWheel=shaft(r,s,delivered*ratio/Math.max(.001,r.final),dt)*r.final*.9/sum
for(let u of s.hubs){let n=u.n
 if(n.layout==='Independent'){
  u.links??=s.beams.filter(b=>b.e.type==='Spring'&&b.a===u)
  u.travel=P4.independentTravel(u,u.links)
  u.camber=Math.sign(n.x)*u.travel*(n.gain??0)*rad
 }
 if(n.layout==='Double wishbone'||n.layout==='MacPherson strut'){
  const joint=u.upright??=s.beams.find(b=>b.a===u&&b.e.upright)
  u.camber=joint&&!joint.broken?wheelTilt(joint.b.p.clone().sub(u.p),s)-(joint.e.staticTilt||0):0
 }
u.steer=n.turn&&u.active?Math.atan(Math.tan(s.steer)/(1+n.x*Math.tan(s.steer)/s.base)):0
u.command=u.steer
const aligned=P4.alignment(n,u.steer)
u.camber=(u.upright||n.layout==='Independent'?u.camber||0:0)+aligned.camber
u.steer=aligned.yaw+Math.sign(n.x)*(+n.toe||0)*rad+(u.kick||0)
u.kick=(u.kick||0)*Math.exp(-dt*12)
u.steer+=(u.toe25||0)+(u.rod26||0)
if(s.r27)realism27.align(s.r27,u)
u.axis=s.forward.clone().applyAxisAngle(s.up,u.steer)}
}
const norm=new V(),localPoint=new V(),facePoint=new V(),tangent=new V(),across=new V(),vtmp=new V(),diff=new V()
function contact(u,normal,depth,h,ground,material){
let r=u.own,d=r.def,n=u.n,normalSpeed=u.v.dot(normal)-(ground?u.postSpeed||0:0),closing=-normalSpeed
if(!ground&&closing>3&&firstTouch<0&&autoFreeze){firstTouch=elapsed;freezeAt=elapsed+.28}
if(!ground&&!n.hub)drive14.collision(r,r.obj,n.z,closing)
if(!n.hub||closing>5)sound7.impact(r,material||(ground?(g.soil?'Dirt':'Concrete'):'Metal'),closing)
if(g.finish==='On')stage7.mark(u,closing,u.v.length())
if(closing>3&&u.active)r.impact=Math.max(r.impact,closing)
if(n.hub&&r.c26)u.hit26=Math.max(u.hit26||0,closing)
if(n.hub&&normal.dot(r.up)>.38){
let radius=wheelPatch(u,normal,depth,h,ground,normalSpeed)
if(depth<radius*.45)return
depth-=radius*.45
}
if(closing>0){
let v=tangent.copy(u.v).addScaledVector(normal,closing)
u.v.addScaledVector(v,-Math.min(1,(n.friction??.49)*closing/(v.length()+.0001))).addScaledVector(normal,closing*1.045)
}
u.p.addScaledVector(normal,Math.min(.11,depth*.79))
}
function collideNode(u,h){
let p=u.p,n=u.n,r=n.r*(u.flat?.61:1)+(u.bend26||0)*Math.cos(u.angle)-(u.spots?.[P4.sector(u.angle)]||0)
if(g.land&&u.old.distanceToSquared(p)>r*r*.25){
 const t=terrainCrossing(u.old,p,r,sizeFactor/4,groundSample)
 if(t!=null)p.lerpVectors(u.old,p,t)
}
norm.set(0,1,0);let surfaceY=n.hub&&g.land?samplePatch(u,p.x,p.z,r):groundSample(p.x,p.z)
surfaceY=iceFloor(p.x,p.z,p.y-r,n.hub?u.own.mass*9.81/u.own.hubs.length:n.m*9.81,u.v.y,h,surfaceY)
u.postSpeed=0
if(n.hub&&u.own.obj.shaker){
 const {pads,a,hz}=u.own.obj.shaker
 const index=pads.findIndex(q=>Math.abs(p.x-q.x)<.425&&Math.abs(p.z-q.z)<.475)
 if(index>=0){
  const motion=P4.postMotion(u.own.testTime||0,index,a,hz)
  surfaceY=motion.height;u.postSpeed=motion.speed
 }
}
if(p.y-r<surfaceY){
if(!n.hub){let left=groundSample(p.x-.08,p.z),right=groundSample(p.x+.08,p.z),front=groundSample(p.x,p.z-.08),back=groundSample(p.x,p.z+.08)
norm.set(Number.isFinite(left-right)?left-right:0,.16,Number.isFinite(front-back)?front-back:0).normalize()}
contact(u,norm,(surfaceY+r-p.y)*norm.y,h,true)}
live17?.contact(u,r,h,contact)
if(u.own.rock16)for(const {box} of u.own.rock16){
 if(p.x<box.min.x-r||p.x>box.max.x+r||p.z<box.min.z-r||p.z>box.max.z+r||p.y<box.min.y-r||p.y>box.max.y+r)continue
 const n=new V().subVectors(p,box.clampPoint(p,new V())),d=n.length()
 if(d>0&&d<r)contact(u,n.divideScalar(d),r-d,h,false,'Rock')
}
for(let a of perf?.candidates?.(u,r)??u.own.colliders){
if(actors[a.i]?.dormant||actors[a.i]?.broken)continue
let b=a.box
if(a.m.shape==='Box'&&(perf?.ccd31||u.old.distanceToSquared(p)>r*r)&&Math.min(u.old.x,p.x)-r<=b.max.x&&Math.max(u.old.x,p.x)+r>=b.min.x&&Math.min(u.old.y,p.y)-r<=b.max.y&&Math.max(u.old.y,p.y)+r>=b.min.y&&Math.min(u.old.z,p.z)-r<=b.max.z&&Math.max(u.old.z,p.z)+r>=b.min.z){
 const hit=sweepBox(u.old,p,meshes[a.i].position,a.inv,a.half,r)
 if(hit){
 const normal=hit.n.applyQuaternion(a.q)
 if(a.m.role==='Building'){strike9(actors[a.i],-normal.dot(u.v)*u.own.mass/450);if(actors[a.i]?.broken)continue}
 p.lerpVectors(u.old,p,hit.t);contact(u,normal,.0001,h,false,a.m.surfaceSound);continue
}
}
if(p.x+r<b.min.x||p.x-r>b.max.x||p.y+r<b.min.y||p.y-r>b.max.y||p.z+r<b.min.z||p.z-r>b.max.z)continue
let rotated=a.m.shape==='Box',q=localPoint
if(rotated){q.copy(p).sub(meshes[a.i].position).applyQuaternion(a.inv);facePoint.copy(q).clamp(vtmp.copy(a.half).negate(),a.half)}
else{q.copy(p);b.clampPoint(p,facePoint)}
norm.subVectors(q,facePoint);let dist=norm.length();if(dist>=r)continue
if(dist>.000001)norm.divideScalar(dist)
else{let best=Infinity,axis='y',sign=1
for(let k of ['x','y','z'])for(let s of [-1,1]){let sep=rotated?a.half[k]-s*q[k]:s>0?b.max[k]-q[k]:q[k]-b.min[k];if(sep<best){axis=k;sign=s;best=sep}}
norm.setScalar(0);norm[axis]=sign;dist=-best}
if(rotated)norm.applyQuaternion(a.q)
if(a.m.role==='Building'){strike9(actors[a.i],-norm.dot(u.v)*u.own.mass/450);if(actors[a.i]?.broken)continue}
contact(u,norm,r-dist,h,false,a.m.surfaceSound)}
}
function* integrate(s,h){let r=s.def
body32.tick(s,h)
if(s.obj.wind){s.dragN=windBalance(s);return}
equipment.pump(s,s===rig?keys:{},h)
rollStep(s.rollBars??=barsFor(s.beams),h)
for(let u of s.nodes){
let n=u.n;u.old.copy(u.p)
if(s.obj.sledMs)sledPulse(s,u,s.testTime||0,h)
if(n.hub&&!u.load){u.sx*=.94;u.sy*=.94;u.alpha*=.94;u.slip*=.94}if(!s.fixture)u.v.y-=9.81*h*(1+((s.bilge||0)+(s.tank||0)+1600*(s.machine?.soil||0))/s.mass);else loadBench(s,u,h);u.v.multiplyScalar(Math.max(.9,1-h*(.002+(s.d25&&s.skin.length?0:.61*r.drag*u.v.length()/s.mass))))
if(s.obj.sealed==='On')u.v.y+=h*s.buoyancy
if(earth.wet(g,u.p.x)&&u.p.y<wave(u.p.x,u.p.z)){u.v.z+=earth.current(g,u.p.x)*1.5*h;if(s.obj.sealed!=='On')u.v.y+=h*13;u.v.multiplyScalar(1-1.5*h)}
if(n.hub){
let brake=(s.braking?n.brake*(u.hydraulic26??1)*(s===rig&&!keys.Space?(pad.pedal??1):1):0)+(s.lock&&!n.turn?(s===rig&&!keys.ShiftLeft?pad.hand??1:1):0),powered=!!u.drive14&&u.active
u.flexDepth=P4.ringStep(u,h)
tireAir(u,clamp(Number(n.psi)||Number(r.psi)||32,5,80),h)
let I=.56*n.m*(n.r*(u.flat?.61:1))**2
if(powered&&s.braking&&s.mechanics14?.regen)u.omega=Math.sign(u.omega)*Math.max(0,Math.abs(u.omega)-s.mechanics14.regen*h/I)
let tc=r.tc&&Math.abs(u.slip)>.17&&u.load>0?.32:1
u.omega+=(powered?s.perWheel*u.drive14:0)*tc*h/I
if(s.obj.ramp)brake=clamp(((s.testTime||0)-.25)/s.obj.ramp,0,1)*n.brake
brake*=s.lab23?.brake??1
if(s.c26)crash26.brakeHeat(u,r.brake*brake,h)
if(r.abs&&!s.lock&&Math.abs(u.slip)>.2&&u.slip*u.v.dot(u.axis)<0&&s.speed>3)brake*=.14
u.omega=Math.sign(u.omega)*Math.max(0,Math.abs(u.omega)-(r.brake*brake+(u.bearingDrag26||0)+(powered&&!s.gas?24:1))*h/I)
u.omega=clamp(u.omega,-320,320);u.angle-=u.omega*h;u.load=0;u.squash=0;u.heat-=(u.heat-24)*h*(.012+s.speed*.0008)
}
if(!perf?.predict31)u.p.addScaledVector(u.v,h)}
perf?.predict31?.(s,h)
for(let b of s.beams){if(b.e.springKind==='Air'&&!b.broken)P4.airHeight(b,s===rig?Number(!!keys.PageUp)-Number(!!keys.PageDown):0,h)
b.lambda=0;b.previous=b.a.old.distanceTo(b.b.old)}
let solved31=perf?.solve?.(s,h)
if(solved31?.then)solved31=yield solved31
if(!solved31)for(let iter=0;iter<4;iter++)for(let b of s.beams){
if(b.broken)continue
let {a,b:v,e}=b;diff.subVectors(v.p,a.p);let length=diff.length();if(length<.000001)continue
diff.divideScalar(length)
let spring=e.type==='Spring',bump=spring&&(length<b.initial*.62||length>b.initial*1.29),k=sectionRate(b)*(spring?P4.springFactor(e,length,b.initial):1)*(bump?4:1)
let target=bump?(b.initial*(length<b.initial?.62:1.29)*.75+b.rest*.25):b.rest
if(spring&&a.n.layout==='Independent'){
 const delta=b.rest-length,limit=P4.travelLimit(a.n,b.initial,delta)
 k=sectionRate(b)*P4.springFactor(e,length,b.initial)
 target=b.rest
 if(limit!==delta){target-=limit*.9;k*=10}
}
if(s.r27&&spring){
 const stop=realism27.bump(s.r27,b,length)
 target=(k*target+stop*b.initial*.78)/(k+stop)
 k+=stop
}
let alpha=1/(k*h*h),gamma=e.c*Math.sqrt(1+(e.layers||0))*(spring&&length>b.previous?1.32:1)/(k*h)
let dis=diff.x*(v.p.x-v.old.x-a.p.x+a.old.x)+diff.y*(v.p.y-v.old.y-a.p.y+a.old.y)+diff.z*(v.p.z-v.old.z-a.p.z+a.old.z)
let change=-(length-target+alpha*b.lambda+gamma*dis)/((a.w+v.w)*(1+gamma)+alpha)
if(e.stroke){let max=(b.maxForce??(e.ramForce??80)*1000)*h*h;change=clamp(b.lambda+change,-max,max)-b.lambda}b.lambda+=change;a.p.addScaledVector(diff,-change*a.w);v.p.addScaledVector(diff,change*v.w)
}
for(const joint of s.twists)twistStep(joint,h)
body32.project(s,h);perf?.balance31?.(s,h)
if(s.fixture)readBench(s)
for(let u of s.nodes){u.v.subVectors(u.p,u.old).divideScalar(h).clampLength(0,110);collideNode(u,h)}
}
// Count excursion peaks once, when unloaded or reversed. Static loads do not age.
function cycleDamage(b,strain){
 const life=b.e.life??80
 if(!life||b.e.type==='Spring')return
 const ratio=strain/Math.max(.001,b.e.yieldAt),peak=b.cycle||0
 if(peak&&(ratio*peak<=0||Math.abs(ratio)<Math.abs(peak)*.35)){
  b.fatigue=Math.min(1,(b.fatigue||0)+Math.min(8,Math.abs(peak)**3)/life)
  b.cycle=0
 }
 if(Math.abs(ratio)>.5&&Math.abs(ratio)>Math.abs(b.cycle||0))b.cycle=ratio
}
function sectionRate(b){return (b.thickness32??1)*(b.seam32??1)*b.e.k*(1+(b.e.layers||0))*(1-(b.buckle||0))*(b.hardening25??1)*(b.column26??1)*(b.modulus26??1)*(b.sheet26??1)*(b.zone26??1)*(1-.18*(b.stress26||0))}
function soften(b){
 if(b.e.type!=='Crush')return
 const compression=clamp((1-b.rest/b.initial)/.45,0,1)
 b.buckle=Math.max(b.buckle||0,(b.e.collapse??.65)*compression)
}
function jointFailure(b){
 if(b.weld23&&Math.abs(b.force)+b.weld23.test>b.weld23.capacity)return 'Lab weld rupture'
 const e=b.e
 if(e.bolt>0){
  const capacity=Math.PI*e.bolt*e.bolt*.25*Math.max(1,Math.round(e.fasteners??1))*(e.gradeMPa??640)
  if(e.shear?Math.abs(b.force)>.58*capacity:b.force>capacity)return e.shear?'Bolt shear':'Bolt tension'
 }
 if(e.weld>0&&b.force>e.weld*(e.weldMPa??240))return 'Weld rupture'
}


function mixGrip(a,b,c,d,x,y,z,speed){
 const face=Math.max(0,x*(b.n.friction??.4)+y*(c.n.friction??.4)+z*(d.n.friction??.4))
 return Math.sqrt((a.n.friction??.4)*face)*(speed<.15?1.18:1)
}
function tearFailure(b,strain){
 if(b.e.tear>0&&strain>b.e.tear*(b.notched?.6:1))return 'Torn seam'
}
function spreadTear(s,b){
 for(const q of s.beams)if(q!==b&&q.e.tear&&(q.a===b.a||q.a===b.b||q.b===b.a||q.b===b.b))q.notched=true
}
// A hinge uses a shaft and the two most perpendicular neighboring arms.
function buildTwists(beams){
 const out=[]
 for(const b of beams)if(b.e.torsion){
  const axis=b.b.p.clone().sub(b.a.p).normalize()
  function arm(n,exclude){
   let best,size=1e-5
   for(const edge of beams){
    const u=edge.a===n?edge.b:edge.b===n?edge.a:null
    if(!u||u===exclude||edge===b)continue
    const area=u.p.clone().sub(n.p).cross(axis).lengthSq()
    if(area>size){size=area;best={edge,u}}
   }
   return best
  }
  const left=arm(b.a),right=arm(b.b,left?.u)
  if(!left||!right)continue
  const joint={b,left,right}
  twistStep(joint,0);out.push(joint)
 }
 return out
}
function twistStep(j,h){
 const {b,left,right}=j
 if(b.broken||left.edge.broken||right.edge.broken)return
 const a=b.a,d=b.b,c=left.u,e=right.u
 const axis=d.p.clone().sub(a.p),span=axis.length()
 if(span<.005)return
 axis.divideScalar(span)
 const r=c.p.clone().sub(a.p),q=e.p.clone().sub(a.p)
 const u=r.dot(axis)/span,v=q.dot(axis)/span
 r.addScaledVector(axis,-u*span);q.addScaledVector(axis,-v*span)
 if(Math.min(r.lengthSq(),q.lengthSq())<1e-5)return
 const angle=Math.atan2(axis.dot(r.clone().cross(q)),r.dot(q))
 j.rest??=angle
 if(!h)return
 const error=Math.atan2(Math.sin(angle-j.rest),Math.cos(angle-j.rest))
 b.twist=error
 const limit=(b.e.angleLimit??12)*rad
 if(Math.abs(error)>limit)j.rest+=.04*(error-Math.sign(error)*limit)
 const gc=axis.clone().cross(r).multiplyScalar(-1/r.lengthSq())
 const ge=axis.clone().cross(q).multiplyScalar(1/q.lengthSq())
 const ga=gc.clone().multiplyScalar(u-1).addScaledVector(ge,v-1)
 const gd=gc.clone().multiplyScalar(-u).addScaledVector(ge,-v)
 const terms=[[a,ga],[d,gd],[c,gc],[e,ge]]
 let inv=1/(h*h*b.e.torsion)
 for(const [n,g] of terms)inv+=n.w*g.lengthSq()
 for(const [n,g] of terms)n.p.addScaledVector(g,-error*n.w/inv)
}
function sweepBox(start,end,center,inv,half,r){
 const a=start.clone().sub(center).applyQuaternion(inv)
 const d=end.clone().sub(start).applyQuaternion(inv)
 let enter=0,exit=1,n=new V()
 for(const k of ['x','y','z']){
  const h=half[k]+r
  if(Math.abs(d[k])<1e-10){if(Math.abs(a[k])>h)return;continue}
  const t1=(-h-a[k])/d[k],t2=(h-a[k])/d[k]
  if(Math.min(t1,t2)>enter){enter=Math.min(t1,t2);n.setScalar(0);n[k]=-Math.sign(d[k])}
  exit=Math.min(exit,Math.max(t1,t2))
  if(enter>exit)return
 }
 if(enter>0)return {t:enter,n}
}
function sweepPair(a,b,r){
 const p=a.old.clone().sub(b.old),v=a.p.clone().sub(b.p).sub(p)
 const c=p.lengthSq()-r*r,k=p.dot(v),q=v.lengthSq(),disc=k*k-q*c
 if(c<=0||k>=0||disc<0||q<1e-14)return null
 const t=c/(-k+Math.sqrt(disc))
 return t<=1?t:null
}



function sledPulse(s,u,time,h){
 const duration=s.obj.sledMs*.001,t=time-.25
 if(t+h<=0||t>=duration)return
 if(!u.n.hub&&(s.hubs.length||u.n.y>Math.min(...s.def.nodes.map(n=>n.y))+.05))return
 const integral=x=>.5*(1-Math.cos(Math.PI*clamp(x/duration,0,1)))
 u.v.addScaledVector(s.forward,-s.obj.launch/3.6*(integral(t+h)-integral(t)))
}
function windBalance(s){
 const {yaw,speed}=s.obj.wind,dir=new V(Math.sin(yaw*rad),0,Math.cos(yaw*rad))
 s.windPa=.5*1.225*(speed/3.6)**2
 let force=0
 for(const f of s.def.faces){
  const a=s.nodes[f.a].p
  const normal=s.nodes[f.b].p.clone().sub(a).cross(s.nodes[f.c].p.clone().sub(a))
  const area=normal.length()*.5
  force+=s.windPa*area*Math.abs(normal.normalize().dot(dir))**3
 }
 return force
}
function clampBench(s){
 const ends=s.nodes.filter(u=>!u.n.hub)
 const min=Math.min(...ends.map(u=>u.n.z)),max=Math.max(...ends.map(u=>u.n.z))
 const front=ends.filter(u=>u.n.z<min+(max-min)*.2).sort((a,b)=>a.n.x-b.n.x)
 const fixed=ends.filter(u=>u.n.z>max-(max-min)*.2).map(u=>({u,origin:u.p.clone()}))
 const left=front[0],right=front.at(-1)
 if(fixed.length<2||!left||right.p.x-left.p.x<.1)return null
 const angle=()=>Math.atan2(right.p.y-left.p.y,right.p.x-left.p.x)
 return {fixed,left,right,angle,base:angle(),force:s.obj.benchNm/(right.p.x-left.p.x)}
}
function loadBench(s,u,h){
 const f=s.fixture
 u.v.multiplyScalar(1-4*h)
 if(u===f.left||u===f.right)u.v.y+=(u===f.left?-1:1)*f.force*h*u.w
}
function readBench(s){
 const f=s.fixture
 for(const p of f.fixed)p.u.p.copy(p.origin)
 s.twistDeg=(f.angle()-f.base)/rad
}
function traceLoad(car){
 let i=car.probe??-1
 if(i<0){
  let max=-1
  for(const [j,b] of car.beams.entries()){
   const ratio=(b.peak||0)/b.e.limit
   if(ratio>max){max=ratio;i=j}
  }
 }
 const b=car.beams[i]
 if(!b)return
 if(i!==car.traceId){car.trace=[];car.traceId=i}
 const force=b.broken?0:(b.force||0)
 car.trace.push([force/1000,force/((b.e.area||120)*(1+(b.e.layers||0)))])
 if(car.trace.length>240)car.trace.shift()
}
function damageFraction(b){
 if(b.broken)return 1
 const set=b.e.stroke?0:Math.abs(b.rest/b.initial-1)/Math.max(.01,b.e.limit)
 return clamp(Math.max(set,b.buckle||0,b.fatigue||0),0,.96)
}
let tape=[],tapeLimit=720
function resetTape(){tape=[];tapeLimit=720}
function recordTape(){
 const cars=fleet.map(s=>{
  const p=new Float32Array(s.nodes.length*3)
  s.nodes.forEach((n,i)=>n.p.toArray(p,i*3))
  const failed=Uint8Array.from(s.beams,b=>b.broken?1:0)
  return {p,failed,center:s.mesh.position.clone(),q:s.rotation.clone()}
 })
 if(!tape.length)tapeLimit=Math.min(720,Math.max(2,Math.floor(24000000/Math.max(1,cars.reduce((sum,c)=>sum+c.p.byteLength+c.failed.byteLength+128,0)))))
 tape.push({time:elapsed,cars})
 if(tape.length>tapeLimit)tape.shift()
}
function originalOverlay(frame,s){
 const p=new Float32Array(frame.p.length)
 let peak=0
 s.nodes.forEach((u,i)=>{
  const pos=new V().copy(u.n).sub(s.center).applyQuaternion(frame.q).add(frame.center)
  peak=Math.max(peak,pos.distanceTo(new V().fromArray(frame.p,i*3)))
  pos.toArray(p,i*3)
 })
 return {p,peak,failed:new Uint8Array(s.beams.length)}
}
function loadCurve(e,length,end){
 const samples=[]
 for(let i=0;i<=100;i++){
  const strain=end*i/100,force=sectionRate({e})*length*strain
  const reason=jointFailure({e,force})||tearFailure({e},strain)||(Math.abs(strain)>e.limit?'Overload':'')
  samples.push({strain,force,reason,yielded:Math.abs(strain)>e.yieldAt})
  if(reason)break
 }
 return samples
}
function crashReport(){
 return {scenario:g.scenario||g.title,seconds:elapsed,vehicles:fleet.map(s=>({
  name:s.obj.name,launchKmh:s.obj.launch,peakImpactMps:s.impact,permanentStrain:s.damage,
  tireFriction:s.friction?Object.values(s.friction):undefined,looseNodes:s.detached,dragN:s.dragN,twistDegrees:s.twistDeg,
  failures:s.beams.flatMap((b,i)=>b.broken?[{beam:i,ends:[b.e.a,b.e.b],seconds:b.failedAt,cause:b.reason,peakStrain:b.peak}]:[])
 }))}
}
// Terrain is linear between grid and diagonal crossings. Stop just inside contact.
function terrainCrossing(a,b,r,cell,heightAt){
 const gaps=t=>a.y+(b.y-a.y)*t-r-heightAt(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)
 let before=gaps(0),last=0
 if(before<=0)return
 const times=[1]
 function cuts(start,end){
  if(!Number.isFinite(start+end)||cell<=0)return
  for(let k=Math.floor(Math.min(start,end)/cell)+1,i=0;i<512&&k*cell<Math.max(start,end);k++,i++)times.push((k*cell-start)/(end-start))
 }
 cuts(a.x,b.x);cuts(a.z,b.z);cuts(a.x-a.z,b.x-b.z)
 for(const t of times.sort((a,b)=>a-b)){
  const after=gaps(t)
  if(after<0)return Number.isFinite(before)?last+(t-last)*Math.min(1,before/(before-after)+.001):t
  before=after;last=t
 }
}
// Relative endpoint motion bounds the fastest possible approach to a convex feature.
function surfaceTOI(u,a,b,c,r){
 const vel=u.p.clone().sub(u.old)
 const speed=Math.sqrt(Math.max(...(c?[a,b,c]:[a,b]).map(n=>n.p.clone().sub(n.old).sub(vel).lengthSq())))
 if(speed<.5*r)return
 const point=new V(),closest=new V(),tri=new T.Triangle(),line=new T.Line3(tri.a,tri.b),w=new V()
 let t=0
 for(let j=0;j<16&&t<=1;j++){
  point.lerpVectors(u.old,u.p,t)
  tri.a.lerpVectors(a.old,a.p,t);tri.b.lerpVectors(b.old,b.p,t)
  if(c){
   tri.c.lerpVectors(c.old,c.p,t)
   tri.closestPointToPoint(point,closest)
   if(!tri.getBarycoord(closest,w))return
  }else{
   const f=line.closestPointToPointParameter(point,true)
   if(!Number.isFinite(f))return
   line.at(f,closest);w.set(1-f,f,0)
  }
  const distance=point.sub(closest).length()
  if(distance<=r+1e-6){
   if(t>0&&distance>1e-9)return {t,w,n:point.divideScalar(distance)}
   return
  }
  t+=(distance-r)/speed
 }
}
function sweepSurface(u,a,b,c,r){
 const hit=surfaceTOI(u,a,b,c,r)
 if(!hit)return false
 const {n,w}=hit
 const terms=[[u,1],[a,-w.x],[b,-w.y]]
 if(c)terms.push([c,-w.z])
 // Project only normal overshoot. Preserve tangential travel and center of mass.
 let gap=0,inv=0
 for(const [body,f] of terms){gap+=f*body.p.dot(n);inv+=f*f*body.w}
 if(gap>=r||inv<=0)return false
 for(const [body,f] of terms)body.p.addScaledVector(n,(r-gap)*f*body.w/inv)
 deltaHit.copy(n).multiplyScalar(r-1e-7)
 repel(u,a,b,c||b,w.x,w.y,w.z,r)
 return true
}
function yieldFrame(s,dt,sub,h){
for(let b of s.beams){
if(b.broken)continue
let l=b.a.p.distanceTo(b.b.p),strain=l/b.rest-1;b.strain=strain
let absolute=Math.abs(l/(b.e.stroke?b.rest:b.initial)-1);cycleDamage(b,strain);b.force=-b.lambda/(h*h);if(s.c26){crash26.column(s.c26,b,strain,h);crash26.foldZone(s.c26,b,strain,h)};const failed=b.failure25||jointFailure(b)||tearFailure(b,strain)
b.peak=Math.max(b.peak||0,absolute,Math.abs(strain));if(failed||b.fatigue>=1||absolute>b.e.limit||Math.abs(strain)>b.e.limit*1.1){perf?.rupture31?.(b,l);if(s.body32)for(const fn of s.body32.breaks)fn(b,l);b.reason=failed||(b.fatigue>=1?"Fatigue":"Overload");b.broken=true;b.failedAt=elapsed-dt+h*(sub+1);if(failed==="Torn seam")spreadTear(s,b);s.fresh=true;s.broken.add(edgeId(b.e.a,b.e.b));continue}
if(Math.abs(strain)>(b.yield26??b.e.yieldAt)&&b.e.type!=='Spring'&&!b.e.stroke){
if(s.d25){dynamics25.plastic(s.d25,b,l,h);soften(b);continue}
let yieldLength=l/(1+Math.sign(strain)*b.e.yieldAt)
b.rest=clamp(b.rest+(yieldLength-b.rest)*.135,b.initial*.25,b.initial*1.85)
soften(b);s.damage=Math.max(s.damage,Math.abs(b.rest/b.initial-1))}
}
}
function nodeHud(){
dynamics25.hud(rig);crash26.hud(rig);realism27.hud(rig)
inspectStress()
let s=rig
$('crashHUD').hidden=false
$('readout').textContent=Math.round(s.impact*3.6)+' km/h peak hit · '+s.broken.size+' failed beams · '+s.detached+' loose nodes'
$('frameMode').textContent=showBeams?'B · Panels':'B · Stress'
$('sideView').textContent=inspectCar?'C · Chase':'C · Inspect'
$('slowTime').textContent=slow?'T · ¼ speed':'T · Slow motion'
}


let pausedRig=false
function pauseRig(){
if(!rig)return
pausedRig=!pausedRig
if(pausedRig)showBeams=true
}
click('pauseRig',()=>{$('pauseRig').blur();pauseRig()})
click('tickRig',()=>{$('tickRig').blur();if(pausedRig&&rig)step(1/120)})
$('probe').onchange=e=>{if(rig)rig.probe=+e.target.value;e.target.blur()}
function prepareProbe(){
let menu=$('probe');menu.replaceChildren(new Option('Most stressed beam','-1'))
rig.probe=-1
for(let [i,{e}] of rig.beams.entries())menu.add(new Option('#'+i+'  '+e.type+'  '+e.a+' — '+e.b,i))
}
click('heatMap',()=>{if(rig)rig.heatMap=!rig.heatMap})
let tapeTimer,tapePaused
click('openTape',()=>{
 if(!tape.length)return
 tapePaused=pausedRig;pausedRig=true
 $('tapeFrame').max=tape.length-1;$('tapeFrame').value=tape.length-1
 $('tapeDialog').showModal();drawTape()
})
function stopTape(){clearInterval(tapeTimer);tapeTimer=null;$('tapeGo').textContent='Play ¼×'}
$('tapeDialog').onclose=()=>{stopTape();pausedRig=tapePaused}
click('closeTape',()=>$('tapeDialog').close())
function tapeStep(delta){
 $('tapeFrame').value=clamp(+$('tapeFrame').value+delta,0,tape.length-1)
 drawTape()
}
click('tapeBack',()=>{stopTape();tapeStep(-1)})
click('tapeForward',()=>{stopTape();tapeStep(1)})
$('tapeFrame').oninput=()=>{stopTape();drawTape()}
$('tapeAxis').onchange=drawTape;$('compareTape').onchange=drawTape
click('tapeGo',()=>{
 if(tapeTimer)return stopTape()
 if(+$('tapeFrame').value>=tape.length-1)$('tapeFrame').value=0
 $('tapeGo').textContent='Pause'
 tapeTimer=setInterval(()=>{tapeStep(1);if(+$('tapeFrame').value>=tape.length-1)stopTape()},1000/30)
})
function drawTape(){
 const frame=tape[+$('tapeFrame').value],ctx=$('tapeView').getContext('2d')
 const [x,y]=[[2,1],[0,2],[0,1]][$('tapeAxis').selectedIndex]
 const drawings=frame.cars.map((data,i)=>({data,rig:fleet[i],color:['#73efd0','#ffac64','#88b9ff'][i%3]}))
 $('tapeTime').textContent=frame.time.toFixed(3)+' s · '+(+$('tapeFrame').value+1)+' / '+tape.length+' frames · 120 Hz'
 if($('compareTape').checked){
  const overlay=originalOverlay(frame.cars[driverIndex],rig)
  drawings.unshift({data:overlay,rig,color:'#c2d2e580'})
  $('tapeTime').textContent+=' · Driver peak displacement '+(overlay.peak*100).toFixed(1)+' cm'
 }
 let X=[],Y=[]
 for(const {data} of drawings)for(let i=0;i<data.p.length;i+=3){X.push(data.p[i+x]);Y.push(data.p[i+y])}
 const l=Math.min(...X),r=Math.max(...X),d=Math.min(...Y),u=Math.max(...Y)
 const scale=Math.min(840/Math.max(4,r-l),340/Math.max(2,u-d))
 ctx.clearRect(0,0,900,390);ctx.lineWidth=1.5
 for(const {data,rig,color} of drawings){
  const point=i=>[450+scale*(data.p[i*3+x]-(l+r)/2),195-scale*((d+u)/2-data.p[i*3+y])*-1]
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.beginPath()
  rig.beams.forEach((b,i)=>{if(!data.failed[i]){ctx.moveTo(...point(b.e.a));ctx.lineTo(...point(b.e.b))}})
  ctx.stroke()
  rig.nodes.forEach((n,i)=>ctx.fillRect(...point(i),3,3))
 }
}
function drawLoads(car){
 $('heatMap').classList.toggle('active',!!car.heatMap)
 $('heatKey').hidden=!car.heatMap
 const el=$('loads'),ctx=el.getContext('2d'),data=car.trace||[]
 ctx.fillStyle='#101722';ctx.fillRect(0,0,300,112)
 ctx.font='12px Consolas'
 if(data.length===0)return
 for(let j=0;j<2;j++){
  const y=34+j*54,peak=Math.max(.01,...data.map(d=>Math.abs(d[j])))
  ctx.fillStyle=ctx.strokeStyle=j?'#ffb863':'#77efd2'
  ctx.fillText((j?'Stress ':'Force ')+data.at(-1)[j].toFixed(2)+(j?' MPa':' kN')+' · ±'+peak.toFixed(1),6,y-20)
  ctx.fillRect(0,y,300,.5);ctx.beginPath()
  data.forEach((d,i)=>ctx.lineTo(297-(data.length-1-i)*1.22,y-16*d[j]/peak));ctx.stroke()
 }
}
function inspectStress(){
$('pauseRig').textContent=pausedRig?'P · Resume':'P · Pause'
$('tickRig').hidden=!pausedRig
$('probeWrap').hidden=!showBeams
if(!showBeams)return
let pick=rig.probe
if(pick<0){let max=-1;for(let [i,b] of rig.beams.entries()){let ratio=(b.peak||0)/b.e.limit;if(ratio>max){max=ratio;pick=i}}}
rig.highlight=pick
let b=rig.beams[pick]
drawLoads(rig);if(!b){$('probeData').textContent='No beams';return}
let state=b.broken?(b.reason||'Broken')+' at '+b.failedAt.toFixed(3)+' s':Math.abs(b.rest/b.initial-1)>.001?'Yielded':'Elastic'
$('probeData').textContent='#'+pick+'  '+b.e.type+'  '+b.e.a+'—'+b.e.b+'   ·   '+state+'\nPeak '+(100*(b.peak||0)).toFixed(1)+'%   /   limit '+(100*b.e.limit).toFixed(1)+'%\nFatigue '+((b.fatigue||0)*100).toFixed(1)+'%\nAxial '+(b.force||0).toFixed(0)+' N\nTwist '+((b.twist||0)/rad).toFixed(1)+'°\nRest '+b.initial.toFixed(3)+' → '+b.rest.toFixed(3)+' m\nHub loads (kN)   '+rig.hubs.map(u=>(u.load/1000).toFixed(1)).join('   ')
}

const lab=$('lab'),board=$('board'),ctxLab=board.getContext('2d')
let plan,original,tool='Select',pick=[],chosen=null,gesture=null,backups=[],ahead=[],projection='Side',zoom=1,pan=[0,0],az=.8,el=.42,framePts=[],factorLab=100,centerLab=[0,0],axes=[],dirtyLab=false
function beginLab(){
original=g.objects[idx]?.rig?idx:g.objects.findIndex(o=>o.rig&&o.role==='Player')
plan=original>=0?structuredClone(g.objects[original].rig):demoRig()
dirtyLab=false;backups=[];ahead=[];lab.showModal();resetLab()
}
function resetLab(){pick=[];chosen=null;gesture=null;zoom=1;pan=[0,0];$('rigName').value=plan.name;$('tip').textContent='';setTool('Select');renderFields();paintLab()}
function saveLab(){backups.push(structuredClone(plan));ahead=[];dirtyLab=true}
function rewindLab(a,b){if(!a.length)return;b.push(plan);plan=a.pop();dirtyLab=true;resetLab()}
function setTool(t){
pick=[];tool=t
for(let b of $('toolsLab').children)b.classList.toggle('active',b.textContent===t)
$('how').textContent=({Select:'Click a node, tube or panel. Drag nodes in an orthographic view.',Node:'Click the grid to add a node at the depth shown. Use the inspector for exact coordinates.',Beam:'Click two nodes. Choose the beam class beside the tool buttons.',Panel:'Click three nodes to skin a triangle. Missing edge beams are added.',Wheel:'Click a node to convert it into a wheel hub. Connect arms and a spring to support it.',Erase:'Click a part to remove it. Erasing a node also removes its links.'})[t]
paintLab()
}
for(let t of ['Select','Node','Beam','Panel','Wheel','Erase'])button($('toolsLab'),t,()=>setTool(t))
function labNotice(s){$('tip').textContent=s}
function pickEntity(kind,i){chosen={kind,i};$('labList').value=kind+':'+i;renderFields();paintLab()}
function addLink(a,b,kind){
if(a===b||plan.beams.some(q=>edgeId(q.a,q.b)===edgeId(a,b)))return false
plan.beams.push(link(a,b,kind));return true
}
function eraseEntity(){
if(!chosen)return
let {kind,i}=chosen;saveLab();plan[kind].splice(i,1)
if(kind==='nodes'&&plan.binding?.ids){
 plan.binding.ids=plan.binding.ids.filter(j=>j!==i).map(j=>j>i?j-1:j)
 if(!plan.binding.ids.length)delete plan.binding
}
if(kind==='nodes')for(let list of ['beams','faces']){
let ids=list==='beams'?['a','b']:['a','b','c']
plan[list]=plan[list].filter(e=>!ids.some(k=>e[k]===i))
for(let q of plan[list])for(let k of ids)if(q[k]>i)q[k]--}
chosen=null;pick=[];renderFields();paintLab()
}
function spec(parent,obj,key,label,type='number',min=-20,max=20,step='any'){
let l=elem('label',parent,label),n=elem(Array.isArray(type)?'select':'input',l)
if(Array.isArray(type))for(let c of type)n.add(new Option(c,c))
else n.type=type
n.dataset.rig=key
if(type==='checkbox')n.checked=obj[key];else n.value=obj[key]
if(type==='number'){n.min=min;n.max=max;n.step=step}
n.onchange=()=>{
let value=type==='number'?clamp(Number(n.value),min,max):type==='checkbox'?n.checked:n.value
if(step===1)value=Math.round(value)
saveLab()
if(key==='type')Object.assign(obj,link(obj.a,obj.b,value))
else obj[key]=value
renderFields();paintLab()
}
return n
}
function renderFields(){
let p=$('labProps');p.replaceChildren()
let menu=$('labList');menu.replaceChildren(new Option('Powertrain & tires','drive'))
for(let [i,n] of plan.nodes.entries())menu.add(new Option((n.hub?'Wheel ':'Node ')+i+'   ·   '+n.m+' kg','nodes:'+i))
for(let [i,q] of plan.beams.entries())menu.add(new Option(q.type+' '+i+'   ·   '+q.a+' — '+q.b,'beams:'+i))
for(let [i,q] of plan.faces.entries())menu.add(new Option('Panel '+i+'   ·   '+[q.a,q.b,q.c].join(' / '),'faces:'+i))
let obj=chosen?plan[chosen.kind][chosen.i]:plan
menu.value=chosen?chosen.kind+':'+chosen.i:'drive'
let list=(...xs)=>xs.forEach(a=>spec(p,obj,...a))
let num=(k,l,min,max)=>[k,l,'number',min,max]
if(!chosen){
elem('h3',p,'Engine · '+litres(plan).toFixed(3)+' L')
plan.customCurve??=false
list(['customCurve','Custom torque curve','checkbox'])
plan.flow??=75;plan.relief??=180
list(num('flow','Pump · L/min',0,800),num('relief','Relief · bar',1,500))
plan.differential??='Open'
list(['differential','Axle differential',differentials])
plan.induction??='Natural'
list(['induction','Induction',induction])
for(const [key,label,min,max,value,step] of dimensions){
 if(key==='spoolTime'&&plan.induction!=='Turbo'||key==='boostLimit'&&plan.induction==='Natural')continue
 plan[key]??=value
 spec(p,plan,key,label,'number',min,max,step)
}
elem('p',p,'Reference torque uses a 2.0 L engine at 10:1 compression.')
plan.compound??='Street';plan.self??=true;list(['self','Self-collision','checkbox'],['compound','Tire compound',['Street','Sport','All terrain','Commercial']],num('torque','Reference torque · Nm',0,5000),['ratios','Gear ratios','text'],num('final','Final drive',.1,10),num('steer','Steering lock · °',0,55),num('brake','Brake torque · Nm',0,8000),num('mu','Dry friction',.05,3),num('psi','Pressure · psi',5,80),num('drag','Drag area · m²',.01,8),['auto','Automatic','checkbox'],['abs','ABS','checkbox'],['tc','Traction control','checkbox'])
}else{
elem('h3',p,menu.selectedOptions[0].textContent)
if(chosen.kind==='nodes'){
list(['x','X · right'],['y','Y · up'],['z','Z · rear'],num('m','Mass · kg',.5,5000),num('r',obj.hub?'Tire radius · m':'Contact radius · m',.01,2))
if(obj.hub&&obj.layout==='Independent'){
 obj.bump??=.2;obj.droop??=.15;obj.gain??=0
 list(num('bump','Bump travel · m',.01,.6),num('droop','Droop travel · m',.01,.6),num('gain','Camber gain · °/m',-60,60))
}
if(obj.bar!=null)list(num('bar','Axle anti-roll · N/m',0,100000))
obj.friction??=.4;list(num('friction','Component friction',0,2))
let toggle=spec(p,obj,'hub','Wheel hub','checkbox')
toggle.onchange=()=>{saveLab();obj.hub=toggle.checked;obj.r=obj.hub?.37:.065;renderFields();paintLab()}
if(obj.hub){
 button(p,'Design tread',()=>P4.designer(obj,pattern=>{saveLab();obj.pattern=pattern;renderFields();paintLab()}))
 obj.film??=4;list(num('film','Rain test film · mm',0,15))
 obj.caster??=0;obj.kpi??=0;obj.scrub??=0
 list(num('caster','Caster · °',-15,25),num('kpi','Kingpin inclination · °',-20,35),num('scrub','Scrub radius · mm',-150,150))
 obj.sidewall??=54250;list(num('sidewall','Sidewall · N/m',10000,200000));obj.psi??=0;obj.toe??=0;list(num('psi','PSI · 0 inherits',0,80),num('toe','Toe-in · °',-6,6))}if(obj.hub)list(num('width','Tire width · m',.03,1.5),['drive','Driven','checkbox'],['turn','Steered','checkbox'],num('brake','Brake multiplier',0,2))
button(p,'Mirror across X',()=>{if(Math.abs(obj.x)<.001)return labNotice('This node is on the centerline.');saveLab();let copy={...obj,x:-obj.x};pickEntity('nodes',plan.nodes.push(copy)-1)})
}else if(chosen.kind==='beams'){
let dist=new V().copy(plan.nodes[obj.a]).distanceTo(plan.nodes[obj.b]);elem('p',p,'Span '+dist.toFixed(3)+' m • Rest '+(dist*obj.pre).toFixed(3)+' m')
list(['type','Preset • resets rates',Object.keys(types)],num('k','Stiffness · N/m',10,20000000),num('c','Damping · N·s/m',0,60000),num('yieldAt','Yield strain · 0.05 = 5%',.001,1.9),num('limit','Break strain',.002,2),num('pre','Rest length multiplier',.2,1.8))
obj.life??=80;list(num('life','Fatigue cycles at yield · 0 off',0,100000))
obj.layers??=0;list(num('layers','Extra section layers',0,6))
obj.collapse??=.65;list(num('collapse','Crush softening fraction',0,0.95))
obj.weld??=0;list(num('weld','Weld area · mm² (0 off)',0,10000))
obj.weldMPa??=240;list(num('weldMPa','Weld strength · MPa',0,2000))
obj.bolt??=0;list(num('bolt','Bolt diameter · mm (0 off)',0,100))
obj.fasteners??=1;list(num('fasteners','Bolt count',0,100))
obj.gradeMPa??=640;list(num('gradeMPa','Bolt strength · MPa',0,2000))
list(['shear','Bolt in shear','checkbox'])
if(obj.type==='Spring'){
 obj.springKind??='Coil'
 list(['springKind','Spring type',['Coil','Leaf','Air']])
 if(obj.springKind==='Air'){
  obj.ride??=1;obj.airBar??=5
  list(num('ride','Ride ratio · PageDown / PageUp',.75,1.25),num('airBar','Bag pressure · bar',1,12))
 }
 if(obj.springKind==='Leaf'){obj.leaves??=4;list(num('leaves','Leaves per pack',1,12))}
}
obj.stroke??=0;list(num('stroke','Hydraulic travel ± m · U / I',0,3))
obj.ramSpeed??=0.25;list(num('ramSpeed','Ram speed · m/s',0,5))
obj.boreMM??=80;obj.rodMM??=40;obj.valve??=0
list(num('boreMM','Cylinder bore · mm',10,300),num('rodMM','Rod · mm',1,250),['valve','Valve 0 U/I · 1 O/L · 2 [/] · 3 ,//','number',0,3,1])
obj.ramForce??=80;list(num('ramForce','Ram limit · kN',0,2000))
obj.tear??=0;list(num('tear','Seam tensile strain · 0 off',0,2))
obj.torsion??=0;list(num('torsion','Twist rigidity · Nm/rad',0,200000))
obj.angleLimit??=12;list(num('angleLimit','Twist yield · degrees',0,180))
obj.area??=120;list(num('area','Base area · mm²',0,100000))
}else list(['color','Paint','color'])
button(p,'Delete selected',eraseEntity)
}
}
function paintLab(){
if(!lab.open||!plan)return
let w=board.clientWidth,h=board.clientHeight,dpr=Math.min(2,devicePixelRatio)
board.width=w*dpr;board.height=h*dpr
let c=ctxLab;c.scale(dpr,dpr);c.fillStyle='#10161f';c.fillRect(0,0,w,h)
let side=projection==='Side',top=projection==='Top',iso=projection==='Orbit'
axes=side?['z','y','x']:top?['x','z','y']:['x','y','z']
let scale=factorLab=Math.min(w/5.7,h/3.7)*zoom,cx=w*.5+pan[0],cy=h*(top?.5:.64)+pan[1];centerLab=[cx,cy]
function pr(q){
if(iso){let a=q.x*Math.cos(az)-q.z*Math.sin(az),b=q.x*Math.sin(az)+q.z*Math.cos(az)
return [cx+a*scale,cy+(-q.y*Math.cos(el)+b*Math.sin(el))*scale,b]}
return [cx+q[axes[0]]*scale,cy+q[axes[1]]*scale*(top?1:-1),q[axes[2]]]}
let depth=+$('slice').value||0
function line(a,b,color,size=1){c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
for(let j=-80;j<=80;j++){
let k=j*.25,clr=j===0?'#4d6475':j%4?'#1b2431':'#293749'
if(iso){line(pr({x:k,y:0,z:-20}),pr({x:k,y:0,z:20}),clr);line(pr({x:-20,y:0,z:k}),pr({x:20,y:0,z:k}),clr)}
else{line([cx+k*scale,0],[cx+k*scale,h],clr);line([0,cy+k*scale],[w,cy+k*scale],clr)}}
framePts=plan.nodes.map(pr)
let sorted=plan.nodes.map((_,i)=>i).sort((a,b)=>Math.abs(framePts[b][2]-depth)-Math.abs(framePts[a][2]-depth))
let match=(kind,i)=>chosen?.kind===kind&&chosen.i===i
if($('skins').checked)plan.faces.forEach((f,i)=>{
c.beginPath();for(let k of [f.a,f.b,f.c])c.lineTo(...framePts[k].slice(0,2));c.fillStyle=match('faces',i)?'#fff7':f.color+'52';c.fill()})
plan.beams.forEach((e,i)=>{
let on=match('beams',i);c.globalAlpha=on||iso||Math.min(Math.abs(framePts[e.a][2]-depth),Math.abs(framePts[e.b][2]-depth))<.04?.9:.38
line(framePts[e.a],framePts[e.b],on?'#fff':swatches[e.type],on?5:e.type==='Spring'?4:2)})
c.globalAlpha=1
for(let i of sorted){let n=plan.nodes[i],[x,y,z]=framePts[i],on=match('nodes',i)||pick.includes(i)
if(n.hub){c.strokeStyle=on?'#ffdc77':'#70bedc';c.lineWidth=2;c.beginPath();c.ellipse(x,y,scale*(side||iso?n.r:n.width/2),scale*n.r,0,0,7);c.stroke()}
c.beginPath();c.arc(x,y,on?8:5,0,7);c.fillStyle=on?'#ffbd55':n.hub?'#56e2ed':'#c8dbe8';c.fill();c.strokeStyle='#10151e';c.lineWidth=1.5;c.stroke()
if($('nums').checked||on){c.fillStyle=on?'#ffdd9e':'#deedf9';c.font='11px Consolas';c.fillText(i,x+7,y-6)}}
let mass=plan.nodes.reduce((a,q)=>a+q.m,0)
if(mass){
let com=plan.nodes.reduce((a,q)=>a.addScaledVector(q,q.m/mass),new V()),[x,y]=pr(com);line([x-9,y],[x+9,y],'#ff6489',2);line([x,y-9],[x,y+9],'#ff6489',2)}
c.fillStyle='#98b1c3';c.font='12px Segoe UI';c.fillText(iso?'Drag to orbit • Wheel to zoom':axes[0].toUpperCase()+' →    '+axes[1].toUpperCase()+(top?' ↓':' ↑')+'    •    '+axes[2].toUpperCase()+' depth '+depth+' m    •    0.25 m grid',13,22)
$('counts').textContent=plan.nodes.length+' nodes   /   '+plan.beams.length+' beams   /   '+plan.faces.length+' panels   /   '+mass.toFixed(1)+' kg'
}
function hitLab(x,y){
let i=-1,best=14
for(let [k,p] of framePts.entries()){let d=Math.hypot(x-p[0],y-p[1])+Math.min(3,Math.abs(p[2]-(+$('slice').value||0)));if(d<best){i=k;best=d}}
if(i>=0)return {kind:'nodes',i}
best=7
for(let [k,e] of plan.beams.entries()){
let [ax,ay]=framePts[e.a],[bx,by]=framePts[e.b],dx=bx-ax,dy=by-ay
let t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-ax-t*dx,y-ay-t*dy)
if(d<best){i=k;best=d}}
if(i>=0)return {kind:'beams',i}
if($('skins').checked)for(let [k,f] of plan.faces.entries()){
let [a,b,c]=[f.a,f.b,f.c].map(j=>framePts[j]),cross=(u,v)=>(x-u[0])*(v[1]-u[1])-(y-u[1])*(v[0]-u[0])
let z=[cross(a,b),cross(b,c),cross(c,a)];if(z.some(v=>Math.abs(v)>.1)&&(Math.max(...z)<=0||Math.min(...z)>=0))return {kind:'faces',i:k}}
}
function coordinates(x,y){
let s=+$('snapLab').value||.001,snap=v=>+clamp(Math.round(v/s)*s,-20,20).toFixed(4)
return {[axes[0]]:snap((x-centerLab[0])/factorLab),[axes[1]]:snap((y-centerLab[1])/factorLab*(projection==='Top'?1:-1)),[axes[2]]:clamp(+$('slice').value||0,-20,20)}
}
board.oncontextmenu=e=>e.preventDefault()
board.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-.001*e.deltaY),.18,8);paintLab()}
board.onpointerdown=e=>{
let x=e.offsetX,y=e.offsetY,hit=hitLab(x,y),i=hit?.i
board.setPointerCapture(e.pointerId);gesture={x,y,az,el,pan:[...pan]};labNotice('')
if(e.button||e.altKey){gesture.panOnly=true;return}
if(tool==='Node'){
if(projection==='Orbit')return labNotice('Choose Side, Front or Top to place a node.')
let p=coordinates(x,y)
if(plan.nodes.some(q=>new V().copy(q).distanceTo(p)<.015))return labNotice('A node already occupies that position.')
saveLab();pickEntity('nodes',plan.nodes.push(point(p.x,p.y,p.z))-1);return}
if(!hit)return
if(tool==='Select'||tool==='Erase'){
pickEntity(hit.kind,i);if(tool==='Erase')eraseEntity()
else if(hit.kind==='nodes'&&projection!=='Orbit')gesture.move=i
return}
if(hit.kind!=='nodes')return
if(tool==='Wheel'){saveLab();Object.assign(plan.nodes[i],{hub:true,r:.37,drive:true,turn:plan.nodes[i].z<0});pickEntity('nodes',i);return}
if(pick.includes(i)){pick=[];paintLab();return}
pick.push(i)
if(tool==='Beam'&&pick.length===2){
let [a,b]=pick;pick=[];saveLab()
if(addLink(a,b,$('classLab').value))pickEntity('beams',plan.beams.length-1);else labNotice('Already connected.')}
if(tool==='Panel'&&pick.length===3){
let [a,b,c]=pick;pick=[];saveLab();for(let [x,y] of [[a,b],[b,c],[c,a]])addLink(x,y,'Brace')
pickEntity('faces',plan.faces.push({a,b,c,color:$('panelTint').value})-1)}
paintLab()
}
board.onpointermove=e=>{
if(!gesture||!e.buttons)return
let dx=e.offsetX-gesture.x,dy=e.offsetY-gesture.y
if(gesture.panOnly||gesture.move===undefined&&projection!=='Orbit')pan=[gesture.pan[0]+dx,gesture.pan[1]+dy]
else if(projection==='Orbit'){az=gesture.az-dx*.009;el=clamp(gesture.el+dy*.009,-1.5,1.5)}
else if(Math.hypot(dx,dy)>3||gesture.edited){
if(!gesture.edited)saveLab();gesture.edited=true
let q=coordinates(e.offsetX,e.offsetY);delete q[axes[2]];Object.assign(plan.nodes[gesture.move],q)}
paintLab()}
board.onlostpointercapture=board.onpointerup=()=>{if(gesture?.edited)renderFields();gesture=null}
$('labList').onchange=e=>{let [kind,i]=e.target.value.split(':');chosen=kind==='drive'?null:{kind,i:+i};renderFields();paintLab()}
$('rigName').onchange=e=>{saveLab();plan.name=e.target.value||'Vehicle'}
$('viewLab').onchange=e=>{projection=e.target.value;pan=[0,0];paintLab()}
for(let id of ['slice','skins','nums'])$(id).oninput=paintLab
new ResizeObserver(paintLab).observe(board)
click('newRig',()=>{saveLab();$('viewLab').value=projection='Side';plan=blankRig();resetLab();setTool('Node')})
click('presetRig',()=>{saveLab();plan=demoRig();resetLab()})
click('undoRig',()=>rewindLab(backups,ahead));click('redoRig',()=>rewindLab(ahead,backups))
click('powerRig',()=>{chosen=null;renderFields();paintLab()})
click('saveRig',()=>{let a=document.createElement('a');a.download=plan.name+'.rig.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(plan)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
click('loadRig',()=>$('rigFile').click())
$('rigFile').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());rigCheck(data,false);if(data.binding)await loadBoundMesh(data.binding.src);saveLab();plan=data;resetLab()}catch(err){labNotice(err.message)}e.target.value=''}
let referenceMass=null
function showMass(){
 $('massReport').textContent=workshop.scaleReadout(plan,$('unitMass').value,referenceMass)
}
click('scaleRig',()=>{showMass();$('weigh').showModal()})
click('tareRig',()=>{referenceMass=workshop.massOf(plan.nodes);showMass()})
$('unitMass').onchange=showMass
import {forge,detailMeshes,collisionFaces} from './forge.mjs'
const fab=document.createElement('button');fab.id='fabricate';fab.textContent='Fabricate'
$('applyRig').before(fab)
fab.onclick=()=>forge(plan,point,link,rigCheck,draft=>{saveLab();plan=draft;resetLab()})
click('openLab',beginLab)
workshop.connect({
 draft:()=>plan,load:loadBoundMesh,
 change:fn=>{const next=structuredClone(plan);fn(next);rigCheck(next,false);saveLab();plan=next;resetLab()},
 undo:()=>rewindLab(backups,ahead),redo:()=>rewindLab(ahead,backups),
 get presets(){return products.map((_,i)=>preset(i))},blank:blankRig,point,link
})
function previewSample(refresh){
 const index=+$('specimen').value,e=plan.beams[index]
 if(refresh)$('sampleK').value=e.k
 const length=new V().copy(plan.nodes[e.a]).distanceTo(plan.nodes[e.b])*e.pre
 const k=clamp(+$('sampleK').value,10,20000000),pct=+$('sampleStrain').value
 const samples=loadCurve({...e,k},length,pct*.01)
 const ctx=$('curveBench').getContext('2d')
 ctx.clearRect(0,0,560,190)
 const peak=Math.max(1,...samples.map(v=>Math.abs(v.force)))
 ctx.fillStyle='#98aaba';ctx.fillRect(16,158,528,1);ctx.font='13px monospace'
 ctx.fillText('0',16,178);ctx.fillText(pct+'%',494,178)
 samples.forEach((v,i)=>{
  ctx.fillStyle=v.reason?'#ff5858':v.yielded?'#ffc36d':'#7cead0'
  ctx.fillRect(16+i*5,157,4,-134*Math.abs(v.force)/peak)
 })
 const end=samples.at(-1)
 $('sampleResult').textContent=pct+'% target · '+(end.force/1000).toFixed(2)+' kN · '+(end.reason|| (end.yielded?'Yield':'Elastic'))+' at '+(100*end.strain).toFixed(2)+'%'
}
click('openBench',()=>{
 if(!plan.beams.length)return labNotice('Add a beam before opening Physics Lab.')
 const menu=$('specimen')
 menu.replaceChildren(...plan.beams.map((e,i)=>new Option('#'+i+' · '+e.type+' · '+e.a+' — '+e.b,i)))
 menu.selectedIndex=chosen?.kind==='beams'?chosen.i:0
 $('materialBench').showModal();previewSample(true)
})
$('specimen').onchange=()=>previewSample(true)
for(const id of ['sampleK','sampleStrain'])$(id).oninput=()=>previewSample(false)
click('acceptK',()=>{
 const i=+$('specimen').value
 saveLab();plan.beams[i].k=clamp(+$('sampleK').value,10,20000000)
 $('materialBench').close();pickEntity('beams',i)
})
click('applyRig',()=>{
try{rigCheck(plan)
let isolated=plan.nodes.filter((_,i)=>!plan.beams.some(q=>q.a===i||q.b===i))
if((isolated.length||!plan.nodes.some(n=>n.hub&&n.drive))&&!confirm('This rig has loose nodes or no driven hubs. Apply as a physics test?'))return
checkpoint()
let j=original>=0?original:g.objects.findIndex(o=>o.role==='Player')
let keepRole=original>=0&&g.objects[j].role!=='Player'
if(!keepRole)for(let t of g.objects)if(t.role==='Player'&&g.objects.indexOf(t)!==j)t.role='Decor'
let old=g.objects[j],oldY=old?.p[1]??0
let o={...item('Rig','Player',old?.p[0]||0,0,old?.p[2]||0,[1,1,1],'#ee7835',plan.name),rig:structuredClone(plan)}
o.r[1]=old?.r[1]||0
o.p[1]=original>=0?oldY+Math.min(...old.rig.nodes.map(n=>n.y-n.r))-Math.min(...plan.nodes.map(n=>n.y-n.r)):Math.max(0,oldY-1)-Math.min(...plan.nodes.map(q=>q.y-q.r))+.055
if(old){for(const key of Object.keys(old))if(!(key in o))o[key]=old[key];if(keepRole)o.role='Decor';o.launch=old.launch||0;o.behavior=old.behavior||'Coast';o.script=old.script;o.rules=old.rules;g.objects[j]=o;idx=j}else idx=g.objects.push(o)-1
lab.close();build();world();$('focus').click()
}catch(err){labNotice(err.message)}})
lab.onkeydown=e=>{e.stopPropagation();if(e.target.matches('input,select'))return;if(e.key==='Delete')eraseEntity();if(e.ctrlKey&&e.key==='z'){e.preventDefault();rewindLab(backups,ahead)}}
function axleTool(){
let p=$('labProps');p.replaceChildren();chosen=null;pick=[]
let existing=plan.nodes.filter(n=>n.station===0)
let a={z:existing.length?Math.max(...existing.map(q=>q.z))+2.6:-1.3,track:1.96,radius:.365,travel:.48,bar:0,spring:33000,damping:2950,steer:!existing.length,drive:true,tie:true}
elem('h3',p,'Add axle')
const layout=elem('select',elem('label',p,'Suspension layout'))
layout.id='axleLayout'
const kind=elem('select',elem('label',p,'Spring type'))
kind.id='springKind'
for(const value of ['Coil','Leaf','Air'])kind.add(new Option(value,value))
for(const name of ['Independent','Solid axle','Double wishbone','MacPherson strut','Four-link'])elem('option',layout,name).value=name
layout.onchange=()=>a.solid=['Solid axle','Four-link'].includes(layout.value)
elem('p',p,'Build two suspended wheel hubs on a box section. Start with a front axle, then add a rear axle.')
for(let [k,label,min,max] of [['z','Z · station',-18,18],['track','Track · m',1,4],['radius','Radius · m',.15,1.1],['bar','Anti-roll · N/m (0 off)',0,100000],['travel','Spring tower · m',.25,1.5],['spring','Spring · N/m',5000,300000],['damping','Damper · N·s/m',100,20000]]){
let l=elem('label',p,label),v=elem('input',l);v.type='number';v.min=min;v.max=max;v.step='any';v.value=a[k];v.dataset.axle=k;v.oninput=()=>a[k]=clamp(+v.value,min,max)}
for(let [k,label] of [['steer','Steered'],['drive','Driven'],['tie','Join nearest axle']]){
let l=elem('label',p,label),v=elem('input',l);v.type='checkbox';v.checked=a[k];v.onchange=()=>a[k]=v.checked}
button(p,'Insert axle',()=>{
if(existing.some(e=>Math.abs(e.z-a.z)<.72))return labNotice('Leave at least 0.72 m between axle stations.')
saveLab()
let anchor=existing.sort((u,v)=>Math.abs(u.z-a.z)-Math.abs(v.z-a.z))[0],prior=[]
if(anchor&&a.tie)for(let [i,n] of plan.nodes.entries())if(n.axle===anchor.axle&&n.station!==undefined)prior[n.station]=i
let half=a.track/2-.25,y=a.radius+.04,z=a.z,tag=Math.max(0,...plan.nodes.map(n=>n.axle||0))+1,frames=[]
for(let j=0;j<2;j++){
let f=[]
for(let k=0;k<4;k++){
let n=point((k%2?1:-1)*half,y+(k>=2?a.travel:0),z+(j?.30:-.30),k<2?32:19)
Object.assign(n,{station:j*4+k,axle:tag});f.push(plan.nodes.push(n)-1)}
for(let i=0;i<4;i++)for(let k=i+1;k<4;k++)addLink(f[i],f[k],(i^k)===3?'Brace':'Frame')
frames.push(f)}
function bridge(f,b){for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i^j)!==3)addLink(f[i],b[j],i===j?'Frame':'Brace')}
bridge(...frames)
if(prior.filter(Number.isInteger).length===8){let ahead=anchor.z<z;bridge(frames[ahead?0:1],ahead?prior.slice(4):prior.slice(0,4))}
const hubs=[]
for(let side=0;side<2;side++){
let n=point((side?1:-1)*a.track/2,y,z,29);Object.assign(n,{hub:true,r:a.radius,turn:a.steer,drive:a.drive})
let h=plan.nodes.push(n)-1
hubs.push(h)
Object.assign(n,{axle:tag,layout:layout.value});if(n.layout==='Independent')Object.assign(n,{bump:.2,droop:.15,gain:0});if(!side)n.bar=a.bar
if(layout.value==='MacPherson strut'){
 const tower=point(n.x-(side?1:-1)*.12,y+a.travel,z,8)
 tower.axle=tag
 const top=plan.nodes.push(tower)-1
 for(const f of frames){
  addLink(h,f[side],'Arm')
  addLink(top,f[side+2],'Frame')
  addLink(top,f[side],'Brace')
 }
 addLink(h,top,'Spring')
 Object.assign(plan.beams.at(-1),{springKind:kind.value,k:a.spring,c:a.damping,upright:true,staticTilt:Math.atan2(n.x-tower.x,a.travel)})
 continue
}
if(layout.value==='Double wishbone'){
 // The hub is the lower ball joint. An inclined upper A-arm locates the upright.
 const top=point(n.x,y+a.travel*.84,z,5)
 top.axle=tag
 const upper=plan.nodes.push(top)-1
 addLink(h,upper,'Frame')
 plan.beams.at(-1).upright=true
 for(const f of frames)addLink(upper,f[side+2],'Arm')
}
for(let f of frames){if(!a.solid)addLink(h,f[side],'Arm');addLink(h,f[side+2],'Spring');Object.assign(plan.beams.at(-1),{springKind:kind.value,k:a.spring*.5,c:a.damping*.5})}}
if(a.solid){
 // A tetrahedral housing resists track changes but can roll as one unsprung assembly.
 const carrier=[[-.14,.14],[.14,.14],[0,-.09]].map(([dz,dy])=>{
  const n=point(0,y+dy,z+dz,12)
  n.axle=tag
  return plan.nodes.push(n)-1
 })
 const four=layout.value==='Four-link'
 if(four)for(const sign of [-1,1]){
  const mount=point(sign*half*.35,y+Math.min(.24,a.travel*.55),z,4)
  mount.axle=tag
  carrier.push(plan.nodes.push(mount)-1)
 }
 const housing=[...hubs,...carrier]
 for(const [i,u] of housing.entries())for(const v of housing.slice(i+1))addLink(u,v,'Frame')
 // Two trailing arms and a lateral locator leave heave and roll free.
 for(let side=0;side<2;side++)addLink(hubs[side],frames[0][side],'Arm')
 if(four){
  // Triangulated upper links locate the housing laterally without a track bar.
  for(let side=0;side<2;side++)addLink(carrier[3+side],frames[0][side+2],'Arm')
 }else{
  addLink(hubs[0],frames[1][1],'Arm')
  addLink(carrier[0],frames[0][2],'Arm')
 }
}
$('viewLab').value=projection='Orbit';resetLab();labNotice('Axle inserted. All new nodes and links are editable.')
})
}
function tuneAxle(tire){
 P4.tuningLab(plan,tire,draft=>{rigCheck(draft,false);saveLab();plan=draft;resetLab()})
}
click('hydraulicLab',()=>equipment.lab(plan,draft=>{rigCheck(draft,false);saveLab();plan=draft;resetLab()}))
click('engineLabBtn',()=>engineLab(plan,draft=>{
 saveLab();plan=draft;resetLab()
}))
click('tireLab',()=>tuneAxle(true))
click('suspLab',()=>tuneAxle(false))
click('axleRig',axleTool)
click('audit',()=>{
try{rigCheck(plan)
let adj=plan.nodes.map(()=>[]),warnings=[]
for(let b of plan.beams){adj[b.a].push(b.b);adj[b.b].push(b.a)}
let groups=0,seen=new Set()
for(let [i,n] of plan.nodes.entries()){
if(!seen.has(i)){groups++;let ids=[i];seen.add(i);for(let j of ids)for(let k of adj[j])if(!seen.has(k)){seen.add(k);ids.push(k)}}
if(adj[i].length<3)warnings.push('Node '+i+' has '+adj[i].length+' links')}
if(groups>1)warnings.unshift(groups+' separate sections')
if(!plan.nodes.some(n=>n.hub&&n.drive))warnings.unshift('No driven hubs')
if(!plan.nodes.some(n=>n.hub&&n.turn))warnings.unshift('No steering hubs')
labNotice(warnings.length?warnings.slice(0,5).join(' • '):'One connected structure, driven and steered hubs, at least three beams per node. Road-test for stability.')
}catch(e){labNotice(e.message)}})

let fleet=[],driverIndex=0,matchCam=false,freezeAt=0,autoFreeze=false,firstTouch=-1,showTires=false
const products=[
['Ridgeback pickup','#ee7835',1,1,1,1.57,.372,385,'AWD','All terrain'],
['Pico hatchback','#36c9ae',.83,.91,1.22,1.45,.301,176,'FWD','Street'],
['Kestrel coupe','#ed4346',1.04,1.04,1.66,1.21,.329,482,'RWD','Sport'],
['Northline wagon','#508fe8',1.14,1.01,1.77,1.54,.342,308,'AWD','Street'],
['Summit 4x4','#dbaf45',1.03,1.09,2.04,1.91,.448,455,'AWD','All terrain'],
['Courier van','#f3e7d1',1.23,1.09,2.37,2.23,.375,410,'RWD','Commercial'],
['Arrow buggy','#c1ed50',.92,1.05,.87,1.32,.421,280,'RWD','All terrain'],
['Titan flatbed','#9261dd',1.32,1.14,2.75,1.95,.438,610,'RWD','Commercial']
]
function preset(k){
let [name,color,len,width,mass,roof,radius,torque,layout,compound]=products[k],r=demoRig()
Object.assign(r,{badges:true,name,compound,torque,brake:1450*mass,psi:[32,31,34,35,26,49,22,54][k],mu:k===2?1.14:1,final:k>=4?4.4:3.75,drag:[.84,.62,.55,.68,1.09,1.52,.93,1.64][k]})
if(!k)return r
let roofBack=[.53,1.22,.62,1.6,1.54,1.78,.53,.18][k],roofFront=[-.32,-.54,-.33,-.39,-.53,-1.1,-.21,-.82][k]
let belt=[.96,.86,.74,.88,1.06,1.04,.84,1.1][k]
r.nodes.forEach((n,i)=>{
n.z*=len;n.x*=width;n.m*=mass
if(n.hub){n.drive=layout==='AWD'||(layout==='FWD')===n.turn;n.r=radius;n.y=radius+.044;n.width=[.29,.2,.305,.24,.335,.26,.31,.32][k]}
else if(i>=24){n.y=roof;n.z=(i<26?roofFront:roofBack)*len;n.x=Math.sign(n.x)*width*(k===5?.72:k===2?.54:.636)}
else if(i%4<2)n.y=radius+.07
else n.y=belt-(i<4?(k===5?.02:.125):i>=20?.04:0)
})
for(let b of r.beams){b.k*=b.type==='Spring'?mass*(k===2?1.65:k===4?.78:1):mass**.83;b.c*=mass*.95}
r.faces=r.faces.filter(f=>Math.min(f.a,f.b,f.c)<24&&!([10,11,14,15].includes(f.a)&&[24,25,26,27].includes(f.b)||[24,25,26,27].includes(f.c)))
for(let f of r.faces)if(f.color!=='#283544')f.color=color
function tie(a,b,kind='Frame'){if(!r.beams.some(q=>edgeId(q.a,q.b)===edgeId(a,b)))r.beams.push({...link(a,b,kind),k:1300000*mass,c:2100*mass})}
function quad(a,b,c,d,col){for(let [x,y] of [[a,b],[b,c],[c,d],[d,a],[a,c]])tie(x,y);r.faces.push({a,b,c,color:col},{a,b:c,c:d,color:col})}
let glass='#27445b',rear=k===2?18:k===7?14:22
if(k!==6){
quad(24,25,27,26,color);quad(6,7,25,24,glass)
quad(rear,rear+1,27,26,k===5?color:glass)
for(let s=0;s<2;s++){
r.faces.push({a:6+s,b:10+s,c:24+s,color:glass})
quad(10+s,14+s,26+s,24+s,glass)
if(rear>14){r.faces.push({a:14+s,b:18+s,c:26+s,color:k===5?color:glass});tie(18+s,26+s)}
if(rear>18){r.faces.push({a:18+s,b:22+s,c:26+s,color:k===5?color:glass});tie(22+s,26+s)}
}
}else r.faces=r.faces.filter(f=>f.a<4||f.a>=16)
if(k===7){
for(let s=0;s<2;s++){
let n={...r.nodes[30+s],z:.63*len,turn:false},h=r.nodes.push(n)-1
tie(h,12+s,'Arm');tie(h,16+s,'Arm')
r.beams.push({...link(h,14+s,'Spring'),k:80000,c:5400})
}
}
return r
}
function vehicleObject(def,role,x,z,yaw,speed){
let base=Math.min(...def.nodes.map(n=>n.y-n.r))
let o=item('Rig',role,x,.04-base,z,[1,1,1],'#ed7b36',def.name)
o.rig=structuredClone(def);o.r[1]=yaw;o.launch=speed;o.behavior='Coast';return o
}
function arena(a,b,layout='Head-on',v1=60,v2=60,offset=0,settings={}){
let side=layout==='Side impact',rear=layout==='Rear-end',park=layout==='Parked target'
g=project();g.scenario=layout;g.title='Collision Range';g.sky='#b0c9dc';g.level='Test strip';g.match=true
g.objects=[vehicleObject(a,'Player',0,side||park?22:12,0,v1),vehicleObject(b,'Decor',side?-12:offset,side?0:park?0:-12,side?-90:rear||park?0:180,park?0:v2)]
if(side)g.objects[1].p[0]=v2>0?-22*v2/Math.max(15,v1):0
let box=(n,p,s,c,t='Decor')=>g.objects.push(item('Box',t,...p,s,c,n))
box('Asphalt',[0,-.25,0],[136,.5,240],'#45505c','Solid')
for(let sign of [-1,1]){
box('Lane line',[sign*3,.006,0],[.105,.01,155],'#c9cdd3')
box('Edge barrier',[sign*44,.65,0],[.65,1.3,185],'#c7c8c4','Solid')
for(let j=-6;j<=6;j++){
box('Distance marker',[sign*3.6,.007,j*5],[1.12,.01,.19],j?'#c7d1dc':'#ffb24a')
box('Barrier',[sign*17,.5,j*6],[.58,1,5.95],j%2?'#ec6a43':'#dadcd5','Solid')
}}
if(layout==='Drop test'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 car.launch=0;car.r[2]=clamp(+settings.roll||0,-180,180)
 const angle=car.r[2]*rad
 car.p[1]=clamp(+settings.heightM||5,.2,50)-Math.min(...car.rig.nodes.map(n=>n.x*Math.sin(angle)+n.y*Math.cos(angle)-n.r))
 box('Landing pad',[0,-.1,12],[12,.2,12],'#b66c35','Solid')
}
if(layout==='Tire friction tester'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 car.ramp=clamp(+settings.ramp||1.4,.3,5)
 car.rig.abs=false
 car.launch=Math.max(20,v1)
}
if(layout==='Four-post shaker'){
 g.objects.splice(1,1)
 const car=g.objects[0],a=clamp(+settings.mm||45,5,120)/1000
 car.launch=0;car.p[1]+=2*a;car.articulation=true
 car.shaker={a,hz:clamp(+settings.hz||1.5,.1,8),pads:[]}
 for(const n of P4.posts(car.rig.nodes)){
  const x=n.x,z=car.p[2]+n.z
  car.shaker.pads.push({x,z,index:g.objects.length})
  box('Shaker pad',[x,a-.04,z],[.85,.08,.95],'#e99436')
 }
}
if(layout==='Articulation ramp'){
 g.objects.splice(1,1)
 const car=g.objects[0],wheels=car.rig.nodes.filter(n=>n.hub)
 const front=Math.min(0,...wheels.map(n=>n.z))
 const right=Math.max(.35,...wheels.filter(n=>n.z<=front+.25).map(n=>n.x))
 const rise=clamp(+settings.rise||1.4,.2,3),run=6,start=car.p[2]+front-1
 const angle=Math.atan2(rise,run)
 box('Right wheel ramp',[right,rise/2-.1*Math.cos(angle),start-run/2-.1*Math.sin(angle)],[Math.min(right*1.4,1),.2,Math.hypot(run,rise)],'#f7a044','Solid')
 g.objects.at(-1).r[0]=angle/rad
 car.articulation=true
}
if(layout==='Rollover'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 const rise=clamp(+settings.rise||1.4,.2,3)
 const track=Math.max(.35,...car.rig.nodes.map(n=>Math.abs(n.x)))
 box('Rollover ramp',[track+offset,rise/2-.1,4],[track*1.3,.2,Math.hypot(6,rise)],'#e58932','Solid')
 g.objects.at(-1).r[0]=Math.atan2(rise,6)/rad
}
if(layout==='Crash sled'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 car.sledMs=clamp(+settings.pulse||120,20,900)
 box('Sled rail',[0,.008,8],[2,.01,18],'#7b94ab')
}
if(layout==='Wind tunnel'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 car.launch=0;car.wind={speed:clamp(Number(settings.wind??120),0,350),yaw:clamp(+settings.windYaw||0,-180,180)}
 for(const x of [-3,3])box('Tunnel wall',[x,1,12],[.1,2,9],'#33727d')
}
if(layout==='Rigidity bench'){
 g.objects.splice(1,1)
 const car=g.objects[0]
 car.p[1]+=3;car.launch=0;car.benchNm=clamp(+settings.torque||1000,10,20000)
}
if(layout==='Barrier'){
 g.objects.splice(1,1)
 const width=clamp(+settings.width||4,.2,20),height=clamp(+settings.height||1.4,.1,5)
 box('Impact wall',[offset,height/2,0],[width,height,.4],'#ef7235','Solid')
 g.objects.at(-1).r[1]=clamp(+settings.yaw||0,-80,80)
}
box('Target',[0,.005,0],[5.8,.009,.1],'#ffbe65')
idx=0;world();build();orbit.target.set(0,.6,0);camera.position.set(24,15,7);orbit.update()
}
let choices=[]
function rangePicker(){
choices=products.map((v,i)=>preset(i)).concat(g.objects.filter(o=>o.rig).map(o=>structuredClone(o.rig)))
for(let [j,id] of ['alphaCar','betaCar'].entries()){
let n=$(id);n.replaceChildren(...choices.map((m,i)=>new Option((i>=products.length?'Scene · ':'')+m.name,i)));n.value=j?2:0}
$('arenaDlg').showModal();statsCars();fixtureUI()
}
function statsCars(){
for(let [j,id] of ['alphaCar','betaCar'].entries()){
let a=choices[+$(id).value]
$('stats'+j).textContent=Math.round(a.nodes.reduce((v,n)=>v+n.m,0))+' kg · '+a.nodes.filter(n=>n.hub).length+' wheels · '+a.nodes.length+' nodes · '+a.beams.length+' beams'
}}
for(let [j,id] of ['alphaCar','betaCar'].entries()){
$(id).onchange=statsCars
$('fileRig'+j).onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());let data=d.nodes?d:d.objects?.find(o=>o.rig&&o.role==='Player')?.rig
rigCheck(data);if(data.binding)await loadBoundMesh(data.binding.src);let i=choices.push(data)-1;$(id).add(new Option('Custom · '+data.name,i));$(id).value=i;statsCars()}catch(err){alert('Select a valid Frame Lab .rig.json or a Relay project containing a player rig.')}e.target.value=''}
}
click('range',rangePicker)
click('rangeApply',()=>{
let a=choices[+$('alphaCar').value],b=choices[+$('betaCar').value]
if($('layoutD').value==='Rear-end'&&+$('vTwo').value>=+$('vOne').value)return alert('Choose a faster launch speed for the driver than for the target.')
checkpoint();arena(a,b,$('layoutD').value,clamp(+$('vOne').value,0,140),clamp(+$('vTwo').value,0,140),clamp(+$('shiftD').value,-7,7),{ramp:$('brakeRamp').value,mm:$('postMM').value,hz:$('postHz').value,width:$('barW').value,height:$('barH').value,yaw:$('barYaw').value,torque:$('benchNm').value,wind:$('windKmh').value,windYaw:$('windAngle').value,pulse:$('pulseMs').value,rise:$('rollRise').value,heightM:$('dropHeight').value,roll:$('dropRoll').value})
g.pauseAfter=$('freezeD').checked;$('arenaDlg').close()
})
click('rangeAdd',()=>{
if(!g.objects.some(o=>o.role==='Player'&&o.rig))return alert('Apply a Frame Lab vehicle to the player first.')
let b=choices[+$('betaCar').value];$('arenaDlg').close()
let o=vehicleObject(b,'Decor',Math.round(orbit.target.x)+4,Math.round(orbit.target.z),180,0)
o.p[1]+=Math.max(0,groundSample(o.p[0],o.p[2]));add(o);$('focus').click()
})
$('rigPick').replaceChildren(new Option('Load preset…',''),...products.map((v,i)=>new Option(v[0],i)))
$('rigPick').onchange=e=>{if(e.target.value==='')return;saveLab();plan=preset(+e.target.value);e.target.value='';projection=$('viewLab').value='Orbit';resetLab()}
function setupFleet(){
realism27.clear()
crash26.dispose()
dynamics25.dispose()
resetTape()
fleet=[];driverIndex=0;firstTouch=-1;matchCam=!!g.match;autoFreeze=g.pauseAfter===true;freezeAt=0
for(let [i,o] of g.objects.entries())if(o.rig){
makeSim(o,meshes[i]);let s=rig
s.mesh=meshes[i];s.obj=o;if(o.benchNm)s.fixture=clampBench(s);s.index=i;s.yaw=Math.atan2(-s.forward.x,-s.forward.z)
let speed=clamp(+o.launch||0,0,140)/3.6
for(let [j,u] of s.nodes.entries()){
u.id=j;u.own=s;u.v.copy(s.forward).multiplyScalar(speed);u.omega=u.n.hub?speed/u.n.r:0;u.heat=24;u.wear=0;u.alpha=0;u.pressure=u.n.psi||s.def.psi;u.traction=0;u.sx=0;u.sy=0;u.grip=0
}
if(g.realism27||g.physics25||g.crash26?.enabled)dynamics25.start(s,scene,groundSample)
s.speed=speed;s.touches=0;s.fold=0;s.area=new B();s.selfPairs=[];s.skin=[];s.fresh=false
let z=s.hubs.map(q=>q.n.z)
s.base=Math.max(.8,Math.max(...z)-Math.min(...z))
let adj=new Set(s.beams.map(q=>edgeId(q.e.a,q.e.b)))
for(let f of (g.body32?.precise?s.def.faces:collisionFaces(s.def))){
let a=s.nodes[f.a],b=s.nodes[f.b],c=s.nodes[f.c]
s.skin.push({a,b,c,triangle:new T.Triangle(a.p,b.p,c.p),bounds:new B(),ends:[edgeId(f.a,f.b),edgeId(f.a,f.c),edgeId(f.b,f.c)],omit:new Set()})}
for(let u of s.nodes){
for(let v of s.nodes)if(u.id<v.id&&!adj.has(edgeId(u.id,v.id))&&u.p.distanceTo(v.p)>u.n.r+v.n.r+.02)s.selfPairs.push([u,v])
for(let f of s.skin)if([f.a,f.b,f.c].some(v=>u===v||adj.has(edgeId(u.id,v.id)))||f.triangle.closestPointToPoint(u.p,new V()).distanceTo(u.p)<u.n.r+.03)f.omit.add(u)
}
s.maxRadius=Math.max(...s.nodes.map(u=>u.n.r))
s.rods=s.beams.filter(b=>b.e.type!=='Brace'&&b.e.type!=='Spring')
for(let b of s.rods){b.ignore=new Set();let line=new T.Line3(b.a.p,b.b.p)
for(let u of s.nodes)if(u===b.a||u===b.b||adj.has(edgeId(u.id,b.a.id))||adj.has(edgeId(u.id,b.b.id))||line.closestPointToPoint(u.p,true,new V()).distanceTo(u.p)<u.n.r+.035)b.ignore.add(u)}
if(o.role==='Player')driverIndex=fleet.length
crash26.init(s,g.realism27?{...g.crash26,enabled:true}:g.crash26)
realism27.init(s,{g,wave,reset,groundInfo,stamp,repair:()=>{
 delete o.damage27
 if(initialGame)delete scenes(initialGame)[stage].objects[i].damage27
 reset()
},save:f=>{
 const levels=scenes(initialGame||g)
 for(const car of fleet)if(car.r27)levels[stage].objects[car.index].damage27=f(car.r27)
 const saved=unpack(levels,stage)
 if(initialGame)initialGame=saved
 download(JSON.stringify(saved),'json')
},rebuild:()=>components(s)})
motor33.attach(s,g.motor33);s.rebuild32=()=>components(s);body32.attach(s,g.body32);if(s.body32?.restored)components(s)
fleet.push(s)
}
selectDriver(driverIndex)
motor33.open(()=>rig)
body32.open(g.body32,()=>rig,(s,data)=>{
 if(!initialGame)return
 const before=structuredClone(initialGame),target=scenes(initialGame)[stage].objects[s.index]
 target.damage32=data;past.push(before);future=[];historyLabels();queueSave()
})
}
function selectDriver(i){
if(!fleet.length)return
driverIndex=i%fleet.length;rig=fleet[driverIndex];player=rig.mesh;driver=rig.obj;heading=rig.yaw
for(let s of fleet)s.mesh.visible=s!==rig||g.cam!=='First person'||matchCam||inspectCar
prepareProbe()
}
function fleetKey(k){
if(!rig)return
if(k==='KeyV'){selectDriver(driverIndex+1);yaw=0}
if(k==='KeyG'){matchCam=!matchCam;inspectCar=false;yaw=0;pitch=.36;player.visible=matchCam||g.cam!=='First person'}
if(k==='KeyC')matchCam=false
if(k==='KeyY')showTires=!showTires
}
function sideCamera(){
let a=fleet[0].mesh.position,b=fleet[1]?.mesh.position||a,mid=a.clone().lerp(b,.5),dist=clamp(a.distanceTo(b)*.69+6.8,8,75)
camera.position.copy(mid).addScaledVector(new V(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)),dist);camera.lookAt(mid)
}
function raceHud(){
$('fleetHud').hidden=!rig
if(!rig)return
for(let s of fleet)s.mesh.userData.draw(s,showBeams)
$('carsNow').textContent=fleet.map((s,j)=>(s===rig?'▶ ':'')+(j+1)+'  '+s.obj.name+'   '+Math.round(s.speed*3.6)+' km/h   •   '+s.broken.size+' broken   •   '+Math.round(s.damage*100)+'% strain').join('\n')
if(rig.obj.wind)$('carsNow').textContent+='\nDrag '+(rig.dragN||0).toFixed(1)+' N · '+(rig.windPa||0).toFixed(1)+' Pa'
if(rig.obj.ramp){
 const bins=Object.values(rig.friction||{})
 const peak=bins.reduce((a,b)=>a.mu>b.mu?a:b,{mu:0,slip:0})
 $('carsNow').textContent+='\nBrake sweep · ABS off · '+bins.length+' bins · peak μ '+peak.mu.toFixed(3)+' at '+Math.round(peak.slip*100)+'% slip'
}
if(rig.obj.shaker){
 const {pads,a,hz}=rig.obj.shaker
 pads.forEach((q,i)=>{meshes[q.index].position.y=P4.postMotion(rig.testTime||0,i,a,hz).height-.04})
 $('carsNow').textContent+=pads.length?'\nFour posts · '+hz+' Hz · ±'+Math.round(a*1000)+' mm':'\nSelect a four-wheel rig'
}
if(rig.obj.articulation){
 const wheels=rig.hubs.filter(u=>u.active)
 const heights=wheels.map(u=>u.p.y-u.n.r)
 const split=heights.length?Math.max(...heights)-Math.min(...heights):0
 rig.maxSplit=Math.max(rig.maxSplit||0,split)
 $('carsNow').textContent+='\nWheel height spread '+Math.round(split*1000)+' mm · peak '+Math.round(rig.maxSplit*1000)+' mm'
 for(const u of wheels)$('carsNow').textContent+='\nHub '+u.id+' · '+Math.round(u.load||0)+' N · '+P4.alignmentReport(u)
}
if(rig.obj.benchNm)$('carsNow').textContent+=rig.fixture?'\nTwist '+(rig.twistDeg||0).toFixed(3)+'° · '+(Math.abs(rig.twistDeg)>.0001?Math.round(rig.obj.benchNm/Math.abs(rig.twistDeg))+' Nm/°':'settling'):' · Insufficient fixture span'
if(rig.lostMount)$('carsNow').textContent+='\nDrive disconnected · '+rig.lostMount
$('fleetNext').hidden=fleet.length<2
$('fleetView').textContent=matchCam?'G · Chase':'G · Track'
$('tireStats').hidden=!showTires
if(showTires)$('tireStats').textContent='Hub    kN    slip    angle    °C   psi  wear\n'+rig.hubs.map(u=>[u.id,(u.load/1000).toFixed(1),Math.round(100*u.slip)+'%',Math.round(u.alpha/rad)+'°',Math.round(u.heat),u.pressure.toFixed(1),Math.round(u.wear*100)+'%'].map((v,i)=>String(v).padStart([3,6,8,8,6,6,6][i])).join('')+' '+(u.failure||'')).join('\n')
}
for(let [id,key] of [['fleetNext','KeyV'],['fleetView','KeyG'],['tiresBtn','KeyY']])click(id,()=>{$(id).blur();fleetKey(key)})

const deltaHit=new V(),surfaceHit=new V(),speedHit=new V(),kickHit=new V(),alongHit=new V(),weightsHit=new V(),closestHit=new V()
function impulse(o,v,f,q){o.v.addScaledVector(v,o.w*f);o.p.addScaledVector(deltaHit,o.w*q)}
function repel(a,b,c,d,x,y,z,thickness){
let m=deltaHit.lengthSq()
if(m>=thickness*thickness||m<1e-14)return
let dist=Math.sqrt(m);deltaHit.divideScalar(dist)
let sum=a.w+x*x*b.w+y*y*c.w+z*z*d.w
speedHit.copy(a.v).addScaledVector(b.v,-x).addScaledVector(c.v,-y).addScaledVector(d.v,-z)
let closing=-speedHit.dot(deltaHit)
let normalJ=a.own!==b.own&&a.own.d25&&b.own.d25?
 dynamics25.impact(a.own.d25,b.own.d25,closing,sum):Math.max(0,closing)*(closing>2?1.06:1)/sum
alongHit.copy(speedHit).addScaledVector(deltaHit,closing)
kickHit.copy(deltaHit).multiplyScalar(normalJ).addScaledVector(alongHit,-Math.min(1/sum,normalJ*mixGrip(a,b,c,d,x,y,z,alongHit.length())/(alongHit.length()+1e-9)))
let corr=Math.min(.028,Math.max(0,thickness-dist-.0003)*.58)/sum
impulse(a,kickHit,1,corr);impulse(b,kickHit,-x,-x*corr)
if(y)impulse(c,kickHit,-y,-y*corr)
if(z)impulse(d,kickHit,-z,-z*corr)
if(a.own!==b.own){
let one=a.own,two=b.own
if(firstTouch<0&&closing>.3){firstTouch=elapsed;if(autoFreeze)freezeAt=elapsed+.28}
if(g.finish==='On'){stage7.mark(a,closing,0);for(const node of [b,c,d])stage7.mark(node,closing,0)}
sound7.impact(one,'Metal',closing);sound7.impact(two,'Metal',closing)
one.touches++;two.touches++
one.impact=Math.max(one.impact,closing);two.impact=Math.max(two.impact,closing)
}else a.own.fold++
}
function collisionRadius(n){return n.n.hub?(n.flat?.6:1)*n.n.r:n.n.r}
function pairImpact(a,b){
let r=collisionRadius(a)+collisionRadius(b)
if(Math.abs(a.p.z-b.p.z)>r+a.own.travel+b.own.travel||Math.abs(a.p.x-b.p.x)>r+a.own.travel+b.own.travel)return
if(perf?.ccd31?.(a,b,r)||(a.old.distanceToSquared(a.p)+b.old.distanceToSquared(b.p))>r*r*.125){
 const t=sweepPair(a,b,r)
 if(t!==null){
  a.p.lerpVectors(a.old,a.p,t);b.p.lerpVectors(b.old,b.p,t)
  deltaHit.subVectors(a.p,b.p);repel(a,b,b,b,1,0,0,r+.00001);return
 }
}
deltaHit.subVectors(a.p,b.p);repel(a,b,b,b,1,0,0,r)
}
function contacts(s,t){
let same=s===t
if(same){for(let pair of s.selfPairs)pairImpact(pair[0],pair[1])}
for(let u of s.nodes){
let p=u.p,r=collisionRadius(u)+(t.body32?.cfg.precise?.002:.024),travel=p.distanceTo(u.old),sweep=travel+t.travel>r*.65
if(!same&&!t.area.containsPoint(p)&&t.area.distanceToPoint(p)>r+travel)continue
for(let f of perf?.faces31?.(t,u,r+travel+t.travel)??t.skin){
if(!f.live||same&&f.omit.has(u))continue
let box=f.bounds
if(sweep&&box.distanceToPoint(p)<=r+travel+t.travel&&sweepSurface(u,f.a,f.b,f.c,r))continue
if(p.z<box.min.z-r||p.z>box.max.z+r||p.x<box.min.x-r||p.x>box.max.x+r||p.y<box.min.y-r||p.y>box.max.y+r)continue
f.triangle.closestPointToPoint(p,surfaceHit)
deltaHit.subVectors(p,surfaceHit)
if(deltaHit.lengthSq()>=r*r||!f.triangle.getBarycoord(surfaceHit,weightsHit))continue
let {x,y,z}=weightsHit;if(Math.min(x,y,z)<-.0001)continue
repel(u,f.a,f.b,f.c,x,y,z,r)
}
for(let beam of t.rods){
if(beam.broken||same&&beam.ignore.has(u))continue
let {a,b}=beam,A=a.p,B=b.p
if(sweep){
 const pad=r+travel+t.travel
 if(p.x>=Math.min(A.x,B.x)-pad&&p.x<=Math.max(A.x,B.x)+pad&&p.z>=Math.min(A.z,B.z)-pad&&p.z<=Math.max(A.z,B.z)+pad&&p.y>=Math.min(A.y,B.y)-pad&&p.y<=Math.max(A.y,B.y)+pad&&sweepSurface(u,a,b,null,r))continue
}
if(p.x<Math.min(A.x,B.x)-r||p.x>Math.max(A.x,B.x)+r||p.z<Math.min(A.z,B.z)-r||p.z>Math.max(A.z,B.z)+r||p.y<Math.min(A.y,B.y)-r||p.y>Math.max(A.y,B.y)+r)continue
closestHit.subVectors(B,A)
let k=clamp(deltaHit.subVectors(p,A).dot(closestHit)/Math.max(1e-8,closestHit.lengthSq()),0,1)
if(k<.05||k>.95)continue
deltaHit.addScaledVector(closestHit,-k)
repel(u,a,b,b,1-k,k,0,r)
}
}}
function meet(){
for(let s of fleet){
s.area.makeEmpty();s.travel=0
for(let u of s.nodes){s.area.expandByPoint(u.p).expandByPoint(u.old);s.travel=Math.max(s.travel,u.old.distanceTo(u.p))}
s.area.expandByScalar(s.maxRadius)
for(let [index,f] of s.skin.entries()){f.live=!s.d25?.loose.has(index)&&!f.ends.some(k=>s.broken.has(k));if(f.live)f.bounds.makeEmpty().expandByPoint(f.a.p).expandByPoint(f.b.p).expandByPoint(f.c.p)}
perf?.index31?.(s)
if(!s.asleep19&&s.def.self!==false)contacts(s,s)}
const pairs31=perf?.pairs31?.(fleet)
for(let i=0;i<fleet.length;i++)for(let k=pairs31?0:i+1;k<(pairs31?pairs31[i].length:fleet.length);k++){
const j=pairs31?pairs31[i][k]:k
let a=fleet[i],b=fleet[j];if(!a.area.intersectsBox(b.area))continue
a.asleep19=b.asleep19=false;a.idle19=b.idle19=0
for(let u of a.nodes)for(let v of b.nodes)pairImpact(u,v)
contacts(a,b);contacts(b,a)
}}
function wheelPatch(u,normal,depth,h,ground,normalSpeed){
let r=u.own,d=r.def,n=u.n
let radius=n.r*(u.flat?.61:1)
let pressure=u.flat?.15:clamp(u.pressure/32,.28,2.5),width=clamp(n.width/.25,.45,2.5)
let k=tireRate(n,pressure,width)
let load=clamp(k*(depth+.16*(depth-(u.flexDepth||0)))*(1+2.4*depth/radius)-.74*Math.sqrt(k*n.m)*normalSpeed,0,Math.max(30000,n.m*1800))
if(ground)compactAt(u.p.x,u.p.z,load,h)
u.load+=load;u.squash=clamp(depth,0,radius*.28)
u.v.addScaledVector(normal,load*h*u.w)
tangent.copy(u.axis).addScaledVector(normal,-normal.dot(u.axis)).normalize()
across.crossVectors(tangent,normal).normalize()
let vx=u.v.dot(tangent),vy=u.v.dot(across)+Math.sin(u.camber||0)*.07*Math.abs(u.v.dot(tangent)),rr=radius-u.squash*.32,roll=u.omega*rr,long=roll-vx
let inertia=.56*n.m*radius*radius
let reference=Math.max(1.3,Math.abs(vx),Math.abs(roll)*.7)
u.slip=clamp(long/reference,-3,3);u.alpha=Math.atan2(vy,Math.max(.9,Math.abs(vx)))
let relax=clamp((reference+2)*h/(.23*width),.016,.85)
u.sx+=(u.slip-u.sx)*relax;u.sy+=(u.alpha-u.sy)*Math.min(.85,relax*Math.sqrt((n.sidewall??54250)/54250))
let rain=lastClimate==='Rain',snow=lastClimate==='Snow',sport=d.compound==='Sport',dirt=d.compound==='All terrain',cargo=d.compound==='Commercial'
const local=groundInfo(u.p.x,u.p.z)
let terrain=ground?({Sand:dirt?.74:.56,Mud:dirt?.72:.46,Loam:dirt?.88:.73,'Packed dirt':.89}[local.material]||.94)*local.grip*(u.own?.lab23?.grip??1):1
u.lift=P4.waterLift(u,vx,rain?(n.film??4):0)
let wet=rain?clamp(.83-Math.abs(vx)**2*.00022*(sport?1.5:1),.37,.84):snow?(dirt?.59:.38):1
let optimum=sport?74:48,thermal=clamp(1-((u.heat-optimum)/(sport?155:187))**2,.5,1.02)
let loadFactor=clamp((3300*width/Math.max(700,perf?.tireLoad31?.(u,load)??load))**.105,.68,1.15)
P4.skid(u,vx,load,h)
P4.beadStep(u,vy,load,h)
const footprint=(P4.coverage(n,(P4.sector(u.angle)+47)%48)+2*P4.coverage(n,(P4.sector(u.angle)+0)%48)+P4.coverage(n,(P4.sector(u.angle)+1)%48))/4
const packed=P4.packMud(u,ground&&local.material==='Mud',vx,h)
let grip=(r===rig?studio29.grip():1)*(1-.38*packed)*(1-u.lift)*(.84+.19*footprint)*d.mu*terrain*wet*thermal*loadFactor*(u.flat?.32:1)*(1-.48*u.wear)*(sport?1.13:dirt?.94:cargo?.91:1)*clamp(1-.15*Math.abs(1-pressure),.78,1)
let peakX=dirt?.17:.118,peakY=(sport?.104:.135)/Math.sqrt(width)
let sx=u.sx/peakX,sy=-u.sy/peakY,combined=Math.hypot(sx,sy)
let force=load*grip*h*Math.sin(1.48*Math.atan(1.83*combined))
let fx=force*sx/(combined+1e-8),fy=force*sy/(combined+1e-8)*.99
let low=clamp((3-Math.abs(vx))/2,0,1)
fx=T.MathUtils.lerp(fx,long/(u.w+rr*rr/inertia),low);fy=T.MathUtils.lerp(fy,-vy/u.w,low)
let scale=Math.min(1,load*grip*h/(Math.hypot(fx,fy)+1e-9))
fx*=scale;fy*=scale
if(r.d25)fy=dynamics25.sidewall(u,fy,h,pressure)
let heat31
if(perf?.energy31){
 const scale=perf.energy31(fx*long-fy*u.v.dot(across),.5*((fx*fx+fy*fy)*u.w+fx*fx*rr*rr/inertia))
 fx*=scale;fy*=scale;heat31=perf.heat31
}
if(r.obj.ramp&&normal.y>.9)P4.frictionSample(r,u,load,fx,h)
if(n.turn&&r.d25)r.d25.rack+=fy*.052*Math.exp(-Math.abs(u.alpha)*3)+fx*(n.scrub||.012)*Math.sign(n.x)
if(n.turn)u.kick=clamp((u.kick||0)+P4.steeringMoment(n,fx,fy)*.004,-.09,.09)
u.traction=load>.1?Math.hypot(fx,fy)/(load*h):0
u.v.addScaledVector(tangent,fx*u.w).addScaledVector(across,fy*u.w)
u.omega-=fx*rr/inertia
let loss=heat31??Math.max(0,fx*long-fy*vy)
u.heat=clamp(u.heat+loss/(5200*width),0,190)
u.wear=clamp(u.wear+loss/17000000*(u.heat>110?2.5:1),0,1)
u.v.addScaledVector(tangent,-Math.sign(vx)*Math.min(Math.abs(vx),load*h*u.w*(u.flat?.14:(ground?.024:.012)/Math.sqrt(pressure))))
if(ground&&canDig()&&Math.abs(vx)>.05)stamp(u.p.x,u.p.z,.26+n.width*.5,-Math.abs(vx)*h*.07*softness()*(local.material==='Sand'?earth.sandSlip(u.slip,load):1)*clamp(load/(2300*width),0,2.5)*(1+Math.min(1,Math.abs(u.slip))),true)
return radius
}
function equipmentGround(){
 if(!canDig())return
 return {scale:scaleLand,height:k=>surface[k],
  available:k=>earth.layer(g,-(diffs[k]||0))==='Rigid'?0:6+(diffs[k]||0),
  room:k=>6-(diffs[k]||0),
  add(k,d){diffs[k]=(diffs[k]||0)+d;writeVertex(k,diffs[k]);changed=true;peak=Math.max(peak,Math.abs(diffs[k]))},
  sample:groundSample}
}
function* solveRig(dt){
perf?.mark?.('World');let own=rig,count19=perf?.substeps?.(dt)??6,h=dt/count19
for(let s of fleet){if(perf?.sleep?.(s,dt))continue;if(g.finish==='On'&&s.hubs.some(h=>h.load>0))s.grime=Math.min(1,(s.grime||0)+dt*s.speed*(g.soil==='Mud'?.025:.0008));power(dt,s);s.fresh=false;crash26.step(s,dt,fleet);dynamics25.tick(s,dt,fleet);realism27.step(s,dt,fleet);if(s===own&&s.d25)dynamics25.wheel(s.d25,dt)}
perf?.mark?.('Power')
for(let sub=0;sub<count19;sub++){
for(let s of fleet){if(s.asleep19)continue;perf?.capture31?.(s);yield* integrate(s,h);perf?.guard31?.(s,h);if(!s.r27?.diffBroken){if(s.m33?.c.diff)motor33.couple(s,h);else differential(s,h)};s.testTime=(s.testTime||0)+h}
perf?.mark?.('Integrate');meet();perf?.mark?.('Contacts')
for(let s of fleet)if(!s.asleep19){yieldFrame(s,dt,sub,h);body32.finish(s,h)}
perf?.mark?.('Deform')
}
for(let s of fleet){
if(s.fresh)components(s)
rigBasis(s);s.yaw=Math.atan2(-s.forward.x,-s.forward.z)
if(!Number.isFinite(s.mesh.position.x)){reset();fault='Unstable frame. Check the beam settings.';return}
}
for(const car of fleet){equipment.operate(car,car===rig?keys:{},dt,worldGroup,equipmentGround(),fleet);if(car.machine&&changed&&g.land)upload();traceLoad(car)}
recordTape();heading=own.yaw
if(freezeAt&&elapsed>=freezeAt){freezeAt=0;pausedRig=true}
}

function treadMesh(w,n){
let g=new T.BufferGeometry(),v=[],indices=[],colors=[],segments=48
let profile=[[-.485,.56],[-.515,.74],[-.505,.89],[-.42,.98],[-.37,1],[-.18,.994],[-.16,.973],[-.14,.994],[.14,.994],[.16,.973],[.18,.994],[.37,1],[.42,.98],[.505,.89],[.515,.74],[.485,.56]]
let count=profile.length
for(let i=0;i<segments;i++){
let a=i*2*Math.PI/segments
for(let j=0;j<count;j++){
let [x,r]=profile[j],shade=j<4||j>11?.025:i%2?.014:.032
if(j===6||j===9)shade=.006
v.push(x*n.width,Math.cos(a)*r*n.r,Math.sin(a)*r*n.r);colors.push(shade,shade*1.15,shade*1.35)
if(j){let k=i*count+j,l=(i+1)%segments*count+j;indices.push(k-1,l-1,k,k,l-1,l)}
}}
g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
let rubber=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}))
w.add(rubber)
const blocks=P4.blockMesh(T,w,n)
blocks({})
w.userData.flex=(u)=>{
blocks(u)
let pos=g.attributes.position,cs=Math.cos(u.angle),sn=Math.sin(u.angle),t=u.flat?.61:1
let floor=-n.r*t+(u.squash||0)
for(let i=0;i<pos.count;i++){
let x=v[i*3],y=v[i*3+1],z=v[i*3+2],vertical=(y*cs-z*sn)*t
const segment=Math.floor(i/count),weight=(profile[i%count][1]-.56)/.44
const flex=((u.ring?.[segment]||0)+(u.spots?.[segment]||0))*weight
const shrink=1-flex/n.r
let push=Math.max(0,floor-vertical*shrink)
pos.setXYZ(i,(u.wall25||0)*weight*clamp(-vertical/n.r,0,1)**3+(u.unseated||0)*n.width*.36*weight+x*(1+(push+flex)/n.r*.7),y*shrink+push*cs/t,z*shrink-push*sn/t)}
pos.needsUpdate=true
}
}
function trimVehicle(r,group){
let details=[]
if(!r.badges||r.nodes.length<24)return ()=>{}
for(let end of [0,20]){
let f=end===0,ids=[end,end+1,end+2,end+3]
for(let [x,y,w,h,c] of [[.5,.44,.49,.42,'#101722'],[.155,.64,.21,.24,f?'#fff2cb':'#fe463d'],[.845,.64,.21,.24,f?'#fff2cb':'#fe463d'],[.5,.12,.96,.13,'#303b4a'],[.5,.43,.23,.135,'#ece6d7']]){
let m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.13}))
group.add(m);details.push({ids,x,y,w,h,m,f})
}}
return (pos,state,wire)=>{
for(let {ids,x,y,w,h,m,f} of details){
let [a,b,c,d]=ids.map(i=>pos[i])
m.visible=!wire&&!state?.broken.has(edgeId(ids[0],ids[1]))&&a.distanceTo(b)<3.5
let ax=b.clone().sub(a),up=c.clone().sub(a),z=ax.clone().cross(up).normalize()
m.scale.set(w*ax.length(),h*up.length(),.039)
m.position.lerpVectors(a,b,x).lerp(c.clone().lerp(d,x),y).addScaledVector(z,f?-.035:.035)
m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ax.normalize(),up.crossVectors(z,ax),z))
}}
}
function samplePatch(u,x,z,r){
let axis=u.axis,dx=axis.x,dz=axis.z,width=u.n.width*.34,len=r*.27
let middle=groundSample(x,z),a=groundSample(x+dx*len,z+dz*len),b=groundSample(x-dx*len,z-dz*len),l=groundSample(x-dz*width,z+dx*width),rr=groundSample(x+dz*width,z-dx*width)
if(![a,b,l,rr,middle].every(Number.isFinite))return middle
let gradX=(a-b)/(2*len),gradY=(l-rr)/(2*width)
norm.set(-dx*gradX+dz*gradY,1,-dz*gradX-dx*gradY).normalize()
return (middle*4+a+b+l+rr)/8
}
click('reportTest',()=>download(JSON.stringify(crashReport(),null,2),'report.json'))
function fixtureUI(){
 const mode=$('layoutD').value
 const fields={Barrier:['barW','barH','barYaw'],'Drop test':['dropHeight','dropRoll'],'Tire friction tester':['brakeRamp'],'Four-post shaker':['postMM','postHz'],'Articulation ramp':['rollRise'],Rollover:['rollRise'],'Crash sled':['pulseMs'],'Wind tunnel':['windKmh','windAngle'],'Rigidity bench':['benchNm']}[mode]
 for(const input of $('fixture').querySelectorAll('input'))input.parentElement.hidden=!fields?.includes(input.id)
 $('fixture').hidden=!fields;$('fixture').open=!!fields
 $('betaCar').closest('section').hidden=!!fields
 $('rangeAdd').hidden=!!fields
 $('shiftD').parentElement.hidden=!!fields&&!['Barrier','Rollover'].includes(mode)
 $('vOne').parentElement.hidden=['Four-post shaker','Drop test','Wind tunnel','Rigidity bench'].includes(mode)
}
$('layoutD').onchange=()=>{
fixtureUI()
let mode=$('layoutD').value
$('vTwo').disabled=mode==='Parked target';$('shiftD').disabled=mode==='Side impact'
$('vOne').value=mode==='Articulation ramp'?5:mode==='Rear-end'?85:60
$('vTwo').value=mode==='Parked target'?0:mode==='Rear-end'?15:60
}

// Local projects use structured clones so GLB data and terrain survive a reload.
let libraryDB
function library(action,...args){
 if(!libraryDB)libraryDB=new Promise((resolve,reject)=>{
  const request=indexedDB.open('relay-workspace',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('entries',{keyPath:'id'})
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 return libraryDB.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('entries',action.startsWith('get')?'readonly':'readwrite')
  const request=tx.objectStore('entries')[action](...args)
  tx.oncomplete=()=>resolve(request.result)
  tx.onabort=()=>reject(tx.error)
 }))
}
function localError(e){dispatchEvent(new CustomEvent('issue30',{detail:e.message}));$('libraryNote').textContent='Storage error: '+e.message+' · Use Save project to download JSON.'}
async function openEntry(entry){
 await prepare(entry.data)
 if(running)return
 checkpoint();g=entry.data;idx=0;home();build();world();$('library').close()
}
async function showLibrary(){
 const container=$('records')
 container.replaceChildren()
 try{
 const allEntries=await library('getAll')
 $('prefabList').replaceChildren()
 for(const e of allEntries.filter(x=>x.kind==='prefab'))prefabRow(e)
 const entries=allEntries.filter(x=>x.kind==='project'||x.kind==='auto').sort((a,b)=>b.time-a.time)
 if(!entries.length)container.textContent='No local projects yet. Save a copy above.'
 for(const entry of entries){
  const line=row(container),label=document.createElement('span');line.dataset.kind=entry.kind;line.dataset.time=entry.time
  label.textContent=(entry.kind==='auto'?'Autosave · ':'')+entry.title+' · '+new Date(entry.time).toLocaleString()
  label.textContent+=' · '+entry.data.objects.length+' objects'
  line.append(label)
  button(line,'Open',()=>openEntry(entry).catch(localError))
  button(line,'Rename',async()=>{const title=prompt('Project title',entry.title)?.trim()
   if(title){entry.title=entry.data.title=title;await library('put',entry).then(showLibrary).catch(localError)}})
  button(line,'Delete',()=>{if(confirm('Remove this saved copy of '+entry.title+'?'))library('delete',entry.id).then(showLibrary).catch(localError)})
 }
 }catch(e){localError(e)}
}
if(!standalone){
 click('projects',()=>{$('library').showModal();showLibrary()})
 click('saveCopy',()=>library('put',{kind:'project',id:crypto.randomUUID(),title:g.title,data:structuredClone(g),time:Date.now()}).then(showLibrary).catch(localError))
 for(const [id,name] of [['fresh','Blank level'],['yard','Crash yard'],['ridge','Mud trails'],['range','Collision range']]){
 button($('templates'),name,()=>{$('library').close();$(id).click()})
 }
}
let autoTimer, pendingSave=false, saveSequence=0
const sessionId=standalone?'':crypto.randomUUID()
function queueSave(){
 if(standalone)return
 pendingSave=true
 clearTimeout(autoTimer)
 autoTimer=setTimeout(flushSave,Number(document.body.dataset.save30)||950)
}
async function flushSave(){
 if(!pendingSave||standalone)return
 if(running||painting||gizmo.dragging){autoTimer=setTimeout(flushSave,1000);return}
 const seq=++saveSequence
 pendingSave=false
 try{
 const entry={kind:'auto',id:'auto-'+sessionId+'-'+seq%3,title:g.title,time:Date.now(),data:structuredClone(g)}
 await library('put',entry)
 $('saveState').textContent='Autosaved · '+new Date(entry.time).toLocaleTimeString()
 if($('library').open)showLibrary()
 }catch(e){$('saveState').textContent='Autosave failed · Save JSON';localError(e)}
}
if(!standalone){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSave()})
 window.addEventListener('pagehide',flushSave)
}
async function offerRecovery(){
 try{
 const records=(await library('getAll')).filter(x=>x.kind==='auto'&&x.id!=='auto-'+sessionId).sort((a,b)=>b.time-a.time)
 const latest=records[0]
 if(!latest)return
 const box=$('recover')
 box.hidden=false
 $('recoverName').textContent=latest.title+' · '+new Date(latest.time).toLocaleString()
 click('recoverLast',async()=>{
  try{await openEntry(latest);box.hidden=true}
  catch(e){$('recoverName').textContent='Could not restore. Try another snapshot in Projects. '+e.message}
 })
 click('dismissLast',()=>box.hidden=true)
 }catch(e){localError(e)}
}
let profileFrames=0,profileElapsed=0,profileStep=0,profileDraw=0,profilePeak=0
click('profileBtn',()=>{
 $('perf').hidden=!$('perf').hidden
 $('profileBtn').classList.toggle('active',!$('perf').hidden)
})
function sampleFrame(delta,update,draw){
studio29.profile(delta,update,draw)
 if($('perf').hidden)return
 profileElapsed+=delta;profileFrames++;profileStep+=update;profileDraw+=draw
 profilePeak=Math.max(profilePeak,delta)
 if(profileElapsed<300)return
 const info=renderer.info,avg=n=>(n/profileFrames).toFixed(1)
 $('perf').textContent=[
 Math.round(1000*profileFrames/profileElapsed)+' FPS · '+avg(profileElapsed)+' ms/frame',
 'Slowest '+profilePeak.toFixed(1)+' ms',
 'Update '+avg(profileStep)+' ms · Draw CPU '+avg(profileDraw)+' ms',
 info.render.calls+' calls · '+info.render.triangles.toLocaleString()+' triangles',
 info.memory.geometries+' geometries · '+info.memory.textures+' textures',
 meshes.length+' objects · '+fleet.length+' rigs'
 ].join('\n')
 profileFrames=profileElapsed=profileStep=profileDraw=profilePeak=0
}
const orthoViews=['Top','Front','Side'].map((name,i)=>{
 const label=document.createElement('span')
 label.textContent=name
 label.style.cssText='position:absolute;right:0;width:31%;padding:6px;color:white;text-shadow:0 1px 4px black;border-left:2px solid #14212b;border-bottom:2px solid #14212b;box-sizing:border-box;cursor:zoom-in'
 label.hidden=true
 label.title='Scroll to zoom · Click for perspective from this direction'
 const dir=[new V(0,1,.00001),new V(0,0,1),new V(1,0,0)][i]
 let zoom=1
 label.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.05,50)}
 label.onclick=()=>{camera.position.copy(orbit.target).addScaledVector(dir,Math.max(1,camera.position.distanceTo(orbit.target)));orbit.update()}
 view.append(label)
 return {label,dir,cam:new T.OrthographicCamera(-1,1,1,-1,.01,4000),zoom:()=>zoom}
})
function renderViews(){
if(publish24.eyes?.())return
 const count=running?0:Number($('layoutView').value)
 canvas.dataset.lamps=stage7.headlights(scene,g,player,rig,running&&!!(rig||car))
 liveReflection?.update(renderer,scene,camera,performance.now())
 renderer.info.autoReset=false
 renderer.info.reset()
 fx18?.before(frame18)
 perf?.rebase?.()
 try{stage7.render(renderer,scene,camera,sun,g,fx18)}finally{perf?.restore?.()}
 fx18?.after()
 const w=view.clientWidth,h=view.clientHeight,pw=Math.round(w*Number(view.dataset.split||.31))
 if(running&&(rig||car)&&g.mirror==='On')stage7.mirror(renderer,scene,player,rig,w,h)
 else delete canvas.dataset.mirror
 const visible=gizmo.visible
 gizmo.visible=false
 for(let [i,v] of orthoViews.entries()){
  v.label.hidden=i>=count
  if(i>=count)continue
  const y=Math.round(h*i/count),ph=Math.round(h*(i+1)/count)-y
  if(ph<=0||pw<=0)continue
  v.label.style.width=pw+'px';v.label.style.top=y+'px';v.label.style.height=ph+'px'
  const a=v.cam,d=camera.position.distanceTo(orbit.target)*.52/v.zoom()
  a.top=d;a.bottom=-d;a.right=d*pw/ph;a.left=-a.right
  a.position.copy(orbit.target).addScaledVector(v.dir,1800)
  a.lookAt(orbit.target);a.updateProjectionMatrix()
  renderer.setScissorTest(true)
  renderer.setViewport(w-pw,h-y-ph,pw,ph)
  renderer.setScissor(w-pw,h-y-ph,pw,ph)
  renderer.render(scene,a)
 }
 gizmo.visible=visible
 if(count){renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)}
}
function ancestors(o){
 const chain=[]
 while(o?.parentId){
  o=g.objects.find(p=>p.nodeId===o.parentId)
  if(!o||chain.includes(o))break
  chain.push(o)
 }
 return chain
}
function parentField(panel,o){
 const label=document.createElement('label'),n=document.createElement('select')
 n.id='parentObject';label.textContent='Parent'
 n.add(new Option('World','-1'))
 g.objects.forEach((p,i)=>{
  if(p!==o&&!ancestors(p).includes(o))n.add(new Option(p.name+' · '+(i+1),String(i)))
 })
 n.value=String(o.parentId?g.objects.findIndex(p=>p.nodeId===o.parentId):-1)
 n.onchange=()=>{
  const p=g.objects[+n.value]
  if(p===o||ancestors(p).includes(o))return
  checkpoint()
  if(p)o.parentId=p.nodeId??=crypto.randomUUID()
  else delete o.parentId
  build()
 }
 label.append(n);panel.append(label)
}
function objectMatrix(o){
 return new T.Matrix4().compose(new V(...o.p),new T.Quaternion().setFromEuler(new T.Euler(...o.r.map(x=>x*rad))),new V(...o.s))
}
function moveFamily(o,before,skip){
 if(!before||!o?.nodeId)return
 const delta=objectMatrix(o).multiply(before.invert())
 g.objects.forEach((c,i)=>{
  if(skip?.has(c)||!ancestors(c).includes(o))return
  const p=new V(),q=new T.Quaternion(),size=new V()
  delta.clone().multiply(objectMatrix(c)).decompose(p,q,size)
  c.p=p.toArray()
  c.r=new T.Euler().setFromQuaternion(q).toArray().slice(0,3).map(v=>v/rad)
  if(!c.rig&&c.shape!=='Truck')c.s=size.toArray()
  apply(meshes[i],c)
 })
}
function duplicateGroup(objects){
 const ids=new Map()
 for(const o of objects)if(o.nodeId)ids.set(o.nodeId,crypto.randomUUID())
 return Array.from(objects,o=>{
  const c=structuredClone(o)
  if(c.nodeId)c.nodeId=ids.get(c.nodeId)
  if(c.parentId)c.parentId=ids.get(c.parentId)
  if(c.role==='Player')c.role='Decor'
  return c
 })
}
let attachments=[]
function bindFamily(){
 attachments=[]
 g.objects.forEach((o,i)=>{
  const chain=ancestors(o),parent=chain[0]
  if(!parent||o.role==='Player'||o.rig||o.shape==='Truck')return
  attachments.push({i,depth:chain.length,parent:meshes[g.objects.indexOf(parent)],local:objectMatrix(parent).invert().multiply(objectMatrix(o))})
 })
 attachments.sort((a,b)=>a.depth-b.depth)
}
function followFamily(){
 for(const {i,parent,local} of attachments){
  const m=meshes[i]
  parent.updateMatrix()
  new T.Matrix4().multiplyMatrices(parent.matrix,local).decompose(m.position,m.quaternion,m.scale)
  boxes[i].setFromObject(m)
 }
}
async function savePrefab(o){
 const title=prompt('Prefab name',o.name)?.trim()
 if(!title)return
 const data=project()
 data.objects=duplicateGroup([o,...g.objects.filter(c=>ancestors(c).includes(o))])
 try{
 await library('put',{kind:'prefab',id:crypto.randomUUID(),title,data,time:Date.now()})
 $('projects').click()
 }catch(e){$('projects').click();localError(e)}
}
function prefabRow(entry){
 const line=row($('prefabList')),label=document.createElement('span')
 label.textContent=entry.title+' · '+entry.data.objects.length+' objects';line.append(label)
 button(line,'Place',async()=>{
  try{
   await prepare(entry.data)
   if(running||!$('library').open)return
   const copies=duplicateGroup(entry.data.objects),origin=copies[0].p.slice()
   checkpoint()
   for(const c of copies){
    c.p[0]+=orbit.target.x-origin[0]
    c.p[2]+=orbit.target.z-origin[2]
   }
   idx=g.objects.length
   g.objects.push(...copies);$('library').close();build()
  }catch(e){localError(e)}
 })
 button(line,'Delete',()=>{if(confirm('Remove prefab '+entry.title+' from this browser?'))library('delete',entry.id).then(showLibrary).catch(localError)})
}
const playTools=gameplay({
 project:()=>g,commit:value=>{checkpoint();g.gameplay=value},restart:()=>{reset();playTools.begin()},
 get score(){return score},get time(){return elapsed},

 count:key=>Object.hasOwn(bag,key)?bag[key]:0,award:n=>score+=n,

 give,
 power:percent=>{if(car)tune.variant=Math.min(5,percent/100)},
 get truck(){return car?tune:null},
 dress:profile=>{
  if(driver.model||driver.rig||driver.shape==='Truck'||!player.material?.color)return
  player.material.color.set(profile.color)
  player.material.roughness=profile.finish==='Matte'?.9:.2
  player.material.metalness=profile.finish==='Metal'?.8:0
 },
 snapshot:()=>({score,elapsed,bag,pickups:meshes.map((m,i)=>g.objects[i].role==='Pickup'&&m.visible)}),
 restore:data=>{
  if(!Number.isFinite(data?.score)||!Number.isFinite(data.elapsed)||data.elapsed<0||
     !data.bag||typeof data.bag!=='object'||Array.isArray(data.bag)||
     !Object.values(data.bag).every(v=>Number.isFinite(v)&&v>=0)||
     !Array.isArray(data.pickups)||data.pickups.length!==meshes.length||
     data.pickups.some(v=>typeof v!=='boolean'))return false
  score=data.score;elapsed=data.elapsed;bag={...data.bag};remaining=0
  meshes.forEach((m,i)=>{if(g.objects[i].role==='Pickup'&&(m.visible=data.pickups[i]))remaining++})
  return true
 },

})
let loading20
import {mount as workspace30} from './editor30.mjs'
async function init(){if(!standalone){arena(preset(0),preset(2));g.pauseAfter=true;past=[];future=[];workspace30({keepTune:()=>{
 if(!rig||!initialGame)return false
 const saved=structuredClone(initialGame)
 const target=stage===(saved.current||0)?saved:saved.levels[stage-(stage>(saved.current||0)?1:0)]
 const obj=target?.objects[g.objects.indexOf(rig.obj)]
 if(!obj?.rig)return false
 for(const key of ['steer','brake','mu'])obj.rig[key]=rig.def[key]
 past.push(initialGame);future=[];historyLabels();initialGame=saved;queueSave()
 return true
},setMode:m=>{mode30=m;keys={}},library,openEntry,flushSave,geo,insert:shape=>add(item(shape,"Solid",orbit.target.x+4,1,orbit.target.z)),history:()=>lab.open?[backups,ahead]:[past,future],gizmo,orbit,scene,renderer,view,orthoViews,project:()=>g,driver:()=>rig,playing:()=>running,selected:()=>idx,select,build,world,checkpoint,prepare,queueSave});offerRecovery()}if(standalone){document.body.className='game';g=standalone;await publish24.boot(g,{renderer,scene,camera,canvas,prepare});loading20=dev20.loading(g);await prepare(g)}build();world();if(standalone){if(loading20)await loading20();start();if(running&&!playTools.paused&&!fx18?.frozen){step(1/120);follow();renderer.render(scene,camera)}}renderer.setAnimationLoop(frame)}init()
