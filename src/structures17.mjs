import * as T from 'three'
const V=T.Vector3,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const fields=[
 ['kind','Structure',['Building','Bridge']],
 ['x','Centre X (m)',0,-25,25],['z','Near end Z (m)',0,-10,24],
 ['floors','Stories',3,1,8],['bay','Bay width (m)',3,2,6],
 ['mass','Joint mass (kg)',180,50,2000],
 ['walls','Bearing walls',['On','Off']],
 ['soilKPa','Bearing capacity kPa',350,5,2000],['pad','Footing size m',1.1,.35,3],
 ['material','Frame material',['Steel','Reinforced concrete']],
 ['span','Bridge length m',18,10,20],
 ['cables','Suspension cables',['Off','On']],
 ['rating','Load limit (t)',8,.1,100],
 ['yieldPct','Steel yield %',.45,.05,6],
 ['cascade','Failure transfer %',20,0,100],
 ['fracture','Fracture mode',['Ductile','Brittle','Fatigue']],['rupture','Failure strain %',10.5,.1,60],['toughness','Impact limit kN s',6.4,.1,100],
 ['quake','Peak acceleration g',.65,.05,3],['frequency','Frequency Hz',2,.5,8],
 // controls
]
export function editor(saved,apply){
 const box=document.createElement('dialog')
 box.id='structure17'
 box.innerHTML=`<style>
 #structure17{background:#111f2c;color:#e4f1f7;width:min(650px,92vw);border:1px solid #486077;border-radius:12px;padding:20px;max-height:88vh;overflow:auto}
 #structure17 p{color:#add0de;line-height:1.5}
 #structure17 section{display:grid;grid-template-rows:none;grid-template-columns:1fr 1fr;gap:6px}
 #structure17 label{margin:0;display:flex;align-items:center;justify-content:space-between;background:#20384a;gap:5px;padding:8px;border-radius:4px}
 #structure17 input,#structure17 select{width:96px;min-width:0;color:#dcf5ff;background:#0e1e29;padding:4px}
 #structure17 footer{position:sticky;bottom:-20px;background:#111f2c;padding:10px 0;display:flex;gap:7px;margin-top:14px;flex-wrap:wrap}
 #structure17 h2{margin:0}#structure17 input{max-width:40%}
 @media(max-width:660px){#structure17 section{grid-template-columns:1fr}}
 #structure17 button:last-child{background:#7ce4c6;color:#153133}
 </style><h2>Structures</h2><p>Place a structure along negative Z. Apply keeps the current scene. A new range replaces it and places a vehicle facing the structure. Press Play to simulate.</p>
 <section></section><footer><button id="cancel17">Cancel</button><button id="clear17">Remove</button><button id="truck17">New truck range</button><button id="rig17">New rig range</button><button id="apply17">Apply</button></footer>`
 const entries=[]
 for(const [key,title,base,min,max] of fields){
  const label=document.createElement('label'),list=Array.isArray(base)
  const e=document.createElement(list?'select':'input')
  if(list)for(const option of base)e.add(new Option(option,option))
  else Object.assign(e,{type:'number',min,max,step:'any',required:true})
  e.id='s17_'+key;e.value=saved?.[key]??(list?base[0]:base)
  label.append(title,e);box.querySelector('section').append(label);entries.push([key,e,list])
 }
 function relevant(){
  const bridge=box.querySelector('#s17_kind').value==='Bridge'
  for(const [key,input] of entries){
   const active=['rating','span','cables'].includes(key)?bridge:['pad','soilKPa','floors','walls'].includes(key)?!bridge:true
   input.parentElement.style.display=active?'flex':'none'
  }
 }
 box.querySelector('#s17_kind').onchange=relevant;relevant()
 box.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  const id=e.target.id
  if(id!=='cancel17'){
   if(id!=='clear17'&&entries.some(([,input])=>!input.reportValidity()))return
   apply(id==='clear17'?null:Object.fromEntries(entries.map(([k,v,list])=>[k,list?v.value:+v.value])),id)
  }
  box.close()
 }
 box.onclose=()=>box.remove();document.body.append(box);box.showModal()
}
const layers=[]
layers.push(w=>{
 if(!w.rows||w.c.walls==='Off')return
 const walls=[]
 for(let j=1;j<w.rows.length;j++)for(const [i,k] of [[0,3],[2,5],[3,4],[4,5]]){
  const [a,b,c,d]=[w.rows[j-1][i],w.rows[j-1][k],w.rows[j][k],w.rows[j][i]]
  const center=w.node((a.p.x+c.p.x)/2,(a.p.y+c.p.y)/2,(a.p.z+c.p.z)/2)
  const ribs=[a,b,c,d].map(n=>w.tie(n,center,'Wall',.2))
  for(const e of ribs)e.k=4e7
  const m=w.mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3)),0x98a7ad)
  m.frustumCulled=false
  walls.push({m,ribs,points:[a,b,c,a,c,d]})
 }
 w.walls=walls
 w.render.push(()=>{
  let force=0,live=0
  for(const {m,ribs,points} of walls){
   m.visible=ribs.every(e=>!e.broken)
   if(!m.visible)continue
   live++
   const pos=m.geometry.attributes.position
   points.forEach(({p},i)=>pos.setXYZ(i,p.x,p.y,p.z))
   pos.needsUpdate=true;m.geometry.computeVertexNormals()
   for(const e of ribs)force+=e.load
  }
  w.stats.walls='Bearing walls '+live+' · axial '+(force/1000).toFixed(1)+' kN'
 })
})
layers.push(w=>{
 if(!w.rows)return
 const bases=w.rows[0].map(n=>{
  const m=w.mesh(new T.BoxGeometry(w.c.pad,.34,w.c.pad),0x657582)
  return {m,n,sink:0}
 })
 w.bases=bases
 w.updates.push(dt=>{
  let worst=0,settled=0
  for(const b of bases){
   const n=b.n,ground=w.api.height(n.p.x,n.p.z)
   const load=n.links.reduce((sum,e)=>sum+(e.broken?0:Math.abs(e.a.p.y-e.b.p.y)*e.load/e.rest),0)
   const stress=load/(1000*w.c.pad**2)
   worst=Math.max(stress,worst)
   b.sink=Math.min(1.5,b.sink+dt*clamp(stress/w.c.soilKPa-1,0,4)*.16)
   n.p.y=Math.min(n.origin.y,Number.isFinite(ground)?ground:n.origin.y)-b.sink
   b.m.position.copy(n.p);b.m.position.y-=.1
   settled=Math.max(settled,n.origin.y-n.p.y)
  }
  w.stats.base='Footings '+worst.toFixed(1)+' kPa · settlement '+(settled*1000).toFixed(0)+' mm'
 })
})
layers.push(w=>{
 if(!w.rows)return
 const top=w.rows.at(-1)
 w.action('Undercut base',()=>{
  for(const n of w.rows[0])for(const e of n.links)w.sever(e,'Undercut')
 })
 w.updates.push(()=>{
  const connected=new Set(w.nodes.filter(n=>n.fixed))
  for(const n of connected)for(const e of n.links)if(!e.broken)connected.add(n===e.a?e.b:e.a)
  const drop=top.reduce((s,n)=>s+n.origin.y-n.p.y,0)/top.length
  w.stats.collapse='Unsupported '+(w.nodes.length-connected.size)+' · roof drop '+drop.toFixed(2)+' m'
 })
 w.floorContacts=()=>{
  for(const n of w.nodes)if(!n.fixed)for(const m of w.nodes){
   if(n.id<=m.id||m.fixed)continue
   const d=n.p.distanceToSquared(m.p)
   if(d<.0676&&d>0){
    const v=n.p.clone().sub(m.p).normalize().multiplyScalar((.26-Math.sqrt(d))*.5)
    n.p.add(v);m.p.sub(v)
   }
  }
 }
})
layers.push(w=>{
 if(w.c.material!=='Reinforced concrete')return
 const concrete=w.edges.filter(e=>e.type!=='Brace')
 for(const e of concrete){e.k*=1.8;e.color=0xabb2b3;e.mesh.material.color.set(e.color)}
 function crack(e){
  if(e.cracked||e.broken)return
  e.cracked=true;e.k*=.21;e.width*=.33;e.limit=.17
  e.mesh.material.color.set(0xb96849)
  e.body?.remove();e.body=null
  w.api.burst(e.mesh.position,'Glass',5)
 }
 w.hooks.push(e=>{if(e.type!=='Brace'&&Math.abs(e.strain)>.008)crack(e)})
 w.action('Spall column',()=>crack(concrete.find(e=>!e.broken&&!e.cracked)))
 w.updates.push(()=>{
  w.stats.bar='Concrete '+concrete.length+' · exposed rebar '+concrete.filter(e=>e.cracked&&!e.broken).length
 })
})
layers.unshift(w=>{
 if(w.c.kind!=='Bridge')return
 const c=w.c,rows=[],tiles=[],length=c.span/10
 for(let i=0;i<=10;i++){
  const row=[]
  for(const dy of [0,1.1])for(const side of [-1,1])row.push(w.node(c.x+side*c.bay,w.y+dy,c.z-i*length,i===0||i===10))
  rows.push(row)
  w.tie(row[0],row[1],'Cross',.12)
  for(let j=0;j<2;j++){
   w.tie(row[j],row[j+2],'Post')
   if(i)w.quad(rows[i-1][j],row[j],row[j+2],rows[i-1][j+2])
  }
  if(i){
   const prev=rows[i-1],m=w.mesh(new T.BoxGeometry(1,1,1),0x546672)
   m.scale.set(c.bay*2,.16,length+.015)
   const diagonal=w.tie(prev[0],row[1],'Deck',.09)
   tiles.push({m,row,prev,diagonal})
  }
 }
 w.bridge={rows,tiles}
 w.updates.push(()=>{
  for(const n of w.nodes)n.extra=0
  let tons=0
  for(const {p,m} of w.api.vehicles()){
   const t=(c.z-p.z)/length
   if(t<0||t>=10||Math.abs(p.x-c.x)>c.bay||Math.abs(p.y-w.y)>2.5)continue
   const tile=tiles[Math.floor(t)]
   if(tile.diagonal.broken)continue
   tons+=m/1000
   for(const row of [tile.prev,tile.row])for(const n of row.slice(0,2))n.extra+=9.81*m/(4*n.m)
  }
  w.tons=tons
  w.stats.deck='Deck load '+tons.toFixed(2)+' t · sag '+Math.round(1000*(w.y-rows[5][0].p.y))+' mm'
 })
 w.render.push(()=>{
  for(const t of tiles){
   const {m,row,prev,diagonal}=t
   m.visible=!diagonal.broken
   if(!m.visible){t.body?.remove();t.body=null;continue}
   const a=prev[0].p.clone().lerp(prev[1].p,.5),b=row[0].p.clone().lerp(row[1].p,.5)
   m.position.lerpVectors(a,b,.5);m.position.y-=.04
   m.rotation.x=Math.atan2(b.y-a.y,a.z-b.z)
   t.body??=w.api.box(m,()=>{})
   t.body?.sync()
  }
 })
 w.deckContact=(u,r,h,resolve)=>{
  const i=Math.floor((c.z-u.p.z)/length),t=tiles[i]
  if(!t||!t.m.visible||Math.abs(u.p.x-c.x)>c.bay)return
  const floor=t.m.position.y+.08-Math.tan(t.m.rotation.x)*(u.p.z-t.m.position.z)
  const depth=floor+r-u.p.y
  if(depth>0&&depth<r+.25)resolve(u,new V(0,1,0).applyQuaternion(t.m.quaternion),depth,h,false,'Metal')
 }
})
layers.push(w=>{
 if(!w.bridge||w.c.cables!=='On')return
 const ropes=[]
 for(let side=0;side<2;side++){
  let last
  for(const [i,row] of w.bridge.rows.entries()){
   const p=row[side].origin
   const n=w.node(p.x,w.y+2+4*((i-5)/5)**2,p.z,i===0||i===10)
   if(n.fixed)w.tie(row[side+2],n,'Tower',.28)
   else ropes.push(w.tie(row[side+2],n,'Hanger',.06))
   if(last)ropes.push(w.tie(last,n,'Cable',.1))
   last=n
  }
 }
 for(const e of ropes){
  e.tension=true;e.k=7e6;e.rest*=.998;e.color=0xd0dce6;e.mesh.material.color.set(e.color)
 }
 w.updates.push(()=>{
  w.stats.cables='Cables '+ropes.filter(e=>!e.broken).length+' · peak tension '+(Math.max(...ropes.map(e=>e.broken?0:e.load))/1000).toFixed(1)+' kN'
 })
})
layers.push(w=>{
 if(!w.bridge)return
 let fatigue=0
 w.resetWork.push(()=>fatigue=0)
 w.updates.push(dt=>{
  const ratio=w.tons/w.c.rating
  fatigue+=dt*Math.max(0,ratio-1)
  if(fatigue>1){
   const i=clamp(Math.floor((w.c.z-w.api.player().z)*10/w.c.span),0,9)
   w.sever(w.bridge.tiles[i].diagonal,'Excess deck load')
  }
  w.stats.limit='Rating '+w.c.rating+' t · '+(fatigue>1?'Deck failed':ratio>1?'OVERLOAD':'Within rating')
 })
})
layers.push(w=>{
 if(w.c.material!=='Steel'||w.c.fracture==='Brittle')return
 const yielded=new Set()
 w.resetWork.push(()=>yielded.clear())
 w.hooks.push((e,h)=>{
  if(e.tension||Math.abs(e.strain)<w.c.yieldPct/100||Math.abs(e.strain)>e.limit)return
  const old=e.rest
  e.rest=clamp(old*(1+e.strain*h*28),e.initial*.65,e.initial*1.35)
  yielded.add(e)
 })
 w.action('Bend test',()=>{
  const e=w.edges.find(e=>!e.broken&&!e.b.fixed&&!e.a.fixed)
  if(e)e.b.v.addScaledVector(e.b.p.clone().sub(e.a.p).normalize(),10)
 })
 w.updates.push(()=>{w.stats.metal='Yielded '+yielded.size+' · permanent set '+[...yielded].reduce((s,e)=>s+1000*Math.abs(e.rest-e.initial),0).toFixed(2)+' mm'})
})
layers.push(w=>{
 const queue=[]
 let secondary=0
 w.resetWork.push(()=>{queue.length=0;secondary=0})
 w.onBreak.push(e=>{
  const shared=new Set([...e.a.links,...e.b.links])
  const live=[...shared].filter(b=>!b.broken)
  for(const b of live)queue.push({b,at:w.time+.09,shock:(.18+Math.min(1.2,e.load/180000+(e.impact||0)/8500))*w.c.cascade/100})
 })
 w.updates.push(()=>{
  while(queue.length&&queue[0].at<=w.time){
   const {b,shock}=queue.shift()
   if(b.broken)continue
   b.damage=(b.damage||0)+shock
   b.k*=Math.max(.25,1-shock*.45)
   if(b.damage>=1||Math.abs(b.strain)>b.limit*(1-b.damage)){w.sever(b,'Progressive failure');secondary++}
  }
  w.stats.progress='Redistributed '+w.edges.filter(e=>e.damage).length+' · secondary failures '+secondary
 })
})
layers.push(w=>{
 const menu=document.createElement('select')
 menu.id='member17';menu.setAttribute('aria-label','Structural member')
 menu.style.cssText='grid-column:1/-1;display:block;width:100%;padding:5px;background:#193445;color:white'
 for(const e of w.edges)menu.add(new Option('#'+e.id+' '+e.type+' · '+e.a.id+' → '+e.b.id,e.id))
 w.panel.lastChild.append(menu)
 w.selected=()=>w.edges[+menu.value]
 const index=w.edges.findIndex(e=>e.type==='Column'&&e.a.p.x===w.c.x)
 menu.selectedIndex=Math.max(0,index)
 const marker=w.mesh(new T.SphereGeometry(.17,10,8),0xffd058)
 marker.visible=!w.api.preview
 w.render.push(()=>{
  const e=w.selected()
  if(e)marker.position.lerpVectors(e.a.p,e.b.p,.5)
 })
 w.action('Breaker',()=>{
  const e=w.selected()
  if(!e)return
  w.sever(e,'Breaker');w.api.burst(marker.position,'Glass',8)
 })
 w.action('Wrecking ball',()=>{
  const target=w.selected()
  if(!target)return
  const q=marker.position.clone()
  for(const n of w.nodes)if(!n.fixed){
   const d=n.p.distanceTo(q)
   if(d<4)n.v.z-=Math.max(0,4-d)*6
  }
  target.impact=9000;w.sever(target,'Ball impact')
 })
 w.updates.push(()=>{const e=w.selected();if(e)w.stats.tool='Target #'+e.id+' · '+(e.broken?e.reason:'Connected')})
})
layers.push(w=>{
 let heating,clock=0
 w.resetWork.push(()=>heating=null)
 w.action('Toggle torch',()=>{heating=heating?null:w.selected()})
 w.updates.push(dt=>{
  clock+=dt
  for(const e of w.edges)if(e.temperature>20&&e!==heating)e.temperature=Math.max(20,e.temperature-dt*110)
  if(heating){
   const e=heating
   e.temperature=(e.temperature||20)+dt*1750
   if(clock>.08){w.api.burst(e.mesh.position,'Fire',3);clock=0}
   if(e.temperature>=1450||e.broken){w.sever(e,'Torch cut');heating=null}
  }
  const e=w.selected()
  w.stats.torch='Torch '+(heating?'on':'off')+' · '+Math.round(e?.temperature||20)+' °C'
 })
})
layers.push(w=>{
 w.rejoin=(e,quality)=>{
  e.rest=e.a.p.distanceTo(e.b.p)
  e.broken=false;e.damage=e.impact=e.strain=e.load=0;e.temperature=20;e.reason=''
  e.k=(e.originalK??e.k)*quality;e.limit=(e.originalLimit??.105)*quality
  e.welded=quality<1;e.mesh.visible=true
 }
 w.action('Weld',()=>{
  const e=w.selected()
  if(!e?.broken){w.stats.weld='Select a separated member';return}
  const length=e.a.p.distanceTo(e.b.p)
  if(length<.05||Math.abs(length-e.initial)>.25){w.stats.weld='Gap exceeds weld range';return}
  w.rejoin(e,.8);w.stats.weld='Welded #'+e.id+' · 80% strength';w.api.burst(e.mesh.position,'Fire',5)
 })
})
layers.push(w=>{
 for(const e of w.edges){
  e.limit=w.c.rupture/100
  e.capacity=1000*w.c.toughness
  if(w.c.fracture==='Brittle')e.limit*=.55
 }
 if(w.c.fracture==='Fatigue')w.hooks.push((e,h)=>{
  e.cycles=(e.cycles||0)+h*Math.pow(Math.abs(e.strain)/e.limit,2)*3
  if(e.cycles>=1)w.sever(e,'Fatigue')
 })
 w.updates.push(()=>{const e=w.selected();if(e)w.stats.fracture=w.c.fracture+' · fracture '+(e.limit*100).toFixed(2)+'% · '+Math.round(e.capacity)+' N s'})
})
layers.push(w=>{
 if(!w.walls)return
 const skins=[]
 for(const wall of w.walls){
  const {points,ribs}=wall
  for(let i=0;i<6;i+=3){
   const tri=new T.Triangle(points[i].p,points[i+1].p,points[i+2].p)
   skins.push({wall,tri,box:new T.Box3()})
  }
  wall.proxy=new T.Object3D()
 }
 w.render.push(()=>{
  let count=0
  for(const s of skins)if(s.wall.m.visible){
   s.box.setFromPoints([s.tri.a,s.tri.b,s.tri.c]).expandByScalar(.065);count++
  }
  for(const wall of w.walls){
   if(!wall.m.visible){wall.rb?.remove();wall.rb=null;continue}
   const m=wall.proxy,[a,b,c,,,d]=wall.points.map(n=>n.p)
   const ex=b.clone().sub(a).normalize(),ez=ex.clone().cross(d.clone().sub(a)).normalize(),ey=ez.clone().cross(ex)
   m.position.copy(a).add(b).add(c).add(d).multiplyScalar(.25)
   m.scale.set(a.distanceTo(b),a.distanceTo(d),.12)
   m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ex,ey,ez))
   wall.rb??=w.api.box(m,(v,mass,direction)=>{
    if(v>2)wall.ribs[0].b.v.addScaledVector(direction,Math.min(v,12))
    if(v*mass>wall.ribs[0].capacity)w.sever(wall.ribs[0],'Panel impact')
   })
   wall.rb?.sync()
  }
  w.stats.skin='Collision triangles '+count+' · mesh hits '+(w.skinHits||0)
 })
 const near=new V()
 w.skinContact=(u,r,h,resolve)=>{
  for(const {tri,box,wall} of skins){
   if(!wall.m.visible||box.distanceToPoint(u.p)>r)continue
   tri.closestPointToPoint(u.p,near)
   const normal=u.p.clone().sub(near),d=normal.length()
   if(!d||d>=r+.06)continue
   w.skinHits=(w.skinHits||0)+1
   normal.divideScalar(d)
   const speed=Math.max(0,-normal.dot(u.v))
   const n=wall.ribs[0].b
   n.v.addScaledVector(normal,-speed*u.n.m/n.m)
   resolve(u,normal,r+.06-d,h,false,'Concrete')
  }
 }
})
layers.push(w=>{
 const debris=[]
 w.onBreak.push(e=>{
  if(debris.length>=96)return
  const m=w.mesh(new T.BoxGeometry(1,1,1),e.color)
  m.scale.set(.44,.28,.44)
  m.position.lerpVectors(e.a.p,e.b.p,.5)
  const v=e.a.v.clone().lerp(e.b.v,.5).clampLength(0,6)
  v.x+=(e.id%5-2)*.6;v.z+=(e.id%3-1)*.75
  debris.push({m,v})
 })
 w.debris=debris
 w.updates.push(dt=>{
  let still=0
  for(const [i,q] of debris.entries()){
   const p=q.m.position
   q.v.y-=9.81*dt;p.addScaledVector(q.v,dt)
   let ground=w.api.height(p.x,p.z)
   if(!Number.isFinite(ground))ground=w.y
   for(let j=0;j<i;j++){
    const b=debris[j].m.position
    if(Math.abs(b.x-p.x)<.4&&Math.abs(b.z-p.z)<.4&&b.y<=p.y+.08)ground=Math.max(ground,b.y+.14)
   }
   if(p.y<=ground+.14){
    p.y=ground+.14;q.v.y=0;q.v.multiplyScalar(Math.exp(-dt*6));still++
   }
   q.body??=w.api.box(q.m,(v,mass,d)=>q.v.addScaledVector(d,Math.min(7,v*.65)))
   q.body?.sync()
  }
  w.stats.debris='Debris '+debris.length+' · settled '+still
 })
 w.rubbleContact=(u,r,h,resolve)=>{
  for(const b of debris){
   const normal=u.p.clone().sub(b.m.position),length=normal.length()
   if(length>0&&length<r+.2){
    normal.divideScalar(length)
    b.v.addScaledVector(u.v,.025);resolve(u,normal,r+.2-length,h,false,'Rock')
   }
  }
 }
})
layers.push(w=>{
 let report=true
 w.action('Inspect',()=>{report=!report})
 w.action('Find worst',()=>{
  const top=w.edges.reduce((a,b)=>b.peak/b.limit>a.peak/a.limit?b:a)
  w.panel.querySelector('select').value=top.id
 })
 w.updates.push(()=>{
  const e=w.selected()
  if(!report||!e){delete w.stats.inspect;return}
  const len=e.a.p.distanceTo(e.b.p)
  w.stats.inspect=e.type+' '+e.a.id+' → '+e.b.id+' · '+len.toFixed(3)+' m · '+(e.broken?0:e.load*.001).toFixed(2)+' kN\nStrain '+(100*e.strain).toFixed(3)+'% · peak '+(100*e.peak).toFixed(3)+'% · damage '+Math.min(100,Math.round(100*(e.broken?1:e.damage||0)))+'%'
 })
})
layers.push(w=>{
 let heat=false
 w.action('Stress map',()=>heat=!heat)
 w.render.push(()=>{
  let max=0
  for(const e of w.edges)if(!e.broken){
   const ratio=Math.abs(e.strain)/e.limit
   max=Math.max(max,ratio)
   if(heat)e.mesh.material.color.setHSL(.6*(1-clamp(Math.sqrt(ratio),0,1)),.95,.55)
   else e.mesh.material.color.set(e.cracked?0xb96849:e.color)
  }
  for(const wall of w.walls||[]){
   const mat=wall.m.material
   if(mat.transparent!==heat){mat.transparent=heat;mat.needsUpdate=true}
   mat.opacity=heat?.19:1
  }
  w.stats.heat=heat?'Stress map · blue → red · peak utilization '+(100*max).toFixed(2)+'%':''
 })
})
layers.push(w=>{
 let since=-1
 w.resetWork.push(()=>since=-1)
 w.action('Earthquake',()=>since=0)
 w.updates.push(dt=>{
  if(since<0)return
  since=Math.min(8,since+dt)
  const omega=2*Math.PI*w.c.frequency
  const a=w.c.quake*9.81*Math.sin(Math.PI*since/8)
  const offset=a*Math.sin(omega*since)/omega**2
  for(const n of w.nodes)if(n.fixed){
   n.p.x=n.origin.x+offset;n.p.z=n.origin.z+.45*a*Math.sin(omega*since*.8)/omega**2
  }
  w.api.shake(a*Math.sin(omega*since),dt)
  w.stats.quake=since===8?'Quake ended':'Quake · ground shift '+Math.round(Math.abs(offset)*1000)+' mm'
  if(since===8)since=-1
 })
})
layers.push(w=>{
 let repairs=0
 function fix(e){
  const length=e.a.p.distanceTo(e.b.p)
  if(length<.05||Math.abs(e.initial-length)>e.initial*.25)return false
  w.rejoin(e,1)
  e.rest=e.initial;e.cracked=false;e.width=e.originalWidth;e.cycles=e.peak=0
  e.body?.remove();e.body=null
  repairs++
  return true
 }
 w.action('Replace member',()=>{const e=w.selected();if(e)w.stats.work=fix(e)?'Replaced #'+e.id:'Realign frame before replacing'})
 w.action('Rebuild frame',()=>{
  for(const n of w.nodes){n.p.copy(n.origin);n.old.copy(n.origin);n.v.set(0,0,0)}
  for(const e of w.edges)fix(e)
  for(const b of w.bases||[])b.sink=0
  for(const b of w.debris||[]){b.body?.remove();b.m.visible=false}
  if(w.debris)w.debris.length=0
  for(const fn of w.resetWork)fn()
  w.stats.work='Frame restored'
 })
 w.updates.push(()=>{w.stats.repairs='Repairs '+repairs})
})
// stage
export function specimen(kind){
 const c=Object.fromEntries(fields.map(([key,,base])=>[key,Array.isArray(base)?base[0]:base]))
 c.kind=kind==='Bridge'?'Bridge':'Building';c.walls=kind==='Frame'?'Off':'On';c.z=7
 return c
}
export function simulate(c,api){
 if(!c)return
 const nodes=[],edges=[],stats={},updates=[],hooks=[],onBreak=[],render=[]
 const panel=document.createElement('details')
 panel.id='live17';panel.open=true
 panel.style.cssText='position:fixed;right:14px;top:68px;z-index:41;padding:10px 13px;max-height:60vh;overflow:auto;max-width:370px;background:#0b1b29eb;color:#d3edf7;border-left:3px solid #76dfc1;border-radius:6px;font:12px/1.55 system-ui'
 panel.innerHTML='<summary style="cursor:pointer">STRUCTURES · LIVE</summary><div style="white-space:pre-line"></div><section></section>'
 panel.lastChild.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;width:310px;max-width:100%'
 if(!api.preview)document.body.append(panel)
 function action(text,fn){
  const b=document.createElement('button');b.textContent=text;b.style.cssText='margin:2px;padding:6px 4px;font-size:12px'
  b.onclick=()=>{fn();b.blur()};panel.lastChild.append(b);return b
 }
 function mesh(geo,color){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  m.castShadow=m.receiveShadow=true;api.group.add(m);return m
 }
 function node(x,y,z,fixed=false){
  const p=new V(x,y,z),n={id:nodes.length,p,origin:p.clone(),old:p.clone(),v:new V(),fixed,m:c.mass,links:[]}
  nodes.push(n);return n
 }
 function tie(a,b,type='Frame',width=.19){
  const rest=a.p.distanceTo(b.p)
  const e={id:edges.length,a,b,type,width,rest,initial:rest,strain:0,peak:0,load:0,limit:.105,k:1.6e7,broken:false,color:type==='Brace'?0x5a8292:0xd99a60}
  e.mesh=mesh(new T.BoxGeometry(1,1,1),e.color)
  a.links.push(e);b.links.push(e);edges.push(e)
  return e
 }
 function quad(a,b,c,d){
  tie(a,b);tie(b,c);tie(c,d);tie(d,a);tie(a,c,'Brace',.11);tie(b,d,'Brace',.11)
 }
 function sever(e,reason){
  if(!e||e.broken)return
  e.broken=true;e.reason=reason;e.mesh.visible=false;e.body?.remove();e.body=null
  for(const fn of onBreak)fn(e)
 }
 const ground=api.height(c.x,c.z),y=Number.isFinite(ground)?ground:0
 const w={resetWork:[],c,api,nodes,edges,stats,action,updates,hooks,onBreak,render,panel,node,tie,quad,mesh,sever,y,time:0,contacts:0}
 if(c.kind==='Building'){
  const rows=[]
  for(let j=0;j<=Math.round(c.floors);j++){
   const row=[]
   for(let z=0;z<2;z++)for(let x=-1;x<=1;x++)row.push(node(c.x+x*c.bay,y+j*3,c.z-z*c.bay,j===0))
   rows.push(row)
   if(!j)continue
   const below=rows[j-1]
   for(let i=0;i<6;i++)tie(below[i],row[i],'Column',.32)
   for(let i=0;i<2;i++)quad(row[i],row[i+1],row[i+4],row[i+3])
   for(const [i,k] of [[0,3],[2,5],[3,4],[4,5]]){
    tie(below[i],row[k],'Brace',.11);tie(below[k],row[i],'Brace',.11)
   }
  }
  w.rows=rows
 }
 for(const layer of layers)layer(w)
 for(const e of edges){e.originalWidth=e.width;e.originalK=e.k;e.originalLimit=e.limit}
 const axis=new V(0,1,0),dir=new V(),closest=new V()
 function hit(e,velocity,mass,where){
  if(e.broken||velocity<.4)return
  w.contacts++
  const impulse=velocity*mass
  for(const n of [e.a,e.b])if(!n.fixed)n.v.addScaledVector(where,Math.min(14,impulse/(n.m*2)))
  e.impact=(e.impact||0)+impulse
  if(e.impact>(e.capacity??6400))sever(e,'Impact')
 }
 function draw(){
  for(const e of edges){
   if(e.broken)continue
   const m=e.mesh
   dir.subVectors(e.b.p,e.a.p)
   m.scale.set(e.width,dir.length(),e.width)
   m.position.lerpVectors(e.a.p,e.b.p,.5)
   m.quaternion.setFromUnitVectors(axis,dir.normalize())
   if(!e.body)e.body=api.box(m,(v,mass,d)=>hit(e,v,mass,d))
   e.body?.sync()
  }
  for(const fn of render)fn()
 }
 function integrate(h){
  for(const n of nodes){
   n.old.copy(n.p)
   if(n.fixed)continue
   const wind=api.wind?.()
   if(wind)n.v.addScaledVector(wind,.5*wind.length()*h/n.m)
   n.v.y-=(9.81+(n.extra||0)+(n.labForce||0)/n.m)*h;n.p.addScaledVector(n.v,h)
  }
  for(const e of edges)e.lambda=0
  for(let pass=0;pass<6;pass++){
   for(const e of edges){
    if(e.broken)continue
    const a=e.a,b=e.b,ia=a.fixed?0:1/a.m,ib=b.fixed?0:1/b.m
    dir.subVectors(b.p,a.p)
    const L=dir.length()
    if(!L||!(ia+ib))continue
    const diff=L-e.rest,alpha=1/(e.k*h*h)
    if(e.tension&&diff<0){e.load=e.strain=0;continue}
    if(!pass){
     e.strain=diff/e.rest;e.peak=Math.max(e.peak,Math.abs(e.strain))
     for(const fn of hooks)fn(e,h)
     if(e.broken)continue
     if(Math.abs(e.strain)>e.limit){sever(e,'Overload');continue}
    }
    const dl=(-diff-alpha*e.lambda)/(ia+ib+alpha)
    e.lambda+=dl
    a.p.addScaledVector(dir,-ia*dl/L);b.p.addScaledVector(dir,ib*dl/L)
    e.load=Math.abs(e.lambda)/(h*h)
   }
  }
  w.floorContacts?.()
  for(const n of nodes)if(!n.fixed){
   const floor=api.height(n.p.x,n.p.z)
   if(n.p.y<(Number.isFinite(floor)?floor:y)+.09)n.p.y=(Number.isFinite(floor)?floor:y)+.09
   n.v.subVectors(n.p,n.old).multiplyScalar(.995/h).clampLength(0,50)
  }
 }
 draw()
 let next=0
 return {
  loadTest(kn){
   const targets=nodes.filter(n=>!n.fixed)
   for(const n of targets)n.labForce=kn*1000/targets.length
   return {members:edges.length,failed:edges.filter(e=>e.broken).length,
    displacement:Math.max(0,...targets.map(n=>n.p.distanceTo(n.origin))),
    force:Math.max(0,...edges.map(e=>e.broken?0:e.load||0))}
  },
  close(){panel.remove()},
  tick(dt){
   w.time+=dt
   for(const fn of updates)fn(dt)
   const count=Math.max(1,Math.ceil(dt*150))
   for(let i=0;i<count;i++)integrate(dt/count)
   draw()
   if(w.time>=next){
    next=w.time+.08
    const broken=edges.filter(e=>e.broken).length
    panel.querySelector('div').textContent=[nodes.length+' nodes · '+edges.length+' members · '+broken+' failed','Impact contacts '+w.contacts,...Object.values(stats)].join('\n')
   }
  },
  contact(u,r,h,resolve){
   w.rubbleContact?.(u,r,h,resolve)
   w.skinContact?.(u,r,h,resolve)
   w.deckContact?.(u,r,h,resolve)
   for(const e of edges){
    if(e.broken)continue
    const a=e.a.p,b=e.b.p,size=r+e.width*.5
    if(Math.abs(u.p.z-e.mesh.position.z)>Math.abs(a.z-b.z)*.5+size)continue
    const t=clamp(closest.subVectors(u.p,a).dot(dir.subVectors(b,a))/(dir.lengthSq()||1),0,1)
    closest.lerpVectors(a,b,t)
    const delta=dir.subVectors(u.p,closest),d=delta.length()
    if(d>=size||!d)continue
    const normal=delta.clone().divideScalar(d)
    hit(e,-u.v.dot(normal),u.n.m,normal.clone().negate())
    if(!e.broken)resolve(u,normal,size-d,h,false,'Metal')
   }
  }
 }
}

