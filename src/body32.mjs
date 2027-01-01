import * as T from './package/build/three.module.js'
const V=T.Vector3,clamp=T.MathUtils.clamp,list=[]
const feature=(key,title,init)=>list.push({key,title,init})
const $=id=>document.getElementById(id)
export function edit(g,apply){
 const d=document.createElement('dialog');d.id='body32'
 d.innerHTML='<h2>Body 32 · Structures</h2><p>Applies to node-and-beam vehicles. Use Runtime → Test range to start a two-car scene.</p><article style="display:grid;grid-template-columns:1fr 1fr;gap:5px"></article><section></section><p></p><button>Cancel</button> <button id="apply32">Apply to scene</button>'
 const old=g.body32||{},box=d.querySelector('article')
 for(const {key,title} of list){
 const l=document.createElement('label');l.style.cssText='background:#202e40;padding:8px;margin:0;border-radius:5px'
 l.innerHTML='<input type="checkbox" name="'+key+'" style="width:auto;display:inline"> '+title
 l.firstChild.checked=!!old[key];box.append(l)
 }
 const options=d.querySelector('section')
 options.innerHTML='<label>Sheet material<select name="metal"><option>Steel</option><option>Aluminum</option><option>Composite</option></select></label>'
 options.querySelector('select').value=old.metal||'Steel'
 options.insertAdjacentHTML('beforeend','<div class="row"><label>Weak zone Z (m)<input name="weakZ" type="number" step=".01" min="-100" max="100" required></label><label>Radius (m)<input name="radius" type="number" min=".05" max="50" step=".01" required></label></div>')
 options.querySelector('[name=weakZ]').value=old.weakZ??-1.8
 options.querySelector('[name=radius]').value=old.radius??.65
 options.insertAdjacentHTML('beforeend','<label>Corrosion age · years<input name="age" type="number" min="0" max="60" required></label>')
 options.querySelector('[name=age]').value=old.age??12
 // controls
 d.querySelector('button').onclick=()=>d.close()
 d.querySelector('#apply32').onclick=()=>{
 const cfg={}
 for(const i of d.querySelectorAll('input,select')){
 if(!i.reportValidity())return
 cfg[i.name]=i.type==='checkbox'?i.checked:i.type==='number'?+i.value:i.value
 }
 try{apply(cfg);d.close()}catch(e){d.querySelectorAll('p')[1].textContent=e.message}
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
export function prepare(r,c,point,link){
 if(c.chassis&&!r.nodes.some(n=>n.core32)){
 const shell=r.nodes.map((n,i)=>({n,i})).filter(a=>!a.n.hub&&!a.n.mount).sort((a,b)=>a.n.z-b.n.z)
 const bins=[]
 for(const p of shell){
 if(!bins.length||p.n.z-bins.at(-1)[0].n.z>.32)bins.push([])
 bins.at(-1).push(p)
 }
 let prev
 for(const bin of bins){
 if(bin.length<3)continue
 const center=new V()
 for(const {n} of bin)center.add(n)
 center.divideScalar(bin.length)
 if(r.nodes.some(n=>center.distanceTo(n)<.16))continue
 const idx=r.nodes.length
 r.nodes.push({...point(center.x,center.y,center.z,7),core32:true,r:.04})
 for(const {i} of bin)r.beams.push({...link(idx,i,'Brace'),core32:true})
 if(prev!=null)r.beams.push({...link(prev,idx),core32:true})
 prev=idx
 }
 if(prev==null)throw Error('Chassis generation needs three shell nodes at a common longitudinal station.')
 }
 if(c.ladder&&!r.nodes.some(n=>n.rail32)){
 const shell=r.nodes.map((n,i)=>({n,i})).filter(a=>!a.n.hub&&!a.n.core32&&!a.n.mount)
 const bounds=new T.Box3().setFromPoints(shell.map(a=>a.n))
 const size=bounds.getSize(new V()),center=bounds.getCenter(new V())
 if(size.x<.4||size.z<1)throw Error('Choose a wider and longer vehicle for ladder rails.')
 let prev
 for(let j=0;j<5;j++){
 const row=[]
 for(const side of [-1,1]){
 const p=point(center.x+side*size.x*.28,bounds.min.y-.15,center.z+(j-2)*size.z*.2,12)
 const i=r.nodes.push({...p,r:.045,rail32:true})-1
 row.push(i)
 const near=shell.slice().sort((a,b)=>new V().copy(p).distanceTo(a.n)-new V().copy(p).distanceTo(b.n))
 for(const a of near.slice(0,3))r.beams.push({...link(i,a.i,'Brace'),mount32:true,k:370000,c:2000,limit:.55})
 }
 r.beams.push({...link(...row),rail32:true})
 if(prev)for(const a of row)for(const b of prev)r.beams.push({...link(a,b),rail32:true})
 prev=row
 }
 }
 // generation
}
let driver,save
export function open(cfg,getDriver,commit){
 close();if(!cfg||!list.some(f=>cfg[f.key]))return
 driver=getDriver;save=commit
 const hud=document.createElement('details');hud.open=true;hud.id='live32'
 hud.style.cssText='position:fixed;right:12px;bottom:135px;z-index:140;color:#e0f5ff;background:#0d1c2ef2;border:1px solid #517687;border-radius:8px;max-width:355px;max-height:47vh;overflow:auto;padding:10px;font:12px/1.5 system-ui'
 hud.innerHTML='<summary>BODY 32 · STRUCTURES</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 action('pulse32','Front impact',s=>{
 const nodes=s.nodes.filter(u=>!u.n.hub),nose=Math.min(...nodes.map(u=>u.n.z))
 for(const u of nodes)if(u.n.z<nose+.23)u.v.addScaledVector(s.forward,-17)
 })
 if(cfg.persist)action('saveBody32','Keep damage',(s,d)=>{
 save(s,snapshot(s));d.stats.saved='Damage saved to scene'
 })
 if(cfg.repair){
 action('pull32','Straighten 50%',s=>repair(s,.5))
 action('restore32','Full repair',s=>repair(s,1))
 }
 if(cfg.press)action('press32','Toggle roof press',(s,d)=>{d.pressing=!d.pressing})
 // actions
}
function action(id,title,fn){
 const b=document.createElement('button');b.id=id;b.textContent=title;b.style.margin='3px'
 b.onclick=()=>{const s=driver();if(s?.body32)fn(s,s.body32)}
 $('live32').append(b)
}
export function close(){$('live32')?.remove();driver=save=null}
export function attach(s,cfg){
 if(!cfg||!list.some(f=>cfg[f.key]))return
 const d=s.body32={cfg,stats:{},before:[],after:[],project:[],draw:[],breaks:[],ticks:0}
 for(const f of list)if(cfg[f.key])f.init(s,d)
}
export function tick(s,h){
 const d=s.body32;if(!d)return
 d.ticks++;for(const fn of d.before)fn(h)
}
export function project(s,h){if(s.body32)for(const fn of s.body32.project)fn(h)}
export function finish(s,h){if(s.body32)for(const fn of s.body32.after)fn(h)}
export function render(){
 const hud=$('live32');if(!hud)return
 const s=driver(),d=s?.body32
 if(!d){hud.querySelector('div').textContent='Select a soft-body vehicle';return}
 for(const fn of d.draw)fn()
 hud.querySelector('div').textContent=['Steps '+d.ticks+' · broken '+s.broken.size,...Object.values(d.stats)].join('\n')
}
const key=(a,b)=>Math.min(a,b)*1000+Math.max(a,b)
const edges=s=>new Map(s.beams.map(b=>[key(b.e.a,b.e.b),b]))
const body=s=>s.beams.filter(b=>!b.a.n.hub&&!b.b.n.hub&&!b.e.stroke)
const midpoint=b=>(b.a.n.z+b.b.n.z)/2
function volumeCells(s){
 const map=edges(s),cells=[],seen=new Set()
 for(const f of s.skin){
 const base=[f.a,f.b,f.c],ab=f.b.p.clone().sub(f.a.p),ac=f.c.p.clone().sub(f.a.p),normal=ab.cross(ac)
 for(const u of s.nodes){
 if(u.n.hub||base.includes(u)||!base.every(v=>map.has(key(v.id,u.id))))continue
 const vol=normal.dot(u.p.clone().sub(f.a.p))
 if(Math.abs(vol)<.003)continue
 const nodes=[...base,u],id=nodes.map(n=>n.id).sort((a,b)=>a-b).join('/')
 if(seen.has(id))continue
 seen.add(id)
 const links=nodes.flatMap((v,i)=>nodes.slice(i+1).map(t=>map.get(key(v.id,t.id)))).filter(Boolean)
 cells.push({nodes,vol,links})
 }
 }
 return cells
}
feature('volume','Tetrahedral volume constraints',(s,d)=>{
 const cells=volumeCells(s),g=[new V(),new V(),new V(),new V()],x=new V(),y=new V(),z=new V()
 let peak=0
 d.project.push(h=>{
 for(const cell of cells){
 if(cell.links.some(b=>b.broken))continue
 const n=cell.nodes,a=n[0].p
 x.subVectors(n[1].p,a);y.subVectors(n[2].p,a);z.subVectors(n[3].p,a)
 g[1].crossVectors(y,z);g[2].crossVectors(z,x);g[3].crossVectors(x,y)
 g[0].copy(g[1]).add(g[2]).add(g[3]).negate()
 const error=z.dot(g[3])-cell.vol
 peak=Math.max(peak,Math.abs(error/cell.vol))
 let den=2e-7/(h*h)
 for(let i=0;i<4;i++)den+=n[i].w*g[i].lengthSq()
 for(let i=0;i<4;i++)n[i].p.addScaledVector(g[i],-error*n[i].w/den)
 }
 })
 d.draw.push(()=>d.stats.volume='Volume cells '+cells.length+' · peak strain '+(100*peak).toFixed(3)+'%')
})
feature('chassis','Generate internal spine and braces',(s,d)=>{
 d.stats.chassis='Spine nodes '+s.nodes.filter(u=>u.n.core32).length+' · internal beams '+s.beams.filter(b=>b.e.core32).length
})
function welds(s,d){
 if(d.spots)return d.spots
 const boundary=new Set(s.skin.flatMap(({a,b,c})=>[key(a.id,b.id),key(a.id,c.id),key(b.id,c.id)]))
 const spots=d.spots=body(s).filter(b=>boundary.has(key(b.e.a,b.e.b)))
 const area=Math.PI*(.003**2)
 for(const b of spots){
 b.spot32={area,damage:0,peak:0,limit:area*240e6*Math.max(1,Math.round(b.initial/.075))}
 }
 let peak=0
 d.after.push(()=>{
 for(const b of spots)if(!b.broken){
 const q=b.spot32,force=Math.abs(b.force||0)
 q.ratio=force/q.limit
 q.peak=Math.max(q.peak,q.ratio);peak=Math.max(peak,q.ratio)
 if(q.ratio>1.4)b.failure25='Spot weld overload'
 }
 })
 d.draw.push(()=>d.stats.spots='Spot seams '+spots.length+' · peak load '+(peak*100).toFixed(2)+'%')
 return spots
}
feature('spots','6 mm spot welds',welds)
feature('seams','Progressive seam separation',(s,d)=>{
 const spots=welds(s,d)
 for(const b of spots)b.spot32.adj=spots.filter(a=>a!==b&&(a.a===b.a||a.b===b.a||a.a===b.b||a.b===b.b))
 let peak=0
 d.after.push(h=>{
 for(const b of spots)if(!b.broken){
 const q=b.spot32
 const stress=q.ratio*(1+.22*q.adj.filter(a=>a.broken).length)
 q.damage=Math.min(1,q.damage+h*110*Math.max(0,stress-.12)**2)
 b.seam32=1-.85*q.damage
 peak=Math.max(peak,q.damage)
 if(q.damage>=1)b.failure25='Weld separation'
 }
 })
 d.draw.push(()=>d.stats.seams='Weld damage '+(100*peak).toFixed(3)+'% · separated '+spots.filter(b=>b.broken).length)
})
function panels(s){
 const map=edges(s)
 return s.skin.map(({a,b,c,triangle})=>({a,b,c,triangle,area:triangle.getArea(),links:[map.get(key(a.id,b.id)),map.get(key(b.id,c.id)),map.get(key(a.id,c.id))].filter(Boolean)}))
}
feature('thin','Permanent sheet thinning',(s,d)=>{
 const faces=panels(s)
 let min=1
 d.after.push(()=>{
 for(const f of faces){
 if(f.area<1e-6||f.links.some(b=>b.broken))continue
 const stretch=f.triangle.getArea()/f.area
 if(stretch<=1.002)continue
 const ratio=Math.max(.2,1.002/stretch)
 min=Math.min(min,ratio)
 for(const b of f.links)b.thickness32=Math.min(b.thickness32??1,ratio)
 }
 })
 d.draw.push(()=>d.stats.thin='Minimum gauge '+min.toFixed(5)+' mm')
})
function setupBeam(b){
 if(!b.edit32){b.e={...b.e};b.edit32=true}
 return b.e
}
feature('fracture','Material fracture and grain',(s,d)=>{
 const metal=d.cfg.metal,params={Steel:[1,1,.12],Aluminum:[.68,.72,.24],Composite:[1.15,.48,.5]}[metal]||[1,1,.12]
 const bars=body(s)
 for(const b of bars){
 const e=setupBeam(b),grain=Math.abs(b.a.n.x-b.b.n.x)/b.initial
 e.k*=params[0];e.limit*=params[1]*(1-params[2]*Math.min(1,grain));e.yieldAt=Math.min(e.limit*.8,e.yieldAt*params[1])
 }
 d.breaks.push(b=>{
 if(!bars.includes(b))return
 for(const a of bars)if(!a.broken&&a!==b&&(a.a===b.a||a.b===b.a||a.a===b.b||a.b===b.b))a.e.limit*=1-params[2]*.2
 })
 d.draw.push(()=>d.stats.fracture=metal+' · grain adjusted '+bars.length+' · fractures '+bars.filter(b=>b.broken).length)
})
function hinges(s){
 const seams=new Map(),out=[]
 for(const {a,b,c} of s.skin)for(const [u,v,p] of [[a,b,c],[b,c,a],[c,a,b]]){
 const k=key(u.id,v.id),q=seams.get(k)
 if(q&&p!==q){
 const rest=p.p.distanceTo(q.p)
 if(rest>.05)out.push({u,v,p,q,rest,initial:rest,edge:k})
 }else seams.set(k,p)
 }
 return out
}
feature('fold','Plastic sheet hinges',(s,d)=>{
 const joints=hinges(s),axis=new V(),delta=new V(),normal=new V()
 const a=new V(),b=new V(),pa=new V(),pb=new V()
 function dihedral(j){
 axis.subVectors(j.v.p,j.u.p).normalize()
 pa.subVectors(j.p.p,j.u.p);pb.subVectors(j.q.p,j.u.p)
 a.crossVectors(axis,pa).normalize();b.crossVectors(pb,axis).normalize()
 return Math.atan2(normal.crossVectors(a,b).dot(axis),a.dot(b))
 }
 for(const j of joints)j.angle=dihedral(j)
 let peak=0
 d.project.push(h=>{
 for(const j of joints){
 if(s.broken.has(j.edge))continue
 const {u,v,p,q}=j
 const diff=dihedral(j)-j.angle
 const bend=Math.atan2(Math.sin(diff),Math.cos(diff))
 if(Math.abs(bend)>.09)j.angle+=bend*Math.min(.3,42*h)
 const impulse=clamp(bend*140*h*h,-.0002,.0002)
 // Angular gradient at each wing, balanced by reactions along the shared edge.
 const length=Math.max(.04,u.p.distanceTo(v.p))
 for(const [node,arm,n] of [[p,pa,a],[q,pb,b]]){
 const foot=arm.dot(axis)/length
 const lever=Math.sqrt(Math.max(.01,arm.lengthSq()-arm.dot(axis)**2))
 const amount=impulse/lever
 node.p.addScaledVector(n,amount*node.w)
 u.p.addScaledVector(n,-(1-foot)*amount*u.w)
 v.p.addScaledVector(n,-foot*amount*v.w)
 }
 delta.subVectors(p.p,q.p)
 const len=delta.length()
 if(len<.001)continue
 const error=len-j.rest
 if(Math.abs(error)>.008)j.rest+=error*Math.min(.3,65*h)
 peak=Math.max(peak,Math.abs(j.rest-j.initial))
 // Resist cross-edge bending with a yielding diagonal. Equal and opposite impulses.
 delta.multiplyScalar(-error/(len*(p.w+q.w+.00004/(h*h))))
 p.p.addScaledVector(delta,p.w);q.p.addScaledVector(delta,-q.w)
 }
 })
 d.draw.push(()=>d.stats.fold='Sheet hinges '+joints.length+' · set '+(peak*1000).toFixed(2)+' mm')
})
feature('weak','Localized weakness',(s,d)=>{
 let n=0
 for(const b of body(s)){
 const weight=1-Math.abs(midpoint(b)-d.cfg.weakZ)/d.cfg.radius
 if(weight<=0)continue
 const e=setupBeam(b)
 e.k*=1-.45*weight;e.yieldAt*=1-.68*weight;e.limit*=1-.38*weight;n++
 }
 d.stats.weak='Weak zone · '+n+' members'
})
feature('twist','Chassis torsion',(s,d)=>{
 const shell=s.nodes.filter(u=>!u.n.hub&&!u.n.core32)
 const stations=[]
 for(const u of shell.sort((a,b)=>a.n.z-b.n.z)){
 if(!stations.length||u.n.z-stations.at(-1)[0].n.z>.15)stations.push([])
 stations.at(-1).push(u)
 }
 const rails=stations.map(row=>row.sort((a,b)=>a.n.x-b.n.x||a.n.y-b.n.y)).filter(row=>row.at(-1).n.x-row[0].n.x>.3).map(row=>[row[0],row.at(-1)])
 const pairs=[]
 for(let i=1;i<rails.length;i++){
 const nodes=[...rails[i-1],...rails[i]]
 const x=new V(),y=new V(),axis=new V(),normal=new V()
 function angle(){
 const [a,b,c,e]=nodes
 x.subVectors(b.p,a.p).normalize();y.subVectors(e.p,c.p).normalize()
 axis.addVectors(c.p,e.p).sub(a.p).sub(b.p).normalize()
 return Math.atan2(normal.crossVectors(x,y).dot(axis),x.dot(y))
 }
 pairs.push({nodes,angle,rest:angle(),axis,x,y})
 }
 let peak=0
 d.project.push(h=>{
 for(const j of pairs){
 const delta=j.angle()-j.rest
 const twist=Math.atan2(Math.sin(delta),Math.cos(delta))
 peak=Math.max(peak,Math.abs(twist))
 const torque=clamp(twist*14000,-1800,1800)*h*h
 for(const k of [0,2]){
 const a=j.nodes[k],b=j.nodes[k+1]
 const impulse=new V().crossVectors(j.axis,k?j.y:j.x).multiplyScalar((k?-1:1)*torque/Math.max(.3,a.p.distanceTo(b.p)))
 a.p.addScaledVector(impulse,-a.w);b.p.addScaledVector(impulse,b.w)
 }
 }
 })
 d.draw.push(()=>d.stats.twist='Torsion spans '+pairs.length+' · peak '+(peak*180/Math.PI).toFixed(4)+'°')
})
feature('ladder','Build ladder frame and isolators',(s,d)=>{
 const mounts=s.beams.filter(b=>b.e.mount32)
 d.draw.push(()=>d.stats.ladder='Ladder frame · '+mounts.filter(b=>!b.broken).length+' mounts intact')
})
feature('shell','Load-bearing unibody shell',(s,d)=>{
 const shared=new Map()
 for(const f of panels(s))for(const b of f.links)shared.set(b,(shared.get(b)||0)+1)
 for(const [b,n] of shared){
 const e=setupBeam(b)
 e.k*=1+.32*n;e.c*=1.15;e.yieldAt*=1.05
 }
 d.breaks.push(b=>{
 if(!shared.has(b))return
 for(const a of shared.keys())if(a.a===b.a||a.b===b.a||a.a===b.b||a.b===b.b)a.e.k*=.92
 })
 d.stats.shell='Unibody load paths '+shared.size
})
function surfaceSkin(s,d){
 if(d.skin)return
 const shell=s.def.faces
 const tri=new T.Triangle(),near=new V(),bary=new V(),offset=new V(),e1=new V(),e2=new V(),normal=new V()
 function axes(){
 e1.subVectors(tri.b,tri.a).normalize();tri.getNormal(normal);e2.crossVectors(normal,e1)
 }
 let bound=0
 d.skin=(p,anchors,i,pos,ids)=>{
 if(anchors[i]===undefined){
 let best=Infinity,anchor=null
 for(const {a,b,c} of shell){
 if(!ids.includes(a)||!ids.includes(b)||!ids.includes(c))continue
 tri.set(s.def.nodes[a],s.def.nodes[b],s.def.nodes[c])
 if(tri.getArea()<1e-7)continue
 tri.closestPointToPoint(p,near)
 const dist=near.distanceToSquared(p)
 if(dist>=best)continue
 best=dist;tri.getBarycoord(near,bary);axes();offset.subVectors(p,near)
 anchor={a,b,c,w:bary.clone(),x:offset.dot(e1),y:offset.dot(e2),z:offset.dot(normal)}
 }
 anchors[i]=anchor;if(anchor)bound++
 }
 const t=anchors[i];if(!t)return false
 if(d.cfg.imported&&[key(t.a,t.b),key(t.a,t.c),key(t.b,t.c)].some(k=>s.broken.has(k))){
 const id=t.w.x>=t.w.y&&t.w.x>=t.w.z?t.a:t.w.y>=t.w.z?t.b:t.c
 p.sub(s.def.nodes[id]).applyQuaternion(s.rotation).add(pos[id]);return true
 }
 tri.set(pos[t.a],pos[t.b],pos[t.c]);if(tri.getArea()<1e-7)return false
 axes()
 const rest=p.clone().sub(s.center).applyQuaternion(s.rotation)
 p.copy(tri.a).multiplyScalar(t.w.x).addScaledVector(tri.b,t.w.y).addScaledVector(tri.c,t.w.z)
 p.addScaledVector(e1,t.x).addScaledVector(e2,t.y).addScaledVector(normal,t.z)
 d.skinDelta=Math.max(d.skinDelta||0,p.distanceTo(rest))
 return true
 }
 d.draw.push(()=>d.stats.skin='Surface anchors '+bound+' · displacement '+((d.skinDelta||0)*1000).toFixed(2)+' mm')
}
feature('skin','Surface-frame mesh skinning',surfaceSkin)
feature('imported','Fracture-aware GLB deformation',(s,d)=>{
 surfaceSkin(s,d)
 let meshes=0
 s.mesh.traverse(m=>{if(m.userData.skinBound)meshes++})
 d.stats.imported=meshes?'Deforming GLB parts '+meshes:'Bind a GLB in Frame Lab → Mesh binding'
})
feature('precise','Deforming panel collision surfaces',(s,d)=>{
 const center=new V(),closest=new V(),delta=new V(),normal=new V()
 let checks=0,hits=0
 d.after.push(()=>{
 for(const f of s.skin){
 if(!f.live||f.triangle.getArea()<1e-7)continue
 checks++
 f.triangle.getMidpoint(center)
 for(const obstacle of s.colliders){
 if(obstacle.m.shape!=='Box'||obstacle.m.r.some(x=>x!==0)||!obstacle.box.intersectsBox(f.bounds))continue
 if(!obstacle.box.intersectsTriangle(f.triangle))continue
 // Resolve a panel interior crossing using its plane and the box support vertex.
 const b=obstacle.box
 b.getCenter(closest);delta.subVectors(center,closest)
 f.triangle.getNormal(normal)
 if(delta.dot(normal)<0)normal.negate()
 const depth=.5*((b.max.x-b.min.x)*Math.abs(normal.x)+(b.max.y-b.min.y)*Math.abs(normal.y)+(b.max.z-b.min.z)*Math.abs(normal.z))-delta.dot(normal)
 if(depth<=0)continue
 hits++
 for(const u of [f.a,f.b,f.c]){
 u.v.addScaledVector(normal,-Math.min(0,u.v.dot(normal))*.3)
 u.p.addScaledVector(normal,Math.min(.003,depth*.1))
 }
 }
 }
 })
 d.draw.push(()=>d.stats.panels='Panel checks '+checks+' · interior hits '+hits)
})
function snapshot(s){
 const inv=s.rotation.clone().invert()
 return {points:s.nodes.map(u=>u.p.clone().sub(s.mesh.position).applyQuaternion(inv).add(s.center).toArray()),marks:s.nodes.map(u=>u.scuff||0),links:s.beams.map(b=>[b.rest,b.broken]),ids:s.beams.map(b=>key(b.e.a,b.e.b))}
}
feature('persist','Keep dents and scratches',(s,d)=>{
 const a=s.obj.damage32
 if(a?.points?.length===s.nodes.length&&a.links?.length===s.beams.length&&s.beams.every((b,i)=>a.ids?.[i]===key(b.e.a,b.e.b))){
 s.nodes.forEach((u,i)=>{
 u.p.fromArray(a.points[i]).sub(s.center).applyQuaternion(s.rotation).add(s.mesh.position);u.old.copy(u.p);u.scuff=a.marks[i]
 })
 s.beams.forEach((b,i)=>{
 b.rest=a.links[i][0];b.broken=a.links[i][1];if(b.broken)s.broken.add(a.ids[i])
 })
 d.restored=true;d.stats.saved='Damage restored'
 }
 d.after.push(()=>{
 for(const b of s.beams){
 const wear=clamp(((b.peak||0)-.01)*4,0,1)
 if(wear)for(const u of [b.a,b.b])u.scuff=Math.max(u.scuff||0,wear)
 }
 })
 d.draw.push(()=>d.stats.marks='Scarred nodes '+s.nodes.filter(u=>u.scuff>0).length)
})
function repair(s,amount){
 const d=s.body32
 if(s.speed>1){d.stats.repair='Stop vehicle before repair';return}
 for(const u of s.nodes){
 const goal=new V().copy(u.n).sub(s.center).applyQuaternion(s.rotation).add(s.mesh.position)
 u.p.lerp(goal,amount);u.old.copy(u.p);u.v.set(0,0,0);u.omega=0;u.scuff=(u.scuff||0)*(1-amount)
 }
 for(const b of s.beams){
 b.rest+=(b.initial-b.rest)*amount;b.lambda=0;b.peak=0;b.strain=0
 if(amount===1){
 b.broken=false;b.fatigue=0;b.failure25=null;b.reason=null;b.thickness32=1;b.seam32=1
 if(b.spot32){b.spot32.damage=0;b.spot32.peak=0}
 }
 }
 if(amount===1){s.broken.clear();s.damage=0;s.rebuild32();if(d.cfg.persist)save(s,null)}
 d.stats.repair=amount===1?'Structure repaired':'Straightened halfway'
}
feature('repair','Straightening and structural repair',(s,d)=>{
 d.stats.repair='Repair below 3.6 km/h'
})
feature('rust','Corrosion by age and exposure',(s,d)=>{
 const bars=body(s)
 let worst=0
 const floor=Math.min(...s.nodes.map(u=>u.n.y))
 for(const b of bars){
 const h=(b.a.n.y+b.b.n.y)*.5-floor
 const nearTire=s.hubs.some(u=>u.p.distanceTo(b.a.p)<.85)
 const loss=clamp(1-Math.exp(-.021*d.cfg.age*(nearTire?1.8:1)/(1+h*3)),0,.8)
 b.rust32=loss;worst=Math.max(worst,loss)
 const e=setupBeam(b);e.k*=1-loss;e.limit*=1-.65*loss;e.yieldAt*=1-.7*loss
 }
 d.stats.rust='Maximum section loss '+(100*worst).toFixed(1)+'%'
})
feature('parts','Component contact pairs',(s,d)=>{
 const normal=new V(),velocity=new V()
 const samples=s.rods.flatMap(b=>[.25,.5,.75].map(t=>({b,t,p:new V()})))
 function place(){for(const {b,t,p} of samples)p.lerpVectors(b.a.p,b.b.p,t)}
 place()
 const pairs=[]
 for(let i=0;i<samples.length;i++)for(let j=i+1;j<samples.length;j++){
 const a=samples[i],b=samples[j],l=a.b,r=b.b
 if(l.a===r.a||l.a===r.b||l.b===r.a||l.b===r.b)continue
 const radius=(l.e.rail32||r.e.rail32)?.085:.058
 if(a.p.distanceToSquared(b.p)>(radius+.018)**2)pairs.push({a,b,radius})
 }
 let hits=0
 d.after.push(()=>{
 place()
 for(const {a,b,radius} of pairs){
 if(a.b.broken||b.b.broken||Math.abs(a.p.z-b.p.z)>radius)continue
 normal.subVectors(a.p,b.p)
 const dist=normal.length()
 if(dist>=radius||dist<1e-7)continue
 hits++;normal.divideScalar(dist)
 const terms=[[a.b.a,1-a.t],[a.b.b,a.t],[b.b.a,b.t-1],[b.b.b,-b.t]]
 velocity.set(0,0,0);let inv=0
 for(const [u,k] of terms){velocity.addScaledVector(u.v,k);inv+=u.w*k*k}
 const j=Math.max(0,-velocity.dot(normal))/inv
 for(const [u,k] of terms){
 u.v.addScaledVector(normal,j*k*u.w)
 u.p.addScaledVector(normal,.15*(radius-dist)*k*u.w/inv)
 }
 }
 })
 d.draw.push(()=>d.stats.parts='Component pairs '+pairs.length+' · contacts '+hits)
})
feature('press','Roof crush test',(s,d)=>{
 let drop=0,peak=0,work=0
 const top=Math.max(...s.nodes.map(u=>u.p.y+u.n.r))
 const floor=Math.min(...s.nodes.map(u=>u.p.y-u.n.r))
 d.after.push(h=>{
 if(!d.pressing)return
 drop=Math.min(drop+h*.65,(top-floor)*.76)
 let force=0
 for(const u of s.nodes){
 const depth=u.p.y+u.n.r-top+drop
 if(depth<=0)continue
 const load=clamp(depth*310000+1500*(u.v.y+.65),0,50000)
 force+=load
 u.v.y-=load*h*u.w
 }
 peak=Math.max(peak,force);work+=force*.65*h
 if(drop>=(top-floor)*.76)d.pressing=false
 })
 d.draw.push(()=>d.stats.press='Press travel '+Math.round(drop*1000)+' mm · peak '+Math.round(peak/1000)+' kN · '+Math.round(work)+' J')
})
feature('energy','Crash energy heat map',(s,d)=>{
 let peak=0
 d.after.push(()=>{
 let sum=0
 for(const b of s.beams)if(!b.broken){
 const joules=.5*b.e.k*(b.rest-b.a.p.distanceTo(b.b.p))**2
 sum+=joules
 b.peakJ32=Math.max(b.peakJ32||0,joules)
 for(const u of [b.a,b.b])u.peakJ32=Math.max(u.peakJ32||0,joules)
 }
 peak=Math.max(peak,sum)
 })
 d.draw.push(()=>d.stats.energy='Peak elastic energy '+peak.toFixed(1)+' J · blue 0 → red 100 J per beam')
})
// features
