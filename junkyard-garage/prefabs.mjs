import {Matrix4, Quaternion, Vector3, Euler} from '../src/package/build/three.module.js'

// A prefab retains local transforms. Each placement gets independent object IDs.
export function prefab(rows,root){
 const selected=rows.filter(o=>o.id===root||o.id.startsWith(root+'/'))
 if(!selected.length)throw Error('Missing prefab '+root)
 return function place(id,origin=[0,0,0]){
  const world=new Map(),objects=[]
  for(const item of selected){
   const base=item.id===root, [x,y,z,w]=item.q
   const matrix=new Matrix4().compose(base?new Vector3(...origin):new Vector3(item.p[0],item.p[1],-item.p[2]),
    new Quaternion(-x,-y,z,w).normalize(),new Vector3(...item.s))
   if(!base)matrix.premultiply(world.get(item.parent))
   world.set(item.id,matrix)
   const p=new Vector3(),q=new Quaternion(),s=new Vector3()
   matrix.decompose(p,q,s)
   const name=id+item.id.slice(root.length),r=new Euler().setFromQuaternion(q)
   const shape=item.id.split('/').pop().split('.')[0]
   objects.push({name,source:item.id,p:p.toArray(),r:[r.x,r.y,r.z].map(v=>v*180/Math.PI),
    s:s.toArray(),shape:shape==='Cube'?'Box':shape,role:'Decor',color:item.color||'#71828a',spin:0,range:0})
  }
  return objects
 }
}
