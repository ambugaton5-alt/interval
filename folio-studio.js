(()=>{const X=[{bytes:45148,sha256:"6c3f74ff86ca1d10acf204ab2ad3b43000bade80865eefc0c65283241e6c8363"},{bytes:35982,sha256:"7616d5d562b31a47aa381ff281ae475690b415e8094de4b9b80f1f73d3d9d0e1"}],B={day:{angleDeg:141,stops:[{at:0,hex:"#fff"},{at:.18,hex:"#fff"},{at:1,hex:"#EFECE7"}]},night:{center:[.38,.22],radii:[1.85,1.45],lampZ:620,stops:[{at:0,hex:"#DCD4C7"},{at:.22,hex:"#D8D0C3"},{at:.5,hex:"#D4CCC0"},{at:.78,hex:"#CCC5B9"},{at:1,hex:"#C5BEB2"}]}};function G(r,z){let h=z.width,y=z.height;if(h!==512||y!==512)throw Error("Invalid Afterlight atlas");const E=document.createElement("canvas");E.width=h,E.height=y;const M=E.getContext("2d");M.drawImage(z,0,0);let v=M.getImageData(0,0,h,y).data;E.width=E.height=0;const i=Float32Array.from({length:256},(u,n)=>(321**(n/255)-1)/64),l=255/Math.log2(321);let c=0;for(let u=0;r.texImage2D(r.TEXTURE_2D,u,r.RGBA,h,y,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array(v.buffer,v.byteOffset,v.byteLength)),c+=v.byteLength,y!==1;u++){const n=Math.max(1,h/2),o=new Uint8Array(n*y*2),f=h>1?4:0;for(let s=0;s<o.length;s+=4){const p=8*(s/4%n)+8*h*Math.floor(s/(4*n));for(let g=0;g<3;g++){const e=p+g,t=i[v[e]]+i[v[e+f]]+i[v[e+4*h]]+i[v[e+4*h+f]];o[s+g]=Math.round(l*Math.log2(1+16*t))}o[s+3]=255}h=n,y/=2,v=o}return r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),c}const N=(()=>{const r="mixed",z="ivory",h=Object.freeze({nightFinish:z,smoke:!0,neutral:2,quiet:!0,filter:!0,linear:!0,directional:!0,inkLight:!0}),{linear:y,smoke:E,neutral:M,quiet:v,filter:i}=h,l=globalThis.afterlightStats={switches:h,state:"idle",uploads:[]};for(const e of X)e.url="paper/folio/linear-"+e.sha256.slice(0,12)+".webp",e.waiting=new Set,e.state="idle";const c=e=>X[+!!e.night];function u(e){l.url=e.url,l.state=e.state,l.reason=e.reason,l.sha256=e.digest,l.bytes=e.size,l.decodedBytes=e.image?e.image.width*e.image.height*4:0}async function n(e){e.state="loading";const t=performance.now();try{const a=await fetch(e.url,{mode:"same-origin"});if(!a.ok)throw Error("bake HTTP "+a.status);const d=await a.arrayBuffer();if(e.size=d.byteLength,l.requestMs=performance.now()-t,globalThis.crypto?.subtle){const b=await crypto.subtle.digest("SHA-256",d);if(e.digest=Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join(""),e.digest!==e.sha256)throw Error("bake checksum mismatch")}else if(d.byteLength!==e.bytes)throw Error("unexpected bake length");if(e.image=await createImageBitmap(new Blob([d],{type:"image/webp"}),{colorSpaceConversion:"none",premultiplyAlpha:"none"}),e.image.width!==512||e.image.height!==512)throw Error("invalid atlas dimensions");l.readyMs=performance.now()-t,e.state="ready"}catch(a){e.image?.close?.(),e.image=null,e.state="fallback",e.reason=a.message,console.warn("[interval lit] glaze texture unavailable",a.message)}l.url===e.url&&u(e);for(const a of e.waiting)a.host.isConnected&&a.ready&&c(a)===e&&a.schedule(!0);e.waiting.clear()}function o(e){const t=c(e);return t.state==="idle"&&n(t),t.state==="loading"&&(t.waiting.add(e),e.pendingFinish=t),l.url!==t.url&&u(t),t.state==="ready"&&e.pendingFinish===t&&e.faces?.length?!1:(t.state!=="loading"&&(e.pendingFinish=null),t.state==="ready")}function f(e,t,a){const b=c(a),x=b.image,m=t.glazes??=new Map;if(m.has(b)){e.activeTexture(e.TEXTURE0+7),e.bindTexture(e.TEXTURE_2D,m.get(b)),e.activeTexture(e.TEXTURE0);return}const w=performance.now();if(!x||e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)<=7||e.getParameter(e.MAX_TEXTURE_SIZE)<x.height)throw Error("glaze texture unsupported");const _=e.createTexture();if(!_)throw Error("glaze texture allocation failed");e.activeTexture(e.TEXTURE0+7);try{e.bindTexture(e.TEXTURE_2D,_);const T=G(e,x);if(e.uniform1i(e.getUniformLocation(t.p,"u_glaze"),7),e.getError()!==e.NO_ERROR||e.isContextLost())throw Error("glaze texture upload failed");m.set(b,_),l.uploads.push({submissionMs:performance.now()-w,mipBytes:T})}catch(T){throw e.deleteTexture(_),l.reason=T.message,T}finally{e.activeTexture(e.TEXTURE0)}}function s(e,t){return U.begin(e,t)}function p(e,t){if(U.legend(e,t),!!U.neck(e))for(const a of[e.host,e.host.closest(".iv-jam-neck")]){if(!a)continue;const d=t&&e.night?z:null;d&&a.dataset.nightFinish!==d&&(a.dataset.nightFinish=d),d||a.removeAttribute("data-night-finish"),a.toggleAttribute("data-smoke",!!(t&&e.night&&E))}}function g(e,t,a){h.inkLight&&y&&(e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,a.tInk),e.activeTexture(e.TEXTURE0)),e.uniform1f(t.inkAxis??=e.getUniformLocation(t.p,"u_inkLight"),h.inkLight?a.vibMeta?.vert?-1:1:0),!t.afterlight&&(e.uniform1i(e.getUniformLocation(t.p,"u_print"),3),e.uniform4f(e.getUniformLocation(t.p,"u_afterlight"),+M,+v,+i,+y),t.afterlight=!0)}return{begin:s,legend:p,bind:g,release:e=>X.forEach(t=>t.waiting.delete(e)),finish:{mode:r,available:o,bind:f}}})(),S=N.finish,C=(()=>{const{switches:r}=afterlightStats,{day:z,night:h}=B,y=z.angleDeg*Math.PI/180,E=[-Math.sin(y),-Math.cos(y)],M=document.documentElement.style;function v(n){const o=!!n.getExtension("OES_standard_derivatives");return afterlightStats.derivatives=o,(o?`#extension GL_OES_standard_derivatives : enable
#define AFTERLIGHT_DERIV 1
`:"")+`#define PORCELAIN 1
`}function i(n,o){const f=n.clay.positions=new Map;let s=0;for(const p of n.marks)p.type>2||(f.set(p,{x:o[s],y:o[s+1],radius:o[s+3]*n.mMed}),s+=10)}const l=(n,o)=>n.clay?.positions?.get(o)||o.live||o;function c(n,o,f){const s=o.u;f.host.toggleAttribute("data-room",!!f.clay&&r.directional),s.u_room??=n.getUniformLocation(o.p,"u_room");const p=f.clay||afterlightStats.state==="fallback"&&U.neck(f);n.uniform3f(s.u_room,+(!!p&&r.linear),+(!!f.clay&&r.directional),(f.vibMeta?.vert?-1:1)*+(!!f.clay&&r.linear&&r.inkLight))}function u(n,o,f,s,p){const[g,e,t,a]=f.sheet&&f.vp||[0,0,f.W,f.H];let d=Math.max(245,3.1*Math.max(t,a)),b=p?.28:.39,x=t*.5-(p?.95:.74)*d,m=a*.5-(p?.71:.83)*d;if(r.directional){p?(x=t*h.center[0],m=a*h.center[1],d=h.lampZ,b=70/d):(d=1e5,x=t*.5+E[0]*1.1*d,m=a*.5-E[1]*1.1*d);const w=p?t*.5-x:-E[0]*240,_=p?a*.5-m:E[1]*240,T=Math.max(1,Math.hypot(w,_)),I=Math.atan2(w,-_)*180/Math.PI,k=[I.toFixed(2),p,t,a].join(":");f.jam&&f.roomKey!==k&&(f.roomKey=k,M.setProperty("--room-angle",I.toFixed(2)+"deg"),M.setProperty("--cast-x",(1.7*w/T).toFixed(3)+"px"),M.setProperty("--cast-y",(1.7*_/T).toFixed(3)+"px"))}n&&(o.u.u_panel??=n.getUniformLocation(o.p,"u_panel"),n.uniform4f(o.u.u_panel,(x-g)*s,(f.H-m+e)*s,d*s,b))}return{prefix:v,pose:i,point:l,room:c,cast:u}})(),U=(()=>{const r=new URLSearchParams(location.search).get("afterlight")!=="off",z=i=>i.grip||i.host.matches(".udf-board")&&i.svg?.matches("svg.udf-neck");function h(i,l){if(!r||i.clayFailed||!z(i)||!i.pcTrace&&!S.available(i))return null;const c=new Map,u=new Map;for(const n of i.marks||[]){const o=l(n,i.night);o&&c.set(n,o)}if(!c.size&&!i.pcTrace)return null;for(const n of i.silentPoses||[])c.has(n.k)&&u.set(n.k,n);for(const n of i.faces||[])c.has(n.k)&&u.set(n.k,n);return{selected:c,active:u}}function y(i,l){if(z(i)){for(const c of[i.host,i.host.closest(".iv-jam-neck")])c&&(l&&c.dataset.porcelain!==S.mode&&(c.dataset.porcelain=S.mode),l||c.removeAttribute("data-porcelain"));for(const c of i.marks||[])if(c.el){const u=l&&!!i.clayDrawn?.has(c);u!==c.el.hasAttribute("data-glaze")&&c.el.toggleAttribute("data-glaze",u)}}}function E(i,l,c,u,n,o,f){const s=i.livePrev,p=i.clay.selected;if(!s||c.rings.length)return;let g=1/0,e=1/0;for(let t=0;t<l.length;t++){const a=l[t],d=t*10,b=p.get(a);if(!b||a===c||s[d+5]<.025)continue;const x=(s[d]-u)/o,m=(n-s[d+1])/o,w=s[d+3]*i.mMed/o,_=x*x+m*m;if(_>(3.25+w)**2||_<.01)continue;const T=(i.clay.active.get(a)?.lift||0)/i.unit/o,I=s[d+5],k=(Math.sqrt(_)-w-.34*T)/Math.max(.4,Math.sqrt(w)*I);if(k>=e)continue;const j=a.type===1?0:a.type===2?1:a.type===0?2:3,A=(a.splitAxis===2?m>0:x*a.splitAxis<0)&&a.splitInk||a.fill,D=(b.id===7?[32,26,24]:b.id===8?i.night?[101,102,108]:[208,200,188]:b.id===6&&a.type===1?[235,219,199]:A).reduce((F,P)=>F*16+Math.round(P/17),0),L=[x,m,-w,(D*4+j)*128+Math.max(0,Math.min(127,8+Math.round(32*T)))];k<g?(e=g,f[1]=f[0],g=k,f[0]=L):(e=k,f[1]=L)}}const M=i=>Math.min(1,Math.max(0,i));function v(i,l,c,u,n,o,f){const{selected:s,active:p}=i.clay,g=i.livePrev;let e=0;for(let t=0;t<c.length;t++){const a=c[t],d=a.k,b=C.point(i,d);if(d===u||!s.has(d)||!a.I)continue;const x=b.x-n,m=b.y-o,w=x*x+m*m,_=b.radius||d.M;if(w<.001||w>36*Math.max(_,u.M)**2)continue;const T=f+.28*(C.point(i,u).radius||u.M),I=(a.lift||0)/i.unit+.32*_;let k=1;for(let j=0;j<l.length&&k>.03;j++){const R=l[j],A=j*10;if(R===d||R===u||!(R.glass||s.has(R))||g[A+5]<.01)continue;const q=g[A]-n,D=g[A+1]-o,L=(q*x+D*m)/w;if(L<=.01||L>=.99)continue;const F=g[A+3]*i.mMed,P=Math.hypot(q-L*x,D-L*m)/F;if(P>1.28)continue;const O=(T+L*(I-T)-(p.get(R)?.lift||0)/i.unit)/F,W=s.has(R)?.475-.14*P*P:.053;k*=1-g[A+5]*M((1.25-P)/.53)*M((O+.065)/.12)*M((W-O+.08)/.16)}e+=Math.round(k*7)*8**t}return e}return{enabled:r,neck:z,begin:h,legend:y,visibility:v,neighbours:E}})(),H={edge:`
~4 ~e u_panel;
`,cast:`
if(v_c.z>9.){
~0 top=floor(v_h.x)/16.,foot=max(0.,top-3.68*v_c.w);
~1 dir=(u_panel.xy-v_p)/u_panel.z;
~0 shadow=0.;
for(int i=0;i<5;i++){
~0 a=~0(i)*2.399963;
~1 ray=dir+u_panel.w*sqrt((~0(i)+.5)*.2)*~1(cos(a),sin(a));
~0 t=~7(-dot(q,ray)/max(.001,dot(ray,ray)),foot,top);
~0 d=min(~a(q+ray*foot,v_c.z,v_c.w),
~a(q+ray*top,v_c.z,v_c.w));
d=min(d,~a(q+ray*t,v_c.z,v_c.w));
~0 pen=.42+.38*u_panel.w*t;
shadow+=1.-~3(-pen,pen,d);
}
~c=~e(~2(1.-.2*al*shadow),1.);
~6;
}
`,optics:`
#ifdef PORCELAIN
~4 ~j u_glaze;
~4 ~e u_afterlight;
~4 ~j u_print;
~4 ~0 u_inkLight;
~0 afterVariance(~2 n,~0 pxSize,~0 lip){
if(u_afterlight.z<.5)~6 0.;
#ifdef AFTERLIGHT_DERIV
~2 dx=dFdx(n),dy=dFdy(n);
~6 min(.33,(dot(dx,dx)+dot(dy,dy))*.25);
#else
~0 turn=pxSize*(.188+9.6*lip);
~6 min(.33,.25*turn*turn);
#endif
}
~0 afterSpec(~0 cosine,~0 exponent,~0 variance){
~0 fit=1./(1.+exponent*variance);
~6 fit*pow(max(0.,cosine),exponent*fit);
}
void afterNeighbour(inout ~2 base,~e obj,~1 pos,~2 refl,~0 lip,
~0 z,~0 pxSize,~0 variance,~1 panel){
if(obj.z>=0.)~6;
~0 code=floor(obj.w+.5);
~0 h=mod(code,128.)/32.-.25,size=-obj.z;
~0 shape=mod(floor(code/128.),4.);
~0 dye=floor(code/512.);
~1 delta=obj.xy-pos;
~0 d=max(.001,~f(delta));
~1 dir=delta/d;
~0 above=h+.41*size-z;
~0 elevation=~7(dot(delta,panel)/dot(panel,panel),0.,max(0.,above));
~0 pen=pxSize+.032+elevation*mix(.39,.28,~5);
~0 kind=shape==0.?1.:shape==1.?2.:shape==2.?0.:1.25;
~0 gap=clayEdge((delta-panel*elevation)/size,kind)*size;
~0 shadow=(1.-~3(-pen,pen,gap))*~3(.0,.14,above);
~0 dz=h+.205*size-z;
~0 range=~f(~1(max(.0,d-size),dz));
~0 nearField=(1.-~3(.55,2.95,range/size))/(1.+2.2*range*range/(size*size));
~0 side=max(0.,dot(dir,pos));
~2 ~d=pow(mod(floor(dye/~2(256.,16.,1.)),16.)/15.,~2(2.2));
~2 beam=~8(~2(dir*max(.12,d-.72*size),dz));
~0 spec=afterSpec(dot(beam,refl),11.,variance);
~0 aperture=nearField*side*side*~3(.56,.86,~f(pos));
base*=1.-.49*shadow;
if(u_afterlight.x>.5){
~0 Y=dot(base,afterWeights);
~2 ~v=base*min(7.,dot(~d,afterWeights)/max(.0001,Y));
~d=mix(~v,~d,u_afterlight.x>1.5?.29:0.);
}
if(u_afterlight.w>.5){
~0 blocked=~7(.25*aperture*(.12*lip+.39*spec+.011+.064*lip),0.,1.);
base=mix(base,~d*(1.-.49*shadow),blocked);
}else{
base=mix(base,~d,aperture*(.12*lip+.39*spec));
base+=~d*aperture*(.011+.064*lip)*(1.-shadow);
}
}
#endif
`,face:`
#ifdef PORCELAIN
if(glazed){
~0 variance=afterVariance(normal,pxSize,lip);
~0 col=kind==0.?0.:kind==2.?1.:kind==1.?2.:3.;
~1 tile=~1(col,custom?3.:pearl?2.:black?1.:0.);
~1 panel=mix(~1(-.74,.83),~1(-.95,.71),~5);
~1 extent=u_vp.z>.5?u_vp.zw:u_size;
~0 distanceToPanel=max(245.,3.1*max(extent.x,extent.y));
panel-=room*extent*~1(1.,-1.)/distanceToPanel;
~1 drift=-.62*panel*~1(1.,-1.);
~1 offset=(room*.24+drift*v_i.b/radius)*(1.-lip);
~1 atlas=(tile+.5+~7((xy+offset)*(13./32.),~1(-.46875),~1(.46875)))*.25;
~0 bias=.5*log2(1.+8.*variance);
~2 coat=~9(u_glaze,atlas,bias).rgb;
base=(exp2(coat*log2(321.))-1.)/64.;
base*=1.-.57*~s;
~0 air=~7(v_i.b/radius,0.,1.);
~0 delta=dot(normal.xy,L.xy-~8(~2(panel,1.)).xy);
base*=1.+~7(delta*.25-.055*air*lip,-.17,.17);
~0 bodyY=dot(base,afterWeights);
if(matId==6.&&kind==2.){
~0 body=max(0.,base.g-base.r);
base+=~2(3.1,-.92,-.21)*body;
if(~5>.5)base*=1.+1.38*(1.-~3(.036,.17,bodyY));
}else if(matId==6.&&(kind==0.||kind==1.25)){
bool home=kind==0.;
~2 oldDye=home?~2(.37,.017,.015):~2(.014,.061,.284);
~0 diffuse=home?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
~2 dye=v_k.rgb*2.34*mix(.52,.15,~5);
base=max(~2(0.),base+diffuse*(dye-oldDye));
}
~0 altitude=z+v_i.b/radius;
afterNeighbour(base,v_g,pos,r,lip,altitude,pxSize,variance,panel);
afterNeighbour(base,v_h,pos,r,lip,altitude,pxSize,variance,panel);
for(int j=0;j<6;j++){
if(~0(j)>=u_nL)break;
~0 visible=mod(floor((v_i.g+.5)/exp2(3.*~0(j))),8.)/7.;
if(visible<.01||inset>.31||lab+labSeam>.01)continue;
~1 v=u_L[j].xy-p;
~0 d=max(.1,~f(v));
~0 sourceRadius=max(.1,u_emit[j].x);
~0 dx=max(.075,clayEdge(v/sourceRadius,u_emit[j].y)+.113);
~0 dz=(u_L[j].w/~b-altitude*radius)/sourceRadius+.32;
~2 ray=~8(~2(v/d*dx,dz));
~0 gap2=dx*dx+dz*dz;
~0 facing=max(0.,dot(normal,ray));
~0 side=max(0.,dot(g,v/d));
~0 area=.32/(.41+gap2)*(1.-~3(3.4,4.85,dx));
~0 band=1.-~3(.023,.31,inset);
~0 diffuse=band*side*(.18+.82*facing);
~0 arc=reflectedArc(v/d,ray,r,dx,variance);
~0 reflection=side*facing*band*(1.3*arc+.29*afterSpec(dot(ray,r),9.,variance));
~2 response=(.10+.25*min(base,~2(.8)))*diffuse+(.46+.38*fresnel)*reflection;
~2 dye=wallDye(u_emit[j],u_LC[j],v/sourceRadius,dx);
~n+=visible*dye*noteGain(u_L[j].z,noteStops())*response*area*mix(1.21,2.68,~5);
~1 axis=u_inkLight<0.?~1(0.,1.):~1(1.,0.);
~0 along=dot(v,axis);
if(abs(u_inkLight)>.5 && inset<.18 && abs(along)<4.*radius && r.z<-.08){
~1 hit=p-r.xy*(altitude*radius/r.z);
~1 tap=hit*~g/~q;
~1 dist=(hit-u_L[j].xy)/sourceRadius;
~e ~d=~9(u_print,tap);
~2 ink=pow(max(~d.rgb,~2(.001)),~2(2.2));
~0 falloff=side*~3(.08,.3,-r.z)/(.82+dot(dist,dist));
~n+=mix(.15,.44,~5)*visible*~d.a*(.23+.77*ink)*dye*u_L[j].z*falloff*lip;
}
}
}else
#endif
`,paper:`
if(u_room.y>.5){
~2 key=~8(~2(-.48,.56,.67));
if(u_vnight>.5 && u_vp.z>.5){
~1 pixel=u_vp.xy+~1(p.x,u_size.y-p.y);
key=~8(~2(u_vp.z*.24-pixel.x,pixel.y-u_vp.w*.16,150.));
}
~0 slope=dot(n.xy,key.xy);
~0 relief=~7(slope/max(key.z,.32),-.32,.32);
Ls=key;
ns=~7(dot(n,Ls),0.,1.);
Ks=mix(.54,.32,u_vnight)/max(Ls.z,.28);
ao*=~7(1.+.14*relief*(.4+.6*icov),.95,1.05);
}
`,emission:`#ifndef LITE
~0 radM=13.*sc;
~0 height=L.w/radM+(u_T[j].w<-2.5?.24:0.);
~0 gap=sd/radM;
if(gap<2.25+3.*height && vis>0. && u_T[j].w!=-2.){
~0 focus=0.;
~0 width=.054+.17*height+.46*~b/(radM*~g);
if(gap<1.+3.*height)for(int i=0;i<7;i++){
~0 angle=-.075-.138*~0(i);
~1 outward=~1(cos(angle),sin(angle));
~1 exitPt=~1(-.065,.13)+.065*outward;
~1 beam=~8(exitPt-~1(-.38,.30));
~1 ray=refract(beam,-outward,1.51);
if(ray.y<-.02){
~0 landing=exitPt.x-(exitPt.y+height)*ray.x/ray.y;
~0 offset=(gap-landing)/width;
focus+=-ray.y*dot(beam,outward)*exp(-.5*offset*offset);
}
}
~0 spill=exp(-max(0.,gap)/(.43+.45*height));
~0 exitAngle=dot(q/max(.01,~f(q)),~1(.063,-.072));
~0 aperture=~7(1.+3.1*exitAngle,.62,1.36);
~0 clear=~3(.012,.17,gap+.55*height);
~0 caustic=.96*.054*focus/(7.*width);
~0 exitLight=mix(1.44,11.8,u_vnight)*(.94*spill+3.65*caustic);
direct+=on*L.z*vis*relief*(1.-m)*clear*aperture*exitLight/(1.+height);
}
#endif
`};window.IntervalFolio.afterlight={Afterlight:N,Porcelain:U,Finish:S,Studio:C,shaders:H}})();
