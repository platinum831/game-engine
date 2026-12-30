import * as T from 'three'
import {wasm} from './kernel19.mjs'
const V=T.Vector3,features=[]
function add(id,title,start){features.push({id,title,start})}
export function editor(old,save){
 const d=document.createElement('dialog')
 d.id='runtime19'
 d.innerHTML=`<style>
 #runtime19{color:#d9ebf5;background:#122432;border:1px solid #536d7e;border-radius:12px;width:min(730px,94vw);padding:18px;max-height:88vh;overflow:auto}
 #runtime19 p{line-height:1.45;color:#aec7d4}
 #runtime19 article{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:5px}
 #runtime19 label{background:#20394b;border-radius:5px;display:flex;align-items:center;gap:8px;padding:7px;color:#d9ebf5;margin:0}
 #runtime19 input,#runtime19 select{width:92px;margin-left:auto}
 #runtime19 input[type=checkbox]{width:16px;margin:0;accent-color:#72d9be}
 #runtime19 footer{display:flex;gap:6px;flex-wrap:wrap;background:#122432;padding:10px 0;position:sticky;bottom:-18px}
 #runtime19 button:last-child{background:#79d8c3;color:#163343}
 </style><h2>Simulation runtime</h2><p>Apply to keep your scene or start a new vehicle test range. The range replaces the scene. Undo restores it. Enable features here and press Play.</p>
 <article>${features.map(t=>'<label><input type="checkbox" name="'+t.id+'">'+t.title+'</label>').join('')}
 <!-- fields --></article><footer><button id="cancel19">Cancel</button><button id="clear19">Clear options</button><button id="range19">New test range</button><button id="apply19">Apply</button></footer>`
 const inputs=[...d.querySelectorAll('[name]')]
 for(const e of inputs)if(old?.[e.name]!=null){
  if(e.type==='checkbox')e.checked=old[e.name];else e.value=old[e.name]
 }
 d.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  const id=e.target.id
  if(id==='clear19'){for(const i of inputs)if(i.type==='checkbox')i.checked=false;return}
  if(id!=='cancel19'){
   if(inputs.some(i=>!i.reportValidity()))return
   const c=Object.fromEntries(inputs.map(i=>[i.name,i.type==='checkbox'?i.checked:i.type==='number'?+i.value:i.value]))
   save(c,id==='range19')
  }
  d.close()
 }
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
export function start(c,api){
 const active=features.filter(t=>c?.[t.id])
 if(!active.length)return
 const hud=document.createElement('details')
 hud.open=true;hud.id='live19'
 hud.style.cssText='position:fixed;left:12px;bottom:75px;z-index:47;color:#cdf3e9;background:#0b1c2bec;border:1px solid #426072;border-radius:8px;padding:9px 12px;max-width:360px;max-height:44vh;overflow:auto;font:12px/1.6 system-ui'
 hud.innerHTML='<summary style="cursor:pointer">RUNTIME · LIVE</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 function action(text,fn){
  const b=document.createElement('button');b.textContent=text;b.style.margin='3px';hud.append(b)
  b.onclick=()=>{b.blur();fn(b)};return b
 }
 const pre=[],post=[],draw=[],clean=[],stats={}
 const w={...api,c,hud,pre,post,draw,clean,stats,action,time:0,steps:0,frames:0,
  tick(dt){w.time+=dt;w.steps++;for(const fn of pre)fn(dt)},
  end(dt){for(const fn of post)fn(dt)},
  render(ms){
   w.frames++
   for(const fn of draw)fn(ms)
   if(w.frames%3===1)hud.querySelector('div').textContent=Object.values(stats).join('\n')
  },
  close(){w.closed=true;for(const fn of clean.reverse())fn();hud.remove()}
 }
 for(const t of active)t.start(w)
 return w
}
add('native','C++ beam solver',w=>{
 const core=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(wasm),s=>s.charCodeAt(0)))).exports
 const x=new Float64Array(core.memory.buffer,core.positions(),350*7)
 const y=new Float64Array(core.memory.buffer,core.links(),3200*10)
 let solved=0,fallback=0
 w.solve=(s,h)=>{
  if(s.nodes.length>350||s.beams.length>3200||s.beams.some(b=>b.e.type==='Spring'&&(b.e.springKind==='Leaf'||b.e.springKind==='Air'||b.a.n.layout==='Independent'))){fallback++;return false}
  let i=0
  for(const a of s.nodes){
   a.p.toArray(x,i);a.old.toArray(x,i+3);x[i+6]=a.w;i+=7
  }
  i=0
  for(const b of s.beams){
   const e=b.e
   // Node indices, rest length, stiffness, damping, spring flag, initial and previous lengths, multiplier, force cap.
   y[i++]=b.broken?-1:e.a;y[i++]=e.b;y[i++]=b.rest;y[i++]=w.rate(b)
   y[i++]=e.c*Math.sqrt(1+(e.layers||0));y[i++]=+(e.type==='Spring')
   y[i++]=b.initial;y[i++]=b.previous;y[i++]=0;y[i++]=e.stroke?(b.maxForce??(e.ramForce??80)*1000)*h*h:0
  }
  const n=core.solve(s.nodes.length,s.beams.length,h)
  if(n<0){fallback++;return false}
  solved+=n
  s.nodes.forEach((u,j)=>u.p.fromArray(x,7*j))
  s.beams.forEach((b,j)=>b.lambda=y[j*10+8])
  return true
 }
 w.draw.push(()=>statsLine())
 function statsLine(){w.stats.native='C++ / Wasm · '+solved+' constraints · '+fallback+' fallback batches'}
})
// modules

