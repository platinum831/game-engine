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
const operations=['Time','Speed','RPM','Damage','Constant','Sine','Product','Add','Invert']
function evaluate(nodes,r){
 const results=[]
 for(const [op,a,b,n] of nodes){
  const x=results[a]||0,y=results[b]||0
  const v={Time:r.time,Speed:r.speed/30,RPM:r.rpm/8000,Damage:r.damage,Constant:n,Sine:.5+.5*Math.sin(x),Product:x*y,Add:x+y,Invert:1-x}[op]
  results.push(Number.isFinite(v)?T.MathUtils.clamp(v,-100,100):0)
 }
 return results
}
function graph(ctx,key,outputs,initial){
 const {panel,q,commit,g,say}=ctx
 const nodes=structuredClone(g[key]?.nodes||initial),ends={...Object.fromEntries(outputs.map(k=>[k,nodes.length-1])),...g[key]?.ends}
 panel.innerHTML='<p>Wire each node to earlier outputs using A and B. Sine and Invert use A. Last field sets Constant.</p><div id="nodes20"></div><button id="addNode">+ Node</button><button id="dropNode">Remove last</button><div id="ends20"></div><button id="compile20">Apply graph to player</button>'
 function select(host,options,value,change){
  const el=document.createElement('select')
  options.forEach((label,i)=>el.add(new Option(label,i)))
  el.selectedIndex=value;el.onchange=()=>change(el.selectedIndex);host.append(el)
 }
 function draw(){
  const rows=q('#nodes20'),out=q('#ends20')
  rows.replaceChildren();out.replaceChildren()
  const pins=[]
  nodes.forEach((node,i)=>{
   const row=document.createElement('div');rows.append(row)
   row.style.cssText='border-left:3px solid #68ddbf;background:#122636;padding:6px;margin:6px'
   row.append('#'+i+' ')
   select(row,i?operations:operations.slice(0,5),operations.indexOf(node[0]),v=>{node[0]=operations[v];draw()})
   const count=['Add','Product'].includes(node[0])?2:['Invert','Sine'].includes(node[0])?1:0
   for(let j=1;j<=count;j++){
    row.append(j===1?' ← A ':' ← B ')
    select(row,pins,node[j],v=>node[j]=v)
   }
   if(node[0]==='Constant'){
    const n=document.createElement('input');n.type='number';n.step='.1';n.value=node[3];n.oninput=()=>node[3]=+n.value;row.append(n)
   }
   pins.push('#'+i+' '+node[0])
  })
  for(const k of outputs){out.append(k+' ← ');select(out,pins,ends[k],v=>ends[k]=v)}
 }
 q('#addNode').onclick=()=>{if(nodes.length<32){nodes.push(['Constant',0,0,.5]);draw()}}
 q('#dropNode').onclick=()=>{if(nodes.length>1){nodes.pop();for(const k of outputs)ends[k]=Math.min(ends[k],nodes.length-1);draw()}}
 q('#compile20').onclick=()=>{commit(()=>g[key]={nodes,ends});say('Applied '+nodes.length+' nodes')}
 draw()
}
function paint(api,key,init){
 const spec=api.g[key]
 if(!spec)return
 const list=[]
 api.player.traverse(m=>{
  if(!m.isMesh||Array.isArray(m.material)||!m.material?.isMeshStandardMaterial)return
  const old=m.material,mat=old.clone()
  mat.onBeforeCompile=old.onBeforeCompile;mat.customProgramCacheKey=old.customProgramCacheKey
  m.material=mat
  list.push({m,old,mat,update:init(mat,spec)})
 })
 const update=()=>{
  const values=evaluate(spec.nodes,api.read())
  for(const entry of list)entry.update(values)
 }
 update()
 const timer=setInterval(update,32)
 return ()=>{clearInterval(timer);for(const {m,old,mat} of list){m.material=old;mat.dispose()}}
}
tool('Shader graph',ctx=>graph(ctx,'shader20',['Glow'],[['Time'],['Sine',0]]))
live.push(api=>paint(api,'shader20',(mat,spec)=>{
 const u={value:0}
 const lines=spec.nodes.map(([op,a,b,n],i)=>{
  const x='v'+a,y='v'+b
  const expr={Time:'relayTime',Speed:'relaySpeed',RPM:'relayRPM',Damage:'relayDamage',Constant:Number(n||0).toFixed(5),Sine:'(0.5+0.5*sin('+x+'))',Product:x+'*'+y,Add:x+'+'+y,Invert:'1.0-'+x}[op]
  if(!operations.includes(op)||!Number.isInteger(a??0)||!Number.isInteger(b??0))throw Error('Invalid shader graph')
  return 'float v'+i+' = '+expr+';'
 })
 const uniforms={relayTime:u,relaySpeed:{value:0},relayRPM:{value:0},relayDamage:{value:0}}
 const program=lines.join('\n')+'\ntotalEmissiveRadiance += vec3(0.06,0.52,0.95)*clamp(v'+Number(spec.ends.Glow)+',0.0,1.0);'
 mat.customProgramCacheKey=()=>program
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform float relayTime,relaySpeed,relayRPM,relayDamage;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+program)
  api.player.userData.shader20=true
  document.body.dataset.shader20='compiled'
 }
 return ()=>{
  const r=api.read()
  u.value=r.time;uniforms.relaySpeed.value=r.speed/30;uniforms.relayRPM.value=r.rpm/8000;uniforms.relayDamage.value=r.damage
 }
}))
tool('Material graph',ctx=>graph(ctx,'material20',['Roughness','Metalness','Hue'],[['Speed'],['Invert',0],['Constant',0,0,.32]]))
live.push(api=>paint(api,'material20',(mat,{ends})=>{
 const base=mat.color.clone()
 return values=>{
  const pin=k=>T.MathUtils.clamp(values[ends[k]],0,1)
  mat.roughness=pin('Roughness');mat.metalness=pin('Metalness')
  mat.color.setHSL(pin('Hue'),.8,.6).multiply(base)
  document.body.dataset.material20=[mat.roughness,mat.metalness,mat.color.getHexString()].join(',')
 }
}))
function configTool(label,key,defaults,validate,description){
 tool(label,({g,q,panel,commit,say})=>{
  panel.innerHTML='<p></p><textarea id="config20"></textarea><button id="applyConfig">Apply</button><button id="off20">Remove</button>'
  q('p').textContent=description
  q('#config20').value=JSON.stringify(g[key]||defaults,null,2)
  q('#applyConfig').onclick=()=>{
   try{
    const v=JSON.parse(q('#config20').value)
    if(!validate(v))throw Error('Invalid settings')
    commit(()=>g[key]=v);say('Saved '+label)
   }catch(e){say(e.message)}
  }
  q('#off20').onclick=()=>{commit(()=>delete g[key]);say('Removed')}
 })
}
function mount(api,draw){
 const root=new T.Group()
 api.scene.add(root)
 const add=(parent,x,y,z,color)=>{
  const m=new T.Mesh(new T.BoxGeometry(x,y,z),new T.MeshStandardMaterial({color}))
  parent.add(m);return m
 }
 const animate=draw(root,add)
 const update=()=>{
  root.position.copy(api.player.position);root.quaternion.copy(api.driver()?.rotation||api.player.quaternion)
  animate(api.read())
 }
 update()
 const tick=setInterval(update,16)
 return ()=>{clearInterval(tick);root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
}
const signals=['speed','rpm','damage','score','time']
configTool('State machine','states20',[
 {name:'Parked',angle:0,rate:5,signal:'speed',above:1,next:'Raised'},
 {name:'Raised',angle:45,rate:4,signal:'speed',below:.5,next:'Parked'}
],a=>Array.isArray(a)&&a.length&&a.every(s=>typeof s.name==='string'&&Number.isFinite(s.angle)&&s.rate>0&&signals.includes(s.signal)&&a.some(t=>t.name===s.next)&&(Number.isFinite(s.above)||Number.isFinite(s.below))),
'Animate a rear wing. Start in the first state. Transition by speed (m/s), rpm, damage, score or time. Angle is in degrees. Rate controls blending.')
live.push(api=>{
 const states=api.g.states20
 if(!states)return
 return mount(api,(root,add)=>{
  let state=states[0],last=0
  const wing=add(root,1.9,.07,.48,0xe7aa30);wing.position.set(0,.88,1.67)
  for(const x of [-.55,.55])add(root,.06,.64,.06,0x283448).position.set(x,.55,1.67)
  return r=>{
   if(r[state.signal]>state.above||r[state.signal]<state.below)state=states.find(s=>s.name===state.next)
   wing.rotation.x=T.MathUtils.damp(wing.rotation.x,state.angle*Math.PI/180,state.rate,r.time-last)
   last=r.time;document.body.dataset.wing20=state.name+' '+wing.rotation.x.toFixed(2)
  }
 })
})
configTool('IK','ik20',{upper:.62,lower:.54,x:.77,y:.44,travel:.2,flip:false},
 s=>[s.upper,s.lower,s.x,s.y,s.travel].every(Number.isFinite)&&s.upper>0&&s.lower>0,
 'Two-link roof boom in meters. X and Y set the target relative to its base. Speed shifts the target vertically by up to travel. Flip reverses elbow bend.')
live.push(api=>{
 const c=api.g.ik20
 if(!c)return
 return mount(api,(root,add)=>{
  const base=new T.Bone(),elbow=new T.Bone()
  root.add(base);base.position.y=1.05;base.add(elbow);elbow.position.x=c.upper
  add(base,c.upper,.08,.1,0xe67132).position.x=c.upper/2
  add(elbow,c.lower,.06,.08,0xfcb936).position.x=c.lower/2
  const end=add(elbow,.09,.09,.09,0xffffff);end.position.x=c.lower
  const target=add(root,.05,.05,.05,0x1ed388)
  return r=>{
   const a=c.upper,b=c.lower,x=c.x,y=c.y+Math.min(1,r.speed/15)*c.travel
   const beta=(c.flip?-1:1)*Math.acos(T.MathUtils.clamp((x*x+y*y-a*a-b*b)/(2*a*b),-1,1))
   base.rotation.z=Math.atan2(y,x)-Math.atan2(b*Math.sin(beta),a+b*Math.cos(beta))
   elbow.rotation.z=beta
   target.position.set(x,1.05+y,0)
   const error=end.getWorldPosition(new T.Vector3()).distanceTo(target.getWorldPosition(new T.Vector3()))
   document.body.dataset.ik20=error.toFixed(5)
  }
 })
})
const starterBones=[
 {name:'Base',parent:-1,offset:[0,0,0],length:.45,keys:[[0,0],[.5,40],[1,0]]},
 {name:'Tip',parent:0,offset:[0,.45,0],length:.36,keys:[[0,15],[.5,-55],[1,15]]}
]
function pose20(bones,time){
 const duration=Math.max(.01,...bones.map(b=>b.keys.at(-1)[0]))
 const t=time%duration
 return bones.map(b=>{
  const i=b.keys.findIndex(k=>k[0]>t)
  if(i<0)return b.keys.at(-1)[1]
  if(!i)return b.keys[0][1]
  const [x,a]=b.keys[i-1],[y,c]=b.keys[i]
  return T.MathUtils.lerp(a,c,(t-x)/(y-x))
 })
}
tool('Skeleton',({panel,q,commit,g,say})=>{
 const bones=structuredClone(g.bones20||starterBones)
 panel.innerHTML=`<p>Edit a linked vehicle accessory. Each key is [seconds, local degrees]. Parent -1 is the mount. Others refer to earlier bone indices.</p>
 <canvas width="340" height="200" style="background:#10202f;position:static;width:340px;height:200px"></canvas>
 <input type="range" min="0" max="3" step=".01" value="0" id="scrub20">
 <select id="bone20"></select><button id="boneAdd">Add child</button><button id="boneDrop">Remove last</button>
 <textarea style="height:140px" id="joint20"></textarea><button id="key20">Update bone</button><button id="saveBones">Save rig</button>`
 const sel=q('#bone20'),src=q('#joint20'),scrub=q('#scrub20'),ctx=q('canvas').getContext('2d')
 function preview(){
  ctx.clearRect(0,0,340,200)
  const poses=[],angles=pose20(bones,+scrub.value)
  bones.forEach((b,i)=>{
   const [x,y,r]=poses[b.parent]||[170,188,0],a=r+angles[i]*Math.PI/180
   const u=x+125*(b.offset[0]*Math.cos(r)-b.offset[1]*Math.sin(r)),v=y-125*(b.offset[0]*Math.sin(r)+b.offset[1]*Math.cos(r))
   poses.push([u,v,a]);ctx.strokeStyle=i===sel.selectedIndex?'#ffbe43':'#63d5b1';ctx.lineWidth=6
   ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u-125*b.length*Math.sin(a),v-125*b.length*Math.cos(a));ctx.stroke()
  })
 }
 scrub.oninput=preview
 sel.onchange=()=>{src.value=JSON.stringify(bones[sel.selectedIndex]);preview()}
 function refresh(i){
  sel.replaceChildren(...bones.map((b,j)=>new Option(j+' '+b.name,j)))
  sel.selectedIndex=i;sel.onchange()
 }
 refresh(0)
 q('#boneAdd').onclick=()=>{const p=sel.selectedIndex;bones.push({name:'Joint '+bones.length,parent:p,offset:[0,bones[p].length,0],length:.2,keys:[[0,0]]});refresh(bones.length-1)}
 q('#boneDrop').onclick=()=>{if(bones.length>1)bones.pop();refresh(0)}
 function update(){
  try{
   const i=sel.selectedIndex,b=JSON.parse(src.value)
   if(!Number.isInteger(b.parent)||b.parent< -1||b.parent>=i||!Number.isFinite(b.length)||b.length<=0||b.offset.length!==3||!b.offset.every(Number.isFinite)||!b.keys.length||!b.keys.every(([t,a],j)=>Number.isFinite(t)&&Number.isFinite(a)&&t>=0&&(!j||t>b.keys[j-1][0])))throw Error('Invalid bone or keys')
   bones[i]=b;refresh(i);return true
  }catch(e){say(e.message)}
 }
 q('#key20').onclick=update
 q('#saveBones').onclick=()=>{if(update()){commit(()=>g.bones20=structuredClone(bones));say('Saved '+bones.length+' bones')}}
})
live.push(api=>{
 const bones=api.g.bones20
 if(!bones)return
 return mount(api,(root,add)=>{
  const joints=[]
  for(const b of bones){
   const j=new T.Bone();j.name=b.name;j.position.fromArray(b.offset)
   if(b.parent===-1)j.position.y+=1.2
   ;(joints[b.parent]||root).add(j);joints.push(j)
   add(j,.06,b.length,.06,0x70c8f2).position.y=b.length/2
  }
  return r=>{
   pose20(bones,r.time).forEach((a,i)=>joints[i].rotation.z=a*Math.PI/180)
   document.body.dataset.bones20=joints.length+' '+joints[0].rotation.z
  }
 })
})
function parseBVH(text){
 const tokens=text.trim().split(/\s+/)
 let i=0,width=0
 const joints=[]
 function expect(t){if(tokens[i++]!==t)throw Error('Expected '+t)}
 function num(){const n=Number(tokens[i++]);if(!Number.isFinite(n))throw Error('Invalid BVH number');return n}
 function joint(parent,end=false){
  if(joints.length>=256)throw Error('Too many joints')
  const index=joints.length,j={parent,name:end?'End':tokens[i++],channels:[]}
  joints.push(j)
  expect('{');expect('OFFSET');j.offset=[num(),num(),num()]
  if(!end){
   expect('CHANNELS')
   const n=num()
   if(!Number.isInteger(n)||n<0||n>6)throw Error('Invalid channel count')
   for(let k=0;k<n;k++){
    const key=tokens[i++]
    if(!/^[XYZ](rotation|position)$/.test(key))throw Error('Unsupported channel')
    j.channels.push([key,width++])
   }
   while(tokens[i]!=='}'){
    if(tokens[i]==='End'){expect('End');expect('Site');joint(index,true)}
    else{expect('JOINT');joint(index)}
   }
  }
  expect('}')
 }
 expect('HIERARCHY');expect('ROOT');joint(-1);expect('MOTION')
 expect('Frames:');const count=num();expect('Frame');expect('Time:');const dt=num()
 if(!width||dt<=0||!Number.isInteger(count)||count<1||count*width!==tokens.length-i)throw Error('Invalid BVH samples')
 return {joints,dt,width,count,values:Array.from({length:width*count},num)}
}
tool('Motion capture',({panel,g,q,commit,say})=>{
 panel.innerHTML='<p>Attach BVH motion to the vehicle. Joint translations use the scale below. Remove to detach.</p><input type="file" id="bvh20" accept=".bvh"><label>Meters per unit<input id="scale20" type="number" min=".00001" value=".01" step=".001"></label><button id="detach20">Remove</button>'
 q('#bvh20').onchange=async e=>{
  try{
   const f=e.target.files[0],scale=+q('#scale20').value
   if(f.size>8000000||!(scale>0))throw Error('Check scale or file size (8 MB max)')
   const clip=parseBVH(await f.text())
   commit(()=>g.capture20={...clip,scale})
   say(clip.joints.length+' joints · '+clip.count+' frames')
  }catch(err){say(err.message)}
 }
 q('#detach20').onclick=()=>{commit(()=>delete g.capture20);say('Detached')}
})
live.push(api=>{
 const c=api.g.capture20
 if(!c)return
 return mount(api,(root,add)=>{
  const bones=[],axis={X:new T.Vector3(1,0,0),Y:new T.Vector3(0,1,0),Z:new T.Vector3(0,0,1)},quat=new T.Quaternion()
  for(const j of c.joints){
   const b=new T.Bone(),parent=bones[j.parent]||root
   parent.add(b);bones.push(b)
   add(b,.07,.07,.07,0xffd56f)
   const offset=new T.Vector3().fromArray(j.offset).multiplyScalar(c.scale)
   if(j.parent>=0&&offset.length()){
    const link=add(parent,.035,offset.length(),.035,0x59ccaf)
    link.position.copy(offset).multiplyScalar(.5);link.quaternion.setFromUnitVectors(axis.Y,offset.normalize())
   }
  }
  return r=>{
   const frame=Math.floor(r.time/c.dt)%c.count
   c.joints.forEach((j,i)=>{
    const b=bones[i]
    b.position.fromArray(j.offset).multiplyScalar(c.scale);b.quaternion.identity()
    if(!i)b.position.y+=1.15
    for(const [key,k] of j.channels){
     const value=c.values[frame*c.width+k]
     if(key.endsWith('rotation'))b.quaternion.multiply(quat.setFromAxisAngle(axis[key[0]],value*Math.PI/180))
     else b.position.addScaledVector(axis[key[0]],value*c.scale)
    }
   })
   document.body.dataset.bvh20=String(bones[0].rotation.z)
  }
 })
})
tool('Git',({g,panel,q,say,restore,d})=>{
 panel.innerHTML=`<p>Export a Git commit for project.json on a new relay branch. Optional parent preserves other files from that commit. Import in your repository with Git Bash, then inspect and merge when ready.</p>
 <label>Message<input id="msg20" value="Save driving scene"></label>
 <label>Parent (optional full SHA)<input id="parent20"></label>
 <button id="git20">Export Git commit</button><pre></pre>
 <p>Load project.json from a Git working tree or a saved git show revision.</p><input type="file" id="checkout20" accept=".json">`
 q('#git20').onclick=()=>{
  const parent=q('#parent20').value.trim(),message=q('#msg20').value.trim()||'Relay snapshot'
  if(parent&&!/^[a-f\d]{40}$/i.test(parent))return say('Enter a full commit SHA')
  const branch='relay/'+crypto.randomUUID()
  const data=s=>'data '+new TextEncoder().encode(s).length+'\n'+s+'\n'
  const stream='commit refs/heads/'+branch+'\ncommitter Relay Editor <editor@relay.invalid> '+Math.floor(Date.now()/1000)+' +0000\n'+data(message)+(parent?'from '+parent+'\n':'')+'M 100644 inline project.json\n'+data(JSON.stringify(g,null,2)+'\n')+'\ndone\n'
  save('relay.fi',stream)
  q('pre').textContent='git fast-import < relay.fi\ngit show --stat '+branch+'\ngit show '+branch+':project.json > revision.json'
 }
 q('#checkout20').onchange=async e=>{
  try{await restore(JSON.parse(await e.target.files[0].text()));d.close()}catch(err){say(err.message)}
 }
})
tool('History',({g,library,panel,q,say,restore,commit,d})=>{
 panel.innerHTML='<input placeholder="Version notes" id="notes20"><button id="snapshot20">Save version</button><p>Local versions for this project</p><div id="versions20"></div>'
 const list=q('#versions20')
 async function refresh(){
  const rows=(await library('getAll')).filter(e=>e.kind==='version20'&&e.project===g.project20).sort((a,b)=>b.time-a.time)
  list.replaceChildren()
  for(const entry of rows){
   const row=document.createElement('div')
   row.append(new Date(entry.time).toLocaleString()+' · '+entry.title+' ')
   const action=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>Promise.resolve().then(fn).catch(e=>say(e.message));row.append(b)}
   action('Restore',async()=>{await restore(entry.data);d.close()})
   action('Compare',()=>compare20(entry.data,g,list))
   action('Download',()=>save('version.json',JSON.stringify(entry.data)))
   action('Delete',async()=>{if(confirm('Delete this local version?')){await library('delete',entry.id);await refresh()}})
   list.append(row)
  }
 }
 q('#snapshot20').onclick=async()=>{
  try{
   if(!g.project20)commit(()=>g.project20=crypto.randomUUID())
   await library('put',{kind:'version20',project:g.project20,id:crypto.randomUUID(),time:Date.now(),title:q('#notes20').value||g.title,data:structuredClone(g)})
   await refresh();say('Version saved')
  }catch(e){say(e.message)}
 }
 refresh().catch(e=>say(e.message))
})
function compare20(before,after,host){
 host.querySelector('pre')?.remove()
 const diff=[],pre=document.createElement('pre')
 function short(v){return (JSON.stringify(v)??'absent').slice(0,95)}
 function walk(a,b,path){
  if(Object.is(a,b))return
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
   for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],path+'.'+k)
  }else{
   const kind=a===undefined?'Added':b===undefined?'Removed':'Changed'
   diff.push(kind+' '+path+'\n− '+short(a)+'\n+ '+short(b))
  }
 }
 walk(before,after,'Scene')
 pre.textContent=diff.length+' differences · loaded → current\n'+diff.join('\n')
 host.prepend(pre)
}
tool('Compare',({g,panel,q,say})=>{
 panel.innerHTML='<p>Compare a project file with the current scene by property path and object index. Local versions also offer Compare in History.</p><input id="diff20" type="file" accept=".json"><div></div>'
 q('#diff20').onchange=async e=>{
  try{compare20(JSON.parse(await e.target.files[0].text()),g,panel.lastChild)}catch(err){say(err.message)}
 }
})
function dependencies(g){
 const entries=new Map()
 function add(type,value,owner){
  if(value==null)return
  const str=typeof value==='string'?value:JSON.stringify(value),key=type+' '+str
  if(!entries.has(key))entries.set(key,{type,bytes:new TextEncoder().encode(str).length,owners:[]})
  entries.get(key).owners.push(owner)
 }
 for(const [i,scene] of [g,...(g.levels||[])].entries()){
  const prefix=i+' '+scene.title
  scene.objects.forEach((o,j)=>{
   const name=prefix+' → '+j+' '+o.name
   for(const key of ['model','skin','tex','script'])add(key,o[key],name)
   if(o.rig){
    const {binding,...rig}=o.rig
    add('vehicle rig',rig,name);add('mesh binding',binding?.src,name+' → rig')
   }
  })
  for(const k of ['extension','land','capture20','bones20','material20','shader20','plugins20','states20','ik20'])add(k,scene[k],prefix)
 }
 return [...entries.values()]
}
tool('Dependencies',({panel,q,g})=>{
 const items=dependencies(g)
 panel.innerHTML='<input id="filter20" placeholder="Filter by asset or owner"><div></div>'
 const filter=q('#filter20'),list=panel.lastChild
 filter.oninput=()=>{
  list.replaceChildren()
  for(const {type,bytes,owners} of items){
   if(!(type+' '+owners.join(' ')).toLowerCase().includes(filter.value.toLowerCase()))continue
   const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('pre')
   summary.textContent=type+' · '+bytes+' bytes · '+owners.length+' uses'
   body.textContent=owners.join('\n');details.append(summary,body);list.append(details)
  }
 }
 filter.oninput()
})
async function missing(g,prepare){
 const errors=[],validated=new Map()
 for(const [i,scene] of [g,...(g.levels||[])].entries()){
  for(const [j,o] of scene.objects.entries()){
   const owner=i+' / '+j+' '+o.name
   for(const [key,src,required] of [['model',o.model,o.shape==='Model'],['skin',o.skin,false],['texture',o.tex,false],['binding',o.rig?.binding?.src,!!o.rig?.binding]]){
    if(!required&&src==null)continue
    if(!src||typeof src!=='string'){errors.push(owner+' · missing '+key);continue}
    try{
     if(key==='texture'){
      if(!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('Missing embedded image')
      if(!validated.has(src))validated.set(src,fetch(src).then(r=>r.blob()).then(createImageBitmap.bind(window)).then(b=>b.close()))
      await validated.get(src)
     }else{
      if(!src.startsWith('data:model/gltf-binary;base64,'))throw Error('Missing embedded GLB')
      await prepare({objects:[{...o,tex:undefined}],speed:1,jump:1,gravity:1})
     }
    }catch(err){errors.push(owner+' · '+key+' · '+err.message)}
   }
  }
 }
 return errors
}
tool('Asset check',({g,prepare,panel,q,say})=>{
 panel.innerHTML='<p>Check this project or inspect another JSON file before loading it.</p><button id="scan20">Check current</button><input type="file" accept=".json" id="scanFile"><pre></pre>'
 const report=q('pre')
 async function inspect(file){
  try{
   const errors=await missing(file?JSON.parse(await file.text()):g,prepare)
   report.textContent=errors.join('\n');say(errors.length+' asset errors')
  }catch(err){say(err.message)}
 }
 q('#scan20').onclick=()=>inspect()
 q('#scanFile').onchange=e=>inspect(e.target.files[0])
})
export function migrate(scene){
 if(!Array.isArray(scene?.objects))throw Error('Missing scene objects')
 let version=scene.relaySchema??0
 if(!Number.isInteger(version)||version<0||version>2)throw Error('Unsupported Relay schema '+version)
 if(version===0){
  scene.speed??=6;scene.jump??=9;scene.gravity??=23;scene.cam??='Third person'
  for(const o of scene.objects){
   o.p??=o.position;o.r??=o.rotation??[0,0,0];o.s??=o.scale??[1,1,1]
   o.name??=o.shape
  }
  version=1
 }
 if(version===1){
  for(const o of scene.objects){
   o.spin??=0;o.range??=0
   if(o.script==null&&typeof o.lua==='string')o.script=o.lua
  }
  scene.relaySchema=2
 }
}
tool('Migration',({panel,g})=>{
 panel.textContent='Current project schema '+(g.relaySchema??'unversioned')+' · Relay upgrades legacy transforms, scene defaults and Lua fields when opening projects. Save a new copy to persist the upgrade. The original file stays unchanged.'
})
export function buildProfile(g){
 const profile=g.profiles20?.find(p=>p.name===g.active20)
 if(!profile)return g
 const data=structuredClone(g)
 for(const scene of [data,...(data.levels||[])]){
  scene.detailPreset=profile.quality;scene.cam=profile.camera
  if(profile.release){
   delete scene.windows20
   for(const k of ['bench','regression','repeatRun','memory','timing','dumps'])if(scene.runtime19)scene.runtime19[k]=false
  }
  delete scene.profiles20;delete scene.project20
 }
 return data
}
tool('Build profiles',({g,panel,q,commit,say})=>{
 panel.innerHTML=`<p>Active profile applies on game export. Project settings stay unchanged.</p>
 <select id="profiles20"></select><label>Name<input id="profileName" value="Release"></label>
 <label>Quality<select id="quality20"><option>Economy</option><option>Balanced</option><option>High</option><option>Adaptive</option></select></label>
 <label>Camera<select id="camera20"><option>Third person</option><option>First person</option><option>Overhead</option></select></label>
 <label><input checked type="checkbox" id="release20">Exclude dashboards and profiling tests</label>
 <button id="use20">Save and activate</button><button id="disable20">Use project settings</button>`
 const sel=q('#profiles20')
 function refresh(){
  sel.replaceChildren(new Option('New profile',''))
  for(const p of g.profiles20||[])sel.add(new Option(p.name,p.name))
  sel.value=g.active20||'';sel.onchange()
 }
 sel.onchange=()=>{
  const p=g.profiles20?.find(p=>p.name===sel.value)
  q('#profileName').value=p?.name||'Release';q('#quality20').value=p?.quality||'Economy';q('#camera20').value=p?.camera||'Third person';q('#release20').checked=p?.release??true
 }
 refresh()
 q('#disable20').onclick=()=>{commit(()=>delete g.active20);refresh();say('Project settings')}
 q('#use20').onclick=()=>{
  const name=q('#profileName').value.trim()
  if(!name)return say('Name required')
  const p={name,quality:q('#quality20').value,camera:q('#camera20').value,release:q('#release20').checked}
  commit(()=>{g.profiles20=[...(g.profiles20||[]).filter(a=>a.name!==name),p];g.active20=name})
  refresh();say('Active '+name)
 }
})
let pending,active
export function runTest(dt,keys){active?.(dt,keys)}
const course20=[
 {seconds:1.5,keys:['KeyW'],metric:'speed',min:1},
 {seconds:.5,keys:['KeyW','KeyD'],metric:'rpm',min:10},
 {seconds:.5,keys:[],metric:'damage',max:100}
]
tool('Game tests',({g,panel,q,say,d,commit,start})=>{
 panel.innerHTML=`<p>Each step holds driving keys, then checks one metric against min and/or max. Speed uses m/s. Metrics include speed, rpm, damage, score and time. Disable Runtime benchmarks before running.</p>
 <textarea id="course20"></textarea><button id="test20">Save and run</button>`
 const source=q('#course20')
 source.value=JSON.stringify(g.tests20||course20,null,2)
 q('#test20').onclick=()=>{
  try{
   if(g.runtime19?.bench||g.runtime19?.regression||g.runtime19?.repeatRun)throw Error('Disable Runtime benchmarks and replay first')
   const steps=JSON.parse(source.value)
   if(!Array.isArray(steps)||!steps.length||!steps.every(s=>Number.isFinite(s.seconds)&&s.seconds>0&&s.seconds<=300&&s.keys.every(k=>['KeyW','KeyS','KeyA','KeyD','Space','KeyE'].includes(k))&&signals.includes(s.metric)&&(s.min!=null||s.max!=null)&&[s.min,s.max].every(n=>n==null||Number.isFinite(n))))throw Error('Check steps, metrics and limits')
   commit(()=>g.tests20=steps);d.close();pending=steps
   try{start()}finally{pending=null}
  }catch(err){say(err.message)}
 }
})
live.push(api=>{
 if(!pending)return
 const steps=pending,results=[],box=document.createElement('section')
 box.id='results20';box.style.cssText='position:fixed;top:90px;left:20px;z-index:50;background:#142433;padding:12px;color:#aceed8;white-space:pre-line;max-height:55vh;overflow:auto'
 document.body.append(box)
 let index=0,time=0,held
 function release(){if(held)for(const k of steps[index]?.keys||[])held[k]=false}
 active=(dt,keys)=>{
  held=keys
  if(time+1e-8>=steps[index].seconds){
   const s=steps[index],value=api.read()[s.metric]
   const pass=Number.isFinite(value)&&value>=(s.min??-Infinity)&&value<=(s.max??Infinity)
   results.push({...s,value,pass});release();time=0;index++
   if(index===steps.length){
    active=null
    box.textContent=(results.every(r=>r.pass)?'PASS':'FAIL')+' · '+index+' steps\n'+results.map(r=>(r.pass?'✓ ':'✗ ')+r.metric+' '+Number(r.value).toFixed(2)).join('\n')+'\n'
    const b=document.createElement('button');b.textContent='Save report';b.onclick=()=>save('game-tests.json',JSON.stringify(results,null,2));box.append(b);return
   }
  }
  if(!time)box.textContent='Running '+(index+1)+' / '+steps.length
  for(const k of steps[index].keys)keys[k]=true
  time+=dt
 }
 return ()=>{release();active=null;box.remove()}
})
function card(host,c){
 host.style.background=c.bg;host.style.color=c.fg
 host.style.textAlign=c.align
 host.replaceChildren()
 if(c.logo&&/^data:image\/(png|jpeg|webp);base64,/.test(c.logo)){
  const img=document.createElement('img');img.src=c.logo;img.style.maxWidth='50%';img.style.maxHeight='25vh';host.append(img)
 }
 for(const [tag,text] of [['h1',c.title],['p',c.tip]]){
  const el=document.createElement(tag);el.textContent=text;el.style.color='inherit';host.append(el)
 }
 const button=document.createElement('button')
 button.textContent='Loading…';button.disabled=true;button.style.background=c.fg;button.style.color=c.bg
 host.append(button)
 return button
}
export function loading(g){
 if(!g.loading20)return
 const layer=document.createElement('section')
 layer.id='loading20';layer.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;justify-content:center;padding:10vw;align-items:stretch'
 document.body.append(layer)
 const b=card(layer,g.loading20)
 return ()=>new Promise(resolve=>{
  b.disabled=false;b.textContent=g.loading20.label||'Drive'
  b.onclick=()=>{layer.remove();resolve()}
 })
}
tool('Loading screen',({panel,g,q,commit,say})=>{
 const c={bg:'#102735',fg:'#91f0cd',align:'center',title:g.title,tip:'WASD to drive · R to reset',label:'Drive',...g.loading20}
 panel.innerHTML='<div id="preview20" style="padding:16px"></div>'
 const preview=()=>card(q('#preview20'),c)
 for(const k of ['title','tip','label','bg','fg','align']){
  const label=document.createElement('label'),input=document.createElement(k==='align'?'select':'input')
  if(k==='align')for(const a of ['left','center','right'])input.add(new Option(a,a))
  else input.type=['bg','fg'].includes(k)?'color':'text'
  input.value=c[k];input.id='load20'+k;input.oninput=()=>{c[k]=input.value;preview()}
  label.append(k+' ',input);panel.append(label)
 }
 const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp'
 file.onchange=()=>{
  const f=file.files[0]
  if(!f||f.size>2000000)return say('Choose a PNG, JPEG or WebP under 2 MB')
  const reader=new FileReader();reader.onload=()=>{c.logo=reader.result;preview()};reader.readAsDataURL(f)
 }
 panel.append(file)
 for(const [name,fn] of [['Remove logo',()=>{delete c.logo;preview()}],['Save screen',()=>{commit(()=>g.loading20={...c});say('Screen saved')}],['Disable',()=>{commit(()=>delete g.loading20);say('Disabled')}]]){
  const b=document.createElement('button');b.textContent=name;b.onclick=fn;panel.append(b)
 }
 preview()
})
// tools
export function start(api){
 const cleanup=[]
 for(const fn of live){const stop=fn(api);if(stop)cleanup.push(stop)}
 return ()=>cleanup.reverse().forEach(fn=>fn())
}
