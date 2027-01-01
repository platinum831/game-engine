
export function massOf(nodes){return nodes.reduce((v,n)=>v+n.m,0)}
export function scaleReadout(r,unit,baseline){
 const mass=massOf(r.nodes),wheels=massOf(r.nodes.filter(n=>n.hub))
 const fmt=x=>(x*(unit==='lb'?2.2046226218:1)).toFixed(2)+' '+unit
 const lines=['Total      '+fmt(mass),'Wheel hubs '+fmt(wheels),'Other      '+fmt(mass-wheels),'Weight     '+(mass*9.81).toFixed(1)+' N']
 if(baseline!==null)lines.push('Change     '+fmt(mass-baseline))
 const c=centerOfGravity(r)
 if(c)lines.push('','Center of gravity · meters','X '+c.x.toFixed(3)+'   Y '+c.y.toFixed(3)+'   Z '+c.z.toFixed(3),'Height above lowest contact   '+c.height.toFixed(3)+' m')
 const balance=wheelBalance(r)
 if(balance.error)lines.push('',balance.error)
 else{
  lines.push('','Static balance · level ground')
  for(const axle of balance.axles)lines.push('Axle '+axle.number+'   '+fmt(axle.share*mass)+'   '+(100*axle.share).toFixed(1)+'%')
  lines.push('Left '+(balance.left*100).toFixed(1)+'%   Right '+((1-balance.left)*100).toFixed(1)+'%')
  for(const wheel of balance.wheels)lines.push('Hub '+wheel.i+'   '+fmt(wheel.share*mass))
 }
 return lines.join('\n')
}

export function centerOfGravity(r){
 const total=massOf(r.nodes)
 if(!total)return null
 const c={x:0,y:0,z:0}
 for(const n of r.nodes)for(const k of ['x','y','z'])c[k]+=n[k]*n.m/total
 c.height=c.y-Math.min(...r.nodes.map(n=>n.y-n.r))
 return c
}

// Least-squares load sharing with force and both moment constraints.
export function wheelBalance(r){
 const c=centerOfGravity(r)
 const wheels=r.nodes.map((n,i)=>({...n,i,share:0})).filter(n=>n.hub).sort((a,b)=>a.z-b.z)
 if(!c||wheels.length<3)return {error:'Add three or more non-collinear hubs to estimate loads.'}
 let free=wheels.slice()
 while(free.length>=3){
  const avg=k=>free.reduce((t,n)=>t+n[k],0)/free.length
  const x=avg('x'),z=avg('z')
  let xx=0,zz=0,xz=0
  for(const n of free){xx+=(n.x-x)**2;zz+=(n.z-z)**2;xz+=(n.x-x)*(n.z-z)}
  const det=xx*zz-xz*xz
  if(det<1e-10)break
  const a=((c.x-x)*zz-(c.z-z)*xz)/det,b=((c.z-z)*xx-(c.x-x)*xz)/det
  for(const n of free)n.share=1/free.length+a*(n.x-x)+b*(n.z-z)
  const low=free.reduce((a,b)=>a.share<b.share?a:b)
  if(low.share>=-1e-8){
   const axles=[]
   for(const n of wheels){
    if(!axles.length||n.z-axles.at(-1).z>.1)axles.push({number:axles.length+1,z:n.z,share:0})
    axles.at(-1).share+=n.share
   }
   return {wheels,axles,left:wheels.reduce((v,n)=>v+n.share*(n.x<0?1:n.x===0?.5:0),0)}
  }
  low.share=0;free=free.filter(n=>n!==low)
 }
 return {error:'No stable load estimate. Check hub placement and tipping risk.'}
}

