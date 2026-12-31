import * as T from 'three'
const systems=[],{clamp}=T.MathUtils,owned=new Set()
let panel,driver,output
export function configure(after,get,set){
 const b=document.createElement('button')
 b.id='physics27';b.textContent='Realism 27';after.after(b)
 b.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.id='setup27'
  dialog.innerHTML='<h3>Vehicle realism</h3><label><input type="checkbox"> Enable Realism 27 with Crash 26 and Dynamics 25</label><p>Play a soft-body rig and open Vehicle systems for live controls.</p><!-- options --><button>Apply</button> <button>Cancel</button>'
  document.body.append(dialog)
  const enable=dialog.querySelector('input')
  enable.checked=!!get()
  dialog.querySelector('button').onclick=()=>{set(enable.checked);dialog.close()}
  dialog.lastElementChild.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove();dialog.showModal()
 }
}
function add(d,mesh){
 d.s.d25.scene.add(mesh);owned.add(mesh);return mesh
}
function remove(mesh){
 if(!owned.delete(mesh))return
 mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()
}
export function clear(){
 for(const item of owned)remove(item)
 panel?.remove();driver=panel=null
}
export function init(s,env){
 if(!s.c26||!env.g.realism27)return
 const d=s.r27={s,env,tools:[],age:0}
 for(const m of systems)m.init?.(d)
 restore(d,s.obj.damage27)
}
export function step(s,dt,fleet){
 const d=s.r27
 if(!d)return
 d.age+=dt;d.fleet=fleet
 for(const m of systems)m.step?.(d,dt)
}
export function hud(s){
 if(driver!==s){
  panel?.remove();driver=s;panel=null
  if(!s.r27)return
  panel=document.createElement('details');panel.id='live27'
  panel.style.cssText='position:fixed;left:12px;top:27%;max-height:61vh;overflow:auto;z-index:87;background:#081c29f5;color:#e0f6ff;padding:12px;border-left:3px solid #ffac59;border-radius:6px;max-width:350px;font:13px/1.6 system-ui'
  panel.innerHTML='<summary style="cursor:pointer">Vehicle systems · 27</summary><div></div>'
  output=panel.querySelector('div')
  for(const m of systems)for(const [label,fn] of Object.entries(m.actions||{})){
   const b=document.createElement('button');b.textContent=label
   b.onclick=()=>{s.asleep19=false;s.idle19=0;fn(s.r27)}
   panel.append(b)
  }
  document.body.append(panel)
 }
 if(panel?.open)output.innerText=systems.map(m=>m.read?.(s.r27)).filter(Boolean).join('\n')
}
const ids=f=>[f.a,f.b,f.c]
const center=nodes=>nodes.reduce((p,u)=>p.add(u.p),new T.Vector3()).divideScalar(nodes.length||1)
function panels(d){
 const faces=d.s.def.faces,list=[],seen=new Set()
 faces.forEach((f,i)=>{
  if(seen.has(i))return
  const group=[i],a=ids(f)
  const j=faces.findIndex((q,k)=>k>i&&!seen.has(k)&&q.color===f.color&&ids(q).filter(v=>a.includes(v)).length===2)
  if(j>=0){seen.add(j);group.push(j)}
  const nodes=[...new Set(group.flatMap(k=>ids(faces[k])))].map(id=>d.s.nodes[id])
  list.push({group,nodes,color:f.color})
 })
 return list
}
function shape(d,p,origin){
 const points=p.group.flatMap(i=>ids(d.s.def.faces[i]).map(id=>d.s.nodes[id].p.clone().sub(origin)))
 const geometry=new T.BufferGeometry().setFromPoints(points)
 geometry.computeVertexNormals()
 return new T.Mesh(geometry,new T.MeshStandardMaterial({color:p.color,side:T.DoubleSide}))
}
function drop(d,p){
 if(!p||p.free)return
 p.free=true
 const sim=d.s.d25
 for(const i of p.group)sim.loose.add(i)
 const pos=center(p.nodes),part=p.hinge||shape(d,p,pos)
 if(p.hinge)owned.delete(p.hinge)
 else part.position.copy(pos)
 sim.scene.add(part)
 const velocity=new T.Vector3()
 for(const u of p.nodes)velocity.addScaledVector(u.v,1/p.nodes.length)
 sim.parts.push({part,velocity,spin:2.5,age:0})
}
systems.push({
 init(d){d.panels=panels(d);d.drop=i=>drop(d,d.panels.find(p=>p.group.includes(i)))},
 actions:{'Detach panel':d=>drop(d,d.panels.find(p=>!p.free))},
 read:d=>'Panels '+d.panels.filter(p=>p.free).length+' free · '+d.panels.reduce((n,p)=>n+(p.free?p.group.length:0),0)+' faces removed'
})
function crack(d,p){
 if(p.free)return
 const origin=center(p.nodes),lines=[]
 for(const u of p.nodes){
  const mid=origin.clone().lerp(u.p,.43).addScaledVector(d.s.side,.045)
  lines.push(origin,mid,mid,u.p)
 }
 const geom=new T.BufferGeometry().setFromPoints(lines.map(v=>v.clone().sub(origin)))
 p.lines=add(d,new T.LineSegments(geom,new T.LineBasicMaterial({color:0xc6f4ff,depthTest:false})))
 p.lines.renderOrder=12;p.lines.position.copy(origin);p.base=d.s.rotation.clone().invert()
}
function glass(d,p,value){
 if(!p||p.free)return
 if(!p.lines&&value>=1)crack(d,p)
 if(value<2)return
 remove(p.lines);p.shattered=true;p.free=true
 for(const i of p.group){
  d.s.d25.loose.add(i)
  const v=ids(d.s.def.faces[i]).map(id=>d.s.nodes[id]),mid=center(v)
  for(let j=0;j<3;j++){
   const g=new T.BufferGeometry().setFromPoints([new T.Vector3(),v[j].p.clone().sub(mid),v[(j+1)%3].p.clone().sub(mid)])
   const part=new T.Mesh(g,new T.MeshBasicMaterial({color:0x9eddeb,side:T.DoubleSide,transparent:true,opacity:.7}))
   part.position.copy(mid);d.s.d25.scene.add(part)
   d.s.d25.parts.push({part,velocity:v[j].v.clone().addScaledVector(d.s.up,1+j),age:12,spin:8})
  }
 }
}
systems.push({
 init(d){
  d.glass=d.panels.filter(p=>['#27516a','#263844'].includes(p.color)||p.group.some(i=>d.s.def.faces[i].glass))
  d.hit=0
 },
 actions:{'Strike glass':d=>{const p=d.glass.find(p=>!p.free);if(p)glass(d,p,p.lines?2:1)}},
 step(d){
  if(d.s.impact>d.hit&&d.s.impact>7){
   d.hit=d.s.impact;glass(d,d.glass.find(p=>!p.free),d.hit>14?2:1)
  }
  for(const p of d.glass)if(p.lines){
   if(p.free){remove(p.lines);continue}
   p.lines.position.copy(center(p.nodes));p.lines.quaternion.copy(d.s.rotation).multiply(p.base)
  }
 },
 read:d=>'Glass '+d.glass.filter(p=>p.lines&&!p.free).length+' cracked · '+d.glass.filter(p=>p.shattered).length+' shattered'
})
systems.push({
 init(d){d.tears=0;d.front=new Set()},
 actions:{'Pull seam':d=>{
  const b=d.s.c26.beams.find(b=>!b.broken&&d.front.has(b))||d.s.c26.beams.find(b=>!b.broken)
  if(b)b.pull27=.12
 }},
 step(d,dt){
  for(const b of d.s.c26.beams){
   if(b.broken||b.failure25)continue
   const excess=Math.max(0,Math.max(b.pull27||0,b.strain||0)/(b.yield26||.07)-(d.front.has(b)?.42:.92))
   b.pull27=Math.max(0,(b.pull27||0)-dt*.4)
   b.tear27=(b.tear27||0)+excess*excess*dt*65
   if(b.tear27<1)continue
   b.failure25='Progressive chassis tear';d.tears++;d.front.delete(b)
   for(const next of b.near26)if(!next.broken&&!next.failure25)d.front.add(next)
  }
 },
 read:d=>'Torn seams '+d.tears+' · stressed neighbors '+d.front.size
})
function hinge(d,p,kind){
 if(!p||p.free||p.kind)return
 const anchor=[...p.nodes].sort((a,b)=>(kind==='Hood'?-1:1)*(a.n.z-b.n.z))[0]
 p.kind=kind;p.anchor=anchor;p.angle=p.rate=0
 p.hinge=add(d,shape(d,p,anchor.p))
 p.local=d.s.rotation.clone().invert()
 for(const i of p.group)d.s.d25.loose.add(i)
}
function toggle(d,kind){const p=d.panels.find(p=>p.kind===kind&&!p.free);if(p)p.open=!p.open}
systems.push({
 init(d){
  const mean=(p,k)=>p.nodes.reduce((v,u)=>v+u.n[k],0)/p.nodes.length
  const lids=d.panels.filter(p=>!d.glass.includes(p)&&mean(p,'y')>.62&&Math.abs(mean(p,'x'))<.35)
    .sort((a,b)=>mean(a,'z')-mean(b,'z'))
  hinge(d,lids[0],'Hood');hinge(d,lids.at(-1),'Trunk')
  for(const sign of [-1,1])hinge(d,d.panels.filter(p=>sign*mean(p,'x')>.4).sort((a,b)=>Math.abs(mean(a,'z'))-Math.abs(mean(b,'z')))[0],'Door')
 },
 actions:{'Door':d=>toggle(d,'Door'),'Hood':d=>toggle(d,'Hood'),'Trunk':d=>toggle(d,'Trunk')},
 step(d,dt){
  for(const p of d.panels)if(p.hinge&&!p.free){
   if(d.s.impact>18&&p.angle>.4){drop(d,p);continue}
   const target=p.open?1.12:0
   p.rate+=((target-p.angle)*48-10*p.rate-(p.open?d.s.speed**2*.006:0))*dt
   p.angle=clamp(p.angle+p.rate*dt,0,1.3)
   p.hinge.position.copy(p.anchor.p)
   p.hinge.quaternion.copy(d.s.rotation)
   if(p.kind==='Door')p.hinge.rotateY(Math.sign(p.anchor.n.x)*p.angle)
   else p.hinge.rotateX(p.kind==='Hood'?p.angle:-p.angle)
   p.hinge.quaternion.multiply(p.local)
  }
 },
 read:d=>d.panels.filter(p=>p.kind&&!p.free).map(p=>p.kind+' '+Math.round(p.angle*57.296)+'°').join(' · ')
})
function detach(d,p){
 if(p.detached)return
 p.detached=true;p.torn=true
 const velocity=d.s.vel.clone().addScaledVector(d.s.forward,p.v).addScaledVector(d.s.up,.8)
 d.s.d25.parts.push({part:p.mesh,velocity,spin:1.7,age:0,heavy:true})
 d.s.perWheel=0;d.s.shaftBroken=true
}
systems.push({
 actions:{'Break mounts':d=>{for(const p of d.s.c26.pack)detach(d,p)}},
 step(d){
  for(const p of d.s.c26.pack)if(p.torn&&p.peak>.29&&!p.detached)detach(d,p)
 },
 read:d=>d.s.c26.pack.map(p=>p.name+(p.detached?' detached':' mounted')).join(' · ')
})
function replaceGlass(d){
 for(const p of d.glass){
  if(p.lines)remove(p.lines)
  p.lines=null;p.free=p.shattered=false
  for(const i of p.group)d.s.d25.loose.delete(i)
 }
}
function tires(d){
 for(const u of d.s.hubs){
  u.leak27=0;u.air=1;u.pressure=u.n.psi||d.s.def.psi||32;u.heat=24;u.wear=0
  u.failure='';u.punctured=u.flat=u.crack26=false
  u.bend26=u.wall25=u.cord25=u.bearing26=u.bearingDrag26=0;u.grit26=false
 }
}
systems.push({
 actions:{'Replace glass':replaceGlass,'Service wheels':tires,'Full repair & restart':d=>d.env.repair()}
})
function snapshot(d){
 const s=d.s,inv=s.rotation.clone().invert()
 const state={
  beams:s.beams.map(b=>[b.rest/b.initial,!!b.broken,b.fatigue||0]),
  body:s.nodes.map(u=>u.p.clone().sub(s.mesh.position).applyQuaternion(inv).toArray()),
  wheels:s.hubs.map(u=>[u.air??1,!!u.punctured,!!u.flat,u.wear,u.bend26||0,u.bearing26||0]),
  panels:d.panels.map(p=>p.shattered?3:p.free?2:p.lines?1:0),
  drive:s.c26.pack.map(p=>!!p.detached),shaft:!!s.shaftBroken,tears:d.tears
 }
 for(const m of systems)m.save?.(d,state)
 return state
}
function restore(d,x){
 const s=d.s
 if(!x||x.beams?.length!==s.beams.length||x.body?.length!==s.nodes.length)return
 s.nodes.forEach((u,i)=>{
  const xyz=x.body[i]
  if(!Array.isArray(xyz)||xyz.length!==3||!xyz.every(Number.isFinite))return
  u.p.fromArray(xyz).applyQuaternion(s.rotation).add(s.mesh.position)
  u.old.copy(u.p)
 })
 s.beams.forEach((b,i)=>{
  const [ratio,broken,fatigue]=x.beams[i]
  b.rest=b.initial*clamp(+ratio||1,.25,1.85);b.fatigue=clamp(+fatigue||0,0,1)
  if(broken){b.broken=true;s.broken.add(Math.min(b.e.a,b.e.b)*1000+Math.max(b.e.a,b.e.b))}
 })
 d.env.rebuild()
 s.hubs.forEach((u,i)=>{
  const w=x.wheels?.[i]
  if(w){[u.air,u.punctured,u.flat,u.wear,u.bend26,u.bearing26]=w}
 })
 d.panels.forEach((p,i)=>{
  const state=x.panels?.[i]
  if(state===1)crack(d,p)
  if(state>=2){p.free=true;p.shattered=state===3;for(const k of p.group)s.d25.loose.add(k);if(p.hinge)remove(p.hinge)}
 })
 s.c26.pack.forEach((p,i)=>{if(x.drive?.[i]){p.detached=true;p.mesh.visible=false}})
 s.shaftBroken=!!x.shaft;d.tears=+x.tears||0
 for(const m of systems)m.load?.(d,x)
 d.restored=true
}
systems.push({
 actions:{'Save damage':d=>d.env.save(snapshot)},
 read:d=>d.restored?'Damage restored':'Fresh build'
})
systems.push({
 init(d){d.gust=0;d.yawMoment=0},
 actions:{'Wind tunnel':d=>{d.gust=d.gust?0:20}},
 step(d,dt){
  const s=d.s
  let moment=0
  for(const p of d.panels)if(p.hinge&&!p.free){
   const flow=new T.Vector3(d.gust+s.d25.wind,0,0).sub(s.vel)
   const normal=(p.kind==='Door'?s.side:s.up).clone()
   normal.applyAxisAngle(p.kind==='Door'?s.up:s.side,p.angle*(p.kind==='Hood'?1:-1))
   const speed=flow.dot(normal)
   const area=p.group.reduce((v,i)=>v+(s.skin[i]?.triangle.getArea()||0),0)
   const force=normal.multiplyScalar(.6125*area*speed*Math.abs(speed))
   for(const u of p.nodes)u.v.addScaledVector(force,dt*u.w/p.nodes.length)
   moment+=center(p.nodes).sub(s.mesh.position).cross(force).dot(s.up)
   if(p.open)p.rate+=clamp(speed*Math.abs(speed)*.015,-9,9)*dt
  }
  d.yawMoment=moment
 },
 read:d=>'Crosswind '+d.gust+' m/s · lateral '+Math.round(d.s.d25.side||0)+' N · hinge yaw '+Math.round(d.yawMoment)+' Nm'
})
systems.push({
 actions:{'Nail puncture':d=>{const u=d.s.hubs.find(u=>!u.flat&&!u.leak27);if(u)u.leak27=.035}},
 step(d,dt){
  for(const u of d.s.hubs)if(!u.flat){
   if(u.impact26>10&&!u.crack26)u.leak27=Math.max(u.leak27||0,.06)
   if(!u.leak27)continue
   u.air=(u.air??1)*Math.exp(-u.leak27*dt)
   u.failure='Slow leak'
   if(u.air<.08){u.flat=true;u.pressure=0;u.failure='Flat'}
  }
 },
 save(d,x){x.leaks=d.s.hubs.map(u=>u.leak27||0)},
 load(d,x){d.s.hubs.forEach((u,i)=>u.leak27=x.leaks?.[i]||0)},
 read:d=>'Slow leaks '+d.s.hubs.filter(u=>u.leak27&&!u.flat).length+' · air '+Math.round(100*Math.min(1,...d.s.hubs.map(u=>u.air??1)))+'%'
})
export function align(d,u){
 const s=d.s
 const mount=u.mount27
 if(!mount)return
 const delta=mount.p.clone().sub(u.p),sign=Math.sign(u.n.x||1)
 const travel=clamp(mount.n.y-u.n.y-delta.dot(s.up),-.22,.22)
 const lateral=clamp(delta.dot(s.side)-mount.n.x+u.n.x,-.2,.2)
 const toe=clamp(sign*travel*.14+lateral*.31+(u.bias27||0),-.22,.22)
 u.steer+=toe;u.camber=(u.camber||0)+sign*travel*.26+lateral*.32
 u.toe27=toe
}
systems.push({
 init(d){
  for(const u of d.s.hubs){
   const b=d.s.beams.find(b=>b.e.type==='Spring'&&(b.a===u||b.b===u))
   if(b)u.mount27=b.a===u?b.b:b.a
  }
 },
 actions:{'Adjust toe':d=>{const u=d.s.hubs.find(u=>u.mount27);if(u)u.bias27=u.bias27?0:.08}},
 read:d=>'Dynamic toe '+(57.296*Math.max(0,...d.s.hubs.map(u=>Math.abs(u.toe27||0)))).toFixed(2)+'°'
})
export function bump(d,b,length){
 const compression=clamp((.78-length/b.initial)/.18,0,1)
 if(compression>0)d.stop=Math.max(d.stop,compression)
 return 360000*compression**2
}
systems.push({
 init(d){d.stop=0},
 actions:{'Bottom suspension':d=>{
  const u=d.s.hubs.find(u=>u.mount27)
  if(u)u.v.addScaledVector(d.s.up,16)
 }},
 read:d=>'Bump stop peak '+Math.round(d.stop*100)+'%'
})
systems.push({
 init(d){d.locked=d.diffBroken=false;d.diffStress=0},
 actions:{
  'Lock differential':d=>{if(!d.diffBroken)d.locked=!d.locked},
  'Shock axle':d=>{if(d.locked)d.diffStress+=1}
 },
 step(d,dt){
  if(d.locked){
   const driven=d.s.hubs.filter(u=>u.active&&u.n.drive).map(u=>u.omega)
   const spread=driven.length?Math.max(...driven)-Math.min(...driven):0
   d.diffStress+=dt*(Math.max(0,spread-18)*.012+Math.abs(d.s.steer)*d.s.speed*.004)
   if(d.diffStress>=1){d.diffBroken=true;d.locked=false}
  }
  if(d.diffBroken)d.s.perWheel=0
 },
 save(d,x){x.diff=d.diffBroken},
 load(d,x){d.diffBroken=!!x.diff},
 read:d=>'Differential '+(d.diffBroken?'broken':d.locked?'locked':'normal')+' · torque '+Math.round(d.s.perWheel||0)+' Nm'
})
systems.push({
 init(d){d.heat=0;d.temp=25;d.bite=1},
 actions:{'Slip clutch':d=>{d.heat+=1350000},'Replace clutch':d=>{d.heat=0;d.temp=25;d.s.clutchWear=0}},
 step(d,dt){
  d.temp+=d.heat/3300-(d.temp-25)*dt*(.027+.002*d.s.speed)
  d.bite=clamp(1-(d.temp-215)/310,.08,1)
  d.s.clutchWear=clamp((d.s.clutchWear||0)+Math.max(0,d.temp-265)*d.heat/1e9,0,1)
  d.heat=0
 },
 save(d,x){x.clutch=[d.temp,d.s.clutchWear||0]},
 load(d,x){if(x.clutch)[d.temp,d.s.clutchWear]=x.clutch},
 read:d=>'Clutch '+Math.round(d.temp)+' °C · grip '+Math.round(d.bite*100)+'% · wear '+Math.round(100*(d.s.clutchWear||0))+'%'
})
systems.push({
 init(d){d.prev=d.s.vel.clone();d.slosh=d.corner=d.scuff=0;d.pressure=1},
 actions:{'Sustained corner':d=>d.corner=2},
 step(d,dt){
  const s=d.s
  const lateral=d.corner>0?14:s.vel.clone().sub(d.prev).dot(s.side)/dt
  d.prev.copy(s.vel);d.corner-=dt
  d.slosh+=(clamp(lateral/9.81,-2,2)-d.slosh)*(1-Math.exp(-dt*4))
  const cover=clamp(s.d25.oil/4.5-Math.abs(d.slosh)*.93,0,1)
  d.pressure+=(Math.min(1,cover*3)-d.pressure)*(1-Math.exp(-dt*6))
  d.scuff=clamp(d.scuff+Math.max(0,.38-d.pressure)*dt*(s.rpm/5000),0,1)
  s.perWheel*=clamp(.42+.58*d.pressure-d.scuff,0,1)
  if(d.scuff>=1)s.d25.seized=true
 },
 save(d,x){x.scoring=d.scuff},
 load(d,x){d.scuff=x.scoring||0},
 read:d=>'Oil pickup '+Math.round(d.pressure*100)+'%'+(d.pressure<.38?' starved':' supplied')
})
function mudMass(d,kg){
 const delta=kg-d.mud,nodes=d.s.c26.nodes
 for(const u of nodes)u.w=1/(1/u.w+delta/nodes.length)
 d.s.mass+=delta;d.mud=kg;d.s.grime=clamp(kg/35,0,1)
}
systems.push({
 init(d){d.mud=d.clean=0},
 actions:{'Wash body':d=>{d.clean=3;mudMass(d,0)}},
 step(d,dt){
  d.clean-=dt
  if(d.clean>0)return
  let gain=0
  for(const u of d.s.hubs)if(u.load>10){
   const ground=d.env.groundInfo(u.p.x,u.p.z)
   if(ground.material==='Mud'||ground.mud>.02)gain+=Math.min(3,d.s.speed*.48+Math.abs(u.slip))
  }
  mudMass(d,clamp(d.mud+dt*(gain-d.mud*.0005*d.s.speed),0,55))
 },
 save(d,x){x.mud=d.mud},
 load(d,x){mudMass(d,clamp(+x.mud||0,0,55))},
 read:d=>'Mud carried '+d.mud.toFixed(1)+' kg'
})
systems.push({
 init(d){d.ruts=d.depth=0},
 step(d){
  if(!d.env.g.land||d.env.g.soil==='Rigid')return
  for(const u of d.s.hubs){
   if(!u.active||u.load<40)continue
   const {x,z}=u.p
   const prior=u.track27
   if(prior&&Math.hypot(prior.x-x,prior.z-z)<.16)continue
   u.track27={x,z}
   if(!prior)continue
   const before=d.s.d25.ground(x,z)
   const soil=d.env.groundInfo(x,z)
   if(soil.material==='Rigid'||!Number.isFinite(before))continue
   const depth=clamp(u.load/4500,.2,2.8)*(.012+.015*Math.abs(u.slip))*(soil.material==='Mud'?1.5:.6)
   d.env.stamp(x,z,Math.max(.29,u.n.width),-depth,true)
   const cut=before-d.s.d25.ground(x,z)
   if(cut>.00001){d.depth=Math.max(d.depth,cut);d.ruts++}
  }
 },
 read:d=>'Track stamps '+d.ruts+' · rut depth '+(d.depth*1000).toFixed(1)+' mm'
})
systems.push({
 init(d){d.water=d.drag=d.peakDrag=0},
 actions:{'Drain intake':d=>{d.water=0;d.flooded=false;d.s.hydrolocked=false;d.s.ingestion=0}},
 step(d,dt){
  const s=d.s,point=s.mesh.position.clone().addScaledVector(s.forward,.95).addScaledVector(s.up,.44)
  const depth=d.env.wave(point.x,point.z)-point.y
  d.water=clamp(d.water+dt*(depth>0?2+Math.abs(s.gas):-.2),0,1)
  d.drag=0
  for(const u of s.nodes){
   const sub=clamp((d.env.wave(u.p.x,u.p.z)-u.p.y+.08)*4,0,1)
   if(!sub)continue
   const speed=u.v.length()
   const force=Math.min(.4*speed/(dt*u.w),sub*600*speed**2/s.nodes.length)
   if(speed>0)u.v.multiplyScalar(1-force*dt*u.w/speed)
   d.drag+=force
  }
  d.peakDrag=Math.max(d.peakDrag,d.drag)
  if(d.water>=1)d.flooded=true
  if(d.flooded){s.hydrolocked=true;s.perWheel=0}
 },
 save(d,x){x.flooded=d.flooded},
 load(d,x){d.flooded=!!x.flooded},
 read:d=>'Water resistance peak '+Math.round(d.peakDrag)+' N · intake '+(d.flooded?'flooded':'clear')
})
systems.push({
 init(d){
  d.hot=[0,0,0];d.foam=0;d.burn=0
  d.flames=d.hot.map((_,i)=>add(d,new T.Mesh(new T.ConeGeometry(.36,1,7),new T.MeshBasicMaterial({color:i===1?0xffb331:0xff5124,transparent:true,opacity:.83}))))
 },
 actions:{'Ignite engine bay':d=>{d.hot[0]=1;d.foam=0},'Extinguish':d=>{d.foam=6;d.hot.fill(0)}},
 step(d,dt){
  const s=d.s
  d.foam-=dt
  if(d.foam<=0&&s.d25.oilLoss>0&&s.impact>16&&d.temp>175)d.hot[0]=1
  const prev=d.hot.slice()
  for(const [i,mesh] of d.flames.entries()){
   const row=s.c26.sections[i]
   mesh.position.copy(center(row.length?row:d.s.nodes))
   const wet=d.env.wave(mesh.position.x,mesh.position.z)>mesh.position.y
   const adjacent=Math.max(prev[i-1]||0,prev[i+1]||0)
   const change=wet||d.foam>0?-3:(prev[i]>.45?.56:0)+.56*adjacent-.08
   const heat=d.hot[i]=clamp(prev[i]+change*dt,0,1)
   mesh.visible=heat>.12;mesh.scale.set(heat,heat*(1.5+.35*Math.sin(d.age*26+i)),heat)
   mesh.position.y+=mesh.scale.y*.5
   d.burn=clamp(d.burn+heat*dt*.013,0,1)
  }
  s.perWheel*=1-d.burn
 },
 save(d,x){x.fire=[d.hot,d.burn]},
 load(d,x){if(x.fire)[d.hot,d.burn]=x.fire},
 read:d=>'Burning zones '+d.hot.filter(v=>v>.45).length+' · heat damage '+Math.round(d.burn*100)+'%'
})
// Resolve a loose part against nearby chassis and hub nodes with opposing impulses.
function collide(d,p,dt){
 const pos=p.part.position,v=p.velocity,m=p.heavy?85:3
 if(!p.radius){
  p.part.geometry.computeBoundingSphere()
  p.radius=clamp(p.part.geometry.boundingSphere.radius,.075,.53)
 }
 p.life=(p.life||0)+dt
 for(const other of d.fleet){
  if(other===d.s&&p.life<.14||pos.distanceToSquared(other.mesh.position)>225)continue
  for(const u of other.nodes){
   const radius=p.radius+u.n.r
   if(pos.distanceToSquared(u.p)>=radius*radius)continue
   const normal=pos.clone().sub(u.p),distance=normal.length()
   if(distance<1e-6)continue
   normal.divideScalar(distance)
   const closing=u.v.clone().sub(v).dot(normal)
   pos.addScaledVector(normal,radius-distance)
   if(closing<=0)continue
   const impulse=1.19*closing/(1/m+u.w)
   v.addScaledVector(normal,impulse/m);u.v.addScaledVector(normal,-impulse*u.w)
   p.spin*=.78
   other.asleep19=false;other.idle19=0
   d.debrisHits++;d.impulse=Math.max(d.impulse,impulse)
  }
 }
}
systems.push({
 init(d){d.debrisHits=d.impulse=0},
 actions:{'Debris strike':d=>{
  const target=d.s.hubs[0]||d.s.nodes[0]
  const part=new T.Mesh(new T.BoxGeometry(.23,.18,.2),new T.MeshStandardMaterial({color:0xc4532d}))
  part.position.copy(target.p).addScaledVector(d.s.side,.98)
  d.s.d25.scene.add(part)
  d.s.d25.parts.push({part,velocity:target.v.clone().addScaledVector(d.s.side,-11),life:.25,age:0,spin:4})
 }},
 step(d,dt){for(const p of d.s.d25.parts)collide(d,p,dt)},
 read:d=>'Debris contacts '+d.debrisHits+' · peak impulse '+d.impulse.toFixed(1)+' Ns'
})
function hitch(s,toward){
 const candidates=s.nodes.filter(u=>u.active&&!u.n.hub)
 return candidates.sort((a,b)=>a.p.distanceToSquared(toward)-b.p.distanceToSquared(toward))[0]
}
function tow(d){
 if(d.line){remove(d.line);d.line=null;d.status='released';return}
 const s=d.s,target=d.fleet.filter(t=>t!==s).sort((a,b)=>a.mesh.position.distanceToSquared(s.mesh.position)-b.mesh.position.distanceToSquared(s.mesh.position))[0]
 if(!target||target.mesh.position.distanceTo(s.mesh.position)>30){d.status='no vehicle within 30 m';return}
 const a=hitch(s,target.mesh.position),b=hitch(target,s.mesh.position)
 if(!a||!b)return
 d.pair=[a,b];d.length=a.p.distanceTo(b.p);d.status='attached'
 d.line=add(d,new T.Line(new T.BufferGeometry().setFromPoints([a.p,b.p]),new T.LineBasicMaterial({color:0xffdf51})))
 d.line.frustumCulled=false
}
function recover(d){
 const s=d.s,origin=s.mesh.position
 const q=new T.Quaternion().setFromUnitVectors(s.up,new T.Vector3(0,1,0))
 let lift=-Infinity
 for(const u of s.nodes)if(u.active){
  u.p.sub(origin).applyQuaternion(q).add(origin)
  const ground=s.d25.ground(u.p.x,u.p.z)
  lift=Math.max(lift,(Number.isFinite(ground)?ground:0)+u.n.r-u.p.y)
 }
 for(const u of s.nodes)if(u.active){
  u.p.y+=lift+.1;u.old.copy(u.p);u.v.set(0,0,0);u.omega=0
 }
 if(d.line)tow(d)
 d.status='recovered';s.vel.set(0,0,0)
}
systems.push({
 init(d){d.status='ready';d.force=0},
 actions:{'Attach / release':tow,'Winch':d=>{d.reel=!d.reel},'Recover upright':recover},
 step(d,dt){
  d.force=0
  if(!d.line)return
  const [a,b]=d.pair
  const delta=b.p.clone().sub(a.p),distance=delta.length()
  if(!a.active||!b.active||distance>d.length+3){tow(d);d.status='line broken';return}
  if(d.reel)d.length=Math.max(1.2,d.length-dt*1.25)
  const axis=delta.normalize(),speed=b.v.clone().sub(a.v).dot(axis)
  const tension=d.force=distance>d.length?clamp((distance-d.length)*9000+speed*650,0,14000):0
  for(const [u,sign] of [[a,1],[b,-1]]){
   u.own.asleep19=false;u.own.idle19=0
   u.v.addScaledVector(axis,sign*tension*dt*u.w)
  }
  d.line.geometry.setFromPoints([a.p,b.p])
 },
 read:d=>'Tow '+d.status+' · '+Math.round(d.force)+' N'+(d.line?' · '+d.length.toFixed(1)+' m':'')
})
// extensions
