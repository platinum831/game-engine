
import * as T from '../src/package/build/three.module.js'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export function area(e,reverse=false){
 const bore=(e.boreMM??80)*.001,rod=Math.min(bore*.95,(e.rodMM??40)*.001)
 return Math.PI*.25*(bore*bore-(reverse?rod*rod:0))
}
const pairs=[['KeyU','KeyI'],['KeyO','KeyL'],['BracketLeft','BracketRight'],['Comma','Slash']]
export function axis(keys,i){
 const [neg,pos]=pairs[i]||pairs[0]
 return Number(!!keys[pos])-Number(!!keys[neg])
}
export function cylinder(b,input,h,rate){
 if(b.broken)return
 const e=b.e,travel=Math.min(e.stroke,b.initial*.8)
 const speed=rate??e.ramSpeed??.25
 b.rest=clamp(b.rest+input*speed*h,b.initial-travel,b.initial+travel)
}
function rod(parent,r,color){
 const m=new T.Mesh(new T.CylinderGeometry(r,r,1,12),new T.MeshStandardMaterial({color,metalness:.45}))
 parent.add(m);return m
}
const vertical=new T.Vector3(0,1,0)
function span(m,a,b){
 const d=b.clone().sub(a)
 m.visible=d.lengthSq()>1e-8
 m.position.copy(a).lerp(b,.5)
 m.scale.y=d.length()
 m.quaternion.setFromUnitVectors(vertical,d.normalize())
}
export function pistons(group,r){
 const parts=[]
 r.beams.forEach((e,i)=>{
  if(e.stroke)parts.push({i,e,barrel:rod(group,(e.boreMM??80)*.0006,0xdf8c24),shaft:rod(group,(e.rodMM??40)*.0005,0xbcccd8)})
 })
 return (pos,state)=>{
  for(const {i,e,barrel,shaft} of parts){
   const b=state?.beams[i]
   if(b?.broken){barrel.visible=shaft.visible=false;continue}
   const a=pos[e.a],v=pos[e.b],l=a.distanceTo(v)
   const mid=a.clone().lerp(v,Math.min(.9,.48*(b?.initial??l)/Math.max(l,.001)))
   span(barrel,a,mid);span(shaft,mid,v)
  }
 }
}

// SI internally. User settings are bar, L/min and millimetres.
export function circuit(cfg,e,input,load,share=1){
 const a=area(e,input<0),limit=Math.min(cfg.relief??180,(e.ramForce??80)*.01/a)
 const demand=Math.abs(load)/a/1e5
 const pressure=Math.min(limit,demand)
 const fraction=Math.sqrt(Math.max(0,1-(pressure/Math.max(.01,limit))**2))
 const flow=(cfg.flow??75)*share/60000
 const speed=Math.min(e.ramSpeed??.25,flow*fraction/a)*input
 return {pressure,force:limit*a*1e5,speed,litres:Math.abs(speed)*a*60000}
}
export function pump(s,keys,h){
 const list=s.cylinders??=s.beams.filter(b=>b.e.stroke)
 let count=0
 for(const b of list)if(!b.broken&&axis(keys,b.e.valve??0))count++
 const moving=s.def.machine&&s.def.machine!=='None'&&pairs.some((_,i)=>axis(keys,i)!==0)
 s.bar=moving?Math.min(s.def.relief??180,42+65*(s.machine?.soil||0)):0
 s.flow=moving?(s.def.flow??75)*(s.pumpScale??1)*.5:0
 for(const b of list)if(!b.broken){
  const input=axis(keys,b.e.valve??0)
  const result=circuit(s.def,b.e,input,b.force||0,(s.pumpScale??1)/Math.max(count,1))
  b.maxForce=result.force
  s.bar=Math.max(s.bar,result.pressure)
  s.flow+=result.litres
  cylinder(b,input,h,Math.abs(result.speed))
 }
}