function preview(canvas,r,az,el){
 const ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,900,610)
 const project=n=>{
  const h=n.x*Math.cos(az)-n.z*Math.sin(az)
  return [n.x*Math.sin(az)+n.z*Math.cos(az),-n.y*Math.cos(el)+h*Math.sin(el)]
 }
 const points=r.nodes.map(project),xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 if(!points.length){ctx.fillStyle='#9daabc';ctx.font='22px system-ui';ctx.fillText('Blank chassis · choose a starting point',230,310);return}
 const bounds=a=>[Math.min(...a),Math.max(...a)]
 const [l,h]=bounds(xs),[t,b]=bounds(ys),scale=Math.min(710/Math.max(h-l,1),430/Math.max(b-t,1))
 const screen=([x,y])=>[450+scale*(x-(l+h)/2),305+scale*(y-(t+b)/2)]
 ctx.strokeStyle='#1b2937';ctx.lineWidth=1
 for(let i=0;i<900;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,610);ctx.moveTo(0,i);ctx.lineTo(900,i);ctx.stroke()}
 const p=points.map(screen)
 for(const f of r.faces){ctx.fillStyle=f.color+'44';ctx.beginPath();for(const i of [f.a,f.b,f.c])ctx.lineTo(...p[i]);ctx.fill()}
 for(const e of r.beams){
  ctx.strokeStyle=e.type==='Spring'?'#ffcb66':e.type==='Crush'?'#ff8e5d':'#97b8d08c'
  ctx.lineWidth=e.type==='Brace'?1:2;ctx.beginPath();ctx.moveTo(...p[e.a]);ctx.lineTo(...p[e.b]);ctx.stroke()
 }
 for(const [i,n] of r.nodes.entries()){
  const [x,y]=p[i]
  ctx.fillStyle=n.hub?'#61e8ee':'#d4e4f4';ctx.fillRect(x-4,y-4,8,8)
  if(n.hub){ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.arc(x,y,n.r*scale,0,2*Math.PI);ctx.stroke()}
  ctx.font='15px monospace';ctx.fillText(i,x+6,y-5)
 }
 const [x,y]=screen(project(centerOfGravity(r)))
 ctx.fillStyle='#ff6396';ctx.fillRect(x-12,y-2,24,4);ctx.fillRect(x-2,y-12,4,24)
}
export function connect(api){
 const $=id=>document.getElementById(id),canvas=$('shopView'),panel=$('shopEdit')
 let partKind='Engine',tab='Overview',az=.55,el=.35
 const node=(tag,text,parent=panel)=>{
  const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
 }
 const note=text=>$('shopNote').textContent=text
 const draw=()=>preview(canvas,api.draft(),az,el)
 const run=fn=>{try{fn();refresh();note('Draft updated · Apply in Frame Lab to change the scene.')}catch(err){note(err.message)}}
 function refresh(){
  const r=api.draft()
  draw()
  $('shopStats').textContent=r.name+'   /   '+massOf(r.nodes).toFixed(1)+' kg   /   '+r.nodes.length+' nodes   /   '+r.beams.length+' beams'
  panel.replaceChildren()
  function field(id,label,value,choices){
   const wrap=node('label',label),el=node(Array.isArray(choices)?'select':'input','',wrap)
   el.id=id
   if(Array.isArray(choices))for(const [v,n] of choices)el.add(new Option(n,v))
   else {el.type=choices||'number';if(el.type==='number')el.step='any'}
   if(el.type==='checkbox')el.checked=value;else el.value=value
   return el
  }
  const action=(id,title,fn)=>{const b=node('button',title);b.id=id;b.onclick=()=>run(()=>api.change(fn));return b}
  const number=(el,lo,hi)=>{
   const v=el.valueAsNumber
   if(!Number.isFinite(v)||v<lo||v>hi)throw Error('Enter a value between '+lo+' and '+hi+' for '+el.parentElement.firstChild.textContent)
   return v
  }
  node('h3',tab)
  if(tab==='Overview'){
   const name=field('shopName','Name',r.name,'text')
   action('renameVehicle','Rename',q=>q.name=name.value.trim()||r.name)
   const preset=field('shopPreset','New draft',0,api.presets.map((v,i)=>[i,v.name]).concat([[-1,'Bare workspace']]))
   action('replaceDraft','Load as draft',q=>{
    const next=+preset.value<0?api.blank():structuredClone(api.presets[+preset.value])
    for(const k of Object.keys(q))delete q[k]
    Object.assign(q,next)
   })
   node('pre',scaleReadout(r,'kg',null))
  }
  if(tab==='Chassis'){
   node('p','Build a braced bay from four anchor nodes. On a blank frame the first station is created for you.')
   const end=field('bayEnd','Extend toward',1,[[1,'Rear (+Z)'],[-1,'Front (−Z)']])
   const type=field('bayType','Construction','Frame',[['Frame','Space frame'],['Crush','Crumple zone'],['Brace','Light truss']])
   const width=field('bayWidth','Width · m',1.5),rise=field('bayRise','Height · m',.55),length=field('bayLength','Length · m',1)
   const anchors=field('bayAnchors','Anchor IDs','','text')
   function suggest(){
    anchors.value=endStation(r,+end.value).join(',')
   }
   end.onchange=suggest;suggest()
   node('p','Order: lower left, lower right, upper left, upper right. Stations share nodes, including during a crash.')
   action('addBay','Attach bay',q=>attachBay(q,api,+end.value,type.value,number(width,.2,5),number(rise,.1,4),number(length,.15,6),anchors.value))
  }
  if(tab==='Symmetry'){
   node('p','Complete the opposite side in one operation. Existing mirrored nodes keep their tuning. Powertrain masses are excluded.')
   const side=field('mirrorFrom','Source',-1,[[-1,'Left (−X)'],[1,'Right (+X)']])
   action('mirrorAll','Complete symmetry',q=>symmetrize(q,+side.value))
  }
  if(tab==='Mounts'){
   const choice=field('mountKind','Component',partKind,[['Engine','Engine'],['Transmission','Transmission']])
   choice.onchange=()=>{partKind=choice.value;refresh()}
   const kind=partKind
   const slot=r.nodes.findIndex(n=>n.mount===kind),part=r.nodes[slot]
   const current=r.beams.filter(e=>e.mount===kind)
   const ids=current.length?current.map(e=>e.a===slot?e.b:e.a):mountCandidates(r,kind)
   const target=field('mountNodes','Anchor IDs',ids.join(','),'text')
   const mass=field('partKg','Mass · kg',part?.m??(kind==='Engine'?185:75))
   const coords=['x','y','z'].map(k=>field('mount'+k,k.toUpperCase()+' · m',part?.[k]??Number((ids.reduce((a,i)=>a+r.nodes[i][k],0)/Math.max(1,ids.length)+(k==='y'?.05:0)).toFixed(3))))
   const rate=field('mountRate','Rate · N/m',current[0]?.k??600000)
   const failure=field('mountLimit','Failure strain',current[0]?.limit??.32)
   node('p','Choose four structural nodes around the component. The colored block represents a single mass. A disconnected component interrupts drive torque.')
   action('fitPart',part?'Update mounts':'Install mass',q=>fitMount(q,api,kind,target.value,number(mass,1,1500),coords.map(n=>number(n,-50,50)),number(rate,1000,20000000),number(failure,.07,2)))
  }
  if(tab==='Driveline'){
   const final=field('driveFinal','Final drive',r.final)
   const ratios=field('driveRatios','Forward gears',r.ratios,'text')
   const auto=field('driveAuto','Automatic',r.auto,'checkbox')
   node('p','Set relative torque weights per hub. Zero disconnects a wheel. Remaining weights normalize to 100%.')
   const hubs=r.nodes.map((n,i)=>({n,i})).filter(({n})=>n.hub)
   const weights=hubs.map(({n,i})=>field('drive'+i,'Hub '+i+' · Z '+n.z.toFixed(2),n.drive?(n.split??1):0))
   const result=node('p','')
   function split(){
    const total=weights.reduce((s,e)=>s+Math.max(0,+e.value),0)
    result.textContent=total?weights.map((e,i)=>'#'+hubs[i].i+' '+(100*+e.value/total).toFixed(1)+'%').join(' · '):'No drive'
   }
   weights.forEach(w=>w.oninput=split);split()
   action('applyDrive','Apply driveline',q=>{
    q.final=number(final,.1,10);q.auto=auto.checked;q.ratios=ratios.value.trim()
    weights.forEach((e,j)=>{
     const n=q.nodes[hubs[j].i],v=number(e,0,10000)
     n.drive=v>0;n.split=v||1
    })
   })
  }
  if(tab==='Parts'){
   const catalog=partCatalog(r)
   const selected=field('selectPart','Package',0,catalog.map((p,i)=>[i,p.name]))
   const info=node('p','')
   function describe(){
    const p=catalog[+selected.value]
    info.textContent=p.slot+' · '+p.mass+' kg'+(p.slot==='Engine'?' · '+p.torque+' Nm':p.slot==='Transmission'?' · '+p.ratios:' per wheel · '+p.radius+' m radius')
   }
   selected.onchange=describe;describe()
   action('swapPart','Install selected package',q=>installPackage(q,catalog[+selected.value]))
   node('p','Install engine and transmission mounts first. Switching packages retains mounting points. Wheel packages affect all hubs.')
   const slot=field('saveSlot','Save current','Engine',['Engine','Transmission','Wheels'].map(n=>[n,n]))
   const title=field('customPart','Package name','','text')
   action('capturePart','Save to rig',q=>{
    const name=title.value.trim();if(!name)throw Error('Enter a part name.')
    const n=q.nodes.find(n=>slot.value==='Wheels'?n.hub:n.mount===slot.value)
    if(!n)throw Error('Install that component first.')
    const saved={name,slot:slot.value,mass:n.m,torque:q.torque,ratios:q.ratios,final:q.final,radius:n.r,width:n.width,compound:q.compound||'Street'}
    q.packages=[...(q.packages||[]).filter(p=>p.name!==name),saved]
   })
   node('p','Saved packages travel with this rig. Wheel templates use the first hub as the reference.')
  }
  if(tab==='Mesh binding'){
   node('p','Import an embedded static GLB. Position it in chassis coordinates and bind each vertex to its nearest selected nodes.')
   const b=r.binding
   const file=field('bindFile','Model','','file')
   file.accept='.glb'
   const summary=node('p',b?'Bound · '+b.name:'No mesh attached')
   const extent=field('bindSize','Longest side · m',b?.size??4.2)
   const yaw=field('bindYaw','Yaw · degrees',b?.yaw??0)
   const offset=['X','Y','Z'].map((k,i)=>field('bind'+k,k+' offset · m',b?.offset[i]??(i===1?.85:0)))
   const ids=field('bindNodes','IDs · blank for frame',b?.ids?.join(',')||'','text')
   const count=field('bindCount','Influences',b?.count??3,[1,2,3,4].map(k=>[k,k]))
   const replace=field('hidePanels','Hide stock panels',b?.replace??true,'checkbox')
   const bind=node('button','Bind mesh')
   bind.id='applyBinding'
   bind.onclick=async()=>{
    try{
     bind.disabled=true
     const f=file.files[0]
     let src=b?.src
     if(f){
      if(f.size>16000000)throw Error('Use a GLB smaller than 16 MB.')
      const data=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>fail(reader.error);reader.readAsDataURL(f)})
      src='data:model/gltf-binary;base64,'+data.split(',')[1]
     }
     if(!src)throw Error('Select a GLB file first.')
     await api.load(src)
     if(api.draft()!==r||!bind.isConnected||!$('garage').open)return
     const selected=ids.value.trim()?ids.value.split(',').map(v=>/^\d+$/.test(v.trim())?Number(v):-1):null
     const binding={src,name:f?.name??b.name,ids:selected,size:number(extent,.01,100),yaw:number(yaw,-360,360),offset:offset.map(e=>number(e,-100,100)),count:+count.value,replace:replace.checked}
     run(()=>api.change(q=>{q.binding=binding;bindingNodes(q)}))
    }catch(err){note(err.message)}finally{bind.disabled=false}
   }
   if(b)action('unbind','Unbind',q=>delete q.binding)
   node('p','Blank IDs excludes hubs and powertrain mounts. Enter comma-separated node IDs to restrict binding. One influence is rigid per vertex. Apply the draft to inspect the mesh in 3D.')
  }
  // workshop tabs
 }
 function navigate(next){
  tab=next;note('')
  for(const b of $('shopTabs').children)b.classList.toggle('active',b.textContent===tab)
  refresh()
 }
 for(const name of ['Overview','Chassis','Symmetry','Mounts','Driveline','Parts','Mesh binding'])node('button',name,$('shopTabs')).onclick=()=>navigate(name)
 $('shopRig').onclick=()=>{$('garage').showModal();navigate('Overview')}
 $('backFrame').onclick=()=>$('garage').close()
 $('workUndo').onclick=()=>run(api.undo);$('workRedo').onclick=()=>run(api.redo)
 for(const [id,a,e] of [['shopSide',0,0],['shopTop',Math.PI/2,-Math.PI/2],['shopOrbit',.55,.35]])
  $(id).onclick=()=>{az=a;el=e;draw()}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(e.buttons){az+=e.movementX*.009;el+=e.movementY*.009;draw()}}
 $('garage').onkeydown=e=>e.stopPropagation()
}

