// Rigid articulated pieces share a bone hierarchy, separate from the collision capsule.
export function mechanic(T,scene){
 const root=new T.Bone(),parts=[]
 scene.add(root)
 function joint(parent,x,y,z){
  const bone=new T.Bone()
  bone.position.set(x,y,z);parent.add(bone);parts.push(bone)
  return bone
 }
 function block(bone,color,x,y,z,w,h,d){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  mesh.castShadow=true;mesh.position.set(x,y,z);bone.add(mesh)
 }
 const denim=0x244058,boot=0x252532,tan=0xc28b63,orange=0xde752c
 const chest=joint(root,0,.83,0),head=joint(chest,0,.7,0)
 block(chest,denim,0,.28,0,.47,.61,.29)
 block(chest,boot,0,.08,0,.49,.09,.31)
 block(chest,orange,0,.44,0,.485,.085,.31)
 block(head,tan,0,.04,0,.28,.32,.28)
 block(head,boot,0,.06,.1,.3,.26,.12)
 block(head,orange,0,.2,0,.32,.1,.32)
 block(head,orange,0,.16,-.18,.31,.04,.14)
 const sides=[-1,1].map(sign=>{
  const leg=joint(root,sign*.13,.84,0),knee=joint(leg,0,-.39,0)
  const arm=joint(chest,sign*.31,.51,0),elbow=joint(arm,0,-.32,0)
  block(leg,denim,0,-.19,0,.205,.41,.25)
  block(knee,denim,0,-.18,0,.19,.37,.22)
  block(knee,boot,0,-.37,-.05,.21,.16,.34)
  block(arm,orange,0,-.15,0,.15,.34,.2)
  block(elbow,denim,0,-.13,0,.14,.29,.17)
  block(elbow,boot,0,-.31,0,.15,.15,.18)
  return {sign,leg,knee,arm,elbow}
 })
 const skeleton=new T.Skeleton([root,...parts])
 let phase=0,stride=0
 function pose(p,yaw,dt,visible){
  const distance=Math.hypot(p.x-root.position.x,p.z-root.position.z)
  stride=T.MathUtils.damp(stride,Math.min(1,distance/Math.max(.001,dt*3)),14,dt)
  phase+=Math.min(distance,.4)*4
  root.visible=visible;root.position.copy(p);root.position.y-=.9
  root.rotation.y=yaw
  chest.position.y=.83+Math.abs(Math.sin(phase))*.035*stride
  chest.rotation.y=Math.sin(phase)*.11*stride
  head.rotation.y=-chest.rotation.y
  for(const {sign,leg,knee,arm,elbow} of sides){
   leg.rotation.x=sign*Math.sin(phase)*.58*stride
   knee.rotation.x=-Math.max(0,sign*Math.cos(phase))*.65*stride
   arm.rotation.x=-leg.rotation.x*.78
   elbow.rotation.x=.18+.22*stride
  }
 }
 return {pose,root,skeleton}
}
