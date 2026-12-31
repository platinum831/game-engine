import {zipSync,unzipSync,strToU8,strFromU8} from './package/examples/jsm/libs/fflate.module.js'
const tools=[],hooks=[]
function save(name,data){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([data]))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function pack(files){return zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,typeof v==='string'?strToU8(v):v])),{level:5})}
export function edit(g,apply,build){
 const d=document.createElement('dialog')
 d.id='publish24'
 d.innerHTML=`<style>
 #publish24{background:#102331;color:#def0fa;border:1px solid #466576;width:min(780px,94vw);padding:18px;border-radius:14px;max-height:88vh;overflow:auto}
 #publish24 article{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #publish24 section{padding:10px;background:#1d3748;border-radius:7px;min-width:0}
 #publish24 label{display:flex;gap:6px;align-items:center;margin:5px;color:#e2f1fb}
 #publish24 input,#publish24 select{width:145px;max-width:100%;margin-left:auto}
 #publish24 input[type=checkbox]{width:16px;margin:0;accent-color:#7ee4c0}
 #publish24 textarea{width:100%;height:100px;font:13px monospace}
 #publish24 button{margin:4px}#publish24 footer{position:sticky;bottom:0;background:#102331}
 #publish24 output{color:#ffca85}
 </style><h2>Publish game</h2><p>Save settings before using regular Export. Package buttons use the current form. Test your game on each target.</p>
 <article><section><b>Windows x64</b><p>Select your trusted Runtime24.zip from Relay for the WebView2 desktop player. F11 toggles full screen.</p><input id="kit24" type="file" accept=".zip"><button id="windows24">Windows ZIP</button></section>
<section><b>Linux</b><p>Extract the ZIP and run ./Play using a local browser.</p><button id="linux24">Linux ZIP</button></section>
<section><b>macOS</b><p>Unsigned app bundle. Opens Game.html in the default browser.</p><button id="mac24">macOS ZIP</button></section>
<section><b>SteamPipe</b><label>App ID<input name="appId" inputmode="numeric"></label><label>Depot ID<input name="depotId" inputmode="numeric"></label><p>Select the Windows kit above. Supply your licensed steam_api64.dll in content and launch Game.exe with --steam.</p><button id="steam24">SteamPipe project</button></section>
<section><b>Steam Workshop</b><label><input name="workshop" type="checkbox">Offer local Workshop import at launch</label><button id="workshop24">Workshop item</button></section>
<section><b>Steam Deck</b><p>1280×800 layout, controller and balanced rendering. Uses Desktop Mode browser.</p><button id="deck24">Deck ZIP</button></section>
<section><b>Game launcher</b><label><input type="checkbox" name="launcher">Show on startup</label><label>Heading<input name="heading" maxlength="60"></label><label>Accent<input type="color" name="accent" value="#6ae0bb"></label><label>Launch text<input name="launch" value="Drive"></label></section>
<section><b>Automatic game updates</b><label>Build number<input name="version" type="number" value="1" min="1" max="99999999" required></label><label>Trusted HTTPS feed<input name="feed" type="url" placeholder="https://…/release.json"></label><p>Publish the release JSON at your trusted URL with CORS enabled. Updates replace scene data on launch.</p><button id="release24">Release JSON</button></section>
<section><b>Incremental patch</b><p>Choose the previous Release JSON. Host the patch at the same feed URL. Distribute a full release to clients that missed a patch.</p><input type="file" id="base24" accept=".json"><button id="patch24">Create delta</button></section>
<section><b>DLC library</b><p>Package this driving scene or install trusted packs to offer extra courses in the exported game.</p><button id="dlc24">Create pack</button><input type="file" id="install24" accept=".json"><div id="packs24"></div></section>
<section><b>Asset bundles</b><p>ZIP the scene and deduplicate embedded resources. Rebuild a standalone game from a trusted bundle.</p><button id="bundle24">Bundle</button><input type="file" id="assets24" accept=".zip"><button id="restore24">Build bundle</button></section>
<section><b>Localization</b><label>Language code<input name="locale" placeholder="auto" maxlength="12"></label><p>Edit language → source text → translation. Applies to driving HUD and launcher.</p><textarea name="translations">{"es":{"WASD drive":"WASD conducir","Space brake":"Espacio frenar","R reset":"R reiniciar","Drive":"Conducir"}}</textarea><button id="translate24">Check translations</button></section>
<section><b>Accessibility</b><label>HUD scale %<input type="number" name="scaleHUD" value="100" min="80" max="200"></label><label><input type="checkbox" name="contrast">High contrast</label><label><input type="checkbox" name="motion">Reduce motion</label><label><input type="checkbox" name="captions">Driving captions</label></section>
<section><b>Controller mapping</b><label><input type="checkbox" name="mapping">Use custom controls</label>
<label>Controller index<input type="number" min="0" max="15" value="0" name="padIndex"></label>
<label>Steering axis<input type="number" min="0" max="63" value="0" name="axis"></label>
<label>Throttle button<input type="number" min="0" max="127" value="7" name="gas"></label>
<label>Reverse button<input type="number" min="0" max="127" value="6" name="reverse"></label>
<label>Brake button<input type="number" min="0" max="127" value="1" name="brake"></label>
<label>Dead zone %<input type="number" min="0" max="50" value="10" name="dead"></label><button id="detect24">Inspect devices</button></section>
<section><b>Steering wheel</b><label><input name="wheel" type="checkbox">Use wheel and pedals</label><label>Throttle axis<input name="throttleAxis" type="number" min="0" max="63" value="1"></label><label>Brake axis<input name="brakeAxis" type="number" min="0" max="63" value="2"></label><label><input name="invert" type="checkbox" checked>Pedals rest at +1</label><label>Steering gain %<input name="gain" type="number" value="100" min="10" max="300"></label></section>
<section><b>Force feedback</b><label><input name="haptic" type="checkbox">Dual-rumble feedback</label><label>Strength %<input type="number" min="1" max="100" value="65" name="strength"></label><p>Requires a browser-compatible vibration actuator.</p></section>
<section><b>H-pattern shifter</b><label><input name="hshift" type="checkbox">Manual rig gearbox</label><label>Shifter device<input name="shiftIndex" type="number" min="0" max="15" value="0"></label><label>R,1–6 buttons<input name="gears" value="13,7,8,9,10,11,12" pattern="[0-9]+(,[0-9]+){6}"></label><p>No gear selected opens the clutch. X for clutch.</p></section>
<section><b>Analog handbrake</b><label><input name="hand" type="checkbox">Rear wheel brake</label><label>Device index<input name="handIndex" type="number" min="0" max="15" value="0"></label><label>Axis<input name="handAxis" type="number" min="0" max="63" value="3"></label><label><input type="checkbox" name="handInvert">Rest at +1</label></section>
<section><b>VR</b><label><input type="checkbox" name="vr">WebXR and stereo preview</label></section>
<section><b>Multi-monitor</b><label><input type="checkbox" name="sides">Separate side windows</label><label>Angle in degrees<input name="angle" type="number" min="15" max="130" value="70"></label></section>
<!-- fields --></article><footer><button id="back24">Close</button><button id="apply24">Save settings</button><output></output></footer>`
 document.body.append(d)
 const q=s=>d.querySelector(s),say=s=>q('output').textContent=s
 const fields=[...d.querySelectorAll('[name]')]
 for(const e of fields)if(g.publish24?.[e.name]!=null)e[e.type==='checkbox'?'checked':'value']=g.publish24[e.name]
 const packs=structuredClone(g.publish24?.packs||[])
 const read=()=>{
  if(fields.some(e=>!e.reportValidity()))throw Error('Check the fields')
  return {packs,...Object.fromEntries(fields.map(e=>[e.name,e.type==='checkbox'?e.checked:e.type==='number'?+e.value:e.value]))}
 }
 const html=(override={})=>{const h=build({...g,publish24:{...read(),...override}});if(!h)throw Error('Check player');return h}
 const action=(id,fn)=>q('#'+id).onclick=async()=>{try{say('');await fn()}catch(e){say(e.message)}}
 for(const tool of tools)tool({d,q,g,read,say,action,html,packs,build})
 action('back24',()=>d.close())
 action('apply24',()=>{apply(read());d.close()})
 d.onclose=()=>d.remove();d.showModal()
}
export async function boot(g,api){
 if(!g.publish24)return
 for(const fn of hooks)await fn(g.publish24,api,g)
}
async function kit(q){
 const f=q('#kit24').files[0];if(!f||f.size>32000000)throw Error('Select Runtime24.zip')
 const files=unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:e=>e.originalSize<16000000})
 for(const k of ['Game.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','LICENSE.txt','NOTICE.txt'])if(!files[k])throw Error('Missing '+k)
 return files
}
tools.push(({q,action,html})=>action('windows24',async()=>{
 save('Windows.zip',pack({...await kit(q),'Game.html':html()}))
}))
function executable(script){return [strToU8(script),{os:3,attrs:0x81ed0000}]}
function linux(html){
 return pack({'Game.html':html,Play:executable(`#!/bin/sh
set -eu
cd "$(dirname "$0")"
for app in chromium chromium-browser google-chrome microsoft-edge; do
 if command -v "$app" >/dev/null; then
  exec "$app" --app="file://$PWD/Game.html"
 fi
done
exec xdg-open "$PWD/Game.html"
`)})
}
tools.push(({html,action})=>action('linux24',()=>save('Linux.zip',linux(html()))))
tools.push(({html,action})=>action('mac24',()=>{
 const dir='Relay.app/Contents/'
 save('macOS.zip',pack({
  [dir+'Resources/Game.html']:html(),
  [dir+'MacOS/Play']:executable('#!/bin/sh\ncd "$(dirname "$0")/../Resources" || exit 1\nexec /usr/bin/open "$PWD/Game.html"\n'),
  [dir+'Info.plist']:`<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict>
  <key>CFBundleExecutable</key><string>Play</string>
  <key>CFBundleName</key><string>Relay</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleIdentifier</key><string>local.relay.game</string>
  <key>CFBundleVersion</key><string>1</string></dict></plist>`
 }))
}))
function steamId(value){
 if(!/^[1-9]\d{0,9}$/.test(value)||Number(value)>4294967295)throw Error('Enter a valid Steam ID')
 return value
}
tools.push(({read,q,action,html})=>action('steam24',async()=>{
 const c=read(),app=steamId(c.appId),depot=steamId(c.depotId)
 const files=await kit(q)
 const config=`"AppBuild"
{
 "AppID" "${app}"
 "Desc" "Relay driving game"
 "BuildOutput" "output"
 "ContentRoot" "content"
 "Depots" {
  "${depot}" {
   "FileMapping" { "LocalPath" "*" "DepotPath" "." "Recursive" "1" }
  }
 }
}`
 const content=Object.fromEntries(Object.entries(files).map(([k,v])=>['content/'+k,v]))
 save('SteamPipe.zip',pack({...content,'content/Game.html':html(),'app_build.vdf':config,'README.txt':'Add your licensed Steamworks x64 DLL in content. Configure Game.exe --steam as the Windows launch option. Review the VDF and upload with your authorized SteamPipe account.'}))
}))
function screen(title){
 const d=document.createElement('dialog')
 d.style.cssText='padding:26px;background:#112535;color:#d7ecfc;max-width:min(560px,90vw);border:1px solid #488293;border-radius:12px'
 const h=document.createElement('h2');h.textContent=title;d.append(h)
 document.body.append(d);d.showModal();d.oncancel=e=>e.preventDefault()
 return d
}
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.style.margin='7px';parent.append(b);return b
}
function project(g){const data=structuredClone(g);delete data.publish24;return data}
tools.push(({read,g,action})=>action('workshop24',()=>{
 const app=steamId(read().appId)
 const vdf='"workshopitem"\n{\n "appid" "'+app+'"\n "publishedfileid" "0"\n "contentfolder" "content"\n "visibility" "2"\n "title" "Relay driving scene"\n}'
 save('Workshop.zip',pack({'item.vdf':vdf,'content/scene.json':JSON.stringify(project(g)),'README.txt':'Review settings and contentfolder before using SteamCMD workshop_build_item on a private test item. Import subscribed scene.json through the launch menu.'}))
}))
hooks.push(async(c,api,g)=>{
 if(!c.workshop)return
 await new Promise(resolve=>{
  const d=screen('Workshop scene'),f=document.createElement('input'),msg=document.createElement('p')
  msg.textContent='Use only trusted Relay scenes. Select scene.json from an installed item.'
  f.type='file';f.accept='.json';d.append(msg,f)
  const close=()=>{d.remove();resolve()}
  f.onchange=async()=>{
   try{
    const data=JSON.parse(await f.files[0].text());delete data.publish24
    await api.prepare(data)
    if(!data.objects.some(o=>o.role==='Player'))throw Error('No Player')
    assignProject(g,data,c);close()
   }catch(e){msg.textContent=e.message}
  }
  button(d,'Use base game',close)
 })
})
tools.push(({html,action})=>action('deck24',()=>save('Deck.zip',linux(html({deck:true})))))
hooks.push((c,api,g)=>{
 if(!c.deck)return
 g.pad='Gamepad';g.dead=.13;g.steerAxis=0;g.detailPreset='Balanced'
 const style=document.createElement('style')
 style.textContent='body.game #hud{font-size:16px}body.game button{min-height:34px}body.game details{max-width:32vw}'
 document.head.append(style)
 const tips=document.createElement('div');tips.id='deck24tips';tips.textContent='RT drive · LT reverse · Left stick steer · B brake'
 tips.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#102530;padding:8px;color:white;z-index:42'
 document.body.append(tips);setTimeout(()=>tips.remove(),8000)
})
hooks.push(async(c,api,g)=>{
 if(!c.launcher)return
 await new Promise(resolve=>{
  const d=screen(c.heading||g.title)
  d.id='launcher24';d.style.borderColor=c.accent
  const select=document.createElement('select')
  for(const mode of ['Economy','Balanced','High','Adaptive'])select.add(new Option(mode,mode))
  select.value=g.detailPreset||'Balanced'
  if(select.selectedIndex<0)select.selectedIndex=1
  d.append('Graphics ',select)
  button(d,'Full screen',()=>document.documentElement.requestFullscreen?.().catch(()=>{}))
  const b=button(d,translate(c.launch||'Drive'),()=>{g.detailPreset=select.value;d.remove();resolve()})
  b.style.background=c.accent;b.style.color='#102330';b.focus()
 })
})
function assignProject(g,data,c){
 for(const k of Object.keys(g))delete g[k]
 for(const [k,v] of Object.entries(data))if(!['__proto__','constructor','prototype','publish24'].includes(k))g[k]=v
 g.publish24=c
}
function release(g,c){return {format:'relay-release-1',version:c.version,data:project(g)}}
tools.push(({read,g,action})=>action('release24',()=>save('release.json',JSON.stringify(release(g,read())))))
async function resolveUpdate(file,g,c,cached){
 if(file.format==='relay-delta-1')return cached?.version===file.base?applyDelta(file,cached.data,cached.version):applyDelta(file,project(g),c.version)
 if(file.format!=='relay-release-1')throw Error('Unsupported release')
 return file.data
}
hooks.unshift(async(c,api,g)=>{
 if(!c.feed)return
 const status=document.createElement('div')
 status.id='updater24';status.style.cssText='position:fixed;top:4px;left:20%;background:#122e3e;color:white;z-index:66;padding:7px'
 status.textContent='Checking release…';document.body.append(status)
 const key='relay.release.'+c.feed
 let file
 try{
  const endpoint=new URL(c.feed)
  if(endpoint.protocol!=='https:')throw Error('HTTPS required')
  try{file=JSON.parse(localStorage.getItem(key))}catch{}
  try{
   const r=await fetch(endpoint,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(5000)})
   if(!r.ok)throw Error()
   const remote=await r.json()
   if(Number.isSafeInteger(remote.version)&&remote.version>(file?.version||c.version))file=remote
  }catch{if(!file)throw Error('Offline')}
  if(file?.version>c.version){
   const update=await resolveUpdate(file,g,c,JSON.parse(localStorage.getItem(key)||'null'))
   await api.prepare(update)
   if(!update.objects.some(o=>o.role==='Player'))throw Error('Player missing')
   assignProject(g,update,c);c.version=file.version
   try{localStorage.setItem(key,JSON.stringify({format:'relay-release-1',version:file.version,data:project(g)}))}catch{}
  }
  status.textContent='Build '+c.version
 }catch{status.textContent='Update unavailable · bundled build '+c.version}
 setTimeout(()=>status.remove(),6000)
})
async function digest(s){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',strToU8(s)))
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
}
tools.push(({g,read,action,q})=>action('patch24',async()=>{
 const previous=JSON.parse(await q('#base24').files[0].text()),next=release(g,read())
 if(previous.format!==next.format||previous.version>=next.version)throw Error('Choose an older release')
 const a=JSON.stringify(previous.data),b=JSON.stringify(next.data)
 let first=0,last=0,min=Math.min(a.length,b.length)
 while(first<min&&a[first]===b[first])first++
 while(last<min-first&&a.at(-1-last)===b.at(-1-last))last++
 save('patch.json',JSON.stringify({format:'relay-delta-1',version:next.version,base:previous.version,hash:await digest(a),result:await digest(b),first,last,insert:b.slice(first,b.length-last)}))
}))
async function applyDelta(file,data,version){
 const s=JSON.stringify(data)
 if(version!==file.base||await digest(s)!==file.hash)throw Error('Wrong base')
 const result=s.slice(0,file.first)+file.insert+s.slice(s.length-file.last)
 if(await digest(result)!==file.result)throw Error('Invalid result')
 return JSON.parse(result)
}
tools.push(({g,packs,q,action,say})=>{
 action('dlc24',()=>save('course.json',JSON.stringify({format:'relay-course-1',data:project(g)})))
 function render(){
  const list=q('#packs24');list.replaceChildren()
  packs.forEach((pack,i)=>{
   const line=document.createElement('div')
   line.append(pack.data.title+' ')
   button(line,pack.enabled?'Disable':'Enable',()=>{pack.enabled=!pack.enabled;render()})
   button(line,'Remove',()=>{packs.splice(i,1);render()})
   list.append(line)
  })
 }
 q('#install24').onchange=async e=>{
  try{
   const pack=JSON.parse(await e.target.files[0].text())
   if(pack.format!=='relay-course-1'||!pack.data?.objects?.some(o=>o.role==='Player'))throw Error('Invalid course')
   packs.push({data:project(pack.data),enabled:true});render()
  }catch(err){say(err.message)}
  e.target.value=''
 }
 render()
})
hooks.push(async(c,api,g)=>{
 const list=c.packs?.filter(p=>p.enabled)
 if(!list?.length)return
 await new Promise(resolve=>{
  const d=screen('Select driving course')
  const done=()=>{d.remove();resolve()}
  button(d,'Base game',done)
  for(const pack of list)button(d,pack.data.title,async()=>{
   try{await api.prepare(pack.data);assignProject(g,pack.data,c);done()}catch(e){d.append(e.message)}
  })
 })
})
tools.push(({g,read,action,q,build})=>{
 action('bundle24',async()=>{
  const unique=new Map(),files={}
  const scene=JSON.stringify({...g,publish24:read()},(k,v)=>{
   if(typeof v!=='string'||!v.startsWith('data:')||!v.includes(';base64,'))return v
   if(!unique.has(v))unique.set(v,'assets/'+unique.size+'.data')
   return {relayResource24:unique.get(v)}
  })
  const index={}
  for(const [content,name] of unique){index[name]=await digest(content);files[name]=content}
  save('Bundle.zip',pack({...files,'project.json':scene,'index.json':JSON.stringify(index)}))
 })
 action('restore24',async()=>{
  const file=q('#assets24').files[0]
  if(!file)throw Error('Choose a bundle')
  let size=0
  const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:e=>(size+=e.originalSize)<250000000})
  const index=JSON.parse(strFromU8(files['index.json'])),resources=new Map()
  for(const [k,h] of Object.entries(index)){
   const content=strFromU8(files[k])
   if(await digest(content)!==h)throw Error('Damaged resource '+k)
   resources.set(k,content)
  }
  const scene=JSON.parse(strFromU8(files['project.json']),(k,v)=>{
   if(!v?.relayResource24)return v
   if(!resources.has(v.relayResource24))throw Error('Missing resource')
   return resources.get(v.relayResource24)
  })
  const result=build(scene);if(result)save('Game.html',result)
 })
})
let dictionary=[]
function languages(c){
 const all=JSON.parse(c.translations||'{}')
 if(!all||Array.isArray(all)||typeof all!=='object'||Object.values(all).some(m=>!m||Array.isArray(m)||typeof m!=='object'||Object.entries(m).some(([k,v])=>!k||typeof v!=='string')))throw Error('Expected language dictionaries')
 return all
}
tools.push(({read,say,action})=>action('translate24',()=>say('Languages · '+Object.keys(languages(read())).join(', '))))
function translate(text){
 for(const [k,v] of dictionary)text=text.replaceAll(k,()=>v)
 return text
}
export function localize(el){
 if(dictionary.length)el.textContent=translate(el.textContent)
}
hooks.unshift(c=>{
 try{
  const all=languages(c),code=c.locale||navigator.language
  dictionary=Object.entries(all[code]||all[code.split('-')[0]]||{}).sort((a,b)=>b[0].length-a[0].length)
  if(dictionary.length)document.documentElement.lang=code
 }catch{dictionary=[]}
})
let captions
export function caption(rig,brake){
 if(!captions)return
 const next=rig?.impact>4?'Impact detected':brake?'Braking':rig?.rpm>5000?'High engine speed':rig?.speed>1?'Engine running':'Idle'
 if(captions.textContent!==next)captions.textContent=translate(next)
}
hooks.push((c,api,g)=>{
 const style=document.createElement('style')
 style.textContent='body.game #hud,body.game #drive14,body.game #drive22{font-size:'+Math.min(32,Math.max(12,(+c.scaleHUD||100)*.16))+'px!important;'+(c.contrast?'color:white!important;background:#000!important;border:2px solid white;':'')+'}'+(c.motion?'*{animation:none!important;transition:none!important}':'')
 document.head.append(style)
 if(c.motion){g.cam='Overhead';g.mirror='Off'}
 if(c.captions){
  captions=document.createElement('output');captions.id='captions24';captions.setAttribute('aria-live','polite')
  captions.style.cssText='position:fixed;bottom:10%;left:40%;z-index:55;font-size:22px;color:white;background:black;padding:6px 12px'
  document.body.append(captions)
 }
})
tools.push(({say,action})=>action('detect24',()=>say(Array.from(navigator.getGamepads?.()||[]).flatMap((p,i)=>p?[i+' '+p.id+' · axes '+p.axes.map(a=>a.toFixed(2)).join(', ')+' · active buttons '+p.buttons.flatMap((b,j)=>b.pressed?[j]:[]).join(', ')]:[]).join(' / ')||'No input detected. Press a button and retry.')))
const controls24=[]
export function controls(c){
 if(!c)return
 const devices=Array.from(navigator.getGamepads?.()||[]),p=devices[c.padIndex||0]
 if(!p&&!c.hshift&&!c.hand)return
 const axis=i=>p?.axes[i]||0,btn=i=>p?.buttons[i]?.value||0
 const out=c.mapping?{turn:axis(c.axis),power:btn(c.gas)-btn(c.reverse),brake:btn(c.brake)>.5,jump:btn(0)>.5}:{turn:0,power:0,brake:false,jump:false}
 let enabled=c.mapping
 for(const fn of controls24)if(fn(c,out,p,axis,btn,devices))enabled=true
 out.turn=Math.abs(out.turn)<c.dead/100?0:out.turn
 if(enabled)return out
}
const limit=v=>Math.max(-1,Math.min(1,v))
controls24.push((c,out,p,axis)=>{
 if(!c.wheel||!p)return
 const pedal=i=>p.axes[i]==null?0:(1+axis(i)*(c.invert?-1:1))*.5
 out.turn=limit(axis(c.axis)*c.gain/100)
 out.power=pedal(c.throttleAxis)
 out.pedal=pedal(c.brakeAxis)
 out.brake=out.pedal>.05
 return true
})
let cooldown=0,lastPeak=0
export function feedback(c,s,dt,brake){
 if(!s||(cooldown-=dt)>0)return
 cooldown=.08
 const p=navigator.getGamepads?.()[c.padIndex||0],act=p?.vibrationActuator
 if(!act?.playEffect)return
 const peak=s.impact||0,hit=peak>lastPeak?Math.min(1,peak/8):0;lastPeak=peak
 const slip=Math.min(1,Math.max(0,...s.hubs.map(u=>Math.abs(u.slip||0))))
 const gain=c.strength/100
 const strongMagnitude=gain*Math.max(hit,brake?.48:0,slip*.34)
 const weakMagnitude=gain*Math.min(1,slip*.6+s.rpm/18000)
 try{act.playEffect('dual-rumble',{startDelay:0,duration:90,strongMagnitude,weakMagnitude})?.catch(()=>{})}catch{}
}
let peripheral
function instrument(){
 if(!peripheral){
  peripheral=document.createElement('output');peripheral.id='devices24'
  peripheral.style.cssText='position:fixed;bottom:12px;right:12px;background:#102433;color:white;padding:8px;z-index:55'
  document.body.append(peripheral)
 }
 return peripheral
}
controls24.push((c,out,p,axis,btn,devices)=>{
 if(!c.hshift)return
 const device=devices[c.shiftIndex]
 if(!device)return
 const chosen=c.gears.split(',').map((id,i)=>device.buttons[Number(id)]?.pressed?i:-1).filter(i=>i>=0)
 out.gear=chosen.length===1?chosen[0]:-1
 instrument().textContent='Gear '+(out.gear<0?'N':out.gear||'R')
 return true
})
controls24.push((c,out,p,axis,btn,devices)=>{
 if(!c.hand)return
 const value=devices[c.handIndex]?.axes[c.handAxis]
 if(!Number.isFinite(value))return
 out.hand=(1+limit(value)*(c.handInvert?-1:1))*.5
 instrument().textContent=(out.gear!=null?'Gear '+(out.gear<0?'N':out.gear||'R')+' · ':'')+'Handbrake '+Math.round(out.hand*100)+'%'
 return true
})
import * as T from 'three'
let views
function viewButton(id,label,action){
 if(!views){
  views=document.createElement('div')
  views.style.cssText='position:fixed;bottom:50px;left:12px;z-index:60;display:flex;gap:6px'
  document.body.append(views)
 }
 const b=document.createElement('button')
 b.id=id;b.textContent=label;b.onclick=()=>action(b);views.append(b)
 return b
}
export let eyes
hooks.push((c,{renderer:r,camera,scene},g)=>{
 if(!c.vr)return
 const stereo=new T.StereoCamera(),size=new T.Vector2(),mount=new T.Group(),eye=camera.clone()
 mount.add(eye);stereo.aspect=.5
 let split=false
 viewButton('previewVR24','Stereo preview',b=>{
  split=!split;b.textContent=split?'Single view':'Stereo preview'
  if(!split)delete r.domElement.dataset.stereo
 })
 viewButton('vr24','Enter VR',async b=>{
  if(!navigator.xr){b.textContent='WebXR unavailable';return}
  if(r.xr.isPresenting)return r.xr.getSession().end()
  let session
  const previous=g.cam
  function reset(){r.xr.enabled=false;g.cam=previous;b.textContent='Enter VR'}
  try{
   session=await navigator.xr.requestSession('immersive-vr')
   session.addEventListener('end',reset,{once:true})
   r.xr.enabled=true;r.xr.setReferenceSpaceType('local')
   await r.xr.setSession(session)
   g.cam='First person';b.textContent='Exit VR'
  }catch(e){await session?.end();reset();b.textContent='VR unavailable';b.title=e.message}
 })
 eyes=()=>{
  if(r.xr.isPresenting){
   mount.position.copy(camera.position);mount.quaternion.copy(camera.quaternion);mount.updateMatrixWorld()
   r.render(scene,eye);return true
  }
  if(!split)return false
  camera.updateMatrixWorld();stereo.update(camera);r.getSize(size)
  const w=Math.floor(size.x/2)
  r.setScissorTest(true)
  try{
   for(const [x,cam] of [[0,stereo.cameraL],[w,stereo.cameraR]]){
    r.setScissor(x,0,w,size.y);r.setViewport(x,0,w,size.y);r.render(scene,cam)
   }
   r.domElement.dataset.stereo='on'
  }finally{r.setScissorTest(false);r.setViewport(0,0,size.x,size.y)}
  return true
 }
})
export let sides
hooks.push((c,{scene,camera})=>{
 if(!c.sides)return
 const displays=new Map()
 function release(id){
  const d=displays.get(id)
  if(!d)return
  displays.delete(id)
  d.r.dispose();d.r.forceContextLoss()
  if(!d.w.closed)d.w.close()
 }
 for(const [name,sign] of [['Left',1],['Right',-1]]){
  viewButton('side'+name+'24',name+' display',b=>{
   release(name)
   const w=window.open('','_blank','popup,width=800,height=540')
   if(!w){b.textContent='Allow popups · '+name;return}
   w.document.title='Relay · '+name
   w.document.body.style.cssText='margin:0;background:black;overflow:hidden'
   const r=new T.WebGLRenderer({canvas:w.document.createElement('canvas')})
   w.document.body.append(r.domElement)
   displays.set(name,{r,w,sign,cam:camera.clone(),frames:0})
   window.focus()
  })
 }
 window.addEventListener('pagehide',()=>{for(const name of displays.keys())release(name)})
 sides=()=>{
  for(const [name,d] of displays){
   const {r,w,sign,cam}=d
   if(w.closed){release(name);continue}
   const width=w.innerWidth,height=w.innerHeight
   if(!width||!height)continue
   if(width!==r.domElement.width||height!==r.domElement.height)r.setSize(width,height)
   cam.copy(camera,false);cam.aspect=width/height;cam.updateProjectionMatrix()
   cam.rotateY(sign*c.angle*Math.PI/180)
   r.render(scene,cam)
   r.domElement.dataset.frames=++d.frames
  }
 }
})
// tools
