const maps={normalMap:'Normal · RGB',roughnessMap:'Roughness · green',metalnessMap:'Metalness · blue',aoMap:'Occlusion · red',emissiveMap:'Emission · RGB'}
const image=/^data:image\/(png|jpeg|webp);base64,/
export function mapInputs(parent,o,refresh){
 for(const [key,title] of Object.entries(maps)){
  const row=document.createElement('label')
  row.textContent=title
  const file=document.createElement('input')
  file.type='file';file.accept='image/png,image/jpeg,image/webp';file.dataset.map=key
  file.onchange=async()=>{
   const data=file.files[0]
   if(!data)return
   if(data.size>8000000)return alert('Use an image under 8 MB')
   const reader=new FileReader()
   reader.onload=async()=>{
    const img=new Image()
    try{
     if(!image.test(reader.result))throw Error()
     img.src=reader.result;await img.decode()
     if(Math.max(img.width,img.height)>4096)throw Error()
     o[key]=reader.result
     if(key==='metalnessMap'&&!o.metal)o.metal=1
     if(key==='emissiveMap'&&!o.glow)o.glow=1
     refresh()
    }catch{alert('Choose a valid PNG, JPEG or WebP up to 4096 px')}
   }
   reader.readAsDataURL(data)
  }
  row.append(file);parent.append(row)
  if(o[key]){
   const clear=document.createElement('button')
   clear.textContent='Remove '+title.split(' ·')[0]
   clear.onclick=()=>{delete o[key];refresh()}
   parent.append(clear)
  }
 }
}
export function textures(T,o){
 const result={}
 for(const key of Object.keys(maps)){
  if(!image.test(o[key]))continue
  const t=new T.TextureLoader().load(o[key])
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(o.repeat||1,o.repeat||1)
  if(key==='emissiveMap')t.colorSpace=T.SRGBColorSpace
  if(o.model)t.flipY=false
  t.userData.relayMap=true
  result[key]=t
 }
 return result
}
export function bind(mat,o,slots){
 Object.assign(mat,slots)
 if(mat.normalScale)mat.normalScale.setScalar(o.normalStrength??1)
 if(mat.aoMap)mat.aoMapIntensity=o.occlusion??1
 if(mat.emissive&&o.emitColor)mat.emissive.set(o.emitColor)
 mat.needsUpdate=true
 return mat
}
export function release(root){
 const owned=new Set()
 root.traverse(node=>{
  for(const m of [node.material].flat())if(m?.userData.relay){
   for(const k of [...Object.keys(maps),'map'])if(m[k]?.userData.relayMap)owned.add(m[k])
   if(!root.isMesh)m.dispose()
  }
 })
 for(const t of owned)t.dispose()
}
