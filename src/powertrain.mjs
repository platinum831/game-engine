export const dimensions=[
 ['idle','Idle · rpm',600,1500,900,1],
 ['redline','Rev limiter · rpm',3000,14000,6900,1],
 ...[65,86,100,94,72].map((v,i)=>['point'+i,'Torque at '+i*25+'% of rev range · %',0,200,v,1]),
 ['lockRate','Limited slip coupling · 1/s',1,150,18,1],
 ['shaftK','Shaft rigidity · Nm/rad',1000,200000,24000,1],
 ['shaftLimit','Shaft failure · Nm',100,60000,4200,1],
 ['capacity','Clutch capacity · Nm',20,12000,650,1],
 ['biteTime','Engagement · seconds',.03,1,.14,.01],
 ['clutchLife','Clutch life · MJ',1,500,80,1],
 ['cylinders','Cylinders',1,16,4,1],
 ['bore','Bore · mm',40,160,86,.1],
 ['strokeMM','Piston stroke · mm',35,180,86,.1],
 ['boostLimit','Boost limit · bar',0,3,.8,.05],
 ['spoolTime','Turbo response · s',.05,4,.65,.05],
 ['radiator','Cooling capacity · %',0,200,100,1],
 ['oilFill','Sump fill · %',0,100,100,1],
 ['compression','Compression ratio',6,18,10,.1]
]
export const induction=['Natural','Turbo','Supercharger']
export function validateEngine(r){
 if(r.customCurve&&['idle','redline','point0','point1','point2','point3','point4'].some(k=>!Number.isFinite(r[k])))throw Error('Incomplete engine curve')
 if(r.differential!==undefined&&!differentials.includes(r.differential))throw Error('Unknown differential')
 if(r.induction!==undefined&&!induction.includes(r.induction))throw Error('Invalid induction')
 for(const [key,label,min,max] of dimensions){
  const value=r[key]
  if(value===undefined)continue
  if(!Number.isFinite(value)||value<min||value>max||key==='cylinders'&&!Number.isInteger(value))throw Error('Invalid '+label)
 }
}
export function litres(r){
 return Math.PI/4*(r.bore??86)**2*(r.strokeMM??86)*(r.cylinders??4)/1e6
}
// Reference torque is calibrated at the stock displacement and compression.
// Approximate thermal efficiency with an ideal Otto cycle.
export function engineTorque(r,rpm){
 const efficiency=(1-(r.compression??10)**(-.35))/(1-10**(-.35))
 const speed=rpm*(r.strokeMM??86)/86
 const curve=r.customCurve?curveAt(r,rpm):Math.max(.2,1-.35*((speed-3800)/3400)**2)
 return r.torque*curve*(litres(r)/litres({}))*efficiency
}

// Gauge pressure in bar. Keep spool state local to each running vehicle.
export function inductionStep(r,state,dt){
 const rpm=Math.max(0,state.rpm),load=Math.min(1,Math.abs(state.gas))
 const limit=r.boostLimit??.8
 const turbo=r.induction==='Turbo',belt=r.induction==='Supercharger'
 if(turbo){
  const demand=limit*load*Math.min(1,Math.max(0,(rpm-1100)/2800))
  const prior=state.boost??0
  const tau=demand>prior?(r.spoolTime??.65):.12
  state.boost=Math.min(limit,demand+(prior-demand)*Math.exp(-dt/tau))
 }else state.boost=belt?limit*load*Math.min(1,rpm/2400):0
 const parasitic=belt?.12*state.boost:0
 return engineTorque(r,rpm)*(1+.8*state.boost-parasitic)
}

// Lumped coolant heat balance and a wet sump with a short pickup reserve.
export function protectionStep(r,s,dt,torque){
 const rpm=Math.min(7500,Math.max(0,s.rpm))
 const load=Math.abs(s.gas)
 const kw=Math.min(900,load*torque*rpm/9550)
 const temp=s.coolant??85
 const airflow=1+Math.min(1,Math.abs(s.speed||0)/35)
 const thermostat=Math.max(.05,Math.min(1,(temp-76)/18))
 const cooling=(temp-22)*(.045+thermostat*airflow*(r.radiator??100)*.006)
 s.coolant=Math.min(180,temp+dt*(4+.42*kw-cooling)/85)
 const fill=(r.oilFill??100)/100
 const pickup=Math.min(1,Math.max(0,(fill-.14-.55*(1-(s.up?.y??1)))*4))
 const pressure=Math.min(5,rpm/650)*pickup*Math.max(.4,1-.007*Math.max(0,temp-95))
 s.oilBar=pressure+((s.oilBar??pressure)-pressure)*Math.exp(-dt/.45)
 const hot=Math.max(0,Math.min(1,(s.coolant-108)/32))
 const dry=Math.max(0,1-s.oilBar/Math.min(1.5,.65+rpm/4000))
 s.engineDamage=Math.min(1,(s.engineDamage??0)+dt*(dry*(.025+.15*load)+Math.max(0,hot-.55)*.09))
 return torque*(1-.75*hot)*(1-.55*dry)*(1-s.engineDamage)
}

