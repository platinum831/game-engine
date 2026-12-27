
function position(node,p){
 for(const k of ['X','Y','Z'])node['position'+k].value=p[k.toLowerCase()]
}
class Voice{
 constructor(mix){
  this.mix=mix
  this.c=mix.c
  this.pan=this.c.createPanner()
  this.pan.refDistance=4
  this.filter=this.c.createBiquadFilter()
  this.filter.type='lowpass'
  this.filter.frequency.value=cabin(mix.g)?1400:19000
  this.pan.connect(this.filter).connect(mix.master)
  this.loops={}
 }
 move(p){position(this.pan,p)}
 pulse(name,hz,level,seconds){
  const c=this.c,t=c.currentTime,osc=c.createOscillator(),env=c.createGain()
  const g=this.mix.g
  level*=gainFor(g,name)
  if(name==='impact'){
   hz*=g.hitPitch??1
   seconds*=g.hitTail??1
  }
  this.lastPulse={name,hz,seconds,level}
  if(!level)return
  osc.type=name==='impact'?(g.hitWave||'triangle'):'triangle';osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(hz*.38,t+seconds)
  env.gain.setValueAtTime(.00001,t)
  env.gain.linearRampToValueAtTime(level,t+.004)
  env.gain.exponentialRampToValueAtTime(.00001,t+seconds)
  osc.connect(env).connect(this.pan)
  osc.start();osc.stop(t+seconds)
  osc.onended=()=>{osc.disconnect();env.disconnect()}
 }
 tone(name,hz,level,type='sine'){
  const c=this.c
  let v=this.loops[name]
  if(!v){
   const osc=c.createOscillator(),gain=c.createGain()
   gain.gain.value=0;osc.type=type
   osc.frequency.value=hz
   osc.connect(gain).connect(this.pan);osc.start()
   v=this.loops[name]={osc,gain}
  }
  level*=gainFor(this.mix.g,name)
  v.hz=hz;v.level=level
  v.osc.frequency.setTargetAtTime(hz,c.currentTime,.025)
  v.gain.gain.setTargetAtTime(level,c.currentTime,.035)
 }
 tick(s){
  this.move(s.mesh.position)
  this.cutoff=cabin(this.mix.g)?(this.mix.g.cabinHz??1400):19000
  this.filter.frequency.setTargetAtTime(this.cutoff,this.c.currentTime,.08)
  const fundamental=firing(s),load=Math.abs(s.gas||0),running=s.lostMount||s.engineDamage>=1?0:1
  this.tone('engine',fundamental,.12*running*(.5+load),'triangle')
  this.tone('harmonic',fundamental*2,.028*running*(.4+load))
  const [volume,wave]=exhaust(this.mix.g.exhaust)
  this.tone('exhaust',fundamental*.5*(this.mix.g.pipePitch??1),running*volume*(.32+load),wave)
  const meshHz=Math.min(6500,Math.max(90,(s.rpm||0)*(14+2*(s.gear||0))/60))
  this.tone('transmission',meshHz,Math.min(1,s.speed/5)*(.009+.027*load))
  const slip=skid(s)
  this.tone('tires',580+slip*390+Math.min(240,s.speed*4),slip*.085,'triangle')
  this.tone('rubber',930+slip*110,slip*.024,'sawtooth')
  const [spring,frame]=flex(s)
  if(this.previous){
   const [a,b]=this.previous,t=this.c.currentTime
   if(Math.abs(a-spring)>.012&&t>=(this.springAt||0)){this.pulse('spring',210+spring*200,.09,.16);this.springAt=t+.12}
   if(Math.abs(b-frame)>.003&&t>=(this.frameAt||0)){this.pulse('chassis',105+frame*400,.09,.23);this.frameAt=t+.19}
  }
  this.previous=[spring,frame]
  if(s.soundHit){
   const {material,speed}=s.soundHit
   s.soundHit=null
   if(this.c.currentTime>=(this.hitAt||0)){
    const [hz,duration]=resonance(material)
    this.pulse('impact',hz,Math.min(.6,speed*.022),duration)
    this.pulse('impact',hz*.41,Math.min(.28,speed*.012),duration*.7)
    this.hitAt=this.c.currentTime+.065
   }
  }
  // sources
 }
 stop(){
  for(const v of Object.values(this.loops))v.osc.stop()
  this.filter.disconnect();this.pan.disconnect()
 }
}
export class Mix{
 constructor(c,g){
  this.c=c;this.g=g;this.voices=new Map()
  this.master=c.createGain();this.master.gain.value=g.levelsAudio?.master??.45
  this.limit=c.createDynamicsCompressor()
  this.master.connect(this.limit).connect(c.destination)
  this.send=c.createGain();this.send.gain.value=0
  this.delay=c.createDelay();this.delay.delayTime.value=.085
  this.master.connect(this.send).connect(this.delay).connect(this.limit)
 }
 listener(p,f){
  this.wet=zoneAt(this.g.zones,p)
  this.send.gain.setTargetAtTime(this.wet,this.c.currentTime,.09)
  const l=this.c.listener
  position(l,p)
  l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z
 }
 attach(s){
  if(!this.voices.has(s))this.voices.set(s,new Voice(this))
  return this.voices.get(s)
 }
 stop(){
  for(const v of this.voices.values())v.stop()
  this.voices.clear();this.send.disconnect();this.delay.disconnect();this.master.disconnect();this.limit.disconnect()
 }
}
let context,mix
export function unlock(){
 if(!globalThis.AudioContext)return
 context??=new AudioContext()
 if(context.state==='suspended')context.resume()
}
export function silence(){mix?.stop();mix=null}
export function update(g,camera,fleet){
 if(!context||g.sound==='Off')return
 if(mix?.g!==g){silence();mix=new Mix(context,g)}
 mix.listener(camera.position,camera.getWorldDirection(camera.position.clone()))
 for(const [s,v] of mix.voices)if(!fleet.includes(s)){v.stop();mix.voices.delete(s)}
 for(const s of fleet){
  const v=mix.attach(s)
  v.tick(s)
  if(!v.started){v.started=true;v.pulse('starter',125,.12,.26)}
 }
}
export function settings(b,g,input){
 g.sound??='On';input(b,g,'sound','Vehicle sound',['On','Off'])
 g.exhaust??='Stock';g.pipePitch??=1
 input(b,g,'exhaust','Exhaust',['Stock','Quiet','Sport','Open'])
 input(b,g,'pipePitch','Pipe resonance','number',.5,2)
 zones(b,g,input)
 g.listening??='Camera';g.cabinHz??=1400
 input(b,g,'listening','Listening position',['Camera','Interior','Exterior'])
 input(b,g,'cabinHz','Cabin cutoff · Hz','number',350,12000)
 mixer(b,g,input)
 // fields
}