export const tools=['None','Crane','Winch','Dump bed','Excavator','Loader']
export function lab(plan,apply){
 const draft=structuredClone(plan)
 const d=document.createElement('dialog')
 d.id='hydraulics'
 d.style.cssText='background:#132433;color:#f4f7ff;width:min(700px,90vw);padding:24px;max-height:88vh;overflow:auto;border:1px solid #608399;border-radius:14px'
 d.innerHTML='<h2>Hydraulic Lab</h2><p>Choose an attachment or turn a beam into a cylinder by setting its travel above zero.</p>'
 document.body.append(d)
 const section=()=>{
  const div=document.createElement('div')
  div.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0'
  d.append(div);return div
 }
 const pump=section(),bank=section()
 function bind(parent,obj,key,label,base,min,max){
  const row=document.createElement('label')
  row.style.cssText='display:grid;gap:5px';row.textContent=label
  const el=document.createElement(Array.isArray(base)?'select':'input')
  el.dataset.hyd=key
  if(Array.isArray(base)){
   base.forEach(s=>el.add(new Option(s,s)))
   obj[key]??=base[0]
  }else{
   el.type='number';el.min=min;el.max=max;el.step='any';el.required=true
   obj[key]??=base
  }
  el.value=obj[key]
  el.oninput=()=>{if(el.checkValidity()){obj[key]=Array.isArray(base)?el.value:+el.value;refresh()}}
  row.append(el);parent.append(row)
  return el
 }
 bind(pump,draft,'machine','Attachment',tools)
 bind(pump,draft,'flow','Pump flow · L/min',75,0,800)
 bind(pump,draft,'relief','Relief · bar',180,1,500)
 bind(pump,draft,'bucketVolume','Bucket capacity · m³',1,.1,10)
 bind(pump,draft,'bedLoad','Initial dump load · m³',.5,0,3.3)
 bind(pump,draft,'pumpDrive','Pump drive',['Independent','Mechanical'])
 bind(pump,draft,'ptoRatio','PTO speed ratio',.6,.1,2)
 bind(pump,draft,'cableLength','Line length · m',15,1,80)
 bind(pump,draft,'pullKN','Reel pull · kN',30,1,300)
 bind(pump,draft,'breakKN','Line failure · kN',95,1,500)
 bind(pump,draft,'line','Towing and hoist line',['Cable','Chain','Rope'])
 bind(pump,draft,'payload','Crane load · kg',300,100,12000)
 // attachments
 const picker=document.createElement('select')
 picker.id='cylinderBeam'
 draft.beams.forEach((e,i)=>picker.add(new Option('Beam '+i+' · '+e.a+' → '+e.b,i)))
 d.insertBefore(picker,bank)
 const report=document.createElement('p');d.append(report)
 function refresh(){
  const e=draft.beams[+picker.value]||{}
  report.textContent='Extension '+(circuit(draft,e,1,0).force/1000).toFixed(1)+' kN · Retraction '+(circuit(draft,e,-1,0).force/1000).toFixed(1)+' kN'
  measure(e)
 }
 function choose(){
  bank.replaceChildren()
  const e=draft.beams[+picker.value]
  if(!e)return
  bind(bank,e,'stroke','Travel ± m',0,0,3)
  bind(bank,e,'ramSpeed','Speed · m/s',.25,0,5)
  bind(bank,e,'ramForce','Force limit · kN',80,0,2000)
  bind(bank,e,'boreMM','Bore · mm',80,10,300)
  bind(bank,e,'rodMM','Rod · mm',40,1,250)
  bind(bank,e,'valve','Valve · 0 U/I · 1 O/L · 2 [ ] · 3 , /',0,0,3).step=1
  refresh()
 }
 picker.onchange=choose
 function button(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;d.append(b)}
 const bench=section(),test={load:30,direction:'Extend'}
 bind(bench,test,'load','Pressure station · resisting kN',30,0,2000)
 bind(bench,test,'direction','Test direction',['Extend','Retract'])
 const gauge=document.createElement('output')
 gauge.id='pressureResult';d.append(gauge)
 const plot=document.createElement('canvas')
 plot.width=640;plot.height=132
 plot.style.cssText='position:static;display:block;width:100%;height:auto;margin:12px 0'
 d.append(plot)
 function measure(e){
  const reverse=test.direction==='Retract',a=station(draft,e,test.load,reverse)
  gauge.textContent=[a.bar.toFixed(1)+' bar',a.flow.toFixed(1)+' L/min',a.speed.toFixed(3)+' m/s',a.kw.toFixed(2)+' kW',a.stalled?'Stalled':'Moving'].join(' · ')
  const ctx=plot.getContext('2d'),limit=circuit(draft,e,reverse?-1:1,0).force/1000
  ctx.fillStyle='#091721';ctx.fillRect(0,0,640,132)
  ctx.fillStyle='#e8eeef';ctx.fillText('Flow vs load · 0 to '+(limit*1.2).toFixed(1)+' kN',12,15)
  ctx.beginPath();ctx.strokeStyle='#4bdec7';ctx.lineWidth=2
  for(let i=0;i<=120;i++){
   const point=station(draft,e,i*limit/100,reverse)
   ctx.lineTo(12+i*5,115-88*point.flow/Math.max(1,draft.flow))
  }
  ctx.stroke()
 }
 choose()
 button('Apply equipment',()=>{
  if(d.querySelector(':invalid'))return d.querySelector(':invalid').reportValidity()
  apply(draft);d.close()
 })
 button('Cancel',()=>d.close())
 d.onclose=()=>d.remove()
 d.showModal()
}

