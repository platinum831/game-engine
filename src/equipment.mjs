
import * as T from '../src/package/build/three.module.js'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export function area(e,reverse=false){
 const bore=(e.boreMM??80)*.001,rod=Math.min(bore*.95,(e.rodMM??40)*.001)
 return Math.PI*.25*(bore*bore-(reverse?rod*rod:0))
}
const pairs=[['KeyU','KeyI'],['KeyO','KeyL'],['BracketLeft','BracketRight'],['Comma','Slash']]
export function axis(keys,i){
 const [neg,pos]=pairs[i]||pairs[0]
 return Number(!!keys[pos])-Number(!!keys[neg])
}
export function cylinder(b,input,h,rate){
 if(b.broken)return
 const e=b.e,travel=Math.min(e.stroke,b.initial*.8)
 const speed=rate??e.ramSpeed??.25
 b.rest=clamp(b.rest+input*speed*h,b.initial-travel,b.initial+travel)
}
function rod(parent,r,color){
 const m=new T.Mesh(new T.CylinderGeometry(r,r,1,12),new T.MeshStandardMaterial({color,metalness:.45}))
 parent.add(m);return m
}
const vertical=new T.Vector3(0,1,0)
function span(m,a,b){
 const d=b.clone().sub(a)
 m.visible=d.lengthSq()>1e-8
 m.position.copy(a).lerp(b,.5)
 m.scale.y=d.length()
 m.quaternion.setFromUnitVectors(vertical,d.normalize())
}
export function pistons(group,r){
 const parts=[]
 r.beams.forEach((e,i)=>{
  if(e.stroke)parts.push({i,e,barrel:rod(group,(e.boreMM??80)*.0006,0xdf8c24),shaft:rod(group,(e.rodMM??40)*.0005,0xbcccd8)})
 })
 return (pos,state)=>{
  for(const {i,e,barrel,shaft} of parts){
   const b=state?.beams[i]
   if(b?.broken){barrel.visible=shaft.visible=false;continue}
   const a=pos[e.a],v=pos[e.b],l=a.distanceTo(v)
   const mid=a.clone().lerp(v,Math.min(.9,.48*(b?.initial??l)/Math.max(l,.001)))
   span(barrel,a,mid);span(shaft,mid,v)
  }
 }
}

// SI internally. User settings are bar, L/min and millimetres.
export function circuit(cfg,e,input,load,share=1){
 const a=area(e,input<0),limit=Math.min(cfg.relief??180,(e.ramForce??80)*.01/a)
 const demand=Math.abs(load)/a/1e5
 const pressure=Math.min(limit,demand)
 const fraction=Math.sqrt(Math.max(0,1-(pressure/Math.max(.01,limit))**2))
 const flow=(cfg.flow??75)*share/60000
 const speed=Math.min(e.ramSpeed??.25,flow*fraction/a)*input
 return {pressure,force:limit*a*1e5,speed,litres:Math.abs(speed)*a*60000}
}
export function pump(s,keys,h){
 const list=s.cylinders??=s.beams.filter(b=>b.e.stroke)
 let count=0
 for(const b of list)if(!b.broken&&axis(keys,b.e.valve??0))count++
 s.bar=0;s.flow=0
 for(const b of list)if(!b.broken){
  const input=axis(keys,b.e.valve??0)
  const result=circuit(s.def,b.e,input,b.force||0,1/Math.max(count,1))
  b.maxForce=result.force
  s.bar=Math.max(s.bar,result.pressure)
  s.flow+=result.litres
  cylinder(b,input,h,Math.abs(result.speed))
 }
}