export function firing(s){
 return Math.max(22,Math.min(1250,(s.rpm||0)*(s.def.cylinders||4)/120))
}

export function exhaust(config){
 return ({Stock:[.07,'triangle'],Sport:[.13,'sawtooth'],Open:[.22,'square'],Quiet:[.025,'sine']})[config]||[.07,'triangle']
}



export function skid(s){
 let slip=0
 for(const h of s.hubs)if(h.load>100)slip=Math.max(slip,Math.hypot(h.slip||0,h.alpha||0))
 return Math.min(1,Math.max(0,slip-.1)*2)*Math.min(1,s.speed/6)
}

export function flex(s){
 let spring=0,frame=0
 for(const b of s.beams)if(!b.broken){
  const strain=Math.abs(b.strain||0)
  if(b.e.type==='Spring')spring=Math.max(strain,spring)
  else frame=Math.max(frame,strain)
 }
 return [spring,frame]
}

export function impact(s,material,speed){
 if(speed<2.5||speed<=(s.soundHit?.speed||0))return
 s.soundHit={material,speed}
}
export function resonance(material){
 return ({Metal:[1180,.44],Wood:[380,.13],Glass:[2150,.28],Rubber:[118,.08],Dirt:[82,.14]})[material]||[215,.2]
}

export function zoneAt(zones,p){
 let wet=0
 for(const z of zones||[]){
  const distance=Math.hypot(p.x-z.x,p.y-z.y,p.z-z.z)
  wet=Math.max(wet,z.echo*Math.max(0,Math.min(1,(1-distance/z.radius)*4)))
 }
 return wet
}
function zones(b,g,input){
 const host=document.createElement('div')
 b.append(host)
 function draw(){
  host.innerHTML='<h3>Echo zones</h3>'
  const add=document.createElement('button')
  add.textContent='Add audio zone'
  add.onclick=()=>{(g.zones??=[]).push({x:0,y:1,z:0,radius:12,echo:.4});draw()}
  host.append(add)
  for(const [i,z] of (g.zones||[]).entries()){
   for(const axis of ['x','y','z'])input(host,z,axis,'Center '+axis.toUpperCase())
   input(host,z,'radius','Radius · m','number',.5,1000)
   input(host,z,'echo','Echo level','number',0,.85)
   const del=document.createElement('button')
   del.textContent='Delete zone '+(i+1)
   del.onclick=()=>{g.zones.splice(i,1);draw()}
   host.append(del)
  }
 }
 draw()
}