export function station(cfg,e,load,reverse){
 const sample=circuit(cfg,e,reverse?-1:1,load*1000)
 const speed=Math.abs(sample.speed)
 return {bar:sample.pressure,flow:sample.litres,speed,kw:load*speed,stalled:speed===0}
}

function part(parent,size,color,x=0,y=0,z=0){
 const m=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color,roughness:.62}))
 m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
}
function pivot(parent,x,y,z){
 const p=new T.Group();parent.add(p);p.position.set(x,y,z);return p
}
const yellow=0xeaa637,dark=0x34414a
function loader(m){
 const excavator=m.tool==='Excavator'
 m.base=pivot(m.root,0,.42,-.88)
 m.arm=pivot(m.base,0,0,0)
 const reach=excavator?3:2.7
 for(const x of excavator?[0]:[-.84,.84]){
  part(m.arm,[.24,.27,reach],yellow,x,0,-reach/2)
  const shell=rod(m.root,.09,yellow),ram=rod(m.root,.056,0xc6d2db)
  m.rams.push({shell,ram,x})
 }
 m.stick=pivot(m.arm,0,0,-reach)
 if(excavator)part(m.stick,[.21,.24,2.15],yellow,0,0,-1.075)
 m.bucket=pivot(m.stick,0,0,excavator?-2.15:0)
 m.width=excavator?1.05:2.2
 part(m.bucket,[m.width,.65,.1],dark)
 part(m.bucket,[m.width,.1,.94],dark,0,-.3,-.46)
 for(const sign of [-1,1])part(m.bucket,[.09,.56,.84],yellow,sign*m.width*.48,-.04,-.42)
 for(let i=-2;i<=2;i++)part(m.bucket,[.12,.12,.32],yellow,i*m.width*.19,-.3,-.99)
 m.fill=part(m.bucket,[m.width*.86,.48,.71],0x865832,0,-.03,-.43)
 m.tip=pivot(m.bucket,0,-.31,-1.08)
 m.lift=excavator?.62:.12;m.reach=-1.27;m.curl=0;m.slew=0
}
export function makeMachine(tool,parent){
 const m={tool,root:pivot(parent,0,0,0),rams:[]}
 m.root.userData.attachment=true
 if(['Loader','Excavator'].includes(tool))loader(m)
 if(tool==='Dump bed')bed(m)
 if(tool==='Winch')winch(m)
 if(tool==='Crane')crane(m)
 // make
 return m
}
export function operate(s,keys,dt,parent,ground,fleet=[]){
 const tool=s.def.machine
 if(!tool||tool==='None')return
 const m=s.machine??=makeMachine(tool,parent)
 m.root.position.copy(s.mesh.position);m.root.quaternion.copy(s.rotation)
 const dx=i=>axis(keys,i)
 const speed=dt*clamp((s.def.flow??75)/75,0,2)*(s.pumpScale??1)
 if(m.bucket){
  const excavator=tool==='Excavator'
  m.lift=clamp(m.lift+dx(0)*speed,-.65,1.32)
  m.curl=clamp(m.curl+dx(1)*speed*1.45,-1.55,1.35)
  if(excavator){
   m.reach=clamp(m.reach+dx(2)*speed,-2.15,.1)
   m.slew+=dx(3)*speed
  }
  m.base.rotation.y=m.slew;m.arm.rotation.x=m.lift
  m.stick.rotation.x=excavator?m.reach:0
  m.bucket.rotation.x=m.curl-m.lift-m.stick.rotation.x
  for(const {shell,ram,x} of m.rams){
   const a=new T.Vector3(x,-.4,-.72)
   const v=new T.Vector3(x,0,-1.55).applyQuaternion(m.arm.quaternion).applyQuaternion(m.base.quaternion).add(m.base.position)
   const mid=a.clone().lerp(v,.55)
   span(shell,a,mid);span(ram,mid,v)
  }
  m.label=tool+' · U/I lift · O/L curl'+(excavator?' · [ ] stick · , / slew':'')
  scoop(m,ground,dt,s.def.bucketVolume??1)
 }
 if(m.bed)tipBed(m,s,dx(0),dt,speed,ground)
 if(m.socket)tow(m,s,keys,dt,speed,fleet)
 if(m.jib)lift(m,s,keys,dt,speed,ground)
 // operate
}

