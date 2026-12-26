
export function massOf(nodes){return nodes.reduce((v,n)=>v+n.m,0)}
export function scaleReadout(r,unit,baseline){
 const mass=massOf(r.nodes),wheels=massOf(r.nodes.filter(n=>n.hub))
 const fmt=x=>(x*(unit==='lb'?2.2046226218:1)).toFixed(2)+' '+unit
 const lines=['Total      '+fmt(mass),'Wheel hubs '+fmt(wheels),'Other      '+fmt(mass-wheels),'Weight     '+(mass*9.81).toFixed(1)+' N']
 if(baseline!==null)lines.push('Change     '+fmt(mass-baseline))
 const c=centerOfGravity(r)
 if(c)lines.push('','Center of gravity · meters','X '+c.x.toFixed(3)+'   Y '+c.y.toFixed(3)+'   Z '+c.z.toFixed(3),'Height above lowest contact   '+c.height.toFixed(3)+' m')
 const balance=wheelBalance(r)
 if(balance.error)lines.push('',balance.error)
 else{
  lines.push('','Static balance · level ground')
  for(const axle of balance.axles)lines.push('Axle '+axle.number+'   '+fmt(axle.share*mass)+'   '+(100*axle.share).toFixed(1)+'%')
  lines.push('Left '+(balance.left*100).toFixed(1)+'%   Right '+((1-balance.left)*100).toFixed(1)+'%')
  for(const wheel of balance.wheels)lines.push('Hub '+wheel.i+'   '+fmt(wheel.share*mass))
 }
 return lines.join('\n')
}

export function centerOfGravity(r){
 const total=massOf(r.nodes)
 if(!total)return null
 const c={x:0,y:0,z:0}
 for(const n of r.nodes)for(const k of ['x','y','z'])c[k]+=n[k]*n.m/total
 c.height=c.y-Math.min(...r.nodes.map(n=>n.y-n.r))
 return c
}

// Least-squares load sharing with force and both moment constraints.
export function wheelBalance(r){
 const c=centerOfGravity(r)
 const wheels=r.nodes.map((n,i)=>({...n,i,share:0})).filter(n=>n.hub).sort((a,b)=>a.z-b.z)
 if(!c||wheels.length<3)return {error:'Add three or more non-collinear hubs to estimate loads.'}
 let free=wheels.slice()
 while(free.length>=3){
  const avg=k=>free.reduce((t,n)=>t+n[k],0)/free.length
  const x=avg('x'),z=avg('z')
  let xx=0,zz=0,xz=0
  for(const n of free){xx+=(n.x-x)**2;zz+=(n.z-z)**2;xz+=(n.x-x)*(n.z-z)}
  const det=xx*zz-xz*xz
  if(det<1e-10)break
  const a=((c.x-x)*zz-(c.z-z)*xz)/det,b=((c.z-z)*xx-(c.x-x)*xz)/det
  for(const n of free)n.share=1/free.length+a*(n.x-x)+b*(n.z-z)
  const low=free.reduce((a,b)=>a.share<b.share?a:b)
  if(low.share>=-1e-8){
   const axles=[]
   for(const n of wheels){
    if(!axles.length||n.z-axles.at(-1).z>.1)axles.push({number:axles.length+1,z:n.z,share:0})
    axles.at(-1).share+=n.share
   }
   return {wheels,axles,left:wheels.reduce((v,n)=>v+n.share*(n.x<0?1:n.x===0?.5:0),0)}
  }
  low.share=0;free=free.filter(n=>n!==low)
 }
 return {error:'No stable load estimate. Check hub placement and tipping risk.'}
}
