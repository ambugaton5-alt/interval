// The water, worked out on the graphics card. Everything is measured in heights of the window: the tank is `size` = (its shape, 1, its depth).
// One step: the curl of the water, then the water moves itself and is pushed by what was struck, then it is made to neither pile up nor thin out, and then it carries the ink.
export const HEAD = /* wgsl */`
struct U { size:vec3f, dt:f32, n:vec3f, time:f32, day:f32, count:f32, still:f32, keep:f32, res:vec2f, steps:f32, seed:f32, head:f32, play:f32, swirl:f32, mix:f32, hit:array<vec4f,8> }
struct E { a:vec3f, r:f32, b:vec3f, much:f32, c:vec3f, push:f32, v:vec3f, kind:f32 }
@group(0) @binding(0) var<uniform> u:U;
fn cell(g:vec3u)->vec3f { return (vec3f(g)+.5)/u.n; }
fn hash(p:vec3f)->f32 { var q=fract(p*vec3f(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.x+q.y)*q.z); }
/** How near a place is to the line that a source has drawn since the last step. */
fn near(p:vec3f,e:E)->f32 { let ab=e.b-e.a; let t=clamp(dot(p-e.a,ab)/max(dot(ab,ab),1e-8),0.,1.); return length(p-e.a-ab*t)/e.r; }
`;
export const CURL = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var O:texture_storage_3d<rgba16float,write>;
fn at(p:vec3i)->vec3f { return textureLoad(V,clamp(p,vec3i(0),vec3i(u.n)-1),0).xyz; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let x=at(p+vec3i(1,0,0))-at(p-vec3i(1,0,0)); let y=at(p+vec3i(0,1,0))-at(p-vec3i(0,1,0)); let z=at(p+vec3i(0,0,1))-at(p-vec3i(0,0,1));
  let w=vec3f(y.z-z.y,z.x-x.z,x.y-y.x)*.5*u.n.y; textureStore(O,p,vec4f(w,length(w)));
}`;
export const FLOW = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var W:texture_3d<f32>; @group(0) @binding(3) var D:texture_3d<f32>; @group(0) @binding(4) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(5) var s:sampler; @group(0) @binding(6) var<storage,read> src:array<E>;
fn by(p:vec3i)->vec3f { return textureLoad(V,clamp(p,vec3i(0),vec3i(u.n)-1),0).xyz; }
fn spin(p:vec3i)->f32 { return textureLoad(W,clamp(p,vec3i(0),vec3i(u.n)-1),0).w; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let q=cell(g); let x=q*u.size; let v0=textureSampleLevel(V,s,q,0).xyz; let vm=textureSampleLevel(V,s,(x-.5*u.dt*v0)/u.size,0).xyz; var v=textureSampleLevel(V,s,(x-u.dt*vm)/u.size,0).xyz;
  // a little stickiness: without it neighbouring cells begin to disagree with each other and the ink shows the grid
  let p=vec3i(g); v=mix(v,(by(p+vec3i(1,0,0))+by(p-vec3i(1,0,0))+by(p+vec3i(0,1,0))+by(p-vec3i(0,1,0))+by(p+vec3i(0,0,1))+by(p-vec3i(0,0,1)))/6.,min(.5,u.dt*2.4)); let w=textureLoad(W,p,0); let gr=vec3f(spin(p+vec3i(1,0,0))-spin(p-vec3i(1,0,0)),spin(p+vec3i(0,1,0))-spin(p-vec3i(0,1,0)),spin(p+vec3i(0,0,1))-spin(p-vec3i(0,0,1)));
  v+=u.dt*u.swirl/u.n.y*cross(gr/(length(gr)+1e-4),w.xyz);
  let d=textureSampleLevel(D,s,q,0).a; v.y-=u.dt*d*.20;
  for (var i=0u;i<u32(u.count);i++) { let e=src[i]; if (e.push<=0.) { continue; } let k=near(x,e); if (k>2.2) { continue; } let f=exp(-k*k)*clamp(e.push*u.dt,0.,1.);
    if (e.kind<.5) { v=mix(v,e.v,f); } else { let c=(e.a+e.b)*.5; let to=x-c; let axis=normalize(e.v+vec3f(1e-5)); let out=to-axis*dot(to,axis); v=mix(v,e.v*(1.-.6*k*k)+out/e.r*length(e.v)*.55,f); } }
  v*=u.still; let edge=vec3f(1.)-smoothstep(vec3f(.5),vec3f(1.5),min(vec3f(g)+.5,u.n-vec3f(g)-.5)); v*=1.-edge; textureStore(O,p,vec4f(v,0.));
}`;
export const DIV = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var<storage,read_write> dv:array<f32>; @group(0) @binding(3) var<storage,read_write> P:array<f32>;
fn at(p:vec3i)->vec3f { let q=clamp(p,vec3i(0),vec3i(u.n)-1); var v=textureLoad(V,q,0).xyz; return select(v,-v,p!=q); }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let n=vec3u(u.n); let i=g.x+n.x*(g.y+n.y*g.z);
  dv[i]=.5*(at(p+vec3i(1,0,0)).x-at(p-vec3i(1,0,0)).x+at(p+vec3i(0,1,0)).y-at(p-vec3i(0,1,0)).y+at(p+vec3i(0,0,1)).z-at(p-vec3i(0,0,1)).z); P[i]*=.8;
}`;
/** Pressure, black squares and then white, so that each half already knows what the other half has just found out. */
export const PRESS = HEAD + /* wgsl */`
@group(0) @binding(1) var<storage,read_write> dv:array<f32>; @group(0) @binding(2) var<storage,read_write> P:array<f32>; override odd:u32=0u;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) h:vec3u) {
  let n=vec3u(u.n); let g=vec3u(h.x*2u+((h.y+h.z+odd)&1u),h.y,h.z); if (any(g>=n)) { return; } let i=g.x+n.x*(g.y+n.y*g.z); let a=n.x; let b=n.x*n.y; let c=P[i];
  let q=select(c,P[i-1u],g.x>0u)+select(c,P[min(i+1u,arrayLength(&P)-1u)],g.x+1u<n.x)+select(c,P[i-min(i,a)],g.y>0u)+select(c,P[min(i+a,arrayLength(&P)-1u)],g.y+1u<n.y)+select(c,P[i-min(i,b)],g.z>0u)+select(c,P[min(i+b,arrayLength(&P)-1u)],g.z+1u<n.z);
  P[i]=c+1.72*((q-dv[i])/6.-c);
}`;
export const TRUE = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var<storage,read_write> P:array<f32>; @group(0) @binding(3) var O:texture_storage_3d<rgba16float,write>;
fn at(p:vec3i)->f32 { let n=vec3i(u.n); let q=clamp(p,vec3i(0),n-1); return P[q.x+n.x*(q.y+n.y*q.z)]; }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.n)) { return; } let p=vec3i(g); let v=textureLoad(V,p,0).xyz-.5*vec3f(at(p+vec3i(1,0,0))-at(p-vec3i(1,0,0)),at(p+vec3i(0,1,0))-at(p-vec3i(0,1,0)),at(p+vec3i(0,0,1))-at(p-vec3i(0,0,1))); textureStore(O,p,vec4f(clamp(v,vec3f(-4.),vec3f(4.)),0.));
}`;
/** The ink is carried twice, there and back. What the way back gets wrong is taken off the way there, so thin threads stay thin. */
export const CARRY = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var D:texture_3d<f32>; @group(0) @binding(3) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(4) var s:sampler;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=vec3f(textureDimensions(D)); if (any(vec3f(g)>=n)) { return; } let q=(vec3f(g)+.5)/n; let v0=textureSampleLevel(V,s,q,0).xyz; let v=textureSampleLevel(V,s,q-.5*u.dt*v0/u.size,0).xyz; textureStore(O,g,textureSampleLevel(D,s,q-u.dt*v/u.size,0));
}`;
export const INK = HEAD + /* wgsl */`
@group(0) @binding(1) var V:texture_3d<f32>; @group(0) @binding(2) var D:texture_3d<f32>; @group(0) @binding(3) var H:texture_3d<f32>; @group(0) @binding(4) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(5) var s:sampler; @group(0) @binding(6) var<storage,read> src:array<E>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=vec3f(textureDimensions(D)); if (any(vec3f(g)>=n)) { return; } let q=(vec3f(g)+.5)/n; let x=q*u.size; let v0=textureSampleLevel(V,s,q,0).xyz; let v=textureSampleLevel(V,s,q-.5*u.dt*v0/u.size,0).xyz;
  let b=vec3i(floor((q-u.dt*v/u.size)*n-.5)); var lo=vec4f(1e9); var hi=vec4f(-1e9); let m=vec3i(n)-1; for (var i=0;i<8;i++) { let c=textureLoad(D,clamp(b+vec3i(i&1,(i>>1)&1,i>>2),vec3i(0),m),0); lo=min(lo,c); hi=max(hi,c); }
  let v1=textureSampleLevel(V,s,q+.5*u.dt*v0/u.size,0).xyz; let there=textureLoad(H,g,0); let back=textureSampleLevel(H,s,q+u.dt*v1/u.size,0); var d=clamp(there+.5*(textureLoad(D,g,0)-back),lo,hi)*u.keep;
  for (var i=0u;i<u32(u.count);i++) { let e=src[i]; if (e.much<=0.) { continue; } let k=near(x,e); if (k>2.4) { continue; } let w=exp(-k*k*1.5)*e.much; if (w>d.a) { d+=vec4f(e.c,1.)*(w-d.a)*min(1.,u.dt*24.); } }
  d*=smoothstep(0.,.0012,d.a); let e=min(q,1.-q)*u.size; d*=smoothstep(0.,.01,min(e.x,e.z)); textureStore(O,g,max(d,vec4f(0.)));
}`;
/** The ink at a quarter of the size and less, blurred: what one color throws on the water and the ink around it. */
export const SMALL = HEAD + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(3) var s:sampler; override wide:f32=.5;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  _=u.dt; let n=vec3f(textureDimensions(O)); if (any(vec3f(g)>=n)) { return; } var c=vec4f(0.); for (var i=0;i<8;i++) { c+=textureSampleLevel(D,s,(vec3f(g)+.5+(vec3f(f32(i&1),f32((i>>1)&1),f32(i>>2))-.5)*2.*wide)/n,0); } textureStore(O,g,c*.125);
}`;
/** What is left of the lamp at every place, color by color, after the ink between here and there has had its share. */
export const SHADE = HEAD + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(3) var s:sampler;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=vec3f(textureDimensions(O)); if (any(vec3f(g)>=n)) { return; } let x=(vec3f(g)+.5)/n*u.size; let l=mix(normalize(vec3f(-.30,.90,.32)),normalize(vec3f(-.38,.55,.74)),u.day); var far=1e3; far=min(far,(1.-x.y)/l.y); far=min(far,(u.size.z-x.z)/l.z); far=min(far,x.x/-l.x); let N=14.; let ds=min(far,.75)/N; var t=vec3f(0.);
  let j=hash(vec3f(g)+u.seed*17.); for (var i=0.;i<N;i+=1.) { let d=textureSampleLevel(D,s,(x+l*(i+j)*ds)/u.size,0); t+=(d.a*1.12-d.rgb*mix(.35,1.,u.day))*ds; } textureStore(O,g,vec4f(exp(-t*mix(15.,17.,u.day)),1.));
}`;
const SCREEN = HEAD + /* wgsl */`
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f { return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.); }
fn grain(p:vec2f)->f32 { return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715)))); }
fn lump(p:vec2f)->f32 { let i=floor(p); let f=fract(p); let w=f*f*(3.-2.*f); return mix(mix(hash(vec3f(i,1.)),hash(vec3f(i+vec2f(1.,0.),1.)),w.x),mix(hash(vec3f(i+vec2f(0.,1.),1.)),hash(vec3f(i+vec2f(1.,1.),1.)),w.x),w.y); }
`;
export const LOOK = SCREEN + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var G:texture_3d<f32>; @group(0) @binding(3) var F:texture_3d<f32>; @group(0) @binding(4) var L:texture_3d<f32>; @group(0) @binding(5) var s:sampler; @group(0) @binding(6) var B:texture_2d<f32>;
/** Light that has come through a moving surface: bright threads where the ripples bring it together. A cymbal ruffles the water. */
fn threads(p:vec2f)->f32 { let P=p*vec2f(6.4,8.2)+40.; var q=P; for (var i=0;i<8;i++) { let h=u.hit[i]; if (h.w>.002) { let d=length(vec2f(p.x-h.x,(p.y-1.)*.6)); q+=h.w*1.8*sin(d*30.-h.y*9.)*exp(-pow((d-h.y*.55)*4.,2.))*vec2f(.7,.5); } }
  var c=0.; let o=q; for (var n=0;n<4;n++) { let k=u.time*.42*(1.-3.5/f32(n+1)); q=o+vec2f(cos(k-q.x)+sin(k+q.y),sin(k-q.y)+cos(k+q.x)); c+=1./length(vec2f(1.25/sin(q.x+k),1.25/cos(q.y+k))); } return clamp(pow(abs(1.17-pow(.25+c/4.,1.4)),8.),0.,2.4); }
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f {
  let uv=f.xy/u.res; let A=u.size.x; let Z=u.size.z; let aim=vec3f(uv.x*A,1.-uv.y,Z*.5); let eye=vec3f(A*.5,.5,Z*.5+2.9); let dir=normalize(aim-eye); let a=(Z-eye.z)/dir.z; let b=-eye.z/dir.z; let N=u.steps; let ds=(b-a)/N; let j=fract(grain(f.xy)+u.seed*.61803);
  let shaft=select(0.,threads(vec2f(aim.x+(1.-aim.y)*.33,.9)),u.day<.5); var T=vec3f(1.); var C=vec3f(0.); let sun=mix(normalize(vec3f(-.30,.90,.32)),normalize(vec3f(-.38,.55,.74)),u.day);
  for (var i=0.;i<N;i+=1.) { let p=eye+dir*(a+(i+j)*ds); let c=p/u.size; if (c.x<0.||c.x>1.||c.y<0.||c.y>1.) { continue; }
    let far=textureSampleLevel(F,s,c,0); let down=.35+.65*c.y; var d=vec4f(0.); if (far.a>.00015) { d=textureSampleLevel(D,s,c,0); }
    if (u.day<.5) { C+=T*(far.rgb*.55+vec3f(.0040,.0042,.0050)*down*(1.+1.6*shaft*c.y))*ds; T*=exp(-vec3f(.12)*ds); }
    if (d.a>.0015) { let l=textureSampleLevel(L,s,c,0).rgb; let hue=d.rgb/max(d.a,1e-4); let g=textureSampleLevel(G,s,c,0); let up=textureSampleLevel(D,s,(p+sun*.013)/u.size,0).a; let form=clamp(1.+(d.a-up)*1.5/(.18+d.a),.32,1.9);
      if (u.day<.5) { let e=d.a*44.; let k=1.-exp(-e*ds); let lit=hue*(l*form*.92*down+.07)+hue*hue*(.18+1.25*d.a)+g.rgb*.9+far.rgb*1.4; C+=T*lit*k; T*=exp(-(1.06-hue*.42)*e*ds); }
      else { let e=(vec3f(1.06)-hue*.97)*d.a*78.+d.a*3.; let k=1.-exp(-d.a*20.*ds); C+=T*hue*(l*form*.50+.16)*k*.34; T*=exp(-e*ds); } }
    if (max(T.x,max(T.y,T.z))<.012) { break; } }
  // the back of the tank: paper by day, and by night the dark of the case with the colors lying on it
  let w=eye+dir*b; let c=clamp(w/u.size,vec3f(.002),vec3f(.998)); let l=textureSampleLevel(L,s,vec3f(c.xy,.02),0).rgb; let th=threads(w.xy); let fibre=(lump(w.xy*260.)*.5+lump(w.xy*vec2f(90.,130.))*.5-.5); let far=textureSampleLevel(F,s,vec3f(c.xy,.12),0).rgb;
  var back=vec3f(0.); if (u.day<.5) { back=vec3f(.0062,.0062,.0066)*(1.+fibre*.3)*(.35+1.1*c.y+th*.5*c.y*l.x)+far*.34; } else { back=vec3f(.715,.690,.645)*(1.+fibre*.055)*(l*(.80+.085*th)+.20)*(1.-.10*length((uv-.5)*vec2f(1.1,1.)))+far*.05; }
  C+=T*back; let was=textureLoad(B,vec2i(f.xy),0).rgb; return vec4f(mix(was,max(C,vec3f(0.)),u.mix),1.);
}`;
export const SOFT = SCREEN + /* wgsl */`
@group(0) @binding(1) var I:texture_2d<f32>; @group(0) @binding(2) var s:sampler;
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f { _=u.dt; let n=vec2f(textureDimensions(I)); let c=f.xy*4.; var o=vec3f(0.); var t=0.; for (var y=-2;y<=2;y++) { for (var x=-2;x<=2;x++) { let q=vec2f(f32(x),f32(y)); let w=exp(-dot(q,q)*.32); o+=min(textureSampleLevel(I,s,(c+q*2.)/n,0).rgb,vec3f(6.))*w; t+=w; } } return vec4f(o/t,1.); }`;
export const LAST = SCREEN + /* wgsl */`
@group(0) @binding(1) var I:texture_2d<f32>; @group(0) @binding(2) var J:texture_2d<f32>; @group(0) @binding(3) var K:texture_2d<f32>; @group(0) @binding(4) var s:sampler;
fn film(x:vec3f)->vec3f { return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.)); }
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f { let uv=f.xy/u.res; let i=textureSampleLevel(I,s,uv,0).rgb; var c=i; if (u.day<.5) { let g=textureSampleLevel(J,s,uv,0).rgb*.16+textureSampleLevel(K,s,uv,0).rgb*.20; c=film((i*.86+g)*1.25); c=pow(c,vec3f(1./2.2)); } else { c=pow(clamp(i,vec3f(0.),vec3f(1.)),vec3f(1./2.2)); }
  return vec4f(c+(grain(f.xy+u.seed*7.)-.5)/255.,1.); }`;
