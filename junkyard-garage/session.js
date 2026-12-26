import {garageSound} from '../junkyard-garage/sound.mjs'
import {hud as makeHUD} from '../junkyard-garage/hud.mjs'
import {wrench} from '../junkyard-garage/wrench.mjs'
import {mechanic} from '../junkyard-garage/mechanic.mjs'
import {controls} from '../junkyard-garage/controls.mjs'
function garageSession(){
 const info=window.garageStart,host=window.chrome.webview
 const mesh=id=>meshes[g.objects.findIndex(o=>o.name===id)]
 const part=mesh(info.part),bench=mesh(info.bench),truck=mesh(info.truck)
 const saved=info.state
 let holder=saved.holder,last='',status=info.recovered?'Recovered backup':'Ready',pending=false
 player.position.set(saved.x,saved.y,saved.z)
 yaw=saved.yaw;pitch=saved.pitch
 const panel=document.createElement('div')
 panel.style.cssText='position:fixed;bottom:26px;left:26px;z-index:20;background:#101a22ec;border-left:4px solid #ffb350;color:#f6e8d0;padding:16px 22px;font:15px/1.65 Segoe UI;white-space:pre-line;pointer-events:none'
 document.body.append(panel)
 const layout=makeHUD(panel)
 const target=()=>player.position.distanceTo(bench.position)<2.2?info.bench:
 player.position.distanceTo(truck.position)<3.8?info.truck:null
 function display(){
  layout.drive(truck.userData.speed??0,truck.userData.gear??'P')
  part.visible=holder!==info.pack
  const installed=holder===info.truck
  part.position.set(installed?2.7:-2.8,installed?1.49:1.2,installed?.63:0)
  const dest=target()
  const action=holder===info.pack?input.label('Alternator')+'   '+(dest===info.bench?'Return to bench':'Install on truck'):holder===dest?input.label('Alternator')+'   Take alternator':'Approach the yellow alternator'
  panel.textContent=promptText()+'\n'+'JG 02    /    BAY 01\nAlternator   ·   '+(installed?'Installed':holder===info.pack?'In inventory':'On bench')+'\n'+(dest?action:'Walk to the bench or truck')+'\nF2   Controls    '+input.label('Save')+'   Save     ·     '+status
 }
 function snapshot(){
  const {x,y,z}=player.position
  return {x,y,z,yaw,pitch}
 }
 function send(action){
  if(pending)return
  const state=snapshot()
  if(Math.abs(state.x)>10||state.z< -10||state.z>16||state.y<0||state.y>6)return
  pending=true;last=JSON.stringify(state)
  host.postMessage({...state,action,target:target()})
 }
 const spanner=wrench(T,scene,g.objects,boxes)
 const dot=document.createElement('div')
 dot.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:6px;height:6px;background:white;border-radius:50%;box-shadow:0 0 3px black;pointer-events:none'
 document.body.append(dot)
 const audio=garageSound()
 const avatar=mechanic(T,scene)
 const light=new T.PointLight(0xffefd0,100,18)
 light.position.set(0,4.8,2);scene.add(light)
 const gate=g.objects.findIndex(o=>o.source?.endsWith('Shop%20collision.12'))
 const slats=g.objects.map((o,i)=>/^jg\.bay01\/Cube\.(269|27\d|28[012])$/.test(o.source)?i:-1).filter(i=>i>=0)
 if(gate<0||slats.length!==14)throw Error('Bay door assembly missing')
 let opened=false,lift=0
 const near=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z)<2
 const blocked=()=>Math.abs(player.position.x)<3.6&&Math.abs(player.position.z-9.78)<.85
 const promptText=()=>[spanner.action?input.label('Grab')+'   '+spanner.action:'',near(3.6,10)?input.label('Door')+'   '+(opened?'Close':'Open')+' door':'',near(4.5,9.71)?input.label('Lights')+'   Lights':''].filter(Boolean).join('     ')||'Door switch   ·   Amber panel by exit'
 const input=controls((code,down)=>{
  keys[code]=down
  if(!down)return
  audio.start()
  if(code==='F3')layout.toggle()
  if(code==='F4')layout.reset()
  if(code==='KeyG'&&spanner.action){spanner.interact();audio.play('tool',spanner.tool.position)}
  if(code==='KeyV')g.cam=g.cam==='First person'?'Third person':'First person'
  if(code==='F5')send('save')
  if(code==='KeyE'&&target())send('transfer')
  if(code==='KeyO'&&near(3.6,10)&&(!opened||!blocked())){opened=!opened;audio.play('shutter',meshes[gate].position)}
  if(code==='KeyL'&&near(4.5,9.71)){light.visible=!light.visible;audio.play('switch',new V(4.5,1.4,9.71))}
  display()
 },(x,y)=>{yaw-=x;pitch=T.MathUtils.clamp(pitch+y,-1.3,1.3)})
 function followCamera(){
  follow()
  if(g.cam!=='Third person')return
  const eye=player.position.clone()
  eye.y+=player.scale.y*.28
  const ray=new T.Ray(eye,camera.position.clone().sub(eye).normalize())
  const hit=new V()
  let distance=3.8
  boxes.forEach((box,i)=>{
   if(g.objects[i].role==='Solid'&&ray.intersectBox(box,hit))distance=Math.min(distance,Math.max(.05,eye.distanceTo(hit)-.24))
  })
  ray.at(distance,camera.position)
 }
 window.bayFrame=dt=>{
  input.poll(dt)
  followCamera()
  $('hud').textContent=input.label('Forward')+' move   ·   Drag to look   ·   '+input.label('Camera')+' camera   ·   F3 HUD'
  player.visible=false
  audio.update(camera)
  spanner.update(camera,player)
  avatar.pose(player.position,yaw,dt,g.cam==='Third person'&&camera.position.distanceTo(player.position)>.8)
  if(!opened&&lift>0&&blocked())opened=true
  lift=T.MathUtils.clamp(lift+(opened?3:-3)*dt,0,4.5)
  for(const i of [gate,...slats]){
   const m=meshes[i]
   m.position.y=g.objects[i].p[1]+lift
   m.visible=i!==gate&&m.position.y<4.55
   if(i===gate)boxes[i].setFromObject(m)
  }
 }
 if(info.mode==='test')window.bayTest={audio,layout,spanner,aim:(a,b)=>{yaw=a;pitch=b},avatar,camera,input,player,light,step,keys,door:boxes[gate],tick:window.bayFrame}
 display()
 host.addEventListener('message',event=>{
  if(!event.data.saved)return
  if(holder!==event.data.holder){
   const vehicle=holder===info.truck||event.data.holder===info.truck
   audio.play(vehicle?'truck':'tool',vehicle?truck.position:bench.position)
  }
  pending=false;holder=event.data.holder;status='Saved '+new Date().toLocaleTimeString();display()
  if(info.mode==='create'&&holder===info.pack&&!part.visible)host.postMessage({action:'verified'})
 })
 if(info.mode==='create'){
  if(holder!==info.bench||!part.visible)return
  player.position.set(-2.8,.91,1.4);send('transfer')
 }else if(info.mode==='reload'){
  if(holder===info.pack&&!part.visible&&player.position.x===-2.8&&player.position.z===1.4&&bench&&truck)host.postMessage({action:'verified'})
 }else{
  last=JSON.stringify(snapshot())
  setInterval(display,200)
  setInterval(()=>{if(last!==JSON.stringify(snapshot()))send('save')},1500)
 }
}