// Integrate slip work at the clutch, before the gearbox.
export function clutch(r,s,requested,inputRPM,open,dt){
 const target=open?0:1
 s.engagement=(s.engagement??0)+(target-(s.engagement??0))*(1-Math.exp(-dt/(open?.025:(r.biteTime??.14))))
 if(s.engagement<.001)s.engagement=0
 const capacity=(s.r27?.bite??1)*(r.capacity??650)*s.engagement*(1-(s.clutchWear||0))
 const transmitted=Math.sign(requested)*Math.min(capacity,Math.abs(requested))
 s.slipRPM=Math.abs(s.rpm-inputRPM)
 const joules=Math.abs(transmitted)*s.slipRPM*Math.PI/30*dt
 if(s.r27)s.r27.heat+=joules
 s.clutchWear=Math.min(1,(s.clutchWear||0)+joules/((r.clutchLife??80)*1e6))
 return transmitted
}

// Backward Euler torsional spring, with effective inertia at the gearbox output.
export function shaft(r,s,input,h){
 if(s.shaftBroken)return 0
 const k=r.shaftK??24000,I=.45,c=2*Math.sqrt(k*I)*.65
 const prior=s.twist||0
 s.twistRate=((s.twistRate||0)+h*(input-k*prior)/I)/(1+h*(c+h*k)/I)
 s.twist=prior+h*s.twistRate
 if(Math.abs(k*s.twist)>(r.shaftLimit??4200)){
  s.shaftBroken=true;s.twistRate=0
  return 0
 }
 return k*s.twist+c*s.twistRate
}

export const differentials=['Open','Limited slip','Locked']
export function differential(s,dt){
 const mode=s.r27?.locked?"Locked":s.def.differential
 if(!mode||mode==='Open')return
 if(!s.driveGroups){
  const groups=new Map()
  for(const u of s.hubs)if(u.n.drive){
   const key=u.n.axle??('station'+Math.round(u.n.z*10))
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(u)
  }
  s.driveGroups=[...groups.values()]
 }
 const fraction=mode==='Locked'?1:1-Math.exp(-dt*(s.def.lockRate??18))
 for(const group of s.driveGroups){
  let momentum=0,total=0
  for(const u of group)if(u.active){
   const inertia=.56*u.n.m*(u.n.r*(u.flat?.61:1))**2
   momentum+=inertia*u.omega;total+=inertia
  }
  if(total)for(const u of group)if(u.active)u.omega+=fraction*(momentum/total-u.omega)
 }
}

// Five torque multipliers span idle to the limiter in equal RPM intervals.
export function curveAt(r,rpm){
 const t=Math.min(4,Math.max(0,4*(rpm-r.idle)/(r.redline-r.idle)))
 const i=Math.min(3,Math.floor(t)),a=r['point'+i],b=r['point'+(i+1)]
 return (a+(b-a)*(t-i))*.01
}

