// The water. Lengths are in heights of the tank, which is `size` = (its shape, 1, its depth), and every cell is a cube.
//
// Water keeps its eddies for a long time, and most fast simulations lose them in a second, because they look every step up in the step before it and blur a little each time.
// Here each place remembers where its water was a few steps ago (`there`), and the motion is looked up there once, turned and stretched the way the water in between was. That is the
// flow map of an impulse fluid: Nabizadeh and others 2022 (covector fluids), Deng and others 2023 (neural flow maps), Sun and others 2025 (leapfrog flow maps, the real-time one).
// Then a multigrid solver takes out whatever would pile the water up, at every size at once.
export const HEAD = /* wgsl */`
struct U {
  size:vec3f, dt:f32,  n:vec3f, time:f32,  nd:vec3f, day:f32,  nl:vec3f, count:f32,
  res:vec2f, steps:f32, seed:f32,  keep:f32, fade:f32, still:f32, fresh:f32,  x:f32, mix:f32, expo:f32, rays:f32,  spin:vec4f,  cw:vec2f, photons:f32, look:f32,  drop:array<vec4f,12>,  span:vec4f,
  edge:vec4f /* the glass: how round its corners are, pixels to a millimetre of the sheet, and where on the sheet the picture's top left corner lies */
}
struct E { a:vec3f, r:f32,  b:vec3f, ink:f32,  c:vec3f, lum:f32,  v:vec3f, push:f32,  heat:f32, kind:f32, spin:f32, ph:f32 }
@group(0) @binding(0) var<uniform> u:U;
fn hash(p:vec3f)->f32 { var q=fract(p*vec3f(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.x+q.y)*q.z); }
/** How near a place is to the line that a source has drawn since the last step, in radii. */
fn near(p:vec3f,e:E)->f32 { let ab=e.b-e.a; let t=clamp(dot(p-e.a,ab)/max(dot(ab,ab),1e-8),0.,1.); return length(p-e.a-ab*t)/e.r; }
`;
/** Halfway between this step and the next, guessed from the last two: the velocity that everything is carried with. */
export const MID = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var B:texture_3d<f32>; @group(0) @binding(3) var O:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) { if (any(vec3f(g)>=u.n)) { return; } let a=textureLoad(V,g,0).xyz; let b=textureLoad(B,g,0).xyz; textureStore(O,g,vec4f(clamp(1.5*a-.5*b,min(a,b)-.3,max(a,b)+.3),0.)); }`;
/** Where the water here was when the map was last wiped (as a distance from here), and every push it has had since. */
export const MAP = HEAD + /* wgsl */`
@group(0) @binding(1) var M:texture_3d<f32>; @group(0) @binding(2) var V:texture_3d<f32>; @group(0) @binding(3) var T:texture_3d<f32>; @group(0) @binding(4) var G:texture_3d<f32>; @group(0) @binding(5) var D:texture_3d<f32>; @group(0) @binding(6) var L:texture_3d<f32>;
@group(0) @binding(7) var OT:texture_storage_3d<rgba16float,write>; @group(0) @binding(8) var OG:texture_storage_3d<rgba16float,write>; @group(0) @binding(9) var s:sampler; @group(0) @binding(10) var<storage,read> src:array<E>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let q=(vec3f(g)+.5)/u.n; let x=q*u.size; let m0=textureSampleLevel(M,s,q,0).xyz; let m1=textureSampleLevel(M,s,(x-.5*u.dt*m0)/u.size,0).xyz; let m2=textureSampleLevel(M,s,(x-.75*u.dt*m1)/u.size,0).xyz;
  let b=clamp(x-u.dt*(2.*m0+3.*m1+4.*m2)/9.,vec3f(0.),u.size); let qb=b/u.size; var to=b-x; var push=vec3f(0.); if (u.fresh<.5) { to+=textureSampleLevel(T,s,qb,0).xyz; push=textureSampleLevel(G,s,qb,0).xyz; }
  let v=textureLoad(V,g,0).xyz; var f=vec3f(0.); let ink=textureSampleLevel(D,s,q,0).a; let heat=textureSampleLevel(L,s,q,0).a;
  f.y+=u.dt*(heat*3.2-ink*.32);
  if (x.x>u.span.x&&x.x<u.span.y) { for (var i=0u;i<u32(u.count);i++) { let e=src[i]; if (e.push<=0.) { continue; } let k=near(x,e); if (k>2.4) { continue; } let w=exp(-k*k)*clamp(e.push*u.dt,0.,1.); let r=x-(e.a+e.b)*.5; let wob=e.spin*sin(x.yzx*vec3f(83.,71.,97.)+vec3f(e.ph,e.ph*1.7,e.ph*2.3)+u.time*9.)*sin(x.zxy*vec3f(41.,53.,47.)+e.ph);
    if (e.kind<.5) { f+=(e.v+wob-v)*w; } else { let c=normalize(e.v+vec3f(1e-5)); let out=r-c*dot(r,c); f+=((e.v+wob)*(1.-.55*k*k)+out/e.r*length(e.v)*.5-v)*w; } } }
  textureStore(OT,g,vec4f(to,0.)); textureStore(OG,g,vec4f(push+f,0.));
}`;
/** The motion the water had back there, turned and stretched by the way it came, with the pushes on top. */
export const IMPULSE = HEAD + /* wgsl */`
@group(0) @binding(1) var A:texture_3d<f32>; @group(0) @binding(2) var T:texture_3d<f32>; @group(0) @binding(3) var G:texture_3d<f32>; @group(0) @binding(4) var V:texture_3d<f32>; @group(0) @binding(5) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(6) var s:sampler;
fn t(p:vec3i)->vec3f { return textureLoad(T,clamp(p,vec3i(0),vec3i(u.n)-1),0).xyz; } fn v(p:vec3i)->vec3f { return textureLoad(V,clamp(p,vec3i(0),vec3i(u.n)-1),0).xyz; }
/** Catmull and Rom's curve through the neighbours, in seven looks: sharper than a straight line between them. */
fn sharp(q:vec3f)->vec3f { let x=q*u.n-.5; let i=floor(x); let f=x-i; let w0=f*(-.5+f*(1.-.5*f)); let w1=1.+f*f*(-2.5+1.5*f); let w2=f*(.5+f*(2.-1.5*f)); let w3=f*f*(-.5+.5*f); let w12=w1+w2; let c=(i+.5+w2/w12)/u.n; let a=(i-.5)/u.n; let z=(i+2.5)/u.n;
  let m=w12.x*w12.y*w12.z; var o=textureSampleLevel(A,s,c,0).xyz*m; var t=m; var k=w0.x*w12.y*w12.z; o+=textureSampleLevel(A,s,vec3f(a.x,c.y,c.z),0).xyz*k; t+=k; k=w3.x*w12.y*w12.z; o+=textureSampleLevel(A,s,vec3f(z.x,c.y,c.z),0).xyz*k; t+=k;
  k=w12.x*w0.y*w12.z; o+=textureSampleLevel(A,s,vec3f(c.x,a.y,c.z),0).xyz*k; t+=k; k=w12.x*w3.y*w12.z; o+=textureSampleLevel(A,s,vec3f(c.x,z.y,c.z),0).xyz*k; t+=k; k=w12.x*w12.y*w0.z; o+=textureSampleLevel(A,s,vec3f(c.x,c.y,a.z),0).xyz*k; t+=k; k=w12.x*w12.y*w3.z; o+=textureSampleLevel(A,s,vec3f(c.x,c.y,z.z),0).xyz*k; t+=k; return o/t; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let q=(vec3f(g)+.5)/u.n; let X=vec3i(1,0,0); let Y=vec3i(0,1,0); let Z=vec3i(0,0,1); let h=.5*u.n.y;
  let jx=clamp((t(p+X)-t(p-X))*h,vec3f(-1.1),vec3f(1.1)); let jy=clamp((t(p+Y)-t(p-Y))*h,vec3f(-1.1),vec3f(1.1)); let jz=clamp((t(p+Z)-t(p-Z))*h,vec3f(-1.1),vec3f(1.1));
  let w=sharp(clamp(q+t(p)/u.size,vec3f(0.),vec3f(1.))); let j=sqrt(dot(jx,jx)+dot(jy,jy)+dot(jz,jz))/.42; var m=w+vec3f(dot(jx,w),dot(jy,w),dot(jz,w))/(1.+j*j*j*j)+textureLoad(G,g,0).xyz; // where a jet tears the water faster than the grid can follow, stretching it makes noise and not eddies, so it fades out there
  let a=v(p); let soft=(v(p+X)+v(p-X)+v(p+Y)+v(p-Y)+v(p+Z)+v(p-Z))/6.-a; m+=soft*min(.35,u.dt*1.5); m*=u.still;
  let near=min(vec3f(g)+.5,u.n-vec3f(g)-.5); m*=smoothstep(vec3f(0.),vec3f(1.5),near); let e=min(near.x,min(near.y,near.z)); m*=smoothstep(0.,2.,e+.8); let l=length(m); textureStore(O,g,vec4f(m*min(1.,3.5/max(l,1e-5)),0.));
}`;
export const LEVEL = /* wgsl */`struct N { n:vec3u, at:u32, m:vec3u, to:u32 } `;
export const DIV = HEAD + LEVEL + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var<storage,read_write> R:array<f32>; @group(0) @binding(3) var<storage,read_write> P:array<f32>;
fn at(p:vec3i)->vec3f { let q=clamp(p,vec3i(0),vec3i(u.n)-1); let v=textureLoad(V,q,0).xyz; return select(v,-v,p!=q); }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let n=vec3u(u.n); let i=g.x+n.x*(g.y+n.y*g.z);
  R[i]=.5*(at(p+vec3i(1,0,0)).x-at(p-vec3i(1,0,0)).x+at(p+vec3i(0,1,0)).y-at(p-vec3i(0,1,0)).y+at(p+vec3i(0,0,1)).z-at(p-vec3i(0,0,1)).z); if (u.fresh>.5) { P[i]=0.; }
}`;
const GRID = LEVEL + /* wgsl */`
@group(0) @binding(0) var<uniform> l:N; @group(0) @binding(1) var<storage,read_write> R:array<f32>; @group(0) @binding(2) var<storage,read_write> P:array<f32>;
fn id(g:vec3u)->u32 { return l.at+g.x+l.n.x*(g.y+l.n.y*g.z); }
/** The six neighbours added up, and how many of them are water. Against the glass there is no flow, so a wall counts as nobody. */
fn six(g:vec3u,i:u32)->vec2f { let n=l.n; let a=n.x; let b=n.x*n.y; var s=0.; var c=0.; if (g.x>0u) { s+=P[i-1u]; c+=1.; } if (g.x+1u<n.x) { s+=P[i+1u]; c+=1.; } if (g.y>0u) { s+=P[i-a]; c+=1.; } if (g.y+1u<n.y) { s+=P[i+a]; c+=1.; } if (g.z>0u) { s+=P[i-b]; c+=1.; } if (g.z+1u<n.z) { s+=P[i+b]; c+=1.; } return vec2f(s,c); }
`;
/** Pressure, black squares and then white, so that each half already knows what the other half has just found out. */
export const SMOOTH = GRID + /* wgsl */`
override odd:u32=0u;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) h:vec3u) { let g=vec3u(h.x*2u+((h.y+h.z+odd)&1u),h.y,h.z); if (any(g>=l.n)) { return; } let i=id(g); let s=six(g,i); P[i]=(s.x-R[i])/s.y; }`;
/** What is still wrong, handed to a grid half as fine, which can see twice as far. */
export const DOWN = GRID + /* wgsl */`
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(g>=l.m)) { return; } var r=0.; for (var k=0u;k<8u;k++) { let f=g*2u+vec3u(k&1u,(k>>1u)&1u,k>>2u); let i=id(f); let s=six(f,i); r+=R[i]-(s.x-s.y*P[i]); } let j=l.to+g.x+l.m.x*(g.y+l.m.y*g.z); R[j]=r*.5; P[j]=0.;
}`;
export const UP = GRID + /* wgsl */`
fn c(g:vec3i)->f32 { let q=vec3u(clamp(g,vec3i(0),vec3i(l.m)-1)); return P[l.to+q.x+l.m.x*(q.y+l.m.y*q.z)]; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(g>=l.n)) { return; } _=arrayLength(&R); let b=vec3i(g>>vec3u(1u)); let d=vec3i(g&vec3u(1u))*2-1; let X=vec3i(d.x,0,0); let Y=vec3i(0,d.y,0); let Z=vec3i(0,0,d.z);
  P[id(g)]+=(27.*c(b)+9.*(c(b+X)+c(b+Y)+c(b+Z))+3.*(c(b+X+Y)+c(b+X+Z)+c(b+Y+Z))+c(b+X+Y+Z))/64.;
}`;
/** The pressure pushes back. In the same breath the one thing this kind of grid can't see is taken out: neighbours that swing against each other from cell to cell. Everything four cells wide or more is left alone. */
export const TRUE = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var<storage,read_write> P:array<f32>; @group(0) @binding(3) var O:texture_storage_3d<rgba16float,write>;
fn at(p:vec3i)->f32 { let n=vec3i(u.n); let q=clamp(p,vec3i(0),n-1); return P[q.x+n.x*(q.y+n.y*q.z)]; }
fn v(p:vec3i)->vec3f { return textureLoad(V,clamp(p,vec3i(0),vec3i(u.n)-1),0).xyz; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let X=vec3i(1,0,0); let Y=vec3i(0,1,0); let Z=vec3i(0,0,1); let m=v(p);
  let saw=18.*m-4.*(v(p+X)+v(p-X)+v(p+Y)+v(p-Y)+v(p+Z)+v(p-Z))+v(p+2*X)+v(p-2*X)+v(p+2*Y)+v(p-2*Y)+v(p+2*Z)+v(p-2*Z);
  let o=m-saw*(1./58.)-.5*vec3f(at(p+X)-at(p-X),at(p+Y)-at(p-Y),at(p+Z)-at(p-Z)); textureStore(O,p,vec4f(clamp(o,vec3f(-3.),vec3f(3.)),0.));
}`;
/** The ink and its light, carried together. `D` is pigment: its color times how much there is, and how much. `L` is the light it gives off, and in the last number how warm it is: warm ink climbs, cold ink sinks. */
export const INK = HEAD + /* wgsl */`
@group(0) @binding(1) var M:texture_3d<f32>; @group(0) @binding(2) var D:texture_3d<f32>; @group(0) @binding(3) var L:texture_3d<f32>; @group(0) @binding(4) var W:texture_3d<f32>; @group(0) @binding(5) var OD:texture_storage_3d<rgba16float,write>; @group(0) @binding(6) var OL:texture_storage_3d<rgba16float,write>; @group(0) @binding(7) var s:sampler; @group(0) @binding(8) var<storage,read> src:array<E>;
struct Two { d:vec4f, l:vec4f }
fn sharp(q:vec3f,n:vec3f)->Two { let x=q*n-.5; let i=floor(x); let f=x-i; let w0=f*(-.5+f*(1.-.5*f)); let w1=1.+f*f*(-2.5+1.5*f); let w2=f*(.5+f*(2.-1.5*f)); let w3=f*f*(-.5+.5*f); let w12=w1+w2; let c=(i+.5+w2/w12)/n; let a=(i-.5)/n; let z=(i+2.5)/n; let W=array(vec4f(c,w12.x*w12.y*w12.z),vec4f(a.x,c.yz,w0.x*w12.y*w12.z),vec4f(z.x,c.yz,w3.x*w12.y*w12.z),vec4f(c.x,a.y,c.z,w12.x*w0.y*w12.z),vec4f(c.x,z.y,c.z,w12.x*w3.y*w12.z),vec4f(c.xy,a.z,w12.x*w12.y*w0.z),vec4f(c.xy,z.z,w12.x*w12.y*w3.z));
  var o=Two(vec4f(0.),vec4f(0.)); var t=0.; for (var k=0;k<7;k++) { let p=W[k]; o.d+=textureSampleLevel(D,s,p.xyz,0)*p.w; o.l+=textureSampleLevel(L,s,p.xyz,0)*p.w; t+=p.w; } o.d/=t; o.l/=t;
  var a0=vec4f(1e9); var a1=vec4f(-1e9); var b0=a0; var b1=a1; let m=vec3i(n)-1; let b=vec3i(i); for (var k=0;k<8;k++) { let r=clamp(b+vec3i(k&1,(k>>1)&1,k>>2),vec3i(0),m); let u0=textureLoad(D,r,0); let u1=textureLoad(L,r,0); a0=min(a0,u0); a1=max(a1,u0); b0=min(b0,u1); b1=max(b1,u1); } o.d=clamp(o.d,a0,a1); o.l=clamp(o.l,b0,b1); return o; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=u.nd; if (any(vec3f(g)>=n)) { return; } let q=(vec3f(g)+.5)/n; let x=q*u.size; var d=vec4f(0.); var l=vec4f(0.);
  let was=textureSampleLevel(W,s,q,1.).a; // most of the tank is clear, and clear water is quick
  if (was>1e-5) { let v0=textureSampleLevel(M,s,q,0).xyz; let v1=textureSampleLevel(M,s,q-.5*u.dt*v0/u.size,0).xyz; let v2=textureSampleLevel(M,s,q-.75*u.dt*v1/u.size,0).xyz; let o=sharp(clamp(q-u.dt*(2.*v0+3.*v1+4.*v2)/9./u.size,vec3f(0.),vec3f(1.)),n); d=max(o.d,vec4f(0.))*u.keep; d=vec4f(min(d.rgb,vec3f(d.a)),d.a); let e=max(o.l.rgb,vec3f(0.)); let top=max(e.r,max(e.g,e.b)); // it burns the way two things that react with each other do: fast while there is much of both, and then with a long afterglow
    l=vec4f(e*u.fade/(1.+top*(1.-u.fade)*5.2),o.l.a*mix(u.fade,1.,.6)); }
  if (x.x>u.span.x&&x.x<u.span.y) { for (var i=0u;i<u32(u.count);i++) { let e=src[i]; if (e.ink+e.lum<=0.) { continue; } let k=near(x,e); if (k>2.4) { continue; } let w=1.-smoothstep(.45,1.35,k); let t=min(1.,u.dt*30.); let a=w*e.ink; if (a>d.a) { d+=(vec4f(e.c,1.)*a-d)*t; } let b=w*e.lum; let now=max(l.r,max(l.g,l.b)); if (b>now) { l=vec4f(l.rgb+(e.c*b-l.rgb)*t,l.a); } l.a+=(e.heat*w-l.a)*w*t; } }
  d*=smoothstep(0.,.0010,d.a); let e=min(q,1.-q)*u.size; let k=smoothstep(0.,.008,min(e.x,min(e.y,e.z))); textureStore(OD,g,d*k); textureStore(OL,g,l*k);
}`;
/** The surface, as a sheet that ripples: x is how high it stands, y how fast it rises. What the water below does lifts it, and whatever falls on it rings. */
export const SURFACE = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var H:texture_2d<f32>; @group(0) @binding(3) var O:texture_storage_2d<rgba16float,write>; @group(0) @binding(4) var s:sampler;
override first:bool=true;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=vec2i(textureDimensions(H)); let p=vec2i(g.xy); if (any(p>=n)) { return; } let m=n-1; let c=textureLoad(H,p,0).xy; let l=textureLoad(H,clamp(p-vec2i(1,0),vec2i(0),m),0).x+textureLoad(H,clamp(p+vec2i(1,0),vec2i(0),m),0).x+textureLoad(H,clamp(p-vec2i(0,1),vec2i(0),m),0).x+textureLoad(H,clamp(p+vec2i(0,1),vec2i(0),m),0).x-4.*c.x;
  let q=(vec2f(p)+.5)/vec2f(n); let x=q*u.size.xz; let h=u.size.x/f32(n.x); let dt=u.dt/ceil(u.dt/.005); var v=c.y+dt*min(.50*.50/(h*h),.42/(dt*dt))*l; v+=dt*(textureSampleLevel(V,s,vec3f(q.x,1.-3./u.n.y,q.y),0).y*.05); v-=dt*c.x*2.5;
  for (var i=0;i<12;i++) { let d=u.drop[i]; if (first&&d.w!=0.) { let r=length(x-d.xy)/d.z; v+=d.w*2.6*(1.-r*r)*exp(-r*r); } } v*=exp(-dt*1.9); textureStore(O,p,vec4f(clamp(c.x+v*dt,-.03,.03),clamp(v,-.5,.5),0.,1.));
}`;
