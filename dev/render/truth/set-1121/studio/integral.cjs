// Check the unoccluded flat receiver term in lights.glsl independently.
// The numeric reference integrates cos^2 emission times both geometric
// cosines / (pi * range^2) over equal angle and radial increments.
const assert=require('node:assert/strict');
function disk(a,h,d){
  const b=d*d+h*h-a*a,inv=1/Math.hypot(b,2*a*h);
  const uniform=.5*(1-b*inv);
  return .5*(uniform+a*a*h*h*(2*h*h-b)*inv**3);
}
function reference(a,h,d){
  const nr=512,nt=512,dr=a/nr;
  let sum=0;
  for(let i=0;i<nt;i++){
    const x=2*d*Math.cos(2*Math.PI*(i+.5)/nt);
    for(let j=0;j<nr;j++){
      const r=(j+.5)*dr,r2=d*d+h*h+r*r-x*r;
      sum+=r/(r2*r2*r2);
    }
  }
  return 2*h**4*sum*dr/nt;
}
let max=0,count=0;
for(const a of [.715,.76,.79])for(const h of [.08,.35,.56])for(const d of [.87,1,1.2,1.6,2.4]){
  const exact=disk(a,h,d),ref=reference(a,h,d);
  assert(exact>0&&exact<=.5);
  max=Math.max(max,Math.abs(exact/ref-1));
  count++;
}
console.log('Disk configurations',count,'max relative difference',max);
assert(max<.001);
