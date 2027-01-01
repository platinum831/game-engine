import * as T from 'three'
const tools=[], $=id=>document.getElementById(id)
function node(tag,parent,html='',id=''){
 const n=document.createElement(tag);if(id)n.id=id;n.innerHTML=html;parent.append(n);return n
}
function btn(parent,id,label,fn){const b=node('button',parent,label,id);b.onclick=fn;return b}
function panel(id,title,html=''){
 const d=node('dialog',document.body,'<button style="float:right">Close</button><h2>'+title+'</h2>'+html,id)
 d.firstChild.onclick=()=>d.close()
 return d
}
export function mount(api){
 const main=document.querySelector('main'),[left,right]=main.querySelectorAll(':scope>aside')
 const bar=node('nav',document.body,'','work30')
 main.before(bar)
 for(const tool of tools)tool({...api,bar,left,right,main})
}
tools.push(({bar,left,right})=>{
 document.body.classList.add('editor30')
 node('style',document.head,`
 body.editor30{grid-template-rows:54px 42px minmax(0,1fr) 30px;background:#0b1018}
 .editor30 header,#work30{overflow:auto;white-space:nowrap;scrollbar-width:thin}
 #work30{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;background:#121a26;border-bottom:1px solid #334151;padding:4px 12px}
 #work30>*{flex:none} #work30 b{color:#79e8c9;letter-spacing:2px;font-size:11px;margin-right:10px}
 #work30 button{background:#212e40;padding:5px 10px;border-radius:5px}
 #work30 button:hover,.editor30 button:hover{border-color:#72dcca}
 .editor30 main>aside{background:#171f2b;padding:12px}
 .editor30 main h3{color:#9cb3cd}
 .editor30 #play{position:sticky;right:0;background:#79e8c9;color:#0f2130;font-weight:700;z-index:3}
 .editor30 header strong{background:#112339;border-radius:6px;padding:6px}
 #list .row:hover{background:#263447}
 `)
 node('b',bar,'WORKSPACE')
 btn(bar,'wide30','Focus scene',()=>{
 const hide=!left.hidden;left.hidden=right.hidden=hide
 left.parentNode.style.gridTemplateColumns=hide?'1fr':''
 $('wide30').textContent=hide?'Show panels':'Focus scene'
 })
})
tools.push(({bar,left,right,main})=>{
 const layout={swap:false,a:245,b:280}
 const redraw=()=>{
 const {swap,a,b}=layout
 main.style.gridTemplateColumns=left.hidden?'1fr':Math.min(a,innerWidth*.31)+'px minmax(0,1fr) '+Math.min(b,innerWidth*.31)+'px'
 left.style.order=swap?1:-1;right.style.order=swap?-1:1
 }
 main.layout30=layout;main.redraw30=redraw
 btn(bar,'dock30','Swap docks',()=>{layout.swap=!layout.swap;redraw()})
 for(const [i,side] of [left,right].entries()){
 const grip=node('div',document.body,'','grip30'+i)
 grip.title='Drag to resize panel'
 grip.style.cssText='position:fixed;cursor:col-resize;width:7px;z-index:4;touch-action:none'
 const place=()=>{const r=side.getBoundingClientRect();Object.assign(grip.style,{top:r.top+'px',height:r.height+'px',left:((i===+layout.swap?r.right:r.left)-4)+'px'})}
 new ResizeObserver(place).observe(side)
 grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId)
 grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){
 const l=i===+layout.swap;layout[l?'a':'b']=Math.max(180,l?e.clientX:innerWidth-e.clientX);redraw()}}
 grip.onmouseenter=()=>grip.style.background='#75dfcc'
 grip.onmouseleave=()=>grip.style.background=''
 bar.addEventListener('click',()=>requestAnimationFrame(place))
 }
 $('wide30').addEventListener('click',redraw);addEventListener('resize',redraw);redraw()
})
tools.push(()=>{
 const f=$('filter'),s=node('select',f.parentElement,'<option value="">All scene roles</option>','roles30')
 f.after(s);s.style.width='100%'
 const refresh=()=>{for(const line of $('list').children){
 const role=line.dataset.role
 if(role&&![...s.options].some(o=>o.value===role))s.add(new Option(role,role))
 line.style.display=s.value&&s.value!==role?'none':''
 }}
 new MutationObserver(refresh).observe($('list'),{childList:true});s.onchange=refresh;refresh()
})
tools.push(({right})=>{
 const q=node('input',right,'','find30');q.placeholder='Search components…';q.style.width='100%';$('props').before(q)
 const filter=()=>{for(const box of [$('props'),$('world')]){
 for(const field of box.querySelectorAll('label,button,.row')){
 const text=field.textContent+' '+[...field.querySelectorAll('input')].map(i=>({p:'position',r:'rotation',s:'scale'})[i.id[0]]||'').join(' ')
 field.style.display=text.toLowerCase().includes(q.value.trim().toLowerCase())?'':'none'
 }}}
 q.oninput=filter
 for(const box of [$('props'),$('world')])new MutationObserver(filter).observe(box,{childList:true})
})
tools.push(({bar,view,orthoViews})=>{
 const mode=node('select',bar,'<option value="0">Perspective</option><option value="1">Top split</option><option value="2">Top + front</option><option value="3">Quad view</option>','views30')
 $('layoutView').add(new Option('Three views',2))
 mode.onchange=()=>$('layoutView').value=mode.value
 $('layoutView').addEventListener('change',()=>mode.value=$('layoutView').value)
 const split=node('input',bar,'','split30')
 Object.assign(split,{type:'range',min:20,max:55,value:31,title:'Viewport split'})
 split.style.width='70px';split.oninput=()=>view.dataset.split=split.value/100
 for(const {label} of orthoViews)label.ondblclick=()=>{mode.value='0';mode.onchange()}
})
tools.push(({main,bar})=>{
 const slot=node('select',bar,'<option>Model</option><option>Drive</option><option>Level</option>','layout30')
 const key=()=>'relay.layout30.'+slot.value
 function load(){
 const d=JSON.parse(localStorage.getItem(key())||'null')
 if(!d)return
 Object.assign(main.layout30,d.layout);main.redraw30()
 $('views30').value=d.mode;$('views30').onchange()
 $('split30').value=d.split;$('split30').oninput()
 dispatchEvent(new Event('resize'))
 }
 slot.onchange=load
 btn(bar,'store30','Save layout',e=>{
 localStorage.setItem(key(),JSON.stringify({layout:main.layout30,mode:$('views30').value,split:$('split30').value}))
 localStorage.setItem('relay.slot30',slot.value)
 e.target.textContent='Saved ✓';setTimeout(()=>e.target.textContent='Save layout',1200)
 })
 slot.value=localStorage.getItem('relay.slot30')||'Model';load()
})
tools.push(({bar,gizmo})=>{
 btn(bar,'space30','World axes',e=>{
 gizmo.setSpace(gizmo.space==='world'?'local':'world');e.target.textContent=gizmo.space==='world'?'World axes':'Local axes'
 })
 const increments=node('select',bar,'<option value=".5">0.5 m / 15°</option><option value=".01">1 cm / 1°</option><option value=".1">10 cm / 5°</option><option value="1">1 m / 45°</option>','steps30')
 function snap(){if(!$('snap').classList.contains('active'))return
 gizmo.setTranslationSnap(+increments.value);gizmo.setRotationSnap([15,1,5,45][increments.selectedIndex]*Math.PI/180)
 }
 increments.onchange=()=>{if(!$('snap').classList.contains('active'))$('snap').click();snap()}
 $('snap').addEventListener('click',snap)
})
tools.push(({bar,history,playing})=>{
 const d=panel('journal30','Project history','<p>Jump across scene edits. Frame Lab keeps its own history until you apply the vehicle.</p><div></div>')
 const lab=$('lab')
 const frame=btn($('undoRig').parentElement,'journalRig30','History',()=>button.click())
 $('redoRig').after(frame)
 const button=btn(bar,'history30','History',()=>{
 const draft=lab.open
 d.querySelector('h2').textContent=draft?'Frame history':'Project history'
 const box=d.querySelector('div');box.replaceChildren()
 for(const [index,stack] of history().entries()){
 const action=index?'redo':'undo'
 node('h3',box,action+' · '+stack.length)
 stack.slice(-30).reverse().forEach((snapshot,i)=>{
 const b=btn(box,'jump'+action+i,action+' '+(i+1),()=>{
 d.close()
 if(!playing())for(let j=0;j<=i;j++)$(action+(draft?'Rig':'')).click()
 })
 b.textContent+='  ·  '+(draft?snapshot.name+' / '+snapshot.nodes.length+' nodes':snapshot.title+'  /  '+snapshot.objects.length+' objects')
 b.style.display='block'
 })
 }
 d.showModal()
 })
 addEventListener('history30',()=>button.textContent='History · '+history()[0].length)
 addEventListener('keydown',e=>{
 if(playing()||!e.ctrlKey||e.target.matches('input,textarea,select,[contenteditable]'))return
 if(e.code!=='KeyZ'&&e.code!=='KeyY')return
 if(document.querySelector('dialog[open]')&&!lab.open||document.querySelector('dialog[open]:not(#lab)'))return
 e.preventDefault();e.stopImmediatePropagation()
 $((e.code==='KeyY'||e.shiftKey?'redo':'undo')+(lab.open?'Rig':'')).click()
 },true)
})
tools.push(({bar,geo,insert})=>{
 const d=panel('browser30','Shape library','<p>Drag the model to orbit. Insert places a solid four metres along X from the camera target.</p>')
 const choose=node('select',d,'','asset30')
 for(const name of Object.keys(geo))choose.add(new Option(name,name))
 let preview
 btn(bar,'assets30','Assets',()=>{
 d.showModal()
 if(preview)return
 const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(42,2,.01,50)
 r.setSize(440,220);r.setClearColor(0x101722);d.append(r.domElement);r.domElement.style.cssText='position:static;display:block;max-width:100%;height:auto;margin-top:12px'
 camera.position.set(0,.3,2.2);camera.lookAt(0,0,0)
 preview=new T.Mesh(geo.Box,new T.MeshNormalMaterial())
 scene.add(preview);preview.rotation.set(.25,.6,0)
 const render=()=>r.render(scene,camera)
 choose.onchange=()=>{preview.geometry=geo[choose.value];render()}
 r.domElement.onpointermove=e=>{if(e.buttons){preview.rotation.y+=e.movementX*.02;preview.rotation.x+=e.movementY*.02;render()}}
 render()
 })
 btn(d,'insert30','Insert solid',()=>{d.close();insert(choose.value)})
})
tools.push(({view,playing})=>{
 view.addEventListener('dragover',e=>{e.preventDefault();view.style.outline='2px solid #75dfcc'})
 view.addEventListener('dragleave',()=>view.style.outline='')
 view.addEventListener('drop',async e=>{
 e.preventDefault();view.style.outline=''
 for(const file of e.dataTransfer.files){
 if(playing())return
 const ext=file.name.split('.').pop().toLowerCase()
 if(!['glb','json'].includes(ext)){alert('Drop GLB models or Relay JSON projects.');continue}
 if(ext==='json'&&!confirm('Open '+file.name+' as a project?'))continue
 const dt=new DataTransfer();dt.items.add(file)
 const input=$(ext==='json'?'file':'model')
 input.files=dt.files;await input.onchange({target:input})
 }
 })
})
tools.push(({bar})=>{
 const box=$('records'),q=node('input',$('library'),'','projectQuery30')
 q.placeholder='Search local projects…'
 const kind=node('select',$('library'),'<option value="">All saves</option><option value="project">Named projects</option><option value="auto">Recovery snapshots</option>','kind30')
 box.before(q,kind)
 const filter=()=>{for(const row of box.children)row.style.display=(!kind.value||row.dataset.kind===kind.value)&&row.textContent.toLowerCase().includes(q.value.toLowerCase())?'':'none'}
 q.oninput=kind.onchange=filter;new MutationObserver(filter).observe(box,{childList:true})
 btn(bar,'projects30','Projects',()=>{$('projects').click();q.focus()})
})
tools.push(({bar,playing,queueSave,flushSave})=>{
 const cadence=node('select',bar,'<option value="950">Auto · 1s</option><option value="5000">Auto · 5s</option><option value="15000">Auto · 15s</option>','auto30')
 cadence.title='Background save delay after changes'
 cadence.value=localStorage.getItem('relay.auto30')||'950'
 cadence.onchange=()=>{document.body.dataset.save30=cadence.value;localStorage.setItem('relay.auto30',cadence.value)}
 cadence.onchange()
 btn(bar,'snapshot30','Save snapshot',()=>{if(!playing()){queueSave();flushSave()}})
})
tools.push(({bar,library,openEntry})=>{
 const d=panel('restore30','Recover a driving project','<p>Try the newest readable snapshot first. Opening a snapshot can be undone.</p><div></div>')
 const box=d.querySelector('div')
 btn(bar,'recover30','Recovery',async()=>{
 d.showModal();box.textContent='Reading save history…'
 try{
 const rows=(await library('getAll')).filter(x=>x.kind==='auto').sort((a,b)=>b.time-a.time)
 box.textContent=rows.length?'':'No snapshots on this device.'
 for(const row of rows){
 const line=node('p',box)
 const b=btn(line,'','Restore',async()=>{
 try{await openEntry(row);d.close()}catch(e){b.disabled=true;line.append(' · Unreadable · '+e.message)}
 })
 line.append('  '+row.title+' · '+new Date(row.time).toLocaleString())
 }
 }catch(e){box.textContent=e.message}
 })
})
tools.push(({bar,playing})=>{
 const defaults={translate:'KeyW',rotate:'KeyE',scale:'KeyR',focus:'KeyF',snap:'KeyX',grid:'KeyG'}
 const d=panel('keys30','Scene shortcuts','<p>Choose an action, then press a letter. Duplicate assignments swap. Driving keys are separate.</p>')
 let map=JSON.parse(localStorage.getItem('relay.keys30')||'null')||{...defaults}
 const rows=node('div',d)
 function refresh(){
 rows.replaceChildren()
 for(const action of Object.keys(defaults)){
 const b=btn(rows,'bind'+action,action+' · '+map[action].slice(3),()=>{b.textContent='Press a letter…';b.focus()})
 b.onkeydown=e=>{
 if(!/^Key[A-Z]$/.test(e.code))return
 e.preventDefault();e.stopPropagation()
 const other=Object.keys(map).find(k=>map[k]===e.code)
 if(other)map[other]=map[action]
 map[action]=e.code;localStorage.setItem('relay.keys30',JSON.stringify(map));refresh()
 }
 }
 }
 btn(d,'default30','Reset keys',()=>{map={...defaults};localStorage.removeItem('relay.keys30');refresh()})
 btn(bar,'short30','Shortcuts',()=>{refresh();d.showModal()})
 addEventListener('keydown',e=>{
 if(playing()||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey)return
 const action=Object.keys(map).find(k=>map[k]===e.code)
 if(action||Object.values(defaults).includes(e.code)){e.stopImmediatePropagation();e.preventDefault();if(action&&!e.repeat)$(action).click()}
 },true)
})
tools.push(({bar,setMode,playing})=>{
 const controls=node('div',document.body,'','transport30')
 controls.style.cssText='position:fixed;top:55px;left:10px;background:#131e2b;z-index:6;padding:3px'
 let last='play'
 function mode(m){
 setMode(m);$('pause30').textContent=m==='pause'?'Resume':'Pause'
 $('mode30').textContent=m==='simulate'?'Simulation · coast':m==='pause'?'Paused':'Play · drive'
 if(m!=='pause')last=m==='edit'?'play':m
 }
 node('b',controls,'','mode30')
 btn(controls,'pause30','Pause',()=>mode($('pause30').textContent==='Pause'?'pause':last))
 btn(controls,'sim30','Simulate',()=>mode('simulate'))
 btn(controls,'run30','Drive',()=>mode('play'))
 function update(){controls.hidden=!playing();bar.style.visibility=playing()?'hidden':'';if(!playing())mode('edit')}
 new MutationObserver(update).observe($('play'),{childList:true})
 btn(bar,'simulate30','Simulate',()=>{$('play').click();if(playing())mode('simulate')})
 update()
})
tools.push(({driver})=>{
 const strip=$('transport30')
 const group=node('span',strip,'','tuning30')
 const tune=btn(strip,'tune30','Live tuning',()=>{
 const s=driver()
 if(!s){tune.textContent='Needs a soft-body vehicle';return}
 if(group.children.length){group.replaceChildren();return}
 for(const [k,label,min,max,step] of [['steer','Steering °',5,65,1],['brake','Brake',50,9000,50],['mu','Grip',.2,2,.05]]){
 const l=node('span',group,' '+label+' ')
 const i=node('input',l,'','live30'+k)
 Object.assign(i,{type:'number',min,max,step,value:s.def[k]});i.style.width='74px'
 i.onchange=()=>{if(s!==driver()){group.replaceChildren();return}
 const v=T.MathUtils.clamp(+i.value,min,max);s.def={...s.def,[k]:v};i.value=v}
 }
 })
 new MutationObserver(()=>{group.replaceChildren();tune.textContent='Live tuning'}).observe($('play'),{childList:true})
 addEventListener('keyup',e=>{if(e.code==='Tab'||e.code==='KeyR')group.replaceChildren()})
})
tools.push(({keepTune})=>{
 const b=btn($('transport30'),'keepTune30','Keep tune',()=>{
 b.textContent=keepTune()?'Kept for Stop ✓':'Select a vehicle'
 setTimeout(()=>b.textContent='Keep tune',1800)
 })
 b.title='Write steering, brake and grip to the scene when you stop. Undo in Edit mode.'
})
tools.push(({bar})=>{
 const d=panel('guide30','Learn Relay','<h3></h3><p></p>')
 const lessons=[
 ['01 · Find a vehicle','Use Projects to open a driving range. Filter the hierarchy by role, choose Player and use F to frame it. Try the quad viewport for alignment.','views30'],
 ['02 · Transform','Select an object. W moves, E rotates and R scales. Use local axes for an inclined ramp and pick a snap increment. Undo restores the earlier transform.','space30'],
 ['03 · Test suspension','Simulate lets the soft-body driver coast. Pause to inspect it. Choose Drive, then W to accelerate and Space to brake. Live tuning changes steering, brakes and grip. Keep tune before Stop to retain settings.','simulate30'],
 ['04 · Publish','Download project JSON before exporting. Use the publishing tools with the Windows runtime kit to build a standalone driving game.','publishButton24']
 ]
 let step=0
 function render(){const [title,body]=lessons[step];d.querySelector('h3').textContent=title;d.querySelector('p').textContent=body}
 btn(d,'try30','Show control',()=>{d.close();const target=$(lessons[step][2]);target.scrollIntoView({inline:'center'});target.focus();target.animate([{outline:'3px solid #74efc5'},{outline:'3px solid transparent'}],2400)})
 btn(d,'next30','Next lesson',()=>{step=(step+1)%lessons.length;render()})
 btn(bar,'learn30','Learn',()=>{render();d.showModal()})
})
tools.push(({bar,playing})=>{
 const d=panel('errors30','Local error log','<p>Last 100 errors in this session. Review the log before sharing.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>')
 const log=d.querySelector('pre'),entries=[]
 const open=btn(bar,'issues30','Errors · 0',()=>d.showModal())
 function render(){open.textContent='Errors · '+entries.length;log.textContent=entries.join('\n\n')||'No errors recorded'}
 function report(msg){entries.unshift(new Date().toLocaleTimeString()+' · '+(playing()?'Simulation':'Editor')+' · '+String(msg).slice(0,2000));entries.length=Math.min(entries.length,100);render()}
 addEventListener('error',e=>report(e.error?.stack||e.message))
 addEventListener('unhandledrejection',e=>report(e.reason?.stack||e.reason))
 addEventListener('issue30',e=>report(e.detail))
 btn(d,'clear30','Clear',()=>{entries.length=0;render()})
 btn(d,'log30','Download log',()=>{const a=node('a',d);a.download='Relay-errors.txt';a.href=URL.createObjectURL(new Blob([log.textContent]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);a.remove()})
 render()
})
tools.push(({bar})=>{
 const version=33,root='https://raw.githubusercontent.com/platinum831/game-engine/main/'
 const d=panel('manager30','Relay updates','<p>Installed editor · '+version+'</p><p>Back up your project JSON before switching versions. Updates download a separate HTML editor. Open the file manually.</p><output></output><hr>')
 const out=d.querySelector('output')
 const get=async path=>{const r=await fetch(root+path,{cache:'no-store',signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('GitHub returned '+r.status);return r}
 const check=btn(d,'check30','Check GitHub',async()=>{
 check.disabled=true;download.disabled=true;out.textContent='Checking…'
 try{
 const data=await (await get('release.json')).json()
 if(!Number.isInteger(data.version))throw Error('Invalid release file')
 out.textContent=(data.version>version?'Update available':'Up to date')+' · '+data.version+' · '+data.notes
 download.disabled=data.version<version
 }catch(e){out.textContent='Check failed · '+e.message}finally{check.disabled=false}
 })
 const download=btn(d,'download30','Download editor',async()=>{
 download.disabled=true
 try{
 const data=await (await get('Relay-Collision-Range.html')).blob()
 if(!(await data.slice(0,1024).text()).includes('Relay 3D Studio'))throw Error('Unexpected file')
 const a=node('a',d);a.download='Relay-Collision-Range.html';a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);a.remove()
 }catch(e){out.textContent='Download failed · '+e.message}finally{download.disabled=false}
 })
 download.disabled=true
 btn(bar,'updates30','Updates',()=>d.showModal())
})
// extensions
