import * as T from 'three'
const tabs=[],live=[]
function tool(name,setup){tabs.push({name,setup})}
function save(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function openDev(api){
 const d=document.createElement('dialog')
 d.id='dev20'
 d.innerHTML=`<style>
 #dev20{width:min(950px,94vw);background:#111f2c;color:#def1ff;border:1px solid #557387;padding:18px;border-radius:14px;max-height:88vh;overflow:auto}
 #dev20 nav,#dev20 footer{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}
 #dev20 main{display:block;position:static;overflow:auto;max-height:55vh;padding:10px;background:#1c3141}
 #dev20 button{margin:3px;padding:6px 10px}
 #dev20 button.active,#dev20 footer button:last-child{background:#68ddbf;color:#122637}
 #dev20 textarea,#dev20 pre{font:14px/22px Consolas,monospace;white-space:pre;tab-size:2;overflow:auto;background:#0e1922;color:#c8e9ff;padding:10px;margin:0}
 #dev20 textarea{width:100%;height:260px;resize:vertical}
 #dev20 label{display:flex;align-items:center;gap:8px;margin:6px}
 #dev20 input,#dev20 select{width:auto;max-width:100%}
 #dev20 output{color:#ffcb80;white-space:pre-wrap}
 </style><strong>Relay / Developer tools</strong><nav></nav><main></main><output></output><footer><button id="dismiss20">Close</button></footer>`
 document.body.append(d)
 const q=s=>d.querySelector(s),panel=q('main'),say=v=>q('output').textContent=v
 const ctx={...api,d,q,panel,say,show}
 function show(i){
  say('');panel.replaceChildren()
  Array.from(q('nav').children).forEach((b,j)=>b.classList.toggle('active',i===j))
  tabs[i].setup(ctx)
 }
 tabs.forEach(({name},i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>show(i);q('nav').append(b)})
 q('#dismiss20').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 d.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')e.target.blur()})
 show(0);d.showModal()
}
tool('Code',({panel,q,g,say,selected,compile,commit})=>{
 panel.innerHTML=`<select id="target20"></select><div style="display:flex"><pre style="height:260px;overflow:hidden" id="lines20"></pre><textarea id="source20" spellcheck="false"></textarea></div>
 <input id="find20" placeholder="Search Lua"><button id="next20">Next</button><button id="check20">Check</button><button id="write20">Apply script</button>`
 const target=q('#target20'),code=q('#source20'),lines=q('#lines20')
 g.objects.forEach((o,i)=>target.add(new Option((i+1)+' · '+o.name,i)))
 target.value=selected
 code.oninput=()=>lines.textContent=code.value.split('\n').map((_,i)=>i+1).join('\n')
 code.onscroll=()=>lines.scrollTop=code.scrollTop
 target.onchange=()=>{code.value=g.objects[target.value]?.script||'';code.oninput();say('')}
 target.onchange()
 code.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();code.setRangeText('  ',code.selectionStart,code.selectionEnd,'end')}}
 q('#next20').onclick=()=>{
  const s=q('#find20').value,n=code.value.indexOf(s,code.selectionEnd),i=n<0?code.value.indexOf(s):n
  if(i<0)return say('No match')
  code.focus();code.setSelectionRange(i,i+s.length);code.scrollTop=22*(code.value.slice(0,i).split('\n').length-1)
 }
 q('#check20').onclick=q('#write20').onclick=e=>{
  try{
   compile((g.extension||'')+'\n'+code.value)
   const apply=e.currentTarget.id==='write20'
   if(apply)commit(()=>g.objects[target.value].script=code.value)
   say(apply?'Script saved':'Lua compiled')
  }catch(err){say(err.message)}
 }
})
live.push(({g,read})=>{
 if(!g.objects.some(o=>o.script))return
 const out=document.createElement('output');out.id='lua20';out.style.cssText='position:fixed;bottom:12px;left:30%;z-index:30;color:white;background:#102937;padding:6px';document.body.append(out)
 const timer=setInterval(()=>out.textContent=read().notice,100)
 return ()=>{clearInterval(timer);out.remove()}
})
const reference=`Relay object scripting API · Lua
Each scripted object runs a separate state once each fixed tick.
The shared extension precedes the script. Globals persist until reload.
Base Lua and math are available. No file, OS, network or package APIs.
Disabled base functions include load, loadfile, dofile, collectgarbage,
print, pcall and xpcall. Instruction budget 20,000 per invocation.

READ INPUTS
dt, time   seconds per tick and elapsed simulation seconds
level      one-based scene number
remaining  uncollected pickups
touching   player and object bounds intersect (boolean)
space, action  Space and E key state (booleans)
px, py, pz     player world coordinates
engine, driveline   vehicle condition values
fire       vehicle fire flag (boolean)
fuel       current vehicle fuel
rpm        engine revolutions per minute
gear       reported gear number
damage     vehicle damage
impact     collision intensity
detached   separated parts count
Vehicle inputs default to zero or false when unavailable.

READ AND WRITE
x, y, z    world position, meters
angle      yaw in degrees
Transforms only apply to non-player objects outside simulated rigs.
score      shared numeric score
message    HUD text, up to 160 characters. Empty keeps previous notice.
win        set true to complete the scene
restart    set true to reset simulation

FUNCTIONS
ground(x,z) -> height in meters or nil
deform(x,z,radius,delta) -> terrain stamp, delta limited to ±3,
                            eight requests per simulation tick
giveItem(id) -> add an inventory item by string identifier
countItem(id) -> numeric quantity or 0
nextScene() -> request scene transition on next tick

EXAMPLE`
tool('API',({panel,q,show})=>{
 panel.innerHTML='<input id="lookup20" placeholder="Filter API"><button id="example20">Try example in Code</button><pre></pre>'
 const example='if rpm > 0 then message = "Rev counter "..math.floor(rpm) end'
 const input=q('#lookup20')
 input.oninput=()=>q('pre').textContent=(reference+'\n'+example).split('\n').filter(s=>s.toLowerCase().includes(input.value.toLowerCase())).join('\n')
 input.oninput()
 q('#example20').onclick=()=>{show(0);q('#source20').value=example;q('#source20').oninput()}
})
// tools
export function start(api){
 const cleanup=[]
 for(const fn of live){const stop=fn(api);if(stop)cleanup.push(stop)}
 return ()=>cleanup.reverse().forEach(fn=>fn())
}
