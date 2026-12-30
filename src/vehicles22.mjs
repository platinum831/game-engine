import * as T from 'three'
const types=new Map(),models=new WeakMap(),V=T.Vector3,clamp=T.MathUtils.clamp
const dark=0x202932,metal=0x677682,glass=0x315469,amber=0xf2a62c,white=0xe1ebed
function register(id,name,make,opts={}){types.set(id,{id,name,make,...opts})}
export function choose(current,save){
 const d=document.createElement('dialog')
 d.id='fleet22'
 d.innerHTML=`<style>
 #fleet22{background:#102330;color:#e4f3fa;padding:20px;width:min(650px,94vw);max-height:85vh;overflow:auto;border-radius:12px;border:1px solid #527081}
 #fleet22 select,#fleet22 input{margin:6px;width:auto}
 #fleet22 button{margin:4px;padding:8px}
 #range22{background:#74dfbf;color:#122832}
 </style><h2>Vehicle garage</h2><select id="type22"></select><label>Paint <input type="color" value="#e99932"></label>
 <p></p><small>Replace player retains your map. New course replaces the scene and supplies matching terrain and props. Save first.</small>
 <section id="sdk22" hidden><p>Version 1 · land, skid, boat or rotor. Dimensions in meters. Width is axle half-track. Rotor uses E/Q for altitude.</p><textarea spellcheck="false" style="width:100%;height:235px;font:13px/1.35 monospace"></textarea><input type="file" id="import22" accept=".json"><button id="verify22">Validate</button><button id="save22">Download type</button><output></output></section>
<!-- fields --><div><button id="cancel22">Cancel</button><button id="swap22">Replace player</button><button id="range22">New course</button></div>`
 const sel=d.querySelector('select'),paint=d.querySelector('input')
 for(const [id,t] of types)sel.add(new Option(t.name,id))
 if(types.has(current?.vehicle22)){sel.value=current.vehicle22;paint.value=current.color}
 const read=sdk(d,current)
 sel.onchange=()=>{
  d.querySelector('#sdk22').hidden=sel.value!=='custom'
  d.querySelector('p').textContent=types.get(sel.value).help||'W/S drive · A/D steer · Space brake'
 }
 sel.onchange()
 d.onclick=e=>{
  if(!['range22','swap22','cancel22'].includes(e.target.id))return
  if(e.target.id!=='cancel22'){
   const type={...types.get(sel.value)}
   if(type.id==='custom'){
    type.spec=read();if(!type.spec)return
    type.name=type.spec.name
    type.course=type.spec.controller==='boat'?lake:type.spec.controller==='rotor'?flightField:field
   }
   save(type,paint.value,e.target.id==='range22')
  }
  d.close()
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
function group(parent,x=0,y=0,z=0){
 const m=new T.Group();parent.add(m);m.position.set(x,y,z);return m
}
function mesh(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}))
 parent.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
}
function box(parent,color,x,y,z,a,b,c){return mesh(parent,new T.BoxGeometry(a,b,c),color,x,y,z)}
function wheel(parent,x,y,z,r,width=.31){
 const hub=group(parent,x,y,z)
 for(const [size,len,c] of [[r,width,dark],[r*.6,width+.025,metal],[r*.26,width+.04,white]]){
  mesh(hub,new T.CylinderGeometry(size,size,len,20),c,0,0,0).rotation.z=Math.PI/2
 }
 box(hub,dark,0,0,0,width+.06,r*.14,r*.97)
 return hub
}
function cab(p,color,y=1,z=0,width=1.4){
 box(p,glass,0,y+.5,z,width,1,1.32)
 for(const i of [-1,1])for(const j of [-1,1])box(p,color,i*width*.49,y+.5,z+j*.63,.07,1,.08)
 box(p,color,0,y+1.05,z,width+.15,.12,1.44)
}
export function model(o,root=new T.Group()){
 const type=types.get(o.vehicle22)
 if(!type)throw Error('Unknown vehicle type')
 const state={root,type,color:o.color,o,axles:[],speed:0,yaw:0,time:0,vz:0,updates:[],setup:[],info:'',span:1,top:11,accel:4,turn:1.2}
 type.make(state);finishModel(state);models.set(root,state);return root
}
export function validate(o){
 if(o.vehicle22&&!types.has(o.vehicle22))throw Error('Unknown vehicle type')
 if(o.vehicle22==='custom')checkSpec(o.spec22)
}
export function release(m){
 if(models.has(m))m.traverse(n=>{n.geometry?.dispose();n.material?.dispose()})
}
function land(s,dt){
 const {gas,steer,brake}=s
 const drag=brake?9:gas?.14:1.1
 s.speed=clamp((s.speed+gas*s.accel*dt)*Math.exp(-drag*dt),-s.top*.45,s.top)
 s.yaw+=steer*s.turn*(s.skid?1:clamp(s.speed/3,-1,1))*dt
 s.move(s.speed*dt)
 s.p.y=s.floor(s.p.x,s.p.z)
 const a=s.sample(0,1),b=s.sample(0,-1),l=s.sample(-.7,0),r=s.sample(.7,0)
 s.pitch=Math.atan2(b-a,2);s.roll=Math.atan2(r-l,1.4)
}
export function start(api){
 let s=models.get(api.player)
 if(!s)return
 if(s.started){
  release(api.player);api.player.clear();model(s.o,api.player)
  s=models.get(api.player)
 }
 s.started=true
 const hud=document.createElement('section')
 hud.id='drive22';hud.style.cssText='position:fixed;right:15px;top:85px;background:#102331f2;padding:12px 16px;border:1px solid #557182;border-radius:8px;white-space:pre-line;color:#bdeede;z-index:46;font:13px/1.6 system-ui;max-width:290px'
 document.body.append(hud)
 const p=s.root.position,extras=group(api.scene)
 Object.assign(s,api,{p,start:p.clone(),extras,yaw:s.root.rotation.y,speed:0,time:0,pitch:0,roll:0,vz:0})
 s.floor=(x,z)=>{const y=api.ground(x,z);return Number.isFinite(y)?y:0}
 s.at=(x,z)=>new V(x,0,z).applyAxisAngle(new V(0,1,0),s.yaw).add(p)
 s.sample=(x,z)=>{const v=s.at(x,z);return s.floor(v.x,v.z)}
 s.move=d=>{p.x-=Math.sin(s.yaw)*d;p.z-=Math.cos(s.yaw)*d}
 s.axis=(a,b)=>Number(!!s.k[a])-Number(!!s.k[b])
 courseArt(s)
 for(const init of s.setup)init()
 const before=new V(),bounds=new T.Box3()
 let next=0
 return {camera:s.type.id==='trainroad'||s.type.id==='rail'?21:s.type.id==='heli'?13:9,step(dt){
  s.time+=dt;s.k=api.keys();before.copy(p)
  s.gas=clamp(s.axis('KeyW','KeyS')+s.axis('ArrowUp','ArrowDown')+api.pad().power,-1,1)
  s.steer=clamp(s.axis('KeyA','KeyD')+s.axis('ArrowLeft','ArrowRight')-api.pad().turn,-1,1);s.brake=s.k.Space||api.pad().brake
  ;(s.integrate||land)(s,dt)
  bounds.min.set(p.x-s.span,p.y+.1,p.z-s.span);bounds.max.set(p.x+s.span,p.y+1.4,p.z+s.span)
  if(s.g.objects.some((o,i)=>o.role==='Solid'&&api.boxes[i].intersectsBox(bounds))){p.copy(before);s.speed*=-.16}
  for(const update of s.updates)update(dt)
  for(const wheel of s.axles)wheel.rotation.x-=dt*s.speed/(s.radius||.4)
  s.root.rotation.set(s.pitch,s.yaw,s.roll,'YXZ')
  if(s.time>=next){
   hud.textContent=s.type.name+' · '+(Math.abs(s.speed)*3.6).toFixed(1)+' km/h\n'+s.info+(s.links?'\n'+s.links:'')+'\n'+(s.type.help||'W/S drive · A/D steer · Space brake')
   hud.dataset.travel=p.distanceTo(s.start).toFixed(2);hud.dataset.heading=s.yaw.toFixed(3);next=s.time+.08
  }
  return s
 },close(){hud.remove();releaseExtras(extras)}}
}
function releaseExtras(m){m.removeFromParent();m.traverse(n=>{n.geometry?.dispose();n.material?.dispose()})}
function tracked(s){
 const {root:p,color}=s
 s.skid=true;s.top=8;s.turn=1.1
 box(p,color,0,.83,0,2.05,.64,3.6);cab(p,color,1.1,.38)
 for(const side of [-1,1]){
  box(p,dark,side*1.02,.45,0,.52,.8,3.95)
  links(s,side)
  const hubs=Array.from({length:5},(_,i)=>wheel(p,side*1.02,.45,(i-2)*.78,.37,.55))
  s.updates.push(dt=>{
   const belt=s.speed+side*s.steer*s.turn
   for(const m of hubs)m.rotation.x-=belt*dt/.37
   if(side===1)s.info='Belts '+(s.speed-s.steer*s.turn).toFixed(1)+' / '+belt.toFixed(1)+' m/s'
  })
 }
}
register('crawler','Tracked carrier',tracked)
function links(s,side){
 const radius=.42,length=3.16,arc=Math.PI*radius,total=2*(length+arc),count=42,step=total/count
 const chain=Array.from({length:count},(_,i)=>({m:box(s.root,metal,side*1.02,0,0,.61,.09,step*.92),u:i*step,v:0,y:0,vy:0}))
 function pose(q){
  const t=((q.u%total)+total)%total
  let z,h,a
  if(t<length){z=t-length/2;h=-radius;a=0}
  else if(t<length+arc){a=(t-length)/radius;z=length/2+radius*Math.sin(a);h=-radius*Math.cos(a)}
  else if(t<2*length+arc){z=length*1.5+arc-t;h=radius;a=Math.PI}
  else{a=Math.PI+(t-2*length-arc)/radius;z=-length/2+radius*Math.sin(a);h=-radius*Math.cos(a)}
  q.m.position.set(side*1.02,.46+h+q.y,z);q.m.rotation.x=-a
 }
 chain.forEach(pose)
 s.updates.push(dt=>{
  const belt=s.speed+side*s.steer*s.turn
  let contacts=0
  for(const q of chain){
   q.v+=(belt-q.v)*Math.min(1,dt*22);q.u+=dt*q.v
   const p=q.m.position,ground=s.sample(p.x,p.z)-s.p.y
   const compression=clamp(ground+.055-p.y+q.y,0,.19)
   if(compression>0)contacts++
   q.vy+=(compression*850-q.y*500-q.vy*36)*dt;q.y+=q.vy*dt
   if(compression)q.v*=Math.exp(-compression*dt*6)
  }
  for(let pass=0;pass<3;pass++)chain.forEach((q,i)=>{
   const next=chain[(i+1)%count],error=(next.u+(i===count-1?total:0)-q.u-step)*.5
   q.u+=error;next.u-=error
  })
  chain.forEach(pose)
  if(side===1)s.links='84 links · right contacts '+contacts
 })
}
function cut(s,x,z,r,amount){
 const v=s.at(x,z),before=s.floor(v.x,v.z)
 s.stamp(v.x,v.z,r,-amount)
 return Math.max(0,before-s.floor(v.x,v.z))*r*r
}
function field(g){g.soil='Loam'}
register('dozer','Bulldozer',s=>{
 tracked(s)
 const blade=group(s.root,0,.56,-2.45)
 box(blade,s.color,0,0,0,3.35,1,.24)
 box(blade,metal,0,-.46,-.15,3.4,.14,.22)
 for(const side of [-1,1])box(blade,dark,side*.78,0,.94,.14,.18,2)
 let moved=0,next=0
 s.updates.push(dt=>{
  blade.position.y=clamp(blade.position.y+s.axis('KeyE','KeyQ')*dt,.31,1.8)
  if(s.speed>.3&&blade.position.y<.62&&s.time>=next){
   next=s.time+.1
   for(const x of [-1,0,1]){
    const soil=cut(s,x,-2.5,.8,.62-blade.position.y)
    const v=s.at(x,-3.4)
    if(soil)s.stamp(v.x,v.z,.8,soil)
    moved+=soil
   }
  }
  s.info='Blade '+blade.position.y.toFixed(2)+' m · pushed '+moved.toFixed(2)+' m³ est.'
 })
},{course:field,help:'WASD tracks · Q/E lower/raise blade'})
function axles(s,width,zs,r=.4){
 s.radius=r
 for(const z of zs)for(const side of [-1,1])s.axles.push(wheel(s.root,side*width,r,z,r))
}
register('skid','Skid steer',s=>{
 s.skid=true;s.turn=1.8;s.top=6
 box(s.root,s.color,0,.67,0,1.5,.65,2.4);cab(s.root,dark,1,0,1.3);axles(s,.78,[-.78,.78])
 const lift=group(s.root,0,1,.7)
 for(const side of [-1,1])box(lift,s.color,.83*side,0,-1.1,.13,.23,2.35)
 const bucket=group(lift,0,0,-2.3)
 box(bucket,metal,0,0,0,2,.57,.13);box(bucket,metal,0,-.24,-.34,2,.13,.8)
 const soil=box(bucket,0x805234,0,-.12,-.4,1.8,.26,.6);soil.visible=false
 let load=0,next=0
 lift.rotation.x=-.29
 s.updates.push(dt=>{
  lift.rotation.x=clamp(lift.rotation.x+s.axis('KeyE','KeyQ')*dt,-.34,.65)
  bucket.rotation.x=clamp(bucket.rotation.x+s.axis('KeyZ','KeyX')*dt*2,-1.3,.35)
  s.axles.forEach((m,i)=>m.rotation.x+=(i%2?-1:1)*s.steer*dt*3)
  if(s.time>=next){
   next=s.time+.12
   if(bucket.rotation.x<-.7&&load>0){
    const v=s.at(0,-2.25);s.stamp(v.x,v.z,1,load);load=0
   }else if(lift.rotation.x<-.24&&s.speed>.25&&load<.65)load+=cut(s,0,-2,.9,.12)
  }
  soil.visible=load>0
  s.info='Bucket '+load.toFixed(2)+' m³ est. · lift '+lift.rotation.x.toFixed(2)
 })
},{course:field,help:'WASD skid · Q/E lift · Z/X curl/dump'})
register('combine','Combine harvester',s=>{
 s.top=6
 const p=s.root
 box(p,s.color,0,1.25,0,2.35,1.43,3.86);cab(p,white,1.7,-1.1,2)
 axles(s,1.18,[-1.1,1.36],.63)
 const header=group(p,0,.6,-2.65)
 box(header,dark,0,-.32,0,4.9,.2,1.1)
 const reel=group(header)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  box(reel,amber,0,.36*Math.sin(a),.36*Math.cos(a),4.85,.07,.07)
 }
 for(const x of [-2.3,0,2.3])box(reel,metal,x,0,0,.08,.8,.08)
 let crop=[],harvest=0
 s.setup.push(()=>{
  crop=[];harvest=0
  for(let i=-4;i<=4;i++)for(let j=0;j<24;j++){
   const v=s.at(i*.5,-5-j*.95)
   crop.push(box(s.extras,0xe0b649,v.x,s.floor(v.x,v.z)+.56,v.z,.24,1.12,.25))
  }
 })
 s.updates.push(dt=>{
  header.position.y=clamp(header.position.y+s.axis('KeyE','KeyQ')*dt,.5,1.8)
  const v=s.at(0,-2.65)
  if(header.position.y<1.1){
   reel.rotation.x-=dt*5
   for(const m of crop)if(m.visible&&Math.hypot(v.x-m.position.x,v.z-m.position.z)<2.49){m.visible=false;harvest++}
  }
  s.info='Harvest '+harvest+' / '+crop.length+' · header '+header.position.y.toFixed(1)
 })
},{course:field,help:'WASD harvest · Q/E lower/raise header'})
function edge(s,key,fn){
 let held=false
 s.updates.push(()=>{if(s.k[key]&&!held)fn();held=s.k[key]})
}
register('tractor','Tractor and plow',s=>{
 const p=s.root
 box(p,s.color,0,.98,-.48,1.4,.9,3.2);cab(p,dark,1.32,.54)
 box(p,dark,.52,1.87,-1.2,.12,1.14,.12)
 axles(s,.92,[-1.46],.47);axles(s,1,[.91],.78)
 const tool=group(p,0,.52,2.32)
 box(tool,0xb43925,0,0,0,3,.16,.18);box(tool,dark,0,0,-.6,.12,.16,1.3)
 for(let i=-2;i<=2;i++)box(tool,metal,.58*i,-.28,0,.19,.52,.31).rotation.x=.4
 let attached=true,work=0,next=0
 edge(s,'KeyF',()=>{
  if(attached){s.extras.attach(tool);attached=false}
  else if(tool.position.distanceTo(s.at(0,2.32))<2){p.attach(tool);tool.position.set(0,.52,2.32);tool.rotation.set(0,0,0);attached=true}
 })
 s.updates.push(dt=>{
  if(attached){
   tool.position.y=clamp(tool.position.y+dt*s.axis('KeyE','KeyQ'),.4,1.36)
   if(tool.position.y<.6&&s.time>=next&&s.speed>.25){
    next=s.time+.1
    for(let i=-2;i<=2;i++)work+=cut(s,i*.58,2.32,.35,.13)
   }
  }
  s.info=(attached?'Hitched':'Detached')+' · tilled '+work.toFixed(2)+' m³ est.'
 })
},{course:field,help:'WASD drive · F hitch/release · Q/E plow height'})
function rod(parent,color,a,b,r=.047){
 const from=new V(...a),to=new V(...b),mid=from.clone().lerp(to,.5)
 const m=mesh(parent,new T.CylinderGeometry(r,r,from.distanceTo(to),10),color,...mid.toArray())
 m.quaternion.setFromUnitVectors(new V(0,1,0),to.sub(from).normalize());return m
}
function twoWheels(s,bike=false){
 const p=s.root,r=.35,front=group(p,0,r,-.85)
 s.span=.38;s.radius=r;s.axles.push(wheel(front,0,0,0,r,bike?.07:.19),wheel(p,0,r,.85,r,bike?.07:.22))
 rod(p,s.color,[0,.35,.85],[0,.97,.3]);rod(p,s.color,[0,.97,.3],[0,.4,0]);rod(p,s.color,[0,.4,0],[0,.35,.85])
 rod(p,s.color,[0,.4,0],[0,1,-.57]);rod(p,s.color,[0,.97,.3],[0,1,-.57])
 rod(front,metal,[0,0,0],[0,.85,.34]);box(front,dark,0,.85,.34,.75,.065,.06)
 box(p,dark,0,1,.3,.31,.11,.45)
 if(!bike){box(p,metal,0,.6,0,.41,.43,.6);box(p,s.color,0,.91,-.26,.48,.32,.62);box(front,white,0,.6,0,.34,.21,.14)}
 const rider=group(p,0,1.05,.25)
 box(rider,glass,0,.29,-.12,.4,.57,.27).rotation.x=-.34
 mesh(rider,new T.SphereGeometry(.18,14,10),white,0,.71,-.27)
 for(const i of [-1,1])rod(rider,dark,[i*.19,.48,-.16],[i*.29,.16,-.75],.065)
 let lean=0
 s.top=bike?12:37;s.accel=bike?3:9
 s.integrate=(s,dt)=>{
  s.turn=Math.min(1.5,Math.max(.65,8/Math.max(1,s.speed)))
  land(s,dt)
  const target=clamp(Math.atan(s.speed*s.turn*s.steer/9.81),-.84,.84)
  lean=T.MathUtils.damp(lean,target,6,dt);s.roll+=lean
  front.rotation.y=s.steer*.42/(1+Math.abs(s.speed)*.25)
  s.info='Lean '+Math.round(lean*180/Math.PI)+'°'
 }
}
register('motorbike','Motorcycle',s=>twoWheels(s))
register('cycle','Bicycle',s=>{
 twoWheels(s,true)
 const crank=group(s.root,0,.4,0)
 for(const i of [-1,1]){
  box(crank,metal,0,i*.1,0,.045,.22,.05);box(crank,dark,.15*i,i*.2,0,.3,.05,.13)
 }
 const motion=s.integrate
 s.integrate=(s,dt)=>{
  const cadence=Math.abs(s.speed)*9.55/.95
  s.accel=3.4*clamp(1-cadence/150,.12,1)
  motion(s,dt)
  if(s.gas)crank.rotation.x-=dt*s.speed/.95
  s.info+=' · cadence '+(s.gas?Math.round(cadence):0)+' rpm'
 }
})
function quad(s,utility){
 const p=s.root,w=utility?.89:.61
 s.accel=utility?5:7;s.top=utility?15:18
 box(p,s.color,0,.62,0,w*2,.43,utility?3:2)
 axles(s,w,utility?[-1.05,1.05]:[-.72,.72],.38)
 if(utility){
  for(const i of [-1,1])for(const j of [-1,1])box(p,dark,i*.81,1.37,j*.7,.09,1.36,.09)
  box(p,s.color,0,2,0,1.85,.12,1.7)
  for(const i of [-1,1])box(p,dark,i*.42,1.19,.4,.65,.82,.22)
  box(p,metal,0,1,1.12,1.63,.33,.72)
 }else{
  box(p,dark,0,.93,.21,.61,.23,.89)
  box(p,metal,0,1.19,-.53,.91,.09,.1)
 }
 const offsets=s.axles.map(m=>m.position.clone())
 s.updates.push(dt=>{
  let flex=0
  offsets.forEach((v,i)=>{
   const travel=clamp(s.sample(v.x,v.z)-s.p.y,-.23,.23)
   const a=s.axles[i];a.position.y=T.MathUtils.damp(a.position.y,v.y+travel,14,dt)
   a.rotation.y=i<2?s.steer*.37:0;flex=Math.max(flex,Math.abs(a.position.y-v.y))
  })
  s.info=(utility?'Utility':'Sport')+' · suspension '+Math.round(flex*1000)+' mm'
 })
}
function bumps(g){g.land=g.land.map((_,i)=>Math.sin(i%65*.92)*Math.cos(Math.floor(i/65)*1.3)*.24)}
register('atv','ATV',s=>quad(s,false),{course:bumps})
register('utv','UTV',s=>quad(s,true),{course:bumps})
register('kart','Go-kart',s=>{
 const p=s.root
 s.top=24;s.accel=8.4;s.span=.63
 box(p,s.color,0,.22,0,1.16,.15,1.94)
 axles(s,.64,[-.68,.68],.21)
 box(p,dark,0,.48,.36,.56,.52,.18)
 box(p,metal,.32,.42,.79,.47,.32,.45)
 box(p,s.color,0,.35,-.92,1.42,.18,.24)
 mesh(p,new T.TorusGeometry(.19,.032,6,18),dark,0,.69,-.24)
 s.integrate=(s,dt)=>{
  const a=s.steer*.42/(1+.025*s.speed*s.speed)
  s.turn=Math.min(2.2,Math.tan(Math.abs(a))*Math.max(3,Math.abs(s.speed))/1.36)
  land(s,dt)
  for(let i=0;i<2;i++)s.axles[i].rotation.y=Math.atan2(1.36*Math.sin(a),1.36*Math.cos(a)+(i?1:-1)*.64*Math.sin(a))
  s.info='Ackermann '+s.axles.slice(0,2).map(m=>Math.round(m.rotation.y*57.3)).join(' / ')+'°'
 }
})
register('fork','Forklift',s=>{
 const p=s.root
 s.top=4;s.turn=.94
 box(p,s.color,0,.63,0,1.5,.73,2.15);cab(p,dark,1,.16,1.2)
 axles(s,.68,[-.76,.78],.3)
 const lift=group(p,0,.08,-1.23)
 for(const k of [-1,1]){
  box(p,metal,.55*k,1.56,-1.15,.13,3.12,.15)
  box(lift,dark,.38*k,0,-.66,.13,.09,1.33)
 }
 box(lift,metal,0,.18,0,1.35,.45,.09)
 let load,carried=false,armed=true
 s.setup.push(()=>{
  load=group(s.extras);load.position.copy(s.at(0,-4))
  box(load,0xad7135,0,.18,0,1.38,.14,1.25)
  for(const i of [-1,0,1])box(load,0xa6723d,.61*i,.07,0,.11,.14,1.25)
  box(load,0xd4a46b,0,.66,0,1.18,.86,1)
  for(const i of [-1,1])box(load,dark,i*.4,.66,0,.045,.89,1.03)
 })
 edge(s,'KeyF',()=>{
  if(carried&&lift.position.y<.27){
   s.extras.attach(load);load.position.y=s.floor(load.position.x,load.position.z)
   carried=false;armed=false
  }
 })
 s.updates.push(dt=>{
  const gap=load.getWorldPosition(new V()).distanceTo(s.at(0,-1.93))
  if(!carried&&gap>.9)armed=true
  if(!carried&&armed&&gap<.41&&lift.position.y<.18){
   lift.add(load);load.position.set(0,-.04,-.7);load.rotation.set(0,0,0);carried=true
  }
  lift.position.y=clamp(lift.position.y+dt*s.axis('KeyE','KeyQ'),.08,2.65)
  s.top=carried?3-lift.position.y*.62:4
  s.info=(carried?'Pallet loaded':'Pallet free')+' · forks '+lift.position.y.toFixed(2)+' m'
 })
},{help:'Drive into pallet · Q/E forks · F release when low'})
register('dump','Articulated dump truck',s=>{
 const p=s.root
 s.top=9;s.accel=3
 box(p,s.color,0,.93,-1,2.16,.91,2.4);cab(p,white,1.31,-1)
 axles(s,1,[-1.37],.65)
 const back=group(p,0,0,.25),bed=group(back,0,1.25,3.85)
 box(back,dark,0,.8,1.87,1.55,.45,3.8)
 for(const i of [-1,1])for(const z of [1.84,3.1])s.axles.push(wheel(back,i,.65,z,.65,.48))
 box(bed,s.color,0,0,-1.71,2.41,.19,3.5)
 for(const i of [-1,1])box(bed,s.color,i*1.18,.55,-1.71,.13,1.1,3.5)
 box(bed,s.color,0,.57,-3.42,2.46,1.3,.14)
 const gravel=box(bed,0x805940,0,.39,-1.71,2.24,.58,3.25)
 s.integrate=(s,dt)=>{
  back.rotation.y=T.MathUtils.damp(back.rotation.y,-.56*s.steer,4,dt)
  const steer=s.steer;s.steer=-back.rotation.y/.56;s.turn=.73;land(s,dt);s.steer=steer
  bed.rotation.x=clamp(bed.rotation.x+s.axis('KeyE','KeyQ')*dt*.67,0,1.02)
  if(gravel.visible&&bed.rotation.x>.63){
   const v=bed.getWorldPosition(new V());s.stamp(v.x,v.z,2,1.2);gravel.visible=false
  }
  s.info='Joint '+Math.round(back.rotation.y*57)+'° · '+(gravel.visible?'Loaded':'Unloaded')
 }
},{course:field,help:'WASD articulated steering · E tip · Q lower'})
register('trainroad','Road train',s=>{
 const p=s.root
 box(p,metal,0,.69,0,1.95,.38,4.25);cab(p,s.color,.88,-1.22,1.9)
 axles(s,.98,[-1.28,1.38],.49)
 s.top=12;s.accel=2.6;s.turn=.54
 const trailers=[]
 s.setup.push(()=>{
  for(let i=0;i<3;i++){
   const draw=group(s.extras),v=s.at(0,2.15+i*4.5)
   draw.position.copy(v);draw.rotation.y=s.yaw
   box(draw,dark,0,.6,2.28,.27,.22,4.5)
   box(draw,i%2?white:s.color,0,1.44,2.37,1.95,1.54,3.85)
   for(const k of [-1,1]){
    box(draw,metal,k*.91,1.44,4.31,.08,1.54,.07)
    box(draw,0xc63923,k*.73,.71,4.33,.3,.14,.08)
    for(let j=0;j<9;j++)box(draw,metal,k*.99,1.44,.5+j*.46,.036,1.48,.05)
   }
   for(const x of [-1,1])for(const z of [2.95,3.73])s.axles.push(wheel(draw,x,.49,z,.49))
   trailers.push({draw,axle:s.at(0,5.5+i*4.5)})
  }
 })
 s.updates.push(()=>{
  let pin=s.at(0,2.15),last=s.yaw,peak=0
  for(const t of trailers){
   const theta=Math.atan2(t.axle.x-pin.x,t.axle.z-pin.z)
   const bend=clamp(Math.atan2(Math.sin(theta-last),Math.cos(theta-last)),-1.27,1.27)
   last+=bend;peak=Math.max(peak,Math.abs(bend))
   const dir=new V(Math.sin(last),0,Math.cos(last))
   t.draw.position.copy(pin);t.draw.rotation.y=last
   t.axle.copy(pin).addScaledVector(dir,3.35)
   pin.addScaledVector(dir,4.5);pin.y=s.floor(pin.x,pin.z)
  }
  s.info='3 trailers · peak bend '+Math.round(peak*57.3)+'°'
 })
},{help:'WASD drive · Space brake · overhead camera recommended'})
register('rail','Railway locomotive',s=>{
 const p=s.root,radius=13
 box(p,s.color,0,1.18,0,2.35,1.6,4.8);cab(p,dark,1.86,-1.44,2.16)
 axles(s,.78,[-1.57,1.57],.41)
 let origin,angle,travel=0,red=true,lamp
 const cars=[]
 function point(a,r=radius){return new V(radius-r*Math.cos(a),0,-r*Math.sin(a)).applyAxisAngle(new V(0,1,0),angle).add(origin)}
 function place(m,a){m.position.copy(point(a));m.position.y=s.floor(m.position.x,m.position.z)+.13;m.rotation.y=angle-a}
 s.setup.push(()=>{
  origin=s.p.clone();angle=s.yaw
  for(let i=0;i<104;i++){
   const a=i*Math.PI/52,tie=group(s.extras);place(tie,a)
   box(tie,0x604738,0,-.08,0,2.37,.09,.2)
   for(const x of [-.78,.78])box(tie,metal,x,0,0,.1,.1,.88)
  }
  const sign=group(s.extras);place(sign,1);box(sign,dark,-2,1.3,0,.15,2.6,.15)
  lamp=box(sign,0xeb2f21,-2,2.5,0,.5,.58,.31)
  for(let i=1;i<=2;i++){
   const car=group(s.extras);cars.push(car)
   box(car,i===1?glass:0xb2492a,0,1.25,0,2.2,1.68,4.68)
   for(const x of [-.78,.78])for(const z of [-1.46,1.46])s.axles.push(wheel(car,x,.41,z,.41))
  }
 })
 edge(s,'KeyF',()=>red=!red)
 s.integrate=(s,dt)=>{
  const left=(10-travel%(2*Math.PI*radius)+2*Math.PI*radius)%(2*Math.PI*radius)
  s.speed=clamp(s.speed+dt*(s.gas*2-s.speed*.04),-6,17)
  if(s.brake)s.speed*=Math.exp(-dt*3)
  if(red&&s.speed>0)s.speed=Math.min(s.speed,Math.sqrt(5*left),left/dt)
  travel+=dt*s.speed;const a=travel/radius
  place(p,a);s.yaw=angle-a
  cars.forEach((m,i)=>place(m,a-(i+1)*5.12/radius))
  lamp.material.color.setHex(red?0xf04123:0x21f284)
  s.info=(red?'Red':'Green')+' · rail '+travel.toFixed(1)+' m · 2 wagons'
 }
},{help:'W/S traction · Space brake · F switch signal'})
function lake(g){g.water='Lake';g.sea=0;g.land.fill(-3)}
function afloat(s,dt){
 const y=s.water(),depth=y-s.floor(s.p.x,s.p.z)
 if(s.g.water!=='Lake'&&s.g.water!=='River'||depth<.25){
  s.speed*=Math.exp(-dt*5);s.p.y=s.floor(s.p.x,s.p.z);s.info='Beached';return
 }
 const throttle=s.gas*4.2,drag=.14*s.speed+.021*s.speed*Math.abs(s.speed)
 s.speed+=dt*(throttle-drag)
 if(s.brake)s.speed*=Math.exp(-dt*1.4)
 const yawRate=s.steer*clamp(.19*s.speed,-.7,.7)
 s.yaw+=yawRate*dt;s.move(s.speed*dt)
 const swell=.09*Math.sin(2*s.time+s.p.z*.55)
 s.vz+=dt*((y+swell-s.p.y)*24-s.vz*6)
 s.p.y=Math.max(s.floor(s.p.x,s.p.z),s.p.y+s.vz*dt)
 s.roll=T.MathUtils.damp(s.roll,-yawRate*.29+.03*Math.sin(s.time*3),3,dt)
 s.pitch=.06*Math.sin(s.time*2)+.012*throttle
 s.info='Afloat · depth '+depth.toFixed(1)+' m · heave '+s.p.y.toFixed(2)
}
register('boat','Motorboat',s=>{
 const p=s.root
 box(p,s.color,0,.13,.2,2,.73,3.8)
 for(const side of [-1,1]){
  box(p,white,side*.95,.45,.2,.12,.28,3.9)
  box(p,s.color,side*.5,.13,-2.12,.93,.71,1.25).rotation.y=side*.49
 }
 box(p,glass,0,.82,-.7,1.84,.68,.13).rotation.x=-.3
 box(p,white,0,.75,.58,1.63,.45,.6)
 const engine=box(p,dark,0,.22,2.38,.58,1.24,.62)
 s.integrate=afloat;s.updates.push(()=>engine.rotation.y=-s.steer*.52)
},{course:lake,help:'W/S propeller · A/D rudder · Space slow'})
function propeller(parent,x,y,z,size,flat=true){
 const m=group(parent,x,y,z)
 box(m,dark,0,0,0,size,.055,.108)
 box(m,metal,0,0,0,flat?.108:.055,flat?.055:size,flat?size:.108)
 return m
}
function flightField(g){g.extent='Endless';g.hills=0}
function altitude(s,dt,acceleration){
 s.vz+=acceleration*dt
 const floor=s.floor(s.p.x,s.p.z)
 s.p.y+=s.vz*dt
 if(s.p.y<=floor){
  if(s.vz< -5){s.speed*=.34;s.hard=true}
  s.p.y=floor;s.vz=0
 }
 return s.p.y-floor
}
register('plane','Light aircraft',s=>{
 const p=s.root
 box(p,s.color,0,1.02,0,.96,.94,5.4)
 box(p,white,0,1.16,-.28,8.6,.16,1.37)
 box(p,glass,0,1.61,-.56,.83,.56,1.47)
 box(p,white,0,1.19,2.42,3.12,.14,.82)
 box(p,s.color,0,1.73,2.43,.14,1.24,.84)
 axles(s,.86,[-.78],.28);s.axles.push(wheel(p,0,.27,1.96,.27))
 const prop=propeller(p,0,1.1,-2.85,2,false)
 s.integrate=(s,dt)=>{
  const ground=s.p.y<=s.floor(s.p.x,s.p.z)+.01
  const elevator=s.axis('KeyE','KeyQ')
  s.pitch=T.MathUtils.damp(s.pitch,elevator*.28,3,dt)
  s.roll=T.MathUtils.damp(s.roll,s.steer*.72,3,dt)
  const lift=s.speed**2*(.027+.12*s.pitch)*Math.cos(s.roll)
  s.speed=clamp(s.speed+dt*(s.gas*8-.006*s.speed**2-9.81*Math.sin(s.pitch)-(ground&&s.brake?15:0)),0,42)
  s.yaw+=dt*(ground?s.steer*Math.min(.55,s.speed*.15):9.81*Math.tan(s.roll)/Math.max(s.speed,4))
  s.move(s.speed*dt)
  const h=altitude(s,dt,clamp(lift,0,21)-9.81-s.vz*1.3)
  prop.rotation.z+=dt*(5+2*s.speed)
  s.info=(ground?'Runway':s.speed<11?'Stall':'Flight')+' · AGL '+h.toFixed(1)+' m'+(s.hard?' · hard landing':'')
 }
},{course:flightField,help:'W/S thrust · E/Q pitch · A/D bank · Space brake'})
function rotary(s,drone=false){
 let spin=0,side=0
 s.integrate=(s,dt)=>{
  const lift=s.axis('KeyE','KeyQ')
  spin=T.MathUtils.damp(spin,1,drone?8:2,dt)
  const tilt=s.axis('KeyZ','KeyX')
  s.pitch=T.MathUtils.damp(s.pitch,-s.gas*.35,drone?6:3,dt)
  s.roll=T.MathUtils.damp(s.roll,tilt*.4,drone?6:3,dt)
  s.yaw+=s.steer*dt*(drone?2:1.15)
  const vertical=9.81*(spin-1)+lift*(drone?8:5)*spin-s.vz*(drone?2:1)
  const h=altitude(s,dt,vertical)
  s.speed+=dt*(-Math.sin(s.pitch)*12*spin-s.speed*(s.brake?4:drone?.65:.29))
  side+=dt*(-Math.sin(s.roll)*10*spin-side*(s.brake?4:.65))
  if(h>.02){
   s.move(s.speed*dt)
   s.p.x+=side*Math.cos(s.yaw)*dt;s.p.z-=side*Math.sin(s.yaw)*dt
  }else s.speed=side=0
  s.spin=spin;s.side=side
  s.info='AGL '+h.toFixed(1)+' m · climb '+s.vz.toFixed(1)+' m/s'+(s.hard?' · hard landing':'')
 }
}
const pilot='E/Q rise/descend · W/S pitch · A/D yaw · Z/X slide · Space slow'
register('heli','Helicopter',s=>{
 const p=s.root
 box(p,s.color,0,1,0,1.5,1.3,2.8)
 box(p,glass,0,1,-1.44,1.45,1.18,.68)
 box(p,s.color,0,1.23,2.91,.28,.35,3.3)
 box(p,white,0,1.51,4.48,.12,1.24,.53)
 for(const i of [-1,1]){
  box(p,dark,.89*i,.1,0,.12,.15,3.75)
  for(const z of [-.83,.83])rod(p,metal,[i*.89,.1,z],[i*.6,.57,z])
 }
 box(p,dark,0,1.87,0,.14,.65,.14)
 const main=propeller(p,0,2.17,0,7.6),tail=propeller(p,.22,1.61,4.48,1.25,false)
 tail.rotation.y=Math.PI/2
 rotary(s)
 s.updates.push(dt=>{main.rotation.y+=dt*28*s.spin;tail.rotateZ(dt*45*s.spin)})
},{course:flightField,help:pilot})
register('drone','Quadcopter',s=>{
 const p=s.root
 s.span=.45
 box(p,s.color,0,.25,0,.46,.28,.61)
 box(p,dark,0,.14,-.34,.21,.22,.21)
 const rotors=[]
 for(const i of [-1,1])for(const j of [-1,1]){
  rod(p,metal,[0,.24,0],[.65*i,.24,.65*j])
  box(p,j<0?0xe03227:0x37d49a,i*.65,.24,j*.65,.16,.24,.16)
  rotors.push([propeller(p,.65*i,.39,.65*j,1),i,j])
 }
 rotary(s,true)
 s.updates.push(dt=>{
  for(const [m,i,j] of rotors)m.rotation.y+=dt*i*j*(42+s.pitch*j*9+s.roll*i*9+s.steer*i*j*3)*s.spin
  s.info+=' · lateral '+s.side.toFixed(1)
 })
},{course:flightField,help:pilot})
register('amphib','Amphibious carrier',s=>{
 box(s.root,s.color,0,.75,0,2.26,.96,4.23)
 cab(s.root,glass,1.19,-.38,1.8)
 axles(s,1.15,[-1.46,0,1.46],.48)
 const prop=propeller(s.root,0,.44,2.34,.83,false)
 let wet=false
 s.integrate=(s,dt)=>{
  const depth=s.water()-s.floor(s.p.x,s.p.z)
  if(depth>(wet?.31:.52)&&['Lake','River'].includes(s.g.water)){
   wet=true;afloat(s,dt);prop.rotation.z+=s.speed*dt*3
   s.info='Marine · '+s.info
  }else{
   wet=false;s.vz=0;land(s,dt);s.info='Land · six-wheel drive'
  }
 }
},{course(g){
 g.water='Lake';g.sea=0
 g.land=g.land.map((_,i)=>clamp((Math.floor(i/65)-39)*.22,-3,1))
},help:'WASD drive · automatic water transition'})
function finishModel(s){
 const {root:p,type:{id},color}=s
 if(['dozer','crawler','tractor','dump','skid','combine','trainroad','fork','amphib'].includes(id)){
  const dims={dozer:[1.83,1.15,2.32],crawler:[1.83,1.15,2.32],tractor:[1,.8,2.54],dump:[.18,.92,2.6],skid:[1.2,.82,2.21],combine:[1.95,1.24,2.95],trainroad:[2.12,.96,2.19],fork:[1.09,.72,2.2],amphib:[2.13,1,2.41]}
  const [back,width,roof]=dims[id]
  for(const side of [-1,1]){
   box(p,dark,side*width*.71,.91,back,.38,.24,.09)
   box(p,0xd73324,side*width*.71,.93,back+.045,.28,.12,.038)
   box(p,white,side*width*.55,roof-.17,back*.21,.26,.12,.14)
  }
  mesh(p,new T.CylinderGeometry(.073,.093,.16,10),0xff772b,-.39,roof,back*.24)
  if(['dozer','crawler'].includes(id)){
   box(p,dark,0,.87,back,1.09,.44,.06)
   for(let j=0;j<5;j++)box(p,metal,0,.71+j*.08,back+.04,1.02,.029,.032)
   box(p,dark,.8,1.68,-1,.13,1.5,.13)
   for(const x of [-1.05,1.05])box(p,color,x,1.02,0,.64,.13,3.96)
  }
 }
 if(id==='plane'){
  for(const k of [-1,1]){
   box(p,k===1?0x30c59b:0xe33b39,k*4.23,1.17,-.28,.18,.19,1.38)
   box(p,color,k*3.75,1.25,-.28,.32,.025,1.38)
   rod(p,metal,[k*.43,.76,-.26],[k*2.73,1.08,-.26])
  }
 }
 if(id==='boat')for(const side of [-1,1]){
  rod(p,metal,[side*.91,.78,-1.9],[side*.91,.78,-.55])
  for(const z of [-1.85,-.65])rod(p,metal,[side*.91,.47,z],[side*.91,.78,z])
 }
}
function courseArt(s){
 const id=s.type.id,p=s.extras
 if(!s.g.course22)return
 if(['plane','heli','drone','kart','motorbike','trainroad','cycle','fork'].includes(id)){
  box(p,0x374550,0,-.05,0,15,.12,62)
  for(const k of [-1,1]){
   box(p,white,k*7,.016,0,.14,.008,62)
   for(let j=0;j<8;j++){
    box(p,0xfce28b,k*7.35,.07,j*8-28,.18,.13,.35)
    box(p,white,k*2.41,.016,j*8-28,.14,.009,3.62)
   }
  }
  for(const z of [-26,24])for(let i=-3;i<=3;i++)box(p,white,i*1.57,.018,z,.78,.01,3)
 }
 if(id==='boat')return
 for(const k of [-1,1])for(let i=0;i<9;i++){
  const x=k*(18+Math.sin(i*34)*4),z=i*6.5-26,h=s.floor(x,z),height=2.2+Math.cos(i*7)*.73
  box(p,0x74503c,x,h+.7,z,.24,1.4,.24)
  mesh(p,new T.ConeGeometry(1.15,height,8),i%2?0x2e6953:0x285c51,x,h+height*.78,z)
 }
}
const starter={version:1,name:'Mesa six',controller:'land',top:16,accel:5,turn:1.15,parts:[
 {size:[1.9,.76,3.8],at:[0,.76,0],color:'paint'},
 {size:[1.65,.89,1.62],at:[0,1.52,-.52],color:'#28455b'},
 {size:[1.81,.16,1.78],at:[0,2,-.52],color:'paint'}
],wheels:{width:1,axles:[-1.35,.18,1.38],radius:.43}}
function checkSpec(m){
 const vector=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<=30)
 const positive=n=>Number.isFinite(n)&&n>0&&n<=100
 if(m?.version!==1||typeof m.name!=='string'||!m.name.trim()||m.name.length>60||!['land','skid','boat','rotor'].includes(m.controller))throw Error('Check version, name and controller')
 if(![m.top,m.accel,m.turn].every(positive)||m.turn>5)throw Error('Invalid speed, acceleration or turn rate')
 if(!Array.isArray(m.parts)||!m.parts.length||m.parts.length>120||!m.parts.every(b=>vector(b.at)&&vector(b.size)&&b.size.every(positive)&&(b.color==='paint'||/^#[0-9a-f]{6}$/i.test(b.color))))throw Error('Check part positions, sizes and colors')
 const a=m.wheels
 if(a&&(!positive(a.width)||!positive(a.radius)||!Array.isArray(a.axles)||a.axles.length>16||!a.axles.every(v=>Number.isFinite(v)&&Math.abs(v)<=30)))throw Error('Invalid axle geometry')
 return m
}
function custom(s){
 const m=checkSpec(s.o.spec22)
 for(const part of m.parts)box(s.root,part.color==='paint'?s.color:part.color,...part.at,...part.size)
 if(m.wheels)axles(s,m.wheels.width,m.wheels.axles,m.wheels.radius)
 if(m.controller==='boat')s.integrate=afloat
 if(m.controller==='rotor')rotary(s,true)
 const motion=s.integrate||land
 Object.assign(s,{top:m.top,accel:m.accel,turn:m.turn,skid:m.controller==='skid'})
 s.integrate=(s,dt)=>{
  motion(s,dt);s.speed=clamp(s.speed,-s.top,s.top)
  s.info=m.name+' · '+m.controller+' · '+m.parts.length+' parts'
 }
}
register('custom','Custom vehicle SDK',custom)
function sdk(d,current){
 const src=d.querySelector('textarea'),msg=d.querySelector('output')
 src.value=JSON.stringify(current?.spec22||starter,null,2)
 d.querySelector('#import22').onchange=async e=>{
  try{const f=e.target.files[0];if(f.size>100000)throw Error('Limit 100 kB')
   src.value=JSON.stringify(checkSpec(JSON.parse(await f.text())),null,2);msg.textContent='Imported'
  }catch(e){msg.textContent=e.message}
 }
 function read(){
  try{
   const spec=checkSpec(JSON.parse(src.value))
   msg.textContent='Valid · '+spec.name;return spec
  }catch(e){msg.textContent=e.message}
 }
 d.querySelector('#verify22').onclick=read
 d.querySelector('#save22').onclick=()=>{
  const spec=read();if(!spec)return
  const link=document.createElement('a')
  link.download='vehicle.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(spec,null,2)],{type:'application/json'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
 return read
}
// tools
