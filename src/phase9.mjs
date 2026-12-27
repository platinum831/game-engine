
import * as T from '../src/package/build/three.module.js'
const modes=['Burning pile','Explosive barrel','Glass','Fence','Guardrail','Timber','Concrete','Brick wall','Texture brush','Tunnel','Bridge','Forest brush','Scatter','City','Building','Road']
const box=(name,p,s,color,role='Decor',props={})=>({shape:'Box',name,p,s,color,role,r:[0,0,0],spin:0,range:0,...props})
export function elevation(g,x,z){
 if(!g.land)return 0
 const scale=64/Number(g.width||64)
 const u=x*scale,v=z*scale,t=Math.min(1,Math.max(0,(Math.max(Math.abs(u),Math.abs(v))-32)/22))
 const i=Math.max(0,Math.min(64,Math.round(x*scale+32))),j=Math.max(0,Math.min(64,Math.round(z*scale+32)))
 return (g.land[i+j*65]||0)*(1-t)+t*(g.hills||0)*(Math.sin(u*.053)*Math.cos(v*.081)+.42*Math.sin((u+v)*.142))
}
export function road(g,points,w){
 if(points.length<2)throw Error('Place at least two road points.')
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
 const path=curve.getSpacedPoints(Math.min(200,Math.max(2,Math.ceil(curve.getLength()/2))))
 const out=[]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2
  const o=box('Road',[x,elevation(g,x,z)+.018,z],[w,.04,a.distanceTo(b)+.24],'#414955','Decor',{road:[[a.x,a.z],[b.x,b.z]]})
  o.r[1]=Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI
  out.push(o)
 }
 junctions(g,out)
 return out
}
export function generate(g,tool,points,w,seed,source){
 const [x,z]=points[0],y=elevation(g,x,z)
 if(tool==='Road')return road(g,points,w)
 if(tool==='Building')return building(x,y,z,Math.max(3,w),seed)
 if(tool==='City')return city(g,x,z,w,seed)
 if(tool==='Scatter')return scatter(g,x,z,w,seed,source)
 if(tool==='Forest brush')return points.flatMap(([u,v],i)=>grove(g,u,v,w,seed+i))
 if(tool==='Bridge')return crossingKit(g,points,w,false)
 if(tool==='Tunnel')return crossingKit(g,points,w,true)
 if(tool==='Brick wall')return bricks(x,y,z,w)
 if(tool==='Concrete')return [part('Concrete',[x,y+1,z],[w,2,.42],'#a9a69f',24)]
 if(tool==='Timber')return [part('Wood',[x,y+.5,z],[w,1,.4],'#b27845',12)]
 if(tool==='Guardrail')return [part('Guardrail',[x,y+.8,z],[w,.52,.19],'#acb6be',40),...[-1,1].map(sign=>part('Post',[x+sign*w*.44,y+.43,z],[.13,.86,.14],'#7b8893',16))]
 if(tool==='Fence')return fence(x,y,z,Math.round(w))
 if(tool==='Glass')return [part('Glass',[x,y+1,z],[w,2,.08],'#8bc3d9',10,{surfaceSound:'Glass'})]
 if(tool==='Explosive barrel')return [part('Explosive',[x,y+.65,z],[.92,1.3,.92],'#c0402b',6,{shape:'Cylinder'})]
 if(tool==='Burning pile')return [part('Kindling',[x,y+.25,z],[1,.5,1],'#ad502a',10)]
 // generate
 return []
}
export function buildPanel(parent,g,selected){
 parent.innerHTML='<h3>Site plan</h3><p>Click the map to place points. Scatter copies the selected Decor object or places rocks. Bridge and tunnel spans snap to the dominant axis. Roads follow the points in order. Apply changes to save the layout.</p><select id="worldTool"></select><label>Width / brush radius · m<input type="number" id="siteWidth" min="1" max="16" value="5"></label><label>Seed<input id="siteSeed" type="number" value="17"></label><label>Texture<select id="tex9"><option>Grass</option><option>Gravel</option><option>Sand</option><option>Erase</option></select></label><label>Height range (m)<input id="height9" type="number" min="1" max="200" value="10"></label><label>Import heightmap (replaces terrain heights)<input id="map9" type="file" accept="image/png,image/jpeg,image/webp"></label><label>Sector X<input id="sx9" type="number" value="0"></label><label>Sector Z<input id="sz9" type="number" value="0"></label><button id="clear9">Remove generated objects in sector</button><canvas width="512" height="512" id="siteMap"></canvas><button id="placeSite">Place</button><button id="clearSite">Clear points</button><output id="siteReport"></output>'
 const el=id=>parent.querySelector('#'+id),canvas=el('siteMap'),ctx=canvas.getContext('2d')
 canvas.style.cssText='display:block;position:static;width:100%;height:auto;max-width:512px;cursor:crosshair;margin:12px 0'
 const points=[],report=el('siteReport')
 for(const mode of modes)el('worldTool').add(new Option(mode,mode))
 el('worldTool').value='Road'
 const width=()=>Number(g.width||64)
 const sector=()=>['sx9','sz9'].map(id=>Math.round(+el(id).value))
 const center=()=>sector().map(n=>n*width())
 el('sx9').onchange=el('sz9').onchange=()=>{points.length=0;draw()}
 el('clear9').onclick=()=>{g.objects=g.objects.filter(o=>String(o.sector)!==String(sector()));draw()}
 function draw(){
  const [cx,cz]=center(),scale=512/width()
  ctx.fillStyle='#122732';ctx.fillRect(0,0,512,512)
  ctx.fillStyle='#2d4754'
  for(let i=0;i<512;i+=32){ctx.fillRect(i,0,1,512);ctx.fillRect(0,i,512,1)}
  for(const o of g.objects){
   ctx.save();ctx.translate(256+(o.p[0]-cx)*scale,256+(o.p[2]-cz)*scale)
   ctx.rotate(-o.r[1]*Math.PI/180);ctx.fillStyle=o.color||'#c2c8cc'
   ctx.fillRect(-o.s[0]*scale/2,-o.s[2]*scale/2,o.s[0]*scale,o.s[2]*scale);ctx.restore()
  }
  ctx.fillStyle='#ffae45'
  for(const [x,z] of points)ctx.fillRect(252+(x-cx)*scale,252+(z-cz)*scale,8,8)
 }
 canvas.onclick=e=>{
  const [cx,cz]=center()
  points.push([cx+(e.offsetX/canvas.clientWidth-.5)*width(),cz+(e.offsetY/canvas.clientHeight-.5)*width()])
  draw()
 }
 canvas.onpointermove=e=>{
  if(!e.buttons||!['Forest brush','Texture brush'].includes(el('worldTool').value))return
  const [cx,cz]=center(),x=cx+(e.offsetX/canvas.clientWidth-.5)*width(),z=cz+(e.offsetY/canvas.clientHeight-.5)*width()
  if(points.length<32&&points.every(p=>Math.hypot(x-p[0],z-p[1])>Math.max(1,+el('siteWidth').value)))canvas.onclick(e)
 }
 el('clearSite').onclick=()=>{points.length=0;draw()}
 el('placeSite').onclick=()=>{
  if(!points.length){report.textContent='Choose a point first.';return}
  try{
   if(el('worldTool').value==='Texture brush'){
    brush(g,points,Math.max(1,Math.min(16,+el('siteWidth').value)),el('tex9').value)
    report.textContent='Texture applied';points.length=0;draw();return
   }
   const items=generate(g,el('worldTool').value,points,Math.max(1,Math.min(16,+el('siteWidth').value)),+el('siteSeed').value,selected?.role==='Decor'&&!selected.rig?selected:null)
   if(sector().some(Boolean)){g.extent='Endless';g.land??=Array(4225).fill(0)}
   for(const o of items)o.sector=sector()
   g.objects.push(...items)
   report.textContent=items.length+' objects added'
   points.length=0;draw()
  }catch(e){report.textContent=e.message}
 }
 el('map9').onchange=async e=>{
  try{
   const image=await createImageBitmap(e.target.files[0]),c=document.createElement('canvas')
   c.width=c.height=65
   const b=c.getContext('2d');b.drawImage(image,0,0,65,65);image.close()
   g.land=heights(b.getImageData(0,0,65,65).data,Math.max(1,Math.min(200,+el('height9').value)))
   g.edits={};g.packing={};report.textContent='Imported 65 × 65 heights';draw()
  }catch{report.textContent='Cannot read heightmap'}
 }
 // more controls
 draw()
}

