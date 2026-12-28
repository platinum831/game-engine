// Scene-authored controls and per-play state. No DOM from project strings.
function node(parent,tag,text=''){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
function button(parent,text,fn){
 const b=node(parent,'button',text)
 b.onclick=fn
 return b
}
function field(parent,obj,key,label,options){
 const wrap=node(parent,'label',label)
 const input=node(wrap,Array.isArray(options)?'select':'input')
 if(Array.isArray(options))for(const value of options)input.add(new Option(value,value))
 else input.type=options||'text'
 input.value=obj[key]
 if(input.type==='number'){input.min=0;input.max=9999999}
 input.oninput=()=>obj[key]=input.type==='number'?Math.max(0,Math.min(9999999,Math.floor(+input.value))):input.value
 return input
}
function rows(parent,list,title,defaults,draw){
 const box=node(parent,'div')
 button(parent,'Add '+title,()=>{list.push({...defaults});render()})
 function render(){
  box.replaceChildren()
  list.forEach((item,i)=>{
   const row=node(box,'fieldset')
   draw(row,item,i)
   button(row,'Remove',()=>{list.splice(i,1);render()})
  })
 }
 render()
}
function place(el,w){
 Object.assign(el.style,{position:'absolute',left:w.x+'%',top:w.y+'%',color:w.color,width:'22%',height:'12%',overflow:'hidden',background:'#182433ea',borderRadius:'7px',display:'grid',placeItems:'center'})
}
function designer(root,c){
 const board=node(root,'div')
 board.className='gpBoard'
 node(root,'p','Drag controls on the preview. Positions scale with the game window.')
 const list=c.widgets??=[]
 function preview(){
  board.replaceChildren()
  for(const w of list){
   const el=node(board,'div',w.caption+' · '+w.kind)
   place(el,w)
   el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId)
    const x=w.x,y=w.y
    el.onpointermove=m=>{
     w.x=Math.max(0,Math.min(78,x+100*(m.clientX-e.clientX)/board.clientWidth))
     w.y=Math.max(0,Math.min(88,y+100*(m.clientY-e.clientY)/board.clientHeight))
     place(el,w)
    }
   }
   el.onlostpointercapture=()=>el.onpointermove=null
  }
 }
 rows(root,list,'control',{caption:'Points',kind:'Score',color:'#83f3d0',x:5,y:15},(r,w)=>{
  field(r,w,'caption','Caption')
  field(r,w,'kind','Binding',['Label','Score','Time','Restart'])
  field(r,w,'color','Ink','color')
 })
 root.oninput=preview
 root.onclick=preview
 preview()
}
const panels={'UI designer':designer}
const systems=[]
export function gameplay(api){
 const dialog=node(document.body,'dialog')
 dialog.className='gpPanel'
 dialog.onkeydown=e=>e.stopPropagation()
 const layer=node(document.body,'div')
 layer.className='gpLayer'
 document.getElementById('gameplay').onclick=()=>{
  const draft=structuredClone(api.project().gameplay||{})
  dialog.replaceChildren()
  const bar=node(dialog,'div')
  const body=node(dialog,'div')
  function select(name){
   body.replaceChildren()
   body.onclick=body.oninput=null
   for(const tab of bar.children)tab.setAttribute('aria-pressed',tab.textContent===name)
   panels[name](body,draft)
  }
  for(const name in panels)button(bar,name,()=>select(name))
  select('UI designer')
  button(dialog,'Apply gameplay',()=>{api.commit(draft);dialog.close()})
  button(dialog,'Cancel',()=>dialog.close())
  dialog.showModal()
 }
 let updates=[]
 function stop(){
  updates=[]
  layer.replaceChildren()
  dialog.close()
 }
 function begin(){
  stop()
  const c=api.project().gameplay
  if(!c)return
  const state={}
  const dock=node(layer,'div')
  dock.className='gpDock'
  function open(draw){
   dialog.replaceChildren()
   draw(dialog)
   button(dialog,'Resume',()=>dialog.close())
   if(!dialog.open)dialog.showModal()
  }
  for(const w of c.widgets||[]){
   const el=w.kind==='Restart'?button(layer,w.caption,api.restart):node(layer,'div',w.caption)
   place(el,w)
   if(['Score','Time'].includes(w.kind))updates.push(()=>{
    const value=w.caption+' '+Math.floor(w.kind==='Score'?api.score:api.time)
    if(el.textContent!==value)el.textContent=value
   })
  }
  for(const setup of systems)setup({api,c,state,dock,open,dialog,updates})
 }
 return {begin,stop,get paused(){return dialog.open},tick(){for(const update of updates)update()}}
}

