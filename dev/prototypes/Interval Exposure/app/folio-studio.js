(()=>{const D=[{bytes:45148,sha256:"6c3f74ff86ca1d10acf204ab2ad3b43000bade80865eefc0c65283241e6c8363"},{bytes:35982,sha256:"7616d5d562b31a47aa381ff281ae475690b415e8094de4b9b80f1f73d3d9d0e1"}],B={day:{angleDeg:141,stops:[{at:0,hex:"#fff"},{at:.18,hex:"#fff"},{at:1,hex:"#EFECE7"}]},night:{center:[.24,.16],radii:[1.15,.75],lampZ:150,stops:[{at:0,hex:"#FFF8EC"},{at:.22,hex:"#F1E8DA"},{at:.5,hex:"#B9B1A4"},{at:.78,hex:"#7C766D"},{at:1,hex:"#5F5B55"}]}};function G(s,z){let h=z.width,b=z.height;if(h!==512||b!==512)throw Error("Invalid Afterlight atlas");const w=document.createElement("canvas");w.width=h,w.height=b;const k=w.getContext("2d");k.drawImage(z,0,0);let y=k.getImageData(0,0,h,b).data;w.width=w.height=0;const i=Float32Array.from({length:256},(u,n)=>(321**(n/255)-1)/64),f=255/Math.log2(321);let c=0;for(let u=0;s.texImage2D(s.TEXTURE_2D,u,s.RGBA,h,b,0,s.RGBA,s.UNSIGNED_BYTE,new Uint8Array(y.buffer,y.byteOffset,y.byteLength)),c+=y.byteLength,b!==1;u++){const n=Math.max(1,h/2),o=new Uint8Array(n*b*2),d=h>1?4:0;for(let r=0;r<o.length;r+=4){const p=8*(r/4%n)+8*h*Math.floor(r/(4*n));for(let x=0;x<3;x++){const e=p+x,t=i[y[e]]+i[y[e+d]]+i[y[e+4*h]]+i[y[e+4*h+d]];o[r+x]=Math.round(f*Math.log2(1+16*t))}o[r+3]=255}h=n,b/=2,y=o}return s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR_MIPMAP_LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),c}const O=(()=>{const s="mixed",z="ivory",h=Object.freeze({nightFinish:z,smoke:!0,neutral:2,quiet:!0,filter:!0,linear:!0,directional:!0,inkLight:!0}),{linear:b,smoke:w,neutral:k,quiet:y,filter:i}=h,f=globalThis.afterlightStats={switches:h,state:"idle",uploads:[]};for(const e of D)e.url="paper/folio/linear-"+e.sha256.slice(0,12)+".webp",e.waiting=new Set,e.state="idle";const c=e=>D[+!!e.night];function u(e){f.url=e.url,f.state=e.state,f.reason=e.reason,f.sha256=e.digest,f.bytes=e.size,f.decodedBytes=e.image?e.image.width*e.image.height*4:0}async function n(e){e.state="loading";const t=performance.now();try{const a=await fetch(e.url,{mode:"same-origin"});if(!a.ok)throw Error("bake HTTP "+a.status);const l=await a.arrayBuffer();if(e.size=l.byteLength,f.requestMs=performance.now()-t,globalThis.crypto?.subtle){const m=await crypto.subtle.digest("SHA-256",l);if(e.digest=Array.from(new Uint8Array(m),g=>g.toString(16).padStart(2,"0")).join(""),e.digest!==e.sha256)throw Error("bake checksum mismatch")}else if(l.byteLength!==e.bytes)throw Error("unexpected bake length");if(e.image=await createImageBitmap(new Blob([l],{type:"image/webp"}),{colorSpaceConversion:"none",premultiplyAlpha:"none"}),e.image.width!==512||e.image.height!==512)throw Error("invalid atlas dimensions");f.readyMs=performance.now()-t,e.state="ready"}catch(a){e.image?.close?.(),e.image=null,e.state="fallback",e.reason=a.message,console.warn("[interval lit] glaze texture unavailable",a.message)}f.url===e.url&&u(e);for(const a of e.waiting)a.host.isConnected&&a.ready&&c(a)===e&&a.schedule(!0);e.waiting.clear()}function o(e){const t=c(e);return t.state==="idle"&&n(t),t.state==="loading"&&(t.waiting.add(e),e.pendingFinish=t),f.url!==t.url&&u(t),t.state==="ready"&&e.pendingFinish===t&&e.faces?.length?!1:(t.state!=="loading"&&(e.pendingFinish=null),t.state==="ready")}function d(e,t,a){const m=c(a),g=m.image,v=t.glazes??=new Map;if(v.has(m)){e.activeTexture(e.TEXTURE0+7),e.bindTexture(e.TEXTURE_2D,v.get(m)),e.activeTexture(e.TEXTURE0);return}const E=performance.now();if(!g||e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)<=7||e.getParameter(e.MAX_TEXTURE_SIZE)<g.height)throw Error("glaze texture unsupported");const _=e.createTexture();if(!_)throw Error("glaze texture allocation failed");e.activeTexture(e.TEXTURE0+7);try{e.bindTexture(e.TEXTURE_2D,_);const T=G(e,g);if(e.uniform1i(e.getUniformLocation(t.p,"u_glaze"),7),e.getError()!==e.NO_ERROR||e.isContextLost())throw Error("glaze texture upload failed");v.set(m,_),f.uploads.push({submissionMs:performance.now()-E,mipBytes:T})}catch(T){throw e.deleteTexture(_),f.reason=T.message,T}finally{e.activeTexture(e.TEXTURE0)}}function r(e,t){return U.begin(e,t)}function p(e,t){if(U.legend(e,t),!!U.neck(e))for(const a of[e.host,e.host.closest(".iv-jam-neck")]){if(!a)continue;const l=t&&e.night?z:null;l&&a.dataset.nightFinish!==l&&(a.dataset.nightFinish=l),l||a.removeAttribute("data-night-finish"),a.toggleAttribute("data-smoke",!!(t&&e.night&&w))}}function x(e,t,a){h.inkLight&&b&&(e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,a.tInk),e.activeTexture(e.TEXTURE0)),e.uniform1f(t.inkAxis??=e.getUniformLocation(t.p,"u_inkLight"),h.inkLight?a.vibMeta?.vert?-1:1:0),!t.afterlight&&(e.uniform1i(e.getUniformLocation(t.p,"u_print"),3),e.uniform4f(e.getUniformLocation(t.p,"u_afterlight"),+k,+y,+i,+b),t.afterlight=!0)}return{begin:r,legend:p,bind:x,release:e=>D.forEach(t=>t.waiting.delete(e)),finish:{mode:s,available:o,bind:d}}})(),F=O.finish,N=(()=>{const{switches:s}=afterlightStats,{day:z,night:h}=B,b=z.angleDeg*Math.PI/180,w=[-Math.sin(b),-Math.cos(b)],k=document.documentElement.style;function y(n){const o=!!n.getExtension("OES_standard_derivatives");return afterlightStats.derivatives=o,(o?`#extension GL_OES_standard_derivatives : enable
#define AFTERLIGHT_DERIV 1
`:"")+`#define PORCELAIN 1
`}function i(n,o){const d=n.clay.positions=new Map;let r=0;for(const p of n.marks)p.type>2||(d.set(p,{x:o[r],y:o[r+1],radius:o[r+3]*n.mMed}),r+=10)}const f=(n,o)=>n.clay?.positions?.get(o)||o.live||o;function c(n,o,d){const r=o.u;d.host.toggleAttribute("data-room",!!d.clay&&s.directional),r.u_room??=n.getUniformLocation(o.p,"u_room");const p=d.clay||afterlightStats.state==="fallback"&&U.neck(d);n.uniform3f(r.u_room,+(!!p&&s.linear),+(!!d.clay&&s.directional),(d.vibMeta?.vert?-1:1)*+(!!d.clay&&s.linear&&s.inkLight))}function u(n,o,d,r,p){const[x,e,t,a]=d.sheet&&d.vp||[0,0,d.W,d.H];let l=Math.max(245,3.1*Math.max(t,a)),m=p?.28:.39,g=t*.5-(p?.95:.74)*l,v=a*.5-(p?.71:.83)*l;if(s.directional){p?(g=t*h.center[0],v=a*h.center[1],l=h.lampZ,m=70/l):(l=1e5,g=t*.5+w[0]*1.1*l,v=a*.5-w[1]*1.1*l);const E=p?t*.5-g:-w[0]*240,_=p?a*.5-v:w[1]*240,T=Math.max(1,Math.hypot(E,_)),I=Math.atan2(E,-_)*180/Math.PI,M=[I.toFixed(2),p,t,a].join(":");d.jam&&d.roomKey!==M&&(d.roomKey=M,k.setProperty("--room-angle",I.toFixed(2)+"deg"),k.setProperty("--cast-x",(1.7*E/T).toFixed(3)+"px"),k.setProperty("--cast-y",(1.7*_/T).toFixed(3)+"px"))}n&&(o.u.u_panel??=n.getUniformLocation(o.p,"u_panel"),n.uniform4f(o.u.u_panel,(g-x)*r,(d.H-v+e)*r,l*r,m))}return{prefix:y,pose:i,point:f,room:c,cast:u}})(),U=(()=>{const s=new URLSearchParams(location.search).get("afterlight")!=="off",z=i=>i.host.matches(".udf-board")&&i.svg?.matches("svg.udf-neck");function h(i,f){if(!s||i.clayFailed||!z(i)||!i.pcTrace&&!F.available(i))return null;const c=new Map,u=new Map;for(const n of i.marks||[]){const o=f(n,i.night);o&&c.set(n,o)}if(!c.size)return null;for(const n of i.silentPoses||[])c.has(n.k)&&u.set(n.k,n);for(const n of i.faces||[])c.has(n.k)&&u.set(n.k,n);return{selected:c,active:u}}function b(i,f){if(z(i)){for(const c of[i.host,i.host.closest(".iv-jam-neck")])c&&(f&&c.dataset.porcelain!==F.mode&&(c.dataset.porcelain=F.mode),f||c.removeAttribute("data-porcelain"));for(const c of i.marks||[])if(c.el){const u=f&&!!i.clayDrawn?.has(c);u!==c.el.hasAttribute("data-glaze")&&c.el.toggleAttribute("data-glaze",u)}}}function w(i,f,c,u,n,o,d){const r=i.livePrev,p=i.clay.selected;if(!r||c.rings.length)return;let x=1/0,e=1/0;for(let t=0;t<f.length;t++){const a=f[t],l=t*10,m=p.get(a);if(!m||a===c||r[l+5]<.025)continue;const g=(r[l]-u)/o,v=(n-r[l+1])/o,E=r[l+3]*i.mMed/o,_=g*g+v*v;if(_>(3.25+E)**2||_<.01)continue;const T=(i.clay.active.get(a)?.lift||0)/i.unit/o,I=r[l+5],M=(Math.sqrt(_)-E-.34*T)/Math.max(.4,Math.sqrt(E)*I);if(M>=e)continue;const j=a.type===1?0:a.type===2?1:a.type===0?2:3,R=(a.splitAxis===2?v>0:g*a.splitAxis<0)&&a.splitInk||a.fill,S=(m.id===7?[32,26,24]:m.id===8?i.night?[101,102,108]:[208,200,188]:m.id===6&&a.type===1?[235,219,199]:m.id===6&&a.type===2?[39,108,66]:R).reduce((X,P)=>X*16+Math.round(P/17),0),L=[g,v,-E,(S*4+j)*128+Math.max(0,Math.min(127,8+Math.round(32*T)))];M<x?(e=x,d[1]=d[0],x=M,d[0]=L):(e=M,d[1]=L)}}const k=i=>Math.min(1,Math.max(0,i));function y(i,f,c,u,n,o,d){const{selected:r,active:p}=i.clay,x=i.livePrev;let e=0;for(let t=0;t<c.length;t++){const a=c[t],l=a.k,m=N.point(i,l);if(l===u||!r.has(l)||!a.I)continue;const g=m.x-n,v=m.y-o,E=g*g+v*v,_=m.radius||l.M;if(E<.001||E>36*Math.max(_,u.M)**2)continue;const T=d+.28*(N.point(i,u).radius||u.M),I=(a.lift||0)/i.unit+.32*_;let M=1;for(let j=0;j<f.length&&M>.03;j++){const A=f[j],R=j*10;if(A===l||A===u||!(A.glass||r.has(A))||x[R+5]<.01)continue;const C=x[R]-n,S=x[R+1]-o,L=(C*g+S*v)/E;if(L<=.01||L>=.99)continue;const X=x[R+3]*i.mMed,P=Math.hypot(C-L*g,S-L*v)/X;if(P>1.28)continue;const q=(T+L*(I-T)-(p.get(A)?.lift||0)/i.unit)/X,H=r.has(A)?.475-.14*P*P:.053;M*=1-x[R+5]*k((1.25-P)/.53)*k((q+.065)/.12)*k((H-q+.08)/.16)}e+=Math.round(M*7)*8**t}return e}return{enabled:s,neck:z,begin:h,legend:b,visibility:y,neighbours:w}})(),W={edge:`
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
    float variance=afterVariance(normal,pxSize,lip);
    float col=kind==0.?0.:kind==2.?1.:kind==1.?2.:3.;
    vec2 tile=vec2(col,custom?3.:pearl?2.:black?1.:0.);
    vec2 panel=mix(vec2(-.74,.83),vec2(-.95,.71),u_night);
    vec2 extent=u_vp.z>.5 ? u_vp.zw : u_size;
    float distanceToPanel=max(245.,3.1*max(extent.x,extent.y));
    panel-=room*extent*vec2(1.,-1.)/distanceToPanel;
    // Glaze follows the distant softbox and moves with the lifted blank.
    // The projected page lamp lights the cut and the fine relief separately.
    vec2 drift=-.62*panel*vec2(1.,-1.);
    vec2 offset=(room*.24+drift*v_i.b/radius)*(1.-lip);
    vec2 atlas=(tile+.5+clamp((xy+offset)*(13./32.),vec2(-.46875),vec2(.46875)))*.25;
    // Bias just the baked shoulder when its angular footprint is unresolved.
    // The separate mask reads above keep type and narrow rings at full size.
    float bias=.5*log2(1.+8.*variance);
    vec3 coat=texture2D(u_glaze,atlas,bias).rgb;
    base=(exp2(coat*log2(321.))-1.)/64.;
    base*=1.-.57*isWall;
    float air=clamp(v_i.b/radius,0.,1.);
    // The bake includes incident room and its Fresnel loss. Only perturb
    // its orientation, never add a second directional key or room lobe.
    float delta=dot(normal.xy,L.xy-normalize(vec3(panel,1.)).xy);
    base*=1.+clamp(delta*.25-.055*air*lip,-.17,.17);
    float bodyY=dot(base,afterWeights);
    // Night jade keeps the clear reflection above the lighter pigment.
    bool nightJade=matId==6.&&kind==2.&&u_night>.5;
    if(nightJade)base*=1.+1.38*(1.-smoothstep(.036,.17,bodyY));
    float altitude=z+v_i.b/radius;
    afterNeighbour(base,v_g,pos,r,lip,altitude,pxSize,variance,panel);
    afterNeighbour(base,v_h,pos,r,lip,altitude,pxSize,variance,panel);
    for(int j=0;j<6;j++){
      if(float(j)>=u_nL)break;
      float visible=mod(floor((v_i.g+.5)/exp2(3.*float(j))),8.)/7.;
      if(visible<.01)continue;
      vec2 v=u_L[j].xy-p;
      float d=max(.1,length(v));
      // Nearest luminous arc of the actual source. Project its finite
      // aperture onto the turned glaze and the clay just below it.
      float sourceRadius=max(.1,u_emit[j].x);
      float dx=max(.075,clayEdge(v/sourceRadius,u_emit[j].y)+.113);
      float dz=(u_L[j].w/u_unit-altitude*radius)/sourceRadius+.32;
      vec3 ray=normalize(vec3(v/d*dx,dz));
      float gap2=dx*dx+dz*dz;
      float facing=max(0.,dot(normal,ray));
      float side=max(0.,dot(g,v/d));
      float area=.32/(.41+gap2)*(1.-smoothstep(3.4,4.85,dx));
      float band=1.-smoothstep(.016,.39,inset);
      float line=1.-smoothstep(.004,max(.045,.88*pxSize),abs(inset-.059));
      float diffuse=band*side*(.22+.78*facing);
      float reflection=side*facing*(.55*line+band*afterSpec(dot(ray,r),13.,variance));
      vec3 response=(.087+.29*min(base,vec3(.8)))*diffuse+(.29+.28*fresnel)*reflection;
      bounce+=visible*u_LC[j]*noteGain(u_L[j].z,noteStops())*response*area;
      // Two samples on the exposed string, weighted toward the receiver.
      // The same sector visibility that blocks the foot blocks its return.
      vec2 axis=u_inkLight<0.?vec2(0.,1.):vec2(1.,0.);
      float along=dot(v,axis);
      if(abs(u_inkLight)>.5 && inset<.18 && abs(along)<4.*radius){
        vec2 sampleAt=u_L[j].xy-axis*sign(along)*1.38*sourceRadius;
        vec2 tap=sampleAt*u_dpr/u_res;
        vec2 stepX=axis*.15*sourceRadius*u_dpr/u_res;
        float pigmentMask=.5*(texture2D(u_print,tap-stepX).a+texture2D(u_print,tap+stepX).a);
        vec2 delta=(sampleAt-p)/radius;
        vec3 rayInk=vec3(delta,-altitude);
        float facingInk=max(0.,dot(normal,normalize(rayInk)));
        float falloff=1./(.55+dot(rayInk,rayInk));
        bounce+=.13*visible*pigmentMask*u_LC[j]*u_L[j].z*falloff*facingInk*lip*(1.-labSeam);
      }
    }
  }else
#endif
`,paper:`
// The paper's exposed face keeps its diffuse white. The same linear room
// response is used below the printed stroke and outside its antialias fringe.
if (u_room.y>.5) {
  vec3 key = normalize(vec3(-.48,.56,.67));
  if(u_vnight>.5 && u_vp.z>.5){
    vec2 pixel = u_vp.xy+vec2(p.x,u_size.y-p.y);
    key=normalize(vec3(u_vp.z*.24-pixel.x,pixel.y-u_vp.w*.16,150.));
  }
  // Tilted fibres occlude the fill very slightly on the far side of the cut.
  // Keep mean page brightness and replace the default decorative gloss.
  float slope=dot(n.xy,key.xy);
  float relief=clamp(slope/max(key.z,.32),-.32,.32);
  Ls=key;
  ns=clamp(dot(n,Ls),0.,1.);
  Ks=mix(.54,.32,u_vnight)/max(Ls.z,.28);
  ao*=clamp(1.+.14*relief*(.4+.6*icov),.95,1.05);
}
`,emission:`#ifndef LITE
    // A recessed strip behind a clear rolled foot. Trace meridional
    // rays through the glass into air, then intersect the printed plane.
    // In radius units the roll is .065 wide and its centre is .13 up.
    // Keep the source finite. As the foot rises the ray bundle spreads.
    float radM=13.*sc;
    float height=L.w/radM+(u_T[j].w< -2.5?.24:0.);
    float gap=sd/radM;
    if(gap<1.+3.*height && vis>0. && u_T[j].w!=-2.){
      float focus=0.;
      float width=.054+.17*height+.46*u_unit/(radM*u_dpr);
      for(int i=0;i<7;i++){
        float angle=-.075-.138*float(i);
        vec2 outward=vec2(cos(angle),sin(angle));
        vec2 exitPt=vec2(-.065,.13)+.065*outward;
        vec2 beam=normalize(exitPt-vec2(-.38,.30));
        vec2 ray=refract(beam,-outward,1.51);
        if(ray.y<-.02){
          float landing=exitPt.x-(exitPt.y+height)*ray.x/ray.y;
          float offset=(gap-landing)/width;
          focus+=-ray.y*dot(beam,outward)*exp(-.5*offset*offset);
        }
      }
      // Finite arc, Fresnel transmission and geometric dilution.
      float spill=exp(-max(0.,gap)/(.33+.45*height));
      float caustic=.96*.054*focus/(7.*width);
      direct+=on*L.z*vis*relief*(1.-m)*mix(1.14,6.8,u_vnight)*(.86*spill+2.1*caustic)/(1.+height);
    }
#endif
`};window.IntervalFolio.afterlight={Afterlight:O,Porcelain:U,Finish:F,Studio:N,shaders:W}})();