export function crossing([a,b],[c,d]){
 const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1]
 const det=ux*vz-uz*vx
 if(Math.abs(det)<.00001)return
 const dx=c[0]-a[0],dz=c[1]-a[1]
 const t=(dx*vz-dz*vx)/det,u=(dx*uz-dz*ux)/det
 if(t>=-1e-7&&t<=1+1e-7&&u>=-1e-7&&u<=1+1e-7)return [a[0]+t*ux,a[1]+t*uz]
}
function junctions(g,out){
 const existing=(g.objects||[]).filter(o=>o.road)
 const added=[]
 for(const o of out)for(const q of existing){
  const point=crossing(o.road,q.road)
  if(!point)continue
  const [x,z]=point,w=Math.max(o.s[0],q.s[0])
  if(added.some(a=>Math.hypot(a.p[0]-x,a.p[2]-z)<w*.5))continue
  added.push(box('Intersection',[x,elevation(g,x,z)+.052,z],[w,.022,w],'#55616b','Decor',{junction:true}))
 }
 out.push(...added)
}

function random(seed){
 let n=seed|0
 return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}
export function building(x,y,z,w,seed){
 const rng=random(seed),floors=1+Math.floor(rng()*5),h=floors*3.2
 const tint=['#ba8362','#788593','#ded0ac'][Math.floor(rng()*3)]
 const items=[box('Building',[x,y+h/2,z],[w,h,w],tint,'Building',{hp:28+floors*8})]
 const parent=items[0].siteId=[x,z,seed].join('/')
 const add=(n,p,s,c)=>items.push(box(n,p,s,c,'Decor',{siteParent:parent}))
 add('Roof',[x,y+h+.12,z],[w+.35,.24,w+.35],'#354350')
 add('Entrance',[x,y+1.15,z+w/2+.06],[1.3,2.3,.12],'#283139')
 for(let i=0;i<floors;i++)for(const sign of [-1,1]){
  add('Windows',[x,y+i*3.2+2,z+sign*(w/2+.02)],[w*.81,1.13,.04],'#395875')
  add('Windows',[x+sign*(w/2+.02),y+i*3.2+2,z],[.04,1.13,w*.81],'#395875')
 }
 return items
}

