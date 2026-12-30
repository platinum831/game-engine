import * as T from 'three'
const V=T.Vector3,limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const tools=[]
function feature(key,title,start){tools.push({key,title,start})}
export function configure(old,save){
 const box=document.createElement('dialog')
 box.id='lab16'
 box.innerHTML=`<style>
 #lab16{background:#12232e;color:#deedf3;padding:20px;border:1px solid #486071;border-radius:12px;width:min(680px,90vw);max-height:88vh;overflow:auto}
 #lab16 section{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #lab16 label{display:flex;align-items:center;gap:8px;background:#1c3443;padding:7px;border-radius:5px}
 #lab16 input{width:17px;accent-color:#63e7bf}
 #lab16 input[type=number]{width:76px}
 #lab16 p{line-height:1.5;color:#b6cfdd}
 #lab16 footer{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
 #lab16 button:last-child{background:#75e4c4;color:#10282f}
 </style><h2>World Lab</h2><p>Enable simulation layers for Play. Use a terrain scene or start a new test range with a drivable vehicle. J digs and K builds ahead. Reset restores the starting world.</p>
 <section>${tools.map(t=>'<label><input type="checkbox" id="env_'+t.key+'">'+t.title+'</label>').join('')}</section>
 <p>World origin in metres · X across, Z along the track</p>
 <section><label>X<input id="originX" type="number" value="0" min="-240" max="240"></label><label>Z<input id="originZ" type="number" value="0" min="-240" max="240"></label>
 <label>Air °C<input type="number" id="air16" value="-8" min="-50" max="55" required></label>
 <label>Seconds / season<input type="number" id="period16" value="60" min="2" max="3600" required></label>
 <label>Wind m/s<input type="number" id="wind16" value="38" min="0" max="95" required></label>
 <label>Sea level m<input type="number" id="sea16" value="0.35" min="-10" max="10" step="0.05" required></label>
 <label>Swell m<input id="swell16" type="number" value="0.55" min="0" max="4" step=".05" required></label>
 <label>Ballast kg<input type="number" id="ballast16" value="0" min="0" max="2200" required></label><!-- fields --></section><footer><button id="cancel16">Cancel</button><button id="range16">New truck range</button><button id="rig16">New soft-body range</button><button id="apply16">Apply to scene</button></footer>`
 document.body.append(box)
 const inputs=[...box.querySelectorAll('input')]
 for(const e of inputs)if(old?.[e.id]!=null){if(e.type==='checkbox')e.checked=old[e.id];else e.value=old[e.id]}
 box.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  if(e.target.id!=='cancel16'){
   if(inputs.some(i=>!i.reportValidity()))return
   if(['range16','rig16'].includes(e.target.id)&&inputs.some(i=>['originX','originZ'].includes(i.id)&&Math.abs(+i.value)>26)){
    alert('Use an origin between -26 and 26 metres for a new 64 m range.');return
   }
   save(Object.fromEntries(inputs.map(i=>[i.id,i.type==='checkbox'?i.checked:+i.value])),e.target.id)
  }
  box.close()
 }
 box.onclose=()=>box.remove();box.showModal()
}
export function startWorld(c,api){
 if(c?.env_smoke||c?.env_spray)c={...c,env_fire:true}
 if(!c||!tools.some(t=>c['env_'+t.key]))return
 const hud=document.createElement('details')
 hud.id='world16';hud.open=true
 hud.style.cssText='position:fixed;left:14px;top:72px;z-index:42;background:#081924df;color:#cfebe9;padding:10px 14px;border-left:3px solid #63dfbb;border-radius:6px;font:12px/1.6 system-ui;max-height:44vh;max-width:340px;overflow:auto'
 hud.innerHTML='<summary style="cursor:pointer">WORLD · LIVE</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 const ticks=[],stats={},root=api.group
 const w={...api,c,x:c.originX||0,z:c.originZ||0,time:0,temp:c.air16??-8,grip:1,soft:1,wind:new V(),stats,
  close(){hud.remove()},
  action(title,fn){
   const b=document.createElement('button');b.textContent=title;b.onclick=()=>{fn();b.blur()};hud.append(b)
  },
  mesh(geometry,color,x,y,z,opacity=1){
   const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,side:T.DoubleSide}))
   m.position.set(x,y,z);root.add(m);return m
  },
  tick(dt,p,keys){
   w.time+=dt;w.p=p;w.keys=keys;w.grip=1;w.soft=1
   if(!c.env_storm&&!c.env_wind)w.wind.set(0,0,0)
   for(const fn of ticks)fn(dt)
   if(w.time<w.wetUntil)w.grip*=.62
   if(!w.next||w.time>=w.next){
    hud.querySelector('div').textContent=Object.values(stats).join('\n');w.next=w.time+.1}
  }
 }
 for(const t of tools)if(c['env_'+t.key]){const fn=t.start(w);if(fn)ticks.push(fn)}
 return w
}
// Half-metre solid cells allow separate floors, overhangs and voids above the terrain grid.
function volumeBrush(w){
 const cells=new Map(),size=.5
 const surface=w.mesh(new T.BufferGeometry(),0x996a48,0,0,0)
 const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
 const id=(i,j,k)=>i+','+j+','+k
 let level=1
 function redraw(){
  const vertices=[]
  for(const {i,j,k} of cells.values())for(const [x,y,z] of dirs){
   if(cells.has(id(i+x,j+y,k+z)))continue
   const normal=new V(x,y,z),u=new V(y,z,x),v=new V().crossVectors(normal,u)
   const center=new V(i,j+.5,k).addScaledVector(normal,.5)
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    const p=center.clone().addScaledVector(u,a*.5).addScaledVector(v,b*.5)
    vertices.push(p.x*size,p.y*size,p.z*size)
   }
  }
  surface.geometry.dispose()
  surface.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  surface.geometry.computeVertexNormals()
 }
 function brush(fill){
  const q=w.ahead(3.5),base=w.height(q.x,q.z)
  if(!Number.isFinite(base))return
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const i=Math.round(q.x/size)+a,j=Math.round(base/size)+level,k=Math.round(q.z/size)+b
   const key=id(i,j,k),part=cells.get(key)
   if(fill&&!part&&cells.size<720){
    const center=new V(i,j+.5,k).multiplyScalar(size)
    const release=w.solid({position:center},[size,size,size])
    cells.set(key,{i,j,k,release})
   }else if(!fill&&part){part.release();cells.delete(key)}
  }
  redraw()
 }
 w.action('Layer −',()=>level=Math.max(-10,level-1))
 w.action('Layer +',()=>level=Math.min(18,level+1))
 w.action('Add rock',()=>brush(true))
 w.action('Carve',()=>brush(false))
 return ()=>{w.stats.solid='Rock layer '+(level*.5).toFixed(1)+' m · '+(cells.size*.125).toFixed(3)+' m³'}
}
feature('mesh','Deformable terrain',w=>{
 const report=volumeBrush(w)
 let total=0
 w.deformed=(k,delta)=>{total+=Math.abs(delta)*w.cell**2}
 return dt=>{
  if(w.keys.KeyJ||w.keys.KeyK){
   const q=w.ahead(3)
   w.sculpt(q.x,q.z,1.3,(w.keys.KeyJ?-1:1)*dt*1.7)
  }
  report()
  w.stats.mesh='Mesh moved '+total.toFixed(3)+' m³ · J / K'
 }
})
feature('cave','Tunnels and caves',w=>{
 const base=w.height(w.x,w.z)
 if(!Number.isFinite(base))return
 const blocks=[]
 for(let j=0;j<10;j++){
  const z=w.z-1-j*2,span=j>=3&&j<=6?5:3
  for(const [x,y,width,height] of [[0,5,2*span,2],[-(span+8)/2,3,8-span,6],[(span+8)/2,3,8-span,6]]){
   const size=[width,height,2],m=w.mesh(new T.BoxGeometry(...size),0x645f57,w.x+x,base+y,z)
   blocks.push({m,remove:w.solid(m,size)})
  }
 }
 w.action('Cut rock',()=>{
  const q=w.ahead(4)
  let best=blocks.map(b=>[b,new T.Box3().setFromObject(b.m).distanceToPoint(q)]).sort((a,b)=>a[1]-b[1])[0]
  if(best&&best[1]<4){const b=best[0];b.remove();b.m.visible=false;blocks.splice(blocks.indexOf(b),1)}
 })
 return ()=>{w.stats.cave='Rock sections '+blocks.length+' · '+(w.p.z<w.z&&w.p.z>w.z-20&&Math.abs(w.p.x-w.x)<5&&w.p.y<base+4?'underground':'portal')}
})
feature('balance','Conserve excavated soil',w=>{
 let cut=0,fill=0,stock=0
 w.volume=(k,h)=>{
  const x=k%257,z=Math.floor(k/257),edgeX=x===0||x===256,edgeZ=z===0||z===256
  // Exact integral of each vertex basis function for the two-triangle grid.
  const weight=edgeX&&edgeZ?(x===z?1/3:1/6):edgeX||edgeZ?.5:1
  return h*w.cell**2*weight
 }
 w.reserve=(k,h)=>{
  if(h<0){const v=w.volume(k,-h);cut+=v;stock+=v;return h}
  const amount=Math.min(stock,w.volume(k,h));fill+=amount;stock-=amount
  return amount/w.volume(k,1)
 }
 w.stock=()=>stock
 return ()=>{w.stats.balance='Cut '+cut.toFixed(3)+' m³ · placed '+fill.toFixed(3)+' · held '+stock.toFixed(3)+' · error '+Math.abs(cut-fill-stock).toFixed(6)}
})
function drift(w,snow){
 const piles=[],step=w.cell
 let moved=0,clock=0
 for(let j=-16;j<=16;j++)for(let i=-24;i<=24;i++){
  const x=w.x+i*step,z=w.z-6+j*step,k=w.index(x,z)
  if(k<0)continue
  const depth=snow?Math.max(0,1-Math.abs(Math.abs(i)*step-2.5))*1.1:Math.max(0,Math.cos(j*step*.95+i*.24))*.6
  if(depth)piles.push({k,h:w.set(k,depth)})
 }
 w.upload()
 return dt=>{
  clock+=dt
  if(clock<.18)return
  clock=0
  const sign=w.wind.x<0?-1:1
  const melt=snow&&w.temp>0?Math.min(.02,w.temp*.0004):0
  for(const q of piles){
   if(q.h<=0||q.k%257===(sign<0?0:256))continue
   if(melt)q.h+=w.set(q.k,-Math.min(q.h,melt))
   if(q.h<=0)continue
   const target=q.k+sign,amount=Math.min(q.h,(snow?.006:.015)*(1+Math.abs(w.wind.x)/15))
   const delta=-w.set(q.k,-amount),added=w.set(target,delta)
   if(added<delta)w.set(q.k,delta-added)
   q.h-=added;moved+=added*step*step
   if(snow)w.tint(target,0xeaf6ff)
   w.tint(q.k,snow?0xf5fbff:0xe3bc6e)
   if(q.h<.002){q.k=target;q.h=added}
  }
  w.upload()
  w.stats[snow?'snow':'sand']=(snow?'Snow drift ':'Sand drift ')+moved.toFixed(3)+' m³'
 }
}
feature('dunes','Windblown dunes',w=>drift(w,false))
feature('snow','Snowbanks',w=>{
 const shift=drift(w,true)
 return dt=>{
  shift(dt)
  if(Math.abs(w.p.z-w.z+6)<5&&Math.abs(w.p.x-w.x)<6){
   w.grip*=.57
   if(w.keys.KeyW||w.keys.KeyS)w.sculpt(w.p.x,w.p.z,.85,-.13*dt,true)
  }
 }
})
feature('frost','Frozen ground',w=>{
 let ice=w.temp<0?1:0
 return dt=>{
  ice=limit(ice-dt*w.temp*.012)
  w.soft*=1-.98*ice;w.grip*=1-.64*ice
  if(Math.abs((w.frozen??-1)-ice)>.1){
   w.frozen=ice;w.recolor()
  }
  w.stats.ice='Frozen '+Math.round(100*ice)+'% · grip '+w.grip.toFixed(2)
 }
})
feature('thermal','Thermal soil',w=>{
 let ground=w.temp
 w.action('Warm front',()=>w.temp=24)
 w.action('Cold front',()=>w.temp=-18)
 return dt=>{
  ground+=(w.temp-ground)*(1-Math.exp(-dt/3))
  const factor=limit(.55+ground*.025,.08,1.4)
  w.soft*=factor;w.grip*=limit(.85+ground*.01,.5,1.05)
  w.stats.temp='Soil '+ground.toFixed(1)+' °C · softness '+w.soft.toFixed(2)
 }
})
feature('seasons','Dynamic seasons',w=>{
 let season=-1,offset=0
 w.action('Next season',()=>offset++)
 return ()=>{
  const n=(Math.floor(w.time/(w.c.period16||60))+offset)%4
  if(n===season)return
  season=n
  w.temp=[12,27,7,-12][n];w.sky=['Rain','Clear','Fog','Snow'][n]
  w.stats.season=['Spring','Summer','Autumn','Winter'][n]+' · '+w.temp+' °C · '+w.sky
 }
})
feature('storm','Hurricane / tornado',w=>{
 let tornado=false
 const rings=Array.from({length:12},(_,i)=>w.mesh(new T.TorusGeometry(1,.14,6,22),0x8699a3,0,0,0,.28))
 w.action('Switch storm',()=>tornado=!tornado)
 return dt=>{
  const cx=w.x+6*Math.sin(w.time*.27),cz=w.z+4*Math.cos(w.time*.31)
  const x=w.p.x-cx,z=w.p.z-cz,d=Math.max(.1,Math.hypot(x,z)),r=tornado?2:9
  const speed=(w.c.wind16??38)*Math.min(d/r,r/d)
  w.wind.set(-z-.2*x,0,x-.2*z).normalize().multiplyScalar(speed)
  w.push(w.wind.x*speed*.0018,tornado?limit(1-d/6)*speed*.23:0,w.wind.z*speed*.0018,dt)
  rings.forEach((m,i)=>{
   m.position.set(cx+.28*Math.sin(w.time*4+i),.45+i*.91,cz+.28*Math.cos(w.time*4+i))
   m.rotation.x=Math.PI/2;m.rotation.z=w.time+i*.1;m.scale.setScalar(tornado?.6+i*.31:r+i*.4)
  })
  w.stats.storm=(tornado?'Tornado':'Hurricane')+' · '+speed.toFixed(1)+' m/s'
 }
})
feature('wind','Wind damage',w=>{
 let broken=0
 const posts=[]
 for(let i=0;i<5;i++){
  const x=w.x+5,z=w.z+5-i*3,y=w.height(x,z)
  if(!Number.isFinite(y))continue
  const m=w.mesh(new T.BoxGeometry(.22,3,1.8),0xc6975f,x,y+1.5,z)
  posts.push({m,y,hp:180+i*350,t:0,release:w.solid(m,[.22,3,1.8])})
 }
 return dt=>{
  if(!w.c.env_storm)w.wind.set(w.c.wind16??38,0,0)
  const load=.613*w.wind.lengthSq()
  for(const b of posts){
   b.hp-=Math.max(0,load-120)*dt
   if(b.hp<=0){
    if(!b.t){b.release();broken++}
    b.t=limit(b.t+dt*2);b.m.rotation.z=-Math.sign(w.wind.x||1)*b.t*Math.PI/2
    b.m.position.y=b.y+.12+1.38*Math.cos(b.m.rotation.z)
   }
  }
  if(load>500)w.stress(load)
  if(load>1200)w.harm((load-1200)*.00003*dt)
  if(!w.c.env_storm)w.push(load*.001,0,0,dt)
  w.stats.wind='Wind load '+Math.round(load)+' Pa · panels lost '+broken
 }
})
feature('fire','Wildfires',w=>{
 const cells=new Map()
 function ignite(i,j){
  if(Math.abs(i)>6||Math.abs(j)>6)return
  const id=i+','+j
  if(cells.has(id))return
  const x=w.x+i*1.2,z=w.z+j*1.2,y=w.height(x,z)
  if(!Number.isFinite(y))return
  const m=w.mesh(new T.ConeGeometry(.55,1.9,6),0xff681f,x,y+.9,z,.85)
  cells.set(id,{i,j,m,fuel:1,age:0})
 }
 ignite(0,0);w.fires=cells
 let pulse=0
 return dt=>{
  pulse+=dt
  let count=0
  for(const f of [...cells.values()]){
   if(f.fuel<=0)continue
   const p=f.m.position
   f.age+=dt;f.fuel-=dt*(w.sky==='Rain'?.5:.12)
   f.m.scale.y=Math.max(0,f.fuel)*(.9+.25*Math.sin(f.age*12+f.i))
   if(f.age>.6&&!f.spread){
    f.spread=true
    for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(w.wind.x*i+w.wind.z*j>-8)ignite(f.i+i,f.j+j)
   }
   if(p.distanceTo(w.p)<2)w.harm(.07*dt)
   if(f.fuel<=0){f.m.visible=false;w.tint(w.index(p.x,p.z),0x30261b);w.upload()}
   else{if(pulse>.3&&count<16)w.burst(p,'Fire',2);count++}
  }
  if(pulse>.3)pulse=0
  w.stats.fire='Wildfire · burning '+count+' / '+cells.size
 }
})
feature('smoke','Smoke propagation',w=>{
 const particles=Array.from({length:48},()=>{const m=w.mesh(new T.IcosahedronGeometry(.55,1),0x454950,0,0,0,.35);m.visible=false;return {m,age:10}})
 let t=0,n=0
 return dt=>{
  t+=dt
  const sources=[...(w.fires?.values()||[])].filter(f=>f.fuel>0)
  if(t>.11&&sources.length){
   t=0
   const q=particles[n%particles.length];q.age=0;q.m.visible=true;q.m.position.copy(sources[n%sources.length].m.position);n++
  }
  let distance=0;w.haze=0
  for(const q of particles)if(q.m.visible){
   q.age+=dt
   const p=q.m.position
   p.addScaledVector(w.wind,dt*.24);p.x+=dt*1.8;p.y+=dt*.75
   q.m.scale.setScalar(.5+q.age*.54);q.m.material.opacity=.42*(1-q.age/5)
   if(q.age>5)q.m.visible=false
   distance=Math.max(distance,q.age*1.8)
   if(p.distanceTo(w.p)<q.m.scale.x+2)w.haze+=.022
  }
  w.stats.smoke='Smoke · drift '+distance.toFixed(1)+' m'
 }
})
feature('spray','Fire suppression',w=>{
 let water=100,flow=false
 w.action('Toggle hose',()=>flow=!flow)
 let pulse=0
 return dt=>{
  if(flow&&water>0){
   water=Math.max(0,water-9*dt)
   pulse+=dt
   const target=w.ahead(5)
   if(pulse>.08){pulse=0;w.burst(target,'Fountain',12)}
   for(const f of w.fires?.values()||[])if(f.fuel>0&&target.distanceTo(f.m.position)<5){
    f.fuel-=dt*4
    if(f.fuel<=0)f.m.visible=false
   }
   w.extinguish()
  }
  w.stats.hose='Hose '+(flow&&water>0?'on':'off')+' · '+water.toFixed(1)+' L'
 }
})
feature('pressure','Water pressure',w=>{
 return dt=>{
  const p=w.p,level=w.wave(p.x,p.z)
  const depth=Math.max(0,level-p.y+.92)
  const kPa=depth*9.81
  if(depth>0){
   w.push(0,Math.min(3,kPa*.18),0,dt)
   if(kPa>20)w.harm((kPa-20)*.002*dt)
   w.grip*=limit(1-depth*.23,.35,1)
  }
  w.stats.pressure='Hydrostatic '+kPa.toFixed(2)+' kPa · '+depth.toFixed(2)+' m'
 }
})
feature('dam','Destructible dam',w=>{
 let head=2.8,damage=0,age=0
 const pieces=[]
 for(let i=-3;i<=3;i++){
  const m=w.mesh(new T.BoxGeometry(2,4,1),0x707579,w.x+2*i,1.9,w.z)
  pieces.push({m,i,release:w.solid(m,[2,4,1])})
 }
 w.reservoir=(x,z)=>{
  const up=limit((w.z-z)*.5),width=limit((8-Math.abs(x-w.x))*.5)
  return width*(head*up+(damage>=1?1.4*Math.exp(-((z-w.z-age*5)**2)/7-age*.4):0))
 }
 w.action('Breach dam',()=>damage=1)
 return dt=>{
  if(damage<1){
   const hit=Math.abs(w.p.z-w.z)<2.7&&Math.abs(w.p.x-w.x)<4
   damage+=dt*(Math.max(0,head+(w.c.sea16||0)-3.6)*.8+(hit?1.4:0))
  }
  if(damage>=1){
   if(!age)for(const b of pieces)if(Math.abs(b.i)<2)b.release()
   age+=dt;head*=Math.exp(-dt*.57)
   for(const {i,m} of pieces)if(Math.abs(i)<2){m.position.y=1.9-4.5*limit(age);m.rotation.x=limit(age)*1.5}
   if(Math.abs(w.p.x-w.x)<7&&Math.abs(w.p.z-w.z-age*5)<3)w.push(0,head,head*2.8,dt)
  }
  w.stats.dam=(damage>=1?'Breached':'Holding')+' · head '+head.toFixed(2)+' m'
 }
})
feature('river','River formation',w=>{
 const route=[],visited=new Set()
 let x=w.x,z=w.z-14,t=0,sediment=0
 function advance(){
  const k=w.index(x,z)
  if(k<0||visited.has(k)||route.length>=60)return
  visited.add(k)
  const y=w.height(x,z)
  const tile=w.mesh(new T.PlaneGeometry(2.35,1.5).rotateX(-Math.PI/2),0x207fa7,x,y+.01,z,.8)
  route.push({x,z,k,tile,depth:0})
  const paths=[-.5,0,.5].map(dx=>({dx,h:w.height(x+dx,z+.5)+.025*Math.abs(dx-.38*Math.sin(z*.64))}))
  paths.sort((a,b)=>a.h-b.h)
  x+=paths[0].dx;z+=.5
 }
 return dt=>{
  t+=dt;if(t<.12)return
  t=0;advance()
  for(const q of route){
   if(q.depth<.55){
    for(let i=-3;i<=3;i++){
     const k=w.index(q.x+i*w.cell,q.z)
     if(k>=0)sediment-=w.set(k,-.035*(1-Math.abs(i)/4))*w.cell**2
    }
    q.depth+=.035;q.tile.position.y=w.height(q.x,q.z)+q.depth*.7
   }
   if(Math.abs(w.p.x-q.x)<1.2&&Math.abs(w.p.z-q.z)<.4){
    w.push(0,1,2,.12);w.wetUntil=w.time+.25
   }
  }
  w.upload()
  w.stats.river='Channel '+(route.length*.5).toFixed(1)+' m · sediment '+sediment.toFixed(2)+' m³'
 }
})
feature('ocean','Ocean waves',w=>{
 const amplitude=w.c.swell16??.55
 w.swell=(x,z)=>amplitude*(.65*Math.sin(.35*x+.29*z-2.11*w.time)+.35*Math.sin(.18*x-.72*z-2.7*w.time))
 return dt=>{
  const p=w.p,level=w.wave(p.x,p.z),h=w.swell(p.x,p.z)
  if(level>p.y-.85){
   const slope=w.swell(p.x+.5,p.z)-w.swell(p.x-.5,p.z)
   w.push(-slope*4,h*2,h*1.3,dt)
  }
  w.stats.swell='Swell '+h.toFixed(2)+' m · water '+level.toFixed(2)+' m'
 }
})
feature('under','Underwater environment',w=>{
 const bubbles=Array.from({length:16},(_,i)=>w.mesh(new T.SphereGeometry(.04+i%3*.02,6,4),0xb7f2ff,0,0,0,.55))
 return dt=>{
  const p=w.p,eye=w.camera.position,depth=w.wave(p.x,p.z)-p.y
  w.submerged=w.wave(eye.x,eye.z)>eye.y
  for(const [i,m] of bubbles.entries()){
   m.visible=depth>0
   if(m.visible)m.position.set(p.x+Math.cos(i*8)*.6,p.y+((w.time+i*.3)%3)*.7,p.z+Math.sin(i*3))
  }
  if(depth>-.8&&w.c.ballast16)w.ballast(w.c.ballast16*limit((depth+.8)*1.8),dt)
  if(depth>0){w.drag(dt*.65);w.grip*=.75}
  w.stats.under=depth>0?'Submerged '+depth.toFixed(2)+' m · drag active':'Above water'
 }
})
feature('debris','Floating debris',w=>{
 const raft=[]
 for(let i=0;i<12;i++){
  const x=w.x+(i%4-1.5)*2,z=w.z+3-Math.floor(i/4)*4
  const y=w.wave(x,z)
  if(Number.isFinite(y))raft.push({m:w.mesh(new T.BoxGeometry(1.3,.25,.37),0x885839,x,y,z),v:new V(.35,0,.65)})
 }
 let hits=0
 return dt=>{
  for(const b of raft){
   const p=b.m.position,level=w.wave(p.x,p.z)
   if(!Number.isFinite(level))continue
   b.v.y+=((level-p.y)*12-b.v.y*4)*dt
   b.v.x+=(w.wind.x*.045+.28-b.v.x)*dt
   b.v.z+=(.55-b.v.z)*dt
   p.addScaledVector(b.v,dt)
   p.y=Math.max(p.y,w.height(p.x,p.z)+.14)
   const sample=w.wave(p.x+.5,p.z)
   b.m.rotation.z=Number.isFinite(sample)?Math.atan(sample-level):0
   const diff=p.clone().sub(w.p)
   if(diff.length()<1.6){
    diff.normalize();b.v.addScaledVector(diff,3);w.push(-diff.x,-diff.y,-diff.z,.14);hits++
   }
  }
  w.stats.raft='Floating '+raft.length+' · drift '+((raft[0]?.m.position.z??w.z+3)-w.z-3).toFixed(2)+' m · contacts '+hits
 }
})
feature('spill','Fluid contamination',w=>{
 const patches=[]
 let timer=0,total=0
 function spill(v){
  const {x,z}=w.p,y=w.height(x,z)
  if(!Number.isFinite(y))return
  let b=patches.find(q=>q.m.position.distanceTo(new V(x,y,z))<.65)
  if(!b){
   if(patches.length>=120)return
   const m=w.mesh(new T.CircleGeometry(1,16).rotateX(-Math.PI/2),0x3a263d,x,y+.032,z,.82)
   b={m,v:0};patches.push(b)
  }
  b.v+=v;total+=v
 }
 w.action('Spill 2 L',()=>spill(2))
 return dt=>{
  timer+=dt
  if(timer>.3){const v=w.leak()*timer;if(v)spill(v);timer=0}
  let oil=0
  for(const b of patches){
   const p=b.m.position,r=Math.min(3,Math.sqrt(b.v)*1.35)
   b.m.scale.setScalar(r);b.v*=Math.exp(-dt*(w.sky==='Rain'?.045:.005))
   if(Math.hypot(w.p.x-p.x,w.p.z-p.z)<r)oil=Math.max(oil,limit(b.v))
  }
  w.grip*=1-.68*oil
  w.stats.oil='Spilled '+total.toFixed(2)+' L · traction '+w.grip.toFixed(2)
 }
})
// layers


