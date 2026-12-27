
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function index(x,z,scale){
 const i=Math.round(128+x*scale),j=Math.round(128+z*scale)
 return i<0||j<0||i>256||j>256?-1:i+257*j
}
export function mudDepth(g,k,cut,weather){
 if(k<0||layer(g,cut)!=='Mud')return 0
 const moisture=weather==='Rain'?1:.72
 return clamp(g.depth*moisture+cut*.55,0,1.5)
}
export function mudGrip(depth){return 1/(1+1.6*depth)}
export function controls(parent,g,input){
 g.subsoil??='Same';g.layerDepth??=.18
 input(parent,g,'subsoil','Underlying material',['Same','Packed dirt','Loam','Mud','Sand','Rigid'])
 input(parent,g,'layerDepth','Top layer thickness · m','number',.01,5)
 g.snowRate??=.008
 input(parent,g,'snowRate','Snowfall · m/s','number',0,.1)
 g.slides??='Off'
 input(parent,g,'slides','Landslides',['Off','On'])
 g.erosion??='Off'
 input(parent,g,'erosion','Rain erosion',['Off','On'])
 g.rocks??='Off'
 input(parent,g,'rocks','Rockslides on steep slopes',['Off','On'])
 g.ice??='Off';g.iceStrength??=1600
 input(parent,g,'ice','Lake ice · 64 m square',['Off','On'])
 input(parent,g,'iceStrength','Ice load threshold · N', 'number',200,15000)
 g.riverWidth??=15;g.flow??=3
 input(parent,g,'riverWidth','River width · m','number',2,100)
 input(parent,g,'flow','Z current · m/s','number',-15,15)
 g.inflow??=0;g.drain??=0;g.rainRunoff??=0
 input(parent,g,'inflow','Flood rise · m/s','number',0,1)
 input(parent,g,'drain','Drainage · m/s','number',0,1)
 input(parent,g,'rainRunoff','Rain runoff · m/s','number',0,.5)
 g.intakeHeight??=.65
 input(parent,g,'intakeHeight','Intake above vehicle center · m','number',-.5,4)
 // terrain fields
}

// Equal-area cells. Redistribute removed height to the perimeter, including clipped edges.
export function pile(cx,cz,r,volume,deposit){
 if(volume<=0)return
 const cells=[]
 for(let j=Math.max(0,Math.floor(cz-r-1));j<=Math.min(256,cz+r+1);j++)
 for(let i=Math.max(0,Math.floor(cx-r-1));i<=Math.min(256,cx+r+1);i++){
  const d=(i-cx)**2+(j-cz)**2
  if(d>=r*r&&d<(r+1)**2)cells.push(j*257+i)
 }
 for(const k of cells)deposit(k,volume/cells.length)
}

export function sandSlip(slip,load){return clamp(.7+Math.abs(slip)*1.6,.7,2.8)*clamp(load/2400,.2,2)}

export function compact(map,k,load,h){
 if(k<0||load<=0)return 0
 const old=map[k]||0
 const next=1-(1-old)*Math.exp(-load*h/18000)
 map[k]=next
 return next-old
}

export function layer(g,cut){
 if(!g.subsoil||g.subsoil==='Same'||cut<(g.layerDepth??.18))return g.soil
 return g.subsoil
}

export function snowStep(depth,weather,rate,dt){
 return clamp(depth+dt*(weather==='Snow'?rate:weather==='Rain'?-.012:-.002),0,.65)
}

export function downhill(surface,k){
 let low=k
 for(const n of [k-257,k+257,k-1,k+1])if(surface[n]<surface[low])low=n
 return low
}
export function transport(surface,k,step,rain,mode){
 const low=downhill(surface,k),drop=surface[k]-surface[low]
 if(!drop)return null
 const repose=(rain?.52:.88)*step
 const amount=mode==='Slide'?Math.max(0,drop-repose)*.23:rain?Math.min(.008,drop*.045):0
 return amount>1e-6?[low,amount]:null
}



export function rockStep(b,dt,height){
 const y=height(b.x,b.z)
 if(!Number.isFinite(y)){b.dead=true;return}
 const gradient=(x,z)=>{const h=height(x,z);return Number.isFinite(h)?h:y}
 if(b.y<=y+b.r+.05){
  b.vx+=(gradient(b.x-.2,b.z)-gradient(b.x+.2,b.z))*dt*11
  b.vz+=(gradient(b.x,b.z-.2)-gradient(b.x,b.z+.2))*dt*11
  b.vx*=1-.52*dt;b.vz*=1-.52*dt
 }
 b.vy-=9.81*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt
 if(b.y<y+b.r){b.y=y+b.r;b.vy=Math.abs(b.vy)*.24}
}