panels['Main menu']=(root,c)=>{
 const m=c.menu??={title:'New adventure',subtitle:'',start:'Begin',accent:'#80eacc'}
 field(root,m,'title','Title')
 field(root,m,'subtitle','Subtitle')
 field(root,m,'start','Play button')
 field(root,m,'accent','Accent','color')
 button(root,'Disable menu',()=>{delete c.menu;root.replaceChildren()})
}
systems.push(({c,dialog})=>{
 if(!c.menu)return
 const m=c.menu
 dialog.replaceChildren()
 node(dialog,'h1',m.title).style.color=m.accent
 node(dialog,'p',m.subtitle)
 button(dialog,m.start||'Start',()=>dialog.close())
 dialog.showModal()
})

panels.Missions=(root,c)=>{
 node(root,'p','Objectives with the same mission name run in order. All missions start together.')
 rows(root,c.goals??=[],'objective',{mission:'Training',name:'Hold out',metric:'Seconds',item:'Fuel',target:10,reward:5},(r,o)=>{
  field(r,o,'mission','Mission')
  field(r,o,'name','Objective')
  field(r,o,'metric','Measure',['Seconds','Score','Inventory'])
  field(r,o,'item','Inventory item')
  field(r,o,'target','Target','number')
  field(r,o,'reward','Reward points','number')
 })
}
function measure(api,o){
 return Math.floor(o.metric==='Seconds'?api.time:o.metric==='Score'?api.score:api.count(o.item))
}
systems.push(({api,c,state,dock,open,updates})=>{
 if(!c.goals?.length)return
 state.done=[]
 const journal=button(dock,'Missions',()=>open(root=>{
  for(const [i,o] of c.goals.entries())node(root,'p',o.mission+' / '+o.name+' · '+(state.done.includes(i)?'Complete':measure(api,o)+' / '+o.target+' '+(o.metric==='Inventory'?o.item:o.metric)))
 }))
 updates.push(()=>{
  const blocked=new Set()
  c.goals.forEach((o,i)=>{
   if(state.done.includes(i)||blocked.has(o.mission))return
   if(measure(api,o)<o.target){blocked.add(o.mission);return}
   state.done.push(i)
   api.award(o.reward)
  })
  const title='Missions '+state.done.length+'/'+c.goals.length
  if(journal.textContent!==title)journal.textContent=title
 })
})

panels.Dialogue=(root,c)=>{
 node(root,'p','Start at line 1. Enter a destination line number for each choice, or 0 to finish.')
 rows(root,c.dialogue??=[],'line',{speaker:'Guide',text:'Ready?',a:'Yes',next:0,b:'',other:0},(r,o,i)=>{
  node(r,'legend','Line '+(i+1))
  field(r,o,'speaker','Speaker')
  field(r,o,'text','Line')
  field(r,o,'a','Choice A')
  field(r,o,'next','A goes to','number')
  field(r,o,'b','Choice B')
  field(r,o,'other','B goes to','number')
 })
}
systems.push(({c,dock,open,dialog})=>{
 if(!c.dialogue?.length)return
 function visit(index){
  const line=c.dialogue[index-1]
  if(!line)return dialog.close()
  open(root=>{
   node(root,'h2',line.speaker)
   node(root,'p',line.text)
   if(line.a)button(root,line.a,()=>visit(line.next))
   if(line.b)button(root,line.b,()=>visit(line.other))
  })
 }
 button(dock,'Talk',()=>visit(1))
})