function endStation(r,dir){
 const ids=r.nodes.map((n,i)=>i).filter(i=>!r.nodes[i].hub&&!r.nodes[i].mount)
 return ids.sort((a,b)=>dir*(r.nodes[b].z-r.nodes[a].z)).slice(0,4)
  .sort((a,b)=>r.nodes[a].y-r.nodes[b].y||r.nodes[a].x-r.nodes[b].x)
}
function parseIds(r,value,count){
 const ids=value.split(',').map(x=>x.trim())
 if(ids.length!==count||new Set(ids.map(Number)).size!==count||ids.some(i=>!/^\d+$/.test(i)||!r.nodes[+i]||r.nodes[+i].hub||r.nodes[+i].mount))throw Error('Choose '+count+' distinct chassis node IDs.')
 return ids.map(Number)
}
export function attachBay(r,api,dir,type,width,rise,length,value){
 let x=0,y=.4,z=0
 function station(){
  const ids=[]
  for(const dy of [0,rise])for(const dx of [-width/2,width/2]){
   if(r.nodes.some(n=>Math.hypot(n.x-x-dx,n.y-y-dy,n.z-z)<.015))throw Error('Station overlaps existing nodes.')
   ids.push(r.nodes.push(api.point(x+dx,y+dy,z,type==='Crush'?6:12))-1)
  }
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)r.beams.push(api.link(ids[i],ids[j],(i^j)===3?'Brace':type))
  return ids
 }
 const anchor=r.nodes.length?parseIds(r,value,4):station()
 const avg=k=>anchor.reduce((a,i)=>a+r.nodes[i][k]/4,0)
 x=avg('x');y=Math.min(...anchor.map(i=>r.nodes[i].y));z=avg('z')+dir*length
 const outer=station()
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i^j)!==3)
  r.beams.push(api.link(anchor[i],outer[j],i===j?type:'Brace'))
}

