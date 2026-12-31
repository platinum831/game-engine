import * as T from 'three'
const V=T.Vector3,{clamp}=T.MathUtils,systems=[]
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export function edit(old,save){
 const d=document.createElement('dialog')
 d.id='traffic28'
 d.innerHTML=`<style>#traffic28{width:min(620px,94vw);max-height:88vh;overflow:auto;border:1px solid #375160;border-radius:14px;color:#def;background:#102431;padding:22px}#traffic28 label{display:flex;gap:12px;padding:7px;align-items:center}#traffic28 button{margin:5px}#course28{background:#88e7cf;color:#102431}</style>
 <h2>Driving intelligence</h2><p>Use the new course or apply to a scene with additional soft-body rigs. The new course replaces your scene. Use V to switch drivers.</p>
 <label><input type="checkbox" name="on" checked> AI drivers</label>
 <label>Difficulty <select name="skill"><option>Rookie</option><option selected>Club</option><option>Expert</option></select></label><label>First driver <select name="style"><option>Balanced</option><option>Cautious</option><option>Bold</option></select></label><label>Mode <select name="mode"><option>Race</option><option>City</option></select></label><label>Central junction <select name="junction"><option>Priority</option><option>Signals</option><option>Stop</option></select></label><label>City speed limit <select name="limit"><option>20</option><option selected>35</option><option>50</option></select> km/h</label><label>Traffic density <select name="density"><option>Normal</option><option>Light</option><option>Adaptive</option></select></label><label><input type="checkbox" name="convoy"> Start in convoy</label><!-- fields -->
 <button id="course28">New driving course</button><button id="apply28">Apply</button><button id="cancel28">Cancel</button>`
 const fields=[...d.querySelectorAll('[name]')]
 for(const f of fields)if(old?.[f.name]!=null)f[f.type==='checkbox'?'checked':'value']=old[f.name]
 d.onclick=e=>{
  const id=e.target.id
  if(!['course28','apply28','cancel28'].includes(id))return
  if(id!=='cancel28')save(Object.fromEntries(fields.map(f=>[f.name,f.type==='checkbox'?f.checked:f.value])),id==='course28')
  d.close()
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
function block(w,x,y,z,width,height,length,color){
 const m=new T.Mesh(new T.BoxGeometry(width,height,length),new T.MeshStandardMaterial({color}))
 m.position.set(x,y,z);w.root.add(m);return m
}
const routes=[
 [[0,-18],[4,-22],[16,-22],[20,-18],[20,18],[16,22],[4,22],[0,18]],
 [[16,0],[20,4],[20,18],[16,22],[-16,22],[-20,18],[-20,4],[-16,0]],
 [[-20,-18],[-16,-22],[16,-22],[20,-18],[20,18],[16,22],[-16,22],[-20,18]]
]
export function start(api){
 const c=api.g.traffic28
 if(!c?.on||!api.fleet.length)return
 const root=new T.Group();api.scene.add(root)
 const hud=document.createElement('details');hud.id='live28';hud.open=true
 hud.style.cssText='position:fixed;left:12px;top:12%;max-height:62vh;max-width:330px;overflow:auto;z-index:88;padding:12px;border-radius:10px;background:#0d2232ef;color:#dcf6ff;font:13px/1.55 system-ui;border-top:3px solid #62dec1'
 hud.innerHTML='<summary style="cursor:pointer">Traffic control · 28</summary><div style="white-space:pre-line"></div>'
 document.body.append(hud)
 const w={...api,root,c,time:0,dt:0,stats:{},action(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(w);hud.append(b)
 }}
 const traffic=api.fleet.filter(s=>s!==api.driver())
 w.cars=[...traffic,api.driver()].filter(Boolean).map((s,i)=>{
  const p=s.mesh.position,path=s.obj.waypoints
  const route=path?.length>1?path.map(q=>new V(q.x,0,q.z)):routes[i%3].map(([x,z])=>new V(x,0,z))
  return {s,i,p,route,index:0,spawn:p.clone(),rotation:s.rotation.clone(),travel:0,last:p.clone()}
 })
 w.lead=w.cars[0]
 if(api.g.course28){
  for(const x of [-20,0,20])block(w,x,.002,0,10,.01,54,0x414d57)
  for(const z of [-22,0,22])block(w,0,.004,z,50,.01,10,0x414d57)
  for(const x of [-20,0,20])for(let z=-25;z<26;z+=4)if(Math.abs(z)>5&&Math.abs(z)<18)block(w,x+2,.017,z,.1,.01,2,0xf4d075)
 }
 for(const m of systems)m.init?.(w)
 let next=0
 return {step(dt){
  w.dt=dt;w.time+=dt
  for(const m of systems)m.tick?.(w)
  for(const a of w.cars){
   const {s,p,route}=a
   a.travel+=dist(p,a.last);a.last.copy(p)
   if(s===api.driver()){a.parked=false;delete s.ai28;continue}
   if(a.parked){s.ai28={gas:0,turn:0,brake:true};a.reason="Parked";continue}
   if(dist(p,route[a.index])<4)a.index=(a.index+1)%route.length
   a.target=route[a.index].clone();a.speed=10;a.stop=false;a.offset=0;a.reason='Racing'
   for(const m of systems)m.plan?.(w,a)
   const delta=a.target.clone().sub(p);delta.y=0;delta.normalize()
   const turn=clamp(-delta.dot(s.side)*(w.gain||2.3)-a.offset*.32,-1,1)
   const speed=a.stop?0:Math.max(0,a.speed)
   s.ai28={gas:s.speed<speed?clamp((speed-s.speed)*.55,.14,a.power||1):0,brake:a.stop||s.speed>speed+.6,turn}
   if(speed>0){s.asleep19=false;s.idle19=0}
  }
  if(w.time>=next){
   next=w.time+.08
   const lines=w.cars.filter(a=>a.s!==api.driver()).map(a=>'Car '+(a.i+1)+' · '+(a.reason||'Race')+' · '+Math.round(a.s.speed*3.6)+' km/h · '+a.travel.toFixed(1)+' m')
   hud.querySelector('div').textContent=[...lines,...Object.values(w.stats)].join('\n')||'Add a second rig'
  }
 },close(){
  for(const s of api.fleet)delete s.ai28
  root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});hud.remove()
 }}
}
export function raceSpeed(p,target,next,pace){
 const x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z)
 const u=next.x-target.x,v=next.z-target.z
 const cosine=(x*u+z*v)/(d*Math.hypot(u,v)||1)
 return Math.min(pace,Math.sqrt(16*Math.max(0,d-2)+4+pace**2*Math.max(0,cosine)**4))
}
systems.push({
 plan(w,a){
  a.speed=raceSpeed(a.p,a.target,a.route[(a.index+1)%a.route.length],11)
  if(a===w.lead)w.stats.race='Race waypoint '+(a.index+1)
 }
})
systems.push({
 init(w){w.skill=w.c.skill||'Club';w.action('Cycle difficulty',()=>w.skill=({Rookie:'Club',Club:'Expert',Expert:'Rookie'})[w.skill])},
 plan(w,a){
  const pace=({Rookie:.62,Club:1,Expert:1.22})[w.skill]||1
  w.gain=1.25+pace
  a.speed*=pace
  w.stats.skill=w.skill+' · pace '+Math.round(pace*100)+'%'
 }
})
const traits={Balanced:[1,1.4,.8],Cautious:[.78,2,.56],Bold:[1.12,1,1]}
systems.push({
 init(w){
  w.cars.forEach((a,i)=>a.style=a.s.obj.style28||(!i?w.c.style||'Balanced':i%2?'Cautious':'Bold'))
  w.action('Change lead style',()=>w.lead.style=({Balanced:'Bold',Bold:'Cautious',Cautious:'Balanced'})[w.lead.style])
 },
 plan(w,a){
  const [pace,headway,power]=traits[a.style]||traits.Balanced
  a.speed*=pace;a.headway=headway;a.power=power
  w.stats['style'+a.i]='Driver '+(a.i+1)+' · '+a.style+' · gap '+headway+' s'
 }
})
function neighbors(w,a){
 return w.cars.filter(b=>a!==b&&!b.parked).map(b=>{
  const delta=b.p.clone().sub(a.p)
  return {b,x:delta.dot(a.s.side),z:delta.dot(a.s.forward),closing:a.s.speed-b.s.speed}
 })
}
function free(list,x){return !list.some(t=>Math.abs(t.x-x)<2.35&&t.z>-7&&t.z<10)}
function lane(a,x,goal){a.offset=clamp(goal-x,-3.5,3.5)}
systems.push({
 plan(w,a){
  if(w.city||w.convoy)return
  const list=neighbors(w,a),lead=list.find(t=>t.z>2&&t.z<6+a.s.speed*a.headway&&Math.abs(t.x)<2&&t.closing>1)
  if(!a.pass&&lead){
   const side=[-3.1,3.1].find(x=>free(list,x))
   if(side){
    a.pass={target:lead.b,side,start:w.time}
    w.stats.pass='Overtake initiated · car '+(a.i+1)
   }else a.speed=Math.min(a.speed,lead.b.s.speed)
  }
  if(!a.pass)return
  const q=list.find(t=>t.b===a.pass.target)
  if(!q||q.z<-6||w.time-a.pass.start>5){
   w.stats.pass=q?.z<-6?'Pass completed':'Pass cancelled';a.pass=null;return
  }
  lane(a,-q.x,a.pass.side);a.reason='Passing'
 }
})
systems.push({
 plan(w,a){
  if(w.city||w.convoy||a.pass)return
  const list=neighbors(w,a)
  const threat=list.find(t=>t.z< -4&&t.z> -15&&t.closing< -1&&Math.abs(t.x)<3)
  if(threat&&!a.defend&&w.time>(a.cooldown||0)){
   const direction=threat.x>=0?1:-1
   if(free(list,direction*1.4)){
    a.defend={until:w.time+1.3,direction,base:a.p.clone()}
    a.cooldown=w.time+5
   }
  }
  if(!a.defend)return
  if(w.time>a.defend.until||list.some(t=>Math.abs(t.z)<4&&Math.abs(t.x)<3)){a.defend=null;return}
  lane(a,a.p.clone().sub(a.defend.base).dot(a.s.side),a.defend.direction*1.4)
  a.reason='Defending'
 }
})
function recover(w,a){
 const spawn=[0,7,-7].map(z=>a.spawn.clone().add(new V(0,0,z).applyQuaternion(a.rotation)))
  .find(p=>w.cars.every(b=>b===a||dist(b.p,p)>=5)&&!w.g.objects.some(o=>o.role==='Solid'&&Math.abs(p.x-o.p[0])<o.s[0]/2+2&&Math.abs(p.z-o.p[2])<o.s[2]/2+3))
 if(!spawn)return false
 const elevation=w.ground(spawn.x,spawn.z)
 const base=w.ground(a.spawn.x,a.spawn.z)
 if(Number.isFinite(elevation)&&Number.isFinite(base))spawn.y+=elevation-base
 const s=a.s,q=a.rotation.clone().multiply(s.rotation.clone().invert())
 for(const u of s.nodes)if(u.active){
  u.p.sub(a.p).applyQuaternion(q).add(spawn);u.old.copy(u.p)
  u.v.set(0,0,0);u.omega=0
 }
 s.vel.set(0,0,0);s.asleep19=false
 a.last.copy(spawn);a.index=0;a.pass=a.defend=null;a.stalled=0
 w.stats.recover='Recovered car '+(a.i+1);return true
}
systems.push({
 init(w){w.action('Recover AI',()=>{const a=w.cars.find(a=>a.s!==w.driver()&&!a.parked);if(a&&!recover(w,a))w.stats.recover='Spawn blocked'})},
 plan(w,a){
  a.stalled=a.s.up.y<.15||a.s.speed<.25&&a.s.ai28?.gas>.25?(a.stalled||0)+w.dt:0
  if(a.stalled>5)recover(w,a)
 }
})
systems.push({
 init(w){w.action('Puncture AI tire',()=>{
  const a=w.cars.find(a=>a.s!==w.driver()&&!a.parked)
  const u=a?.s.hubs.find(u=>!u.flat)
  if(u){u.flat=true;u.pressure=0}
 })},
 plan(w,a){
  const s=a.s,flats=s.hubs.filter(u=>u.flat||!u.active).length
  const failed=s.shaftBroken||s.hydrolocked||s.d25?.seized||s.r27?.diffBroken||flats>1
  a.disabled=!!failed
  if(failed){a.stop=true;a.reason='Disabled';a.pass=null}
  else if(flats||s.damage>.08||s.broken.size>2){
   a.speed=Math.min(a.speed,3.5);a.reason='Limp mode';a.pass=null
  }
 }
})
function approach(a){
 const {x,z}=a.p
 const ns=Math.abs(a.s.forward.z)>.7
 const ahead=-x*a.s.forward.x-z*a.s.forward.z
 return {ns,range:ns?Math.abs(z):Math.abs(x),inbound:ahead>0&&Math.abs(ns?x:z)<5&&ahead<15}
}
function hold(a,why){
 a.speed=Math.min(a.speed,Math.sqrt(7*Math.max(0,a.entry.range-6)))
 if(a.entry.range<6.6)a.stop=true
 a.reason=why
}
systems.push({
 init(w){
  w.city=w.c.mode==='City'
  w.action('Race / city',()=>{w.city=!w.city;w.owner=null})
 },
 tick(w){
  for(const a of w.cars){
   a.entry=approach(a)
   if(a.entry.inbound&&!a.parked)a.arrived??=w.time
   else a.arrived=null
  }
  if(!w.city){w.stats.junction='Race mode';return}
  const inside=w.cars.find(a=>!a.parked&&Math.max(Math.abs(a.p.x),Math.abs(a.p.z))<4.7)
  const queue=w.cars.filter(a=>a.arrived!=null&&!a.disabled&&(!w.allowed||w.allowed(a))).sort((a,b)=>a.arrived-b.arrived||a.entry.range-b.entry.range)
  w.owner=inside||queue[0]
  w.stats.junction='Junction · '+(w.owner?'reserved '+(w.owner.i+1):'clear')
 },
 plan(w,a){
  if(w.city&&a.entry.inbound&&w.owner!==a&&!a.disabled)hold(a,'Yielding')
 }
})
systems.push({
 init(w){
  w.control=w.c.junction||'Priority';w.signal=0
  w.action('Switch lights',()=>{w.control='Signals';w.signal=w.signal<6?6:0})
  const lamps=[]
  for(const sign of [-1,1])for(const ns of [true,false]){
   const x=sign*(ns?-4.6:5.2),z=sign*(ns?5.2:4.6)
   const pole=block(w,x,1.5,z,.12,3,.12,0x242d33)
   const lamp=block(w,x,3,z,.55,.8,.55,0x29f594)
   lamps.push({pole,lamp,ns})
  }
  w.allowed=a=>w.control!=='Signals'||a.entry.range<5||w.green===a.entry.ns
  w.lamps=lamps
 },
 tick(w){
  w.signal=(w.signal+w.dt)%12
  w.green=w.signal%6>5?null:w.signal<6
  const active=w.city&&w.control==='Signals'
  for(const {pole,lamp,ns} of w.lamps){
   pole.visible=lamp.visible=active
   lamp.material.color.set(w.green===ns?0x26ff71:w.green==null?0xffae24:0xff312b)
  }
  w.stats.light=active?'Signals · '+(w.green==null?'Amber':w.green?'N/S green':'E/W green'):''
 },
 plan(w,a){
  if(w.city&&a.entry.inbound&&!w.allowed(a))hold(a,'Red light')
 }
})
systems.push({
 init(w){
  w.signs=[]
  for(const t of [-1,1])for(const ns of [true,false]){
   const x=t*(ns?4.5:5.6),z=t*(ns?5.6:-4.5)
   const post=block(w,x,.76,z,.08,1.52,.08,0xdddddd)
   const sign=new T.Mesh(new T.CircleGeometry(.65,8),new T.MeshBasicMaterial({color:0xd92920,side:T.DoubleSide}))
   sign.position.set(x,1.8,z);if(!ns)sign.rotation.y=Math.PI/2
   w.root.add(sign);w.signs.push(sign,post)
  }
  w.action('All-way stop',()=>w.control='Stop')
  const signal=w.allowed
  w.allowed=a=>w.control==='Stop'?a.cleared:signal(a)
 },
 tick(w){
  const active=w.city&&w.control==='Stop'
  w.signs.forEach(m=>m.visible=active)
  for(const a of w.cars){
   if(!active||!a.entry.inbound){a.wait=0;a.cleared=false;continue}
   if(a.entry.range<8&&a.s.speed<.6)a.wait=(a.wait||0)+w.dt
   if(a.wait>=.8){a.cleared=true;w.stats.stop='Full stop served · car '+(a.i+1)}
  }
 },
 plan(w,a){if(w.city&&w.control==='Stop'&&a.entry.inbound&&!a.cleared)hold(a,'Stop sign')}
})
systems.push({
 init(w){w.action('Merge lane',()=>{w.lead.request=w.lead.shift?0:-2.8;w.lead.manualLane=true})},
 plan(w,a){
  if(!w.city||a.disabled)return
  const list=neighbors(w,a)
  const slow=list.find(t=>t.z>3&&t.z<13&&t.closing>1&&Math.abs(t.x)<2)
  if(slow&&!a.manualLane&&!a.shift&&a.entry.range>10)a.request=2.8
  if(a.request!=null){
   const shift=a.request-(a.shift||0)
   if(free(list,shift)){
    a.shift=a.request;a.request=null
    w.stats.lane='Lane target '+a.shift.toFixed(1)+' m'
   }else{a.speed=Math.min(a.speed,3);w.stats.lane='Waiting for gap'}
  }
  if(a.shift){
   if(!a.manualLane&&a.entry.range<8&&free(list,-a.shift))a.shift=0
   else{
    const from=a.index?a.route[a.index-1]:a.spawn
    const normal=a.target.clone().sub(from).cross(new V(0,1,0)).normalize()
    const offset=a.p.clone().sub(from).dot(normal)
    a.target.addScaledVector(normal,a.shift)
    lane(a,offset,a.shift)
   }
  }
 }
})
systems.push({
 init(w){
  w.limit=Number(w.c.limit)||35
  w.action('Change limit',()=>w.limit=w.limit===20?35:w.limit===35?50:20)
 },
 tick(w){
  w.stats.limit=w.city?'Limit '+w.limit+' km/h · '+(w.driver().speed*3.6>w.limit+1?'Slow down':'OK'):''
 },
 plan(w,a){
  if(!w.city)return
  a.speed=Math.min(a.speed,w.limit/3.6)
  if(a.s.speed*3.6>w.limit+2&&!a.stop)a.reason='Speed braking'
  if(a===w.lead)w.stats.cap='Lead target '+Math.round(a.speed*3.6)+' km/h'
 }
})
systems.push({
 init(w){
  w.beacon=block(w,0,0,0,.68,.18,.25,0x2765ff);w.beacon.visible=false
  w.action('Dispatch emergency',()=>{w.emergency=w.emergency?null:w.cars.find(a=>a.s!==w.driver()&&!a.parked&&!a.disabled)})
 },
 tick(w){
  const e=w.emergency
  w.beacon.visible=!!e
  if(!e){w.stats.rescue='';return}
  w.beacon.position.copy(e.p);w.beacon.position.y+=1.14
  w.beacon.material.color.set(Math.floor(w.time*5)%2?0xff263a:0x2765ff)
  const near=dist(w.driver().mesh.position,e.p)<22
  w.stats.rescue='Emergency car '+(e.i+1)+(near?' · yield':'')
  if(e.entry.inbound&&(!w.owner||w.owner.entry.range>5))w.owner=e
 },
 plan(w,a){
  const e=w.emergency
  if(!e||a.disabled)return
  if(e===a){
   if(a.entry.inbound&&w.owner!==e)return
   a.reason='Emergency';a.stop=false;a.speed=a.entry.inbound?6:12
  }else if(dist(e.p,a.p)<28){
   a.reason='Giving way'
   if(a.entry.range>6){
    if(free(neighbors(w,a),2.5))a.offset=1.1
    a.speed=Math.min(a.speed,2.5)
    if(a.entry.inbound)hold(a,'Giving way')
   }
  }
 }
})
function closeRoad(w,p,reason){
 w.closed={x:p.x,z:p.z,reason};w.barrier.visible=true
 w.barrier.position.set(p.x,.55,p.z)
}
systems.push({
 init(w){
  w.barrier=block(w,0,0,0,4,1,.35,0xff5926);w.barrier.visible=false
  w.action('Report crash',()=>closeRoad(w,new V(0,0,5),'Incident'))
  w.action('Clear road',()=>{w.closed=null;w.barrier.visible=false})
 },
 tick(w){
  for(const a of w.cars){
   if(a.s.impact>7&&a.s.impact>(a.oldHit||0)+1){
    a.oldHit=a.s.impact
    closeRoad(w,a.p,'Crash')
   }
  }
  w.stats.closure=w.closed?w.closed.reason+' · road closed':'Road open'
 },
 plan(w,a){
  if(!w.closed)return
  const v=new V(w.closed.x-a.p.x,0,w.closed.z-a.p.z)
  if(v.dot(a.s.forward)>0&&Math.abs(v.dot(a.s.side))<3&&v.length()<15){
   a.reason='Closure';a.speed=Math.min(a.speed,Math.sqrt(Math.max(0,v.length()-4)*6))
   if(v.length()<4.5)a.stop=true
  }
 }
})
function place(a,point){
 const delta=point.clone().sub(a.p)
 for(const u of a.s.nodes){
  u.p.add(delta);u.old.copy(u.p);u.v.set(0,0,0);u.omega=0
 }
 a.p.copy(point);a.last.copy(point);a.s.vel.set(0,0,0);a.s.asleep19=false
}
systems.push({
 init(w){
  w.density=w.c.density||'Normal'
  w.action('Traffic density',()=>w.density=({Normal:'Light',Light:'Adaptive',Adaptive:'Normal'})[w.density])
 },
 tick(w){
  const cars=w.cars.filter(a=>a.s!==w.driver())
  const light=w.density==='Light'||w.density==='Adaptive'&&(w.closed||w.driver().speed>12)
  const limit=light?Math.max(1,Math.ceil(cars.length/2)):cars.length
  cars.forEach((a,i)=>{
   const park=i>=limit&&a!==w.emergency
   if(!!a.parked===park)return
   const target=park?new V(-28,a.spawn.y,24-i*6):a.spawn
   if(w.cars.some(b=>b!==a&&dist(target,b.p)<5))return
   if(w.g.course28||!park)place(a,target)
   a.parked=park;a.index=0;a.pass=null;a.defend=null
  })
  w.stats.density=w.density+' · moving fleet '+cars.filter(a=>!a.parked).length
 }
})
function surface(w,x,z){
 const h=w.ground(x,z)
 return Number.isFinite(h)?h:0
}
function mesh(w){
 const cells=new Map(),vertices=[],origin=w.g.course28?new V():w.driver().mesh.position
 const ox=Math.round(origin.x/2)*2,oz=Math.round(origin.z/2)*2
 const solids=w.g.objects.filter(o=>o.role==='Solid'&&!o.rig&&o.s[1]>1)
 for(let x=ox-30;x<=ox+30;x+=2)for(let z=oz-30;z<=oz+30;z+=2){
  if(w.g.course28&&!(Math.abs(z)<=26&&[-20,0,20].some(a=>Math.abs(x-a)<=3)||Math.abs(x)<=24&&[-22,0,22].some(a=>Math.abs(z-a)<=3)))continue
  if(solids.some(o=>Math.abs(o.p[0]-x)<o.s[0]/2+1&&Math.abs(o.p[2]-z)<o.s[2]/2+1))continue
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i,surface(w,x+i,z+j)+.05,z+j])
  const heights=corners.map(v=>v[1])
  if(Math.max(...heights)-Math.min(...heights)>1)continue
  for(const i of [0,1,2,0,2,3])vertices.push(...corners[i])
  cells.set(x+','+z,{x,z,y:surface(w,x,z),links:[]})
 }
 for(const v of cells.values())for(const [i,j] of [[2,0],[-2,0],[0,2],[0,-2]]){
  const to=cells.get((v.x+i)+','+(v.z+j))
  if(to&&Math.abs(to.y-v.y)<.85)v.links.push(to)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const object=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x4edeb8,wireframe:true,transparent:true,opacity:.54}))
 object.visible=false;w.root.add(object);w.grid=[...cells.values()];w.nav=object
}
systems.push({
 init(w){
  mesh(w)
  w.action('Navigation mesh',()=>{w.nav.visible=!w.nav.visible})
 },
 tick(w){w.stats.mesh='Nav triangles '+w.grid.length*2+(w.nav.visible?' visible':' hidden')}
})
function pathTo(w,p,goal,exclude=()=>false){
 const closest=point=>w.grid.reduce((a,v)=>exclude(v)?a:!a||dist(point,v)<dist(point,a)?v:a,null)
 const start=closest(p),end=closest(goal)
 if(!start||!end)return []
 const queue=[start],parent=new Map([[start,null]])
 for(const node of queue){
  if(node===end){
   const result=[]
   for(let v=node;v;v=parent.get(v))result.push(v)
   return result.reverse()
  }
  for(const v of node.links)if(!parent.has(v)&&!exclude(v)){parent.set(v,node);queue.push(v)}
 }
 return []
}
function gps(w){
 const points=w.destination?pathTo(w,w.driver().mesh.position,w.destination,w.exclude):[]
 w.route=points
 w.line.geometry.dispose()
 w.line.geometry=new T.BufferGeometry().setFromPoints(points.map(v=>new V(v.x,v.y+.11,v.z)))
 w.line.visible=points.length>1
 w.gpsNext=w.time+.65
}
systems.push({
 init(w){
  w.line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x31e9ff}))
  w.line.visible=false;w.root.add(w.line)
  const origin=w.g.course28?new V():w.driver().mesh.position.clone()
  for(const [label,x,z] of [['GPS north',0,-22],['GPS east',20,0],['GPS west',-20,0]]){
   w.action(label,()=>{w.destination=origin.clone().add(new V(x,0,z));gps(w)})
  }
  w.action('End route',()=>{w.destination=null;gps(w)})
 },
 tick(w){
  if(!w.destination){w.stats.gps='';return}
  if(w.time>=w.gpsNext)gps(w)
  const r=w.route,a=r[0],b=r[Math.min(3,r.length-1)]
  if(!a){w.stats.gps='GPS · no path';return}
  const heading=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?b.x>a.x?'east':'west':b.z>a.z?'south':'north'
  w.stats.gps=r.length<2?'GPS · arrived':'GPS · '+heading+' · '+(r.length-1)*2+' m'
 }
})
systems.push({
 tick(w){
  if(w.lastClosure===w.closed)return
  w.lastClosure=w.closed
  w.exclude=w.closed?v=>dist(v,w.closed)<4.2:undefined
  if(w.destination)gps(w)
  w.stats.route=w.closed?'Detour active':'Normal routing'
  for(const a of w.cars)a.detour=null
 },
 plan(w,a){
  if(!w.closed||a.disabled)return
  if(!a.detour&&a.reason==='Closure'){
   const path=pathTo(w,a.p,a.target,w.exclude)
   if(path.length>1)a.detour=path
  }
  if(!a.detour)return
  while(a.detour.length&&dist(a.p,a.detour[0])<2.6)a.detour.shift()
  if(!a.detour.length){a.detour=null;return}
  a.target.copy(a.detour[Math.min(1,a.detour.length-1)])
  if(a.reason==='Closure'&&dist(a.p,w.closed)>5){a.stop=false;a.speed=Math.min(5,w.limit/3.6)}
  a.reason='Detouring'
 }
})
systems.push({
 init(w){
  w.cone=block(w,0,0,0,1.4,1.4,1.4,0xf69424)
  w.cone.visible=false
  w.blocks=w.g.objects.filter(o=>o.role==='Solid'&&!o.rig&&o.s[1]>1)
    .map(o=>({p:new V(...o.p),size:Math.max(o.s[0],o.s[2])*.5}))
  w.action('Road hazard',()=>{
   const a=w.cars.find(a=>a.s!==w.driver()&&!a.parked)
   if(!a)return
   w.cone.visible=!w.cone.visible
   w.cone.position.copy(a.p).addScaledVector(a.s.forward,10)
  })
 },
 plan(w,a){
  if(a.disabled||a.parked)return
  const blockers=w.blocks.slice()
  if(w.cone.visible)blockers.push({p:w.cone.position,size:.8})
  const list=neighbors(w,a)
  for(const t of list)if(t.b.disabled||t.b.parked||t.b.s.speed<.2&&t.z<6)blockers.push({p:t.b.p,size:1.3})
  for(const o of blockers){
   const delta=o.p.clone().sub(a.p),x=delta.dot(a.s.side),z=delta.dot(a.s.forward)
   if(z<0||z>o.size+11+a.s.speed*.55||Math.abs(x)>o.size+1.3)continue
   const side=[x>0?-3:3,x>0?3:-3].find(dx=>free(list,dx)&&Math.abs(dx-x)>o.size+1.25)
   if(!side||z<o.size+2.6){a.stop=true;a.reason='Obstacle stop'}
   else{a.offset=side;a.speed=Math.min(a.speed,4.5);a.reason='Avoiding'}
   w.stats.hazard='Hazard detected · car '+(a.i+1)
   return
  }
 }
})
systems.push({
 init(w){
  w.convoy=!!w.c.convoy
  w.action('Convoy',()=>{w.convoy=!w.convoy})
 },
 tick(w){
  if(!w.convoy){w.stats.convoy='';return}
  let leader=w.driver()
  for(const a of w.cars){
   if(a.s===leader||a.s===w.driver()||a.parked||a.disabled)continue
   a.follow=leader;leader=a.s
  }
 },
 plan(w,a){
  if(!w.convoy||!a.follow||a.disabled||a.parked||w.emergency)return
  const front=a.follow,target=front.mesh.position,gap=dist(a.p,target)
  const desired=5.6+front.speed*a.headway
  if(a===w.lead)w.stats.convoy='Convoy gap '+gap.toFixed(1)+' m · target '+desired.toFixed(1)+' m'
  if(a.stop||a.reason==='Avoiding'||a.reason==='Detouring')return
  a.reason='Following'
  a.speed=clamp(front.speed+(gap-desired)*.8,0,Math.min(a.speed,w.city?w.limit/3.6:16))
  if(gap<5||gap<desired&&front.speed<.4){a.stop=true;a.reason='Holding gap'}
  a.target.copy(target);a.offset=0
  const behind=target.clone().sub(a.p).dot(a.s.forward)<0
  if(behind)a.target.addScaledVector(a.s.side,8)
 }
})
// extensions
