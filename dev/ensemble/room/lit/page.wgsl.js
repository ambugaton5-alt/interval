// What the tank does to the page it stands on. The glass stands a little proud of the sheet, as the clay on the neck does, so whatever glows behind it looks out over the paper and lights it by the neck's own law.
import { HEAD } from './water.wgsl.js'; import { STOCK, FILM } from './sheet.wgsl.js'; import { FRAME } from './voice.js';
const PAGE = HEAD + STOCK + /* wgsl */`
struct G { size:vec2f, ppm:f32, m:f32, tank:vec2f, r:f32, open:f32 }
@group(0) @binding(1) var<uniform> g:G; const PROUD=5.; const RIM=2.4; // the glass gathers light and gives it off at its edge, so the sheet beside it gets more than the open face alone would send

`;
/** How much light falls on each spot of the sheet round the tank: from every patch of the glass, h / (r r + h h)^1.5. The last number is made so that its slope says from which side. */
export const SPILL = PAGE + /* wgsl */`
@group(0) @binding(2) var R0:texture_3d<f32>; @group(0) @binding(3) var G0:texture_3d<f32>; @group(0) @binding(4) var B0:texture_3d<f32>; @group(0) @binding(5) var O:texture_storage_2d<rgba16float,write>; @group(0) @binding(6) var s:sampler;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) i:vec3u) {
  let n=textureDimensions(O); if (any(i.xy>=n)) { return; } let all=g.tank+2.*g.m; let p=(vec2f(i.xy)+.5)/vec2f(n)*all-g.m; let N=vec2f(ceil(g.tank.x/11.),ceil(g.tank.y/11.)); let d=g.tank/N; let h2=PROUD*PROUD+dot(d,d)*.06; var E=vec3f(0.); var a=0.;
  for (var y=0.;y<N.y;y+=1.) { for (var x=0.;x<N.x;x+=1.) { let q=(vec2f(x,y)+.5)*d; let up=${FRAME[1]}-q.y/MM; if (up<0.||up>1.) { continue; } let c=vec3f(q.x/g.tank.x,up,.95); let w=vec4f(.25,0.,0.,-.5); let J=max(vec3f(dot(textureSampleLevel(R0,s,c,0),w),dot(textureSampleLevel(G0,s,c,0),w),dot(textureSampleLevel(B0,s,c,0),w)),vec3f(0.)); let r2=dot(p-q,p-q)+h2; let k=d.x*d.y/(6.2832*sqrt(r2)); E+=J*k*PROUD/r2; a+=dot(J,vec3f(.2126,.7152,.0722))*k; } }
  _=u.dt; textureStore(O,i.xy,vec4f(E,a));
}`;
export const GROUND = PAGE + FILM + /* wgsl */`
@group(0) @binding(2) var L:texture_2d<f32>; @group(0) @binding(3) var Paper:texture_2d<f32>; @group(0) @binding(4) var s:sampler; @group(0) @binding(5) var rep:sampler;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f { return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.); }
fn box(p:vec2f)->f32 { let h=g.tank*.5; let q=abs(p-h)-h+g.r; return length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-g.r; }
fn at(p:vec2f)->vec4f { let all=g.tank+2.*g.m; let q=(p+g.m)/all; let e=smoothstep(vec2f(0.),vec2f(.12),q)*smoothstep(vec2f(0.),vec2f(.12),1.-q); return textureSampleLevel(L,s,q,0)*e.x*e.y; }
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f {
  let mm=f.xy/g.ppm; let p=mm-u.edge.zw; let pap=stockAt(Paper,rep,mm,g.ppm); let t=lean(u.day,pap); let l=at(p); let y=dot(l.rgb,vec3f(.2126,.7152,.0722)); let k=1.6; let from_=vec2f(at(p+vec2f(k,0.)).a-at(p-vec2f(k,0.)).a,at(p+vec2f(0.,k)).a-at(p-vec2f(0.,k)).a)/(2.*k);
  let lit=l.rgb/3.14159*RIM*throwOf(u.day)*clamp(1.+dot(t,from_)/max(y,1e-6),.1,3.5)*step(1e-6,y); let d=box(p); let shade=1.-.34*(1.-smoothstep(-3.,6.,box(p-vec2f(3.6,4.2))))*mix(.8,1.,u.day); let foot=1.-.5*exp(-max(d,0.)/.9);
  return vec4f(film(bare(u.day,mm,pap)*(window(u.day)*raked(t)*shade*foot+lit),u.day)+(fract(52.9829189*fract(dot(f.xy,vec2f(.06711056,.00583715))))-.5)/255.,1.);
}`;
