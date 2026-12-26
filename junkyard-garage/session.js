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
 const target=()=>player.position.distanceTo(bench.position)<2.2?info.bench:
 player.position.distanceTo(truck.position)<3.8?info.truck:null
 function display(){
  part.visible=holder!==info.pack
  const installed=holder===info.truck
  part.position.set(installed?2.7:-2.8,installed?1.49:1.2,installed?.63:0)
  const dest=target()
  const action=holder===info.pack?'E   '+(dest===info.bench?'Return to bench':'Install on truck'):holder===dest?'E   Take alternator':'Approach the yellow alternator'
  panel.textContent=promptText()+'\n'+'JG 02    /    BAY 01\nAlternator   ·   '+(installed?'Installed':holder===info.pack?'In inventory':'On bench')+'\n'+(dest?action:'Walk to the bench or truck')+'\nF5   Save     ·     '+status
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
 const light=new T.PointLight(0xffefd0,100,18)
 light.position.set(0,4.8,2);scene.add(light)
 const gate=g.objects.findIndex(o=>o.source?.endsWith('Shop%20collision.12'))
 const slats=g.objects.map((o,i)=>/^jg\.bay01\/Cube\.(269|27\d|28[012])$/.test(o.source)?i:-1).filter(i=>i>=0)
 if(gate<0||slats.length!==14)throw Error('Bay door assembly missing')
 let opened=false,lift=0
 const near=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z)<2
 const blocked=()=>Math.abs(player.position.x)<3.6&&Math.abs(player.position.z-9.78)<.85
 const promptText=()=>[near(3.6,10)?'O   '+(opened?'Close':'Open')+' door':'',near(4.5,9.71)?'L   Lights':''].filter(Boolean).join('     ')||'Door switch   ·   Amber panel by exit'
 window.addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='KeyO'&&near(3.6,10)&&(!opened||!blocked()))opened=!opened
  if(e.code==='KeyL'&&near(4.5,9.71))light.visible=!light.visible
  display()
 })
 window.bayFrame=dt=>{
  player.visible=false
  if(!opened&&lift>0&&blocked())opened=true
  lift=T.MathUtils.clamp(lift+(opened?3:-3)*dt,0,4.5)
  for(const i of [gate,...slats]){
   const m=meshes[i]
   m.position.y=g.objects[i].p[1]+lift
   m.visible=i!==gate&&m.position.y<4.55
   if(i===gate)boxes[i].setFromObject(m)
  }
 }
 if(info.mode==='test')window.bayTest={player,light,step,keys,door:boxes[gate],tick:window.bayFrame}
 display()
 host.addEventListener('message',event=>{
  if(!event.data.saved)return
  pending=false;holder=event.data.holder;status='Saved '+new Date().toLocaleTimeString();display()
  if(info.mode==='create'&&holder===info.pack&&!part.visible)host.postMessage({action:'verified'})
 })
 window.addEventListener('keydown',e=>{
  if(e.code==='F5'){e.preventDefault();send('save')}
  if(e.code==='KeyE'&&!e.repeat&&target())send('transfer')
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

