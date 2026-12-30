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
 if(!g.objects.some(o=>o.script)&&!g.plugins20?.length)return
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
const samplePlugin={sdk:1,name:'Drive assistant',role:'Player',tick:'if rpm > 0 then message = "Drive assist "..gear end'}
tool('Plugin SDK',({g,panel,q,commit,compile,say})=>{
 panel.innerHTML=`<p>SDK v1 · Each enabled plugin runs its own Lua tick before object scripts on the first matching role. Use the API tab for inputs, outputs and limits. Install by unique name to add or replace. Only install trusted plugins.</p>
 <input id="plugFile" type="file" accept=".json"><select id="plugins20"></select><button id="toggle20">Enable / disable</button><button id="remove20">Remove</button>
 <textarea id="manifest20"></textarea><button id="install20">Install</button><button id="sdk20">Download plugin</button>`
 const list=q('#plugins20'),src=q('#manifest20')
 function refresh(name){
  list.replaceChildren(new Option('Starter plugin',''))
  for(const p of g.plugins20||[])list.add(new Option((p.enabled?'On · ':'Off · ')+p.name,p.name))
  list.value=name||'';list.onchange()
 }
 const current=()=>g.plugins20?.find(p=>p.name===list.value)
 list.onchange=()=>src.value=JSON.stringify(current()||samplePlugin,null,2)
 refresh()
 q('#plugFile').onchange=async e=>src.value=await e.target.files[0].text()
 q('#toggle20').onclick=()=>{const p=current();if(p){commit(()=>p.enabled=!p.enabled);refresh(p.name)}}
 q('#remove20').onclick=()=>{if(current()){commit(()=>g.plugins20=g.plugins20.filter(p=>p!==current()));refresh()}}
 q('#install20').onclick=q('#sdk20').onclick=e=>{
  try{
   const p=JSON.parse(src.value)
   if(p.sdk!==1||typeof p.name!=='string'||!p.name.trim()||!g.objects.some(o=>o.role===p.role)||typeof p.tick!=='string')throw Error('Check SDK, name, role and tick')
   compile(p.tick)
   if(e.currentTarget.id==='sdk20')return save('plugin.json',src.value)
   commit(()=>g.plugins20=[...(g.plugins20||[]).filter(x=>x.name!==p.name),{...p,enabled:true}])
   refresh(p.name);say('Installed '+p.name)
  }catch(err){say(err.message)}
 }
})
function window20(config,read,host){
 const box=document.createElement('section')
 box.className='floating20'
 box.style.cssText='position:fixed;z-index:48;background:#142c40;color:#cff7ef;border:1px solid #6995a8;padding:10px;resize:both;overflow:auto;min-width:140px;min-height:65px;border-radius:8px'
 Object.assign(box.style,{left:Math.max(0,Math.min(innerWidth-150,config.x))+'px',top:Math.max(0,Math.min(innerHeight-70,config.y))+'px',width:config.w+'px',height:config.h+'px'})
 box.innerHTML='<b style="cursor:move;touch-action:none;display:block"></b><div style="white-space:pre-line"></div>'
 const h=box.firstChild;h.textContent=config.title
 h.onpointerdown=e=>{
  h.setPointerCapture(e.pointerId)
  const x=e.clientX-box.offsetLeft,y=e.clientY-box.offsetTop
  h.onpointermove=v=>{box.style.left=Math.max(0,v.clientX-x)+'px';box.style.top=Math.max(0,v.clientY-y)+'px'}
  h.onlostpointercapture=()=>h.onpointermove=null
 }
 const update=()=>{const r=read();box.lastChild.textContent=config.fields.map(k=>k+'  '+Number(r[k]||0).toFixed(1)).join('\n')}
 host.append(box);update()
 const timer=setInterval(update,125)
 return {box,close(){clearInterval(timer);box.remove()}}
}
tool('Windows',({g,read,panel,q,say,commit,d})=>{
 const fields=Object.keys(read())
 panel.innerHTML='<input id="title20" value="Dashboard">'+fields.map(k=>'<label><input checked type="checkbox" value="'+k+'">'+k+'</label>').join('')+'<button id="float20">Preview window</button><button id="keep20">Save layout</button><button id="clearWindows">Clear windows</button>'
 let floating
 const close=()=>floating?.close()
 d.addEventListener('close',close)
 q('nav').addEventListener('click',close,{once:true})
 const config=()=>({title:q('#title20').value,fields:[...panel.querySelectorAll(':checked')].map(e=>e.value),x:50,y:130,w:190,h:175})
 q('#float20').onclick=()=>{close();floating=window20(config(),read,d)}
 q('#keep20').onclick=()=>{
  const c=config(),b=floating?.box
  if(b)Object.assign(c,{x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight})
  commit(()=>g.windows20=[...(g.windows20||[]).filter(w=>w.title!==c.title),c])
  close();say('Saved '+g.windows20.map(w=>w.title).join(', '))
 }
 q('#clearWindows').onclick=()=>{close();commit(()=>g.windows20=[]);say('Cleared')}
})
live.push(({g,read})=>{
 const list=(g.windows20||[]).map(c=>window20(c,read,document.body))
 return ()=>list.forEach(w=>w.close())
})
live.push(({g,editor,hot,read})=>{
 if(!editor)return
 const b=document.createElement('button'),d=document.createElement('dialog')
 b.id='reload20';b.textContent='Live Lua'
 b.style.cssText='position:fixed;right:12px;bottom:9px;z-index:45'
 d.style.cssText='padding:16px;background:#162837;color:white;border:1px solid #75abba'
 d.innerHTML='<select></select><textarea style="display:block;width:50vw;height:32vh;font:15px monospace"></textarea><button id="swap20">Reload script</button><button>Close</button><output></output>'
 const [list,src,swap,close,out]=d.children
 g.objects.forEach((o,i)=>list.add(new Option(o.name,i)))
 list.onchange=()=>{src.value=g.objects[list.value].script||'';out.textContent=''}
 b.onclick=()=>{list.onchange();d.showModal()}
 close.onclick=()=>d.close()
 swap.onclick=()=>{
  try{hot(+list.value,src.value);out.textContent='Reloaded at '+read().time.toFixed(2)+' s'}
  catch(e){out.textContent=e.message}
 }
 document.body.append(b,d)
 return ()=>{b.remove();d.remove()}
})
// tools
export function start(api){
 const cleanup=[]
 for(const fn of live){const stop=fn(api);if(stop)cleanup.push(stop)}
 return ()=>cleanup.reverse().forEach(fn=>fn())
}
