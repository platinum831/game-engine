import {prefab} from './prefabs.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'

export function convert(rows){
 const unsupported=[],objects=[],collisions=[]
 const instances=prefab(rows,'jg.bay01')('bay')
 rows.forEach((row,i)=>{
  const o=instances[i]
  const warn=(component,reason)=>unsupported.push({source:row.id,component,reason})
  for(const type of row.components){
   switch(type){
    case 'Transform': case 'MeshFilter': break
    case 'MeshRenderer':
     if(['Box','Cylinder','Sphere'].includes(o.shape))objects.push(o)
     else warn(type,'Custom mesh requires a local asset')
     break
    case 'BoxCollider':
     if(!row.size||!row.center||row.center.some(Boolean)||o.r.some(v=>Math.abs(v)>.001)){
      warn(type,'Missing, offset or rotated box')
      break
     }
     collisions.push({...o,name:o.name+'/collision',shape:'Box',role:'Solid',
      s:o.s.map((v,j)=>Math.abs(v*row.size[j]))})
     break
    default: warn(type,type.endsWith('Collider')?'Unsupported collider':'No Relay component binding')
   }
  }
 })
 return {objects,collisions,unsupported}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=convert(JSON.parse(fs.readFileSync(new URL('bay.json',import.meta.url))))
 fs.mkdirSync('out',{recursive:true})
 fs.writeFileSync('out/bay-report.json',JSON.stringify(result.unsupported,null,2))
 console.log(result.objects.length,'visuals,',result.collisions.length,'boxes,',result.unsupported.length,'warnings in out/bay-report.json')
}
