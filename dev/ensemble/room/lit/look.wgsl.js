// The camera. It stands in front of the tank, a little over two tank heights away. A ray bends as it goes through the glass into the water, is mirrored by the sides and by the underside of the surface,
// bends a little more where thick ink meets clear water, and ends on the paper behind. On its way it collects what glows, what is lit, and loses what is swallowed.
import { HEAD } from './water.wgsl.js'; import { MATTER } from './light.wgsl.js'; import { FILM } from './sheet.wgsl.js';
import { FRAME } from './voice.js';
const SCREEN = /* wgsl */`
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f { return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.); }
fn grain(p:vec2f)->f32 { return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715)))); }
`;
export const EYE = /* wgsl */`
const AWAY=1.6;
fn eye()->vec3f { return vec3f(u.size.x*.5,.50,u.size.z+AWAY); }
/** Where a place in the water is seen in the picture, through the glass: x and y from 0 to 1, z how much larger than at the middle of the tank. */
fn seen(p:vec3f)->vec3f { let deep=(u.size.z-p.z)/1.333; let mid=u.size.z*.5/1.333; let k=(AWAY+mid)/(AWAY+deep); let e=eye(); let x=e.x+(p.x-e.x)*k; let y=e.y+(p.y-e.y)*k; return vec3f(x/u.size.x,1.-(y-(${FRAME[0]}))/${(FRAME[1] - FRAME[0]).toFixed(4)},k); }
`;
export const LOOK = HEAD + MATTER + SCREEN + EYE + /* wgsl */`
@group(0) @binding(1) var D:texture_3d<f32>; @group(0) @binding(2) var L:texture_3d<f32>; @group(0) @binding(3) var X:texture_3d<f32>; @group(0) @binding(4) var R0:texture_3d<f32>; @group(0) @binding(5) var G0:texture_3d<f32>; @group(0) @binding(6) var B0:texture_3d<f32>; @group(0) @binding(7) var F:texture_3d<f32>;
@group(0) @binding(8) var H:texture_2d<f32>; @group(0) @binding(9) var C:texture_2d<f32>; @group(0) @binding(10) var S:texture_2d<f32>; @group(0) @binding(11) var B:texture_2d<f32>; @group(0) @binding(12) var s:sampler; @group(0) @binding(13) var Paper:texture_2d<f32>; @group(0) @binding(14) var rep:sampler;
fn slope(x:vec2f)->vec2f { let q=x/u.size.xz; let n=vec2f(textureDimensions(H)); let e=1./n; let h=2.*u.size.x/n.x; return vec2f(textureSampleLevel(H,s,q+vec2f(e.x,0.),0).x-textureSampleLevel(H,s,q-vec2f(e.x,0.),0).x,textureSampleLevel(H,s,q+vec2f(0.,e.y),0).x-textureSampleLevel(H,s,q-vec2f(0.,e.y),0).x)/h; }
/** The edge of the glass. Light that has got into a pane runs along in it and comes out where it ends, so the rim is lit by whatever glows nearest. It also has the window in it, up on the left. */
fn rim(px:vec2f,c:vec3f,x:f32,y:f32)->vec3f { let r=u.edge.x; let h=u.res*.5; let q=abs(px-h)-h+r; let d=(length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-r)/u.edge.y; if (d<-2.6) { return c; } let t=smoothstep(-1.7,-1.1,d); let g=textureSampleLevel(F,s,vec3f(clamp(x,.01,.99),clamp(y,.02,.98),.9),0).rgb/(4.*PI)*held(); let side=(px-h)/h; let sky=smoothstep(.2,1.6,dot(side,vec2f(-.65,-.76)))*window(u.day)*mix(.05,.55,u.day);
  let bevel=exp(-pow((d+1.35)/.22,2.)); return mix(c,c*.72+g*.55,t)+bevel*(g*.9+sky)*.55+exp(-pow((d+.15)/.18,2.))*(g*.7+sky*.6); }
/** The sheet behind the water, with the same fibres in the same places as the sheet round the tank. It bends forward into the floor. */
fn paperAt(p:vec3f,back:bool)->vec3f {
  let top=${FRAME[1]}; let mm=u.edge.zw+vec2f(p.x,top-select(-p.z,p.y,back))*MM; let pap=stockAt(Paper,rep,mm,u.edge.y); let t=lean(u.day,pap); let r=.16; var n=vec3f(0.); if (back) { n=normalize(vec3f(t.x,smoothstep(r,0.,p.y)-t.y,1.)); } else { n=normalize(vec3f(t.x,1.,smoothstep(r,0.,p.z)-t.y)); }
  let q=clamp(p/u.size,.5/u.nl,1.-.5/u.nl); let w=vec4f(.25,n*.5); var E=max(vec3f(dot(textureSampleLevel(R0,s,q,0),w),dot(textureSampleLevel(G0,s,q,0),w),dot(textureSampleLevel(B0,s,q,0),w)),vec3f(0.));
  let c=select(vec2f(p.x,WALL+p.z),vec2f(p.x,WALL-p.y),back)*u.cw.x/u.size.x/u.cw; E=max(E+textureSampleLevel(C,s,c,0).rgb,E*.35); let beam=textureSampleLevel(S,s,c,0).rgb*select(raked(t)*mix(.55,.70,u.day),max(0.,dot(n,WINDOW))*mix(.80,1.,u.day),!back);
  return bare(u.day,mm,pap)*(E/PI*mix(throwOf(0.),1.35,u.day)+window(u.day)*beam);
}
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f {
  let uv=f.xy/u.res; let A=u.size.x; let Z=u.size.z; let e=eye(); let aim=vec3f(uv.x*A,${FRAME[0]}+(1.-uv.y)*${(FRAME[1] - FRAME[0]).toFixed(4)},Z-Z*.5/1.333); let air=normalize(aim-e); let p0=e+air*((Z-e.z)/air.z); var T=vec3f(1.); var Lo=vec3f(0.); let was=textureLoad(B,vec2i(f.xy),0).rgb;
  let line=1.+textureSampleLevel(H,s,vec2f(clamp(p0.x/A,0.,1.),.99),0).x*.8;
  if (p0.y>line) { // above the water the sheet goes on, and on it plays the light that the ripples let out. Along the glass the water climbs a little and shines
    let w=p0+air*(Z/-air.z); let c=vec2f(mirror(w.x,A),WALL-w.y)*u.cw.x/A/u.cw; let mm=u.edge.zw+vec2f(w.x,${FRAME[1]}-w.y)*MM; let pap=stockAt(Paper,rep,mm,u.edge.y); let t=lean(u.day,pap); let E=max(textureSampleLevel(C,s,c,0).rgb,vec3f(0.))*step(w.y,WALL)*clamp(1.+t.y*1.1,.1,3.5);
    let up=p0.y-line; let x=clamp(p0.x/A,0.,1.); let edge=textureSampleLevel(F,s,vec3f(x,.985,.93),0).rgb/(4.*PI)*held(); let wet=exp(-pow((up-.0040)/.0020,2.)); let o=bare(u.day,mm,pap)*(E/PI*throwOf(u.day)+window(u.day)*raked(t))*(1.-.45*exp(-pow((up-.0005)/.0012,2.)))+edge*wet*1.2; return vec4f(mix(was,rim(f.xy,o,x,1.),u.mix),1.); }
  var d=vec3f(air.xy/1.333,0.); d.z=-sqrt(1.-dot(d.xy,d.xy)); var p=p0; let tb=Z/-d.z; var turn=1e6; var d2=d; var hit=tb; var back=true;
  if (d.y>1e-5) { let t=(1.-p0.y)/d.y; if (t<tb) { turn=t; let x=p0+d*t; let g=slope(vec2f(mirror(x.x,A),x.z)); d2=reflect(d,normalize(vec3f(-g.x,1.,-g.y))); d2.y=min(d2.y,-.002); d2.z=min(d2.z,-.05); d2=normalize(d2); let a=x.z/-d2.z; let b=1./-d2.y; hit=t+min(a,b); back=a<=b; } } else if (d.y<-1e-5) { let t=p0.y/-d.y; if (t<tb) { hit=t; back=false; } }
  let N=u.steps; let fine=hit/N; let j=fract(grain(f.xy)+u.seed*.61803); var off=vec2f(0.); var bend=vec2f(0.); let texel=1./u.nd.y;
  var at=0.; for (var i=0.;i<N;i+=1.) { if (at>=hit) { break; } var ds=fine; var t=at+j*ds; var way=d; if (t<turn) { p=p0+d*t; } else { p=p0+d*turn+d2*(t-turn); way=d2; } p.x+=off.x; p.y=min(p.y+off.y,1.); let odd=i32(floor(p.x/A))%2!=0; p.x=mirror(p.x,A); if (odd) { way.x=-way.x; } let q=p/u.size;
    if (textureSampleLevel(X,s,q,2.).a<.0006) { ds=min(fine*4.,hit-at+1e-5); } at+=ds; // clear water is crossed in long steps
    let about=textureSampleLevel(X,s,q,1.); let phi=textureSampleLevel(F,s,q,0).rgb/(4.*PI); var em=phi*WATER_HAZE*held(); var w=WATER_LOSS+WATER_HAZE;
    if (about.a>.0004) { let ink=textureSampleLevel(D,s,q,0); let light=textureSampleLevel(L,s,q,0); em+=light.rgb*glow()*held();
      if (ink.a>.0012) { w=loss(ink); let hue=min(ink.rgb/ink.a,vec3f(1.)); let r=textureSampleLevel(R0,s,q,0); let g=textureSampleLevel(G0,s,q,0); let b=textureSampleLevel(B0,s,q,0); let F1=r.yzw*.35+g.yzw*.45+b.yzw*.2; let l=F1/max(length(F1),1e-4);
        // the grid that light is gathered on is coarse. What a thread of ink does to the thread behind it is looked up here, toward where most of the light comes from
        let sh=textureSampleLevel(D,s,(p+l*texel*2.2)/u.size,0).a+textureSampleLevel(D,s,(p+l*texel*6.)/u.size,0).a*1.6; let fine=exp(-max(0.,sh-ink.a*1.3)*texel*2.4*(INK_LOSS*.55+INK_HAZE))*mix(1.,1.45,clamp((ink.a*2.6-sh)/(ink.a*2.6+.02),0.,1.));
        let to=vec3f(dot(r.yzw,way),dot(g.yzw,way),dot(b.yzw,way)); em+=held()*hue*ink.a*INK_HAZE*max(phi+1.7*to/(4.*PI),phi*.3)*fine; }
      if (about.a>.004) { let h=1./u.nl.y; let c=textureSampleLevel(X,s,q,0).a; bend+=vec2f(textureSampleLevel(X,s,q+vec3f(h/A,0.,0.),0).a-c,textureSampleLevel(X,s,q+vec3f(0.,h,0.),0).a-c)/h*ds*BEND; } }
    let step=exp(-w*ds); Lo+=T*em*(1.-step)/max(w,vec3f(1e-3)); T*=step; off+=bend*ds; if (max(T.x,max(T.y,T.z))<.006) { break; } }
  if (max(T.x,max(T.y,T.z))>.006) { var x=select(p0+d*turn+d2*(hit-turn),p0+d*hit,hit<turn); x.x=mirror(x.x+off.x,A); x.y=clamp(x.y+select(0.,off.y,back),0.,1.); x.z=clamp(x.z,0.,Z); Lo+=T*paperAt(x,back); }
  return vec4f(mix(was,rim(f.xy,max(Lo*.96,vec3f(0.)),uv.x,clamp(p0.y,0.,1.)),u.mix),1.);
}`;
export const SOFT = HEAD + SCREEN + /* wgsl */`
@group(0) @binding(1) var I:texture_2d<f32>; @group(0) @binding(2) var s:sampler;
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f { _=u.dt; let n=vec2f(textureDimensions(I)); let c=f.xy*4.; var o=vec3f(0.); var t=0.; for (var y=-2;y<=2;y++) { for (var x=-2;x<=2;x++) { let q=vec2f(f32(x),f32(y)); let w=exp(-dot(q,q)*.32); o+=min(textureSampleLevel(I,s,(c+q*2.)/n,0).rgb,vec3f(24.))*w; t+=w; } } return vec4f(o/t,1.); }`;
/** The neck's own film, so that a light looks here as it does there. A trace of it is spread by the lens, as in any camera. */
export const LAST = HEAD + SCREEN + FILM + /* wgsl */`
@group(0) @binding(1) var I:texture_2d<f32>; @group(0) @binding(2) var J:texture_2d<f32>; @group(0) @binding(3) var K:texture_2d<f32>; @group(0) @binding(4) var s:sampler;
@fragment fn fs(@builtin(position) f:vec4f)->@location(0) vec4f { let uv=f.xy/u.res; let c=textureSampleLevel(I,s,uv,0).rgb*.978+textureSampleLevel(J,s,uv,0).rgb*.012+textureSampleLevel(K,s,uv,0).rgb*.010; return vec4f(film(c,u.day)+(grain(f.xy+u.seed*7.)-.5)/255.,1.); }`;