export function symmetrize(r,sign){
 const map=new Map()
 for(const [i,n] of [...r.nodes].entries()){
  if(n.mount||sign*n.x<-.00001)continue
  if(Math.abs(n.x)<=.00001){map.set(i,i);continue}
  let j=r.nodes.findIndex(p=>Math.hypot(n.x+p.x,n.y-p.y,n.z-p.z)<.001)
  if(j<0)j=r.nodes.push({...n,x:-n.x})-1
  else if(r.nodes[j].mount||!!r.nodes[j].hub!==!!n.hub)throw Error('Conflict at node '+j)
  map.set(i,j)
 }
 const tag=ids=>ids.sort((a,b)=>a-b).join(',')
 for(const [group,keys] of [['beams',['a','b']],['faces',['a','c','b']]]){
  const seen=new Set(r[group].map(e=>tag(keys.map(k=>e[k]))))
  for(const e of [...r[group]]){
   const ids=keys.map(k=>map.get(e[k]))
   if(ids.includes(undefined)||seen.has(tag(ids.slice())))continue
   const [a,b,c]=ids
   r[group].push(c===undefined?{...e,a,b}:{...e,a,b,c})
   seen.add(tag(ids))
  }
 }
}

function mountCandidates(r,kind){
 const target=kind==='Engine'?-.95:.25
 return r.nodes.map((n,i)=>({n,i})).filter(({n})=>!n.hub&&!n.mount)
 .sort((a,b)=>Math.abs(a.n.z-target)-Math.abs(b.n.z-target)).slice(0,4).map(o=>o.i)
}
export function fitMount(r,api,kind,anchors,mass,coords,k,limit){
 const ids=parseIds(r,anchors,4)
 const [x,y,z]=coords
 if(r.nodes.some(n=>n.mount!==kind&&Math.hypot(n.x-x,n.y-y,n.z-z)<.03))throw Error('Move the component away from existing nodes.')
 const p={...api.point(x,y,z,mass),mount:kind,r:.15}
 let index=r.nodes.findIndex(n=>n.mount===kind)
 if(index<0)index=r.nodes.push(p)-1
 else r.nodes[index]=p
 r.beams=r.beams.filter(e=>e.mount!==kind)
 for(const a of ids)r.beams.push({...api.link(a,index,'Frame'),mount:kind,k,limit,yieldAt:Math.min(.05,limit*.5),c:Math.min(12000,Math.sqrt(k*mass)*.4)})
}



