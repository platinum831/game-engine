import * as T from 'three'
import {OrbitControls} from './package/examples/jsm/controls/OrbitControls.js'
const V=T.Vector3
const modes=['Solid']
modes.push("Sketch")
modes.push("Tube frame")
modes.push("Folded sheet")
modes.push("Extrude")
modes.push("Boolean")
modes.push("Bolt circle")
modes.push("Wheel")
modes.push("Suspension")
modes.push("Mesh")
const specs={
 hourlyUSD:[65,0,500],scrapPct:[12,0,100],
 loadKN:[1,.01,500],wallMM:[2,.5,10],
 track:[2,1,4],wheelbase:[2.72,1,6],rideOffset:[0,-.2,.2],bump:[.16,.03,.4],droop:[.12,.03,.4],gain:[4,-30,30],springRate:[48000,5000,180000],
 tireRadius:[.38,.18,.9],tireWidth:[.29,.1,.65],spokes:[8,3,24],rimMass:[32,5,160],
 bolts:[5,3,10],pcdMM:[114,65,500],holeMM:[16,12,30],
 toolX:[.15,-3,3],toolRadius:[.09,.03,2],
 bevel:[.035,0,.3],
 flange:[.13,.03,1],fold:[75,0,140],gaugeMM:[2,.3,12],
 bend:[.14,0,1],
 radius:[.045,.025,.2],
 width:[1,.08,6],height:[.25,.08,6],depth:[.45,.08,6],x:[0,-6,6],y:[1.2,-3,6],z:[-1,-8,8],
 pitch:[0,-180,180],yaw:[0,-180,180],roll:[0,-180,180],
}
function profile(d){
 const pts=d.outline.trim().split(/\s+/).map(s=>s.split(',').map(Number))
 if(pts.length<3||pts.length>40||pts.some(p=>p.length!==2||p.some(n=>!Number.isFinite(n))))throw Error('Draw 3 to 40 points')
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x*d.width/2,y*d.height/2)))
 return shape
}
function tubes(d){
 const merged=[]
 for(const line of d.rails.split('|')){
  const pts=line.trim().split(/\s+/).map(s=>new V(...s.split(',').map(Number)))
  if(pts.length<2||pts.length>24||pts.some(v=>!(v.length()<20)))throw Error('Check rail points')
  const curve=new T.CurvePath()
  let last=pts[0]
  for(let i=1;i<pts.length;i++){
   const a=pts[i],b=pts[i+1],radius=b?Math.min(d.bend,a.distanceTo(last)*.45,a.distanceTo(b)*.45):0
   const entry=a.clone().lerp(last,radius/(a.distanceTo(last)||1))
   curve.add(new T.LineCurve3(last,entry));last=a
   if(radius){
    last=a.clone().lerp(b,radius/a.distanceTo(b))
    curve.add(new T.QuadraticBezierCurve3(entry,a,last))
   }
  }
  const tube=new T.TubeGeometry(curve,Math.max(pts.length-1,Math.ceil(curve.getLength()/(d.bend?.14:.3))),d.radius,6,false)
  merged.push(...tube.toNonIndexed().attributes.position.array)
 }
 return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(merged,3))
}
import {CSG} from './solid15.mjs'
export function detailMeshes(r,group){
 const updates=[]
 for(const [key,d] of Object.entries(r.params15||{})){
  if(d.mode!=='Bolt circle')continue
  const ids=r.nodes.flatMap((n,i)=>n.part15===+key?[i]:[])
  if(!ids.length)continue
  const geo=geometry(d).center().rotateX(d.pitch*Math.PI/180).rotateY(d.yaw*Math.PI/180).rotateZ(d.roll*Math.PI/180)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:d.color,side:T.DoubleSide}))
  group.add(mesh)
  const move=(pos,state,wire)=>{
   mesh.visible=!wire;mesh.position.set(0,0,0)
   for(const i of ids)mesh.position.add(pos[i])
   mesh.position.divideScalar(ids.length)
   if(state)mesh.quaternion.copy(state.rotation)
  }
  move(r.nodes);updates.push(move)
 }
 return (...args)=>updates.forEach(fn=>fn(...args))
}
function readObj(text){
 const vs=[],tri=[]
 for(const line of text.split(/\r?\n/)){
  const [op,...values]=line.split('#')[0].trim().split(/\s+/)
  if(op==='v')vs.push(values.slice(0,3).map(Number))
  if(op==='f'){
   const p=values.map(s=>+s.split('/')[0]).map(i=>vs[i<0?vs.length+i:i-1])
   for(let j=2;j<p.length;j++)tri.push(...p[0],...p[j-1],...p[j])
  }
 }
 return tri
}
function fitMesh(d){
 if(!d.tri?.length)throw Error('Load a triangle file first')
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(d.tri,3))
 g.center();g.computeBoundingBox()
 const size=g.boundingBox.getSize(new V())
 return g.scale(d.width/(size.x||1),d.height/(size.y||1),d.depth/(size.z||1))
}
import {ConvexHull} from './hull15.mjs'
export function collisionFaces(r){
 const faces=r.faces.slice()
 for(const [id,d] of Object.entries(r.params15||{})){
  if(d.collision!=='Convex')continue
  const pts=[]
  r.nodes.forEach((n,i)=>{if(n.part15===+id)pts.push(Object.assign(new V().copy(n),{index:i}))})
  if(pts.length<4)continue
  const a=pts[0],b=pts[1],c=pts.find(p=>new T.Triangle(a,b,p).getArea()>1e-6)
  if(!c||!pts.some(p=>Math.abs(new T.Plane().setFromCoplanarPoints(a,b,c).distanceToPoint(p))>.0001))continue
  const hull=new ConvexHull().setFromPoints(pts)
  for(let j=faces.length-1;j>=0;j--)if(faces[j].part15===+id)faces.splice(j,1)
  for(const f of hull.faces){
   const e=f.edge
   faces.push({a:e.head().point.index,b:e.next.head().point.index,c:e.prev.head().point.index,part15:+id})
  }
 }
 return faces
}
function fitCheck(r,d){
 const hubs=r.nodes.filter(n=>n.hub)
 for(const h of hubs){
  for(const n of r.nodes){
   if(n===h||(!n.part15&&!n.hub))continue
   if(Math.abs(h.x-n.x)<h.width/2+(n.hub?n.width/2:n.r)&&Math.hypot(h.z-n.z,h.y-n.y)<h.r+n.r)throw Error('Incompatible · tire clearance at hub '+r.nodes.indexOf(h))
  }
 }
 const id=r.nodes.at(-1)?.part15
 if(id){
  const pins=r.beams.filter(b=>b.part15===id&&r.nodes[b.b]?.part15!==id)
  if(pins.length&&pins.every(b=>new V().copy(r.nodes[b.a]).distanceTo(r.nodes[b.b])>2))throw Error('Incompatible · no frame mount within 2 m')
 }
 if(d.mode==='Wheel'&&hubs.some(n=>n.width>n.r*1.5))throw Error('Incompatible · tire too wide for rim')
}
function estimate(r,id,d){
 const [density,yieldMPa,modulus,unit]=({Steel:[7850,250,200,1.8],Aluminium:[2700,150,69,4.2],Titanium:[4500,800,110,35]})[d.stock]
 const beams=r.beams.filter(e=>e.part15===id)
 let weakest=Infinity,total=0
 const R=d.radius*1000,t=d.wallMM
 const area=d.mode==='Tube frame'?Math.PI*(R**2-(R-t)**2):d.width*1000*d.gaugeMM
 const inertia=d.mode==='Tube frame'?Math.PI*(R**4-(R-t)**4)/4:d.width*1000*d.gaugeMM**3/12
 for(const e of beams){
  const length=new V().copy(r.nodes[e.a]).distanceTo(r.nodes[e.b])
  total+=length
  const capacity=Math.min(area*yieldMPa,Math.PI**2*modulus*1000*inertia/(length*1000)**2)
  weakest=Math.min(weakest,capacity)
  e.k*=Math.min(1.5,modulus/200);e.area=area;e.gradeMPa=yieldMPa
 }
 const part=r.nodes.filter(n=>n.part15===id)
 let surface=0
 for(const f of r.faces.filter(f=>f.part15===id))surface+=new T.Triangle(...[f.a,f.b,f.c].map(k=>new V().copy(r.nodes[k]))).getArea()
 const tube=d.mode==='Tube frame'
 const volume=tube?surface*d.wallMM/1000:surface?surface*d.gaugeMM/1000:Math.PI*(d.width**2-d.bolts*(d.holeMM/1000)**2)*d.depth/4
 const mass=volume*density
 const material=mass*unit*(1+d.scrapPct/100)
 const labor=(.1+total/120+beams.length/600+(d.mode==='Bolt circle'?d.bolts*.025:0))*d.hourlyUSD
 for(const n of part)n.m=Math.max(.5,mass/part.length)
 return '\n'+mass.toFixed(2)+' kg stock · material $'+material.toFixed(2)+' · fabrication $'+labor.toFixed(2)+' · total $'+(material+labor).toFixed(2)+'\nWeakest member estimate · '+(weakest/1000).toFixed(2)+' kN · axial safety factor '+(weakest/1000/d.loadKN).toFixed(2)
}
function geometry(d){
 switch(d.mode){
 case 'Sketch':return new T.ExtrudeGeometry(profile(d),{depth:d.depth,bevelEnabled:false})
 case 'Tube frame':return tubes(d)
 case 'Folded sheet':{
  const w=d.width/2,t=d.gaugeMM/1000,a=d.fold*Math.PI/180
  const p=[[-w-d.flange*Math.cos(a),d.flange*Math.sin(a)],[-w,0],[w,0],[w+d.flange*Math.cos(a),d.flange*Math.sin(a)]]
  const mesh=new T.BufferGeometry(),v=[]
  for(let i=0;i<3;i++)for(const [j,k] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]])v.push(...p[i+j],k*d.depth/2)
  mesh.userData.sheetMass=(2*w+2*d.flange)*d.depth*t*7850
  return mesh.setAttribute('position',new T.Float32BufferAttribute(v,3))
 }
 case 'Extrude':return new T.ExtrudeGeometry(profile(d),{depth:d.depth,bevelEnabled:d.bevel>0,bevelSize:d.bevel,bevelThickness:d.bevel,bevelSegments:2})
 case 'Boolean':{
  const a=new T.Mesh(new T.BoxGeometry(d.width,d.height,d.depth))
  const b=new T.Mesh(new T.CylinderGeometry(d.toolRadius,d.toolRadius,d.height*1.6,10))
  b.position.x=d.toolX;b.updateMatrix()
  return (d.operation==='Weld'?CSG.union(a,b):CSG.subtract(a,b)).geometry
 }
 case 'Bolt circle':{
  if(!Number.isInteger(d.bolts)||d.width*1000<d.pcdMM+d.holeMM+40||d.pcdMM*Math.sin(Math.PI/d.bolts)<d.holeMM+16)throw Error('Check bolt spacing and flange diameter')
  const s=new T.Shape();s.absarc(0,0,d.width/2,0,Math.PI*2,false)
  for(let i=0;i<d.bolts;i++){
   const a=i*2*Math.PI/d.bolts,h=new T.Path()
   h.absarc(Math.cos(a)*d.pcdMM/2000,Math.sin(a)*d.pcdMM/2000,d.holeMM/2000,0,Math.PI*2,true)
   s.holes.push(h)
  }
  return new T.ExtrudeGeometry(s,{depth:d.depth,bevelEnabled:false,curveSegments:5})
 }
 case 'Mesh':return fitMesh(d)
 case 'Solid':return d.shape==='Cylinder'?new T.CylinderGeometry(d.width/2,d.width/2,d.height,10).scale(1,1,d.depth/d.width):new T.BoxGeometry(d.width,d.height,d.depth)
 }
 throw Error('Unknown part')
}
function bake(r,d,g,point,link){
 const id=1+Math.max(0,...r.nodes.map(n=>n.part15||0)),start=r.nodes.length
 const pos=g.attributes.position,indices=g.index?.array||Array.from({length:pos.count},(_,i)=>i)
 const pins=r.nodes.map((n,i)=>({n,i})).filter(q=>!q.n.hub)
 if(pins.length<3)throw Error('Build a base with three frame anchors first')
 const edges=new Set(),seen=new Set(),map=new Map()
 function tie(a,b,type='Frame'){
  const key=[Math.min(a,b),Math.max(a,b)].join('/')
  if(a!==b&&!edges.has(key)){edges.add(key);r.beams.push({...link(a,b,type),part15:id})}
 }
 function vertex(i){
  if(map.has(i))return map.get(i)
  const v=new V().fromBufferAttribute(pos,i)
  if(!Number.isFinite(v.length()))throw Error('Invalid coordinates')
  let j=r.nodes.findIndex((n,k)=>k>=start&&v.distanceTo(n)<.016)
  if(j<0){
   if(r.nodes.length>=350)throw Error('Over 350 nodes. Reduce detail or remove a part.')
   j=r.nodes.push({...point(...v.toArray(),1),part15:id})-1
  }
  map.set(i,j);return j
 }
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=[0,1,2].map(j=>vertex(indices[i+j])),key=[a,b,c].sort().join()
  if(a===b||b===c||a===c||seen.has(key))continue
  seen.add(key);tie(a,b);tie(b,c);tie(c,a)
  r.faces.push({a,b,c,color:d.color,part15:id})
 }
 if(!seen.size)throw Error('Part is too small')
 for(let i=start;i<r.nodes.length;i++){
  const v=new V().copy(r.nodes[i])
  const anchors=pins.filter(q=>v.distanceTo(q.n)>.02).sort((a,b)=>v.distanceTo(a.n)-v.distanceTo(b.n))
  for(const q of anchors.slice(0,2))tie(i,q.i,'Brace')
 }
 if(g.userData.sheetMass)for(const n of r.nodes.slice(start))n.m=Math.max(.5,g.userData.sheetMass/(r.nodes.length-start))
 return id
}
export function forge(plan,point,link,check,commit){
 const box=document.createElement('dialog')
 box.id='forge'
 box.innerHTML=`<style>
 #forge{width:min(1100px,94vw);height:min(760px,92vh);padding:0;color:#d6e7ef;background:#101c27;border:1px solid #395263;border-radius:12px}
 #forge[open]{display:grid;grid-template-columns:min(310px,41%) 1fr;grid-template-rows:1fr auto}
 #forge section{overflow:auto;padding:16px;background:#182936}
 #forge label{display:flex;justify-content:space-between;align-items:center;margin:5px 0;font:13px system-ui}
 #forge input,#forge select{width:50%;min-width:0;padding:5px;background:#0f1c25;color:#f2fbff;border:1px solid #405767}
 #forge main{position:relative;overflow:hidden;min-height:0}
 #forge canvas{display:block}
 #forge footer{grid-column:1/-1;padding:12px;display:flex;align-items:center;gap:10px}
 #forge output{flex:1;white-space:pre-line;font:13px/1.5 system-ui}
 #forge button{padding:7px 10px}#forgeAdd{background:#78e2c8;color:#142830}
 </style><section><b>FABRICATION / 15</b><p>Metres · degrees · drag to orbit</p>
 <label>Tool<select id="fMode">${modes.map(s=>'<option>'+s+'</option>').join('')}</select></label>
 <label>Primitive<select name="shape"><option>Box</option><option>Cylinder</option></select></label>
 <label>Finish<input name="color" type="color" value="#30cdb7"></label>
 ${Object.entries(specs).map(([k,[v,a,b]])=>'<label>'+k+'<input name="'+k+'" type="number" step="any" min="'+a+'" max="'+b+'" value="'+v+'"></label>').join('')}
 <label>Profile X,Y<input name="outline" value="-1,-1 1,-1 1,0 0,1 -1,1"></label><small>Closed XY outline · pairs separated by spaces. Click grid to draw a new profile.</small><canvas id="sketch15" width="240" height="120"></canvas>
 <label>Rails XYZ<input name="rails" value="-.7,0,0 -.55,.9,0 .55,.9,0 .7,0,0"></label><small>Separate rails with | and points with spaces. Coordinates in metres relative to rail bounds.</small>
 <label>Combine<select name="operation"><option>Cut</option><option>Weld</option></select></label>
 <label>Edit<select id="fEdit"><option value="0">New part</option></select></label>
 <label>Triangle mesh<input id="fObj" type="file" accept=".obj"></label><small>Load an OBJ, then choose Mesh. Dimensions set fit size.</small>
 <label>Collision<select name="collision"><option>Panels</option><option>Convex</option></select></label>
 <label>Blueprint<input id="fPrint" type="file" accept="image/png,image/jpeg"></label>
<label>View<select id="fAxis"><option>Orbit</option><option>Front</option><option>Side</option><option>Top</option></select></label>
<label>Opacity<input type="range" id="fAlpha" value="45"></label>
<label>Scale<input type="range" id="fScale" min="10" max="250" value="100"></label>
<label>Offset X<input type="range" id="fLeft" min="-100" max="100" value="0"></label>
<label>Offset Y<input type="range" id="fTop" min="-100" max="100" value="0"></label>
 <label>Explode<input type="range" id="fExplode" value="0" min="0" max="100"></label>
 <label>Stock<select name="stock"><option>Steel</option><option>Aluminium</option><option>Titanium</option></select></label>
 <h4>Project parts</h4><input id="partTitle" placeholder="Part name"><select id="parts"></select><p><button id="storePart">Save part</button> <button id="fetchPart">Load</button> <button id="dropPart">Delete</button></p><small>Fit and apply the rig to save the collection.</small>
 <!-- extras -->
 </section><main></main><footer><output></output><button id="forgeClose">Cancel</button><button id="forgeAdd">Fit to vehicle</button></footer>`
 document.body.append(box);box.showModal()
 const $=s=>box.querySelector(s),out=$('output'),main=$('main'),add=$('#forgeAdd')
 const renderer=new T.WebGLRenderer({antialias:true}),camera=new T.PerspectiveCamera(42,1,.02,100),scene=new T.Scene()
 main.append(renderer.domElement);renderer.setClearColor(0x101c27)
 camera.position.set(4,3,5)
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.target.y=.8;orbit.update()
 const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(3,6,4)
 scene.add(new T.GridHelper(12,24,0x61868f,0x273c4a),sun,new T.HemisphereLight(0xffffff,0x819bb8,2))
 const group=new T.Group();scene.add(group)
 const render=()=>renderer.render(scene,camera)
 orbit.addEventListener('change',render)
 const resize=new ResizeObserver(()=>{camera.aspect=main.clientWidth/main.clientHeight;camera.updateProjectionMatrix();renderer.setSize(main.clientWidth,main.clientHeight);render()})
 resize.observe(main)
 function clear(root){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});root.clear()}
 const image=new Image()
 image.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-50%);max-width:none;z-index:1'
 main.append(image)
 let reference=plan.reference15
 if(reference)image.src=reference
 $('#fPrint').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const bmp=await createImageBitmap(file),canvas=document.createElement('canvas')
   const ratio=Math.min(1,1400/Math.max(bmp.width,bmp.height))
   canvas.width=bmp.width*ratio;canvas.height=bmp.height*ratio
   canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close()
   image.src=reference=canvas.toDataURL();preview()
  }catch{out.textContent='Use a PNG or JPEG image'}
 }
 $('#fAxis').onchange=()=>{
  const axis=$('#fAxis').value
  camera.position.set(...({Side:[7,0,0],Top:[0,7,.0001],Front:[0,0,-7],Orbit:[4,3,5]}[axis])).add(orbit.target)
  orbit.update();render()
 }
 let next,tri,recipe
 const library=structuredClone(plan.library15||[]),list=$('#parts')
 function refresh(){
  list.replaceChildren(...library.map(([title],i)=>new Option(title,i)))
  $('#fetchPart').disabled=$('#dropPart').disabled=!library.length
 }
 refresh()
 $('#storePart').onclick=()=>{
  if(add.disabled)return
  const title=$('#partTitle').value.trim()||recipe.mode+' '+(library.length+1)
  library.push([title,structuredClone(recipe)]);refresh();list.selectedIndex=library.length-1;preview()
 }
 $('#fetchPart').onclick=()=>load(library[list.selectedIndex][1])
 $('#dropPart').onclick=()=>{library.splice(list.selectedIndex,1);refresh();preview()}
 function preview(){
  add.disabled=true;next=null;clear(group)
  try{
   const d={mode:$('#fMode').value}
   for(const e of box.querySelectorAll('[name]')){
    if(e.type==='number'&&(!e.value||!e.validity.valid))throw Error(e.name+' requires '+e.min+' to '+e.max)
    d[e.name]=e.type==='number'?+e.value:e.value
   }
   if(d.mode==='Mesh')d.tri=tri
   image.style.opacity=$('#fAlpha').value/100
   image.style.width=$('#fScale').value+'%'
   image.style.left=(50+Number($('#fLeft').value))+'%'
   image.style.top=(50+Number($('#fTop').value))+'%'
   const r=structuredClone(plan);r.reference15=reference
   const edit=+$('#fEdit').value
   if(edit){
    const at=r.nodes.findIndex(n=>n.part15===edit)
    if(at<0||r.nodes.slice(at).some(n=>n.part15!==edit))throw Error('Only the last mounted part can be resized')
    r.nodes.length=at
    r.faces=r.faces.filter(f=>f.part15!==edit)
    r.beams=r.beams.filter(e=>e.part15!==edit)
   }
   let info=''
   if(d.mode==='Suspension'){
    const hubs=r.nodes.filter(n=>n.hub)
    if(!hubs.some(n=>n.z>0)||!hubs.some(n=>n.z<0))throw Error('Requires front and rear hubs')
    const axles=[...new Set(hubs.map(n=>n.z))].sort((a,b)=>a-b)
    for(const n of hubs){
     const row=axles.indexOf(n.z)
     Object.assign(n,{layout:'Independent',axle:'Custom'+row,x:Math.sign(n.x)*d.track/2,z:d.wheelbase*(row/(axles.length-1)-.5),y:n.y-d.rideOffset,bump:d.bump,droop:d.droop,gain:d.gain})
     const i=r.nodes.indexOf(n)
     const springs=r.beams.filter(e=>e.type==='Spring'&&(e.a===i||e.b===i))
     if(!springs.length)throw Error('Connect a spring to each hub')
     for(const e of springs)e.k=d.springRate
    }
    info+=' · '+axles.length+' independent axles'
   }else if(d.mode==='Wheel'){
    if(!Number.isInteger(d.spokes))throw Error('Use whole spokes')
    const hubs=r.nodes.filter(n=>n.hub)
    if(!hubs.length)throw Error('Create a hub first')
    for(const n of hubs)Object.assign(n,{y:n.y+d.tireRadius-n.r,r:d.tireRadius,width:d.tireWidth,m:d.rimMass,spokes15:d.spokes,rim15:d.color})
    info+=' · '+hubs.length+' wheels / '+d.spokes+' spokes'
   }else{
   const g=geometry(d)
   if(d.mode==='Bolt circle')info+=' · '+d.bolts+' × '+d.pcdMM+' mm'
   g.center().rotateX(d.pitch*Math.PI/180).rotateY(d.yaw*Math.PI/180).rotateZ(d.roll*Math.PI/180).translate(d.x,d.y,d.z)
   const detail=d.mode==='Bolt circle'
   const base=r.faces.length
   const partId=bake(r,d,detail?new T.CylinderGeometry(d.width/2,d.width/2,d.depth,12).rotateX(Math.PI/2).rotateX(d.pitch*Math.PI/180).rotateY(d.yaw*Math.PI/180).rotateZ(d.roll*Math.PI/180).translate(d.x,d.y,d.z):g,point,link)
   if(detail){
    r.faces.length=base
    r.nodes.filter(n=>n.part15===partId).forEach(n=>n.r=.024)
   }
   ;(r.params15??={})[partId]=d
   info+=estimate(r,partId,d)
   g.dispose()
   }
   check(r,false)
   fitCheck(r,d);info+=' · fit check passed'
   recipe=d;r.library15=library
   next=structuredClone(r)
   const gap=+$('#fExplode').value/100
   if(gap){
    for(const n of r.nodes){
     if(n.hub)n.x+=Math.sign(n.x)*gap
     else if(n.part15)n.y+=gap*n.part15
     else if(n.mount)n.z-=gap
    }
    info+=' · exploded preview'
   }
   if(d.collision==='Convex'){
    const hull=collisionFaces(r).filter(f=>f.part15===r.nodes.at(-1)?.part15)
    info+=' · '+hull.length+' collision triangles'
    group.add(new T.Mesh(new T.BufferGeometry().setFromPoints(hull.flatMap(f=>[r.nodes[f.a],r.nodes[f.b],r.nodes[f.c]])),new T.MeshBasicMaterial({color:0xffc04e,wireframe:true,depthTest:false})))
   }
   detailMeshes(r,group)
   const lines=new T.BufferGeometry().setFromPoints(r.beams.flatMap(e=>[r.nodes[e.a],r.nodes[e.b]]))
   group.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:0x7d9aaf,transparent:true,opacity:.52})))
   const surface=new T.BufferGeometry().setFromPoints(r.faces.flatMap(f=>[r.nodes[f.a],r.nodes[f.b],r.nodes[f.c]]))
   surface.setAttribute('color',new T.Float32BufferAttribute(r.faces.flatMap(f=>Array(3).fill(new T.Color(f.color).toArray()).flat()),3))
   surface.computeVertexNormals()
   group.add(new T.Mesh(surface,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
   for(const n of r.nodes.filter(n=>n.hub)){
    const wheel=new T.Mesh(new T.CylinderGeometry(n.r,n.r,n.width,24),new T.MeshStandardMaterial({color:0x374657}))
    wheel.rotation.z=Math.PI/2;wheel.position.copy(n);group.add(wheel)
    if(n.spokes15)for(let i=0;i<n.spokes15;i++){
     const a=2*Math.PI*i/n.spokes15,m=new T.Mesh(new T.BoxGeometry(n.width+.02,n.r*.55,.03),new T.MeshStandardMaterial({color:n.rim15}))
     m.position.copy(n).add(new V(0,Math.cos(a),Math.sin(a)).multiplyScalar(n.r*.32));m.rotation.x=a;group.add(m)
    }
   }
   out.textContent=r.nodes.length+' nodes · '+r.beams.length+' beams · '+r.faces.length+' panels'+info
   add.disabled=false
  }catch(e){out.textContent=e.message}
  render()
 }
 const pad=$('#sketch15'),ctx=pad.getContext('2d'),path=[]
 ctx.fillStyle='#0b1822';ctx.fillRect(0,0,240,120);ctx.strokeStyle='#395263'
 for(let i=0;i<240;i+=12){ctx.strokeRect(i,0,12,120);ctx.strokeRect(0,i,240,12)}
 pad.onclick=e=>{
  if(path.length>=40)path.length=0
  path.push([Math.round(e.offsetX/12)*12,Math.round(e.offsetY/12)*12])
  ctx.clearRect(0,0,240,120);ctx.strokeStyle='#78e2c8';ctx.beginPath()
  for(const [x,y] of path){ctx.lineTo(x,y);ctx.fillStyle='#fff';ctx.fillRect(x-2,y-2,4,4)}
  ctx.closePath();ctx.stroke()
  $('[name=outline]').value=path.map(([x,y])=>[(x-120)/120,(60-y)/60].join(',')).join(' ')
  $('#fMode').value='Sketch';preview()
 }
 pad.ondblclick=()=>{path.length=0}
 const edit=$('#fEdit'),id=plan.nodes.at(-1)?.part15
 if(id&&plan.params15?.[id])edit.add(new Option('Resize '+plan.params15[id].mode,id))
 function load(d){
  if(d.tri)tri=d.tri
  $('#fMode').value=d.mode
  for(const e of box.querySelectorAll('[name]'))if(d[e.name]!=null)e.value=d[e.name]
  preview()
 }
 edit.onchange=()=>{if(+edit.value)load(plan.params15[edit.value]);else preview()}
 $('#fObj').onchange=async e=>{
  try{
   const file=e.target.files[0];if(!file)return
   tri=readObj(await file.text())
   $('#fMode').value='Mesh';preview()
  }catch(e){out.textContent=e.message;add.disabled=true}
 }
 box.oninput=preview;$('#forgeClose').onclick=()=>box.close()
 add.onclick=()=>{if(next&&!add.disabled){commit(next);box.close()}}
 box.onclose=()=>{resize.disconnect();orbit.dispose();clear(scene);renderer.dispose();renderer.forceContextLoss();box.remove()}
 preview()
}

