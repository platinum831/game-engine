import {zipSync,unzipSync,strToU8,strFromU8} from './package/examples/jsm/libs/fflate.module.js'
const tools=[],systems=[]
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
function download(name,bytes){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([bytes]));a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function button(parent,id,label,fn){
 const b=document.createElement('button')
 b.id=id;b.textContent=label;b.type='button';b.onclick=fn;parent.append(b);return b
}
export function edit(api){
 const d=document.createElement('dialog')
 d.id='studio29'
 d.innerHTML=`<style>
 #studio29{width:min(960px,94vw);max-height:90vh;overflow:auto;background:#0d1d2c;color:#e2f3ff;border:1px solid #476675;border-radius:12px;padding:18px}
 #studio29 header,#studio29 footer{position:sticky;display:flex;align-items:center;gap:8px;background:#0d1d2c;padding:8px;z-index:3;height:auto;inset:auto}
 #studio29 header{top:-18px}#studio29 footer{bottom:-18px}
 #studio29 section{margin:10px 0;padding:12px;background:#192e3e;border-radius:8px}
 #studio29 button,#dev29 button{margin:3px;padding:6px 10px}
 #studio29 textarea,#dev29 textarea{display:block;box-sizing:border-box;width:100%;min-height:180px;white-space:pre;tab-size:4;background:#091521;color:#c8f6e5;font:14px/1.5 Consolas,monospace;padding:10px}
 #studio29 input,#studio29 select{width:auto;max-width:100%}
 #studio29 label{display:inline-flex;align-items:center;gap:6px;margin:4px}
 #studio29 output{color:#ffcf84;overflow-wrap:anywhere}
 </style><header><strong>Developer studio</strong><label><input type="checkbox" id="enable29"> Driving tools</label><output></output></header>
 <main><section><b>C# · Relay plugin</b><p>Compile the .cs file with Relay Builder. Browser preview supports simple Tick conditions and message assignments.</p><textarea spellcheck="false" id="source29"></textarea><div id="errors29"></div><details open><summary>Highlighted source</summary><pre id="syntax29" style="overflow:auto;max-height:160px"></pre></details><div id="suggest29"></div><button id="cs29">Export .cs</button> <input type="file" accept=".cs" id="loadCS29"></section><section><label>Breakpoint lines <input id="line29" placeholder="4, 7, 9"></label>Separate line numbers with commas. Use 0 to disable.</section><section><b>Visual driving graph</b><p>Connect each condition to a numbered action. Reuse actions across conditions.</p><button id="condition29">Add condition</button><button id="effect29">Add action</button><div id="graph29" style="display:flex;justify-content:space-between;gap:12px"><div id="from29"></div><div id="to29"></div></div></section><section><b>Vehicle rules</b><p>Use one rule per line in the C# source. Prefix rules with // @drive. Speed is m/s. Values for Throttle range from -1 to 1.</p><button id="example29">Insert cruise example</button></section><section>Physics rules accept Torque (0–3×), Grip (0.2–2×) and Downforce (0–8000 N). <button id="physicsRule29">Insert physics example</button></section><section><b>Mod workshop</b><p>Create a tuning mod with the current driving rules. Physics multipliers stack across enabled mods.</p><label>Mod ID <input id="modId29" value="my-tune" maxlength="52"></label><label>Torque <input id="boost29" type="number" value="1.15" min=".1" max="3" step=".05"></label><label>Requires IDs <input id="requires29" placeholder="base, wheels"></label><button id="audit29">Check compatibility</button><button id="pack29">Export enabled ZIP</button><label>Load ZIP<input type="file" id="zip29" accept=".zip"></label><!-- manifest --><button id="create29">Create mod</button><label>Load mod JSON<input type="file" id="modFile29" accept=".json"></label><div id="library29"></div></section><section><b>Content import</b><p>Use trusted Relay JSON files. Enabled content replaces the active player rig or map at Play. Stop to return to the original scene.</p><label>Vehicle or project <input type="file" id="vehicle29" accept=".json"></label><label>Map project <input type="file" id="map29" accept=".json"></label></section><section><b>Plugin marketplace · free driving plugins</b><p>Browse the bundled catalog or load an API 1 catalog from a trusted HTTPS URL with CORS enabled.</p><input type="url" value="https://raw.githubusercontent.com/platinum831/game-engine/main/plugins/catalog.json" placeholder="Catalog URL" id="catalog29"><button id="fetch29">Load catalog</button><input type="search" id="search29" placeholder="Find plugins"><div id="market29"></div></section><!-- fields --></main>
 <footer><button id="apply29">Apply to project</button><button id="cancel29">Cancel</button></footer>`
 const q=id=>d.querySelector('#'+id),cfg=structuredClone(api.g.studio29||{})
 q('enable29').checked=cfg.enabled??true
 const save=[],note=s=>d.querySelector('output').textContent=s
 const action=(id,fn)=>q(id).onclick=async()=>{try{await fn()}catch(e){note(e.message)}}
 const ctx={...api,d,cfg,q,note,action,save}
 for(const tool of tools)tool(ctx)
 action('apply29',async()=>{
  cfg.enabled=q('enable29').checked
  for(const fn of save)await fn()
  await api.apply(cfg,ctx)
  d.close()
 })
 q('cancel29').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 d.onkeydown=e=>e.stopPropagation()
 document.body.append(d);d.showModal()
}
let session
export function close(){
 if(!session)return
 for(const fn of session.cleanup)fn()
 session.panel.remove();session=null
}
export function start(api){
 close()
 const cfg=api.g.studio29
 if(!cfg?.enabled)return
 const panel=document.createElement('details')
 panel.id='dev29';panel.open=true
 panel.style.cssText='position:fixed;right:12px;top:14%;max-height:68vh;overflow:auto;width:min(375px,85vw);padding:12px;border-top:3px solid #78e7bf;background:#0c1e2ff5;color:white;z-index:95;font:13px/1.6 system-ui'
 panel.innerHTML='<summary style="cursor:pointer">Developer · 29</summary><div style="white-space:pre-wrap"></div>'
 document.body.append(panel)
 const w=session={...api,cfg,panel,stats:{},cleanup:[],time:0,next:0,paused:false,
 action:(id,label,fn)=>button(panel,id,label,()=>{fn();render(w)})}
 for(const m of systems)m.init?.(w)
 render(w)
}
function render(w){w.panel.querySelector('div').textContent=Object.values(w.stats).filter(Boolean).join('\n')}
export function paused(){return session?.paused}
export function tick(dt){
 const w=session
 if(!w||w.paused)return
 w.dt=dt;w.time+=dt;w.s=w.driver()
 for(const m of systems){m.tick?.(w);if(w.paused)break}
 if(w.single&&!w.paused){w.single=false;w.stepping=true;w.paused=true;w.stats.debug='Stepped · '+inspect(state(w))}
 if(w.paused||w.time>=w.next){w.next=w.time+.08;render(w)}
}
const template=`using Relay;
public class Drive : Plugin {
    public override void Tick(State s, Output output) {
        if (s.time < 10) output.message = "Ready";
    }
}`
tools.push(({q,cfg,g,save,action,note})=>{
 const src=q('source29')
 src.value=g.csSource??cfg.source??template
 action('cs29',()=>download('Drive.cs',src.value))
 q('loadCS29').onchange=async e=>{
  const file=e.target.files[0]
  if(file){src.value=await file.text();src.dispatchEvent(new Event('input'));note('Loaded '+file.name)}
 }
 save.push(()=>cfg.source=src.value)
})
function state(w){
 const p=w.player().position
 return {time:w.time,dt:w.dt,x:p.x,y:p.y,z:p.z,score:w.score(),damage:w.s?.damage||0,speed:w.s?.speed||0}
}
function condition(s,key,op,n){
 const v=s[key]
 return !key||({'<':v<n,'>':v>n,'<=':v<=n,'>=':v>=n,'==':v===n,'!=':v!==n})[op]
}
function compile(src){
 const rules=[]
 for(const [i,line] of src.split('\n').entries()){
  const m=line.trim().match(/^(?:if\s*\(\s*s\.(time|dt|x|y|z|damage|score)\s*(<=|>=|==|!=|<|>)\s*(-?\d+(?:\.\d+)?)\s*\)\s*)?output\.message\s*=\s*"([^"]*)"\s*;$/)
  if(m)rules.push({line:i+1,key:m[1],op:m[2],n:+m[3],text:m[4]})
 }
 for(const [i,line] of src.split('\n').entries()){
  const m=line.trim().match(/^\/\/\s*@drive\s+(speed|time|damage|score)\s*(<=|>=|==|!=|<|>)\s*(-?\d+(?:\.\d+)?)\s*=>\s*(Throttle|Brake|Message|Torque|Grip|Downforce)\s+(.+)$/)
  if(m)rules.push({line:i+1,key:m[1],op:m[2],n:+m[3],action:m[4],value:m[5]})
 }
 return rules
}
systems.push({
 init(w){w.rules=compile(w.cfg.source||'');w.stats.script='Browser preview · '+w.rules.length+' rules'},
 tick(w){
  const s=state(w)
  for(const r of w.rules)if(!r.action&&condition(s,r.key,r.op,r.n)){
   if(breaks(w,r)){
    w.hit=r;w.paused=true
    w.stats.debug='Break line '+r.line+' · '+inspect(s)
    return
   }
   w.stats.message=r.text
  }
 }
})
tools.push(({q})=>{
 const src=q('source29'),box=q('suggest29')
 function suggest(){
  box.replaceChildren()
  const before=src.value.slice(0,src.selectionStart)
  const prefix=before.match(/[\w.]+$/)?.[0]
  if(!prefix)return
  const words=['using','public','class','override','void','return','if','else','bool','double','string','Plugin','State','Output','Tick',
   ...'dt time x y z score damage level'.split(' ').map(k=>'s.'+k),
   ...'message item points next win'.split(' ').map(k=>'output.'+k),
   ...Array.from(before.matchAll(/\b(?:var|int|bool|double|string)\s+(\w+)/g),m=>m[1])]
  for(const word of new Set(words))if(word.startsWith(prefix)&&word!==prefix){
   button(box,'hint29_'+box.children.length,word,()=>{
    src.setRangeText(word.slice(prefix.length),src.selectionStart,src.selectionEnd,'end')
    src.focus();src.dispatchEvent(new Event('input'))
   })
  }
 }
 for(const ev of ['input','click','select'])src.addEventListener(ev,suggest)
 src.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&box.firstChild){e.preventDefault();box.firstChild.click()}
 })
})
function breaks(w,r){
 return String(w.breakLine).split(',').map(Number).includes(r.line)&&!w.hits.has(r.line)
}
function inspect(s){return 't '+s.time.toFixed(3)+' · speed '+s.speed.toFixed(2)+' · score '+s.score+' · damage '+s.damage.toFixed(3)}
tools.push(({q,cfg,save})=>{
 q('line29').value=cfg.line||0
 save.push(()=>{
  const text=q('line29').value.trim()
  if(text&&!/^\d+(,\s*\d+)*$/.test(text))throw Error('Enter comma-separated line numbers')
  cfg.line=text
 })
})
systems.push({
 init(w){
  w.breakLine=w.cfg.line;w.hits=new Set()
  w.action('pause29','Pause',()=>{w.paused=true;w.stats.debug='Paused · '+inspect(state(w))})
  w.action('step29','Step',()=>{
   if(!w.paused)return
   if(w.hit){w.hits.add(w.hit.line);if(!w.hit.action)w.stats.message=w.hit.text;w.hit=null}
   w.single=true;w.paused=false
  })
  w.action('resume29','Continue',()=>{
   if(w.hit){w.hits.add(w.hit.line);if(!w.hit.action)w.stats.message=w.hit.text;w.hit=null}
   w.single=w.paused=false;w.stats.debug='Running'
  })
  w.action('arm29','Rearm',()=>{w.hit=null;w.hits.clear()})
  w.action('watch29','Watch',()=>{w.watch=!w.watch;w.stats.watch=w.watch?inspect(state(w)):''})
 },
 tick(w){if(w.watch)w.stats.watch=inspect(state(w))}
})
export function stepping(){const result=session?.stepping;if(session)session.stepping=false;return result}
function diagnostics(src){
 const errors=[],stack=[]
 src.split('\n').forEach((line,i)=>{
  const text=line.replace(/"(?:\\.|[^"\\])*"/g,'""').split('//')[0]
  const report=msg=>errors.push('Line '+(i+1)+' · '+msg)
  if(text.replace(/""/g,'').includes('"'))report('Unclosed string')
  for(const ch of text){
   if('{(['.includes(ch))stack.push({ch,i})
   if('})]'.includes(ch)&&stack.pop()?.ch!=='{(['['})]'.indexOf(ch)])report('Unmatched '+ch)
  }
  if(/output\.\w+\s*=/.test(text)&&!/[;} ]$/.test(text.trim()))report('Expected ;')
  for(const m of text.matchAll(/output\.(\w+)/g))if(!['item','message','points','next','win'].includes(m[1]))report('Unknown output '+m[1])
 })
 for(const {ch,i} of stack)errors.push('Line '+(i+1)+' · Unclosed '+ch)
 return errors
}
tools.push(({q})=>{
 const src=q('source29'),pre=q('syntax29')
 function paint(){
  const errors=diagnostics(src.value)
  q('errors29').textContent=errors.join(' / ')||'Syntax checks passed'
  q('errors29').style.color=errors.length?'#ffab8b':'#89efc1'
  pre.replaceChildren()
  src.value.split('\n').forEach((line,i)=>{
   pre.append((i+1)+'  ')
   for(const word of line.split(/(\/\/.*|"(?:\\.|[^"\\])*"|\b(?:using|public|class|void|override|if|return|else|double|int|bool|true|false|[0-9]+)\b)/)){
    const span=document.createElement('span');span.textContent=word
    span.style.color=word.startsWith('//')?'#8abb9c':word.startsWith('"')?'#ffcf82':/^(using|public|class|void|override|if|return|else|double|int|bool|true|false|[0-9]+)$/.test(word)?'#adadff':'#e1efff'
    pre.append(span)
   }
   pre.append('\n')
  })
 }
 src.addEventListener('input',paint);paint()
})
systems.push({
 init(w){
  const box=document.createElement('details'),label=document.createElement('summary')
  label.textContent='Live source';box.id='editLive29';box.append(label)
  const src=document.createElement('textarea')
  src.id='liveSource29';src.value=w.cfg.source||''
  src.style.cssText='width:96%;height:180px;background:#091521;color:white;font:13px monospace'
  src.onkeydown=e=>e.stopPropagation()
  box.append(src);w.panel.append(box)
  button(box,'reload29','Reload preview',()=>{
   const errors=diagnostics(src.value),rules=compile(src.value)
   if(src.value.split('\n').some((line,i)=>line.trim().startsWith('// @drive')&&!rules.some(r=>r.line===i+1)))errors.push('Invalid driving directive')
   if(errors.length||!rules.length){w.stats.reload='Rejected · '+(errors[0]||'No preview rules');render(w);return}
   w.rules=rules;w.hit=null;w.hits.clear();w.stats.message=''
   w.stats.script='Browser preview · '+rules.length+' rules';w.stats.reload='Reloaded at '+w.time.toFixed(2)+' s'
   render(w)
  })
 }
})
tools.push(({cfg,q,action})=>{
 const graph=cfg.graph??={events:[],effects:[]}
 function draw(){
  for(const [id,items,kind] of [['from29',graph.events,'event'],['to29',graph.effects,'effect']]){
   const box=q(id);box.replaceChildren()
   items.forEach((node,i)=>{
    const card=document.createElement('div')
    card.style.cssText='padding:10px;background:#102136;border:1px solid #569d9f;border-radius:8px;margin:4px 0'
    const select=document.createElement('select')
    const choices=kind==='event'?['speed','time','damage','score']:['Message','Brake','Throttle']
    for(const key of choices)select.add(new Option(key,key))
    select.value=node.key;select.onchange=()=>node.key=select.value
    const value=document.createElement('input');value.style.width='95px';value.value=node.value
    value.oninput=()=>node.value=value.value
    if(kind==='event'){
     const wire=document.createElement('select')
     for(const effect of graph.effects)wire.add(new Option('#'+effect.id,effect.id))
     wire.value=node.to;wire.onchange=()=>node.to=+wire.value
     card.append(select,' > ',value,' → ',wire)
    }else card.append('#'+node.id+' ',select,value)
    button(card,'remove'+kind+i,'×',()=>{items.splice(i,1);draw()})
    box.append(card)
   })
  }
 }
 action('effect29',()=>{graph.effects.push({id:Math.max(0,...graph.effects.map(e=>e.id))+1,key:'Message',value:'Moving'});draw()})
 action('condition29',()=>{graph.events.push({key:'speed',value:'0.25',to:graph.effects[0]?.id||1});draw()})
 draw()
})
function effect(w,key,value){
 if(key==='Torque')w.torque=clamp(+value||0,0,3)
 if(key==='Grip')w.grip=clamp(+value||0,.2,2)
 if(key==='Downforce')w.down=clamp(+value||0,0,8000)
 if(key==='Message')w.stats.graph=String(value)
 if(key==='Brake')w.brake=true
 if(key==='Throttle')w.gas=clamp(+value||0,-1,1)
}
systems.push({
 tick(w){
  const g=w.cfg.graph,s=state(w)
  w.brake=false;w.gas=null;w.grip=w.torque=1;w.down=0;w.stats.graph=''
  for(const node of g?.events||[]){
   const output=g.effects.find(e=>e.id===node.to)
   if(output&&s[node.key]>Number(node.value))effect(w,output.key,output.value)
  }
 }
})
export function control(s){
 if(session?.gas!=null)s.gas=session.gas
 if(session?.brake)s.braking=true
}
function appendRule(q,text){
 const src=q('source29')
 src.value+='\n'+text;src.dispatchEvent(new Event('input'))
}
tools.push(({q,action})=>action('example29',()=>appendRule(q,'// @drive speed < 6 => Throttle 0.75\n// @drive speed > 7 => Brake 1')))
systems.push({
 tick(w){
  const s=state(w)
  w.stats.behavior=''
  for(const r of w.rules)if(r.action&&condition(s,r.key,r.op,r.n)){
   if(breaks(w,r)){
    w.hit=r;w.paused=true;w.stats.debug='Break line '+r.line+' · '+r.action+' · '+inspect(s);return
   }
   effect(w,r.action,r.value)
   w.stats.behavior=r.action+' '+r.value
  }
 }
})
export function torque(){return session?.torque??1}
export function grip(){return session?.grip??1}
tools.push(({q,action})=>action('physicsRule29',()=>appendRule(q,'// @drive time > 0 => Torque 1.2\n// @drive time > 0 => Grip 1.1\n// @drive speed > 0.2 => Downforce 500')))
systems.push({
 tick(w){
  if(!w.s)return
  if(w.down)for(const u of w.s.nodes)if(u.active)u.v.addScaledVector(w.s.up,-w.dt*w.down/w.s.mass)
  applyTunes(w)
  w.stats.physics='Torque ×'+w.torque+' · grip ×'+w.grip+' · '+w.down+' N'
 }
})
function manifest(id,kind,props){
 if(!/^[a-z0-9][a-z0-9._-]{0,51}$/i.test(id))throw Error('Use letters, numbers, dots, underscores or dashes')
 return {format:'relay-mod',api:1,id,kind,enabled:true,version:1,requires:[],...props}
}
function install(ctx,m){
 if(ctx.mods.some(t=>t.id===m.id))throw Error('Already installed '+m.id)
 ctx.mods.push(m);ctx.list();ctx.note('Installed '+m.id)
}
function active(cfg){
 const items=cfg?.mods||[]
 const byId=new Map(items.map(m=>[m.id,m])),order=[],seen=new Set(),pending=new Set()
 const visit=m=>{
  if(seen.has(m.id))return
  if(pending.has(m.id))throw Error('Circular dependency '+m.id)
  pending.add(m.id)
  for(const id of m.requires){
   const dependency=byId.get(id)
   if(!dependency?.enabled)throw Error(m.id+' needs '+id)
   visit(dependency)
  }
  pending.delete(m.id);seen.add(m.id);order.push(m)
 }
 for(const m of items)if(m.enabled)visit(m)
 return order
}
function applyTunes(w){
 const mods=w.installed??=active(w.cfg)
 for(const m of mods)if(m.kind==='tune'){
  w.torque=clamp(w.torque*m.torque,0,3)
  for(const rule of m.rules||[])if(condition(state(w),rule.key,rule.op,rule.n))effect(w,rule.action,rule.value)
 }
 w.stats.mods='Mods · '+(mods.map(m=>m.id).join(', ')||'none')
}
tools.push(ctx=>{
 const {q,cfg,action}=ctx
 ctx.mods=cfg.mods??=[]
 ctx.list=()=>{
  const box=q('library29');box.replaceChildren()
  for(const m of ctx.mods){
   const row=document.createElement('div')
   row.style.cssText='padding:6px;border-bottom:1px solid #466070'
   row.append(m.id+' · '+m.kind+' v'+m.version+' ')
   button(row,'toggle_'+m.id,m.enabled?'Disable':'Enable',()=>{m.enabled=!m.enabled;ctx.list()})
   button(row,'remove_'+m.id,'Remove',()=>{ctx.mods.splice(ctx.mods.indexOf(m),1);ctx.list()})
   button(row,'save_'+m.id,'Save JSON',()=>download(m.id+'.json',JSON.stringify(m)))
   if(m.requires.length)row.append(' needs '+m.requires.join(', '))
   // mod controls
   box.append(row)
  }
 }
 action('create29',()=>{
  const torque=+q('boost29').value
  if(!(torque>=.1&&torque<=3))throw Error('Torque range 0.1 to 3')
  const mod=manifest(q('modId29').value.trim(),'tune',{torque,rules:compile(q('source29').value).filter(r=>r.action)})
  mod.requires=[...new Set(q('requires29').value.split(',').map(v=>v.trim()).filter(Boolean))]
  install(ctx,mod)
 })
 ctx.list()
})
function validateMod(m){
 if(m?.api!==1)throw Error('Incompatible API · requires Relay mod API 1')
 if(!m||m.format!=='relay-mod'||m.api!==1||typeof m.id!=='string'||m.version!==1||!Array.isArray(m.requires))throw Error('Unsupported mod manifest')
 manifest(m.id,m.kind,{})
 if(m.kind==='tune'){
  if(!Number.isFinite(m.torque)||m.torque<.1||m.torque>3||!Array.isArray(m.rules))throw Error('Invalid tune')
  for(const r of m.rules)if(!r||!['Message','Throttle','Brake','Torque','Grip','Downforce'].includes(r.action)||typeof r.value!=='string')throw Error('Unknown driving rule')
  return
 }
 if(m.kind==='vehicle'&&m.rig)return
 if(m.kind==='map'&&m.scene)return
 // mod kinds
 throw Error('Unsupported mod type')
}
function upload(ctx,id,fn){
 const input=ctx.q(id)
 input.onchange=async()=>{
  const file=input.files[0]
  try{
   if(!file)return
   if(file.size>32000000)throw Error('Maximum size 32 MB')
   await fn(file)
  }catch(e){ctx.note(e.message)}finally{input.value=''}
 }
}
tools.push(ctx=>upload(ctx,'modFile29',async file=>{
 const m=JSON.parse(await file.text());validateMod(m);install(ctx,m)
}))
function content(ctx,kind,data){
 const id=kind+'-'+(ctx.mods.length+1)
 install(ctx,manifest(id,kind,data))
}
function selected(cfg,kind){return active(cfg).filter(m=>m.kind===kind).at(-1)}
export async function assets(data,rigCheck,prepare){
 const cfg=data.studio29
 if(!cfg?.enabled)return
 const list=active(cfg)
 if(new Set(cfg.mods?.map(m=>m.id)).size!==(cfg.mods?.length||0))throw Error('Duplicate mod ID')
 for(const kind of ['vehicle','map'])if(list.filter(m=>m.kind===kind).length>1)throw Error('Enable only one '+kind)
 for(const m of list){
  validateMod(m)
  if(m.kind==='vehicle'){
   rigCheck(m.rig)
   if(m.rig.binding)throw Error('Import an unbound vehicle rig')
  }
  if(m.kind==='map'){
   if(m.scene.studio29||m.scene.levels||!m.scene.objects?.some(o=>o.role==='Player'&&o.rig))throw Error('Expected a single map with a player rig')
   await prepare(m.scene)
  }
 }
}
export function mount(g){
 if(!g.studio29?.enabled)return false
 const car=selected(g.studio29,'vehicle')
 let changed=false
 const map=selected(g.studio29,'map')
 if(map){
  const {studio29,levels,current,publish24}=g
  for(const k of Object.keys(g))delete g[k]
  Object.assign(g,structuredClone(map.scene),{studio29,levels,current,publish24})
  changed=true
 }
 if(car){
  const i=g.objects.findIndex(o=>o.role==='Player')
  const p=g.objects[i]
  if(p?.rig){
   g.objects=g.objects.slice()
   g.objects[i]={...p,rig:structuredClone(car.rig),damage27:null}
   changed=true
  }
 }
 return changed
}
tools.push(ctx=>{
 upload(ctx,'vehicle29',async file=>{
  const data=JSON.parse(await file.text()),rig=data.rig||data.objects?.find(o=>o.role==='Player')?.rig||data
  ctx.rigCheck(rig)
  content(ctx,'vehicle',{rig})
 })
 ctx.save.push(async()=>{
  await assets({studio29:ctx.cfg},ctx.rigCheck,ctx.prepare)
  if(selected(ctx.cfg,'vehicle')&&!ctx.g.objects.some(o=>o.role==='Player'&&o.rig))throw Error('Choose a soft-body player first')
 })
})
systems.push({tick(w){if(w.s)w.stats.car='Rig · '+w.s.def.name}})
tools.push(ctx=>upload(ctx,'map29',async file=>{
 const scene=JSON.parse(await file.text())
 for(const k of ['studio29','levels','current','publish24','csSource','__proto__'])delete scene[k]
 await ctx.prepare(scene)
 content(ctx,'map',{scene})
}))
systems.push({init(w){w.stats.map='Map · '+w.g.title}})
tools.push(ctx=>ctx.save.unshift(()=>{active(ctx.cfg)}))
tools.push(ctx=>ctx.action('audit29',async()=>{
 await assets({studio29:{...ctx.cfg,enabled:true}},ctx.rigCheck,ctx.prepare)
 ctx.note(active(ctx.cfg).length+' compatible · API 1')
}))
tools.push(ctx=>{
 const {q,action}=ctx
 const entries=[
  manifest('hill-climb','tune',{torque:1.35,rules:[]}),
  manifest('eco-drive','tune',{torque:.75,rules:[]}),
  manifest('launch-assist','tune',{torque:1,rules:compile('// @drive speed < 3 => Grip 1.45')})
 ]
 function draw(){
  const box=q('market29');box.replaceChildren()
  for(const m of entries)if(m.id.toLowerCase().includes(q('search29').value.toLowerCase())){
   const row=document.createElement('div')
   row.append(m.id+' · v'+m.version+' · torque ×'+m.torque+' · '+m.rules.length+' rules ')
   button(row,'install_'+m.id,'Install',()=>{
    try{install(ctx,structuredClone(m))}catch(e){ctx.note(e.message)}
   })
   box.append(row)
  }
 }
 q('search29').oninput=draw
 action('fetch29',async()=>{
  const url=new URL(q('catalog29').value)
  if(url.protocol!=='https:')throw Error('HTTPS required')
  const response=await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(7000)})
  if(!response.ok)throw Error('Catalog unavailable')
  const items=await response.json()
  if(!Array.isArray(items)||items.length>100)throw Error('Invalid catalog')
  for(const m of items){
   validateMod(m)
   if(m.kind!=='tune'||entries.some(e=>e.id===m.id))throw Error('Expected unique tuning plugins')
  }
  if(new Set(items.map(m=>m.id)).size!==items.length)throw Error('Duplicate catalog IDs')
  entries.push(...items);draw();ctx.note('Catalog loaded')
 })
 draw()
})
tools.push(ctx=>{
 ctx.action('pack29',async()=>{
  await assets({studio29:{...ctx.cfg,enabled:true}},ctx.rigCheck,ctx.prepare)
  const mods=active(ctx.cfg)
  if(!mods.length)throw Error('Enable a mod first')
  const data=strToU8(JSON.stringify({format:'relay-modpack-1',mods}))
  if(data.length>30000000)throw Error('Pack exceeds 30 MB')
  download('RelayMods.zip',zipSync({'mods.json':data}))
 })
 upload(ctx,'zip29',async file=>{
  let size=0
  const zip=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{
   if(f.name!=='mods.json')return false
   size+=f.originalSize
   return size<=30000000
  }})
  if(!zip['mods.json'])throw Error('Missing or oversized mod pack')
  const pack=JSON.parse(strFromU8(zip['mods.json']))
  if(pack.format!=='relay-modpack-1'||!Array.isArray(pack.mods)||pack.mods.length>128)throw Error('Unsupported pack')
  for(const m of pack.mods)validateMod(m)
  const mods=[...ctx.mods,...pack.mods]
  await assets({studio29:{mods,enabled:true}},ctx.rigCheck,ctx.prepare)
  ctx.mods.push(...pack.mods);ctx.list();ctx.note('Imported '+pack.mods.length+' mods')
 })
})
systems.push({
 init(w){w.action('inspect29','Inspect rig',()=>w.inspect=!w.inspect)},
 tick(w){
  if(!w.inspect){w.stats.inspector='';return}
  const s=w.s
  if(!s){w.stats.inspector='Select a soft-body rig';return}
  w.stats.inspector='Speed '+(s.speed*3.6).toFixed(1)+' km/h · '+Math.round(s.rpm)+' rpm · gear '+(s.gear+1)+
   '\nNodes '+s.nodes.length+' · beams '+s.beams.length+' · broken '+s.broken.size+
   '\nPeak strain '+(s.beams.reduce((p,b)=>Math.max(p,Math.abs(b.strain||0)),0)*100).toFixed(2)+'%'+
   s.hubs.map((u,i)=>'\nWheel '+(i+1)+' · '+Math.round(u.load||0)+' N · slip '+(u.slip||0).toFixed(2)+' · '+Math.round(u.pressure||0)+' psi').join('')
 }
})
export function profile(delta,update,draw){
 const w=session
 if(!w?.profiling||!(delta>0))return
 const f=w.frames
 f.push([delta,update,draw])
 if(f.length>120)f.shift()
 if(f.length%6&&f.length<120)return
 const mean=i=>f.reduce((a,v)=>a+v[i],0)/f.length
 const sorted=f.map(v=>v[0]).sort((a,b)=>a-b)
 w.stats.profile=(1000/mean(0)).toFixed(1)+' FPS · p95 '+sorted[Math.ceil(.95*f.length)-1].toFixed(1)+' ms\nUpdate '+mean(1).toFixed(2)+' ms · render '+mean(2).toFixed(2)+' ms'
}
systems.push({
 init(w){
  w.action('profile29','Profile',()=>{
   w.profiling=!w.profiling;w.frames=[];w.stats.profile=w.profiling?'Sampling…':''
  })
  w.action('csv29','Frame CSV',()=>download('frames.csv','frame_ms,update_ms,render_ms\n'+(w.frames||[]).map(row=>row.join(',')).join('\n')))
 }
})
function beginTest(w){
 w.paused=w.single=false
 w.hit=null;w.breakLine=0
 w.reset()
 w.trial={time:0,peak:0,stage:'Accelerate',rows:[],result:'Running'}
}
systems.push({
 init(w){
  w.action('driveTest29','Run drive test',()=>beginTest(w))
  w.action('report29','Test report',()=>download('drive-test.json',JSON.stringify(w.trial||{result:'Not run'},null,2)))
 },
 tick(w){
  const t=w.trial
  if(!t||t.result!=='Running')return
  t.time+=w.dt
  const speed=w.s?.speed||0
  t.peak=Math.max(t.peak,speed)
  if(t.stage==='Accelerate'&&speed>=3){t.stage='Brake';t.brakingAt=t.time}
  w.gas=t.stage==='Accelerate'?1:0;w.brake=!w.gas
  if(!t.rows.length||t.time-t.rows.at(-1).seconds>.05)t.rows.push({seconds:t.time,speed,stage:t.stage,damage:w.s?.damage||0})
  if(w.brake&&speed<.45)t.result='PASS'
  if(!w.s||!Number.isFinite(speed)||t.time>10)t.result='FAIL'
  if(t.result!=='Running'){w.gas=null;w.brake=false;w.breakLine=w.cfg.line}
  w.stats.trial='Drive test '+t.result+' · '+t.stage+' · peak '+(3.6*t.peak).toFixed(1)+' km/h'
 }
})
systems.push({
 init(w){
  const history=[],form=document.createElement('form'),input=document.createElement('input'),log=document.createElement('pre')
  input.id='console29';input.placeholder='Console · help';input.autocomplete='off'
  input.style.cssText='display:block;width:95%;padding:7px;background:#061623;color:white'
  log.id='log29';log.style.cssText='white-space:pre-wrap;max-height:120px;overflow:auto'
  form.append(input,log);w.panel.append(form)
  let cursor=0
  input.onkeydown=e=>{
   e.stopPropagation()
   if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor=clamp(cursor+(e.key==='ArrowUp'?-1:1),0,history.length);input.value=history[cursor]||''}
  }
  form.onsubmit=e=>{
   e.preventDefault()
   const command=input.value.trim().toLowerCase()
   if(!command)return
   history.push(command);cursor=history.length;input.value=''
   const commands={pause:'pause29',resume:'resume29',step:'step29',profile:'profile29',inspect:'inspect29',test:'driveTest29'}
   let result='Unknown command · help'
   if(Object.hasOwn(commands,command)){w.panel.querySelector('#'+commands[command]).click();result='OK'}
   if(command==='status')result=inspect(state(w))
   if(command==='reset'){w.reset();result='Vehicle reset'}
   if(command==='help')result='status · inspect · profile · pause · step · resume · test · reset · clear'
   log.textContent=command==='clear'?'':(log.textContent+'\n> '+command+'  '+result).slice(-4000)
   log.scrollTop=log.scrollHeight
  }
 }
})
// extensions
