import * as T from './package/build/three.module.js'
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
 d.querySelector('div').innerHTML='<label>Movable cargo · kg <input name="cargo" type="number" min="0" max="600"></label>'
 d.querySelector('[name=cargo]').value=old.cargo??80
 const measurements=[['measuredMass','Scale mass · kg',1,50000,1450],['testSpeed','Brake entry · km/h',1,300,80],['stopDistance','Measured stop · metres',.1,1000,32]]
 for(const [key,label,min,max,start] of measurements){
 const l=document.createElement('label')
 l.textContent=label
 const input=document.createElement('input')
 Object.assign(input,{name:key,type:'number',min,max,step:'any',required:true,value:old[key]??start})
 l.append(input);d.querySelector('div').append(l)
 }
 d.querySelector('div').append('Calibration values are examples. Enter your own level-road measurements.')
 const budget=document.createElement('label')
 budget.innerHTML='Physics budget · ms per frame <input name="budgetMs" type="number" min="1" max="50" required>'
 budget.lastChild.value=old.budgetMs??8
 d.querySelector('div').append(budget)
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
 if(w.risk31<.16&&!w.cfg.lock&&!w.cfg.replay)n=Math.max(10,n)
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
add('gpu','GPU kinetic energy + debris',w=>{
 const r=w.renderer
 if(!r.capabilities.isWebGL2||!r.extensions.has('EXT_color_buffer_float')){w.stats.gpu='GPU energy unavailable';return}
 const data=new Float32Array(512*4),tex=new T.DataTexture(data,512,1,T.RGBAFormat,T.FloatType)
 const out=new T.WebGLRenderTarget(1,1,{type:T.FloatType,depthBuffer:false})
 const geo=new T.PlaneGeometry(2,2),material=new T.ShaderMaterial({
 uniforms:{states:{value:tex}},
 vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D states;void main(){float e=0.;for(int i=0;i<512;i++){vec4 s=texelFetch(states,ivec2(i,0),0);e+=.5*s.w*dot(s.xyz,s.xyz);}gl_FragColor=vec4(e,0.,0.,1.);}'})
 const mesh=new T.Mesh(geo,material),camera=new T.Camera(),result=new Float32Array(4)
 mesh.frustumCulled=false
 w.draw.push(()=>{
 if(w.frames%8!==1)return
 const old=r.getRenderTarget();let total=0,ref=0
 try{
 for(const s of w.fleet)for(let start=0;start<s.nodes.length;start+=512){
 data.fill(0)
 s.nodes.slice(start,start+512).forEach((u,i)=>{u.v.toArray(data,4*i);data[i*4+3]=1/u.w;ref+=.5*u.v.lengthSq()/u.w})
 tex.needsUpdate=true;r.setRenderTarget(out);r.render(mesh,camera);r.readRenderTargetPixels(out,0,0,1,1,result);total+=result[0]
 }
 }finally{r.setRenderTarget(old)}
 w.stats.gpu='GPU kinetic '+total.toFixed(1)+' J · '+(Math.abs(total-ref)<.001*Math.max(1,ref)?'verified':'mismatch')
 })
 w.clean.push(()=>{tex.dispose();out.dispose();material.dispose();geo.dispose()})
},['compute'])
add('swept','Continuous grazing contacts',w=>{
 let queries=0
 w.ccd31=(a,b,r)=>{
 queries++
 // Even a short step can enter and exit the contact sphere near a tangent.
 const dx=a.old.x-b.old.x,dy=a.old.y-b.old.y,dz=a.old.z-b.old.z
 return dx*(a.p.x-b.p.x-dx)+dy*(a.p.y-b.p.y-dy)+dz*(a.p.z-b.p.z-dz)<0
 }
 w.draw.push(()=>w.stats.swept='Swept pair checks '+queries)
})
add('faces','Vehicle surface broad phase',w=>{
 // Sorted lower bounds allow conservative swept queries; preserve original solver order.
 let skipped=0
 w.index31=s=>{
 s.index31=[]
 s.skin.forEach((f,i)=>{if(f.live)s.index31.push([f.bounds.min.z,i])})
 s.index31.sort((a,b)=>a[0]-b[0])
 }
 w.faces31=(s,u,r)=>{
 if(!s.index31)return s.skin
 const nearby=[]
 for(const [z,i] of s.index31){
 if(z>u.p.z+r)break
 const b=s.skin[i].bounds
 if(b.max.z>=u.p.z-r&&b.min.x<=u.p.x+r&&b.max.x>=u.p.x-r)nearby.push(i)
 }
 skipped+=s.index31.length-nearby.length
 return nearby.sort((a,b)=>a-b).map(i=>s.skin[i])
 }
 w.draw.push(()=>w.stats.faces='Surface tests culled '+skipped)
},['grid'])
// Passive XPBD budget. Translation of the center of mass is independent
// of the spring energy, which depends only on relative positions.
export function balance(s,h,rate){
 const center=new T.Vector3(),momentum=new T.Vector3()
 let mass=0,kinetic=0
 for(const u of s.nodes){
 const m=1/u.w
 center.addScaledVector(u.v,m);mass+=m
 const v=u.trial31??=new T.Vector3()
 v.subVectors(u.p,u.old).divideScalar(h)
 momentum.addScaledVector(v,m)
 }
 center.divideScalar(mass);momentum.divideScalar(mass)
 let trial=0
 for(const u of s.nodes){
 kinetic+=.5*u.v.distanceToSquared(center)/u.w
 u.trial31.sub(momentum)
 trial+=.5*u.trial31.lengthSq()/u.w
 }
 const d=new T.Vector3()
 function strain(t){
 let value=0
 for(const b of s.beams){
 if(b.broken)continue
 d.subVectors(b.a.old,b.b.old)
 if(t)d.addScaledVector(b.a.trial31,t*h).addScaledVector(b.b.trial31,-t*h)
 const extension=d.length()-b.rest
 value+=.5*rate(b)*extension*extension
 }
 return value
 }
 const before=kinetic+strain(0)
 const energy=t=>trial*t*t+strain(t)
 let scale=1,after=energy(1)
 if(after>before+1e-7){
 let low=0,high=1
 for(let i=0;i<18;i++){
 const mid=(low+high)*.5
 if(energy(mid)>before)high=mid
 else low=mid
 }
 scale=low;after=energy(scale)
 for(const b of s.beams)b.lambda*=scale
 }
 for(const u of s.nodes)u.p.copy(u.old).addScaledVector(center,h).addScaledVector(u.trial31,h*scale)
 return {before,after,scale}
}
add('energy','Chassis and tire energy balance',w=>{
 let fracture=0,loss=0,excess=0,checks=0
 w.rupture31=(b,l)=>fracture+=.5*w.rate(b)*(l-b.rest)**2
 w.balance31=(s,h)=>{
 if(s.fixture||s.beams.some(b=>!b.broken&&b.e.stroke))return
 const {before,after}=balance(s,h,w.rate)
 checks++;loss+=Math.max(0,before-after);excess=Math.max(excess,after-before)
 }
 w.draw.push(()=>w.stats.balance='Chassis checks '+checks+' · peak gain '+excess.toFixed(5)+' J · damped '+loss.toFixed(2)+' J · fracture '+fracture.toFixed(2)+' J')
 let heat=0,limited=0
 // Delta K = -s * work + s² * effective inverse mass term.
 // Limit to the stationary point so friction cannot overshoot zero slip.
 w.energy31=(work,quadratic)=>{
 const scale=quadratic>0?T.MathUtils.clamp(work/(2*quadratic),0,1):0
 if(scale<1)limited++
 w.heat31=Math.max(0,scale*(work-scale*quadratic));heat+=w.heat31
 return scale
 }
 w.draw.push(()=>w.stats.energy='Tire dissipation '+heat.toFixed(2)+' J · limited '+limited)
})
add('transfer','Axle and corner load transfer',w=>{
 w.pre.push(dt=>{
 for(const s of w.fleet){
 const hubs=s.hubs.filter(u=>u.active)
 if(hubs.length<3||!s.vel)continue
 const accel=s.vel.clone().sub(s.prev31||s.vel).divideScalar(dt)
 s.prev31=s.vel.clone()
 const span=k=>Math.max(.3,Math.max(...hubs.map(u=>u.n[k]))-Math.min(...hubs.map(u=>u.n[k])))
 const height=Math.max(0,s.center.y-Math.min(...hubs.map(u=>u.n.y-u.n.r)))
 const longitudinal=T.MathUtils.clamp(accel.dot(s.forward),-15,15)*height/span('z')
 const lateral=T.MathUtils.clamp(accel.dot(s.side),-15,15)*height/span('x')
 const forces=hubs.map(u=>longitudinal*Math.sign(u.n.z-s.center.z)-lateral*Math.sign(u.n.x-s.center.x))
 const mean=forces.reduce((a,b)=>a+b,0)/forces.length
 hubs.forEach((u,i)=>{
 const target=s.mass/hubs.length*(9.81+2*(forces[i]-mean))
 u.corner31=T.MathUtils.lerp(u.corner31??s.mass*9.81/hubs.length,Math.max(0,target),1-Math.exp(-dt*15))
 })
 if(s===w.driver())w.stats.transfer='Corner loads N · '+hubs.map(u=>Math.round(u.corner31)).join(' / ')
 }
 })
 // Blend load sensitivity only. Suspension contacts provide the actual normal impulse.
 w.tireLoad31=(u,load)=>.75*load+.25*(u.corner31??load)
})
add('payload','Movable cargo and mass center',w=>{
 const kg=T.MathUtils.clamp(+w.cfg.cargo||0,0,600)
 let rear=true
 const update=()=>{
 const s=w.driver();if(!s)return
 const candidates=s.nodes.filter(u=>u.active&&!u.n.hub)
 if(!candidates.length)return
 const ordered=candidates.sort((a,b)=>(rear?1:-1)*(b.n.z-a.n.z))
 const target=ordered.slice(0,4)
 for(const u of s.nodes){
 const prior=u.cargo31||0,next=target.includes(u)?kg/target.length:0
 u.w=1/Math.max(.01,1/u.w-prior+next);u.cargo31=next;s.mass+=next-prior
 }
 s.payload31=true
 }
 update()
 w.action('Shift cargo',()=>{rear=!rear;update()})
 w.pre.push(()=>{
 const s=w.driver();if(!s?.payload31)return
 s.center.set(0,0,0);let mass=0
 for(const u of s.nodes)if(u.active){s.center.addScaledVector(u.n,1/u.w);mass+=1/u.w}
 s.center.divideScalar(mass||1)
 w.stats.payload='Cargo '+kg+' kg · '+(rear?'rear':'front')+' · CG z '+s.center.z.toFixed(3)+' m'
 })
})
add('fast','High frequency · 1,440 Hz minimum',w=>{
 const calc=w.substeps
 w.dt=1/240
 w.substeps=dt=>{
 const steps=Math.max(calc?.(dt)||0,Math.ceil(1440*dt))
 w.stats.fast='Vehicle integration '+Math.round(steps/dt)+' Hz · controls 240 Hz'
 return steps
 }
})
add('idle','Predictive sleep and wake',w=>{
 const sleep=w.sleep
 let saved=0,wakes=0
 w.sleep=(s,dt)=>{
 const nearby=s.ai28||s.obj.shaker||s.sledMs||w.fleet.some(t=>{
 if(t===s||t.asleep19)return false
 const d=t.mesh.position.clone().sub(s.mesh.position),v=t.vel||new T.Vector3()
 const at=T.MathUtils.clamp(-d.dot(v)/(v.lengthSq()+1e-6),0,.45)
 return d.addScaledVector(v,at).lengthSq()<49
 })
 if(nearby){if(s.asleep19)wakes++;s.asleep19=false;s.idle19=0;return false}
 if(sleep(s,dt)){saved++;return true}
 return false
 }
 w.draw.push(()=>w.stats.idle='Idle skips '+saved+' · predictive wakes '+wakes)
},['sleep'])
let nextReplay=null
add('replay','Record and verify drive inputs',w=>{
 if(!w.cfg.lock)fixed(w)
 const playback=nextReplay;nextReplay=null
 const tape=playback||[]
 const limit=playback?tape.length:960
 let bad=0,priorPad
 const keys=['KeyW','KeyS','KeyA','KeyD','Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','KeyQ','KeyE']
 w.pre.push(()=>{
 const i=w.steps-1
 if(i>=limit)return
 const input=w.controls()
 if(!playback)tape.push({buttons:keys.map(k=>!!input[k]),pad:{...w.pad31()}})
 else{
 priorPad=w.pad31()
 w.setPad31({...tape[i].pad})
 keys.forEach((key,j)=>input[key]=tape[i].buttons[j])
 }
 })
 w.post.push(()=>{
 const i=w.steps-1
 if(i>=limit)return
 const hash=stamp(w)
 if(!playback){tape[i].hash=hash;w.stats.replay='Recorded ticks '+tape.length}
 else{
 if(hash!==tape[i].hash&&!bad)bad=i+1
 w.setPad31(priorPad)
 w.stats.replay='Replay '+w.steps+'/'+limit+' · '+(bad?'diverged tick '+bad:w.steps===limit?'verified':'matching')
 if(w.steps===limit)keys.forEach(k=>w.controls()[k]=false)
 }
 })
 w.action('Replay from reset',()=>{if(tape.length){nextReplay=tape.slice();w.reset()}})
})
add('suite','Driving benchmark suite',w=>{
 const buttons=['KeyW','Space','KeyA','KeyD']
 let start=0,origin,speed=0,peak=0,samples=[],t
 w.action('Run three tests',()=>{
 start=w.steps+1;origin=w.player().position.clone();peak=0;samples=[]
 })
 w.pre.push(()=>{
 if(!start)return
 t=performance.now()
 const i=w.steps-start,keys=w.controls()
 if(i===90||i===180)origin=w.player().position.clone()
 keys.KeyW=i<180;keys.Space=i>=180;keys.KeyA=i>=90&&i<135;keys.KeyD=i>=135&&i<180
 })
 w.post.push(()=>{
 if(!start)return
 const i=w.steps-start
 samples.push(performance.now()-t)
 speed=w.driver()?.speed||0;peak=Math.max(peak,speed)
 if(i%90===89){
 const label=['Acceleration','Slalom','Stopping'][Math.floor(i/90)]
 const sorted=samples.sort((a,b)=>a-b)
 w.stats[label]=label+' · '+origin.distanceTo(w.player().position).toFixed(2)+' m · peak '+(peak*3.6).toFixed(1)+' km/h · p95 '+sorted[85].toFixed(2)+' ms'
 peak=0;samples=[]
 }
 if(i>=269){buttons.forEach(k=>w.controls()[k]=false);start=0;w.stats.suite='Suite complete · 270 steps'}
 })
})
add('calibrate','Measured mass and braking calibration',w=>{
 const s=w.driver()
 if(!s)return
 const {measuredMass,testSpeed,stopDistance}=w.cfg
 const mu=T.MathUtils.clamp((testSpeed/3.6)**2/(2*9.81*stopDistance),.1,2.5)
 const ratio=measuredMass/s.mass
 for(const u of s.nodes)u.w/=ratio
 s.mass=measuredMass;s.def={...s.def,mu}
 w.stats.calibrate='Calibrated '+measuredMass+' kg · effective μ '+mu.toFixed(3)
 let start=null
 w.post.push(()=>{
 if(!start&&s.braking&&s.speed>1)start={p:s.mesh.position.clone(),v:s.speed}
 if(!start)return
 if(!s.braking){start=null;return}
 if(s.speed<.4){
 const error=start.p.distanceTo(s.mesh.position)-stopDistance*(start.v*3.6/testSpeed)**2
 w.stats.braking='Stop residual '+error.toFixed(2)+' m'
 start=null
 }
 })
})
add('fleet','Fleet sweep and prune',w=>{
 let tests=0,culled=0
 w.pairs31=fleet=>{
 const pairs=fleet.map(()=>[])
 const sorted=fleet.map((s,i)=>({i,box:s.area})).sort((a,b)=>a.box.min.z-b.box.min.z)
 for(let j=0;j<sorted.length;j++){
 const a=sorted[j]
 for(let k=j+1;k<sorted.length;k++){
 const b=sorted[k]
 if(b.box.min.z>a.box.max.z){culled+=sorted.length-k;break}
 tests++
 if(!a.box.intersectsBox(b.box)){culled++;continue}
 pairs[Math.min(a.i,b.i)].push(Math.max(a.i,b.i))
 }
 }
 return pairs.map(row=>row.sort((a,b)=>a-b))
 }
 w.draw.push(()=>w.stats.fleet='Fleet sweep '+w.fleet.length+' vehicles · culled '+culled+' · overlap checks '+tests)
})
add('budget','Frame time budget',w=>{
 let deferred=0,lost=0
 w.defer31=(ms,acc)=>{
 if(ms<w.cfg.budgetMs)return false
 deferred++;lost+=Math.max(0,acc-.25);return true
 }
 w.draw.push(()=>w.stats.budget='Budget '+w.cfg.budgetMs+' ms · deferred '+deferred+' · discarded '+lost.toFixed(3)+' s')
})
// Worker-owned comparison chassis. The renderer only consumes position snapshots.
function chassisThread(){
 let core,p,b,x,v,links,n,h=1/240,steps=0,paused=false,gas=0
 self.onmessage=e=>{
 const msg=e.data
 if(msg.drive!=null){gas=msg.drive;paused=msg.pause;return}
 core=new WebAssembly.Instance(new WebAssembly.Module(msg.bytes)).exports
 x=msg.nodes;n=x.length;links=msg.links;v=x.map(()=>[0,0,0])
 p=new Float64Array(core.memory.buffer,core.positions(),350*7)
 b=new Float64Array(core.memory.buffer,core.links(),3200*10)
 links.forEach((row,i)=>b.set(row,i*10))
 let last=performance.now(),debt=0
 setInterval(()=>{
 const now=performance.now();debt+=Math.min(.05,(now-last)*.001);last=now
 if(paused){debt=0;return}
 while(debt>=h){
 debt-=h
 for(let i=0;i<n;i++){
 v[i][1]-=9.81*h
 if(x[i][1]<=x[i][4]+.001)v[i][2]-=gas*6*h
 p.set(x[i].slice(0,3),7*i);p.set(v[i],7*i+3);p[7*i+6]=x[i][3]
 }
 core.predict(n,h)
 for(let i=0;i<n;i++)p.set(x[i].slice(0,3),7*i+3)
 for(let j=0;j<links.length;j++)b[j*10+8]=0
 core.solve(n,links.length,h)
 for(let i=0;i<n;i++){
 p[7*i+1]=Math.max(p[7*i+1],x[i][4])
 for(let k=0;k<3;k++){
 const next=p[7*i+k]
 v[i][k]=.999*(next-x[i][k])/h;x[i][k]=next
 }
 }
 steps++
 }
 self.postMessage({steps,x:x.map(a=>a.slice(0,3))})
 },1000/60)
 }
}
function constraintThread(){
 let core,x,y
 self.onmessage=({data})=>{
 if(data.bytes){
 core=new WebAssembly.Instance(new WebAssembly.Module(data.bytes)).exports
 x=new Float64Array(core.memory.buffer,core.positions(),350*7)
 y=new Float64Array(core.memory.buffer,core.links(),3200*10)
 return
 }
 const {nodes,beams,h}=data
 x.set(nodes);y.set(beams)
 const n=core.solve(nodes.length/7,beams.length/10,h)
 nodes.set(x.subarray(0,nodes.length));beams.set(y.subarray(0,beams.length))
 self.postMessage({nodes,beams,n},[nodes.buffer,beams.buffer])
 }
}
add('thread','Worker vehicle solver + comparison',w=>{
 const path=URL.createObjectURL(new Blob(['('+constraintThread.toString()+')()'],{type:'text/javascript'}))
 const solver=new Worker(path);URL.revokeObjectURL(path)
 solver.postMessage({bytes:Uint8Array.from(atob(wasm),c=>c.charCodeAt(0))})
 let count=0,pending,failed=false
 solver.onmessage=({data})=>{
 if(!pending)return
 const {x,y,resolve}=pending;pending=null
 x.set(data.nodes);y.set(data.beams)
 w.stats.solver31='Worker fleet batches '+(++count)
 resolve(data.n)
 }
 solver.onerror=()=>{failed=true;pending?.resolve(-1);pending=null;w.stats.solver31='Worker unavailable · JS fallback'}
 w.worker31=(x,y,n,m,h)=>new Promise(resolve=>{
 if(failed){resolve(-1);return}
 const nodes=x.slice(0,n*7),beams=y.slice(0,m*10)
 pending={x,y,resolve}
 solver.postMessage({nodes,beams,h},[nodes.buffer,beams.buffer])
 })
 w.clean.push(()=>{solver.terminate();pending?.resolve(-1);pending=null})
 const s=w.driver()
 if(!s||s.nodes.length>350||s.beams.length>3200){w.stats.thread='Comparison requires ≤350 nodes and ≤3200 beams';return}
 const url=URL.createObjectURL(new Blob(['('+chassisThread.toString()+')()'],{type:'text/javascript'}))
 const worker=new Worker(url);URL.revokeObjectURL(url)
 const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(s.nodes.length*3),3)
 geo.setAttribute('position',points);geo.setIndex(s.beams.flatMap(b=>[b.e.a,b.e.b]))
 const mesh=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x33ffe2,transparent:true,opacity:.7}))
 mesh.frustumCulled=false;mesh.visible=false;mesh.position.x=2.6;w.scene.add(mesh)
 worker.postMessage({bytes:Uint8Array.from(atob(wasm),c=>c.charCodeAt(0)),
 nodes:s.nodes.map(u=>[...u.p.toArray(),u.w,u.n.r+w.ground(u.p.x,u.p.z)]),
 links:s.beams.map(b=>[b.e.a,b.e.b,b.rest,w.rate(b),b.e.c,b.initial,+(b.e.type==='Spring'),b.initial,0,0])})
 let snapshot
 worker.onmessage=e=>snapshot=e.data
 w.draw.push(()=>{
 const keys=w.controls()
 worker.postMessage({drive:Number(!!keys.KeyW)-Number(!!keys.KeyS),pause:w.paused31()})
 if(!snapshot)return
 snapshot.x.forEach((a,i)=>points.setXYZ(i,...a));points.needsUpdate=true;mesh.visible=true
 w.stats.thread='Worker chassis · '+snapshot.steps+' steps @ 240 Hz'
 snapshot=null
 })
 w.clean.push(()=>{worker.terminate();mesh.removeFromParent();geo.dispose();mesh.material.dispose()})
},['native'])
add('debug','Native solver inspector',w=>{
 const core=w.native31,solve=w.solve
 let batches=0,failed=0,peak=0,at=-1,last=null
 w.solve=(s,h)=>{
 const result=solve(s,h)
 return result?.then?result.then(inspect):inspect(result)
 function inspect(ok){
 if(!ok){failed++;return false}
 batches++
 const lambda=new Float64Array(core.memory.buffer,core.links(),10*s.beams.length)
 if(s===w.driver()){
 last={tick:w.steps,h,nodes:s.nodes.length,beams:s.beams.length}
 for(let j=0;j<s.beams.length;j++){
 const force=Math.abs(lambda[j*10+8])/(h*h)
 if(force>peak){peak=force;at=j}
 }
 }
 return true
 }
 }
 w.draw.push(()=>w.stats.debug='C++ batches '+batches+' · JS fallback '+failed+' · peak beam '+at+' · '+Math.round(peak)+' N')
 w.action('Reset peaks',()=>{peak=0;at=-1})
 w.action('Dump solver',()=>{
 const s=w.driver()
 if(!s)return
 const record={last,batches,failed,peak,at,hash:stamp(w),nodes:s.nodes.map(u=>[...u.p.toArray(),...u.v.toArray(),u.w]),constraints:s.beams.map(b=>[b.e.a,b.e.b,b.rest,b.lambda,b.broken])}
 const a=document.createElement('a');a.download='Relay-solver.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(record)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 })
},['native'])
// extensions
