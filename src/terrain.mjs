
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function index(x,z,scale){
 const i=Math.round(128+x*scale),j=Math.round(128+z*scale)
 return i<0||j<0||i>256||j>256?-1:i+257*j
}
export function mudDepth(g,k,cut,weather){
 if(k<0||g.soil!=='Mud')return 0
 const moisture=weather==='Rain'?1:.72
 return clamp(g.depth*moisture+cut*.55,0,1.5)
}
export function mudGrip(depth){return 1/(1+1.6*depth)}
export function controls(parent,g,input){
 // terrain fields
}
