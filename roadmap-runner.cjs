// Owner-only loopback launcher. The public HTML has no execution credentials.
const http = require('node:http')
const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {randomBytes} = require('node:crypto')
const {createInterface} = require('node:readline')
const path = require('node:path')

function tasks(md) {
  const jobs = new Map()
  let phase
  for (const line of md.split(/\r?\n/)) {
    const title = line.match(/<strong>(\d+) · /)
    if (title) phase = Number(title[1])
    const match = line.match(/^\| ([^|]+) \| ([^|]+) \| (?:🟡 Partial|🔵 Planned) \|$/)
    if (!match || !phase || phase === 12) continue
    const [,name,group] = match
    const section = phase + '/' + group
    if (!jobs.has(section)) jobs.set(section, [])
    jobs.get(section).push(name)
    jobs.set(section + '/' + name, [name])
  }
  return jobs
}

function activity(e) {
  if(e.type==='thread.started') return 'Connected to Codex'
  if(e.type==='turn.started') return 'Reviewing the section'
  if(e.type==='turn.failed'||e.type==='error') return e.error?.message||e.message||'Codex reported an error'
  const item=e.item
  if(!item) return ''
  const done=e.type==='item.completed'
  if(item.type==='agent_message') return item.text
  if(item.type==='command_execution') return done ?
    (item.exit_code ? 'Command exited with code '+item.exit_code : 'Command completed') : 'Running a project command'
  if(item.type==='file_change') return done?'Updated project files':'Editing project files'
  if(item.type==='mcp_tool_call') return (done?'Finished ':'Using ')+(item.tool||'a tool')
  return ''
}

function launch(prompt, report, finish) {
  const child = spawn('codex.exe',['exec','--sandbox','workspace-write','--json','-'],
    {cwd:__dirname,windowsHide:true,stdio:['pipe','pipe','inherit']})
  child.stdin.on('error',err=>report('Could not submit task: '+err.message))
  child.stdin.end(prompt)
  let answer = ''
  createInterface({input:child.stdout}).on('line', line=>{
    let e
    try { e=JSON.parse(line) } catch { return }
    if (e.type==='item.completed' && e.item?.type==='agent_message') answer=e.item.text
    const message=activity(e)
    if(message)report(message)
  })
  child.on('error',err=>report(err.message))
  child.on('close',code=>finish(code,answer))
}

function start(run=launch, ready) {
  const token=randomBytes(32).toString('hex')
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
  let origin, state={busy:false,text:'Ready. Choose a feature or a whole section.'}
  const server=http.createServer((req,res)=>{
    const send=(code,body='',type='text/plain')=>{
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"})
      res.end(body)
    }
    if ('http://'+req.headers.host!==origin) return send(403)
    if (req.method==='GET' && req.url==='/') return send(200,read('roadmap.html'),'text/html')
    if (req.method!=='POST'||req.headers.origin!==origin||req.headers.authorization!=='Bearer '+token) return send(403)
    if (req.url==='/status') return send(200,JSON.stringify(state),'application/json')
    if (req.url==='/roadmap') return send(200,read('ROADMAP.md'))
    if (req.url!=='/start') return send(404)
    let body=''
    req.setEncoding('utf8')
    req.on('data',s=>{body+=s;if(body.length>2048)req.destroy()})
    req.on('end',()=>{
      if (state.busy) return send(409,'Another task is running.')
      const names=tasks(read('ROADMAP.md')).get(body)
      if (!names) return send(400,'Unavailable task. Reload the roadmap.')
      const label='Relay phase '+body
      const [phase,group]=body.split('/')
      state={busy:true,text:label+' — starting Codex',started:Date.now(),events:0,
        phase:Number(phase),group,feature:names.length===1?names[0]:'',total:names.length}
      run('Work in platinum831/game-engine. Implement only these unfinished Relay engine items in '+label+': '+JSON.stringify(names)+'. Work through the items in order. Before starting each one, send a progress message on its own line saying Working on followed by a space and the exact item name. Follow AGENTS.md. Test each feature, regenerate and check both roadmaps, then commit and publish each tested feature to GitHub main if authorized access is available. Preserve unrelated changes and leave Junkyard Garage, multiplayer and mobile exports alone. Report results and any blockers. Never mark unverified work available.',
        message=>{
          const current=names.find(name=>message.includes('Working on '+name))
          if(current){state.feature=current;state.index=names.indexOf(current)+1}
          state.events++;state.text=label+'\n'+message
        },
        (code,answer)=>{state={busy:false,text:label+(code===0?' — task ended':' — failed, check launcher')+'\n'+(code===0&&answer?answer:state.text)}})
      send(202,'Task started')
    })
  })
  server.listen(0,'127.0.0.1',()=>{
    origin='http://127.0.0.1:'+server.address().port
    const url=origin+'/#owner='+token
    if (ready) return ready(url)
    console.log('Relay roadmap is running. Keep this window open. Do not share the private link.\n'+url)
    const edge=['ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA']
      .map(key=>path.join(process.env[key]||'','Microsoft','Edge','Application','msedge.exe'))
      .find(file=>path.isAbsolute(file)&&fs.existsSync(file))
    const fallback=()=>spawn('explorer.exe',[url],{windowsHide:true})
    if(!edge) return fallback()
    const window=spawn(edge,[url],{detached:true,stdio:'ignore'})
    window.once('error',fallback)
    window.unref()
  })
  return server
}
if(require.main===module) start()
module.exports={start,tasks,activity,launch}
