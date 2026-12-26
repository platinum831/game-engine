export function controls(emit,look){
 const defaults={Forward:['KeyW','A1-'],Back:['KeyS','A1+'],Left:['KeyA','A0-'],Right:['KeyD','A0+'],Jump:['Space','B0'],Door:['KeyO','B2'],Lights:['KeyL','B3'],Alternator:['KeyE','B1'],Save:['F5','B9'],Camera:['KeyV','B8'],Grab:['KeyG','B5']}
 let binds=structuredClone(defaults),waiting,previous=new Set()
 const store='jg.controls.2'
 try{Object.assign(binds,JSON.parse(localStorage.getItem(store)))}catch{}
 const dialog=document.createElement('dialog')
 dialog.style.cssText='background:#13222d;color:white;border:1px solid #526676;border-radius:10px;font:15px Segoe UI;padding:22px;width:340px'
 document.body.append(dialog)
 function draw(){
  dialog.innerHTML='<b>BAY 01 &nbsp; / &nbsp; Controls</b><p>Pick a slot, then press a key, mouse button or controller input. Esc cancels.</p>'
  for(const [label,pair] of Object.entries(binds)){
   const row=document.createElement('div')
   row.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin:3px;align-items:center'
   row.textContent=label
   pair.forEach((code,i)=>{
    const button=document.createElement('button')
    button.textContent=waiting?.label===label&&waiting.i===i?'Press…':code||'Unset'
    button.onclick=()=>{waiting={label,i};draw()}
    row.append(button)
   })
   dialog.append(row)
  }
  for(const title of ['Defaults','Done']){
   const b=document.createElement('button');b.textContent=title
   b.onclick=()=>{waiting=null;if(title==='Done')dialog.close();else{binds=structuredClone(defaults);save();draw()}}
   dialog.append(b)
  }
 }
 function save(){try{localStorage.setItem(store,JSON.stringify(binds))}catch{}}
 function input(code,down){
  if(dialog.open){
   if(waiting&&down){
    for(const pair of Object.values(binds))if(pair.includes(code))pair[pair.indexOf(code)]=''
    binds[waiting.label][waiting.i]=code;waiting=null;save();draw()
   }
   return
  }
  for(const [label,pair] of Object.entries(binds))if(pair.includes(code)){
   emit(defaults[label][0],down);return true
  }
 }
 for(const type of ['keydown','keyup','pointerdown','pointerup'])window.addEventListener(type,e=>{
  const key=type.startsWith('key'),down=type.endsWith('down')
  if(!key&&e.target.closest?.("[data-hud]"))return
  if(!key&&dialog.open&&!waiting)return
  if(key&&e.code==='Escape')return
  if(key&&['F3','F4'].includes(e.code)){if(!dialog.open&&!e.repeat)emit(e.code,down);e.preventDefault();e.stopImmediatePropagation();return}
  if(key&&e.code==='F2'){
   if(down&&!e.repeat){
    waiting=null
    if(dialog.open)dialog.close()
    else{for(const pair of Object.values(defaults))emit(pair[0],false);draw();dialog.showModal()}
   }
  }else if(!e.repeat){
   if(!input(key?e.code:'Mouse'+e.button,down)&&!key&&!dialog.open)return
  }
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 return {label:action=>binds[action].filter(Boolean).join('/'),poll(dt,pad=Array.from(navigator.getGamepads()).find(Boolean)){
  const current=new Set()
  pad?.buttons.forEach((b,i)=>{if(b.pressed)current.add('B'+i)})
  pad?.axes.forEach((v,i)=>{if(Math.abs(v)>.55)current.add('A'+i+(v>0?'+':'-'))})
  for(const c of previous)if(!current.has(c))input(c,false)
  for(const c of current)if(!previous.has(c))input(c,true)
  previous=current
  if(pad&&!dialog.open)look(...[2,3].map(i=>Math.abs(pad.axes[i])>.16?pad.axes[i]*dt*2:0))
 }}
}
