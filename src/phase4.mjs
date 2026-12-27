
// Equivalent semi-elliptical pack. The helper leaf engages progressively in compression.
export function springFactor(e,length,rest){
 if(e.springKind==='Air')return (e.airBar??5)/5*Math.min(4,(rest/Math.max(.01,length))**1.4)
 if(e.springKind==='Leaf'){
  const bend=Math.max(0,1-length/rest)
  return (e.leaves??4)/4*(1+Math.min(1.5,Math.max(0,bend-.08)*5))
 }
 return 1
}

export function airHeight(b,input,dt){
 const setting=Math.max(.75,Math.min(1.25,(b.height??b.e.ride??1)+input*dt*.18))
 b.height=setting
 b.rest+=(b.initial*setting-b.rest)*(1-Math.exp(-dt*3))
}

export function independentTravel(hub,links){
 let sum=0,count=0
 for(const b of links)if(!b.broken){
  sum+=b.initial-hub.p.distanceTo(b.b.p);count++
 }
 return count?sum/count:0
}
export function travelLimit(n,initial,delta){
 return Math.max(-(n.droop??initial*.29),Math.min(n.bump??initial*.38,delta))
}

const rad=Math.PI/180
// Rotate the wheel spindle around the inclined steering axis using Rodrigues' formula.
export function alignment(n,angle){
 const side=Math.sign(n.x)||1,x=-side*Math.tan((n.kpi||0)*rad),z=Math.tan((n.caster||0)*rad)
 const length=Math.hypot(x,1,z),c=Math.cos(angle),s=Math.sin(angle)
 const sx=c+x*x*(1-c)/length**2,sy=z*s/length+x*(1-c)/length**2,sz=-s/length+x*z*(1-c)/length**2
 return {yaw:Math.atan2(-sz,sx),camber:Math.asin(Math.max(-1,Math.min(1,sy)))}
}
export function steeringMoment(n,fx,fy){
 return (n.scrub||0)*.001*Math.sign(n.x)*fx-n.r*Math.tan((n.caster||0)*rad)*fy
}

export function alignmentReport(u){
 const n=u.n,side=Math.sign(n.x)||1
 const toe=side*(u.steer-(u.command||0))/rad
 const camber=-side*(u.camber||0)/rad
 const record=u.alignment??={lo:camber,hi:camber}
 record.lo=Math.min(record.lo,camber);record.hi=Math.max(record.hi,camber)
 return 'steer '+(u.steer/rad).toFixed(1)+'° · toe Δ '+toe.toFixed(2)+'° · camber '+camber.toFixed(2)+'° ['+record.lo.toFixed(1)+','+record.hi.toFixed(1)+'] · caster set '+(n.caster||0)+'°'
}

export function sector(angle){
 return ((Math.round((Math.PI-angle)*24/Math.PI)%48)+48)%48
}
// Radial spring ring. Neighboring segments share strain through the belt.
export function ringStep(u,h){
 const ring=u.ring??=new Float64Array(48),v=u.ringSpeed??=new Float64Array(48)
 const k=9000+Math.min(18000,u.pressure*300)+(u.n.sidewall??54250)*.08
 const i=sector(u.angle),r=u.n.r
 for(let j=0;j<48;j++){
  const gap=Math.min(Math.abs(j-i),48-Math.abs(j-i))
  const goal=Math.max(0,(u.squash||0)-r*(1-Math.cos(gap*Math.PI/24)))
  const bend=ring[(j+47)%48]+ring[(j+1)%48]-2*ring[j]
  v[j]+=h*(k*(goal-ring[j])+5500*bend-165*v[j])
 }
 for(let j=0;j<48;j++)ring[j]=Math.min(.32*r,Math.max(-r*.03,ring[j]+v[j]*h))
 return ring[i]
}

