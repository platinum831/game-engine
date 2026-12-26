export const dimensions=[
 ['cylinders','Cylinders',1,16,4,1],
 ['bore','Bore · mm',40,160,86,.1],
 ['strokeMM','Piston stroke · mm',35,180,86,.1],
 ['compression','Compression ratio',6,18,10,.1]
]
export function validateEngine(r){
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