// Consume or deposit only the volume that fits in the affected grid cells.
export function transfer(grid,p,r,volume,cut){
 const scale=grid.scale,area=1/(scale*scale)
 const x=p.x*scale+128,z=p.z*scale+128,R=Math.max(.8,r*scale)
 let moved=0
 for(let j=Math.max(0,Math.ceil(z-R));j<=Math.min(256,z+R);j++)
 for(let i=Math.max(0,Math.ceil(x-R));i<=Math.min(256,x+R);i++){
  const k=i+257*j,w=1-((i-x)**2+(j-z)**2)/(R*R)
  if(w<=0||moved>=volume)continue
  const limit=cut?Math.min(grid.height(k)-p.y,grid.available(k)):grid.room(k)
  const amount=Math.min(volume-moved,Math.max(0,limit)*area,.09*w*area)
  if(amount>0){grid.add(k,(cut?-1:1)*amount/area);moved+=amount}
 }
 return moved
}
export function scoop(m,grid,dt,capacity){
 const p=m.tip.getWorldPosition(new T.Vector3())
 m.soil??=0
 if(grid){
  if(m.curl<-.75)m.soil-=transfer(grid,p,m.width*.6,Math.min(m.soil,dt*1.6),false)
  else if(m.curl<.45)m.soil+=transfer(grid,p,m.width*.46,Math.min(capacity-m.soil,dt*.85),true)
 }
 m.fill.visible=m.soil>.001;m.fill.scale.y=m.soil/capacity
 m.label+=' · '+m.soil.toFixed(2)+' m³'
}

