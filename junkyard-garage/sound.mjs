// Short mechanical effects. Audio starts only after input.
export function garageSound(){
 let ctx,room,analyser
 function start(){
  if(!ctx){
   ctx=new AudioContext()
   analyser=ctx.createAnalyser()
   analyser.connect(ctx.destination)
   room=ctx.createGain()
   const delay=ctx.createDelay()
   delay.delayTime.value=.061
   room.connect(delay).connect(analyser)
  }
  if(ctx.state==='suspended')ctx.resume()
 }
 function update(camera){
  if(!ctx)return
  const p=camera.position,l=ctx.listener
  const f=camera.getWorldDirection(p.clone())
  l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z
  l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z
  room.gain.setTargetAtTime(Math.abs(p.z)<10&&Math.abs(p.x)<8.5?.26:0,ctx.currentTime,.04)
 }
 function play(kind,p){
  start()
  const [hz,end,duration,level]={tool:[1620,730,.21,.095],shutter:[104,48,1.5,.065],
   truck:[78,36,.65,.12],switch:[510,135,.08,.085]}[kind]
  const pan=new PannerNode(ctx,{positionX:p.x,positionY:p.y,positionZ:p.z,panningModel:'HRTF',refDistance:1.8})
  pan.connect(analyser);pan.connect(room)
  const gain=ctx.createGain(),osc=ctx.createOscillator(),t=ctx.currentTime
  osc.type=kind==='tool'?'triangle':'sawtooth'
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(gain).connect(pan);osc.start();osc.stop(t+duration)
  osc.onended=()=>{pan.disconnect();gain.disconnect();osc.disconnect()}
 }
 return {play,update,start,get analyser(){return analyser},get room(){return room}}
}
