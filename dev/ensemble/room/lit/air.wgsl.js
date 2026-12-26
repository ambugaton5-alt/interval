// What floats in the water: dust, which only shows where light falls on it and tells how the water moves, and air. A bubble is a mirror at its rim and a window in its middle, and it bursts at the surface.
import { HEAD } from './water.wgsl.js'; import { MATTER } from './light.wgsl.js'; import { EYE } from './look.wgsl.js';
const GRAIN = /* wgsl */`struct M { p:vec3f, r:f32, v:vec3f, age:f32 } `;
export const DRIFT = HEAD + GRAIN + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var<storage,read_write> P:array<M>; @group(0) @binding(3) var s:sampler; @group(0) @binding(4) var<storage,read> born:array<M>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g:vec3u) {
  let i=g.x; if (i>=arrayLength(&P)) { return; } var m=P[i]; let air=arrayLength(&born);
  if (u.fresh>1.5) { let f=f32(i); m.p=vec3f(hash(vec3f(f,1.,7.)),hash(vec3f(f,2.,5.)),hash(vec3f(f,3.,3.)))*u.size; let k=hash(vec3f(f,4.,1.)); m.r=.0006+.0011*k*k*k; m.v=vec3f(0.); m.age=0.; if (i<air) { m.r=0.; } P[i]=m; return; }
  if (i<air) { let b=born[i]; if (b.age>0.) { m=b; m.age=1e-4; P[i]=m; return; } if (m.r<=0.) { return; }
    let w=textureSampleLevel(V,s,m.p/u.size,0).xyz; m.age+=u.dt; let up=.20+15.*m.r; let sway=vec3f(sin(m.age*17.+f32(i)*2.4),0.,cos(m.age*15.+f32(i)*1.7))*.055*min(1.,m.age*4.); m.v=mix(m.v,w+vec3f(0.,up,0.)+sway,1.-exp(-u.dt*14.)); m.p+=m.v*u.dt; if (m.p.y>1.-m.r*1.2) { m.r=0.; } m.p=clamp(m.p,vec3f(m.r+.001),u.size-m.r-.001); P[i]=m; return; }
  let w=textureSampleLevel(V,s,m.p/u.size,0).xyz; m.p+=(w+vec3f(0.,-.0015,0.))*u.dt; m.p=select(m.p,m.p-u.size*floor(m.p/u.size),(m.p<vec3f(0.))|(m.p>u.size)); P[i]=m;
}`;
export const SPECK = HEAD + MATTER + EYE + GRAIN + /* wgsl */`
@group(0) @binding(1) var<storage,read> P:array<M>; @group(0) @binding(2) var X:texture_3d<f32>; @group(0) @binding(3) var R0:texture_3d<f32>; @group(0) @binding(4) var G0:texture_3d<f32>; @group(0) @binding(5) var B0:texture_3d<f32>; @group(0) @binding(6) var s:sampler; @group(0) @binding(7) var<uniform> air:vec4u;
struct V { @builtin(position) at:vec4f, @location(0) c:vec2f, @location(1) @interpolate(flat) r:vec4f, @location(2) @interpolate(flat) g:vec4f, @location(3) @interpolate(flat) b:vec4f, @location(4) @interpolate(flat) t:vec4f }
@vertex fn vs(@builtin(vertex_index) k:u32,@builtin(instance_index) i:u32)->V {
  var o:V; let m=P[i]; let c=vec2f(f32((0x1Au>>k)&1u),f32((0x34u>>k)&1u))*2.-1.; if (m.r<=0.) { o.at=vec4f(2.,2.,2.,1.); return o; } let q=m.p/u.size; let w=seen(m.p); let bubble=i<air.x; let px=u.res.y; let blur=abs(m.p.z-u.size.z*.62)*.0038; var size=m.r*w.z*px; var ease=1.;
  if (bubble) { size=max(size,1.6); } else { let real=size; size=max(1.15,real+blur*px); ease=min(1.,real*real/(size*size)*1.5+.02); }
  o.r=textureSampleLevel(R0,s,q,0); o.g=textureSampleLevel(G0,s,q,0); o.b=textureSampleLevel(B0,s,q,0); let e=eye(); let to=vec3f((e.xy-m.p.xy)/1.333,e.z-m.p.z); let way=normalize(vec3f((e.xy-m.p.xy)*.25,u.size.z-m.p.z+.2)); let far=(u.size.z-m.p.z)/max(way.z,.2); var T=vec3f(0.); for (var j=0;j<8;j++) { T+=textureSampleLevel(X,s,(m.p+way*far*(f32(j)+.6)/8.)/u.size,1.).rgb; } T=exp(-T*far/8.); _=to;
  o.t=vec4f(T,select(-ease,size,bubble)); o.c=c; o.at=vec4f((w.xy+c*size/u.res)*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.); return o;
}
@fragment fn fs(v:V)->@location(0) vec4f {
  let d2=dot(v.c,v.c); if (d2>1.) { discard; } if (v.t.w<0.) { let f=(1.-d2); let c=vec3f(v.r.x,v.g.x,v.b.x)/(4.*PI); let ahead=vec3f(-v.r.w,-v.g.w,-v.b.w)/(4.*PI); return vec4f(max(c+ahead*1.4,c*.35)*v.t.rgb*f*(-v.t.w)*held()*.62,0.); }
  // a bubble: n points out of it, toward the glass. From water to air everything beyond 49 degrees is mirrored
  let n=vec3f(v.c.x,-v.c.y,sqrt(1.-d2)); let to=vec3f(0.,0.,-1.); let r=reflect(to,n); let f=inside(n.z); let w=vec4f(1.,r*1.9); let L=max(vec3f(dot(v.r,w),dot(v.g,w),dot(v.b,w)),vec3f(0.))/(4.*PI); let thr=refract(to,n,1.333); let W=vec4f(1.,select(vec3f(0.),normalize(thr+vec3f(n.xy*.9,0.)),dot(thr,thr)>.1)*1.6); let through=max(vec3f(dot(v.r,W),dot(v.g,W),dot(v.b,W)),vec3f(0.))/(4.*PI);
  let bright=vec3f(v.r.x,v.g.x,v.b.x)/(4.*PI); let F=vec3f(dot(v.r.yzw,vec3f(.35)),0.,0.); _=F; let sun=normalize(v.r.yzw*.35+v.g.yzw*.45+v.b.yzw*.2+vec3f(1e-5)); let spot=pow(max(0.,dot(r,sun)),60.)*9.+pow(max(0.,dot(normalize(vec3f(-n.xy*.8,.6)),normalize(vec3f(sun.xy,abs(sun.z)+.2)))),40.)*2.5;
  let edge=smoothstep(1.,.86,d2); let c=(L*f*1.5+through*(1.-f)*.12+bright*spot)*v.t.rgb*held(); let sky=window(u.day)*mix(.10,.55,u.day)*(f*.5+pow(max(0.,dot(r,WINDOW)),24.)*2.); return vec4f((c+sky)*edge*select(1.,.7,v.t.w<3.),edge*(.05+.38*f));
}`;
