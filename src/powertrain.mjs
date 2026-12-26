export const dimensions=[
 ['cylinders','Cylinders',1,16,4,1],
 ['bore','Bore · mm',40,160,86,.1],
 ['strokeMM','Piston stroke · mm',35,180,86,.1],
 ['boostLimit','Boost limit · bar',0,3,.8,.05],
 ['spoolTime','Turbo response · s',.05,4,.65,.05],
 ['compression','Compression ratio',6,18,10,.1]
]
export const induction=['Natural','Turbo','Supercharger']
export function validateEngine(r){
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
 const curve=Math.max(.2,1-.35*((speed-3800)/3400)**2)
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
