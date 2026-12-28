async function channel(secret){
 if(!/^[0-9a-f]{64}$/.test(secret))throw Error('Invalid pairing file')
 const raw=Uint8Array.from(secret.match(/../g),v=>parseInt(v,16))
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
 const bytes=new TextEncoder()
 const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
 const params=(iv,tag)=>({name:'AES-GCM',iv,additionalData:bytes.encode('relay-v1/'+tag)})
 return {
  fingerprint:encode(await crypto.subtle.digest('SHA-256',raw)),
  async seal(tag,value){
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const data=bytes.encode(JSON.stringify(value))
   if(data.length>30000)throw Error('Message too long')
   return encode(iv)+encode(await crypto.subtle.encrypt(params(iv,tag),key,data))
  },
  async open(tag,box){
   const data=Uint8Array.from(atob(box),c=>c.charCodeAt(0))
   const plain=await crypto.subtle.decrypt(params(data.slice(0,12),tag),key,data.slice(12))
   return JSON.parse(new TextDecoder().decode(plain))
  }
 }
}
module.exports=channel