function bed(m){
 m.bed=pivot(m.root,0,.62,2.2)
 part(m.bed,[2.22,.14,2.85],yellow,0,0,-1.42)
 for(const sign of [-1,1])part(m.bed,[.12,.72,2.85],yellow,sign*1.05,.36,-1.42)
 part(m.bed,[2,.75,.12],yellow,0,.36,-2.8)
 m.fill=part(m.bed,[1.96,.62,2.72],0x785133,0,.36,-1.4)
 m.tail=pivot(m.bed,0,.74,0)
 part(m.tail,[2.06,.72,.1],dark,0,-.36,0)
 m.tip=pivot(m.bed,0,.1,.55)
 m.angle=0
}
function tipBed(m,s,input,dt,speed,ground){
 const amount=s.def.bedLoad??.5
 m.soil??=amount
 m.angle=clamp(m.angle+input*speed*.65,0,1.14)
 m.bed.rotation.x=m.angle;m.tail.rotation.x=-m.angle*1.8
 if(ground&&m.angle>.52){
  const p=m.tip.getWorldPosition(new T.Vector3())
  m.soil-=transfer(ground,p,1.32,Math.min(m.soil,dt*(m.angle-.52)*2),false)
 }
 m.fill.scale.y=m.soil/3.3;m.fill.position.y=.07+.31*m.fill.scale.y
 m.fill.visible=m.soil>.001
 m.label='Dump bed · U/I lower/raise · '+Math.round(m.angle*57.3)+'° · '+m.soil.toFixed(2)+' m³'
}

// Engine-driven pump with a fixed gear reduction. Power is removed before the clutch.
export function takeOff(s,torque){
 const r=s.def
 if(r.pumpDrive!=='Mechanical'){s.pumpScale=1;return torque}
 const rpm=s.hydrolocked||s.lostMount||s.engineDamage>=1?0:s.rpm
 s.ptoRPM=rpm*(r.ptoRatio??.6)
 const demand=(s.bar||0)*(s.flow||0)/600/.85
 const available=rpm*torque/9550
 s.ptoKW=Math.min(demand,available)
 s.pumpScale=Math.min(1.5,s.ptoRPM/900)*(demand?Math.min(1,available/demand):1)
 return rpm?Math.max(0,torque-s.ptoKW*9550/rpm):0
}

function winch(m){
 m.socket=pivot(m.root,0,.12,-2.2)
 part(m.socket,[.72,.32,.36],yellow)
 m.line=rod(m.root,.024,dark)
 m.hook=part(m.root,[.2,.2,.2],0xe05c25)
}
export function tension(type,extension,separating){
 if(extension<=0)return 0
 const k=type==='Chain'?145000:type==='Rope'?11500:55000
 return Math.max(0,extension*k+separating*Math.sqrt(k)*6)
}
function tow(m,s,keys,dt,speed,fleet){
 const from=m.socket.getWorldPosition(new T.Vector3())
 if(!m.anchor){
  let closest=s.def.cableLength??15
  for(const other of fleet)if(other!==s)for(const n of other.nodes){
   const distance=n.p.distanceTo(from)
   if(n.active&&distance<closest){closest=distance;m.target=n}
  }
  m.anchor=m.target?.p||from.clone().addScaledVector(s.forward,closest)
  m.length=closest
 }
 if(keys.KeyN)m.parted=true
 const dir=m.anchor.clone().sub(from),distance=dir.length()
 dir.normalize()
 m.length=clamp(m.length-axis(keys,0)*speed*1.8,.4,s.def.cableLength??15)
 const relative=(m.target?m.target.v.dot(dir):0)-s.vel.dot(dir)
 const force=tension(s.def.line,distance-m.length,relative)
 if(force>1000*(s.def.breakKN??95))m.parted=true
 m.line.visible=m.hook.visible=!m.parted
 if(m.parted){for(const link of m.links||[])link.visible=false;m.label='Line released · R reset';return}
 const impulse=Math.min(force,1000*(s.def.pullKN??30))*dt
 for(const u of s.nodes)if(u.active)u.v.addScaledVector(dir,impulse/s.mass)
 if(m.target)m.target.v.addScaledVector(dir,-impulse*m.target.w)
 const end=m.root.worldToLocal(m.anchor.clone())
 m.hook.position.copy(end)
 drawLine(m,m.socket.position,end,m.length,s.def.line??'Cable')
 m.label='Winch · U pay out · I reel · N release · '+m.length.toFixed(1)+' m · '+(impulse/dt/1000).toFixed(1)+' kN'
}