export function tread(n,i){
 const pattern=n.pattern||'7575'
 return Number(pattern[i%pattern.length])&7
}
export function coverage(n,i){
 const bits=tread(n,i)
 return ((bits&1)+((bits>>1)&1)+((bits>>2)&1))/3
}
export function blockMesh(T,w,n){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(n.width*.235,n.r*.038,n.r*.105),new T.MeshStandardMaterial({color:0x282b30,roughness:1}),144)
 mesh.material.color.set(0xffffff)
 const color=new T.Color(),brown=new T.Color(0x805532)
 const pose=new T.Object3D()
 mesh.frustumCulled=false;w.add(mesh)
 return function update(u){
  let count=0
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24,mask=tread(n,i)
   const radius=n.r*.988-(u.ring?.[i]||0)-(u.spots?.[i]||0)
   for(let lane=0;lane<3;lane++)if(mask&(1<<lane)){
    pose.position.set((lane-1)*n.width*.27+(u.unseated||0)*n.width*.36,radius*Math.cos(a),radius*Math.sin(a))
    pose.rotation.x=a;pose.updateMatrix()
    mesh.setColorAt(count,color.setRGB(.022,.025,.03).lerp(brown,u.mud?.[i]||0))
    mesh.setMatrixAt(count++,pose.matrix)
   }
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}

export function beadStep(u,lateral,load,dt){
 if(u.flat||u.unseated)return
 const threshold=1.3+u.pressure*.095
 const overload=Math.max(0,Math.abs(lateral)-threshold)
 u.beadStress=Math.max(0,(u.beadStress||0)+dt*(load>1800&&overload?overload*load/3500:-2))
 if(u.beadStress>.32){
  u.unseated=Math.sign(lateral)
  u.flat=true;u.failure='Debeaded';u.pressure=0
 }
}

export function skid(u,speed,load,h){
 if(u.flat||Math.abs(speed)<4||Math.abs(u.omega*u.n.r)>Math.abs(speed)*.08)return
 const spots=u.spots??=new Float32Array(48)
 for(let j=-1;j<=1;j++){
  const i=(sector(u.angle)+j+48)%48
  spots[i]=Math.min(.025,spots[i]+Math.abs(speed)*load*h*(j?2e-8:5e-8))
 }
}

export function waterLift(u,speed,depth){
 if(depth<=0||u.flat)return 0
 const drainage=(1-coverage(u.n,sector(u.angle)))*(1-u.wear)
 const onset=4.6*Math.sqrt(Math.max(4,u.pressure))*(1+.25*drainage-.22*u.wear)
 return Math.min(.96,Math.max(0,(Math.abs(speed)/onset-.7)*1.8)*Math.min(1,depth/4))
}

export function packMud(u,mud,speed,h){
 const pockets=u.mud??=new Float32Array(48)
 const i=sector(u.angle),space=1-coverage(u.n,i)*.8
 const pickup=mud?space*(1+Math.abs(u.slip))*6:0
 const shed=(mud?.1:1)+Math.abs(speed)**2*.012
 pockets[i]=Math.max(0,Math.min(1,pockets[i]+h*(pickup*(1-pockets[i])-shed*pockets[i])))
 return pockets[i]
}

function modal(title){
 const d=document.createElement('dialog')
 d.style.cssText='width:min(660px,90vw);padding:24px;background:#152431;color:#eff7ff;border:1px solid #4c6577;border-radius:12px;max-height:88vh;overflow:auto'
 document.body.append(d)
 d.onclose=()=>d.remove()
 d.onkeydown=e=>e.stopPropagation()
 d.innerHTML='<h2>'+title+'</h2>'
 d.showModal()
 return d
}
function action(d,label,fn){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn;d.append(b);return b
}
export function designer(n,commit){
 const d=modal('Tread designer')
 d.innerHTML+='<p>Each column is one step around the tire. Select the blocks to keep in each of three lanes. The 12-step pattern repeats four times.</p>'
 const pattern=Array.from({length:12},(_,i)=>tread(n,i))
 const grid=document.createElement('div')
 grid.style.cssText='display:grid;grid-template-columns:repeat(12,1fr);gap:4px;margin:18px 0'
 d.append(grid)
 function draw(){
  grid.replaceChildren()
  for(let j=0;j<3;j++)pattern.forEach((mask,i)=>{
   const on=!!(mask&(1<<j))
   const b=action(grid,on?'▰':'·',()=>{pattern[i]^=1<<j;draw()})
   b.style.cssText='height:44px;color:#16232d;background:'+(on?'#ffb557':'#506373')
   b.setAttribute('aria-label','Block '+j+' '+i)
  })
 }
 draw()
 action(d,'Apply tread',()=>{commit(pattern.join(''));d.close()})
 action(d,'Cancel',()=>d.close())
}
