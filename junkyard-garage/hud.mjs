export function hud(panel){
 const key='jg.hud.1'
 const gauge=document.createElement('div')
 gauge.style.cssText='position:fixed;right:26px;bottom:26px;padding:16px 22px;background:#101a22ec;border-bottom:3px solid #ffb350;color:#fff;font:600 21px monospace;white-space:pre;z-index:20'
 const hint=document.createElement('div')
 hint.style.cssText='position:fixed;left:50%;top:14%;transform:translateX(-50%);background:#ffc573;padding:12px;color:#172935;font:bold 14px Segoe UI;z-index:21'
 hint.textContent='Drag panels to reposition   /   F4 reset   /   F3 finish'
 hint.hidden=true
 document.body.append(gauge,hint)
 const items=[panel,gauge]
 let layout=[],edit=false
 try{layout=JSON.parse(localStorage.getItem(key))||[]}catch{}
 function place(){
  items.forEach((el,i)=>{
   const xy=layout[i]
   if(!xy)return
   el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,xy[0]*innerWidth))+'px'
   el.style.top=Math.max(0,Math.min(innerHeight-el.offsetHeight,xy[1]*innerHeight))+'px'
   el.style.bottom=el.style.right='auto'
  })
 }
 items.forEach((el,i)=>{
  el.dataset.hud='true'
  el.style.pointerEvents='none'
  el.onpointerdown=e=>{
   if(!edit)return
   const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop
   el.setPointerCapture(e.pointerId)
   el.onpointermove=m=>{layout[i]=[(m.clientX-x)/innerWidth,(m.clientY-y)/innerHeight];place()}
   el.onlostpointercapture=()=>{el.onpointermove=null;try{localStorage.setItem(key,JSON.stringify(layout))}catch{}}
  }
 })
 function toggle(){
  edit=!edit;hint.hidden=!edit
  for(const el of items){
   el.style.pointerEvents=edit?'auto':'none';el.style.cursor=edit?'move':''
   el.style.outline=edit?'2px dashed #ffb350':''
  }
 }
 function reset(){
  if(!edit)return
  layout=[];localStorage.removeItem(key)
  for(const [i,el] of items.entries())Object.assign(el.style,{left:i?'auto':'26px',right:i?'26px':'auto',bottom:'26px',top:'auto'})
 }
 function drive(speed,gear){
  gauge.textContent='BAY 01   /   '+gear+'   '+String(Math.round(Math.abs(speed)*3.6)).padStart(3,'0')+' km/h'
  place()
 }
 window.addEventListener('resize',place)
 return {toggle,reset,drive,gauge}
}