export function partCatalog(r){
 return [
  {slot:'Engine',name:'Light four',torque:210,mass:122},
  {slot:'Engine',name:'Heavy V8',torque:620,mass:245},
  {slot:'Transmission',name:'Close ratio 6',ratios:'3.1,2.2,1.7,1.35,1.12,.93',final:4.3,mass:62},
  {slot:'Transmission',name:'Crawler 4',ratios:'6,3,1.6,1',final:5.2,mass:94},
  {slot:'Wheels',name:'Street pack',mass:19,radius:.32,width:.235,compound:'Street'},
  {slot:'Wheels',name:'Trail pack',mass:34,radius:.41,width:.3,compound:'All terrain'},
  ...(r.packages||[])
 ]
}
export function installPackage(r,p){
 const targets=r.nodes.filter(n=>p.slot==='Wheels'?n.hub:n.mount===p.slot)
 if(!targets.length)throw Error('Install '+p.slot+' first.')
 if(!Number.isFinite(p.mass)||p.mass<.5||p.mass>5000)throw Error('Invalid part mass')
 for(const n of targets)n.m=p.mass
 if(p.slot==='Engine')r.torque=p.torque
 else if(p.slot==='Transmission'){r.ratios=p.ratios;r.final=p.final}
 else if(p.slot==='Wheels'){
  r.compound=p.compound
  for(const n of targets){n.r=p.radius;n.width=p.width}
 }else throw Error('Unknown package')
}