function wallet(root,c){
 c.credits??=500
 field(root,c,'credits','Starting credits','number')
}
function prices(row,item){
 field(row,item,'name','Name')
 field(row,item,'price','Price','number')
 field(row,item,'resale','Resale','number')
}
panels.Shop=(root,c)=>{
 wallet(root,c)
 rows(root,c.goods??=[],'item',{name:'Fuel',price:20,resale:10},prices)
}
function balance(root,state){node(root,'h2',state.cash+' credits')}
systems.push(({api,c,state,dock,open})=>{
 state.cash=c.credits??500
 if(!c.goods?.length)return
 function shop(root){
  balance(root,state)
  for(const item of c.goods){
   const {name,price}=item
   if(!name.trim()||Object.hasOwn(Object.prototype,name)||name==='prototype')continue
   const row=node(root,'fieldset')
   const count=api.count(name),value=Math.min(price,item.resale)
   node(row,'strong',name+' × '+count)
   button(row,'Buy '+price,()=>{
    api.give(name,1)
    state.cash-=price
    open(shop)
   }).disabled=state.cash<price
   button(row,'Sell '+value,()=>{
    api.give(name,-1)
    state.cash+=value
    open(shop)
   }).disabled=count<1
  }
 }
 button(dock,'Shop',()=>open(shop))
})

panels.Vehicles=(root,c)=>{
 wallet(root,c)
 node(root,'p','Each purchase unlocks a truck variant. Select it to change power in standard truck scenes.')
 rows(root,c.vehicles??=[],'vehicle',{name:'Rally',price:300,resale:200,power:125},(row,v)=>{
  prices(row,v)
  field(row,v,'power','Power %','number')
 })
}
systems.push(({api,c,state,dock,open,updates})=>{
 if(!c.vehicles?.length)return
 state.owned=[]
 state.active=-1
 function garage(root){
  balance(root,state)
  c.vehicles.forEach((v,i)=>{
   const row=node(root,'fieldset')
   node(row,'strong',v.name+' · '+v.power+'%')
   if(!state.owned.includes(i)){
    button(row,'Purchase '+v.price,()=>{
     state.cash-=v.price
     state.owned.push(i)
     open(garage)
    }).disabled=v.price>state.cash
    return
   }
   const value=Math.min(v.price,v.resale)
   button(row,state.active===i?'Selected':'Equip',()=>{state.active=i;open(garage)})
   button(row,'Sell vehicle '+value,()=>{
    if(state.active===i)state.active=-1
    state.owned=state.owned.filter(id=>id!==i)
    state.cash+=value
    open(garage)
   })
  })
 }
 updates.push(()=>api.power(c.vehicles[state.active]?.power??100))
 button(dock,'Garage',()=>open(garage))
})

panels.Repairs=(root,c)=>{
 wallet(root,c)
 const service=c.service??={fee:50}
 field(root,service,'fee','Service cost','number')
 node(root,'p','Standard trucks only. Restore engine and driveline, put out fires and patch flats.')
}
export function serviceTruck(t,state,fee,apply=false){
 if(!t)return 'Requires a standard truck'
 if(t.engine>=1&&t.shaft>=1&&!t.fire&&!t.flat.some(Boolean))return 'No repairs needed'
 if(state.cash<fee)return 'Insufficient credits'
 if(apply){
  state.cash-=fee
  t.engine=t.shaft=1
  t.fire=false
  t.flat.fill(false)
  return 'Service complete'
 }
 return ''
}
systems.push(({api,c,state,dock,open})=>{
 if(!c.service)return
 const fee=c.service.fee
 function service(root){
  balance(root,state)
  const truck=api.truck
  if(truck)node(root,'p','Engine '+Math.round(truck.engine*100)+'% · Shaft '+Math.round(truck.shaft*100)+'% · Flats '+truck.flat.filter(Boolean).length)
  const reason=serviceTruck(truck,state,fee)
  if(reason)node(root,'p',reason)
  else button(root,'Repair for '+fee,()=>{
   const result=serviceTruck(truck,state,fee,true)
   open(r=>{node(r,'p',result);service(r)})
  })
 }
 button(dock,'Service',()=>open(service))
})

function appearance(root,profile){
 field(root,profile,'name','Display name')
 field(root,profile,'color','Outfit','color')
 field(root,profile,'finish','Finish',['Matte','Gloss','Metal'])
}
panels.Character=(root,c)=>{
 node(root,'p','Customize the player primitive. Imported models and trucks retain their materials.')
 appearance(root,c.profile??={name:'Scout',color:'#ff814b',finish:'Matte'})
}
systems.push(({api,c,state,dock,open,updates})=>{
 if(!c.profile)return
 state.profile={...c.profile}
 const badge=button(dock,'Character',()=>open(root=>{
  const draft={...state.profile}
  appearance(root,draft)
  button(root,'Wear',()=>{state.profile=draft;refresh()})
 }))
 let last
 function refresh(){
  if(last===state.profile)return
  last=state.profile
  badge.textContent=last.name||'Character'
  badge.style.color=last.color
  api.dress(last)
 }
 updates.push(refresh)
 refresh()
})

