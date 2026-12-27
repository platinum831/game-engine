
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

const rad=Math.PI/180
// Rotate the wheel spindle around the inclined steering axis using Rodrigues' formula.
export function alignment(n,angle){
 const side=Math.sign(n.x)||1,x=-side*Math.tan((n.kpi||0)*rad),z=Math.tan((n.caster||0)*rad)
 const length=Math.hypot(x,1,z),c=Math.cos(angle),s=Math.sin(angle)
 const sx=c+x*x*(1-c)/length**2,sy=z*s/length+x*(1-c)/length**2,sz=-s/length+x*z*(1-c)/length**2
 return {yaw:Math.atan2(-sz,sx),camber:Math.asin(Math.max(-1,Math.min(1,sy)))}
}
export function steeringMoment(n,fx,fy){
 return (n.scrub||0)*.001*Math.sign(n.x)*fx-n.r*Math.tan((n.caster||0)*rad)*fy
}

export function alignmentReport(u){
 const n=u.n,side=Math.sign(n.x)||1
 const toe=side*(u.steer-(u.command||0))/rad
 const camber=-side*(u.camber||0)/rad
 const record=u.alignment??={lo:camber,hi:camber}
 record.lo=Math.min(record.lo,camber);record.hi=Math.max(record.hi,camber)
 return 'steer '+(u.steer/rad).toFixed(1)+'° · toe Δ '+toe.toFixed(2)+'° · camber '+camber.toFixed(2)+'° ['+record.lo.toFixed(1)+','+record.hi.toFixed(1)+'] · caster set '+(n.caster||0)+'°'
}
