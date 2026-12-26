import fs from 'node:fs'
import {registerHooks} from 'node:module'
import {Box3,LoadingManager} from '../src/package/build/three.module.js'

export function material(row,image){
 const result={color:row.color||'#71828a',rough:1-(row.smoothness??.32),metal:row.metallic??0,
  alpha:row.opacity??1,glow:0,repeat:row.repeat??1}
 if(image){
  const type=image.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':
   image.readUInt16BE(0)===0xffd8?'jpeg':null
  if(!type)throw Error('Expected PNG or JPEG')
  result.tex='data:image/'+type+';base64,'+image.toString('base64')
 }
 return result
}

export async function checkModel(bytes){
 if(bytes.length<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||
    bytes.readUInt32LE(8)!==bytes.length||bytes.toString('ascii',16,20)!=='JSON')throw Error('Invalid GLB')
 const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 if([...(json.buffers||[]),...(json.images||[])].some(b=>b.uri&&!b.uri.startsWith('data:')))throw Error('External asset')
 const hooks=registerHooks({resolve(id,ctx,next){
  return id==='three'?{shortCircuit:true,url:new URL('../src/package/build/three.module.js',import.meta.url).href}:next(id,ctx)
 }})
 try{
  const {GLTFLoader}=await import('../src/package/examples/jsm/loaders/GLTFLoader.js')
  const manager=new LoadingManager().setURLModifier(url=>{
   if(!/^(blob:|data:)/.test(url))throw Error('External asset')
   return url
  })
  // Validate geometry headlessly. WebView2 decodes embedded materials at startup.
  const clean={...json,images:[],textures:[],materials:[]}
  for(const mesh of clean.meshes||[])for(const primitive of mesh.primitives)delete primitive.material
  const binary=28+bytes.readUInt32LE(12)
  if(clean.buffers?.length&&!clean.buffers[0].uri){
   if(bytes.toString('ascii',binary-4,binary)!=='BIN\0'||bytes.length-binary<clean.buffers[0].byteLength)throw Error('Missing binary data')
   clean.buffers[0].uri='data:application/octet-stream;base64,'+bytes.subarray(binary).toString('base64')
  }
  globalThis.ProgressEvent??=class extends Event{}
  const {scene}=await new GLTFLoader(manager).parseAsync(JSON.stringify(clean),'')
  const bounds=new Box3().setFromObject(scene)
  if(bounds.isEmpty()||!Number.isFinite(bounds.min.length()+bounds.max.length())||!bounds.min.distanceTo(bounds.max))throw Error('Empty model')
  return 'data:model/gltf-binary;base64,'+bytes.toString('base64')
 }finally{hooks.deregister()}
}

export async function localAssets(rows,objects,manifest){
 const visuals=new Map(objects.map(o=>[o.source,o]))
 for(const row of rows){
  const asset=manifest[row.id]||{}
  const o=visuals.get(row.id)
  if(!o)continue
  if(asset.model)o.model=await checkModel(fs.readFileSync(asset.model))
  if(!o.model||asset.texture)Object.assign(o,material({...row,...asset},asset.texture&&fs.readFileSync(asset.texture)))
 }
}

import {prefab} from './prefabs.mjs'
export async function decorate(rows,objects,manifest){
 const all=prefab(rows,'jg.bay01')('bay')
 for(const [id,asset] of Object.entries(manifest)){
  const source=all.find(o=>o.source===id)
  if(!source)throw Error('Unknown ID '+id)
  if(asset.model&&!objects.some(o=>o.source===id))objects.push({...source,shape:'Box'})
 }
 await localAssets(rows,objects,manifest)
}
