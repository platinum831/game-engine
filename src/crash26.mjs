import * as T from 'three'
const {clamp}=T.MathUtils
const modules=[]
const frame=b=>!b.broken&&b.e.type!=='Spring'&&!b.e.stroke
const avg=nodes=>nodes.reduce((p,u)=>p.add(u.p),new T.Vector3()).divideScalar(nodes.length||1)
const apply=(u,axis,j)=>u.v.addScaledVector(axis,j*u.w)
let panel,driver,output
export function configure(after,get,set){
 const b=document.createElement('button')
 after.after(b);b.id='physics26';b.textContent='Crash 26'
 b.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.id='setup26'
  dialog.innerHTML='<h3>Crash and mechanical simulation</h3><label><input type="checkbox"> Enable Phase 26 with Dynamics 25</label><p>Use a soft-body rig. Open Crash telemetry while driving to apply test loads.</p><label>Frame material <select name="metal"><option>Steel</option><option>Aluminum</option><option>Titanium</option></select></label><label>Panel thickness (mm) <input type="number" name="sheet" value="0.8" min="0.3" max="3" step="0.1"></label><!-- options --><button>Apply</button> <button>Cancel</button>'
  document.body.append(dialog)
  const config=get()||{}
  for(const input of dialog.querySelectorAll('[name]'))input.value=config[input.name]??input.value
  const enable=dialog.querySelector('input')
  enable.checked=!!config.enabled
  dialog.querySelector('button').onclick=()=>{
   const next={enabled:enable.checked}
   for(const input of dialog.querySelectorAll('[name]'))next[input.name]=input.value
   set(next);dialog.close()
  }
  dialog.lastElementChild.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove();dialog.showModal()
 }
}
export function init(s,config){
 const nodes=s.nodes.filter(u=>!u.n.hub)
 if(!config?.enabled||nodes.length<2)return
 const d=s.c26={s,nodes,config,beams:s.beams.filter(frame)}
 for(const m of modules)m.init?.(d)
}
export function step(s,dt,fleet){
 if(s.c26)for(const m of modules)m.step?.(s.c26,dt,fleet)
}
export function clear(){panel?.remove();driver=panel=null}
export function hud(s){
 if(driver!==s){
  clear()
  if(!s.c26)return
  driver=s
  panel=document.createElement('details');panel.id='live26'
  panel.style.cssText='position:fixed;left:12px;top:19%;max-height:65vh;overflow:auto;z-index:86;background:#0a1928ed;color:#dcf4ff;padding:12px;border-left:3px solid #54d6be;border-radius:6px;max-width:355px;font:13px/1.6 system-ui'
  panel.innerHTML='<summary style="cursor:pointer">Crash telemetry · 26</summary><div></div>'
  output=panel.querySelector('div')
  for(const m of modules)if(m.test){
   const button=document.createElement('button')
   button.textContent=m.label;button.onclick=()=>m.test(s.c26);panel.append(button)
  }
  document.body.append(panel)
 }
 if(panel?.open)output.innerText=modules.map(m=>m.read(s.c26)).join('\n')
}
// Deflection of the central rails relative to the two end sections.
function sag(d){
 const [front,mid,rear]=d.sections.map(avg)
 return mid.sub(front.lerp(rear,d.fraction)).dot(d.s.up)
}
modules.push({
 init(d){
  const n=[...d.nodes].sort((a,b)=>a.n.z-b.n.z),k=Math.max(1,Math.floor(n.length/3))
  d.sections=[n.slice(0,k),n.slice(k,-k),n.slice(-k)]
  const [a,b,c]=d.sections.map(row=>row.reduce((z,u)=>z+u.n.z,0)/(row.length||1))
  d.fraction=clamp((b-a)/(c-a||1),0,1)
  d.neutral=sag(d);d.flex=d.peak=d.load=0
 },
 label:'Load chassis',
 test(d){d.load=.35;d.peak=0},
 step(d,dt){
  if(!d.sections[1].length)return
  const y=sag(d)-d.neutral
  const force=clamp(-y*75000-(y-d.flex)/dt*850-(d.load>0?6500:0),-15000,15000)
  d.load-=dt;d.flex=y;d.peak=Math.max(d.peak,Math.abs(y))
  d.sections.forEach((row,i)=>{
   const j=force*dt*[d.fraction-1,1,-d.fraction][i]/row.length
   for(const u of row)if(u.active)apply(u,d.s.up,j)
  })
 },
 read:d=>'Flex '+(1000*d.flex).toFixed(2)+' mm · peak '+(1000*d.peak).toFixed(2)+' mm'
})
// Euler load using EA = kL and an effective radius of gyration.
export function column(d,b,strain,h){
 if(!frame(b)||strain>=0)return
 const critical=Math.PI**2*b.e.k*.024**2/Math.max(.1,b.initial)
 const ratio=-strain*b.e.k*b.rest/critical
 if(ratio<=1)return
 if(b.column26==null)d.buckles++
 b.column26=Math.max(.24,(b.column26??1)*Math.exp(-h*4*Math.min(10,ratio-1)))
 b.rest=Math.max(b.initial*.4,b.rest*(1-h*Math.min(1,ratio*.025)))
 d.fold=Math.max(d.fold,1-b.column26)
}
modules.push({
 init(d){d.fold=d.buckles=0},
 label:'Compress column',
 test(d){
  const b=d.beams.filter(frame).sort((a,b)=>b.initial-a.initial)[0]
  if(b)column(d,b,-.09,.02)
 },
 read:d=>'Buckled '+d.buckles+' · peak stiffness loss '+Math.round(d.fold*100)+'%'
})
// Piecewise tangent stiffness against accumulated plastic strain.
const curves={Steel:[1,1,1.08,.86,.58],Aluminum:[.34,.76,.35,.24,.12],Titanium:[.55,1.45,.63,.51,.35]}
function material(b,curve){
 const [elastic,yieldScale,...tail]=curve
 const x=clamp((b.plastic25||0)*20,0,3)
 const points=[elastic,...tail],i=Math.min(2,Math.floor(x))
 b.modulus26=T.MathUtils.lerp(points[i],points[i+1],x-i)
 b.yield26=yieldScale*b.e.yieldAt
}
modules.push({
 init(d){
  d.metal=Object.hasOwn(curves,d.config.metal)?d.config.metal:'Steel'
  for(const b of d.beams)material(b,curves[d.metal])
 },
 step(d){for(const b of d.beams)if(b.plastic25)material(b,curves[d.metal])},
 read:d=>'Material '+d.metal+' · stiffness '+(d.beams[0]?.modulus26||0).toFixed(2)+'×'
})
function addMass(u,kg){u.w=1/(1/u.w+kg);u.own.mass+=kg}
modules.push({
 init(d){
  const mm=d.mm=clamp(+d.config.sheet||.8,.3,3)
  d.sheetKg=0
  const density={Steel:7850,Aluminum:2700,Titanium:4500}[d.metal]
  const edges=new Set()
  for(const {a,b,c,triangle} of d.s.skin){
   const kg=triangle.getArea()*density*mm*.001
   d.sheetKg+=kg
   for(const u of [a,b,c])addMass(u,kg/3)
   for(const [u,v] of [[a,b],[b,c],[c,a]])edges.add(edge(u,v))
  }
  for(const b of d.beams)if(edges.has(edge(b.a,b.b)))b.sheet26=1+.05*(mm/.8)**3
 },
 read:d=>'Sheet '+d.mm+' mm · panels '+d.sheetKg.toFixed(1)+' kg'
})
function edge(a,b){return Math.min(a.id,b.id)+':'+Math.max(a.id,b.id)}
// Transmit excess strain one joint per tick without feeding a beam back into itself.
modules.push({
 init(d){
  const links=d.nodes.map(()=>[])
  for(const b of d.beams)for(const u of [b.a,b.b])(links[u.id]??=[]).push(b)
  for(const b of d.beams)b.near26=[...new Set([...links[b.a.id],...links[b.b.id]])].filter(v=>v!==b)
  d.spread=0
 },
 label:'Impulse rail',
 test(d){
  const b=d.beams.find(b=>frame(b)&&b.near26.length)
  if(b){b.stress26=1;apply(b.a,d.s.side,40);apply(b.b,d.s.side,-40)}
 },
 step(d,dt){
  let count=0
  for(const b of d.beams){
   if(b.broken)continue
   const local=Math.abs(b.strain||0)/(b.yield26||.06)
   let incoming=0
   for(const v of b.near26)if(!v.broken)incoming=Math.max(incoming,(v.stress26||0)*.58)
   if(incoming>.15)count++
   b.next26=Math.min(1,Math.max(local-.65,incoming,(b.stress26||0)*Math.exp(-dt*15)))
   b.fatigue=(b.fatigue||0)+dt*.025*incoming**3
  }
  for(const b of d.beams)b.stress26=b.next26||0
  d.spread=Math.max(count,d.spread)
 },
 read:d=>'Adjacent stressed beams '+d.spread
})
function massOffset(d){
 const local=new T.Vector3(),center=new T.Vector3()
 let mass=0
 for(const u of d.s.nodes)if(u.active){center.addScaledVector(u.p,1/u.w);mass+=1/u.w}
 if(!mass)return local
 const reference=avg(d.nodes.filter(u=>u.active))
 center.divideScalar(mass).sub(reference)
 return local.set(center.dot(d.s.side),center.dot(d.s.up),-center.dot(d.s.forward))
}
modules.push({
 init(d){d.zero=massOffset(d);d.offset=0;d.ballast=false},
 label:'Toggle rear ballast',
 test(d){
  const rear=d.sections[2]
  for(const u of rear)addMass(u,(d.ballast?-120:120)/rear.length)
  d.ballast=!d.ballast
 },
 step(d){
  d.offset=massOffset(d).distanceTo(d.zero)
  d.s.mass=d.s.nodes.reduce((kg,u)=>kg+(u.active?1/u.w:0),0)||1
 },
 read:d=>'CG shift '+Math.round(d.offset*1000)+' mm · active mass '+Math.round(d.s.mass)+' kg'
})
export function foldZone(d,b,strain,h){
 if(b.zone26==null||strain>-.025||b.broken)return
 const old=b.rest
 const stroke=clamp(1-old/b.initial,0,.46)
 b.zone26=stroke<.3?.52:1+(stroke-.3)*10
 const dx=Math.min(Math.max(0,old-b.initial*.54),(-strain-.025)*h*12*b.initial)
 b.rest-=dx
 d.absorbed+=dx*Math.abs(strain)*old*b.e.k*b.zone26
}
modules.push({
 init(d){
  d.absorbed=0
  d.zones=d.beams.filter(b=>b.e.type==='Crush')
  for(const b of d.zones)b.zone26=.85
 },
 label:'Load crush zone',
 test(d){for(const b of d.zones)foldZone(d,b,-.085,.012)},
 read:d=>'Crush zones '+d.zones.length+' · absorbed '+Math.round(d.absorbed)+' J'
})
// Mount travel is measured along the longitudinal axis in the moving frame.
const objects=new Set()
function marker(d,geometry,color){
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.65}))
 d.s.d25.scene.add(mesh);objects.add(mesh)
 return mesh
}
export function dispose(){
 for(const o of objects){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
 objects.clear()
}
function accel(d,dt){
 const v=d.s.vel
 const a=(v.dot(d.s.forward)-d.lastVelocity.dot(d.s.forward))/dt
 d.lastVelocity.copy(v)
 return clamp(a,-600,600)
}
modules.push({
 init(d){
  d.lastVelocity=d.s.vel.clone()
  d.pack=[['Engine',170,.98,.62],['Gearbox',68,.25,.36]].map(([name,m,z,size])=>({
   name,m,z,x:0,v:0,peak:0,mesh:marker(d,new T.BoxGeometry(size,.34,size),name==='Engine'?0x637686:0xb49465)
  }))
 },
 label:'Mount impact',
 test(d){for(const p of d.pack)p.v=10},
 step(d,dt){
  const a=d.accel=accel(d,dt),s=d.s
  for(const p of d.pack){
   if(p.detached){s.perWheel=0;continue}
   const k=p.torn?18:(p.m>100?1450:1870)
   p.v-=dt*(a+k*p.x+(p.torn?4:36)*p.v)
   p.x=clamp(p.x+dt*p.v,-.48,.48)
   if(Math.abs(p.x)>=.48)p.v*=.1
   p.peak=Math.max(p.peak,Math.abs(p.x))
   if(p.peak>.064)p.torn=true
   p.mesh.position.copy(s.mesh.position).addScaledVector(s.forward,p.z+p.x).addScaledVector(s.up,-.08)
   p.mesh.quaternion.copy(s.rotation)
   const row=d.sections[p.name==='Engine'?0:1]
   for(const u of row)apply(u,s.forward,p.x*k*p.m*dt/row.length)
  }
  s.perWheel*=clamp(1-3*Math.abs(d.pack[0].x-d.pack[1].x),0,1)
  if(d.pack.some(p=>p.torn))s.perWheel*=.45
 },
 read:d=>d.pack.map(p=>p.name+' '+Math.round(p.peak*1000)+' mm'+(p.torn?' torn':'')).join(' · ')
})
modules.push({
 init(d){
  d.mounts=[]
  for(const u of d.s.hubs){
   const links=d.s.beams.filter(b=>(b.a===u||b.b===u)&&['Arm','Spring'].includes(b.e.type))
   const joint=links.find(b=>b.e.type==='Spring')||links[0]
   if(!joint)continue
   const anchor=joint.a===u?joint.b:joint.a
   const attachments=d.s.beams.filter(b=>(b.a===anchor||b.b===anchor)&&(b.a.n.hub||b.b.n.hub))
   d.mounts.push({u,anchor,attachments,damage:0})
  }
 },
 label:'Overload mount',
 test(d){const m=d.mounts.find(m=>!m.failed);if(m)m.pulse=140000},
 step(d,dt){
  for(const m of d.mounts){
   if(m.failed)continue
   const force=m.attachments.reduce((f,b)=>f+(b.broken?0:Math.abs(b.force||0)),m.pulse||0)
   m.pulse=0
   m.damage+=dt*Math.max(0,force/30000-1)**3
   if(m.damage<1&&force<110000&&m.anchor.active)continue
   m.failed=true
   for(const b of m.attachments)b.failure25='Mount pulled out'
   m.u.toe25=(m.u.toe25||0)+Math.sign(m.u.n.x)*.24
  }
 },
 read:d=>'Mount failures '+d.mounts.filter(m=>m.failed).length+' · severed '+d.mounts.filter(m=>m.failed).flatMap(m=>m.attachments).filter(b=>b.broken).length
})
modules.push({
 label:'Strike rim',
 test(d){const u=d.s.hubs.find(u=>!u.crack26);if(u)u.hit26=22},
 step(d){
  for(const u of d.s.hubs){
   const impact=u.hit26||0
   u.impact26=impact;u.hit26=0
   if(impact<6)continue
   u.bend26=Math.min(.036,(u.bend26||0)+(impact-6)*.0016)
   if(u.bend26>.019){
    u.crack26=true
    u.punctured=true
   }
  }
 },
 read:d=>'Rim runout '+(Math.max(0,...d.s.hubs.map(u=>u.bend26||0))*1000).toFixed(1)+' mm · cracks '+d.s.hubs.filter(u=>u.crack26).length
})
modules.push({
 label:'Contaminate bearing',
 test(d){const u=d.s.hubs.find(u=>!(u.bearing26>=1));if(u)u.grit26=true},
 step(d,dt){
  for(const u of d.s.hubs){
   const spin=Math.abs(u.omega)
   const load=Math.max(0,u.load||0)/5000
   u.bearing26=Math.min(1,(u.bearing26||0)+dt*((u.grit26?1.8:0)+
     load**2*spin*.0000003+(u.bend26||0)*spin*.001)+Math.max(0,u.impact26-8)*.018)
   u.bearingDrag26=u.bearing26>=1?1400:u.bearing26**2*95
   if(u.bearing26>=1)u.omega=0
  }
 },
 read:d=>'Bearing drag '+Math.round(Math.max(0,...d.s.hubs.map(u=>u.bearingDrag26||0)))+' Nm · seized hubs '+d.s.hubs.filter(u=>u.bearing26>=1).length
})
modules.push({
 label:'Bend tie rod',
 test(d){const u=d.s.hubs.find(u=>u.n.turn);if(u)u.side26=18},
 step(d){
  for(const u of d.s.hubs)if(u.n.turn){
   const shock=Math.max(u.side26||0,u.impact26*Math.abs(Math.sin(u.steer)),u.bend26*600||0)
   u.side26=0
   const peak=Math.max(u.rodHit26||0,shock)
   u.rodHit26=peak
   u.rod26=clamp((peak-5)*.013,0,.36)*Math.sign(u.n.x||1)
  }
 },
 read:d=>'Tie rod toe error '+(57.296*Math.max(0,...d.s.hubs.map(u=>Math.abs(u.rod26||0)))).toFixed(1)+'°'
})
export function brakeHeat(u,torque,h){
 const watts=Math.abs(torque*u.omega)
 u.disc26+=h*(watts/3300-(u.disc26-22)*(.012+.0015*u.own.speed))
 u.fluid26+=h*((u.disc26-u.fluid26)*.035-(u.fluid26-22)*.022)
}
modules.push({
 init(d){for(const u of d.s.hubs)u.disc26=u.fluid26=22},
 label:'Heat brakes',
 test(d){for(const u of d.s.hubs){u.disc26=715;u.fluid26=208}},
 step(d){
  for(const u of d.s.hubs){
   const pad=clamp(1-(u.disc26-390)/530,.21,1)
   const vapour=clamp(1-(u.fluid26-180)/42,.06,1)
   u.hydraulic26=pad*vapour
  }
 },
 read:d=>'Rotor '+Math.round(Math.max(22,...d.s.hubs.map(u=>u.disc26)))+' °C · fluid '+
  (d.s.hubs.some(u=>u.fluid26>180)?'boiling':'liquid')+' · braking '+Math.round(Math.min(1,...d.s.hubs.map(u=>u.hydraulic26??1))*100)+'%'
})
// Diagonal split preserves the opposite circuit and the mechanical handbrake.
const circuit=u=>Number((u.n.x>0)!==(u.n.z>0))
modules.push({
 init(d){d.pressure=[1,1];d.leaks=new Set()},
 label:'Cut brake line',
 test(d){d.leaks.add(0)},
 step(d,dt){
  for(const u of d.s.hubs)if(u.impact26>19||d.mounts.some(m=>m.u===u&&m.failed))d.leaks.add(circuit(u))
  for(const i of d.leaks)d.pressure[i]=Math.max(0,d.pressure[i]-dt*(d.s.braking?4:1))
  for(const u of d.s.hubs)u.hydraulic26*=d.pressure[circuit(u)]
 },
 read:d=>'Brake circuits '+d.pressure.map(p=>Math.round(p*100)+'%').join(' / ')
})
function down(d,dt,newtons,points){
 const active=points.filter(u=>u.active)
 for(const u of active)apply(u,d.s.up,-dt*newtons/active.length)
}
modules.push({
 step(d,dt){
  const s=d.s,pos=s.mesh.position
  const floor=s.d25.ground(pos.x,pos.z)
  const gap=Math.max(.025,Math.min(...d.nodes.map(u=>u.p.y))-floor)
  const gain=Number.isFinite(gap)?Math.exp(-gap*2.2)*clamp(gap/.09,0,1):0
  d.q=.6125*s.vel.dot(s.forward)**2
  d.groundForce=d.q*2.6*gain*Math.max(0,s.up.y)
  down(d,dt,d.groundForce,d.nodes)
 },
 read:d=>'Ground effect '+(d.groundForce||0).toFixed(1)+' N'
})
modules.push({
 step(d,dt,fleet){
  const s=d.s
  d.wake=0
  for(const lead of fleet){
   if(lead===s||lead.forward.dot(s.forward)<.75||lead.vel.dot(lead.forward)<3)continue
   const gap=lead.mesh.position.clone().sub(s.mesh.position)
   const ahead=gap.dot(lead.forward),side=Math.abs(gap.dot(lead.side))
   if(ahead<=2||ahead>45||Math.abs(gap.y)>2)continue
   const width=1.15+ahead*.038
   d.wake=Math.max(d.wake,.42*Math.exp(-ahead/18)*clamp(1-side/width,0,1))
  }
  d.q*=1-d.wake
 },
 read:d=>'Draft pressure reduction '+Math.round((d.wake||0)*100)+'%'
})
modules.push({
 init(d){
  d.flap=0
  d.wing=marker(d,new T.BoxGeometry(1.46,.045,.29),0x263646)
 },
 step(d,dt){
  const s=d.s
  const target=s.braking?58:clamp(5+Math.abs(s.steer)*65+s.speed*.16,5,34)
  d.flap+=clamp(target-d.flap,-130*dt,130*dt)
  const angle=d.flap*Math.PI/180,points=d.sections[2]
  d.wing.position.copy(avg(points)).addScaledVector(s.up,.58)
  d.wing.quaternion.copy(s.rotation);d.wing.rotateX(-angle)
  d.wingLoad=d.q*.48*Math.sin(2*angle)
  down(d,dt,d.wingLoad,points)
  const drag=d.q*.45*Math.sin(angle)**2*Math.sign(s.vel.dot(s.forward))
  for(const u of points)if(u.active)apply(u,s.forward,-drag*dt/points.length)
 },
 read:d=>'Wing '+Math.round(d.flap)+'° · rear load '+(d.wingLoad||0).toFixed(1)+' N'
})
// Simplified seated two-mass surrogate. Scores are game damage, not medical predictions.
modules.push({
 init(d){
  d.dummy={
   chest:marker(d,new T.BoxGeometry(.34,.42,.22),0xe49525),
   head:marker(d,new T.SphereGeometry(.126,16,12),0xffc75a),
   pelvis:marker(d,new T.BoxGeometry(.33,.14,.35),0x37465a),
   limbs:[-1,1].map(()=>[
    marker(d,new T.BoxGeometry(.095,.12,.4),0xe49525),
    marker(d,new T.BoxGeometry(.09,.09,.35),0xf3b24c)
   ]),
   pulse:0,x:0,y:0,v:0,w:0,g:0,stretch:0,score:0
  }
 },
 label:'Dummy sled pulse',
 test(d){d.dummy.pulse=.085},
 step(d,dt){
  const a=d.dummy,s=d.s
  const input=a.pulse>0?-195:d.accel
  a.pulse-=dt
  const neck=clamp(125*(a.y-a.x)+2.9*(a.w-a.v),-70,70)
  const belt=120*a.x+11*a.v+Math.max(0,a.x-.065)*1600
  const dash=Math.max(0,a.y-.39)*5800
  const head=-neck*7-dash-3*a.w
  a.v+=dt*(neck-belt-input);a.w+=dt*(head-input)
  a.x=clamp(a.x+dt*a.v,-.085,.32);a.y=clamp(a.y+dt*a.w,-.14,.48)
  a.g=Math.max(a.g,Math.abs(head)/9.81)
  a.stretch=Math.max(a.stretch,Math.abs(a.x-a.y))
  a.score=clamp(a.score+dt*(Math.max(0,Math.abs(head)-95)*2+Math.max(0,Math.abs(belt)-120)),0,100)
  const place=(part,x,y,z)=>{
   part.position.copy(s.mesh.position).addScaledVector(s.side,x-.3).addScaledVector(s.up,y).addScaledVector(s.forward,z)
   part.quaternion.copy(s.rotation)
  }
  place(a.pelvis,0,.01,.04);place(a.chest,0,.26,a.x);place(a.head,0,.58,a.y)
  a.chest.rotateX(-a.x*1.8)
  a.limbs.forEach(([leg,arm],i)=>{
   place(leg,i?.11:-.11,-.02,.27);place(arm,i?.2:-.2,.31,.17+a.x*.7)
  })
 },
 read:d=>'Dummy head '+d.dummy.g.toFixed(1)+' g · neck travel '+Math.round(d.dummy.stretch*1000)+' mm · injury score '+Math.round(d.dummy.score)+'/100'
})
// extensions