export function city(g,x,z,w,seed){
 const graph={objects:g.objects.slice()},out=[]
 const add=list=>{out.push(...list);graph.objects.push(...list)}
 const gap=w+10
 for(const i of [-1,0,1]){
  add(road(graph,[[x-gap,z+i*gap],[x+gap,z+i*gap]],w))
  add(road(graph,[[x+i*gap,z-gap],[x+i*gap,z+gap]],w))
 }
 for(const a of [-.5,.5])for(const b of [-.5,.5]){
  const u=x+a*gap,v=z+b*gap
  add(building(u,elevation(g,u,v),v,7,seed++))
 }
 return out
}

export function scatter(g,x,z,w,seed,source){
 const rng=random(seed),out=[]
 for(let i=0;i<Math.ceil(w*1.8);i++){
  const radius=w*Math.sqrt(rng()),angle=rng()*Math.PI*2
  const u=x+Math.cos(angle)*radius,v=z+Math.sin(angle)*radius
  if(out.some(o=>Math.hypot(o.p[0]-u,o.p[2]-v)<.7))continue
  const q=source?structuredClone(source):box('Rock',[0,0,0],[.8,.6,.73],'#787674','Decor',{shape:'Sphere'})
  const scale=.65+rng()*.65
  q.s=q.s.map(a=>a*scale);q.p=[u,elevation(g,u,v)+q.s[1]/2,v];q.r[1]=rng()*360
  delete q.parentId;delete q.nodeId;delete q.siteId;delete q.siteParent
  out.push(q)
 }
 return out
}

export function grove(g,x,z,w,seed){
 return scatter(g,x,z,w,seed).flatMap((o,i)=>{
  const [u,,v]=o.p,y=elevation(g,u,v),h=o.s[0]*4
  if(i%4===3)return [box('Shrub',[u,y+.4,v],[1.2,.9,1.2],'#53773b','Decor',{shape:'Sphere'})]
  const id='tree/'+u+'/'+v
  return [box('Trunk',[u,y+h/2,v],[.38,h,.38],'#68452e','Building',{kind:'Tree',siteId:id,shape:'Cylinder',hp:12}),
   box('Crown',[u,y+h,v],[h*.72,h*.9,h*.72],'#2f7049','Decor',{shape:'Sphere',siteParent:id})]
 })
}