export function engineLab(plan,apply){
 const draft=structuredClone(plan)
 const d=document.createElement('dialog')
 d.id='engineLab'
 d.style.cssText='color:#eaf4ff;background:#142332;border:1px solid #536878;border-radius:12px;padding:22px;width:min(840px,92vw);max-height:90vh;overflow:auto'
 document.body.append(d)
 d.innerHTML='<h2>Engine Lab</h2><p>Torque is referenced to a 2.0 L engine at 10:1 compression. Custom curve points span idle to the rev limiter.</p>'
 const summary=document.createElement('h3'),form=document.createElement('div')
 form.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(225px,1fr));gap:8px'
 d.append(summary,form)
 function button(label,fn){
  const el=document.createElement('button');el.textContent=label;el.onclick=fn;d.append(el)
 }
 function field(key,label,options){
  const row=document.createElement('label')
  row.textContent=label
  row.style.cssText='display:grid;gap:4px'
  const input=document.createElement(options?'select':'input')
  input.dataset.engine=key;row.append(input);form.append(row)
  if(options)for(const value of options)input.add(new Option(value,value))
  input.oninput=()=>{
   draft[key]=options?input.value:input.type==='checkbox'?input.checked:+input.value
   refresh()
  }
  return input
 }
 draft.induction??='Natural'
 field('induction','Induction',induction).value=draft.induction
 const curve=field('customCurve','Custom torque curve')
 curve.type='checkbox';curve.checked=!!draft.customCurve
 for(const [key,label,min,max,base,step] of [['torque','Reference torque · Nm',0,5000,300,1],...dimensions]){
  const el=field(key,label)
  el.type='number';el.min=min;el.max=max;el.step=step;el.required=true
  el.value=draft[key]??=base
 }
 function valid(){
  const bad=form.querySelector(':invalid')
  if(bad){bad.reportValidity();return false}
  validateEngine(draft);return true
 }
 const preview=document.createElement('div')
 preview.id='tuneChart'
 form.before(preview)
 const baseline=engineSweep(plan)
 function refresh(){
  summary.textContent=litres(draft).toFixed(3)+' L · '+draft.cylinders+' cylinders · '+draft.idle+'–'+draft.redline+' rpm'
  d.querySelector('#dynoResults')?.replaceChildren()
  if(!form.querySelector(':invalid'))chart(preview,engineSweep(draft),baseline)
 }
 refresh()
 button('Apply engine',()=>{if(valid()){apply(draft);d.close()}})
 button('Cancel',()=>d.close())
 const results=document.createElement('section')
 results.id='dynoResults'
 button('Run engine dyno',()=>{if(valid())report(results,engineSweep(draft),'Engine')})
 const gears=document.createElement('select')
 gears.id='rollerGear'
 draft.ratios.split(',').forEach((ratio,i)=>gears.add(new Option('Gear '+(i+1)+' · '+ratio,i+1)))
 d.append(gears)
 button('Run chassis dyno',()=>{
  if(!valid())return
  try{report(results,chassisSweep(draft,+gears.value),'Wheels')}
  catch(error){results.textContent=error.message}
 })
 // tools
 d.append(results)
 d.onclose=()=>d.remove()
 d.showModal()
}

