// The light. Nothing is painted on: a note that sounds makes its ink give off light, and that light is followed from there.
//   PACK    what gives off light and what stops it, at a quarter of the ink's size, and then halved again and again (MIP), so that a wide look costs as much as a narrow one
//   GATHER  at every place in the water: how much light comes from every side, through the ink in between, off the glass, the floor and the wall. Light that was scattered before is in it too, so it goes round as often as it likes
//   PHOTON  single rays from the ink, bent by the thicker water of every plume they pass and by the ripples that mirror them back down. Where they come together there is a bright thread, and beside it there is less: caustics
import { HEAD } from './water.wgsl.js'; import { STOCK } from './sheet.wgsl.js';
/** What the ink and the water are made of. Per height of the tank: how much light is lost on the way, and how much of that comes out again. */
export const MATTER = STOCK + /* wgsl */`
const WATER_LOSS=vec3f(.150,.085,.075); const WATER_HAZE=.032; const INK_LOSS=46.; const INK_HAZE=17.; const GLOW=820.; const PI=3.14159265;
/** Ink is heavier than water and bends light more: how much a ray turns for each step in how much ink there is. Rays to the eye and rays to the wall use the same number. */
const BEND=.085;
/** How high the stone behind the tank goes on above the water. */
const WALL=1.55;
/** What a place with this much ink takes away from the light, color by color. Red ink lets red through. */
fn loss(d:vec4f)->vec3f { return WATER_LOSS+WATER_HAZE+max(d.a*1.04-d.rgb,vec3f(0.))*INK_LOSS*(1.+1.9*u.day)+d.a*INK_HAZE*(1.-.45*u.day); }
/** What the ink gives off. By day it works as ink first: it takes light away, and its own light is a warmth in its middle. u.expo: a lot of lamps at once are each turned down a little. */
fn glow()->f32 { return GLOW*u.expo*(1.-.875*u.day); }
/** How much of a lit thing is shown. The rest is what its light does, as on the neck. */
fn held()->f32 { return mix(.23,.44,u.day); }
fn mirror(x:f32,a:f32)->f32 { let m=abs(x)%(2.*a); return select(m,2.*a-m,m>a); }
/** What water keeps to itself where it meets the air: all of it beyond 49 degrees. */
fn inside(c:f32)->f32 { let s2=1.777*(1.-c*c); if (s2>=1.) { return 1.; } let t=sqrt(1.-s2); let a=(1.333*c-t)/(1.333*c+t); let b=(c-1.333*t)/(c+1.333*t); return .5*(a*a+b*b); }
/** What the room sends into the water from all sides, beside the window's own beam. d points to where it comes from. */
fn room(d:vec3f,day:f32)->vec3f { return mix(vec3f(.062,.059,.055),vec3f(.62,.61,.59),day)*(.62+.55*max(d.y,0.)+.45*max(d.z,0.)); }
`;
export const PACK = HEAD + MATTER + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var L:texture_3d<f32>; @group(0) @binding(3) var F:texture_3d<f32>; @group(0) @binding(4) var OE:texture_storage_3d<rgba16float,write>; @group(0) @binding(5) var OX:texture_storage_3d<rgba16float,write>; @group(0) @binding(6) var s:sampler;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.nl)) { return; } var d=vec4f(0.); var l=vec4f(0.); for (var i=0;i<8;i++) { let q=(vec3f(g)+.5+(vec3f(f32(i&1),f32((i>>1)&1),f32(i>>2))-.5)*.5)/u.nl; d+=textureSampleLevel(D,s,q,0); l+=textureSampleLevel(L,s,q,0); } d*=.125; l*=.125;
  let lit=textureLoad(F,g,0).rgb/(4.*PI); let hue=min(d.rgb/max(d.a,1e-4),vec3f(1.)); textureStore(OE,g,vec4f(l.rgb*glow()+lit*(WATER_HAZE+hue*d.a*INK_HAZE),d.a+dot(l.rgb,vec3f(.33)))); textureStore(OX,g,vec4f(loss(d),d.a+dot(l.rgb,vec3f(.33))));
}`;
export const MIP = /* wgsl */`
@group(0) @binding(0) var A:texture_3d<f32>; @group(0) @binding(1) var O:texture_storage_3d<rgba16float,write>; @group(0) @binding(2) var s:sampler;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) { let n=textureDimensions(O); if (any(g>=n)) { return; } var c=vec4f(0.); for (var i=0u;i<8u;i++) { c+=textureSampleLevel(A,s,(vec3f(g)+.25+.5*vec3f(f32(i&1u),f32((i>>1u)&1u),f32(i>>2u)))/vec3f(n),0.); } textureStore(O,g,c*.125); }`;
export const GATHER = HEAD + MATTER + /* wgsl */`
@group(0) @binding(1) var A:texture_3d<f32>; @group(0) @binding(2) var X:texture_3d<f32>; @group(0) @binding(3) var R0:texture_3d<f32>; @group(0) @binding(4) var G0:texture_3d<f32>; @group(0) @binding(5) var B0:texture_3d<f32>; @group(0) @binding(6) var s:sampler;
@group(0) @binding(7) var OR:texture_storage_3d<rgba16float,write>; @group(0) @binding(8) var OG:texture_storage_3d<rgba16float,write>; @group(0) @binding(9) var OB:texture_storage_3d<rgba16float,write>; @group(0) @binding(10) var OF:texture_storage_3d<rgba16float,write>;
fn turn(v:vec3f)->vec3f { let q=u.spin; return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
/** The light that falls on a surface here, facing n. */
fn falls(q:vec3f,n:vec3f)->vec3f { let m=vec4f(.25,n*.5); return max(vec3f(dot(textureSampleLevel(R0,s,q,0),m),dot(textureSampleLevel(G0,s,q,0),m),dot(textureSampleLevel(B0,s,q,0),m)),vec3f(0.)); }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u) {
  if (any(vec3f(g)>=u.nl)) { return; } let h=1./u.nl.y; let x=(vec3f(g)+.5)*h; let K=u.rays; let wide=2.*sqrt(4./K); var sr=vec4f(0.); var sg=vec4f(0.); var sb=vec4f(0.); let far=length(u.size);
  let start=.35+.5*fract(u.seed*.618034); // the same for every place, so that what is left of the error is smooth and moves, and the eye takes it for light
  for (var i=0.;i<K;i+=1.) { let z=1.-(2.*i+1.)/K; let a=i*2.39996323; let r=sqrt(max(0.,1.-z*z)); let d=turn(vec3f(r*cos(a),z,r*sin(a))); var T=vec3f(1.); var L=vec3f(0.); var t=h*start; var out=0;
    // the glass at the front and the sides and the surface above are mirrors to whoever looks at them from inside at a slant. The floor and the wall at the back are stone
    let ts=select(1e6,select(x.x/-d.x,(u.size.x-x.x)/d.x,d.x>0.),abs(d.x)>1e-4); let tf=select(1e6,(u.size.z-x.z)/d.z,d.z>1e-4); let tt=select(1e6,(1.-x.y)/d.y,d.y>1e-4);
    var end=min(select(1e6,x.y/-d.y,d.y<-1e-4),select(1e6,x.z/-d.z,d.z<-1e-4)); if (d.y>1e-4) { end=min(end,(2.-x.y)/d.y); } if (d.z>1e-4) { end=min(end,(2.*u.size.z-x.z)/d.z); }
    for (var k=0;k<14;k++) { let fat=max(h,t*wide); let ds=fat*.75; if (t>end) { break; }
      if ((out&1)==0&&t>ts) { out|=1; let f=inside(abs(d.x)); L+=T*(1.-f)*room(d,u.day); T*=f; } if ((out&2)==0&&t>tf) { out|=2; let f=inside(d.z); L+=T*(1.-f)*room(d,u.day); T*=f; } if ((out&4)==0&&t>tt) { out|=4; let f=inside(d.y); L+=T*(1.-f)*room(d,u.day); T*=f; }
      let p=x+d*t; let q=vec3f(mirror(p.x,u.size.x),mirror(p.y,1.),mirror(p.z,u.size.z))/u.size; let m=log2(fat/h); let e=textureSampleLevel(A,s,q,m).rgb; let w=textureSampleLevel(X,s,q,m).rgb; let step=exp(-w*ds); L+=T*e*(1.-step)/max(w,vec3f(1e-3)); T*=step; t+=ds; if (max(T.x,max(T.y,T.z))<.004) { break; } }
    if (t>end||t>far) { let p=x+d*min(end,far*2.); let q=vec3f(mirror(p.x,u.size.x),mirror(p.y,1.),mirror(p.z,u.size.z))/u.size; let n=select(vec3f(0.,1.,0.),vec3f(0.,0.,1.),q.z<q.y); L+=T*stockOf(u.day)/PI*falls(clamp(q,vec3f(.01),vec3f(.99)),n); }
    sr+=L.r*vec4f(1.,d); sg+=L.g*vec4f(1.,d); sb+=L.b*vec4f(1.,d); }
  let k=4.*PI/K; let was=vec3f(textureLoad(R0,g,0).x,textureLoad(G0,g,0).x,textureLoad(B0,g,0).x); let m=select(1.-exp(-u.dt*16.),1.,u.fresh>1.5); let r=mix(textureLoad(R0,g,0),sr*k,m); let gg=mix(textureLoad(G0,g,0),sg*k,m); let b=mix(textureLoad(B0,g,0),sb*k,m); _=was; textureStore(OR,g,r); textureStore(OG,g,gg); textureStore(OB,g,b); textureStore(OF,g,vec4f(r.x,gg.x,b.x,1.));
}`;
/** Each photon starts where the light is, chosen by how much of it there is, and is followed twice: straight, off flat water, which is what GATHER has already counted, and then bent, off the water as it is. The map holds the difference, so clear, still water gives no noise at all. */
export const PHOTON = HEAD + MATTER + /* wgsl */`
@group(0) @binding(1) var A:texture_3d<f32>; @group(0) @binding(2) var X:texture_3d<f32>; @group(0) @binding(3) var H:texture_2d<f32>; @group(0) @binding(4) var<storage,read_write> C:array<atomic<i32>>; @group(0) @binding(5) var s:sampler;
var<private> st:u32; fn rnd()->f32 { st=st*747796405u+2891336453u; let w=((st>>((st>>28u)+4u))^st)*277803737u; return f32((w>>22u)^w)/4294967296.; }
fn lum(c:vec3f)->f32 { return dot(c,vec3f(.35,.45,.20)); }
fn slope(x:vec2f)->vec2f { let q=x/u.size.xz; let n=vec2f(textureDimensions(H)); let e=1./n; let h=2.*u.size.x/n.x; return vec2f(textureSampleLevel(H,s,q+vec2f(e.x,0.),0).x-textureSampleLevel(H,s,q-vec2f(e.x,0.),0).x,textureSampleLevel(H,s,q+vec2f(0.,e.y),0).x-textureSampleLevel(H,s,q-vec2f(0.,e.y),0).x)/h; }
fn fold(p:vec3f)->vec3f { return vec3f(mirror(p.x,u.size.x),clamp(p.y,0.,1.),mirror(p.z,u.size.z))/u.size; }
fn clear(a:vec3f,b:vec3f)->vec3f { var t=vec3f(0.); let r=rnd(); for (var i=0.;i<4.;i+=1.) { t+=textureSampleLevel(X,s,fold(mix(a,b,(i+r)/4.)),1.).rgb; } return exp(-t*distance(a,b)/4.); }
/** Where a ray ends, with the sides and the front unfolded: xy on the map in texels, z how far it went. */
fn land(p:vec3f,d:vec3f)->vec4f { var t=select(1e6,p.y/-d.y,d.y<-1e-4); let tb=select(select(1e6,(2.*u.size.z-p.z)/d.z,d.z>1e-4),p.z/-d.z,d.z<-1e-4); let back=tb<t; t=min(t,tb); let e=p+d*t; let x=mirror(e.x,u.size.x); let k=u.cw.x/u.size.x; if (back) { return vec4f(x*k,(WALL-clamp(e.y,0.,1.))*k,t,1.); } return vec4f(x*k,(WALL+mirror(e.z,u.size.z))*k,t,0.); }
fn put(m:vec4f,j:vec2f,c:vec3f) { let p=vec2i(floor(m.xy+j)); let w=vec2i(u.cw); if (any(p<vec2i(0))||any(p>=w)) { return; } let i=u32(p.x+p.y*w.x)*3u; atomicAdd(&C[i],i32(c.r)); atomicAdd(&C[i+1u],i32(c.g)); atomicAdd(&C[i+2u],i32(c.b)); }
fn thick(p:vec3f)->f32 { return textureSampleLevel(X,s,fold(p),0.).a; }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g:vec3u) {
  st=g.x*1973u+u32(u.seed)*9277u+26699u; _=rnd(); let top=i32(u.look); /* the smallest one that still halves evenly, so that nothing is lost on the way up */ let n=textureDimensions(A,top); let N=n.x*n.y*n.z; var sum=0.; for (var i=0u;i<N;i++) { sum+=lum(textureLoad(A,vec3u(i%n.x,(i/n.x)%n.y,i/(n.x*n.y)),top).rgb); } if (sum<1e-5) { return; }
  var pick=rnd()*sum; var c=vec3u(0u); for (var i=0u;i<N;i++) { let v=vec3u(i%n.x,(i/n.x)%n.y,i/(n.x*n.y)); let w=lum(textureLoad(A,v,top).rgb); if (w>0.) { c=v; } pick-=w; if (pick<=0.) { break; } }
  for (var m=top-1;m>=0;m--) { let z=textureDimensions(A,m)-1u; var w=array<f32,8>(); var t=0.; for (var i=0u;i<8u;i++) { let v=c*2u+vec3u(i&1u,(i>>1u)&1u,i>>2u); w[i]=select(lum(textureLoad(A,min(v,z),m).rgb),0.,any(v>z)); t+=w[i]; } var r=rnd()*t; var k=0u; for (var i=0u;i<8u;i++) { if (w[i]>0.) { k=i; } r-=w[i]; if (r<=0.) { break; } } c=c*2u+vec3u(k&1u,(k>>1u)&1u,k>>2u); }
  let e=textureLoad(A,c,0).rgb; let l=lum(e); if (l<=0.) { return; } let h=1./u.nl.y; let p=(vec3f(c)+vec3f(rnd(),rnd(),rnd()))*h; let y=1.-2.*rnd(); let a=rnd()*2.*PI; let r=sqrt(1.-y*y); let d=vec3f(r*cos(a),y,r*sin(a));
  // straight on to the wall, the floor or the surface. The front and the sides mirror only what comes at a slant
  let hits=land(p,d); let tt=select(1e6,(1.-p.y)/d.y,d.y>1e-4); let up=tt<hits.z; let far=min(tt,hits.z); if (far>6.) { return; } var part=1.; let f=p+d*far; if (f.x<0.||f.x>u.size.x) { part*=inside(abs(d.x)); } if (f.z>u.size.z) { part*=inside(d.z); } if (part<.02) { return; }
  var q=p; var v=d; var T=vec3f(0.); let ds=far/9.; for (var i=0;i<9;i++) { q+=v*ds; let o=textureSampleLevel(X,s,fold(q),0.); T+=o.rgb; if (o.a>.0008) { let b=vec3f(thick(q+vec3f(h,0.,0.)),thick(q+vec3f(0.,h,0.)),thick(q+vec3f(0.,0.,h)))-o.a; let flip=vec3f(select(1.,-1.,i32(floor(q.x/u.size.x))%2!=0),1.,select(1.,-1.,q.z>u.size.z)); _=flip; v+=b/h*BEND*ds; } } v=normalize(v);
  let all=sum*pow(8.,f32(top))*h*h*h; let texel=u.size.x/u.cw.x; let k=e/l*all*4.*PI*part/u.photons/(texel*texel)*exp(-T*ds)*4096.; let j=vec2f(rnd(),rnd())-.5;
  if (!up) { put(hits,j,-k); put(land(q,v),j,k); return; }
  let hit=p+d*tt; let g2=slope(fold(hit).xz*u.size.xz)*vec2f(select(1.,-1.,i32(floor(hit.x/u.size.x))%2!=0),select(1.,-1.,hit.z>u.size.z)); let nn=normalize(vec3f(-g2.x,1.,-g2.y)); let m0=land(hit,vec3f(d.x,-d.y,d.z)); if (m0.z>6.) { return; } let down=k*clear(hit,hit+vec3f(d.x,-d.y,d.z)*m0.z); put(m0,j,-down*inside(d.y)); let w=reflect(v,nn); if (w.y<-1e-3) { put(land(vec3f(q.x,1.,q.z),w),j,down*inside(clamp(dot(v,nn),0.,1.))); }
  // what the surface lets out is bent by every ripple and lands on the stone above the water. Nothing else has counted it, so it is all there
  let o=refract(v,-nn,1.333); if (o.z*select(1.,-1.,hit.z>u.size.z)<-.02&&o.y>.01) { let z=mirror(q.z,u.size.z); let t=z/abs(o.z); let yy=1.+o.y*t; if (yy<WALL) { let b=u.cw.x/u.size.x; put(vec4f(mirror(q.x+o.x*t,u.size.x)*b,(WALL-yy)*b,0.,1.),j,k*(1.-inside(clamp(dot(v,nn),0.,1.)))*.92); } }
}`;
/** The map as light, a little of the last one kept, and the buffer wiped for the next. */
export const SETTLE = HEAD + /* wgsl */`
@group(0) @binding(1) var<storage,read_write> C:array<i32>; @group(0) @binding(2) var B:texture_2d<f32>; @group(0) @binding(3) var O:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u) { if (any(vec2f(g.xy)>=u.cw)) { return; } let i=(g.x+g.y*u32(u.cw.x))*3u; let c=vec3f(f32(C[i]),f32(C[i+1u]),f32(C[i+2u]))/4096.; C[i]=0; C[i+1u]=0; C[i+2u]=0; textureStore(O,g.xy,vec4f(mix(textureLoad(B,g.xy,0).rgb,clamp(c,vec3f(-60.),vec3f(60.)),1.-exp(-u.dt*6.)),1.)); }`;
export const EASE = /* wgsl */`
@group(0) @binding(0) var A:texture_2d<f32>; @group(0) @binding(1) var O:texture_storage_2d<rgba16float,write>; override gap:i32=1;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u) { let n=vec2i(textureDimensions(A)); if (any(vec2i(g.xy)>=n)) { return; } var c=vec3f(0.); var t=0.; for (var y=-1;y<=1;y++) { for (var x=-1;x<=1;x++) { let w=f32((2-abs(x))*(2-abs(y))); c+=textureLoad(A,clamp(vec2i(g.xy)+vec2i(x,y)*gap,vec2i(0),n-1),0).rgb*w; t+=w; } } textureStore(O,g.xy,vec4f(c/t,1.)); }`;
/** The window's beam, as it reaches the paper behind the water and the floor: through the ink, so a plume has a shadow with a color. */
export const SHADE = HEAD + MATTER + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var H:texture_2d<f32>; @group(0) @binding(3) var O:texture_storage_2d<rgba16float,write>; @group(0) @binding(4) var s:sampler;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u) {
  let n=vec2f(textureDimensions(O)); if (any(vec2f(g.xy)>=n)) { return; } let k=u.size.x/n.x; let m=(vec2f(g.xy)+.5)*k; var p=vec3f(m.x,WALL-m.y,.004); if (m.y>WALL) { p=vec3f(m.x,.004,m.y-WALL); } if (p.y>1.) { textureStore(O,g.xy,vec4f(1.)); return; }
  let l=WINDOW; let end=min((1.-p.y)/l.y,(u.size.z-p.z)/l.z); var t=vec3f(0.); let j=hash(vec3f(vec2f(g.xy),u.seed)); for (var i=0.;i<22.;i+=1.) { t+=loss(textureSampleLevel(D,s,(p+l*end*(i+j)/22.)/u.size,0)); }
  // where the lamp comes in through the surface, each ripple is a weak lens: it gathers light below its crest and thins it beside
  var lens=1.; let up=(1.-p.y)/l.y; let o=p+l*up; let q=vec2f(mirror(o.x,u.size.x),clamp(o.z,0.,u.size.z))/u.size.xz; if (up<end+.01) { let e=3./vec2f(textureDimensions(H)); let w=3.*u.size.x/f32(textureDimensions(H).x); let bent=(textureSampleLevel(H,s,q+vec2f(e.x,0.),0).x+textureSampleLevel(H,s,q-vec2f(e.x,0.),0).x+textureSampleLevel(H,s,q+vec2f(0.,e.y),0).x+textureSampleLevel(H,s,q-vec2f(0.,e.y),0).x-4.*textureSampleLevel(H,s,q,0).x)/(w*w); lens=clamp(1./max(.35,1.+clamp(bent,-9.,9.)*up*.07),.6,1.9); }
  textureStore(O,g.xy,vec4f(exp(-t*end/22.)*lens,1.));
}`;
