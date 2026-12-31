import * as T from 'three'
import {wasm} from './kernel19.mjs'
const features=[],add=(id,label,start,needs=[])=>features.push({id,label,start,needs})
export function configure(old={},save){
 const d=document.createElement('dialog')
 d.id='physics31';d.innerHTML='<h2>Physics · 31</h2><p>Choose solver extensions for this scene. Use Runtime → Test range for a two-vehicle drive.</p><article style="display:grid;grid-template-columns:1fr 1fr;gap:5px"></article><div></div><button>Cancel</button> <button id="apply31">Apply physics</button>'
 const section=d.querySelector('article')
 for(const f of features){
 const l=document.createElement('label');l.style.cssText='background:#213040;padding:7px;border-radius:5px;margin:0'
 l.innerHTML='<input style="display:inline;width:auto" type="checkbox" name="'+f.id+'"> '+f.label
 l.firstChild.checked=!!old[f.id];section.append(l)
 }
 // fields
 d.querySelector('button').onclick=()=>d.close()
 d.querySelector('#apply31').onclick=()=>{
 const value={}
 for(const i of d.querySelectorAll('input,select')){
 if(!i.reportValidity())return
 value[i.name]=i.type==='checkbox'?i.checked:i.type==='number'?+i.value:i.value
 }
 save(value);d.close()
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
export function attach(c,api,features19){
 const cfg=api.g.physics31||{},enabled=features.filter(f=>cfg[f.id])
 if(!enabled.length)return c
 const config={...c,physics31:true}
 for(const f of enabled)for(const key of f.needs)config[key]=true
 features19.push({id:'physics31',start(w){
 w.cfg=cfg
 for(const f of enabled)f.start(w)
 }})
 return config
}
add('core','C++ node integration + beams',w=>{
 const core=w.native31,buf=new Float64Array(core.memory.buffer,core.positions(),350*7)
 let total=0
 w.predict31=(s,h)=>{
 for(let i=0;i<s.nodes.length;i+=350){
 const n=Math.min(350,s.nodes.length-i)
 for(let j=0;j<n;j++){const u=s.nodes[i+j];u.p.toArray(buf,j*7);u.v.toArray(buf,j*7+3)}
 if(core.predict(n,h)!==n)throw Error('Native predictor rejected step')
 for(let j=0;j<n;j++)s.nodes[i+j].p.fromArray(buf,j*7)
 total+=n
 }
 }
 w.draw.push(()=>w.stats.core='Native node steps '+total)
},['native'])
// extensions