export function cabin(g){
 return g.listening==='Interior'||(g.listening!=='Exterior'&&g.cam==='First person')
}

const channels=['engine','exhaust','transmission','tires','suspension','impact']
export function gainFor(g,name){
 const key=({harmonic:'engine',starter:'engine',rubber:'tires',spring:'suspension',chassis:'suspension'})[name]||name
 return g.levelsAudio?.[key]??1
}
function mixer(b,g,input){
 const levels=g.levelsAudio??={}
 levels.master??=.45
 input(b,levels,'master','Master gain','number',0,1)
 for(const key of channels){
  levels[key]??=1
  input(b,levels,key,key.charAt(0).toUpperCase()+key.slice(1)+' gain','number',0,2)
 }
 g.hitPitch??=1;g.hitTail??=1;g.hitWave??='triangle'
 input(b,g,'hitWave','Impact waveform',['triangle','sine','sawtooth','square'])
 input(b,g,'hitPitch','Impact pitch','number',.25,3)
 input(b,g,'hitTail','Impact decay','number',.25,4)
}

export function studio(b,g,input){
 const host=document.createElement('div')
 host.innerHTML='<h3>Audition</h3><p>Adjust the simulation controls, then preview your mix for up to 12 seconds.</p>'
 const demo={rpm:2400,slip:0,gear:2,x:1,material:'Metal'}
 input(host,demo,'rpm','Engine RPM','number',650,9000)
 input(host,demo,'gear','Gear','number',1,8)
 input(host,demo,'slip','Tire slip','number',0,1)
 input(host,demo,'x','Pan position · m','number',-10,10)
 input(host,demo,'material','Impact surface',['Metal','Wood','Glass','Rubber','Concrete','Dirt'])
 const play=document.createElement('button'),strike=document.createElement('button'),meter=document.createElement('meter')
 play.id='audition';play.textContent='Preview mix'
 strike.textContent='Test impact';strike.id='strike'
 meter.style.cssText='width:95%;height:20px';meter.id='audioMeter'
 host.append(play,strike,meter);b.prepend(host)
 let session,frame,voice
 const stop=()=>{
  cancelAnimationFrame(frame)
  session?.stop();session=null
  meter.value=0;play.textContent='Preview mix'
 }
 function start(){
  unlock()
  if(!context)return
  session=new Mix(context,g)
  session.listener({x:0,y:0,z:0},{x:0,y:0,z:-1})
  const rig={mesh:{position:{x:0,y:0,z:-3}},def:{cylinders:4},speed:15,gas:.6,hubs:[{load:2000}],beams:[]}
  voice=session.attach(rig)
  const analyzer=context.createAnalyser(),data=new Float32Array(analyzer.fftSize)
  session.limit.connect(analyzer)
  const end=performance.now()+12000
  play.textContent='Stop preview'
  function draw(){
   if(!host.isConnected||!host.closest('dialog')?.open||performance.now()>end)return stop()
   rig.rpm=demo.rpm;rig.gear=demo.gear;rig.hubs[0].slip=demo.slip;rig.mesh.position.x=demo.x
   session.master.gain.setTargetAtTime(g.levelsAudio.master,context.currentTime,.03)
   voice.tick(rig)
   analyzer.getFloatTimeDomainData(data)
   meter.value=Math.min(1,Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)*8)
   frame=requestAnimationFrame(draw)
  }
  draw()
 }
 play.onclick=()=>session?stop():start()
 strike.onclick=()=>{
  if(!session)start()
  const [hz,time]=resonance(demo.material)
  voice?.pulse('impact',hz,.32,time)
 }
}

// Normalize the standard raycast vehicle to the same mixer inputs as Frame Lab rigs.
const truck={def:{cylinders:8},beams:[]}
export function standard(player,car,tune,speed,throttle,crush){
 Object.assign(truck,{mesh:player,speed,gas:throttle,rpm:tune.rpm,gear:tune.gear,engineDamage:1-tune.engine})
 truck.hubs=car.wheelInfos.map(w=>({load:w.suspensionForce,slip:w.sliding?Math.max(.28,1-w.skidInfo):0}))
 truck.beams=car.wheelInfos.map(w=>({e:{type:'Spring'},strain:(w.suspensionLength-w.suspensionRestLength)/Math.max(.01,w.suspensionRestLength)}))
 if(crush&&crush.last!==truck.last){truck.last=crush.last;impact(truck,'Metal',crush.impact||0)}
 return [truck]
}
