
// Equivalent semi-elliptical pack. The helper leaf engages progressively in compression.
export function springFactor(e,length,rest){
 if(e.springKind==='Leaf'){
  const bend=Math.max(0,1-length/rest)
  return (e.leaves??4)/4*(1+Math.min(1.5,Math.max(0,bend-.08)*5))
 }
 return 1
}