function drawLine(m,start,end,length,type){
 if(type==='Cable'){span(m.line,start,end);return}
 m.line.visible=false
 const chain=type==='Chain'
 if(!m.links)m.links=Array.from({length:36},()=>{
  if(!chain)return rod(m.root,.033,0xbf913d)
  const mesh=new T.Mesh(new T.TorusGeometry(.054,.016,6,12),new T.MeshStandardMaterial({color:0x778391,metalness:.54}))
  m.root.add(mesh);return mesh
 })
 const sag=Math.sqrt(Math.max(0,length**2-start.distanceToSquared(end)))*.43
 let a=start
 m.links.forEach((link,i)=>{
  const t=(i+1)/m.links.length,b=start.clone().lerp(end,t)
  b.y-=4*sag*t*(1-t)
  span(link,a,b)
  if(chain){
   link.scale.y=(link.scale.y+.06)/.108
   if(i%2)link.rotateY(Math.PI/2)
  }
  a=b
 })
}

function crane(m){
 m.turret=pivot(m.root,0,.9,0)
 m.jib=pivot(m.turret,0,0,0)
 part(m.jib,[.32,.36,5],yellow,0,0,-2.5)
 m.head=pivot(m.jib,0,0,-5)
 m.line=rod(m.root,.025,dark)
 m.load=part(m.root,[1,1,1],0xb06732)
 m.pitch=.72;m.turn=0;m.length=2.6
 m.velocity=new T.Vector3()
}
function lift(m,s,keys,dt,speed,ground){
 const kg=s.def.payload??300,limit=(s.def.pullKN??30)*1000
 const old=m.length
 m.turn+=axis(keys,2)*speed
 m.pitch=clamp(m.pitch+axis(keys,1)*speed*.5,.05,1.48)
 m.turret.rotation.y=m.turn;m.jib.rotation.x=m.pitch
 if(kg*9.81<limit||axis(keys,0)<0)m.length=clamp(m.length-axis(keys,0)*speed,.65,12)
 const head=m.head.getWorldPosition(new T.Vector3())
 m.payload??=head.clone().add(new T.Vector3(0,-old,0))
 const dir=m.payload.clone().sub(head)
 const stretch=dir.length()-m.length
 dir.normalize()
 const relative=m.velocity.dot(dir)-(m.length-old)/dt
 const force=tension(s.def.line,stretch,relative)
 if(keys.KeyN||force>(s.def.breakKN??95)*1000)m.parted=true
 const impulse=m.parted?0:Math.min(force,limit*2)*dt
 m.velocity.y-=9.81*dt
 m.velocity.addScaledVector(dir,-impulse/kg).multiplyScalar(1-.15*dt)
 m.payload.addScaledVector(m.velocity,dt)
 const floor=ground?.sample?.(m.payload.x,m.payload.z)
 const y=(Number.isFinite(floor)?floor:0)+.5
 if(m.payload.y<y){m.payload.y=y;m.velocity.y=Math.max(0,m.velocity.y)}
 for(const u of s.nodes)if(u.active)u.v.addScaledVector(dir,impulse/s.mass)
 m.load.position.copy(m.root.worldToLocal(m.payload.clone()))
 if(m.parted){
  m.line.visible=false;for(const link of m.links||[])link.visible=false
  m.label='Load released · R reset';return
 }
 drawLine(m,m.root.worldToLocal(head),m.load.position,m.length,s.def.line??'Cable')
 m.label='Crane · U/I hoist · O/L boom · [ ] slew · N release · '+kg+' kg · '+(force/1000).toFixed(1)+' kN'
}

export function pinOffset(wheelbase){
 return clamp(wheelbase*.5,.85,1.55)
}
