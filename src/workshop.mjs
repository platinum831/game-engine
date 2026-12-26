
export function massOf(nodes){return nodes.reduce((v,n)=>v+n.m,0)}
export function scaleReadout(r,unit,baseline){
 const mass=massOf(r.nodes),wheels=massOf(r.nodes.filter(n=>n.hub))
 const fmt=x=>(x*(unit==='lb'?2.2046226218:1)).toFixed(2)+' '+unit
 const lines=['Total      '+fmt(mass),'Wheel hubs '+fmt(wheels),'Other      '+fmt(mass-wheels),'Weight     '+(mass*9.81).toFixed(1)+' N']
 if(baseline!==null)lines.push('Change     '+fmt(mass-baseline))
 return lines.join('\n')
}
