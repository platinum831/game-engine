
export function massOf(nodes){return nodes.reduce((v,n)=>v+n.m,0)}
export function scaleReadout(r,unit,baseline){
 const mass=massOf(r.nodes),wheels=massOf(r.nodes.filter(n=>n.hub))
 const fmt=x=>(x*(unit==='lb'?2.2046226218:1)).toFixed(2)+' '+unit
 const lines=['Total      '+fmt(mass),'Wheel hubs '+fmt(wheels),'Other      '+fmt(mass-wheels),'Weight     '+(mass*9.81).toFixed(1)+' N']
 if(baseline!==null)lines.push('Change     '+fmt(mass-baseline))
 const c=centerOfGravity(r)
 if(c)lines.push('','Center of gravity · meters','X '+c.x.toFixed(3)+'   Y '+c.y.toFixed(3)+'   Z '+c.z.toFixed(3),'Height above lowest contact   '+c.height.toFixed(3)+' m')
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