export function crossingKit(g,points,w,tunnel){
 if(points.length<2)throw Error('Choose two endpoints.')
 const [a,b]=points,[x,z]=a,dx=b[0]-x,dz=b[1]-z
 const length=Math.hypot(dx,dz)
 if(length<2)throw Error('Choose a longer crossing.')
 const along=Math.abs(dx)>Math.abs(dz),out=[]
 const h=Math.max(elevation(g,...a),elevation(g,...b))
 const add=(name,side,offset,y,width,height,len,color)=>{
  const p=along?[x+dx/2+offset,y,z+side]:[x+side,y,z+dz/2+offset]
  out.push(box(name,p,along?[len,height,width]:[width,height,len],color,'Solid'))
 }
 const span=along?Math.abs(dx):Math.abs(dz)
 add('Deck',0,0,h-.13,w,.26,span,'#515866')
 for(const side of [-1,1]){
  add(tunnel?'Lining':'Parapet',side*w/2,0,h+(tunnel?2.5:.42),.22,tunnel?5:.84,span,'#89949c')
  if(!tunnel)add('Pier',0,side*span*.36,h-2.2,w*.68,4,.8,'#6e7e85')
 }
 if(tunnel)add('Tunnel roof',0,0,h+5,w+.4,.4,span,'#435165')
 return out
}

export function brush(g,points,w,style){
 g.land??=Array(4225).fill(0)
 const map=g.paintTiles??={},scale=256/(g.width||64),r=w*scale
 for(const [x,z] of points){
  const u=128+x*scale,v=128+z*scale
  for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(256,u+r);i++)
   for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(256,v+r);j++){
    if(Math.hypot(i-u,j-v)>r)continue
    const k=i+j*257
    if(style==='Erase')delete map[k]
    else map[k]=new T.Color({Grass:'#609349',Sand:'#ebce92',Gravel:'#848486'}[style]).multiplyScalar(.62+.75*random(k+1)()).getHex()
   }
 }
}

export function heights(bytes,h){
 return Array.from({length:4225},(_,i)=>h*(.2126*bytes[i*4]+.7152*bytes[i*4+1]+.0722*bytes[i*4+2])/255)
}

export function streamSites(actors,p,g,boxes){
 if(g.extent!=='Endless')return
 const x=Math.round(p.x/(g.width||64)),z=Math.round(p.z/(g.width||64))
 for(const a of actors){
  if(!a.o.sector||a.broken)continue
  const off=Math.max(Math.abs(x-a.o.sector[0]),Math.abs(z-a.o.sector[1]))>2
  if(off===!!a.dormant)continue
  a.dormant=off
  if(a.rb)a.rb.collisionResponse=!off
  if(off){a.home=a.m.parent;a.m.removeFromParent();boxes[a.i].makeEmpty()}
  else{a.home?.add(a.m);boxes[a.i].setFromObject(a.m)}
 }
}

const part=(kind,p,s,color,hp,props={})=>box(kind,p,s,color,'Building',{kind,hp,...props})
export function bricks(x,y,z,w){
 const out=[]
 for(let j=0;j<6;j++)for(let i=0;i<w;i++)
  out.push(part('Brick',[x+(i-w/2+.25+.5*(j%2))*.65,y+.15+j*.3,z],[.64,.29,.33],(i+j)%2?'#994535':'#ad5b41',6))
 return out
}
export function fracture(a,chunk,world){
 const {o,m}=a,p=m.position.clone(),s=new T.Vector3(...o.s)
 if(o.kind==='Brick'){chunk(p,s,o.color);return true}
 if(o.kind==='Wood'){
  for(let i=0;i<14;i++){
   const len=s.x*(.12+.35*Math.random())
   const offset=new T.Vector3((Math.random()-.5)*(s.x-len),s.y*(i/14-.46),s.z*(i%2-.5)*.5)
   chunk(offset.applyQuaternion(m.quaternion).add(p),new T.Vector3(len,s.y/16,s.z*.33),o.color,6)
  }
  return true
 }
 if(o.kind==='Tree'){
  const pivot=new T.Group(),log=m.clone(false)
  pivot.userData.fall=true;pivot.position.copy(p);pivot.position.y-=s.y/2-.16
  log.visible=true;log.position.set(0,s.y/2,0);pivot.add(log);world.add(pivot)
  for(let i=0;i<6;i++)chunk(p.clone(),new T.Vector3(.06,.4,.08),o.color)
  return true
 }
 // materials
 return false
}

