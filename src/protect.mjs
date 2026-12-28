const utf=new TextEncoder()
function encode(bytes){
 let result=''
 for(let i=0;i<bytes.length;i+=24576)result+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
 return result
}
export async function protect(html,password){
 if(password.length<12)throw Error('Use at least 12 characters.')
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const raw=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt'])
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,utf.encode(html))
 return `<!doctype html><html><meta charset=utf-8><meta name="relay-protected" content="1">
<title>Unlock Relay game</title>
<style>body{background:#10171f;color:white;font:16px system-ui;display:grid;place-items:center;min-height:95vh}input,button{padding:12px;border:0;border-radius:6px;font:inherit}button{background:#80efcb}p{color:#ffbd83}</style>
<form><h1>Unlock game</h1><input type=password autocomplete=off required placeholder="Game password" aria-label="Game password"><button>Play</button><p role=alert></p></form>
<script>
const payload="${encode(new Uint8Array(data))}"
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const [field,button]=e.target.elements
 button.disabled=true
 const bytes=new TextEncoder().encode(field.value)
 field.value=''
 try{
  const k=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode('${encode(salt)}'),iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt'])
  const page=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode('${encode(iv)}')},key,decode(payload))
  document.open();document.write(new TextDecoder().decode(page));document.close()
 }catch{
  document.querySelector('p').textContent='Wrong password or damaged game.'
  button.disabled=false
 }
}
</script></html>`
}
export function addProtectedExport(button,render,save){
 const launch=document.createElement('button')
 launch.textContent='Protected export';launch.id='protectedExport';button.after(launch)
 const dialog=document.createElement('dialog')
 dialog.innerHTML='<form><h2>Protect exported game</h2><p>Use a unique passphrase. Lost passwords cannot be recovered.</p><input type=password required minlength=12 autocomplete=new-password placeholder="12+ characters"><input required type=password autocomplete=new-password placeholder="Repeat password"><button>Encrypt and download</button><button type=button>Cancel</button><p role=alert></p></form>'
 document.body.append(dialog)
 const form=dialog.querySelector('form'),[first,repeat,submit,cancel]=form.elements
 launch.onclick=()=>dialog.showModal()
 cancel.onclick=()=>dialog.close()
 dialog.onclose=()=>{form.reset();dialog.querySelector('[role=alert]').textContent=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  submit.disabled=true
  try{
   if(first.value!==repeat.value)throw Error('Passwords must match.')
   const html=render()
   if(html){save(await protect(html,first.value),'html');dialog.close()}
  }catch(err){dialog.querySelector('[role=alert]').textContent=err.message}
  finally{submit.disabled=false}
 }
}
