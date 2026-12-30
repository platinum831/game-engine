import * as T from 'three'
const features=[],V=T.Vector3,clamp=T.MathUtils.clamp
function feature(id,label,setup){features.push({id,label,setup})}
export function edit(old,save){
 const d=document.createElement('dialog')
 d.id='living21'
 d.innerHTML=`<style>
 #living21{color:#e4f4fa;background:#122431;border:1px solid #486678;border-radius:12px;padding:18px;width:min(760px,94vw);max-height:90vh;overflow:auto}
 #living21 article{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #living21 label{display:flex;align-items:center;gap:6px;background:#203949;padding:7px;color:#def;margin:0}
 #living21 input{width:90px}#living21 input[type=checkbox]{width:16px;accent-color:#79dbbb}
 #living21 button{margin:8px 5px 0 0}#town21{background:#77e2bf;color:#163032}
 </style><h2>Living world</h2><p>Apply to your scene or replace it with a driving district. Use a Player rig and additional vehicles for traffic. The first traffic rig takes priority missions.</p>
 <article>${features.map(f=>'<label><input type="checkbox" name="'+f.id+'">'+f.label+'</label>').join('')}
 <label>Start hour<input type="number" required min="0" max="23" name="hour" value="7"></label>
<label>Driver skill<select name="skill"><option>Casual</option><option selected>Standard</option><option>Expert</option></select></label>
<label>Scenario seed<input name="seed" type="number" required min="1" max="1000000" value="37"></label>
<!-- fields --></article>
 <button id="all21">Select all</button><button id="none21">Clear</button><button id="cancel21">Cancel</button><button id="apply21">Apply</button><button id="town21">New district</button>`
 const inputs=[...d.querySelectorAll('[name]')]
 for(const e of inputs)if(old?.[e.name]!=null)e[e.type==='checkbox'?'checked':'value']=old[e.name]
 d.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  const id=e.target.id
  if(['all21','none21'].includes(id)){for(const el of inputs)if(el.type==='checkbox')el.checked=id==='all21';return}
  if(id!=='cancel21'){
   if(inputs.some(e=>!e.reportValidity()))return
   save(Object.fromEntries(inputs.map(e=>[e.name,e.type==='checkbox'?e.checked:e.type==='number'?+e.value:e.value])),id==='town21')
  }
  d.close()
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function tree(n){
 if(n.all)return n.all.every(tree)
 if(n.any)return n.any.some(tree)
 return n()
}
export function start(api){
 const c=api.g.living21
 if(!c||!features.some(f=>c[f.id]))return
 const root=new T.Group();api.scene.add(root)
 const hud=document.createElement('details');hud.id='district21';hud.open=true
 hud.style.cssText='position:fixed;top:74px;right:12px;z-index:44;max-height:43vh;overflow:auto;background:#0d2231ed;color:#bcf5db;padding:10px;border-radius:8px;font:12px/1.55 system-ui;max-width:335px'
 hud.innerHTML='<summary>District · live</summary><div style="white-space:pre-line"></div>';document.body.append(hud)
 const traffic=api.fleet.filter(s=>s!==api.driver()),car=traffic[0],p=api.player.position,origin=p.clone(),stats={},ticks=[],clean=[]
 const w={...api,c,root,traffic,car,p,origin,stats,ticks,clean,time:0,dt:0,
  point(x,z){return new V(origin.x+x,0,origin.z+z)},
  box(x,y,z,color,parent=root){
   const m=new T.Mesh(new T.BoxGeometry(x,y,z),new T.MeshStandardMaterial({color}))
   parent.add(m);return m
  },
  place(m,v,h=0){m.position.set(v.x,(api.ground(v.x,v.z)||0)+h,v.z);return m},
  action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{b.blur();fn()};hud.append(b)}
 }
 streets(w)
 const starts=traffic.map(s=>s.mesh.position.clone())
 const ends=starts.map(v=>v.clone().add(new V(0,0,-32)))
 for(const f of features)if(c[f.id])f.setup(w)
 let next=0
 return {step(dt){
  w.time+=dt;w.dt=dt;w.limit=7;w.stop=false;w.goal=null;w.priority=-1;w.emergency=false;w.holdPriority=-1
  w.aim=(v,priority)=>{if(priority>w.priority){w.goal=v;w.priority=priority}}
  for(const tick of ticks)tick(dt)
  w.adjust?.()
  traffic.forEach((s,i)=>{
   if(s===api.driver()){delete s.ai21;return}
   const a=s.mesh.position,b=(!i&&w.goal)||ends[i]
   const dir=b.clone().sub(a);dir.y=0
   const gap=dir.length();dir.normalize()
   const speed=Math.min(w.limit,Math.sqrt(Math.max(0,gap-1)*4))
   let mode
   const choose=name=>()=>{mode=name;return true}
   tree({any:[{all:[()=>w.stop||(!i&&w.priority>=0&&w.holdPriority===w.priority)||gap<1.1,choose('Hold')]},{all:[()=>s.speed>speed+.3,choose('Brake')]},{all:[()=>s.speed<speed-.15,choose('Drive')]},choose('Coast')]})
   const reverse=dir.dot(s.forward)<-.2?-1:1
   if(s.ai21&&w.time<(s.aiNext||0))return
   s.aiNext=w.time+(w.delay||0)
   s.ai21={gas:mode==='Drive'?reverse*clamp((speed-s.speed)*.5,.18,1):0,brake:mode==='Hold'||mode==='Brake',turn:clamp(-dir.dot(s.side)*(w.gain||2),-1,1)}
   if(!i&&c.tree)stats.tree=mode+' · travel '+distance(a,starts[i]).toFixed(1)+' m'
  })
  if(w.time>=next){next=w.time+.1;hud.querySelector('div').textContent=Object.values(stats).join('\n')+(!car?'\nAdd a second rig for traffic':'')}
 },close(){
  clean.forEach(f=>f());traffic.forEach(s=>delete s.ai21)
  root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});hud.remove()
 }}
}
feature('tree','AI behavior trees',w=>{
 w.action('Stop traffic',()=>w.halt=!w.halt)
 w.ticks.push(()=>w.stop=!!w.halt)
})
function streets(w){
 if(!w.g.district21)return
 function strip(x,z,width,length,color,offset){
  const geo=new T.PlaneGeometry(width,length,Math.ceil(width*4),Math.ceil(length*4)).rotateX(-Math.PI/2)
  const v=geo.attributes.position
  // Match the terrain's diagonal to keep the road above steep cells.
  const indices=geo.index.array
  for(let i=0;i<indices.length;i+=6){
   const a=indices[i],c=indices[i+4]
   indices[i+2]=c;indices[i+3]=a
  }
  for(let i=0;i<v.count;i++)v.setY(i,(w.ground(x+v.getX(i),z+v.getZ(i))||0)+offset)
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.92}))
  m.position.set(x,0,z);m.receiveShadow=true;w.root.add(m)
 }
 strip(0,0,14,46,0x364150,.007)
 for(const side of [-1,1]){
  strip(side*6.75,0,.12,46,0xf6dfab,.015)
  strip(side*8,0,2,46,0x939597,.012)
  for(let z=-20;z<22;z+=4)strip(side*2.45,z,.1,2,0xf5f0d5,.016)
  for(let z=-20;z<=20;z+=10){
   const x=side*7.5
   w.box(.11,5,.11,0x283341).position.set(x,2.5,z)
   w.box(1.6,.12,.12,0x283341).position.set(x-side*.75,5,z)
   const light=w.box(.75,.15,.36,0xffe1a8)
   light.material.emissive.setHex(0xe5b978);light.position.set(x-side*1.4,4.93,z)
  }
 }
 for(const o of w.g.objects.filter(o=>o.name==='Store')){
  const [x,,z]=o.p,side=Math.sign(x)
  w.box(5.3,.26,5.3,0x344053).position.set(x,4.1,z)
  for(const k of [-1,0,1]){
   w.box(.12,1.4,1.15,0x253d51).position.set(x-side*2.52,1.75,z+k*1.54)
   w.box(1.15,1.4,.12,0x253d51).position.set(x+k*1.54,1.75,z+2.52)
  }
  w.box(.88,.23,5,side>0?0x2f9e94:0xeb8842).position.set(x-side*2.7,2.75,z)
 }
 const sign=document.createElement('canvas');sign.width=768;sign.height=128
 const pen=sign.getContext('2d')
 pen.fillStyle='#123947';pen.fillRect(0,0,768,128)
 pen.fillStyle='#fabc52';pen.fillRect(0,113,768,15)
 pen.font='bold 63px system-ui';pen.fillText('RIVERBEND',35,80)
 pen.fillStyle='#e7f2f4';pen.font='bold 32px system-ui';pen.fillText('DISTRICT   /   21',475,75)
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace
 const face=new T.Mesh(new T.PlaneGeometry(11,1.84),new T.MeshBasicMaterial({map:tex}))
 face.position.set(0,1.63,-23.46);w.root.add(face);w.clean.push(()=>tex.dispose())
 for(let i=-3;i<=3;i++){
  const h=6+Math.abs(i%3)*3
  w.box(5.8,h,5,0x546776).position.set(i*7,h/2,-29)
  for(let j=3;j<h;j+=2)w.box(5.15,.65,.15,0x99b3bb).position.set(i*7,j,-26.48)
 }
}
function solids(w){
 return w.g.objects.filter(o=>o.role==='Solid'&&!o.rig).map(o=>new T.Box3().setFromCenterAndSize(new V(...o.p),new V(...o.s)))
}
feature('sense','AI perception',w=>{
 const obstacles=solids(w),ray=new T.Ray(),hit=new V()
 w.ticks.push(()=>{
  const s=w.car;if(!s)return
  const a=s.mesh.position,d=w.p.clone().sub(a),range=d.length()
  ray.set(a,d.normalize())
  const sight=range<26&&d.dot(s.forward)>.35&&!obstacles.some(b=>ray.intersectBox(b,hit)&&hit.distanceTo(a)<range)
  const heard=range<14&&(w.driver()?.rpm>500||w.keys().Space)
  if(sight||heard)w.lastSeen={at:w.time,pos:w.p.clone()}
  if(sight&&range<5&&Math.abs(d.dot(s.side))*range<2)w.stop=true
  w.stats.sense='Sensor '+(sight?'visual':heard?'engine':w.lastSeen&&w.time-w.lastSeen.at<3?'memory':'clear')+' · '+range.toFixed(1)+' m'
 })
})
function walker(w,color){
 const group=new T.Group();w.root.add(group)
 w.box(.43,.65,.26,color,group).position.y=1
 w.box(.32,.32,.32,0xcb9472,group).position.y=1.51
 const limbs=[]
 for(const side of [-1,1])for(const arm of [false,true]){
  const joint=new T.Group();group.add(joint);joint.position.set(side*(arm?.29:.11),arm?1.28:.7,0)
  w.box(.14,.65,.16,arm?color:0x293752,joint).position.y=-.325
  limbs.push([joint,arm?-side:side])
 }
 return (v,heading,moving)=>{
  w.place(group,v);group.rotation.y=heading
  for(const [joint,k] of limbs)joint.rotation.x=moving?k*.57*Math.sin(w.time*9):0
 }
}
function near(w,v,r){return w.fleet.some(s=>distance(s.mesh.position,v)<r)}
feature('ped','Pedestrian crossings',w=>{
 const people=[-1,1].map(side=>({side,x:side*8,draw:walker(w,side<0?0xe49537:0x327cb0)}))
 for(let i=-8;i<=8;i++)w.place(w.box(.5,.025,2,0xf0edda),w.point(i,-10),.015)
 w.ticks.push(dt=>{
  let waiting=0
  for(const a of people){
   const v=w.point(a.x,-10+a.side*.4),blocked=near(w,v,3)
   if(blocked)waiting++;else a.x-=dt*a.side*1.7
   if(a.x*a.side< -8)a.side*=-1
   if(w.car&&distance(w.car.mesh.position,v)<5)w.stop=true
   a.draw(v,-a.side*Math.PI/2,!blocked)
  }
  w.stats.ped='Crosswalk '+waiting+' waiting · X '+people[1].x.toFixed(1)
 })
})
function beacon(w,s){
 const lamps=[-1,1].map(k=>w.box(.36,.16,.25,k<0?0xef3134:0x248aff))
 return active=>lamps.forEach((m,i)=>{
  m.visible=active
  if(!active)return
  m.position.set(i?.24:-.24,1.12,0).applyQuaternion(s.rotation).add(s.mesh.position)
  m.material.emissive.copy(m.material.color).multiplyScalar(Math.floor(w.time*6)%2===i?3:0)
 })
}
feature('rescue','Emergency vehicles',w=>{
 if(!w.car)return
 const light=beacon(w,w.car),station=w.car.mesh.position.clone(),destination=w.point(-4,-15)
 let active=true
 w.action('Recall / dispatch',()=>active=!active)
 w.ticks.push(()=>{
  const target=active?destination:station,arrived=distance(w.car.mesh.position,target)<2
  w.aim(target,40);light(active&&!arrived)
  if(active&&!arrived){w.limit=11;w.emergency=true}
  else w.emergency=false
  if(arrived)w.holdPriority=40
  w.stats.rescue=(arrived?'On site':active?'Emergency response':'Returning')+' · '+distance(w.car.mesh.position,target).toFixed(1)+' m'
 })
})
feature('police','Police pursuits',w=>{
 if(!w.car)return
 const light=beacon(w,w.car)
 let chase=false,stopped=0,cooldown=0
 w.ticks.push(dt=>{
  const speed=w.driver()?.speed||0,gap=distance(w.car.mesh.position,w.p)
  const seen=!w.c.sense||w.time-(w.lastSeen?.at??-10)<2
  if(!chase&&seen&&w.time>cooldown&&(speed>(w.law||3)||w.violation))chase=true
  let label='Patrol'
  if(chase){
   const target=seen?w.p.clone().addScaledVector(w.driver()?.vel||new V(),.35):w.lastSeen.pos
   w.aim(target,55);w.limit=12;w.emergency=true
   stopped=speed<.7&&gap<6?stopped+dt:0
   label=seen?'Pursuit':'Search'
   if(gap<3.8)w.holdPriority=55
   if(stopped>1.2||gap>38||!seen&&w.time-w.lastSeen.at>8){
    chase=false;cooldown=w.time+5;label=stopped?'Detained':'Escaped';w.stats.outcome=label;stopped=0
   }
  }
  light(chase);w.stats.police=label+' · gap '+gap.toFixed(1)+' m'
 })
})
feature('laws','Dynamic traffic laws',w=>{
 const signal=w.point(-4,-9)
 w.place(w.box(.12,3,.12,0x394253),w.point(-6,-9),1.5)
 const lamp=w.place(w.box(.55,.8,.4,0),w.point(-6,-9),3)
 let override=null,last=w.p.z
 w.action('Switch signal',()=>override=!(override??w.red))
 w.ticks.push(()=>{
  w.red=override??w.time%9<4
  lamp.material.color.setHex(w.red?0xe22b26:0x2ecc80);lamp.material.emissive.copy(lamp.material.color)
  w.law=w.workZone?3:w.time%30<15?5:8
  if(!w.emergency){
   w.limit=Math.min(w.limit,w.law)
   if(w.car&&w.red){
    const dz=w.car.mesh.position.z-signal.z
    if(dz>0&&dz<10){w.limit=Math.min(w.limit,Math.max(0,dz-3));if(dz<3.6)w.stop=true}
   }
  }
  if(last>=signal.z&&w.p.z<signal.z&&w.red)w.stats.citation='Red light violation'
  last=w.p.z
  w.violation=!!w.stats.citation||w.driver()?.speed>w.law
  w.stats.laws=(w.red?'Red':'Green')+' · limit '+w.law+' m/s'+(w.violation?' · violation':'')
 })
})
feature('park','AI parking',w=>{
 if(!w.car)return
 const spaces=[-4,4,8].map(x=>w.point(x,-7))
 for(const v of spaces)for(const side of [-1,1])w.place(w.box(.1,.02,5.6,0xffffff),v.clone().add(new V(1.55*side,0,0)),.02)
 let bay,parked=false
 w.action('Leave bay',()=>{parked=true})
 w.ticks.push(()=>{
  if(parked){w.stats.park='Departing';return}
  if(!bay||w.fleet.some(s=>s!==w.car&&distance(s.mesh.position,bay)<2.6)){
   bay=spaces.filter(v=>!w.fleet.some(s=>s!==w.car&&distance(s.mesh.position,v)<2.6)).sort((a,b)=>distance(w.car.mesh.position,a)-distance(w.car.mesh.position,b))[0]
  }
  if(!bay){w.stop=true;w.stats.park='Waiting for bay';return}
  w.aim(bay,25)
  if(w.priority!==25){w.stats.park='Parking suspended';return}
  const gap=distance(w.car.mesh.position,bay)
  w.limit=Math.min(w.limit,3.5)
  if(gap<1.2)w.holdPriority=25
  w.stats.park='Bay '+(spaces.indexOf(bay)+1)+' · '+(gap<1.5&&w.car.speed<.35?'Parked':'Approach')+' '+gap.toFixed(1)+' m'
 })
})
function route(w,start,end,terrain=false){
 const boxes=solids(w).map(b=>b.expandByScalar(1.4)),open=[],best=new Map()
 function push(x,z,parent){
  const v=new V(x,0,z)
  const h=w.ground(x,z)
  if(!Number.isFinite(h)||!terrain&&boxes.some(b=>x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z))return
  v.y=h
  if(terrain&&boxes.some(b=>b.containsPoint(v)))return
  const slope=parent?Math.abs(h-parent.v.y)/2:0
  if(slope>(terrain?.7:.32))return
  const cost=parent?parent.cost+2+slope*(terrain?15:4):0,key=x+','+z
  if(best.has(key)&&best.get(key)<=cost)return
  best.set(key,cost);open.push({v,parent,cost,rank:cost+distance(v,end)})
 }
 push(start.x,start.z)
 for(let i=0;open.length&&i<1200;i++){
  open.sort((a,b)=>b.rank-a.rank)
  const n=open.pop()
  if(distance(n.v,end)<1.6){
   const path=[]
   for(let k=n;k;k=k.parent)path.unshift(k.v)
   return path
  }
  for(const [dx,dz] of [[0,-2],[-2,0],[2,0],[0,2]])push(n.v.x+dx,n.v.z+dz,n)
 }
 return []
}
function navigate(w,points,key,priority){
 const markers=points.map(v=>w.place(w.box(.34,.08,.34,0x4bd0b8),v,.06))
 let i=0
 w.ticks.push(()=>{
  if(!points.length){w.stats[key]=key+' unreachable';if(w.priority<priority)w.stop=true;return}
  const a=w.car.mesh.position
  while(i<points.length&&(distance(points[i],a)<2.6||points[i+1]&&distance(points[i+1],a)<distance(points[i],a)))markers[i++].visible=false
  w.aim(points[Math.min(points.length-1,i)],priority)
  if(w.priority===priority)w.limit=Math.min(w.limit,4.5)
  w.stats[key]=key+' waypoint '+i+'/'+points.length
 })
}
feature('path','Vehicle path planning',w=>{
 if(w.car)navigate(w,route(w,w.car.mesh.position,w.point(4,-17)),'Road',10)
})
feature('trail','Off-road navigation',w=>{
 if(!w.car)return
 const path=route(w,w.car.mesh.position,w.point(-8,-22),true)
 navigate(w,path,'Trail',12)
 w.ticks.push(()=>{
  const s=w.car,a=s.mesh.position,b=a.clone().addScaledVector(s.forward,2)
  const grade=Math.abs(w.ground(a.x,a.z)-w.ground(b.x,b.z))/2
  if(w.priority===12)w.limit=Math.min(w.limit,6/(1+grade*4))
  w.stats.grade='Route peak '+Math.max(0,...path.map(v=>v.y)).toFixed(2)+' m · grade '+(grade*100).toFixed(1)+'%'
 })
})
feature('operator','AI equipment operators',w=>{
 const base=w.point(9,-5),crane=new T.Group(),arm=new T.Group()
 w.root.add(crane);w.place(crane,base)
 w.box(2,.64,2.4,0x404550,crane).position.y=.35
 w.box(1.4,1.5,1.4,0xfab831,crane).position.y=1.42
 w.box(1.3,.8,.16,0x23566e,crane).position.set(0,1.65,.72)
 crane.add(arm);arm.position.y=2.4
 w.box(.24,.24,3.4,0xfab831,arm).position.z=1.35
 const line=w.box(.045,1,.045,0x27283a,arm),load=w.box(.94,.64,.94,0xb77e50)
 const pickup=w.point(9,-2),drop=w.point(9,-8)
 const stacks=Array.from({length:3},(_,i)=>{const m=w.place(w.box(.95,.6,.95,0xc7986d),drop,.3+i*.61);m.visible=false;return m})
 let phase=0,t=0,cycles=0
 w.stock=0
 w.ticks.push(dt=>{
  const safe=!near(w,base,3.2)
  if(safe&&w.stock<3)t+=dt
  if(t>=1){
   phase=(phase+1)%4;t=0
   if(phase===3){
    cycles++;w.stock++
   }
  }
  const u=t*t*(3-2*t)
  arm.rotation.y=Math.PI*(phase===1?u:phase===2?1:phase===3?1-u:0)
  const depth=phase===0?1.75-1.4*u:phase===2?.35+1.4*u:.35
  line.position.set(0,-depth/2,3);line.scale.y=depth
  if(phase===3)w.place(load,pickup,.33)
  else arm.localToWorld(load.position.set(0,-depth-.32,3))
  stacks.forEach((m,i)=>m.visible=w.stock>i)
  w.stats.operator=w.stock>=3?'Crane full · delivered '+cycles:'Crane '+(safe?['lift','swing','lower','return'][phase]:'safety stop')+' · delivered '+cycles
 })
})
feature('crew','Construction crews',w=>{
 const draw=walker(w,0xffad17),start=w.point(9,-8),site=w.point(6,-8),v=start.clone()
 let count=0,returning=false,carrying=false
 if(w.stock==null)w.stock=6
 const cargo=w.box(.45,.33,.6,0xd2a575)
 w.ticks.push(dt=>{
  w.workZone=count<6
  const safe=!near(w,v,3),target=returning?start:site
  if(!returning&&!carrying&&w.stock>0&&count<6){w.stock--;carrying=true}
  const walking=safe&&(carrying||returning)
  if(walking)v.x+=Math.sign(target.x-v.x)*Math.min(dt*2,Math.abs(target.x-v.x))
  if(walking&&distance(v,target)<.05){
   if(carrying){
    const m=w.box(.38,.44,1.35,0xf0823c)
    w.place(m,site.clone().add(new V(0,0,-1.42*(count%3))),.22+.44*Math.floor(count/3))
    carrying=false;count++
   }
   returning=!returning
  }
  draw(v,returning?Math.PI/2:-Math.PI/2,walking)
  cargo.visible=carrying;w.place(cargo,v,1)
  if(w.car&&distance(w.car.mesh.position,v)<4)w.stop=true
  w.stats.crew='Crew '+(safe?(carrying?'hauling':returning?'returning':'idle'):'yielding')+' · built '+count+'/6'
 })
})
feature('wild','Dynamic wildlife',w=>{
 const animals=[-1,1].map(k=>{
  const group=new T.Group();w.root.add(group)
  w.box(.43,.46,1.02,0x98532c,group).position.y=.77
  w.box(.28,.49,.28,0xbc804d,group).position.set(0,1,.48)
  w.box(.34,.31,.46,0xbf8553,group).position.set(0,1.29,.61)
  const legs=[]
  for(const x of [-.13,.13])for(const z of [-.34,.34]){
   const m=w.box(.1,.64,.12,0x73462e,group);m.position.set(x,.34,z);legs.push(m)
  }
  return {group,legs,v:w.point(k*3,-6+k),alarm:0}
 })
 w.ticks.push(dt=>{
  let fleeing=0
  for(const a of animals){
   const nearest=w.fleet.reduce((best,s)=>distance(a.v,s.mesh.position)<distance(a.v,best)?s.mesh.position:best,w.p)
   if(distance(a.v,nearest)<7)a.alarm=1.5
   else a.alarm=Math.max(0,a.alarm-dt)
   const dir=a.alarm?a.v.clone().sub(nearest):w.origin.clone().sub(a.v).multiplyScalar(.2).add(new V(Math.sin(w.time),0,-1))
   dir.y=0;dir.normalize()
   if(a.alarm)fleeing++
   a.v.addScaledVector(dir,dt*(a.alarm?5:.7));a.v.x=clamp(a.v.x,w.origin.x-11,w.origin.x+11)
   w.place(a.group,a.v);a.group.rotation.y=Math.atan2(dir.x,dir.z)
   a.legs.forEach((m,i)=>m.rotation.x=Math.sin(w.time*(a.alarm?15:5))*(i===1||i===2?.45:-.45))
   if(w.car&&distance(a.v,w.car.mesh.position)<4)w.stop=true
  }
  w.stats.wild='Deer fleeing '+fleeing+' · range '+distance(w.p,animals[1].v).toFixed(1)
 })
})
feature('day','NPC daily schedules',w=>{
 const draw=walker(w,0x68abed),v=w.point(-9,-4)
 let skip=0
 w.action('Skip 8 hours',()=>skip+=8)
 w.ticks.push(dt=>{
  w.hour=((w.c.hour??7)+skip+w.time/12)%24
  const shift=w.hour<7||w.hour>=21?0:w.hour<17?1:2
  const target=w.point(-9,[-4,-19,4][shift]),moving=distance(v,target)>.05&&!near(w,v,3)
  if(moving)v.z+=Math.sign(target.z-v.z)*1.5*dt
  draw(v,target.z<v.z?Math.PI:0,moving)
  w.stats.schedule='Hour '+Math.floor(w.hour)+' · '+['home','work','market'][shift]+' · '+(moving?'walking':'resting')
 })
})
feature('market','Supply and demand',w=>{
 const depot=w.point(0,0),market=w.point(0,-14)
 for(const [v,color] of [[depot,0x438fe0],[market,0x55c478]])w.place(w.box(3,.03,3,color),v,.035)
 let goods=6,stock=4,cargo=0,cash=50,clock=0
 const price=()=>Math.ceil(120/(stock+2))
 w.action('Load at blue ($5)',()=>{
  if(distance(w.p,depot)<3&&cash>=5&&goods>0&&!cargo){cash-=5;goods--;cargo=1}
 })
 w.action('Sell at green',()=>{
  if(distance(w.p,market)<3&&cargo){cash+=price();cargo=0;stock++}
 })
 w.ticks.push(dt=>{
  clock+=dt
  if(clock>=3){
   clock-=3
   goods=Math.min(10,goods+1)
   stock=Math.max(0,stock-((w.hour??12)<18?2:1))
  }
  w.stats.market='Depot '+goods+' · market '+stock+' · bid $'+price()+'\nCargo '+cargo+' · wallet $'+cash+' · sale '+distance(w.p,market).toFixed(1)+' m'
 })
})
function random21(seed){
 let n=seed|0
 return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
}
feature('routes','Generated driving routes',w=>{
 let count=0,points=[],markers=[],index=0
 function reroute(){
  for(const m of markers){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  const rand=random21((w.c.seed||17)+count++),start=w.p.clone()
  const candidates=Array.from({length:6},()=>route(w,start,w.point(Math.round(rand()*8-4)*2,-12-2*Math.floor(rand()*8)),true))
  points=candidates.sort((a,b)=>b.length-a.length)[0].filter((v,i)=>i>0&&i%2===0)
  markers=points.map(v=>w.place(w.box(.48,.15,.48,0x2cdaed),v,.12));index=0
 }
 reroute();w.action('New route',reroute)
 w.ticks.push(()=>{
  const v=points[index]
  if(!v){w.stats.routes=points.length?'Route finished':'No accessible destination';return}
  const gap=distance(w.p,v)
  if(gap<2.8)markers[index++].visible=false
  w.stats.routes='Route '+count+' · gates '+index+'/'+points.length+' · '+gap.toFixed(1)+' m'
 })
})
feature('accidents','Accident response',w=>{
 let incident,stage='Monitoring',clock=0,handled=false
 const markers=[-1,1].map(k=>w.box(.28,.56,.28,0xf69c31))
 markers.forEach(m=>m.visible=false)
 function report(pos){
  if(incident)return
  incident=pos.clone();stage='Dispatch';clock=0
  markers.forEach((m,i)=>{m.visible=true;w.place(m,incident.clone().add(new V(i?2:-2,0,1)),.28)})
 }
 w.action('Report incident',()=>report(w.p))
 w.ticks.push(dt=>{
  const hit=w.fleet.find(s=>s.impact>4||s.damage>.12)
  if(!hit)handled=false
  if(hit&&!handled){report(hit.mesh.position);handled=true}
  if(incident){
   const target=incident.clone().add(new V(-3,0,0))
   if(w.car){
    w.aim(target,90);w.limit=6
    if(distance(w.car.mesh.position,target)<2.2){
     stage='Securing scene';w.stop=true;clock+=dt
     if(clock>4){markers.forEach(m=>m.visible=false);incident=null;stage='Cleared'}
    }
   }else stage='Awaiting responder'
  }
  w.stats.response='Incident · '+stage
 })
})
feature('aware','Damage awareness',w=>{
 w.ticks.push(()=>{
  const s=w.car
  if(!s)return
  const broken=s.beams.filter(b=>b.broken).length
  const damaged=s.shaftBroken||s.hydrolocked||s.damage>.2||broken>5
  const caution=s.damage>.04||broken>0||s.impact>3
  const other=w.driver()
  let mode='Healthy'
  if(damaged){w.stop=true;mode='Disabled'}
  else if(caution){w.limit=Math.min(w.limit,2);mode='Limp'}
  else if(other&&(other.damage>.04||other.impact>4||other.beams.some(b=>b.broken))){
   mode='Avoid wreck';w.limit=Math.min(w.limit,3)
   if(distance(w.p,s.mesh.position)<7)w.stop=true
  }
  w.stats.aware='Condition '+mode+' · fractures '+broken
 })
})
feature('auto','Autonomous vehicle testing',w=>{
 const s=w.driver()
 if(!s)return
 let active=true,elapsed=0,peak=0,lane=0,trace=[],verdict='Running'
 const initial=s.mesh.position.clone()
 function release(){for(const key of ['KeyW','KeyA','KeyD','Space'])w.keys()[key]=false}
 w.clean.push(release)
 w.action('Abort test',()=>{if(active){active=false;release();verdict='Aborted'}})
 w.action('Test report',()=>{
  const a=document.createElement('a')
  a.download='autonomy.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({verdict,peak,lane,trace})],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 })
 w.ticks.push(dt=>{
  if(active){
   elapsed+=dt
   const k=w.keys(),x=w.p.x-initial.x
   const travel=distance(initial,w.p),stop=travel>=8||elapsed>4||s.impact>4
   k.KeyW=!stop&&s.speed<6;k.Space=stop;k.KeyA=x>.3;k.KeyD=x<-.3
   peak=Math.max(peak,s.speed);lane=Math.max(lane,Math.abs(x))
   if(elapsed>=trace.length*.1)trace.push({elapsed,travel,speed:s.speed,x})
   if(stop&&s.speed<.55||elapsed>7){
    active=false;release()
    verdict=travel>=8&&travel<19&&lane<1.5&&s.impact<4&&s.speed<.55?'PASS':'FAIL'
   }
  }
  w.stats.auto='Autonomy '+verdict+' · peak '+peak.toFixed(1)+' · drift '+lane.toFixed(2)
 })
})
feature('skillAI','AI difficulty',w=>{
 let skill=w.c.skill||'Standard'
 w.action('Cycle skill',()=>skill=skill==='Expert'?'Casual':skill==='Casual'?'Standard':'Expert')
 w.adjust=()=>{
  const [factor,delay,gain]=({Casual:[.6,.35,1.25],Standard:[.85,.16,2],Expert:[1,.04,2.65]})[skill]||[1,.1,2]
  w.limit*=factor;w.delay=delay;w.gain=gain
  w.stats.skill=skill+' · '+Math.round(delay*1000)+' ms · target '+w.limit.toFixed(1)+' m/s'
 }
})
export function generate(g,c,item){
 const rng=random21(c.seed)
 g.title='Riverbend '+c.seed
 for(let i=0;i<5;i++){
  const side=rng()>.5?1:-1
  g.objects.push(item('Box','Solid',side*(7+rng()*4),.6,10-i*6,[1.5,1.2,1.6],'#ce804b','Cargo'))
 }
 g.sky=['#a9c9ce','#f5c686','#7d8993'][Math.floor(rng()*3)]
}
feature('scenario','Scenario generator',w=>{
 const rand=random21(w.c.seed||1)
 const kind=Math.floor(rand()*3),name=['Courier','Clean run','Speed trial'][kind]
 const gates=Array.from({length:3},(_,i)=>w.point(i?Math.round(rand()*4-2):0,-5-i*9))
 const posts=gates.map(v=>[-1,1].map(side=>w.place(w.box(.18,2,.18,0xffb31b),v.clone().add(new V(side*2.6,0,0)),1)))
 let i=0,outcome='',time=kind===2?10:25
 w.ticks.push(dt=>{
  if(outcome)return
  time-=dt
  if(time<=0||kind===1&&w.driver()?.impact>4)outcome='Failed'
  else if(distance(w.p,gates[i])<2.6){
   posts[i].forEach(m=>m.material.color.setHex(0x48d6af))
   if(++i===3)outcome='Complete'
  }
  w.stats.scenario=name+' #'+w.c.seed+' · gates '+i+'/3 · '+(outcome||time.toFixed(1)+' s')
 })
})
// tools
