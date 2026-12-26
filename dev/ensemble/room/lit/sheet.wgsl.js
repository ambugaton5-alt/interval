// The sheet that the whole app is printed on, taken from the neck so that a light does the same thing to it here as there. Change it there first, then here:
//   STOCK   dev/render/face/stock.wgsl, and the tooth and the clouds of sheet.wgsl: what the paper sends back by day and by night, and where its fibres lie. The fibres themselves are made by dev/render/face/paper.js
//   FILM    dev/render/face/show.wgsl: Gran Turismo 7's film curve (Polyphony Digital 2025, MIT) with the neck's own shoulder and gamut
// and two rules of the neck's light (INK.md, Whose light):
//   What a small light h over the paper gives a spot r away is h / (r r + h h)^1.5, and it comes in low, so a fibre that leans towards it is bright and one that leans away is dark.
//   A lit mark is shown darker than it is, and what it throws is not: THROW, 12 by night and 2 by day.
export const MM = 75; // how high the tank is, in millimetres of that sheet
export const STOCK = /* wgsl */`
const MM=${MM}.;
fn hash2(p:vec2i)->u32 { var x=u32(p.x*73856093)^u32(p.y*19349663); x^=x>>16u; x*=0x7feb352du; x^=x>>15u; x*=0x846ca68bu; return x^(x>>16u); }
fn wave(p:vec2f)->f32 { let c=floor(p); let f=p-c; let w=f*f*(3.-2.*f); let q=vec2i(c); let h=vec4f(f32(hash2(q)>>8u),f32(hash2(q+vec2i(1,0))>>8u),f32(hash2(q+vec2i(0,1))>>8u),f32(hash2(q+vec2i(1,1))>>8u))/8388608.-1.; return mix(mix(h.x,h.y,w.x),mix(h.z,h.w,w.x),w.y); }
/** Slope x, slope y, height, stray hair. Three patches of the same square, each picked from anywhere in it, melt into one another, so nothing repeats. */
fn stockAt(T:texture_2d<f32>,S:sampler,mm:vec2f,ppm:f32)->vec4f {
  let g=mm/15.; let k=vec2f(g.x-.57735*g.y,1.1547*g.y); let c=floor(k); let f=k-c; let up=f.x+f.y<1.; var w=vec3f(1.-f.x-f.y,f.y,f.x); if (!up) { w=vec3f(f.x+f.y-1.,1.-f.y,1.-f.x); } w=w*w*w; w/=w.x+w.y+w.z; let q=vec2i(c); let lod=max(0.,log2(51.2/ppm)-.15);
  var v=array<vec2i,3>(q,q+vec2i(0,1),q+vec2i(1,0)); if (!up) { v=array<vec2i,3>(q+vec2i(1,1),q+vec2i(1,0),q+vec2i(0,1)); } var o=vec4f(0.); for (var j=0;j<3;j++) { let h=hash2(v[j]); o+=w[j]*textureSampleLevel(T,S,mm/40.+vec2f(f32(h&0xffffu),f32(h>>16u))/65536.,lod); } return vec4f(o.xyz/length(w),o.w); }
fn stockOf(day:f32)->vec3f { return mix(vec3f(.0206,.0192,.0176)*.8,vec3f(.478,.446,.399),day); }
fn bare(day:f32,mm:vec2f,pap:vec4f)->vec3f { return stockOf(day)*(1.+.010*wave(mm*.17)+.008*wave(mm*.5+9.)+.012*pap.z+.05*pap.w); }
/** Which way the paper leans, x to the right and y down the sheet. */
fn lean(day:f32,pap:vec4f)->vec2f { return -pap.xy*mix(2.1,1.75,day); }
/** The window of the room: up on the left, a third of the way to the top of the sky. This much of its light lies on bare paper, so that the sheet here is as bright as the sheet under the neck. */
fn window(day:f32)->f32 { return mix(1.60,1.345,day); }
const WINDOW=vec3f(-.547,.636,.545);
fn raked(t:vec2f)->f32 { return clamp(1.+dot(t,vec2f(-.652,-.758)),.25,2.2); }
fn throwOf(day:f32)->f32 { return mix(12.,2.,day); }
`;
export const FILM = /* wgsl */`
const PK=2.5;
fn curve(x:f32)->f32 { let k=.556; if (x<.444*PK) { return mix(.538*pow(max(x,0.)/.538,1.28),x,smoothstep(0.,.538,x)); } return PK*.444+PK*k-PK*k*exp(.444/k)*exp(-x/(k*PK)); }
fn pq(c:vec3f)->vec3f { let y=pow(max(c,vec3f(0))/100.,vec3f(.1593017578125)); return pow((.8359375+18.8515625*y)/(1.+18.6875*y),vec3f(78.84375)); }
fn unpq(c:vec3f)->vec3f { let y=pow(max(c,vec3f(0)),vec3f(1./78.84375)); return 100.*pow(max(y-.8359375,vec3f(0))/(18.8515625-18.6875*y),vec3f(1./.1593017578125)); }
fn toI(c:vec3f)->vec3f { let l=pq(vec3f(dot(c,vec3f(1688,2146,262)),dot(c,vec3f(683,2951,462)),dot(c,vec3f(99,309,3688)))/4096.); return vec3f(.5*l.x+.5*l.y,dot(l,vec3f(6610,-13613,7003))/4096.,dot(l,vec3f(17933,-17390,-543))/4096.); }
fn fromI(c:vec3f)->vec3f { let l=unpq(vec3f(c.x+.00860904*c.y+.11103*c.z,c.x-.00860904*c.y-.11103*c.z,c.x+.560031*c.y-.320627*c.z)); return max(vec3f(dot(l,vec3f(3.43661,-2.50645,.0698454)),dot(l,vec3f(-.79133,1.9836,-.192271)),dot(l,vec3f(-.0259499,-.0989137,1.12486))),vec3f(0)); }
fn fit(c0:vec3f)->vec3f { let y=max(dot(c0,vec3f(.2126,.7152,.0722)),0.); let lo=min(c0.r,min(c0.g,c0.b)); var c=select(c0,mix(vec3f(y),c0,y/max(y-lo,1e-5)),lo<0.); let hi=max(c.r,max(c.g,c.b)); let rich=1.-min(c.r,min(c.g,c.b))/max(hi,1e-5); let k=mix(.98,.58,smoothstep(.45,.85,rich)); if (hi<=k) { return c; }
  let to=1.-(1.-k)*exp(-(hi-k)/(1.-k)); let has=y*to/hi; let round=select(.62+.24*(1.-exp(-(y-.62)/.24)),y,y<.62); let e=(1.-smoothstep(.62,.74,rich))*(round-has); let lack=.5*(e+sqrt(e*e+.0004))*smoothstep(k,k+.05,hi); return saturate(mix(c*to/hi,vec3f(to),saturate(lack/max(to-has,1e-4)))); }
/** From light to screen, 0 to 1 and already coded for it. */
fn film(c7:vec3f,day:f32)->vec3f { let c709=c7*mix(1.12,.98,day)*mix(vec3f(1.),vec3f(.972,1.002,1.075),day); let c=max(vec3f(dot(c709,vec3f(.627404,.329283,.043313)),dot(c709,vec3f(.069097,.919540,.011362)),dot(c709,vec3f(.016391,.088013,.895595))),vec3f(0))*2.5;
  let w=toI(c); let s=vec3f(curve(c.x),curve(c.y),curve(c.z)); let top=toI(vec3f(PK)).x; let k=mix(1.-smoothstep(.98,1.16,w.x/top),1.,.7); let q=fromI(vec3f(toI(s).x,w.yz*k)); let o=min(mix(s,q,.65),vec3f(PK))/PK; let r=fit(vec3f(dot(o,vec3f(1.660491,-.587641,-.072850)),dot(o,vec3f(-.124550,1.132900,-.008349)),dot(o,vec3f(-.018151,-.100579,1.118730)))); return select(1.055*pow(r,vec3f(1./2.4))-.055,12.92*r,r<vec3f(.0031308)); }
`;
