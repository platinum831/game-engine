import * as T from 'three'
const systems=[], clamp=T.MathUtils.clamp
let display,vehicle,output
export function configure(after,get,save){
 const b=document.createElement('button')
 b.id='physics25';b.textContent='Dynamics 25'
 after.after(b)
 b.onclick=()=>{
  const d=document.createElement('dialog')
  d.innerHTML='<h3>Vehicle dynamics</h3><label><input type="checkbox"> Enable Phase 25 for all soft-body vehicles</label><p>Drive a rig and open Dynamics in the simulation to apply test loads. Restart to clear damage.</p><button>Apply</button> <button>Cancel</button>'
  document.body.append(d)
  const input=d.querySelector('input')
  input.checked=!!get()
  d.querySelector('button').onclick=()=>{save(input.checked);d.close()}
  d.lastElementChild.onclick=()=>d.close()
  d.onclose=()=>d.remove();d.showModal()
 }
}
export function start(s){
 s.d25={s}
 for(const m of systems)m.init?.(s.d25)
}
export function tick(s,dt,fleet){
 if(s.d25)for(const m of systems)m.step?.(s.d25,dt,fleet)
}
export function clear(){display?.remove();display=vehicle=null}
export function hud(s){
 if(!s.d25)return
 if(vehicle!==s){
  clear();vehicle=s
  display=document.createElement('details')
  display.id='dynamics25'
  display.style.cssText='position:fixed;right:14px;top:15%;z-index:85;max-height:65vh;overflow:auto;background:#102532ee;color:white;padding:10px;border-radius:8px;max-width:330px;font:13px/1.6 system-ui'
  display.innerHTML='<summary style="cursor:pointer">Dynamics · 25</summary><div></div>'
  output=display.querySelector('div')
  for(const m of systems)if(m.test){
   const b=document.createElement('button')
   b.textContent=m.label;b.onclick=()=>m.test(s.d25)
   display.append(b)
  }
  document.body.append(display)
 }
 if(display.open)output.innerText=systems.map(m=>m.read(s.d25)).join('\n')
}
const frame=b=>b.e.type!=='Spring'&&!b.e.stroke&&!b.broken
export function plastic(d,b,length,h){
 const rate=Math.abs(length-b.previous)/Math.max(.0001,b.initial*h)
 const yieldAt=b.e.yieldAt*(1+.06*Math.log1p(rate))
 if(Math.abs(b.strain)<=yieldAt)return
 const target=length/(1+Math.sign(b.strain)*yieldAt)
 const old=b.rest
 b.rest=clamp(old+(target-old)*(1-Math.exp(-105*h)),.25*b.initial,1.85*b.initial)
 const set=Math.abs(b.rest-old)
 d.work+=set*Math.abs(b.force)
 b.plastic25=(b.plastic25||0)+set/b.initial
 b.hardening25=1+Math.min(.35,1.8*b.plastic25)
 d.s.damage=Math.max(d.s.damage,Math.abs(1-b.rest/b.initial))
 d.set=Math.max(d.set,Math.abs(b.initial-b.rest))
}
systems.push({
 init:d=>{d.work=d.set=0},
 label:'Crush beam',
 test(d){
  const b=d.s.beams.find(q=>frame(q)&&q.e.limit>2*q.e.yieldAt)
  if(!b)return
  const l=b.rest*(1-Math.min(b.e.limit*.85,b.e.yieldAt*2.5))
  b.previous=l;b.strain=l/b.rest-1;b.force=b.e.k*(l-b.rest)
  plastic(d,b,l,.012)
 },
 read:d=>'Peak set '+(d.set*1000).toFixed(1)+' mm · plastic work '+d.work.toFixed(1)+' J'
})
// Compare front and rear cross-members in the rotating chassis frame.
systems.push({
 init(d){
  const rails=d.s.nodes.filter(u=>!u.n.hub)
  const ends=[-1,1].map(z=>[-1,1].map(x=>rails.filter(u=>x*(u.n.x-d.s.center.x)>0)
    .sort((a,b)=>z*(b.n.z-a.n.z))[0]))
  if(ends.flat().every(Boolean))d.ends=ends
  d.pulse=d.angle=d.worst=d.fatigue=0
 },
 label:'Twist frame',
 test(d){d.pulse=.18},
 step(d,dt){
  if(!d.ends)return
  const {s}=d
  const [front,rear]=d.ends.map(([a,b])=>{
   const v=b.p.clone().sub(a.p)
   return Math.atan2(v.dot(s.up),v.dot(s.side))-Math.atan2(b.n.y-a.n.y,b.n.x-a.n.x)
  })
  const angle=clamp(front-rear,-.6,.6)
  const cycle=angle*d.angle<0||Math.abs(angle)<Math.abs(d.angle)
  if(cycle&&Math.abs(d.angle)>.012&&!d.unloading){
   const loss=Math.min(.25,Math.abs(d.angle)**2*.85)
   d.fatigue+=loss
   for(const b of s.beams)if(frame(b)&&Math.abs(b.a.n.z-b.b.n.z)>.35)b.fatigue=(b.fatigue||0)+loss
  }
  d.unloading=cycle;d.angle=angle;d.worst=Math.max(d.worst,Math.abs(angle))
  const torque=(d.pulse>0?1200:0)-angle*4500*Math.max(.2,1-d.fatigue)
  d.pulse-=dt
  d.ends.forEach(([a,b],i)=>{
   if(!a.active||!b.active)return
   const j=(i?-1:1)*torque*dt/Math.max(.4,b.n.x-a.n.x)
   a.v.addScaledVector(s.up,-j*a.w);b.v.addScaledVector(s.up,j*b.w)
  })
 },
 read:d=>'Peak twist '+(d.worst*57.296).toFixed(3)+'° · fatigue '+(d.fatigue*100).toFixed(3)+'%'
})
export function sidewall(u,impulse,h,pressure){
 if(u.flat)return impulse
 const stiffness=Math.max(9000,(u.n.sidewall||54250)*Math.sqrt(pressure))
 const limit=u.n.width*.32
 const target=clamp(impulse/(h*stiffness),-limit,limit)
 u.wall25=(u.wall25||0)+(target-(u.wall25||0))*(1-Math.exp(-h*50))
 u.cord25=(u.cord25||0)+h*Math.max(0,Math.abs(u.wall25)/limit-.65)**2*(1+u.heat/90)
 return impulse*(1-.24*Math.abs(u.wall25)/limit)
}
systems.push({
 label:'Sidewall strike',
 test({s}){const u=s.hubs.find(u=>!u.flat);if(u)u.wall25=u.n.width*.55},
 step({s}){
  for(const u of s.hubs)if(!u.flat&&(u.cord25>=1||Math.abs(u.wall25)>.4*u.n.width)){
   u.flat=true;u.pressure=u.air=u.wall25=0;u.failure='Sidewall rupture'
  }
 },
 read:({s})=>'Sidewall '+Math.round(Math.max(0,...s.hubs.map(u=>Math.abs(u.wall25||0)))*1000)+' mm · ruptures '+s.hubs.filter(u=>u.flat&&u.failure==='Sidewall rupture').length
})
systems.push({
 init(d){
  d.links=d.s.beams.filter(b=>b.e.type==='Spring'||b.e.upright)
  d.snapped=0
 },
 label:'Curb strike',
 test(d){const link=d.links.find(b=>!b.broken);if(link)link.strike25=125000},
 step(d,dt){
  for(const b of d.links){
   if(b.broken||b.failure25)continue
   const u=b.a.n.hub?b.a:b.b
   const load=Math.max(Math.abs(b.force||0),b.strike25||0)
   const ratio=load/Math.max(18000,u.n.m*750)
   b.stress25=(b.stress25||0)+dt*Math.max(0,ratio-.8)**3
   if(ratio<2.5&&b.stress25<1)continue
   b.failure25=b.e.upright?'Upright fracture':'Suspension link fracture'
   u.toe25=clamp((u.toe25||0)+Math.sign(u.n.x)*.13,-.6,.6)
   d.snapped++
  }
 },
 read:d=>'Failed suspension links '+d.snapped
})
systems.push({
 init(d){d.driveWear=0;d.lastTorque=0},
 label:'Shock driveline',
 test(d){d.shock=36000},
 step(d,dt){
  const s=d.s
  const torque=s.perWheel||0
  const jump=Math.abs(torque-d.lastTorque)
  d.lastTorque=torque
  const rated=Math.max(3200,s.mass*3.8)
  const overload=Math.max(0,(Math.abs(torque)+jump*.35+(d.shock||0))/rated-1)
  d.shock=0
  d.driveWear=Math.min(1,d.driveWear+overload**2*dt*4+
    dt*Math.max(0,Math.abs(s.twist||0)-.32)*1.5)
  if(d.driveWear>=1)s.shaftBroken=true
  s.perWheel=s.shaftBroken?0:torque*(1-d.driveWear*.6)
 },
 read:({s,driveWear})=>'Shaft '+(s.shaftBroken?'broken':Math.round(driveWear*100)+'% worn')+' · '+Math.round(s.perWheel||0)+' Nm'
})
systems.push({
 init(d){d.oil=4.5;d.coolant=8;d.temp=88;d.oilLoss=d.waterLoss=0},
 label:'Rupture lines',
 test(d){d.oilLoss=4;d.waterLoss=5},
 step(d,dt){
  const s=d.s
  if(s.impact>9&&s.damage>.035){
   d.waterLoss=Math.max(d.waterLoss,Math.min(2,s.damage*4))
   if(s.damage>.12)d.oilLoss=Math.max(d.oilLoss,s.damage*2)
  }
  d.oil=Math.max(0,d.oil-d.oilLoss*dt)
  d.coolant=Math.max(0,d.coolant-d.waterLoss*dt)
  const heat=.6+Math.abs(s.gas)*s.rpm/1400
  d.temp+=dt*(heat-(d.temp-80)*(.09+s.speed*.004)*d.coolant/8)
  if(d.temp>142||d.oil<.45)d.seized=true
  s.perWheel*=d.seized?0:clamp(d.oil/2,0,1)*clamp((140-d.temp)/36,.18,1)
  if(d.seized)s.rpm=0
 },
 read:d=>'Oil '+d.oil.toFixed(1)+' L · coolant '+d.coolant.toFixed(1)+' L · '+Math.round(d.temp)+' °C'+(d.seized?' · seized':'')
})
// Effective normal mass comes from barycentric contact weights in repel().
export function impact(a,b,closing,inverseMass){
 if(closing<=0)return 0
 const restitution=.025+.27*Math.exp(-closing/5)*(1-clamp(a.s.damage+b.s.damage,0,1))
 const impulse=(1+restitution)*closing/inverseMass
 const loss=.5*(1-restitution**2)*closing**2/inverseMass
 for(const d of [a,b]){
  d.lost+=loss*.5
  d.contactPeak=Math.max(d.contactPeak,impulse)
 }
 return impulse
}
systems.push({
 init(d){d.lost=d.contactPeak=0},
 read:d=>'Collision loss '+Math.round(d.lost)+' J · peak '+Math.round(d.contactPeak)+' Ns · set '+(d.s.damage*100).toFixed(1)+'%'
})
// extensions
