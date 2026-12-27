
function position(node,p){
 for(const k of ['X','Y','Z'])node['position'+k].value=p[k.toLowerCase()]
}
class Voice{
 constructor(mix){
  this.mix=mix
  this.c=mix.c
  this.pan=this.c.createPanner()
  this.pan.refDistance=4
  this.pan.connect(mix.master)
  this.loops={}
 }
 move(p){position(this.pan,p)}
 pulse(name,hz,level,seconds){
  const c=this.c,t=c.currentTime,osc=c.createOscillator(),env=c.createGain()
  osc.type='triangle';osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(hz*.38,t+seconds)
  env.gain.setValueAtTime(.00001,t)
  env.gain.linearRampToValueAtTime(level,t+.004)
  env.gain.exponentialRampToValueAtTime(.00001,t+seconds)
  osc.connect(env).connect(this.pan)
  osc.start();osc.stop(t+seconds)
  osc.onended=()=>{osc.disconnect();env.disconnect()}
 }
 tick(s){
  this.move(s.mesh.position)
  // sources
 }
 stop(){
  for(const v of Object.values(this.loops))v.osc.stop()
  this.pan.disconnect()
 }
}
export class Mix{
 constructor(c,g){
  this.c=c;this.g=g;this.voices=new Map()
  this.master=c.createGain();this.master.gain.value=.45
  this.limit=c.createDynamicsCompressor()
  this.master.connect(this.limit).connect(c.destination)
 }
 listener(p,f){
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
  this.voices.clear();this.master.disconnect();this.limit.disconnect()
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
 // fields
}
