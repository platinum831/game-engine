
// Equivalent semi-elliptical pack. The helper leaf engages progressively in compression.
export function springFactor(e,length,rest){
 if(e.springKind==='Air')return (e.airBar??5)/5*Math.min(4,(rest/Math.max(.01,length))**1.4)
 if(e.springKind==='Leaf'){
  const bend=Math.max(0,1-length/rest)
  return (e.leaves??4)/4*(1+Math.min(1.5,Math.max(0,bend-.08)*5))
 }
 return 1
}

export function airHeight(b,input,dt){
 const setting=Math.max(.75,Math.min(1.25,(b.height??b.e.ride??1)+input*dt*.18))
 b.height=setting
 b.rest+=(b.initial*setting-b.rest)*(1-Math.exp(-dt*3))
}

export function independentTravel(hub,links){
 let sum=0,count=0
 for(const b of links)if(!b.broken){
  sum+=b.initial-hub.p.distanceTo(b.b.p);count++
 }
 return count?sum/count:0
}
export function travelLimit(n,initial,delta){
 return Math.max(-(n.droop??initial*.29),Math.min(n.bump??initial*.38,delta))
}
