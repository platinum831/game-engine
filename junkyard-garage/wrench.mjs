export function wrench(T,scene,objects,boxes){
 const tool=new T.Group()
 scene.add(tool)
 tool.position.set(-3.47,1.06,.24)
 function piece(x,z,w,d,color){
  const m=new T.Mesh(new T.BoxGeometry(w,.08,d),new T.MeshStandardMaterial({color,roughness:.32,metalness:.34}))
  m.position.set(x,0,z);m.castShadow=true;tool.add(m)
 }
 piece(0,0,.58,.1,0xff692f)
 piece(.26,0,.09,.25,0xc7dae4)
 for(const side of [-1,1])piece(.34,side*.095,.14,.06,0xc7dae4)
 piece(-.29,0,.14,.15,0xc7dae4)
 const ray=new T.Raycaster(),point=new T.Vector3(),down=new T.Vector3(0,-1,0)
 let held=false,target=false
 function reach(origin,dir,limit){
  ray.set(origin,dir)
  boxes.forEach((box,i)=>{
   if(objects[i].role==='Solid'&&ray.ray.intersectBox(box,point))limit=Math.min(limit,origin.distanceTo(point))
  })
  return limit
 }
 function update(camera,player){
  const eye=player.position.clone();eye.y+=.504
  const dir=camera.getWorldDirection(new T.Vector3())
  const limit=reach(eye,dir,2.6)
  if(held){
   ray.ray.at(Math.max(.15,Math.min(1.25,limit-.44)),tool.position)
   tool.position.y=Math.max(.08,tool.position.y)
  }else{
   const bounds=new T.Box3().setFromObject(tool).expandByScalar(.08)
   target=!!ray.ray.intersectBox(bounds,point)&&point.distanceTo(eye)<=limit
  }
 }
 function interact(){
  if(held){
   tool.position.y-=reach(tool.position,down,tool.position.y)-.055
   held=target=false
  }else if(target)held=true
 }
 return {tool,update,interact,get held(){return held},get action(){return held?'Release wrench':target?'Grab wrench':''}}
}
