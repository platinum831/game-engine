import {Machine} from './mechanical.mjs'

// Project settings are copied into an independent simulation for each vehicle.
const fields=[
 ['cylinders','Cylinders',4,1,16,1],
 ['oil','Oil supply %',100,0,100],
 ['rod','Cylinder 1 rod health %',100,0,100],
 ['temperature','Initial engine °C',90,20,220],
 ['piston','Cylinder 1 piston %',100,0,100],
 ['gasket','Head gasket','Intact',['Intact','Blown']],
 ['timing','Cam drive','Belt',['Belt','Chain']],
 ['timingLife','Timing drive health %',100,0,100],
 ['rings','Ring seal %',100,0,100],
 ['radiator','Radiator puncture %',0,0,100],
 ['litres','Coolant L',6,0,6],
 ['tankDent','Tank crush %',0,0,100],
 ['filter','Fuel filter flow %',100,0,100],
 ['charge','12 V battery Ah',45,0,60],
 ['alternator','Alternator','Online',['Online','Failed']],
 ...['pump','ecu','starter'].map(k=>['wire'+k,'Battery → '+k,'Connected',['Connected','Open']]),
 ['fusepump','Pump fuse A',10,0,50],['fuseecu','ECU fuse A',5,0,50],['fusestarter','Starter fuse A',200,0,300],
 ['ignition','Initial ignition','Running',['Running','Off']],
 ['low','ECU below 2k %',100,0,160],['mid','ECU 2k–4.5k %',100,0,160],['high','ECU above 4.5k %',100,0,160],['limit','ECU limiter rpm',7200,800,14000],
 ['hydraulic','Transmission pressure %',100,0,100],
 ['stall','Converter stall ratio',1.8,1,2.8],
 ['transfer','Transfer case','Stock',['Stock','2H','4H','4L']],
 ['portalType','Axle ends','Direct',['Direct','Portal']],
 ['mode','Propulsion','Combustion',['Combustion','Hybrid','EV']],['packEnergy','Traction pack kWh',20,0,40],
 ['recovery','Regeneration %',80,0,100],
 ['odometer','Starting odometer km',0,0,10000000],['interval','Service interval km',10000,1,1000000],['since','Since last service km',0,0,1000000],
]
function settings(o){
 const data={}
 for(const [key,,base,min,max,step] of fields){
  const x=o.mechanics?.[key]??(key==='cylinders'?o.rig?.cylinders:null)??base
  data[key]=Array.isArray(min)?(min.includes(x)?x:base):
    Number.isFinite(+x)?Math.min(max,Math.max(min,step===1?Math.round(x):+x)):base
 }
 return data
}
export function configure(o,checkpoint){
 const modal=document.createElement('dialog'),form=document.createElement('form')
 modal.style.cssText='background:#14222d;color:#def;padding:20px;border:1px solid #466073;border-radius:12px;max-height:78vh;overflow:auto;width:min(450px,90vw)'
 form.innerHTML='<h2>Mechanical setup</h2><p>Starting conditions for this vehicle. Reset play to restore them.</p>'
 const data=settings(o)
 for(const [key,title,base,min,max,step] of fields){
  const row=document.createElement('label'),select=Array.isArray(min),input=document.createElement(select?'select':'input')
  row.style.cssText='display:grid;grid-template-columns:1fr 120px;gap:8px;padding:4px;align-items:center'
  row.textContent=title
  if(select)for(const v of min)input.add(new Option(v,v))
  else Object.assign(input,{type:'number',min,max,step:step||'any',required:true})
  input.value=data[key];input.dataset.machine=key
  input.oninput=()=>data[key]=select?input.value:Number(input.value)
  row.append(input);form.append(row)
 }
 const save=document.createElement('button'),cancel=document.createElement('button')
 save.textContent='Apply mechanics';cancel.textContent='Cancel';cancel.type='button'
 cancel.onclick=()=>modal.close()
 form.onsubmit=e=>{e.preventDefault();checkpoint();o.mechanics=data;modal.close()}
 form.append(save,cancel);modal.append(form);document.body.append(modal)
 modal.onclose=()=>modal.remove();modal.showModal()
}
let hud,current
export function closeMechanics(){hud?.remove();hud=current=null}
function show(m,lines){
 if(!hud){
  hud=document.createElement('details');hud.id='drive14'
  hud.style.cssText='position:fixed;bottom:96px;right:14px;z-index:1001;max-height:54vh;overflow:auto;max-width:360px;background:#101e2bf5;color:#b6f3dc;padding:10px;border-radius:8px;font:12px/1.5 monospace;pointer-events:auto'
  hud.innerHTML='<summary style="cursor:pointer">Mechanics</summary><pre style="white-space:pre-wrap"></pre>'
  const action=(name,fn)=>{
   const button=document.createElement('button')
   button.textContent=name;button.type='button'
   button.onclick=()=>{if(current)fn(current);button.blur()}
   hud.append(button);return button
  }
  action('Replace fuses',m=>m.fuses={pump:10,ecu:5,starter:200})
  action('Start engine',m=>{m.start=true;m.crankLeft=2})
  action('Stop engine',m=>{m.running=false;m.start=false;m.crankLeft=0;m.crank=0})
  action('Cycle range',m=>{if(m.speed<5){m.range=({Stock:'2H','2H':'4H','4H':'4L','4L':'Stock'})[m.range];m.note=''}else m.note='Slow below 5 km/h to shift range'})
  action('Service vehicle',m=>{
   if(m.speed>2){m.note='Stop before servicing';return}
   m.service();m.c.oil=100;m.timingLife=1;m.snapped=false;m.note='Serviced · oil, timing drive, filter and coolant'
  })
  document.body.append(hud)
 }
 current=m;m.nextDraw=performance.now()+95
 hud.firstChild.textContent='Mechanics · '+Math.round(m.rpm)+' rpm · '+Math.round(m.speed)+' km/h'
 hud.querySelector('pre').textContent=lines.join('\n')
}
export function machine(state,o){
 if(state.mechanics14)return state.mechanics14
 const c=settings(o),m=state.mechanics14=new Machine(c.cylinders)
 m.c=c
 m.cylinders[0].rod=c.rod/100
 m.cylinders[0].piston=c.piston/100
 m.block=c.temperature
 m.blown=c.gasket==='Blown'
 m.chain=c.timing==='Chain';m.timingLife=c.timingLife/100
 for(const cyl of m.cylinders)cyl.rings=c.rings/100
 m.radiator=c.radiator/100;m.coolant=c.litres
 m.burn=o.burn??1;m.dent=c.tankDent/100;m.fuel=state.fuel??40
 m.filter=c.filter/100
 m.ah=c.charge;m.alternatorFault=c.alternator==='Failed';m.running=m.ah>1.5
 m.wires=Object.fromEntries(['pump','ecu','starter'].map(k=>[k,c['wire'+k]==='Connected']))
 m.fuses=Object.fromEntries(['pump','ecu','starter'].map(k=>[k,c['fuse'+k]]))
 if(c.ignition==='Off')m.running=false
 m.map=[c.low,c.mid,c.high].map(v=>v/100);m.limit=c.limit
 m.hydraulic=c.hydraulic/100
 m.automatic=o.rig?!!o.rig.auto:o.gearbox==='Automatic'
 m.range=c.transfer
 m.portal=c.portalType==='Portal'
 m.mode=c.mode;m.kwh=c.packEnergy
 if(m.mode==='EV')m.running=false
 m.recovery=c.recovery/100
 m.km=c.odometer;m.interval=c.interval;m.next=m.km+c.interval-c.since
 return m
}
export function reduction(m){return (m.range==='4L'?2.5:1)*(m.portal?1.6:1)}
export function motor(m,gas){
 return Math.abs(gas)>.0001?m.motor/Math.abs(gas)*m.transmission:0
}
export function driven(s){
 const m=machine(s,s.obj)
 const z=s.hubs.map(u=>u.n.z),mid=(Math.max(...z)+Math.min(...z))/2
 const active=s.hubs.filter(u=>u.active&&(m.range==='Stock'?u.n.drive:m.range!=='2H'||u.n.z>=mid))
 const weight=u=>u.n.split??1
 const total=active.reduce((sum,u)=>sum+weight(u),0)||1
 const front=active.reduce((sum,u)=>sum+(u.n.z<mid?weight(u):0),0)
 for(const u of s.hubs){
  const axle=u.n.z<mid?front:total-front
  u.drive14=active.includes(u)?weight(u)*(m.range!=='Stock'&&front&&total>front?total/(2*axle):1):0
 }
 return active
}
export function collision(state,o,z,speed){
 if(speed<=6||o.failures==='Disabled')return
 const m=machine(state,o),severity=Math.min(1,(speed-6)/16)
 if(z<-.35)m.radiator=Math.max(m.radiator,severity)
 if(z>.35)m.dent=Math.max(m.dent,severity)
}
export function engine(state,o,dt,gas,speed,brake,active){
 const m=machine(state,o),c=m.c
 if(state.m33?.c.tank)m.burn=0
 const rpm=state.rpm
 m.rpm=m.running?rpm:m.start?220:0
 m.speed=Math.abs(speed)*3.6
 let heat=state.coolant??90,oil=Math.min(1,(state.oilBar??3)/2),impact=0
 oil*=c.oil/100
 m.block+=dt*(Math.abs(gas)*2-(m.block-85)*(.08+speed*.001))
 heat=Math.max(m.block,state.coolant??0)
 if(m.running)m.timingLife=Math.max(0,m.timingLife-dt*Math.pow(rpm/6000,3)/(m.chain?180000:90000))
 if(!m.timingLife)m.snapped=true
 m.fuel=state.fuel??m.fuel
 m.selectedGear=o.rig?state.gear:Math.max(0,state.gear-1)
 m.selectedRatio=state.ratios[m.selectedGear]||1
 m.inputRPM=state.inputRPM
 if(m.mode==='EV'){m.running=false;heat=20;oil=1;m.start=false}
 m.driven=!state.shaftBroken&&state.shaft!==0&&(state.hubs?state.hubs.some(u=>u.active&&u.drive14&&u.load>0):state.grounded)
 if(m.due)m.filter=Math.max(0,m.filter-dt*m.speed/3600/c.interval*.2)
 m.step(Math.min(1,dt),{rpm,gas:Math.abs(gas),speed:m.speed,brake:+!!brake,heat,oil,impact})
 let factor=m.cylinders.reduce((v,x)=>v+x.bar,0)/(12*c.cylinders)
 state.fuel=m.fuel
 factor*=Math.min(1,m.pressure/(1+2*Math.abs(gas)))
 if(!m.running)factor=0
 if(m.start){
  m.crankLeft-=dt
  if(m.running||m.crankLeft<=0)m.start=false
 }
 m.scale=rpm>m.limit?0:m.map[rpm<2000?0:rpm<4500?1:2]
 factor*=m.scale
 m.transmission=m.automatic?m.pack:1
 m.converter=!state.m33?.c.converter&&m.automatic&&!m.locked?1+(c.stall-1)*m.slip:1
 m.transmission*=m.converter
 if(m.mode==='EV')factor=0
 m.factor=factor
 if(active&&(m!==current||performance.now()>=(m.nextDraw||0))){
  const lines=['Combustion '+(factor*100).toFixed(1)+'%','Cylinder · stroke · travel']
  for(const [i,x] of m.cylinders.entries())lines.push((i+1)+' '+(x.powerStroke?'power':'return')+' '+Math.round(100*x.travel)+'%')
  lines.push('Rods intact '+m.cylinders.filter(x=>x.rod>0).length+'/'+c.cylinders+' · oil '+Math.round(oil*100)+'%')
  lines.push('Piston 1 '+Math.floor(m.cylinders[0].piston*100)+'% · '+m.temperature.toFixed(1)+' °C')
  if(m.blown)lines.push('Head gasket blown · cylinders 1–2 leaking')
  lines.push(c.timing+(m.snapped?' snapped · no valve timing':' synchronized'))
  lines.push('Compression bar · '+m.cylinders.map(x=>x.bar.toFixed(1)).join(' / '))
  lines.push('Coolant '+m.coolant.toFixed(2)+' L · '+m.temperature.toFixed(1)+' °C'+(m.radiator?' · radiator leak':''))
  lines.push('Fuel '+m.fuel.toFixed(2)+' / '+m.capacity.toFixed(1)+' L'+(m.dent>.4?' · leaking':''))
  lines.push('Fuel rail '+m.pressure.toFixed(2)+' bar')
  lines.push('Battery '+m.ah.toFixed(4)+' Ah · '+m.volts.toFixed(1)+' V · '+(m.volts===14?'charging':'discharging'))
  lines.push('Open circuits · '+(Object.keys(m.wires).filter(k=>!m.wires[k]).join(', ')||'none'))
  lines.push('Fuses · '+Object.entries(m.fuses).map(([k,a])=>k+' '+(a?a+' A':'BLOWN')).join(' / '))
  lines.push('Ignition · '+(m.running?'running':m.start?'cranking':'stopped'))
  lines.push('ECU '+Math.round(m.scale*100)+'% · limit '+m.limit+' rpm')
  lines.push((m.automatic?'Auto':'Manual')+' '+(m.gear+1)+' · clutch pack '+Math.round((m.automatic?m.pack:1)*100)+'%')
  if(m.automatic)lines.push('Converter '+(m.locked?'locked':'slip '+Math.round(m.slip*100)+'%')+' · ×'+m.converter.toFixed(2))
  lines.push('Transfer '+m.range+' · reduction ×'+reduction(m).toFixed(2))
  lines.push('Hub ×'+m.hub.toFixed(1)+' · lift '+(m.portal?100:0)+' mm')
  lines.push(m.mode+' · motor '+Math.round(m.motor)+' Nm · '+m.kwh.toFixed(4)+' kWh')
  lines.push('Regen '+m.regen.toFixed(0)+' Nm · recovered '+(m.recovered||0).toFixed(3)+' Wh')
  lines.push('Distance '+m.km.toFixed(2)+' km · '+(m.due?'SERVICE DUE':'service in '+(m.next-m.km).toFixed(1)+' km'))
  if(m.note)lines.push(m.note)
  show(m,lines)
 }
 return factor*m.transmission
}