panels.Saves=(root,c)=>{
 c.saveId??=crypto.randomUUID()
 node(root,'p','Three local progress slots enabled. Saves include score, clock, inventory, pickups and gameplay progress. Physics and world geometry stay live.')
 button(root,'Disable saves',()=>{delete c.saveId;root.replaceChildren()})
}
function compatible(template,value){
 if(Array.isArray(template))return Array.isArray(value)&&value.every(Number.isSafeInteger)
 if(typeof template==='object')return !!value&&typeof value==='object'&&
  Object.keys(template).length===Object.keys(value).length&&
  Object.keys(template).every(k=>Object.hasOwn(value,k)&&compatible(template[k],value[k]))
 return typeof template===typeof value&&(typeof value!=='number'||Number.isFinite(value))
}
systems.push(({api,c,state,dock,open})=>{
 if(!c.saveId)return
 const layout=JSON.stringify(c)
 function slots(root){
  node(root,'h2','Local progress')
  const message=node(root,'p')
  for(let slot=1;slot<=3;slot++){
   const key='relay.progress.'+c.saveId+'.'+slot
   const row=node(root,'fieldset')
   node(row,'strong','Slot '+slot)
   button(row,'Save '+slot,()=>{
    try{
     localStorage.setItem(key,JSON.stringify({version:1,layout,state,game:api.snapshot()}))
     message.textContent='Saved slot '+slot
    }catch{message.textContent='Storage unavailable'}
   })
   button(row,'Load '+slot,()=>{
    try{
     const value=localStorage.getItem(key)
     if(!value){message.textContent='Empty slot';return}
     const data=JSON.parse(value)
     if(data.version!==1||layout!==data.layout||!compatible(state,data.state)||!api.restore(data.game))throw Error()
     Object.assign(state,data.state)
     message.textContent='Loaded slot '+slot
    }catch{message.textContent='Unreadable or incompatible save'}
   })
   button(row,'Delete '+slot,()=>{
    try{localStorage.removeItem(key);message.textContent='Cleared slot '+slot}
    catch{message.textContent='Storage unavailable'}
   })
  }
 }
 button(dock,'Saves',()=>open(slots))
})

panels.Progression=(root,c)=>{
 c.levelStep??=100
 field(root,c,'levelStep','XP per level','number')
 rows(root,c.badges??=[],'achievement',{name:'First steps',metric:'Score',target:10,item:'Fuel',xp:100},(row,o)=>{
  field(row,o,'name','Achievement')
  field(row,o,'metric','Requirement',['Score','Seconds','Inventory','Objectives','Vehicles','Credits'])
  field(row,o,'item','Inventory item')
  field(row,o,'target','Threshold','number')
  field(row,o,'xp','XP','number')
 })
}
systems.push(({c,state,api,dock,open,updates})=>{
 if(!c.badges?.length)return
 state.unlocked=[]
 state.xp=0
 const step=Math.max(1,c.levelStep)
 function progress(o){
  if(o.metric==='Objectives')return state.done?.length||0
  if(o.metric==='Vehicles')return state.owned?.length||0
  if(o.metric==='Credits')return state.cash
  return measure(api,o)
 }
 const status=button(dock,'Progress',()=>open(root=>{
  node(root,'h2',state.xp+' XP · '+(step-state.xp%step)+' to next level')
  c.badges.forEach((o,i)=>node(root,'p',o.name+' · '+(state.unlocked.includes(i)?'Unlocked':progress(o)+' / '+o.target+' '+o.metric)+' · '+o.xp+' XP'))
 }))
 updates.push(()=>{
  c.badges.forEach((o,i)=>{
   if(state.unlocked.includes(i)||progress(o)<o.target)return
   state.unlocked.push(i)
   state.xp+=o.xp
  })
  const text='Level '+(1+Math.floor(state.xp/step))
  if(status.textContent!==text)status.textContent=text
 })
})
