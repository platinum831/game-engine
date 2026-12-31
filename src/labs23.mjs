import * as T from 'three'
const labs=[],V=T.Vector3,clamp=T.MathUtils.clamp
function lab(id,title,setup){labs.push({id,title,setup})}
export function edit(old,save){
 const d=document.createElement('dialog')
 d.id='labs23'
 d.innerHTML=`<style>
 #labs23{background:#102330;color:#e9f6ff;padding:20px;width:min(740px,94vw);max-height:88vh;overflow:auto;border:1px solid #496575;border-radius:12px}
 #labs23 article{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #labs23 label{display:flex;align-items:center;gap:8px;background:#213a49;color:#dbefff;padding:7px;margin:0}
 #labs23 input,#labs23 select{width:100px;margin-left:auto}
 #labs23 input[type=checkbox]{width:16px;accent-color:#80ebc3;margin:0}
 #labs23 button{margin:10px 5px 0 0}#range23{background:#80ebc3;color:#163043}
 </style><h2>Simulation laboratories</h2><p>Apply to a Player rig or replace this scene with a dedicated test lane. Press Play and drive with WASD. R resets the trial. Values are simulation estimates.</p>
 <article>${labs.map(l=>'<label><input type="checkbox" name="'+l.id+'">'+l.title+'</label>').join('')}
 <label>Rotor start °C<input name="temp" type="number" min="20" max="900" required value="25"></label>
<label>Battery Ah<input type="number" name="capacity" value="52" min="1" max="250" required></label>
<label>Coupon<select name="alloy"><option>Steel</option><option>Aluminum</option><option>Concrete</option></select></label><label>Section mm²<input name="area" type="number" min="1" max="10000" value="100" required></label>
<label>Weld throat mm<input name="throat" type="number" value="4" min=".5" step=".5" max="25" required></label><label>Seam length mm<input name="seam" type="number" min="2" max="500" value="50" required></label>
<label>Test structure<select name="structure"><option>Bridge</option><option>Frame</option><option>Building</option></select></label>
<label>Drag coefficient<input name="cd" type="number" min=".1" max="2" value=".36" required step=".01"></label><label>Frontal m²<input name="areaAir" type="number" min=".2" max="15" step=".1" value="2.3" required></label>
<label>Liquid liters<input name="liters" type="number" min="20" max="400" value="240" required></label>
<label>Test lane soil<select name="soil"><option>Loam</option><option>Sand</option><option>Mud</option><option>Packed dirt</option></select></label>
<label>Wear multiplier<input name="wearRate" type="number" min="1" max="100000" value="10000" required></label>
<label>Payload kg<input name="payload" type="number" min="50" max="4000" value="750" required></label>
<label>Dyno load %<input name="dyno" type="number" required min="5" max="95" value="65"></label>
<!-- fields --></article>
 <button id="all23">Select all</button><button id="none23">Clear</button><button id="cancel23">Cancel</button><button id="apply23">Apply</button><button id="range23">New test lane</button>`
 const inputs=[...d.querySelectorAll('[name]')]
 for(const e of inputs)if(old?.[e.name]!=null)e[e.type==='checkbox'?'checked':'value']=old[e.name]
 d.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  const id=e.target.id
  if(id==='all23'||id==='none23'){for(const t of inputs)if(t.type==='checkbox')t.checked=id==='all23';return}
  if(id!=='cancel23'){
   if(inputs.some(t=>!t.reportValidity()))return
   save(Object.fromEntries(inputs.map(t=>[t.name,t.type==='checkbox'?t.checked:t.type==='number'?+t.value:t.value])),id==='range23')
  }
  d.close()
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
function box(w,color,x,y,z,a,b,c,parent=w.root){
 const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshStandardMaterial({color}))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
export function start(api){
 const c=api.g.labs23,active=labs.filter(l=>c?.[l.id])
 if(!active.length)return
 const hud=document.createElement('section'),root=new T.Group(),ticks=[],clean=[],rows=[],stats={}
 api.scene.add(root)
 hud.id='live23';hud.style.cssText='position:fixed;right:10px;top:81px;width:302px;z-index:46;background:#0c202ef5;border:1px solid #4b697b;border-radius:10px;color:#daefef;max-height:65vh;overflow:auto;padding:10px;font:12px/1.55 system-ui'
 hud.innerHTML='<div style="position:sticky;top:-10px;z-index:1;padding:8px 0;background:#102535"><strong>TEST LANE</strong> <button>Save report</button><select aria-label="Jump to laboratory" style="width:100%;margin:4px 0"><option>Jump to lab…</option></select><canvas width="272" height="64" style="display:block;position:static;width:100%;height:64px"></canvas></div><div></div>'
 document.body.append(hud)
 if(api.g.lane23){
  for(const side of [-1,1]){
   for(let j=0;j<12;j++){
    box({root},j%2?0xf1eee4:0xe99131,side*5.35,.32,24-4*j,.28,.64,3.95)
    box({root},0x343f49,side*5.35,.69,24-4*j,.33,.11,3.95)
   }
   for(let j=0;j<5;j++){
    const x=side*7,z=23-j*10
    box({root},0x415063,x,2.25,z,.14,4.5,.14)
    box({root},0x415063,x-side*.76,4.5,z,1.66,.18,.21)
    const lamp=box({root},0xffe8a4,x-side*1.35,4.37,z,.89,.1,.27)
    lamp.material.emissive.setHex(0xffcd73)
   }
  }
  for(let i=0;i<12;i++)box({root},i%2?0x26333b:0xf4b644,-4.125+i*.75,1.6,-21.48,.75,3.19,.035)
  const board=document.createElement('canvas');board.width=768;board.height=128
  const ctx=board.getContext('2d')
  ctx.fillStyle='#102431';ctx.fillRect(0,0,768,128)
  ctx.font='bold 66px system-ui';ctx.fillStyle='#88e6ca';ctx.fillText('RELAY',32,86)
  ctx.fillStyle='#f5f9f9';ctx.font='bold 40px system-ui';ctx.fillText('PROVING GROUND  /  23',285,80)
  const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(8,1.34),new T.MeshBasicMaterial({map:tex}))
  sign.position.set(0,2,-21.44);root.add(sign);clean.push(()=>tex.dispose())
 }
 const panels=[],nav=hud.querySelector('select'),plot=hud.querySelector('canvas').getContext('2d')
 nav.onchange=()=>{
  const panel=panels[nav.selectedIndex-1]?.[1].parentElement
  if(panel){panel.open=true;hud.scrollTop=panel.offsetTop-hud.firstChild.offsetHeight-5}
  nav.selectedIndex=0;nav.blur()
 }
 function trend(){
  const tail=rows.slice(-100)
  plot.fillStyle='#081825';plot.fillRect(0,0,272,64)
  plot.strokeStyle='#22394b'
  for(let i=0;i<4;i++)plot.strokeRect(0,19+i*11,272,11)
  for(const [key,scale,color] of [['speed',30,'#72e6c3'],['rpm',8000,'#ffbc5f']]){
   plot.strokeStyle=plot.fillStyle=color;plot.beginPath()
   tail.forEach((r,i)=>plot.lineTo(270-(tail.length-i-1)*2.7,62-42*clamp(r[key]/scale,0,1)))
   plot.stroke();plot.font='bold 12px system-ui'
   plot.fillText(key==='speed'?(w.v*3.6).toFixed(1)+' km/h':Math.round(s.rpm)+' rpm',key==='speed'?7:149,14)
  }
 }
 const w={...api,c,root,ticks,clean,stats,time:0,distance:0,torque:1,brake:1,grip:1,
  force(v){for(const n of w.s.nodes)if(n.active)n.v.addScaledVector(v,w.dt/Math.max(1,w.mass))},
  action(label,fn){
   const b=document.createElement('button');b.textContent=label;b.style.margin='2px';b.onclick=()=>{b.blur();fn()};w.panel.append(b);return b
  }
 }
 hud.querySelector('button').onclick=()=>{
  const a=document.createElement('a');a.download='Relay-lab.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify({project:api.g.title,settings:c,rows,stats})],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const s=api.driver()
 if(!s)hud.lastChild.textContent='Select a soft-body Player rig or use New test lane.'
 else{
  w.s=s;w.mass=s.nodes.reduce((a,n)=>a+n.n.m,0)
  for(const l of active){
   const panel=w.panel=document.createElement('details')
   panel.open=true;panel.style.cssText='padding:7px 0;border-top:1px solid #39535f'
   panel.innerHTML='<summary style="color:#87e4c2;cursor:pointer">'+l.title+'</summary><div style="white-space:pre-line"></div>'
   hud.lastChild.append(panel);nav.add(new Option(l.title,l.id));panels.push([l.id,panel.querySelector('div')]);l.setup(w)
  }
 }
 let next=0,previous=0
 return {step(dt){
  if(!s||api.driver()!==s)return
  w.dt=dt;w.time+=dt;w.v=s.speed||0;w.a=clamp((w.v-previous)/dt,-250,250);previous=w.v
  w.distance+=w.v*dt;w.torque=w.brake=w.grip=1
  for(const fn of ticks)fn(dt)
  s.lab23=w
  if(w.time>=next){
   next=w.time+.1
   for(const [id,node] of panels)node.textContent=stats[id]||'Measuring…'
   rows.push({seconds:w.time,speed:w.v,distance:w.distance,rpm:s.rpm,torqueFactor:w.torque,brakeFactor:w.brake,gripFactor:w.grip,acceleration:w.a,engineNm:w.nm||0,dynoFraction:w.absorb||0,vehicleDamage:s.damage||0,failedBeams:s.broken.size,...stats})
   if(rows.length>3600)rows.shift();trend()
  }
 },close(){
  if(s)delete s.lab23
  for(const f of clean)f()
  hud.remove();root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 }}
}
lab('failure','Engine failure',w=>{
 let fault='Healthy',oil=4,temp=88
 for(const f of ['Drop cylinder','Oil leak','Coolant loss','Snap shaft','Repair'])w.action(f,()=>{
  fault=f==='Repair'?'Healthy':f
  if(f==='Repair'){oil=4;temp=88}
 })
 w.ticks.push(dt=>{
  if(fault==='Oil leak')oil=Math.max(0,oil-dt*(1+w.s.rpm/3000))
  temp+=dt*(fault==='Coolant loss'?12+w.s.rpm/500:Math.min(0,88-temp))
  if(oil<.25||temp>145)fault='Seized'
  const factor=fault==='Snap shaft'||fault==='Seized'?0:fault==='Drop cylinder'?.75+.05*Math.sin(w.time*40):clamp(oil/2,0,1)*clamp((145-temp)/30,0,1)
  w.torque*=factor
  w.stats.failure=fault+' · output '+Math.round(factor*100)+'%\nOil '+oil.toFixed(1)+' bar · coolant '+temp.toFixed(1)+' °C'
 })
})
lab('brakes','Brake lab',w=>{
 let temp=w.c.temp??25,start,stopped,peak=0
 w.action('Heat rotors',()=>temp=620);w.action('Cool rotors',()=>temp=25)
 w.ticks.push(dt=>{
  const v=w.v,braking=w.keys().Space||w.s.braking
  if(braking&&start==null&&v>.7){start=w.distance;peak=v;stopped=null}
  if(start!=null){
   if(v<.25){stopped=w.distance-start;start=null}
   else if(!braking)start=null
  }
  const work=braking?Math.max(0,-w.a)*w.mass*v:0
  temp+=dt*(work/11000-(temp-20)*(.018+.002*v))
  const fade=clamp((temp-320)/520,0,.82)
  w.brake*=1-fade
  w.stats.brakes=temp.toFixed(1)+' °C · fade '+Math.round(fade*100)+'%\n'+(start!=null?'Braking '+(w.distance-start).toFixed(2)+' m':stopped!=null?'Stopped '+stopped.toFixed(2)+' m from '+(peak*3.6).toFixed(1)+' km/h':'Press Space above 3 km/h')
 })
})
lab('electric','Electrical lab',w=>{
 let soc=.85,fuse=true,wire=true,short=false,lights=false,alternator=true
 for(const [name,fn] of [['Ignition wire',()=>wire=!wire],['Short circuit',()=>short=!short],['Alternator',()=>alternator=!alternator],['Headlights',()=>lights=!lights],['Replace fuse',()=>fuse=true],['Flat battery',()=>soc=.03],['Charge',()=>soc=1]])w.action(name,fn)
 w.ticks.push(dt=>{
  const volts=10+2.8*soc,source=alternator&&w.s.rpm>950&&soc>.1&&wire&&fuse?14.2:volts
  const amps=fuse?source/(short?.06:1/((wire?.32:0)+(lights?.82:0))+.045):0
  if(amps>30)fuse=false
  const bus=fuse?source-amps*.045:0
  soc=clamp(soc+((source>13?24:0)-amps)*dt/3600/(w.c.capacity||52),0,1)
  if(!wire||bus<10.4)w.torque=0
  w.stats.electric='Battery '+(soc*100).toFixed(2)+'% · '+bus.toFixed(1)+' V · '+amps.toFixed(1)+' A\nFuse '+(fuse?'closed':'blown')+' · '+(short?'short':'normal')+' · ignition '+(wire&&bus>=10.4?'on':'off')+'\nAlternator '+(alternator?'connected':'off')+' · lamps '+(lights?'on':'off')
 })
})
function beamLoad(s){
 let force=0
 for(const b of s.beams)if(!b.broken&&Math.abs(b.force)>Math.abs(force))force=b.force
 return force
}
lab('material','Material testing',w=>{
 const [E,yieldAt,tension,compression]={Steel:[200000,250,440,490],Aluminum:[69000,150,260,275],Concrete:[30000,3,4,35]}[w.c.alloy]||[200000,250,440,490]
 const area=w.c.area||100
 let direction=0,load=0,broken=false
 function reset(d){direction=d;load=0;broken=false}
 w.action('Pull',()=>reset(1));w.action('Compress',()=>reset(-1));w.action('Live beam',()=>reset(0))
 w.ticks.push(dt=>{
  if(!broken){
   if(direction)load+=dt*direction*area*(direction>0?tension:compression)*.6
   else load=beamLoad(w.s)
  }
  const stress=load/area,plastic=Math.max(0,Math.abs(stress)-yieldAt)
  const strain=stress/E+Math.sign(stress)*plastic/(E*.025)
  broken=broken||stress>=tension||stress<=-compression
  w.stats.material=(direction<0?'Compression':direction?'Tension':'Live')+' · '+(broken?'Fractured':plastic?'Yielded':'Elastic')+'\n'+(load/1000).toFixed(2)+' kN · '+stress.toFixed(1)+' MPa · '+(100*strain).toFixed(2)+'%'
 })
})
lab('weld','Welding',w=>{
 const joints=w.s.beams.filter(b=>b.e.type!=='Spring'&&!b.e.stroke)
 if(!joints.length){w.stats.weld='No frame members';return}
 let index=0,ramp=false
 const capacity=(w.c.seam||50)*(w.c.throat||4)*180
 function attach(){joints[index].weld23={capacity,test:0}}
 attach()
 w.action('Next joint',()=>{
  delete joints[index].weld23;index=(index+1)%joints.length;attach();ramp=false
 })
 w.action('Proof load',()=>ramp=true)
 w.clean.push(()=>delete joints[index].weld23)
 w.ticks.push(dt=>{
  const b=joints[index],j=b.weld23
  if(ramp&&!b.broken)j.test+=capacity*.75*dt
  w.stats.weld='Beam '+b.e.a+'–'+b.e.b+' · '+(b.broken?b.reason:'Intact')+'\n'+((Math.abs(b.force||0)+j.test)/1000).toFixed(1)+' / '+(capacity/1000).toFixed(1)+' kN'
 })
})
lab('structural','Structural load test',w=>{
 if(!w.structure){w.stats.structural='Add a structure or create a new lane';return}
 const panel=document.querySelector('#live17')
 if(panel){panel.style.right='325px';panel.open=false}
 let kn=0
 w.action('Add 50 kN',()=>kn+=50);w.action('Unload',()=>kn=0)
 const c=w.g.structure17,kind=c.kind==='Bridge'?'Bridge':c.walls==='Off'?'Frame':'Building'
 w.ticks.push(()=>{
  const r=w.structure.loadTest(kn)
  w.stats.structural=kind+' · applied '+kn+' kN · '+r.failed+'/'+r.members+' failed\nPeak member '+(r.force/1000).toFixed(2)+' kN · shift '+(r.displacement*1000).toFixed(2)+' mm'
 })
})
lab('air','Aerodynamics',w=>{
 let wind=0
 w.action('Crosswind',()=>wind=wind?0:16)
 const flow=new V(),force=new V()
 const traces=Array.from({length:18},(_,i)=>box(w,i%2?0x5cccec:0xd4f4fd,0,0,0,.03,.03,.55))
 w.ticks.push(()=>{
  const s=w.s
  flow.set(wind,0,0).sub(s.vel)
  const speed=flow.length(),pressure=.6125*speed*speed
  const drag=pressure*(w.c.cd||.36)*(w.c.areaAir||2.3)
  flow.normalize();w.force(force.copy(flow).multiplyScalar(drag))
  const heading=Math.atan2(flow.x,flow.z)
  traces.forEach((m,i)=>{
   const z=(i%3*3+w.time*speed)%9-4.5,x=(i%6<3?-1:1)*(1.1+.6*Math.exp(-z*z*.25))
   m.rotation.y=heading
   m.position.set(x,.15+Math.floor(i/6)*.48,z).applyAxisAngle(new V(0,1,0),heading).add(s.mesh.position)
   m.visible=speed>.4
  })
  w.stats.air='Air '+speed.toFixed(1)+' m/s · wind '+wind+' m/s\nDynamic '+pressure.toFixed(1)+' Pa · drag '+drag.toFixed(1)+' N'
 })
})
lab('fluid','Fluid dynamics',w=>{
 const holder=new T.Group();w.root.add(holder)
 const cells=Array.from({length:12},(_,i)=>box(w,0x3495d9,0,0,(i-5.5)*.1,.78,1,.1,holder))
 const tank=box(w,0x8ccddd,0,.27,0,.84,.56,1.25,holder)
 tank.material.transparent=true;tank.material.opacity=.23;tank.material.depthWrite=false
 let angle=0,rate=0,baffles=false
 w.action('Baffles',()=>baffles=!baffles)
 const mass=w.c.liters||240,depth=mass/960
 w.ticks.push(dt=>{
  const s=w.s
  holder.position.copy(s.mesh.position).addScaledVector(s.up,1.2)
  holder.quaternion.copy(s.rotation)
  const accel=clamp(w.a,-11,11)
  rate+=dt*(accel*.95-16*angle-(baffles?9:1.15)*rate)
  angle=clamp(angle+rate*dt,-.62,.62)
  const slope=clamp(Math.tan(angle),-Math.min(depth,.54-depth)/.56,Math.min(depth,.54-depth)/.56)
  for(const m of cells){m.scale.y=depth+slope*m.position.z;m.position.y=m.scale.y/2}
  const reaction=-mass*(9.81*slope+.36*rate)
  w.force(s.forward.clone().multiplyScalar(reaction))
  w.force(new V(0,-mass*9.81,0))
  w.stats.fluid='Slosh '+(angle*57.3).toFixed(1)+'° · baffles '+(baffles?'on':'off')+'\nEnd pressures '+(cells[0].scale.y*9.81).toFixed(2)+' / '+(cells[11].scale.y*9.81).toFixed(2)+' kPa'
 })
})
lab('soils','Soil mechanics',w=>{
 let down=false,volume=0,next=0,load=0
 const blade=box(w,0xe4a131,0,0,0,2.25,.46,.19)
 w.action('Toggle blade',()=>down=!down)
 w.ticks.push(()=>{
  const s=w.s,p=blade.position.copy(s.mesh.position).addScaledVector(s.forward,2.62)
  blade.quaternion.copy(s.rotation)
  p.y=w.ground(p.x,p.z)+(down?.16:.86)
  const resistance={Mud:4500,Sand:8400,Loam:13000,'Packed dirt':31000}[w.g.soil]||0
  if(w.time>=next){
   next=w.time+.1;load=0
   if(down&&w.v>.15&&resistance){
    const cut=w.cut(p.x,p.z,1.18,.12)
    volume+=cut;load=Math.min(10000,cut*resistance/Math.max(.2,w.v*.1))
   }
  }
  if(down&&s.vel.dot(s.forward)>.1)w.force(s.forward.clone().multiplyScalar(-load))
  const stress=s.hubs.reduce((n,h)=>n+(h.load||0),0)/Math.max(1,35*s.hubs.length)
  w.stats.soils=w.g.soil+' · '+volume.toFixed(3)+' m³ removed\nBlade '+Math.round(load)+' N · contact '+stress.toFixed(1)+' kPa est.'
 })
})
lab('weather','Weather',w=>{
 let mode='Clear',slip=0
 for(const key of ['Clear','Rain','Snow','Fog','Cycle'])w.action(key,()=>{mode=key;slip=0})
 w.ticks.push(()=>{
  const s=w.s
  w.sky=mode==='Cycle'?['Rain','Fog','Snow','Clear'][Math.floor(w.time/5)%4]:mode
  const film=s.hubs.reduce((m,u)=>Math.max(m,u.lift||0),0)
  for(const u of s.hubs)slip=Math.max(slip,Math.abs(u.slip||0))
  w.stats.weather=w.sky+' · peak slip '+slip.toFixed(2)+' · hydro lift '+film.toFixed(2)+'\nSurface '+(w.sky==='Snow'?'snow':w.sky==='Rain'?'wet':'dry')
 })
})
lab('wear','Durability',w=>{
 let km=0,engine=0,tires=0,brakes=0,service=0
 w.action('Service',()=>{engine=tires=brakes=0;service++})
 w.ticks.push(dt=>{
  const s=w.s,scale=w.c.wearRate||1
  const delta=w.v*dt*scale/1000
  km+=delta
  const slip=s.hubs.reduce((max,h)=>Math.max(max,Math.abs(h.slip||0)),0)
  engine=clamp(engine+dt*scale*(s.rpm/3000)**2/1800000,0,1)
  tires=clamp(tires+delta*(1+slip*8)/25000,0,1)
  if(s.braking)brakes=clamp(brakes+delta*(1+w.v)/12000,0,1)
  w.grip*=1-tires*.58;w.brake*=1-brakes*.8;w.torque*=1-engine*.55
  w.stats.wear=km.toFixed(1)+' equivalent km · services '+service+'\nWear % · engine '+(engine*100).toFixed(2)+' · tires '+(tires*100).toFixed(2)+' · brakes '+(brakes*100).toFixed(2)
 })
})
lab('fuel','Fuel economy',w=>{
 const legs=[{km:0,l:0},{km:0,l:0}]
 let loaded=false
 w.action('Toggle payload',()=>loaded=!loaded)
 w.ticks.push(dt=>{
  const s=w.s,m=loaded?(w.c.payload||750):0
  const kw=Math.abs((w.nm||0)*(s.gas||0)*(s.rpm||0))*Math.PI/30000
  const rate=.82+.32*kw
  const leg=legs[+loaded];leg.l+=rate*dt/3600;leg.km+=w.v*dt/1000
  if(m){
   w.force(new V(0,-9.81*m,0))
   w.force(s.forward.clone().multiplyScalar(-m*(.15+Math.max(0,w.a))))
  }
  function economy(l){return l.km>.0001?(100*l.l/l.km).toFixed(1):'—'}
  w.stats.fuel='Payload '+m+' kg · '+rate.toFixed(2)+' L/h\nL/100 km · empty '+economy(legs[0])+' · loaded '+economy(legs[1])
 })
})
lab('dummy','Crash dummy',w=>{
 const mount=new T.Group();w.root.add(mount)
 const torso=box(w,0xf2ab27,0,0,0,.36,.47,.23,mount)
 const head=new T.Mesh(new T.SphereGeometry(.145,16,10),new T.MeshStandardMaterial({color:0xffc960}))
 mount.add(head)
 for(const i of [-1,1])box(w,0x323d52,i*.11,.08,-.22,.16,.14,.54,mount)
 const last=w.s.vel?.clone()||new V(),delta=new V()
 let belt=true,chest=0,neck=0,u=0,v=0,peak=0,hits=0,excursion=0
 w.action('Toggle belt',()=>belt=!belt)
 w.ticks.push(dt=>{
  const s=w.s
  mount.position.copy(s.mesh.position).addScaledVector(s.side,-.32)
  mount.quaternion.copy(s.rotation)
  const a=clamp(delta.subVectors(s.vel,last).dot(s.forward)/dt,-900,900)
  last.copy(s.vel)
  const tension=Math.max(0,chest-.035)*(belt?2150:0)
  const spring=(neck-chest)*390+(v-u)*16
  u+=dt*(-a-tension-28*chest-(belt?13:3)*u+spring*.18)
  v+=dt*(-a-spring)
  chest+=u*dt;neck+=v*dt
  if(neck>.51){hits++;neck=.51;v=-Math.abs(v)*.18}
  if(chest>.43){chest=.43;u=-Math.abs(u)*.12}
  if(chest<-.06){chest=-.06;u=0}
  if(neck<-.12){neck=-.12;v=0}
  excursion=Math.max(excursion,neck)
  peak=Math.max(peak,Math.abs(a)/9.81)
  torso.position.set(0,.36,-chest);torso.rotation.x=-chest
  head.position.set(0,.74,-neck)
  w.stats.dummy=(belt?'Belted':'Unbelted')+' · peak vehicle '+peak.toFixed(1)+' g\nHead excursion '+Math.round(excursion*1000)+' mm · contacts '+hits
 })
})
lab('noise','Noise and vibration',w=>{
 const graph=document.createElement('canvas')
 graph.width=264;graph.height=70;graph.style.cssText='display:block;position:static;width:100%;height:70px'
 w.panel.append(graph)
 const ctx=graph.getContext('2d'),samples=[]
 let last=0,next=0,isolated=false
 const node=w.s.nodes.find(n=>n.n.mount==='Engine')||w.s.nodes[0]
 w.action('Mount isolation',()=>isolated=!isolated)
 w.ticks.push(dt=>{
  const s=w.s,speed=node.v.dot(s.up)-s.vel.dot(s.up)
  const sample=(speed-last)/dt*(isolated?.42:1)
  last=speed;samples.push(sample)
  if(samples.length>128)samples.shift()
  if(w.time<next||samples.length<32)return
  next=w.time+.2
  const N=samples.length,avg=samples.reduce((a,b)=>a+b)/N
  const rms=Math.sqrt(samples.reduce((a,b)=>a+(b-avg)**2,0)/N)
  let dominant=0,peak=0
  const bands=[]
  for(let k=1;k<=N/2;k++){
   let re=0,im=0
   samples.forEach((v,i)=>{
    const angle=i*k*2*Math.PI/N,hann=.5-.5*Math.cos(2*Math.PI*i/(N-1))
    re+=(v-avg)*hann*Math.cos(angle);im-=(v-avg)*hann*Math.sin(angle)
   })
   const amp=2*Math.hypot(re,im)/N
   if(amp>peak){peak=amp;dominant=k/(N*dt)}
   bands.push(amp)
  }
  ctx.fillStyle='#071720';ctx.fillRect(0,0,264,70);ctx.fillStyle='#52cfbb'
  bands.forEach((amp,i)=>ctx.fillRect(i*264/bands.length,70,264/bands.length-1,-66*amp/Math.max(peak,.0001)))
  const level=20*Math.log10(Math.max(.000001,rms)/.000001)
  const proxy=20*Math.log10(Math.max(.001,s.rpm/1000*(.2+Math.abs(s.gas))*(isolated?.42:1)))
  w.stats.noise='Mount '+(isolated?'isolated':'direct')+' · '+rms.toFixed(3)+' m/s² RMS\nPeak '+dominant.toFixed(1)+' Hz · vibration '+level.toFixed(1)+' dB re 1 µm/s²\nEngine noise index '+proxy.toFixed(1)+' dB relative'
 })
})
lab('performance','Performance stress test',w=>{
 let start=null,peak=0,heat=85,work=0,peakRPM=0,result='Ready'
 const samples=[]
 w.action('Run sweep',()=>{
  start=w.time;work=peak=peakRPM=0;heat=85;result='Sweep';samples.length=0
 })
 w.action('Cancel sweep',()=>{start=null;result='Ready'})
 w.action('Download curve',()=>{
  const a=document.createElement('a')
  a.download='torque-curve.csv';a.href=URL.createObjectURL(new Blob(['seconds,rpm,torque_nm,engine_kw,absorbed_kw,temp_c\n'+samples.join('\n')],{type:'text/csv'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 })
 w.ticks.push(dt=>{
  const t=w.time-(start??w.time),rpm=w.s.rpm||0
  const nm=Math.abs((w.nm||0)*(w.s.gas||0)),kw=nm*rpm*Math.PI/30000
  w.absorb=start==null?0:(w.c.dyno||65)*.01*clamp(.2+t/5,0,1)
  const power=w.absorb*kw
  if(start!=null){
   peak=Math.max(peak,kw);peakRPM=Math.max(peakRPM,rpm)
   work+=power*dt;heat+=dt*(power*.08-(heat-85)*.1)
   if(t>=samples.length*.05)samples.push([t,rpm,nm,kw,power,heat].map(n=>n.toFixed(3)).join(','))
   if(heat>140||t>=5){
    result=heat>140?'Thermal cutoff':work>0?'Complete':'No load'
    start=null;w.absorb=0
   }
  }
  w.stats.performance=result+' · '+Math.round(w.absorb*100)+'% absorbed · '+heat.toFixed(1)+' °C\nPeak '+peak.toFixed(1)+' kW · '+Math.round(peakRPM)+' rpm\nDyno work '+work.toFixed(1)+' kJ'
 })
})
// tools