export function crack(a){
 if(a.cracks||!['Concrete','Glass'].includes(a.o.kind))return
 const pts=[],rng=random(a.i+29)
 for(const side of [-.504,.504])for(let i=0;i<5;i++){
  let x=0,y=0
  for(let j=1;j<=6;j++){
   const angle=i*1.257+rng()*.45,u=Math.cos(angle)*j*.078,v=Math.sin(angle)*j*.078
   pts.push(x,y,side,u,v,side,u,v,side,u+.05*rng(),v+.075*rng(),side)
   x=u;y=v
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a.o.kind==='Glass'?web9(a.i):pts,3))
 a.cracks=new T.LineSegments(geo,new T.LineBasicMaterial({color:a.o.kind==='Glass'?0xffffff:0x292c30}))
 a.cracks.name="Impact9"
 a.m.add(a.cracks)
}



export function bend(a,from,boxes){
 if(a.o.kind!=='Guardrail'||a.bent)return false
 const geo=new T.BoxGeometry(1,1,1,16,1,1),pos=geo.attributes.position
 const side=from.z>a.m.position.z?-1:1
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+side*2*(1-4*pos.getX(i)**2))
 geo.computeVertexNormals()
 a.m.geometry=geo;a.bent=side
 boxes[a.i].setFromObject(a.m)
 return true
}

export function fence(x,y,z,w){
 const out=[]
 for(let i=0;i<=w;i++){
  const u=x+i-w/2
  out.push(part('Fence post',[u,y+.75,z],[.15,1.5,.15],'#755133',12))
  if(i+1<=w)for(const h of [.55,1.2])out.push(part('Wood',[u+.5,y+h,z],[.98,.18,.11],'#b99764',6))
 }
 return out
}

export function falling(world,dt){
 for(const m of world.children)if(m.userData.fall){
  m.rotation.z=Math.min(Math.PI/2,m.rotation.z+dt*(.7+2*m.rotation.z))
 }
}

export function web9(seed){
 const pts=[],rng=random(seed+13)
 for(const z of [-.51,.51]){
  const point=(i,r)=>[Math.cos(i*Math.PI/7)*r,Math.sin(i*Math.PI/7)*r,z]
  for(let i=0;i<14;i++){
   pts.push(...point(i,0),...point(i,.49))
   for(let j=1;j<=4;j++){
    const r=j*.09+.06*rng()
    pts.push(...point(i,r),...point(i+1,r*.92))
   }
  }
 }
 return pts
}

export function pressure(center,p){
 const dir=new T.Vector3().subVectors(p,center),strength=32*Math.max(0,1-dir.length()/10)**2
 dir.y+=.5
 return dir.normalize().multiplyScalar(strength)
}
export function blast(source,actors,fleet,hit){
 const p=source.m.position
 for(const car of fleet)for(const n of car.nodes)n.v.add(pressure(p,n.p))
 for(const a of actors){
  if(a===source||a.broken||a.dormant||a.o.role!=='Building')continue
  const power=pressure(p,a.m.position).length()
  if(power>0)hit(a,power)
 }
}

const fuel9={'Wood':3,'Fence post':5,Tree:7,Explosive:1,Kindling:6}
export function ignite(a){
 if(fuel9[a.o.kind]&&!a.broken&&!a.burning)a.burning=fuel9[a.o.kind]
}
export function fireTick(actors,dt,burst,destroy){
 for(const a of actors){
  if(a.broken||a.dormant)continue
  if(a.o.kind==='Kindling')ignite(a)
  if(!a.burning)continue
  a.burning-=dt
  if(a.burning<=0){destroy(a);continue}
  a.ember=(a.ember||0)-dt
  if(a.ember>0)continue
  a.ember=.22;burst(a.m.position,'Fire',5)
  for(const b of actors){
   if(!fuel9[b.o.kind]||b===a||b.dormant||b.broken||b.burning)continue
   const gap=b.m.position.distanceTo(a.m.position)
   if(gap<2.8){
    b.heat=(b.heat||0)+.22*(2.8-gap)
    if(b.heat>fuel9[b.o.kind]*.24)ignite(b)
   }
  }
 }
}

export function damaged(objects,actors){
 return objects.flatMap((o,i)=>{
  const a=actors[i]
  if(!a||o.role==='Player')return [o]
  if(a.broken)return []
  if(!a.bent&&a.health==null)return [o]
  return [{...o,dent:a.bent,remainingHP:a.health}]
 })
}
export function restoreDamage(m,o,i){
 const a={m,o,i}
 if(o.dent)bend(a,{z:m.position.z-o.dent},{[i]:new T.Box3()})
 if(o.remainingHP!=null)crack(a)
 return a
}
