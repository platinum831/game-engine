const {tasks,launch}=require('./roadmap-runner.cjs')
const fs=require('node:fs'),path=require('node:path')
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function runAgent(token){
 const dir=path.join(require('node:os').homedir(),'Documents','Relay Private')
 const secure=await require('./relay-channel.cjs')(fs.readFileSync(path.join(dir,'Relay.key'),'utf8').trim())
 const send=async msg=>{
  const res=await fetch('https://relay-engine-roadmap.spunkypiece8.chatgpt.site/api/worker',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),
   headers:{'OAI-Sites-Authorization':'Bearer '+token,'X-Relay':'pc','Content-Type':'application/json'},
   body:JSON.stringify(msg)
  })
  if(!res.ok)throw Error(String(res.status))
  return res.json()
 }
 try{
  if(!(await send({action:'check',fingerprint:secure.fingerprint})).encrypted)throw Error()
  console.log('Relay connected')
 }catch(e){console.log('Connection failed',/^\d+$/.test(e.message)?e.message:'network');return}
 for(;;){
  try{
   const job=await send({action:'claim',v:1})
   if(job.id){
    try{
     if(!/^[0-9a-f-]{36}$/.test(job.id))throw Error()
     const command=await secure.open('task/'+job.id,job.box)
     if(Math.abs(Date.now()-command.created)>86400000||!Number.isFinite(command.created))throw Error()
     fs.writeFileSync(path.join(dir,job.id+'.used'),'',{flag:'wx'})
     job.task=command.task
    }catch{
     await send({action:'update',id:job.id,done:true,box:await secure.seal('status/'+job.id+'/true',{text:'Request rejected. Check pairing or submit a fresh task.'})})
     continue
    }
    const names=tasks(fs.readFileSync(path.join(__dirname,'ROADMAP.md'),'utf8')).get(job.task)
    const state={action:'update',id:job.id,text:'Reviewing roadmap',events:0,total:names?.length,done:false}
    if(!names){state.done=true;state.text='This section is already complete or unavailable. Refresh the page.'}
    else{
     const report=message=>{
      const i=names.findIndex(n=>message.includes('Working on '+n))
      if(i>=0){state.index=i+1;state.feature=names[i]}
      state.text=message;state.events++
     }
     if(names.length===1)state.feature=names[0]
     launch('Implement these Relay features in order for '+job.task+': '+JSON.stringify(names)+'. Before each item send a progress message saying Working on followed by a space and its exact name. Test each item, update both roadmaps following AGENTS.md, and publish verified changes to platinum831/game-engine main if authorized access is available. Preserve unrelated edits, leave Junkyard Garage and deferred items alone. Report blockers and outcomes. Do not expose credentials or private data in progress messages.',report,(code,answer)=>{
      state.done=true;state.text=(code===0?'Task ended. ':'Task failed. ')+(answer||state.text)
     })
    }
    for(;;){
     const snapshot={id:job.id,done:state.done,action:'update'}
     snapshot.box=await secure.seal('status/'+job.id+'/'+snapshot.done,{...state,text:state.text.slice(-4000)})
     try{await send(snapshot);if(snapshot.done)break}
     catch(e){if(e.message==='409'&&state.done)break}
     await sleep(3000)
    }
   }
  }catch{}
  await sleep(9000)
 }
}
if(require.main===module){
 if(!process.stdin.isTTY)throw Error('A protected input terminal is required')
 process.stdin.setRawMode(true)
 process.stdin.setEncoding('utf8')
 let input=''
 console.log('Ready for hidden credential')
 process.stdin.on('data',s=>{
  input+=s
  if(!/[\r\n]/.test(input))return
  process.stdin.pause()
  process.stdin.removeAllListeners('data')
  process.stdin.setRawMode(false)
  runAgent(input.trim())
  input=''
 })
}
