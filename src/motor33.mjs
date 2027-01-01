import {engineTorque,litres,inductionStep} from './powertrain.mjs'
const features=[],add=(key,title,fields,run)=>features.push({key,title,fields,run})
const $=id=>document.getElementById(id),pi=Math.PI,tau=2*pi,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function edit(g,save){
 const d=document.createElement('dialog'),cfg=g.motor33||{}
 d.id='motor33';d.style.cssText='width:min(930px,94vw);background:#101c2a;color:#e2edf8'
 d.innerHTML='<h2>Motor 33 · Powertrain</h2><p>Applies to soft-body vehicles in this scene. Select a model to enable its settings.</p><article style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px"></article><footer style="position:sticky;bottom:0;background:#152439;padding:10px"><output style="color:#ffd08a"></output> <button>Cancel</button> <button id="apply33" style="background:#85e7cc;color:#123">Apply to scene</button></footer>'
 for(const {key,title,fields} of features){
 const card=document.createElement('div')
 card.style.cssText='padding:9px;background:#203044;border-radius:6px'
 card.innerHTML='<label style="margin:0;font-weight:600"><input type="checkbox" style="display:inline;width:auto" name="'+key+'"> '+title+'</label>'
 const check=card.querySelector('input');check.checked=!!cfg[key]
 const box=document.createElement('div')
 card.append(box)
 for(const [id,label,value,min,max] of fields){
 const l=document.createElement('label'),n=document.createElement('input')
 l.textContent=label;Object.assign(n,{name:id,required:true,type:typeof value==='number'?'number':'text',value:cfg[id]??value})
 if(min!=null)Object.assign(n,{min,max,step:'any'})
 l.append(n);box.append(l)
 }
 check.onchange=()=>{box.hidden=!check.checked;for(const i of box.querySelectorAll('input'))i.disabled=!check.checked}
 check.onchange();d.querySelector('article').append(card)
 }
 d.querySelector('button').onclick=()=>d.close()
 d.querySelector('#apply33').onclick=()=>{
 const c={}
 for(const n of d.querySelectorAll('input')){
 if(!n.reportValidity())return
 c[n.name]=n.type==='checkbox'?n.checked:n.type==='number'?+n.value:n.value
 }
 try{validate(g,c);save(c);d.close()}
 catch(e){d.querySelector('output').textContent=e.message}
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
export function validate(g,c=g.motor33){
 if(!c)return
 for(const f of features)if(c[f.key]){
 for(const [name,label,value,min,max] of f.fields){
 if(typeof c[name]!==typeof value||min!=null&&(!Number.isFinite(c[name])||c[name]<min||c[name]>max))throw Error('Check '+label)
 }
 }
 if(c.firing){
 const ids=c.order.split('-').map(Number)
 const count=g.objects.find(o=>o.role==='Player')?.rig?.cylinders||4
 if(ids.length!==count||new Set(ids).size!==count||ids.some(i=>!Number.isInteger(i)||i<1||i>count))throw Error('Use each cylinder 1–'+count+' once, separated by dashes.')
 }
 if(c.rods&&g.objects.some(o=>o.rig&&c.rodMM<=(c.displacement?c.stroke:o.rig.strokeMM||86)/2))throw Error('Rod length must exceed crank radius.')
 if(c.ecu)for(const name of ['fuelTable','sparkTable']){
 const cells=c[name].split(',').map(v=>v.trim()?Number(v):NaN)
 if(cells.length!==6||cells.some(x=>!Number.isFinite(x)||x<(name==='fuelTable'?55:-10)||x>(name==='fuelTable'?150:60)))throw Error('Enter six valid ECU values in each map.')
 }

}
export function attach(s,c){
 if(!c)return
 const active=features.filter(f=>c[f.key])
 if(!active.length)return
 const r=s.def={...s.def}
 if(c.displacement){r.bore=c.bore;r.strokeMM=c.stroke}
 if(c.compression)r.compression=1+litres(r)*1000/(r.cylinders||4)/c.chamber
 if(c.turbo){r.induction='Turbo';r.boostLimit=c.boostBar;r.spoolTime=c.lag}
 if(c.blower&&!c.turbo)r.induction='Naturally aspirated'
 // setup
 const n=r.cylinders||4
 const m=s.m33={c,r,n,active,phase:0,log:{},pistons:Array.from({length:n},(_,i)=>({i,slot:i})),cycles:0,peak:0}
 if(c.firing){
 const ids=c.order.split('-').map(Number)
 if(ids.length===n)ids.forEach((id,slot)=>m.pistons[id-1].slot=slot)
 }
 if(c.ecu){m.fuelMap=c.fuelTable.split(',').map(Number);m.ignition=c.sparkTable.split(',').map(Number)}
 if(c.tank)s.fuel=c.litres33
 // initialize
}
export function power(s,dt,base){
 const m=s.m33
 if(!m)return base
 const {r,c,n}=m
 m.load=clamp(Math.abs(s.gas),0,1);m.rpm=s.rpm;m.dt=dt
 const travel=s.rpm*dt/120
 m.phase+=travel;m.cycles+=Math.floor(m.phase);m.phase%=1
 m.scale=1;m.base=base;m.density=undefined
 for(const p of m.pistons){
 p.phase=(1+m.phase-p.slot/n)%1
 p.angle=2*tau*p.phase
 p.stroke=(r.strokeMM||86)*.5*(1-Math.cos(p.angle))
 p.fire=p.phase<travel
 }
 if(c.turbo){
 const flow=litres(r)*1.184*m.rpm/120*(.08+.82*m.load)*(1+s.boost)
 const eff=compressor(flow/c.mapFlow,s.boost/Math.max(.01,c.boostBar))
 const pr=1+s.boost
 const heat=(pr**.286-1)/eff
 const density=pr/(1+.32*heat)
 m.base=engineTorque(r,m.rpm)*density
 m.log.turbo='Turbo '+flow.toFixed(1)+' g/s · PR '+pr.toFixed(2)+' · '+Math.round(eff*100)+'%'
 m.density=density
 }
 if(c.blower){
 const speed=m.rpm*c.pulley
 const boost=Math.min(1.4,speed/12000*c.blowerBar)*m.load
 m.density=(m.density??1)*(1+boost*.82)
 const loss=litres(r)*boost*100000/1000/(4*pi*.72)
 m.base=Math.max(0,m.base*(1+boost*.82)-loss)
 m.log.blower='Blower '+Math.round(speed)+' rpm · peak drag '+(m.beltPeak=Math.max(m.beltPeak||0,loss)).toFixed(1)+' Nm'
 }
 m.air=litres(r)*1.184*m.rpm/120*(.08+.82*m.load)*(m.density??(1+(s.boost||0)))
 m.target=c.mixture?14.7+(c.fullAfr-14.7)*m.load:14.7;m.fuel=m.air/m.target
 if(c.ecu){
 const lookup=table=>interpolate([0,3].map(i=>interpolate(table.slice(i,i+3),m.rpm/7000)),m.load)
 const trim=lookup(m.fuelMap),spark=lookup(m.ignition)
 m.target*=100/trim;m.fuel=m.air/m.target
 const best=12+22*m.rpm/7000-4*m.load
 m.scale*=clamp(1-.00085*(spark-best)**2,.45,1)
 m.log.ecu='ECU '+trim.toFixed(1)+'% · spark '+spark.toFixed(1)+'° BTDC'
 }
 for(const f of m.active)f.run(m,s,c)
 if(c.inject||c.carb||c.mixture||c.ecu){
 m.afr=m.air/Math.max(1e-8,m.fuel)
 const rich=clamp(m.afr/10,0,1),lean=clamp(14.7/m.afr,0,1)
 m.scale*=rich*lean
 }
 m.nm=clamp(m.base*m.scale,0,1e6)
 m.peak=Math.max(m.peak,m.nm*m.load)
 return m.nm
}
export function close(){$('live33')?.remove()}
export function open(driver){
 close()
 if(!driver()?.m33)return
 const hud=document.createElement('details')
 hud.id='live33';hud.open=true
 hud.style.cssText='position:fixed;right:12px;bottom:135px;z-index:150;color:#e0f5ff;background:#0d1c2ef5;border:1px solid #517687;border-radius:8px;width:300px;max-height:48vh;overflow:auto;padding:10px;font:12px/1.6 system-ui'
 hud.innerHTML='<summary style="color:#85e7cc">MOTOR 33 · LIVE</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 const action=(id,label,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=()=>{const s=driver();if(s?.m33)fn(s.m33,s)};hud.append(b)}
 if(driver().m33.c.nitrous)action('nos33','Arm / disarm N₂O',m=>m.armed=!m.armed)
 if(driver().m33.c.failure)action('oil33','Oil pressure fault',m=>m.oilFault=!m.oilFault)
 if(driver().m33.c.gearDamage)action('chip33','Chip active tooth',(m,s)=>{if(m.gears?.[s.gear])m.gears[s.gear][m.tooth]=1})
 if(driver().m33.c.dyno)action('dyno33','Run dyno',runDyno)
 // actions
}
export function draw(s){
 const hud=$('live33');if(!hud)return
 const m=s?.m33
 if(!m)return
 hud.querySelector('div').textContent=[Math.round(s.rpm)+' rpm · peak '+m.peak.toFixed(1)+' Nm',...Object.values(m.log)].join('\n')
}
add('piston','Individual pistons',[['drag33','Skirt drag · N',18,0,200]],(m,s,c)=>{
 let pulses=0,loss=0
 for(const p of m.pistons){
 const v=Math.sin(p.angle)*m.rpm*tau/60*(m.r.strokeMM||86)/2000
 p.speed=v;p.heat=(p.heat??25)+(25+175*m.load-(p.heat??25))*m.dt*.35
 p.pressure=1+42*m.load*(p.phase<.25?Math.exp(-12*p.phase):0)
 if(p.phase<.25)pulses+=Math.sin(pi*4*p.phase)
 loss+=Math.abs(v)*c.drag33
 }
 m.scale*=clamp(.94+.06*pulses*tau/m.n-loss/(Math.max(10,m.base)*Math.max(1,m.rpm*tau/60)),.5,1.45)
 m.log.piston='Piston travel mm · '+m.pistons.map(p=>p.stroke.toFixed(1)).join(' / ')
})
add('rods','Crank and connecting rods',[['rodMM','Rod length · mm',145,100,280],['recip','Reciprocating mass · kg',.48,.1,3]],(m,s,c)=>{
 const radius=(m.r.strokeMM||86)/2,length=Math.max(radius+1,c.rodMM),w=m.rpm*tau/60
 let loss=0
 for(const p of m.pistons){
 const sn=Math.sin(p.angle),cs=Math.cos(p.angle),cos=Math.sqrt(1-(radius*sn/length)**2)
 p.rod=Math.asin(radius*sn/length)
 p.stroke=radius*(1-cs)+length*(1-cos)
 p.speed=w*radius/1000*(sn+radius*sn*cs/(length*cos))
 p.force=c.recip*radius/1000*w*w*(cs+radius/length*Math.cos(2*p.angle))
 m.rodPeak=Math.max(m.rodPeak||0,Math.abs(p.force))
 loss+=Math.abs(p.force*Math.tan(p.rod)*p.speed)*.04
 }
 m.scale*=clamp(1-loss/Math.max(1,w*m.base),.6,1)
 m.log.rod='Crank '+Math.round(720*m.phase)+'° · rod peak '+Math.round(m.rodPeak)+' N'
})
add('firing','Firing order',[['order','Cylinder sequence','1-3-4-2']],m=>{
 let ripple=0
 for(const p of m.pistons){
 if(p.fire){m.last=p.i+1;m.events=(m.events||0)+1}
 // Propagation delay and torsional ripple along the crank.
 if(p.phase<.25)ripple+=Math.sin(p.phase*4*pi)*(p.i-(m.n-1)*.5)
 }
 m.scale*=clamp(1+.025*ripple/m.n,.9,1.1)
 m.log.firing='Order '+m.pistons.slice().sort((a,b)=>a.slot-b.slot).map(p=>p.i+1).join('-')+' · fires '+(m.events||0)+' · last '+(m.last||0)
})
function lift(angle,center,duration,max){
 const distance=Math.abs((angle-center+1080)%720-360)
 return distance<duration/2?max*Math.cos(distance*pi/duration)**2:0
}
add('cam','Cam lobe profile',[['duration','Duration · crank degrees',250,150,330],['lift','Peak lift · mm',10,3,18]],(m,s,c)=>{
 const high=clamp(m.rpm/6500,0,1)
 m.scale*=clamp(1+(c.duration-235)*(.0025*high-.0008)+(c.lift-9)*(.012+.012*high),.65,1.35)
 for(const p of m.pistons)p.intake=lift(p.phase*720,470,c.duration,c.lift)
 m.log.cam='Cam lift '+Math.max(...m.pistons.map(p=>p.intake)).toFixed(2)+' mm · '+c.duration+'°'
})
add('valves','Variable valve timing',[['advance','Intake advance · degrees',14,-35,45],['exhaust','Exhaust retard · degrees',4,-25,25]],(m,s,c)=>{
 const shift=c.advance*clamp((6500-m.rpm)/4000,0,1),dur=c.cam?c.duration:230,max=c.cam?c.lift:9
 const overlap=Math.max(0,dur-220+shift+c.exhaust)
 for(const p of m.pistons){
 p.intake=lift(p.phase*720,470-shift,dur,max)
 p.exhaust=lift(p.phase*720,250+c.exhaust,dur,max)
 }
 m.scale*=clamp(1+shift*.002+overlap*(m.rpm/6500-.5)*.002,.75,1.2)
 m.log.valves='Intake center '+(470-shift).toFixed(1)+'° · overlap '+overlap.toFixed(1)+'°'
})
add('compression','Compression ratio',[['chamber','Clearance volume · cc per cylinder',55,10,250]],(m,s,c)=>{
 const ratio=m.r.compression
 m.log.compression='Compression '+ratio.toFixed(2)+':1 · ideal efficiency '+(100*(1-ratio**(-.35))).toFixed(1)+'%'
})
add('displacement','Bore and stroke',[['bore','Bore · mm',90,45,145],['stroke','Stroke · mm',90,40,155]],m=>{
 m.log.size='Displacement '+(litres(m.r)*1000).toFixed(1)+' cc · '+m.n+' cylinders'
})
add('inject','Electronic injection',[['flow','Injector cc/min per cylinder',330,60,2000],['rail','Rail differential · bar',3,1,8]],(m,s,c)=>{
 if(c.carb){m.log.inject='Injection bypassed · carb selected';return}
 const capacity=c.flow*.745/60*Math.sqrt(c.rail/3)*m.n
 const duty=clamp(m.air/(m.target*capacity),0,.95)
 m.fuel=capacity*duty
 m.log.inject='Injector pulse '+(120000/m.rpm*duty).toFixed(2)+' ms · '+(100*duty).toFixed(1)+'%'
})
add('carb','Carburetor override',[['jet','Main jet diameter · mm',1.35,.7,2.4],['pump','Accelerator pump · g',.35,0,2]],(m,s,c)=>{
 const delta=Math.max(0,m.load-(m.prevLoad||0));m.prevLoad=m.load
 m.shot=(m.shot||0)*Math.exp(-m.dt/.25)+delta*c.pump
 const vacuum=clamp(m.rpm*m.load/2100,0,1)
 const idle=m.air/14.7*(1-vacuum),main=m.air/13.4*(c.jet/1.35)**2*vacuum
 m.fuel=idle+main+m.shot/.25
 m.log.carb='Venturi '+(100*vacuum).toFixed(0)+'% · fuel '+m.fuel.toFixed(2)+' g/s'
})
add('mixture','Air-fuel mixture',[['fullAfr','Full load AFR',12.8,9,19]],m=>{
 const afr=m.air/Math.max(.00001,m.fuel)
 m.scale*=clamp(1.035-.009*(afr-12.9)**2,.3,1.035)
 m.log.mix='AFR '+afr.toFixed(2)+' · lambda '+(afr/14.7).toFixed(3)
})
function interpolate(a,x){
 const p=clamp(x,0,1)*(a.length-1),i=Math.min(a.length-2,Math.floor(p))
 return a[i]+(a[i+1]-a[i])*(p-i)
}
// Approximate compressor efficiency at three pressure lines and five flow stations.
const map=[[.42,.55,.62,.61,.44],[.38,.67,.79,.71,.49],[.3,.52,.71,.64,.4]]
function compressor(flow,boost){return interpolate(map.map(row=>interpolate(row,flow)),boost)}
add('turbo','Turbo compressor map',[['mapFlow','Flow range · g/s',210,40,1200],['boostBar','Peak boost · bar',.85,.1,2.5],['lag','Spool time · s',.45,.05,3]],()=>{})
add('blower','Belt-driven supercharger',[['pulley','Pulley ratio',2.2,1,5],['blowerBar','Boost at 12,000 rpm · bar',.9,.1,2]],()=>{})
add('ecu','ECU maps · low then full load',[['fuelTable','Fuel % at 0, 3500, 7000 rpm','100,100,100,105,110,113'],['sparkTable','Spark ° at 0, 3500, 7000 rpm','12,23,34,8,19,30']],()=>{})
add('nitrous','Nitrous injection',[['bottle','Bottle · kg',3,.1,10],['shot','Shot · kW',35,5,150],['minNos','Activation rpm',1200,900,6500]],(m,s,c)=>{
 m.nos??=c.bottle
 const active=m.armed&&m.nos>0&&m.load>.8&&m.rpm>=c.minNos&&!s.braking
 if(active){
 const fraction=Math.min(1,m.nos/(c.shot*.00065*m.dt))
 m.nos-=c.shot*.00065*m.dt*fraction
 m.base+=9550*c.shot*fraction/m.rpm
 m.extraFuel=c.shot*.082*fraction
 }else m.extraFuel=0
 m.log.nos='N₂O '+(active?'flowing':m.armed?'armed':'off')+' · '+m.nos.toFixed(4)+' kg'
})
add('tank','Fuel use and range',[['litres33','Starting gasoline · L',35,.01,60]],(m,s,c)=>{
 const running=s.mechanics14?.running!==false&&!s.hydrolocked&&!m.seized
 const flow=running?(m.fuel+(m.extraFuel||0))/745:0
 const spent=Math.min(Math.max(0,s.fuel),flow*m.dt)
 s.fuel=Math.max(0,s.fuel-spent)
 m.used=(m.used||0)+spent
 if(!s.fuel)m.scale=0
 m.log.tank='Fuel '+s.fuel.toFixed(3)+' L · '+(m.used*1000).toFixed(2)+' mL used · '+(flow*3600).toFixed(1)+' L/h'
})
add('failure','Engine failure modes',[['oilLife','Dry bearing life · seconds',6,.3,120],['knock','Knock threshold · effective ratio',18,8,35]],(m,s,c)=>{
 const dry=m.oilFault||s.oilBar<.3
 m.bearing=clamp((m.bearing||0)+(dry?m.dt/c.oilLife:0),0,1)
 m.gasket=clamp((m.gasket||0)+Math.max(0,(s.coolant||85)-115)*m.dt*.002,0,1)
 const detonation=Math.max(0,(m.r.compression||10)*(m.density||1)-c.knock)
 for(const p of m.pistons)if(p.fire){
 p.damage=clamp((p.damage||0)+detonation*m.load*.00025+Math.max(0,m.rpm-(m.r.redline||6900))*.00001,0,1)
 }
 m.seized=m.bearing>=1
 m.scale*=m.seized?0:(1-.65*m.bearing)*(1-.7*m.gasket)*m.pistons.reduce((a,p)=>a+1-(p.damage||0),0)/m.n
 m.log.failure=(m.seized?'Seized':dry?'Oil starvation':'Running')+' · bearing '+Math.round(m.bearing*100)+'% · gasket '+Math.round(m.gasket*100)+'% · failed pistons '+m.pistons.filter(p=>p.damage>=1).length
})
add('gearDamage','Gear tooth fatigue',[['teeth','Pinion teeth',23,10,70],['rating','Tooth load rating · Nm',520,60,3000]],(m,s,c)=>{
 const count=Math.round(c.teeth)
 m.gears??=s.ratios.map(()=>new Float64Array(count))
 const teeth=m.gears[s.gear]
 const travel=m.rpm/60*m.dt*count
 let angle=m.shaftAngle||0
 const stress=m.load*m.base*m.scale/c.rating
 const cycles=Math.max(1,Math.ceil(travel))
 let mesh=0
 for(let i=0;i<cycles;i++){
 angle=(angle+travel/cycles)%count
 const j=Math.floor(angle)
 teeth[j]=Math.min(1,teeth[j]+Math.max(0,stress-.5)**3*.0006*travel/cycles)
 mesh+=teeth[j]>=1?0:1-.35*teeth[j]
 }
 m.tooth=Math.floor(angle);m.shaftAngle=angle
 m.scale*=mesh/cycles
 m.log.teeth='Gear '+(s.gear+1)+' · chipped '+teeth.filter(x=>x>=1).length+'/'+count+' · mesh '+Math.round(mesh/cycles*100)+'%'
})
add('converter','Torque converter',[['stall','Stall multiplication',2.1,1,3],['lockup','Lockup speed ratio',.88,.65,.99],['capacity','Stall speed · rpm',2350,1100,5000]],()=>{})
export function convert(s,torque,input,open,dt){
 const m=s.m33,c=m.c
 const ratio=clamp(input/Math.max(1,s.rpm),0,1)
 m.locked=!open&&s.speed>5&&ratio>(m.locked?c.lockup-.08:c.lockup)
 const target=open?0:m.locked?1:clamp(.25+ratio*.75,.25,.96)
 s.engagement=(s.engagement||0)+(target-(s.engagement||0))*(1-Math.exp(-dt*14))
 const multiplier=m.locked?1:1+(c.stall-1)*(1-ratio)**2
 const capacity=m.locked?1e6:450*(s.rpm/c.capacity)**2/Math.max(.2,1-ratio)
 const pump=open?0:clamp(torque,-capacity,capacity)
 const output=pump*multiplier
 const heat=Math.max(0,(Math.abs(pump)*s.rpm-Math.abs(output)*input)*tau/60)
 m.atf??=75
 m.atf+=dt*(heat/32000-(m.atf-75)*.04)
 s.slipRPM=open?0:Math.abs(s.rpm-input)
 m.log.converter='Converter '+multiplier.toFixed(2)+'× · '+(m.locked?'locked':'fluid')+' · ATF '+m.atf.toFixed(1)+' °C'
 return output
}
add('diff','Build a differential',[['split','Front torque · %',40,0,100],['front','Front locking rate · 1/s',8,0,500],['rear','Rear locking rate · 1/s',32,0,500],['coast','Coast lock · %',30,0,100]],()=>{})
export function split(s,driven,sum){
 const m=s.m33
 if(!m?.c.diff)return
 const middle=(Math.min(...s.hubs.map(u=>u.n.z))+Math.max(...s.hubs.map(u=>u.n.z)))/2
 m.groups=[driven.filter(u=>u.n.z<middle),driven.filter(u=>u.n.z>=middle)]
 const front=!m.groups[0].length?0:!m.groups[1].length?1:m.c.split/100
 m.groups.forEach((axle,i)=>{
 const weight=axle.reduce((v,u)=>v+(u.n.split??1),0)
 for(const u of axle)u.drive14=(u.n.split??1)/Math.max(.00001,weight)*sum*(i?1-front:front)
 })
 m.log.diff='Torque split '+Math.round(front*100)+' / '+Math.round((1-front)*100)+' · driven '+driven.length
}
export function couple(s,h){
 const m=s.m33
 for(const [i,axle] of (m.groups||[]).entries()){
 const rate=(i?m.c.rear:m.c.front)*(m.load>.05?1:m.c.coast/100)
 const inertia=u=>.56*u.n.m*(u.n.r*(u.flat?.61:1))**2
 const total=axle.reduce((sum,u)=>sum+inertia(u),0)
 if(!total)continue
 const speed=axle.reduce((sum,u)=>sum+inertia(u)*u.omega,0)/total
 for(const u of axle)u.omega+=(speed-u.omega)*(1-Math.exp(-rate*h))
 }
}
add('dyno','Engine dynamometer',[['interval','Sample interval · rpm',250,100,1000]],()=>{})
function runDyno(m,driver){
 // Separate engine instance keeps the test from using the live tank or gearbox.
 const test={def:{...driver.def},ratios:driver.ratios,gear:0,gas:1,oilBar:4,coolant:85}
 attach(test,{...m.c,tank:false,gearDamage:false})
 test.m33.armed=m.armed
 const start=test.def.idle||900,end=test.def.redline||6900,rows=[]
 for(let rpm=start;;rpm=Math.min(end,rpm+m.c.interval)){
 test.rpm=rpm
 const dt=120/(rpm*64)
 let torque=0
 for(let i=0;i<128;i++){
 const nm=power(test,dt,inductionStep(test.def,test,dt))
 if(i>=64)torque+=nm/64
 }
 rows.push([rpm,torque,torque*rpm*pi/30000])
 if(rpm===end)break
 }
 const d=document.createElement('dialog');d.id='plot33'
 d.innerHTML='<h2>Engine dyno · full throttle</h2><p>Estimated crank output before drivetrain losses</p><canvas width="580" height="270" style="position:static;display:block;width:100%;height:auto"></canvas><p id="peaks33"></p><button id="csv33">Export CSV</button> <button id="close33">Close</button>'
 document.body.append(d)
 d.onclose=()=>d.remove();$('close33').onclick=()=>d.close()
 const pen=d.querySelector('canvas').getContext('2d')
 pen.fillStyle='#101924';pen.fillRect(0,0,580,270);pen.font='13px system-ui'
 const max=Math.ceil(Math.max(...rows.flatMap(row=>row.slice(1)))/50)*50||50
 for(let i=0;i<=5;i++){
 const y=230-i*40
 pen.fillStyle='#344559';pen.fillRect(50,y,510,1);pen.fillStyle='#b5cadf';pen.fillText(max*i/5,6,y+4)
 pen.fillText(Math.round(start+(end-start)*i/5),35+i*101,252)
 }
 for(const col of [1,2]){
 pen.strokeStyle=pen.fillStyle=col===1?'#66eed0':'#ffad53';pen.lineWidth=3
 pen.fillText(col===1?'Torque · Nm':'Power · kW',col===1?50:180,19)
 pen.beginPath()
 for(const row of rows)pen.lineTo(50+510*(row[0]-start)/(end-start),230-200*row[col]/max)
 pen.stroke()
 }
 $('peaks33').textContent=[1,2].map(i=>{
 const peak=rows.reduce((a,b)=>a[i]>b[i]?a:b)
 return peak[i].toFixed(1)+(i===1?' Nm':' kW')+' at '+peak[0]+' rpm'
 }).join(' · ')
 $('csv33').onclick=()=>{
 const a=document.createElement('a')
 a.download='Relay-dyno.csv';a.href=URL.createObjectURL(new Blob(['rpm,Nm,kW\n'+rows.map(row=>row.join(',')).join('\n')],{type:'text/csv'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 d.showModal()
}
// features