// Controlled full-throttle sweep under an imposed speed ramp. Never mutate the driving rig.
export function engineSweep(r,seconds=12){
 validateEngine(r)
 const low=r.idle??900,high=r.redline??6900
 const state={gas:1,rpm:low,speed:0}
 const rows=[]
 for(let i=0;i<=600;i++){
  state.rpm=low+(high-low)*i/600
  const torque=protectionStep(r,state,seconds/600,inductionStep(r,state,seconds/600))
  if(i%10===0)rows.push({rpm:Math.round(state.rpm),torqueNm:torque,powerKW:torque*state.rpm/9549.2966,boostBar:state.boost,coolantC:state.coolant,oilBar:state.oilBar})
 }
 return rows
}
function report(parent,rows,label){
 parent.replaceChildren()
 const best=key=>rows.reduce((a,b)=>a[key]>b[key]?a:b)
 const torque=best('torqueNm'),power=best('powerKW')
 const summary=document.createElement('p')
 summary.textContent=label+' · '+torque.torqueNm.toFixed(1)+' Nm at '+torque.rpm+' rpm · '+power.powerKW.toFixed(1)+' kW at '+power.rpm+' rpm'
 parent.append(summary)
 const csv=document.createElement('button')
 csv.textContent='Export CSV'
 csv.onclick=()=>{
  const keys=Object.keys(rows[0])
  const text=[keys.join(','),...rows.map(row=>keys.map(k=>row[k].toFixed(4)).join(','))].join('\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));link.download='Relay-'+label+'.csv';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 parent.append(csv)
 const plot=document.createElement('div')
 parent.append(plot);chart(plot,rows)
 const scroll=document.createElement('div')
 scroll.style.cssText='overflow:auto;max-height:180px'
 const table=document.createElement('table')
 table.style.cssText='width:100%;text-align:right;font:13px monospace'
 const head=table.insertRow()
 for(const k of Object.keys(rows[0]))head.insertCell().textContent=k
 for(const row of rows){
  const tr=table.insertRow()
  for(const value of Object.values(row))tr.insertCell().textContent=value.toFixed(2)
 }
 scroll.append(table);parent.append(scroll)
}

// Speed-controlled rollers, a fixed gear, and longitudinal tire forces.
// The dynamometer imposes roller speed and measures torque transmitted by the driven tires.
export function chassisSweep(r,gear=1){
 const driven=r.nodes.filter(n=>n.hub&&n.drive)
 if(!driven.length)throw Error('Add at least one driven wheel.')
 const ratio=Number(r.ratios.split(',')[gear-1]),final=r.final
 if(!(ratio>0&&final>0))throw Error('Choose a valid gear and final drive.')
 const mass=r.nodes.reduce((sum,n)=>sum+n.m,0)
 const load=mass*9.81/r.nodes.filter(n=>n.hub).length
 const weights=driven.reduce((sum,n)=>sum+(n.split??1),0)
 const radius=driven.reduce((sum,n)=>sum+n.r,0)/driven.length
 const wheels=driven.map(n=>({n,omega:0}))
 const state={rpm:r.idle??900,gas:1,speed:0,engagement:1}
 const rows=[],h=1/600
 for(let i=0;i<=7200;i++){
  const low=r.idle??900,high=r.redline??6900
  const target=low+(high-low)*i/7200
  const speed=target*Math.PI/30/(ratio*final)*radius
  state.speed=speed
  if(!i)for(const w of wheels)w.omega=speed/w.n.r
  const rpm=wheels.reduce((sum,w)=>sum+w.omega*(w.n.split??1),0)/weights*ratio*final*30/Math.PI
  state.rpm=Math.max(low,rpm)
  const torque=protectionStep(r,state,h,inductionStep(r,state,h))
  const drive=shaft(r,state,clutch(r,state,state.rpm>high?0:torque,rpm,false,h)*ratio,h)*final*.9
  let force=0,wheelTorque=0
  for(const w of wheels){
   const n=w.n,I=.56*n.m*n.r*n.r
   const applied=drive*(n.split??1)/weights
   const grip=load*r.mu*Math.max(.65,1-.005*Math.abs((n.psi||r.psi)-32))
   const stiffness=grip/(.12*Math.max(2,speed))
   // Implicit longitudinal compliance keeps low speed contact stable.
   const f=Math.max(-grip,Math.min(grip,stiffness*((w.omega+h*applied/I)*n.r-speed)/(1+h*stiffness*n.r*n.r/I)))
   force+=f;wheelTorque+=f*n.r
   w.omega+=h*(applied-f*n.r)/I
  }
  if(i%120===0)rows.push({rpm:Math.round(state.rpm),torqueNm:wheelTorque,powerKW:force*speed/1000,rollerKmh:speed*3.6,shaftBroken:Number(!!state.shaftBroken)})
 }
 return rows
}

function chart(host,rows,baseline=[]){
 const canvas=document.createElement('canvas')
 canvas.width=800;canvas.height=260
 canvas.style.cssText='width:100%;height:auto;position:static;display:block;margin:10px 0'
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#091926';ctx.fillRect(0,0,800,260)
 ctx.font='14px Segoe UI'
 const all=rows.concat(baseline)
 const xmax=Math.max(1,...all.map(r=>r.rpm))
 const curves=[['torqueNm','#ffb454','Nm'],['powerKW','#66d8ef','kW']]
 const x=r=>64+670*r.rpm/xmax
 for(let i=0;i<=5;i++){
  const y=220-i*36
  ctx.fillStyle='#254052';ctx.fillRect(64,y,670,1)
  ctx.fillStyle='#c5d2df';ctx.textAlign='center'
  ctx.fillText(Math.round(i*xmax/5)+' rpm',64+i*134,243)
 }
 for(const [key,color,label] of curves){
  const right=key==='powerKW',peak=Math.max(1,...all.map(r=>r[key]))
  ctx.fillStyle=color;ctx.textAlign=right?'left':'right'
  for(let i=0;i<=5;i++)ctx.fillText(Math.round(i*peak/5),right?740:58,225-i*36)
  ctx.fillText(label,right?740:58,22)
  for(const series of [baseline,rows]){
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(series===baseline?[6,5]:[])
   for(const r of series)ctx.lineTo(x(r),220-180*Math.max(0,r[key])/peak)
   ctx.stroke()
  }
 }
 const readout=document.createElement('div')
 function show(row){
  readout.textContent=row.rpm+' rpm · '+row.torqueNm.toFixed(1)+' Nm · '+row.powerKW.toFixed(1)+' kW'+(baseline.length?' · Dashed lines show original tune':'')
 }
 show(rows[0])
 canvas.onpointermove=e=>{
  const at=e.offsetX*800/canvas.clientWidth
  show(rows.reduce((a,b)=>Math.abs(x(a)-at)<Math.abs(x(b)-at)?a:b))
 }
 host.replaceChildren(canvas,readout)
}
