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
 if(cfg.lock||cfg.replay){config.workers=false;config.repeatRun=false;config.bench=false;config.regression=false}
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
// Distribute predictive swept-sphere queries. They never replace authoritative contacts.
function riskWorker(){
 self.onmessage=({data})=>{
 let t=Infinity
 for(const [x,y,z,a,b,c,r] of data){
 const q=a*a+b*b+c*c,k=x*a+y*b+z*c,d=x*x+y*y+z*z-r*r
 if(d<=0)t=0
 else if(q>0&&k<0&&k*k>=q*d)t=Math.min(t,d/(-k+Math.sqrt(k*k-q*d)))
 }
 self.postMessage(t)
 }
}
add('threads','Parallel impact prediction',w=>{
 const url=URL.createObjectURL(new Blob(['('+riskWorker.toString()+')()'],{type:'text/javascript'}))
 const pool=[0,1].map(()=>new Worker(url))
 URL.revokeObjectURL(url)
 let pending=0,t=Infinity,passes=0
 for(const worker of pool){
 worker.onmessage=e=>{t=Math.min(t,e.data);if(!--pending){passes++;w.risk31=t;w.stats.threads='Impact workers 2 · batches '+passes+' · '+(t<10?t.toFixed(2)+' s':'clear')}}
 w.clean.push(()=>worker.terminate())
 }
 w.post.push(()=>{
 if(pending||w.steps%4)return
 const jobs=[[],[]]
 let i=0
 for(const a of w.fleet)for(const b of w.fleet.slice(++i)){
 if(!a.nodes.length||!b.nodes.length)continue
 const p=a.mesh.position.clone().sub(b.mesh.position),v=a.nodes[0].v.clone().sub(b.nodes[0].v)
 jobs[i%2].push([...p.toArray(),...v.toArray(),a.area.getSize(new T.Vector3()).length()/2+b.area.getSize(new T.Vector3()).length()/2])
 }
 t=Infinity;pending=2;pool.forEach((worker,j)=>worker.postMessage(jobs[j]))
 })
})
add('refine','Adaptive contact resolution',w=>{
 const base=w.substeps
 let n=0,min=Infinity,max=0
 w.substeps=dt=>{
 n=base(dt)
 for(const s of w.fleet)if(!s.asleep19)for(const u of s.nodes)
 n=Math.max(n,Math.min(24,Math.ceil(dt*u.v.length()/Math.max(.01,u.n.r*.4))))
 if(w.risk31<.16&&!w.cfg.lock)n=Math.max(10,n)
 min=Math.min(n,min);max=Math.max(n,max)
 w.stats.refine='Contact resolution '+n+' · range '+min+'–'+max
 return n
 }
},['adaptive'])
function stamp(w){
 let hash=2166136261
 const feed=x=>hash=Math.imul(hash^Math.round(x*1e6),16777619)
 for(const s of w.fleet){
 for(const u of s.nodes){feed(u.p.x);feed(u.p.y);feed(u.p.z);feed(u.v.x);feed(u.v.y);feed(u.v.z);feed(u.omega||0)}
 for(const b of s.beams)feed(b.broken?-1:b.rest)
 }
 return (hash>>>0).toString(16)
}
function fixed(w){
 w.dt=1/120;w.substeps=()=>6
 w.post.push(()=>{if(w.steps===24)w.stats.lock='Fixed tick 24 · '+stamp(w)})
}
add('lock','Deterministic vehicle ticks',fixed)
add('guard','Finite state recovery',w=>{
 let checks=0,recoveries=0
 w.capture31=s=>{
 const buf=s.safe31??=new Float64Array(s.nodes.length*7)
 s.nodes.forEach((u,i)=>{u.p.toArray(buf,i*7);u.v.toArray(buf,i*7+3);buf[i*7+6]=u.omega||0})
 }
 w.guard31=(s,h)=>{
 checks++
 const invalid=s.nodes.some(u=>!Number.isFinite(u.p.lengthSq()+u.v.lengthSq()+(u.omega??0))||u.p.distanceToSquared(u.old)>(h*180+.5)**2)
 if(!invalid)return
 recoveries++
 s.nodes.forEach((u,i)=>{u.p.fromArray(s.safe31,i*7);u.old.copy(u.p);u.v.fromArray(s.safe31,i*7+3).multiplyScalar(.5);u.omega=s.safe31[i*7+6]*.5})
 for(const b of s.beams)b.lambda=0
 }
 w.draw.push(()=>w.stats.guard='Stability checks '+checks+' · recovered '+recoveries)
})
// extensions