export function bindingNodes(r){
 const b=r.binding
 if(!b)return []
 if(typeof b.src!=='string'||!b.src.startsWith('data:model/gltf-binary;base64,')||!Array.isArray(b.offset)||b.offset.length!==3||![...b.offset,b.size,b.yaw].every(Number.isFinite)||b.size<=0||b.size>100||!Number.isInteger(b.count)||b.count<1||b.count>4)throw Error('Invalid mesh binding')
 const ids=b.ids??r.nodes.map((_,i)=>i).filter(i=>!r.nodes[i].hub&&!r.nodes[i].mount)
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!Number.isInteger(i)||!r.nodes[i]))throw Error('Check binding node IDs')
 return ids
}
export function weightsFor(p,r,ids,k){
 const nearest=[]
 for(const id of ids){
  const n=r.nodes[id],d=(p.x-n.x)**2+(p.y-n.y)**2+(p.z-n.z)**2
  if(nearest.length===k&&nearest.at(-1).d<=d)continue
  let i=nearest.findIndex(q=>q.d>d)
  nearest.splice(i<0?nearest.length:i,0,{id,d,w:1/(d+1e-8)})
  if(nearest.length>k)nearest.pop()
 }
 const sum=nearest.reduce((a,b)=>a+b.w,0)
 return nearest.map(t=>[t.id,t.w/sum])
}
export function bindMesh(T,r,wrapper,group){
 const b=r.binding,ids=bindingNodes(r),pieces=[]
 const transform=new T.Matrix4().makeRotationY(b.yaw*Math.PI/180)
 transform.scale(new T.Vector3().setScalar(b.size))
 transform.setPosition(...b.offset)
 wrapper.updateMatrixWorld(true)
 const p=new T.Vector3(),q=new T.Vector3()
 wrapper.traverse(src=>{
  if(!src.isMesh)return
  const geo=src.geometry.clone()
  const coords=geo.attributes.position
  const base=new Float32Array(coords.count*3),weights=[]
  for(let i=0;i<coords.count;i++){
   p.fromBufferAttribute(coords,i).applyMatrix4(src.matrixWorld).applyMatrix4(transform)
   p.toArray(base,i*3)
   weights.push(weightsFor(p,r,ids,b.count))
  }
  const attr=new T.BufferAttribute(base.slice(),3)
  geo.setAttribute('position',attr);geo.computeVertexNormals()
  const m=new T.Mesh(geo,src.material)
  m.frustumCulled=false;m.userData.skinBound=true;group.add(m)
  pieces.push({m,base,weights,attr,geo,anchors:[]})
 })
 const deltas=r.nodes.map(()=>new T.Vector3())
 return (pos,state,wire)=>{
  if(state&&!wire)for(const id of ids){
   q.copy(r.nodes[id]).applyQuaternion(state.rotation)
   deltas[id].copy(pos[id]).sub(q)
  }
  for(const {m,base,weights,attr,geo,anchors} of pieces){
   m.visible=!wire
   if(wire)continue
   for(let i=0;i<attr.count;i++){
    p.fromArray(base,i*3)
    if(state){
     const driver=state.body32?.skin
     if(!driver||!driver(p,anchors,i,pos,ids)){
      p.applyQuaternion(state.rotation)
      for(const [id,w] of weights[i])p.addScaledVector(deltas[id],w)
     }
    }
    attr.setXYZ(i,p.x,p.y,p.z)
   }
   attr.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  }
 }
}
export function checkMesh(wrapper){
 let count=0
 wrapper.traverse(m=>{
  if(m.isMesh){
   if(m.isSkinnedMesh||m.isInstancedMesh||m.geometry.morphAttributes.position?.length)throw Error('Choose static GLB geometry without skin or morphs.')
   count+=m.geometry.attributes.position.count
  }
 })
 if(!count||count>60000)throw Error('Choose a GLB with 1–60,000 static vertices.')
 return count
}