export function iceDamage(state,id,load,speed,dt,strength){
 if(!state||id<0||id>=1024)return false
 const over=Math.max(0,load/strength-1)
 state[id]=Math.min(1,state[id]+dt*(over*2+Math.max(0,-speed-1)*load/strength*15))
 return state[id]>=1
}

export function current(g,x){
 if(g.water!=='River')return 0
 return (g.flow??3)*Math.max(0,1-(2*x/(g.riverWidth??15))**2)
}
export function wet(g,x){
 return g.water==='Lake'||(g.water==='River'&&Math.abs(x)<=(g.riverWidth??15)/2)
}

export function displacement(x,z,sources){
 let height=0
 for(const s of sources){
  const r2=(s.x-x)**2+(s.z-z)**2
  if(r2<49)height+=s.depth*(.23*Math.exp(-r2*.13)-.52*Math.exp(-r2*.62))
 }
 return height
}

export function wakeHeight(x,z,ripples){
 let height=0
 for(const s of ripples){
  const dx=s.x-x,dz=s.z-z,r=s.age*3.4
  if(dx*dx+dz*dz>(r+2)**2)continue
  const d=Math.sqrt(dx*dx+dz*dz)-r
  height+=s.strength*(1-s.age/3)*Math.cos(d*2.8)*Math.exp(-d*d)
 }
 return height
}

export function spray(prev,depth,vertical,speed){
 if(depth<=0||!prev)return 0
 return prev.depth<=0?Math.min(30,Math.ceil(4+Math.abs(vertical)*3)):speed>4?Math.min(8,Math.floor(speed*.5)):0
}

export function flood(g,level,weather,dt){
 const rate=(g.inflow??0)+(weather==='Rain'?(g.rainRunoff??0):0)-(g.drain??0)
 return clamp(level+rate*dt,-1000,1000)
}

export function intake(s,g,depth,dt){
 const over=depth-(g.intakeHeight??.65)
 const rate=over>0?Math.min(2,.35+over)*(1+Math.abs(s.gas||0)):-.25
 s.ingestion=clamp((s.ingestion||0)+rate*dt,0,1)
 if(s.ingestion>=1)s.hydrolocked=true
 if(s.hydrolocked){s.rpm=0;return 0}
 return 1-.75*s.ingestion
}



// Litres of retained water correspond to kilograms of extra load.
export function ingress(s,o,depth,damage,dt){
 const capacity=o.hullLitres??1600
 const breach=Math.max(0,Math.min(1,(damage-.015)*5))
 const head=clamp(depth+.4,0,2)
 const rate=(o.leakRate??80)*breach*Math.sqrt(head)
 s.bilge=clamp((s.bilge||0)+rate*dt,0,capacity)
 pump(s,o,dt)
 return s.bilge
}
export function hullFields(b,o,input){
 o.hullLitres??=1600;o.leakRate??=80
 input(b,o,'hullLitres','Compartment capacity · L','number',10,30000)
 input(b,o,'leakRate','Full breach · L/s','number',0,1000)
 o.sealed??='Off'
 input(b,o,'sealed','Sealed hull',['Off','On'])
 o.tankLitres??=400;o.pumpRate??=15;o.pump??='Off'
 input(b,o,'tankLitres','Reserve capacity · L','number',1,5000)
 input(b,o,'pumpRate','Pump flow · L/s','number',0,500)
 input(b,o,'pump','Pump routing',['Off','Overboard','Bilge to tank','Tank to bilge'])
}

export function lift(o,mass,depth,standard=false){
 if(o.sealed!=='On')return standard?clamp(depth+.2,0,1)*18:13
 return Math.min(60,9.81*(o.hullLitres??1600)/mass)*clamp(depth+.4,0,1)
}

export function pump(s,o,dt){
 s.tank??=0
 const request=(o.pumpRate??15)*dt
 if(o.pump==='Bilge to tank'){
  const moved=Math.max(0,Math.min(s.bilge,request,(o.tankLitres??400)-s.tank))
  s.bilge-=moved;s.tank+=moved
 }else if(o.pump==='Tank to bilge'){
  const moved=Math.max(0,Math.min(s.tank,request,(o.hullLitres??1600)-s.bilge))
  s.bilge+=moved;s.tank-=moved
 }else if(o.pump==='Overboard'){
  const moved=Math.min(s.bilge,request)
  s.bilge-=moved;s.tank=Math.max(0,s.tank-request+moved)
 }
}
