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
  panel.textContent='JG 01    /    SALVAGE YARD\nAlternator   ·   '+(installed?'Installed':holder===info.pack?'In inventory':'On bench')+'\n'+(dest?action:'Walk to the bench or truck')+'\nF5   Save     ·     '+status
 }
 function snapshot(){
  const {x,y,z}=player.position
  return {x,y,z,yaw,pitch}
 }
 function send(action){
  if(pending)return
  const state=snapshot()
  if(Math.abs(state.x)>10||Math.abs(state.z)>8||state.y<0||state.y>6)return
  pending=true;last=JSON.stringify(state)
  host.postMessage({...state,action,target:target()})
 }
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
