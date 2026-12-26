// Pair by actual spring endpoints. A broken mount disconnects that bar.
export function barsFor(beams){
 const groups=new Map()
 for(const b of beams){
  if(b.e.type!=='Spring'||!b.a.n.hub||!b.a.n.axle)continue
  const id=b.a.n.axle
  if(!groups.has(id))groups.set(id,new Map())
  const pair=groups.get(id)
  if(!pair.has(b.a))pair.set(b.a,[])
  pair.get(b.a).push(b)
 }
 return [...groups.values()].filter(pair=>pair.size===2).map(pair=>[...pair.values()])
}

function compression(mounts){
 let sum=0
 for(const b of mounts){
  if(b.broken)return NaN
  sum+=b.initial-b.a.p.distanceTo(b.b.p)
 }
 return sum/mounts.length
}
function apply(mounts,impulse){
 for(const {a,b} of mounts){
  const axis=b.p.clone().sub(a.p).normalize()
  a.v.addScaledVector(axis,-impulse*a.w/mounts.length)
  b.v.addScaledVector(axis,impulse*b.w/mounts.length)
 }
}
export function rollStep(bars,h){
 for(const [left,right] of bars){
  const rate=left[0].a.n.bar||right[0].a.n.bar
  if(!rate)continue
  const diff=compression(left)-compression(right)
  if(!Number.isFinite(diff)||!diff)continue
  const impulse=Math.max(-25000,Math.min(25000,diff*rate))*h
  apply(left,impulse)
  apply(right,-impulse)
 }
}

export function wheelTilt(axis,body){
 return Math.atan2(-axis.dot(body.side),axis.dot(body.up))
}

// Radial carcass stiffness in parallel with inflation stiffness, normalized at 250 mm width.
export function tireRate(node,pressure,width){
 return ((node.sidewall??54250)+120750*pressure)*Math.sqrt(width)
}

// Integrate once per physics step, including when a wheel is airborne.
export function tireAir(u,psi,dt){
 if(u.flat)return
 if(u.heat>=175||u.wear>=1){
  u.failure='Blowout'
  u.flat=true
  u.pressure=0
  return
 }
 if(u.punctured)u.air=(u.air??1)*Math.exp(-.25*dt)
 const warm=(psi+14.7)*(u.heat+273.15)/297.15-14.7
 u.pressure=Math.max(4,Math.min(110,warm))*(u.air??1)
 if(u.punctured){
  u.failure='Leak'
  if(u.pressure<1){u.failure='Flat';u.flat=true;u.pressure=0}
 }
}
