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

export function preview(T,parent,o,dialog){
 const host=document.createElement('section')
 host.innerHTML='<h3>Material Lab</h3><label>Light angle<input id="lightAngle" type="range" min="-180" max="180" value="40"></label><button id="sampleShape">Show cube</button>'
 parent.prepend(host)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setSize(320,200,false)
 const canvas=renderer.domElement
 canvas.id='surfacePreview'
 canvas.style.cssText='display:block;position:static;width:100%;height:auto;max-width:360px;background:#17222b'
 host.prepend(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1.6,.1,20)
 scene.background=new T.Color(0x192530);camera.position.z=3.8
 const sphere=new T.SphereGeometry(1,48,32),cube=new T.BoxGeometry(1.45,1.45,1.45)
 const mat=new T.MeshStandardMaterial(),sample=new T.Mesh(sphere,mat)
 sample.rotation.set(.25,.53,0)
 const key=new T.DirectionalLight(0xffecd2,3),rim=new T.DirectionalLight(0x87baff,2)
 rim.position.set(-2,2,-1)
 scene.add(sample,key,rim,new T.HemisphereLight(0xdcefff,0x49342a,.7))
 const angle=host.querySelector('input'),shape=host.querySelector('button')
 let dirty=true,last,slots={},frame,closed=false
 shape.onclick=()=>{
  sample.geometry=sample.geometry===sphere?cube:sphere
  shape.textContent=sample.geometry===sphere?'Show cube':'Show sphere'
  dirty=true
 }
 function disposeMaps(){for(const map of Object.values(slots))map.dispose()}
 function close(){
  if(closed)return
  closed=true;cancelAnimationFrame(frame)
  dialog.removeEventListener('close',close)
  disposeMaps();mat.dispose();sphere.dispose();cube.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 dialog.addEventListener('close',close)
 function draw(){
  if(closed||!host.isConnected||!dialog.open)return close()
  if(last!==o.tex||!mat.userData.initialized){
   disposeMaps();slots=textures(T,o);last=o.tex
   if(o.tex){
    slots.map=new T.TextureLoader().load(o.tex)
    slots.map.colorSpace=T.SRGBColorSpace
    slots.map.wrapS=slots.map.wrapT=T.RepeatWrapping
   }
   mat.map=null;mat.userData.initialized=true;dirty=true
  }
  const stamp=[angle.value,o.color,o.alpha,o.metal,o.rough,o.glow,o.emitColor,o.normalStrength,o.occlusion,o.repeat,...Object.values(slots).map(t=>t.version)].join(',')
  if(stamp!==host.dataset.state||dirty){
   for(const t of Object.values(slots))t.repeat.set(o.repeat,o.repeat)
   mat.color.set(o.tex?0xffffff:o.color);mat.opacity=o.alpha;mat.transparent=o.alpha<1
   mat.roughness=o.rough;mat.metalness=o.metal;mat.emissiveIntensity=o.glow
   bind(mat,o,slots)
   const a=+angle.value*Math.PI/180
   key.position.set(Math.sin(a),.55,Math.cos(a))
   renderer.render(scene,camera)
   host.dataset.state=stamp;dirty=false
  }
  frame=requestAnimationFrame(draw)
 }
 draw()
}

// Share a local environment capture across reflective objects, centered on the nearest.
export function reflections(T,objects,meshes){
 const targets=[]
 for(const [i,o] of objects.entries()){
  if(o.reflections!=='Live')continue
  const materials=new Set()
  meshes[i].traverse(m=>{
   if(m.isMesh)for(const mat of [m.material].flat())if(mat.isMeshStandardMaterial)materials.add(mat)
  })
  if(materials.size)targets.push({object:meshes[i],materials,intensity:o.reflectionGain??1})
 }
 if(!targets.length)return null
 const buffer=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.08,250,buffer),center=new T.Vector3()
 let last=-Infinity,count=0
 return {
  update(renderer,scene,camera,time){
   if(time-last<100)return
   let owner,distance=Infinity
   for(const target of targets){
    if(!target.object.visible)continue
    const d=target.object.getWorldPosition(center).distanceToSquared(camera.position)
    if(d<distance){distance=d;owner=target.object}
   }
   if(!owner)return
   last=time
   owner.getWorldPosition(probe.position)
   owner.visible=false
   const background=scene.background
   // Avoid sampling the active render target while capturing other reflective surfaces.
   for(const t of targets)for(const m of t.materials)m.envMap=null
   try{
    probe.update(renderer,scene)
    renderer.domElement.dataset.reflectionFrames=String(++count)
   }finally{
    owner.visible=true;scene.background=background
    for(const t of targets)for(const m of t.materials){
     m.envMap=buffer.texture;m.envMapIntensity=t.intensity
     if(count===1)m.needsUpdate=true
    }
   }
  },
  dispose(){buffer.dispose()}
 }
}
