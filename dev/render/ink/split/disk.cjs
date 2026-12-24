// Compare the underside shader's share of power with that of an
// unobstructed semicircle. Scene units are the radius of the marker.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const glsl=fs.readFileSync(path.join(__dirname,'../../../src/folio/opal/disk.glsl'),'utf8');
const [,c,d]=glsl.match(/float gap=.*?\*\(([.\d]+)\+([.\d]+)\*f\)/).map(Number);
function approx(a,x,y,h){
  const r=Math.hypot(x,y),f=Math.min(1,a/r);
  const gap=Math.max(0,r-a)*(c+d*f),s=x*f/Math.hypot(x*f,h,gap);
  return .5+.25*s*(3-s*s);
}
// Boundary integral of h^4/(pi*(r^2+h^2)^3) over u>0, u^2+v^2<a^2.
// Use the flux of (u-x,v-y)*(1/q+h²/q²)/(4*pi), q=r²+h².
// On the arc q=A-B*cos(theta)-C*sin(theta). On the diameter q=K²+(v-y)².
// i,j and I,J integrate 1/q and 1/q² on those two boundaries.
function half(a,x,y,h){
  const R=x*x+y*y,A=a*a+R+h*h,B=2*a*x,C=2*a*y;
  const D=Math.sqrt(A*A-4*a*a*R),K=Math.hypot(x,h);
  const i=2/D*Math.atan2(D,-B),j=A/(D*D)*(i+2*B/(D*D+B*B));
  const I=Math.atan2(2*a*K,A-2*a*a)/K,J=.5/(K*K)*(I+(a-y)/(A-C)+(a+y)/(A+C));
  return (Math.PI+(a*a-R)*i+(a*a-R-h*h)*h*h*j+2*x*(I+h*h*J))/(8*Math.PI);
}
let count=0,sum=0,peak=0,power=0,weighted=0,worst;
for(const a of [.74,.78,.85])for(const h of [.04,.1,.195])
  for(let i=100;i<=300;i++)for(let j=-180;j<=180;j++){
    const angle=j*Math.PI/360,x=i*.01*a*Math.sin(angle),y=i*.01*a*Math.cos(angle);
    const right=half(a,x,y,h),total=right+half(a,-x,y,h);
    const fit=approx(a,x,y,h),err=Math.abs(fit-right/total);
    assert(total>0&&fit>=0&&fit<=1);
    count++;sum+=err;power+=total;weighted+=err*total;
    if(err>peak){peak=err;worst={a,h,rOverA:i*.01,angle:j/2}}
  }
console.log({count,mean:sum/count,weighted:weighted/power,peak,worst});
assert(peak<.013&&sum/count<.003);
