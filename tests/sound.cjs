const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage()
 const code=require('fs').readFileSync('src/vehicleSound.mjs','base64')
 await p.evaluate(async code=>{
  const S=await import('data:text/javascript;base64,'+code)
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const c=new OfflineAudioContext(2,24000,48000)
  const pos={x:3,y:0,z:-3},rig={mesh:{position:pos},def:{cylinders:4},gas:1,speed:18,rpm:3200,gear:2,hubs:[],beams:[]}
  const mix=new S.Mix(c,{})
  const voice=mix.attach(rig)
  mix.listener({x:0,y:0,z:0},{x:0,y:0,z:-1})
  voice.move(pos)
  check(voice.pan.positionX.value===3,'source position')
  voice.pulse('test',180,.12,.1)
  voice.tick(rig)
const pitch=voice.loops.engine.hz
rig.rpm*=2;voice.tick(rig);check(voice.loops.engine.hz===2*pitch,'engine pitch')
rig.rpm/=2
mix.g.pipePitch=1.25;voice.tick(rig)
check(voice.loops.exhaust.hz===pitch*.625&&S.exhaust('Open')[0]>S.exhaust('Quiet')[0],'exhaust')
voice.tick(rig);const oldHz=voice.loops.transmission.hz
rig.gear++;voice.tick(rig);check(voice.loops.transmission.hz>oldHz,'gear mesh')
rig.hubs=[{load:0,slip:1}];check(!S.skid(rig),'unloaded tire')
rig.hubs[0].load=3000;voice.tick(rig);check(voice.loops.tires.level>0,'slip')
rig.beams=[{strain:.04,e:{type:'Spring'}},{strain:.01,e:{type:'Arm'}}]
voice.tick(rig);check(voice.springAt>0&&voice.frameAt>0,'flex transients')
S.impact(rig,'Metal',15);S.impact(rig,'Wood',3)
check(rig.soundHit.material==='Metal'&&S.resonance('Metal')[0]>S.resonance('Wood')[0],'material')
voice.tick(rig);check(voice.hitAt>0,'impact voice')
mix.g.zones=[{...pos,radius:3,echo:.5}]
mix.listener(pos,{x:0,y:0,z:-1});check(mix.wet===.5,'inside')
mix.listener({x:0,y:0,z:0},{x:0,y:0,z:-1});check(mix.wet===0,'outside')
mix.g.cam='First person';voice.tick(rig);check(voice.cutoff===1400,'cabin')
mix.g.listening='Exterior';voice.tick(rig);check(voice.cutoff===19000,'exterior')
mix.g.levelsAudio={engine:0,impact:.25};voice.tick(rig)
check(voice.loops.engine.level===0&&voice.loops.harmonic.level===0,'mute engine')
mix.g.hitPitch=2;mix.g.hitTail=.5;voice.pulse('impact',400,.4,.2)
check(voice.lastPulse.hz===800&&voice.lastPulse.level===.1&&voice.lastPulse.seconds===.1,'impact controls')
const [truck]=S.standard(rig.mesh,{wheelInfos:[{suspensionForce:1000,sliding:true,skidInfo:.3,suspensionLength:.4,suspensionRestLength:.5}]},{rpm:2000,engine:1,gear:2},15,.5,null)
  check(S.skid(truck)>0&&S.flex(truck)[0]>.1&&S.firing(truck)>100,'standard truck')
  // checks
  const buffer=await c.startRendering()
  const power=i=>buffer.getChannelData(i).reduce((sum,x)=>sum+x*x,0)
  check(power(1)>power(0)&&power(1)>.001,'spatial stereo energy')
  mix.stop()
 },code)
 console.log('Offline Web Audio rendering passed')
 }finally{await browser.close()}
})()
