// Afterlight. Loaded once per document. No GPU allocation until a measured neck asks.
(() => {
  // Same 128 px optical samples as the original room. Fetch four material
  // rows at a time, so a phone can afford the complete active room at boot.
  const rooms=[
    {bytes:45148,sha256:'6c3f74ff86ca1d10acf204ab2ad3b43000bade80865eefc0c65283241e6c8363'},
    {bytes:35982,sha256:'7616d5d562b31a47aa381ff281ae475690b415e8094de4b9b80f1f73d3d9d0e1'}
  ];
const AfterlightLight={
  "day": {
    "angleDeg": 141,
    "stops": [
      { "at": 0, "hex": "#fff" },
      { "at": 0.18, "hex": "#fff" },
      { "at": 1, "hex": "#EFECE7" }
    ]
  },
  "night": {
    "center": [0.39, 0.16],
    "radii": [1.25, 0.95],
    "lampZ": 480,
    "stops": [
      { "at": 0, "hex": "#F0E8DC" },
      { "at": 0.25, "hex": "#E2D9CC" },
      { "at": 0.55, "hex": "#C2BBB0" },
      { "at": 0.82, "hex": "#9E988F" },
      { "at": 1, "hex": "#858078" }
    ]
  }
}
;
// The atlas is a log encoding of incoming light. A WebGL 1 driver would
// average log codes when generating mips, which loses narrow bright peaks.
// 128 × 128 padded tiles stay aligned until one texel remains per tile.
function AfterlightLevels(gl, image) {
  let w = image.width, h = image.height;
  if (w !== 512 || h !== 512) throw Error('Invalid Afterlight atlas');
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  let data = ctx.getImageData(0, 0, w, h).data;
  canvas.width = canvas.height = 0;
  const linear = Float32Array.from({length: 256}, (_, i) => (321 ** (i / 255) - 1) / 64);
  const gain = 255 / Math.log2(321);
  let bytes = 0;
  for (let level = 0;; level++) {
    gl.texImage2D(gl.TEXTURE_2D, level, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
    bytes += data.byteLength;
    if (h === 1) break;
    const width = Math.max(1, w / 2);
    const next = new Uint8Array(width * h * 2);
    const step = w > 1 ? 4 : 0;
    for (let i = 0; i < next.length; i += 4) {
      const j = 8 * (i / 4 % width) + 8 * w * Math.floor(i / (4 * width));
      for (let c = 0; c < 3; c++) {
        const k = j + c;
        const sum = linear[data[k]] + linear[data[k + step]]
          + linear[data[k + 4 * w]] + linear[data[k + 4 * w + step]];
        next[i + c] = Math.round(gain * Math.log2(1 + 16 * sum));
      }
      next[i + 3] = 255;
    }
    w = width;
    h /= 2;
    data = next;
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return bytes;
}

// Afterlight. Decode only once, on demand, for a measured musical neck.
const Afterlight = (() => {
  const mode='mixed', nightFinish='ivory';
  const switches = Object.freeze({
    nightFinish, smoke:true, neutral:2, quiet:true, filter:true, linear:true, directional:true, inkLight:true
  });
  const {linear, smoke, neutral, quiet, filter} = switches;
  const stats = globalThis.afterlightStats = {switches,state:'idle',uploads:[]};
  for(const room of rooms){
    room.url='paper/folio/linear-'+room.sha256.slice(0,12)+'.webp';
    room.waiting=new Set();
    room.state='idle';
  }
  const roomOf=s=>rooms[Number(!!s.night)];
  function report(room){
    stats.url=room.url; stats.state=room.state; stats.reason=room.reason;
    stats.sha256=room.digest; stats.bytes=room.size;
    stats.decodedBytes=room.image ? room.image.width*room.image.height*4 : 0;
  }
  async function load(room) {
    room.state = 'loading';
    const start = performance.now();
    try {
      const response = await fetch(room.url, {mode: 'same-origin'});
      if (!response.ok) throw Error('bake HTTP ' + response.status);
      const data = await response.arrayBuffer();
      room.size = data.byteLength;
      stats.requestMs = performance.now() - start;
      if (globalThis.crypto?.subtle) {
        const hash = await crypto.subtle.digest('SHA-256', data);
        room.digest = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('');
        if (room.digest !== room.sha256) throw Error('bake checksum mismatch');
      } else if (data.byteLength!==room.bytes) throw Error('unexpected bake length');
      room.image = await createImageBitmap(new Blob([data], {type: 'image/webp'}),
        {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
      if (room.image.width !== 512 || room.image.height !== 512) throw Error('invalid atlas dimensions');
      stats.readyMs = performance.now() - start;
      room.state = 'ready';
    } catch (error) {
      room.image?.close?.();
      room.image = null;
      room.state = 'fallback';
      room.reason = error.message;
      console.warn('[interval lit] glaze texture unavailable', error.message);
    }
    if(stats.url===room.url)report(room);
    for (const s of room.waiting) if (s.host.isConnected && s.ready && roomOf(s)===room) s.schedule(true);
    room.waiting.clear();
  }

  function available(s) {
    const room=roomOf(s);
    if(room.state==='idle')load(room);
    if(room.state==='loading'){
      room.waiting.add(s);
      s.pendingFinish=room;
    }
    if(stats.url!==room.url)report(room);
    // A player can get to the first note before the map arrives. Keep
    // its original material and paper until the last sounding face cools.
    if(room.state==='ready' && s.pendingFinish===room && s.faces?.length)return false;
    if(room.state!=='loading')s.pendingFinish=null;
    return room.state==='ready';
  }

  function bindTexture(gl, program, s) {
    const slot = 7, room=roomOf(s), image=room.image;
    const textures=program.glazes ??= new Map();
    if (textures.has(room)) {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, textures.get(room));
      gl.activeTexture(gl.TEXTURE0);
      return;
    }
    const start = performance.now();
    if (!image || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) <= slot ||
        gl.getParameter(gl.MAX_TEXTURE_SIZE) < image.height) throw Error('glaze texture unsupported');
    const texture = gl.createTexture();
    if (!texture) throw Error('glaze texture allocation failed');
    gl.activeTexture(gl.TEXTURE0 + slot);
    try {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const mipBytes=AfterlightLevels(gl, image);
      gl.uniform1i(gl.getUniformLocation(program.p,'u_glaze'), slot);
      if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('glaze texture upload failed');
      textures.set(room,texture);
      // Includes mip construction and upload submission, not a GPU fence.
      stats.uploads.push({submissionMs: performance.now() - start, mipBytes});
    } catch (error) {
      gl.deleteTexture(texture);
      stats.reason = error.message;
      throw error;
    } finally {
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  function begin(s,selectPaint) {
    return Porcelain.begin(s,selectPaint);
  }
  function legend(s, shown) {
    Porcelain.legend(s, shown);
    if (!Porcelain.neck(s)) return;
    for (const el of [s.host, s.host.closest('.iv-jam-neck')]) {
      if (!el) continue;
      const style = shown && s.night ? nightFinish : null;
      if (style && el.dataset.nightFinish !== style) el.dataset.nightFinish = style;
      if (!style) el.removeAttribute('data-night-finish');
      el.toggleAttribute('data-smoke', !!(shown && s.night && smoke));
    }
  }
  function bind(gl, program, s) {
    if (switches.inkLight && linear) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, s.tInk);
      gl.activeTexture(gl.TEXTURE0);
    }
    // Immutable for this comparison. Context restoration creates a new program.
    gl.uniform1f(program.inkAxis ??= gl.getUniformLocation(program.p,'u_inkLight'),
      !switches.inkLight ? 0 : s.vibMeta?.vert ? -1 : 1);
    if (program.afterlight) return;
    gl.uniform1i(gl.getUniformLocation(program.p,'u_print'),3);
    gl.uniform4f(gl.getUniformLocation(program.p,'u_afterlight'), +neutral, +quiet, +filter, +linear);
    program.afterlight = true;
  }
  // Programs and textures are shared across necks. A detached neck must
  // neither delete another neck's texture nor be retained while it loads.
  return {begin, legend, bind, release: s => rooms.forEach(room=>room.waiting.delete(s)),
    finish: {mode, available, bind: bindTexture}};
})();
const Finish = Afterlight.finish;

// One measured pose is shared by the card, both cast passes and all six lights.
// Keep float positions until the canvas samples them, including during travel.
const Studio = (() => {
  const {switches}=afterlightStats;
  const {day,night}=AfterlightLight;
  const angle=day.angleDeg*Math.PI/180;
  const key=[-Math.sin(angle),-Math.cos(angle)];
  const css=document.documentElement.style;
  function prefix(gl){
    const derivative=!!gl.getExtension('OES_standard_derivatives');
    afterlightStats.derivatives=derivative;
    return (derivative?'#extension GL_OES_standard_derivatives : enable\n#define AFTERLIGHT_DERIV 1\n':'')+'#define PORCELAIN 1\n';
  }
  function pose(s,out){
    const positions=s.clay.positions=new Map();
    let i=0;
    for(const k of s.marks){
      if(k.type>2)continue;
      positions.set(k,{x:out[i],y:out[i+1],radius:out[i+3]*s.mMed});
      i+=10;
    }
  }
  const point=(s,k)=>s.clay?.positions?.get(k) || k.live || k;
  function room(gl,program,s){
    const u=program.u;
    s.host.toggleAttribute('data-room',!!s.clay && switches.directional);
    u.u_room??=gl.getUniformLocation(program.p,'u_room');
    // Keep the paper on the same exposure curve when a missing atlas
    // forces analytic faces. The lamp still reaches the open stock.
    const exposed=s.clay || (afterlightStats.state==='fallback' && Porcelain.neck(s));
    gl.uniform3f(u.u_room,+(!!exposed && switches.linear),+(!!s.clay && switches.directional),
      (s.vibMeta?.vert?-1:1)*+(!!s.clay && switches.linear && switches.inkLight));
  }
  function cast(gl,L,s,unit,dark){
    const [ox,oy,w,h]=s.sheet && s.vp || [0,0,s.W,s.H];
    let z=Math.max(245,3.1*Math.max(w,h)), spread=dark?.28:.39;
    let x=w*.5-(dark?.95:.74)*z,y=h*.5-(dark?.71:.83)*z;
    if(switches.directional){
      // The day window is distant. The finite night source projects from
      // the same registered page coordinate as the paper normal field.
      if(dark){
        x=w*night.center[0]; y=h*night.center[1]; z=night.lampZ;
        spread=70/z;
      }else{
        z=1e5; x=w*.5+key[0]*1.10*z; y=h*.5-key[1]*1.10*z;
      }
      const dx=dark ? w*.5-x : -key[0]*240,dy=dark ? h*.5-y : key[1]*240;
      const length=Math.max(1,Math.hypot(dx,dy));
      const direction=Math.atan2(dx,-dy)*180/Math.PI;
      const sig=[direction.toFixed(2),dark,w,h].join(':');
      if(s.jam && s.roomKey!==sig){
        s.roomKey=sig;
        css.setProperty('--room-angle',direction.toFixed(2)+'deg');
        css.setProperty('--cast-x',(1.7*dx/length).toFixed(3)+'px');
        css.setProperty('--cast-y',(1.7*dy/length).toFixed(3)+'px');
      }
    }
    if (!gl) return;
    L.u.u_panel??=gl.getUniformLocation(L.p,'u_panel');
    gl.uniform4f(L.u.u_panel,(x-ox)*unit,(s.H-y+oy)*unit,z*unit,spread);
  }
  return {prefix,pose,point,room,cast};
})();

// Measured necks only. Leave empty positions, targets and scale dots as ink.
const Porcelain = (() => {
  const enabled = new URLSearchParams(location.search).get('afterlight') !== 'off';
  const neck = s => s.grip || s.host.matches('.udf-board') && s.svg?.matches('svg.udf-neck');
  function begin(s,selectPaint) {
    if (!enabled || s.clayFailed || !neck(s) || (!s.pcTrace && !Finish.available(s))) return null;
    const selected = new Map(), active = new Map();
    for (const k of s.marks || []) {
      const paint = selectPaint(k,s.night);
      if (paint) selected.set(k,paint);
    }
    if (!selected.size && !s.pcTrace) return null;
    for (const a of s.silentPoses || []) if (selected.has(a.k)) active.set(a.k,a);
    for (const a of s.faces || []) if (selected.has(a.k)) active.set(a.k,a);
    return {selected,active};
  }
  function legend(s, shown) {
    if (!neck(s)) return;
    for (const el of [s.host,s.host.closest('.iv-jam-neck')]) {
      if (!el) continue;
      if (shown && el.dataset.porcelain!==Finish.mode) el.dataset.porcelain=Finish.mode;
      if (!shown) el.removeAttribute('data-porcelain');
    }
    for (const k of s.marks || []) if (k.el) {
      const visible = shown && !!s.clayDrawn?.has(k);
      if (visible !== k.el.hasAttribute('data-glaze')) k.el.toggleAttribute('data-glaze',visible);
    }
  }
  // Two strongest nearby reflectors in receiver radii. Reuse the two
  // outline attributes when the rings have already been printed on paper.
  // Negative radius marks a reflector. Never interpret a dashed ring as one.
  function neighbours(s,marks,k,x,y,r,slots) {
    const pose=s.livePrev, selected=s.clay.selected;
    if (!pose || k.rings.length) return;
    let first=Infinity, second=Infinity;
    for(let i=0;i<marks.length;i++){
      const q=marks[i], o=i*10, paint=selected.get(q);
      if (!paint || q===k || pose[o+5]<.025) continue;
      const dx=(pose[o]-x)/r,dy=(y-pose[o+1])/r;
      const size=pose[o+3]*s.mMed/r, d2=dx*dx+dy*dy;
      if(d2>(3.25+size)**2 || d2<.01) continue;
      const h=(s.clay.active.get(q)?.lift || 0)/s.unit/r;
      const weight=pose[o+5];
      const distance=(Math.sqrt(d2)-size-.34*h)/Math.max(.4,Math.sqrt(size)*weight);
      if(distance>=second) continue;
      // Bias height by eight to fit a depressed foot in the seven low bits.
      // Use the actual pair of dyes when a neighbouring stop is split.
      const shape=q.type===1?0:q.type===2?1:q.type===0?2:3;
      const other=q.splitAxis===2 ? dy>0 : dx*q.splitAxis<0;
      const fill=other && q.splitInk || q.fill;
      const rgb=paint.id===7?[32,26,24] : paint.id===8?(s.night?[101,102,108]:[208,200,188]) :
        paint.id===6 && q.type===1?[235,219,199] : fill;
      const color=rgb.reduce((n,c)=>n*16+Math.round(c/17),0);
      const obj=[dx,dy,-size,(color*4+shape)*128+Math.max(0,Math.min(127,8+Math.round(32*h)))];
      if(distance<first){ second=first; slots[1]=slots[0]; first=distance; slots[0]=obj; }
      else { second=distance; slots[1]=obj; }
    }
  }
  // Three bits per lamp. Integrate partial clearance of a finite emitter
  // over the side and crown of an intervening piece as the three poses move.
  const sat = x=>Math.min(1,Math.max(0,x));
  function visibility(s,marks,lamps,receiver,x,y,lift) {
    const {selected,active}=s.clay, pose=s.livePrev;
    let bits=0;
    for (let j=0;j<lamps.length;j++) {
      const src=lamps[j],k=src.k,centre=Studio.point(s,k);
      if(k===receiver || !selected.has(k) || !src.I) continue;
      const dx=centre.x-x,dy=centre.y-y,d2=dx*dx+dy*dy;
      const r=centre.radius || k.M;
      if(d2<.001 || d2>36*Math.max(r,receiver.M)**2) continue;
      const z0=lift+.28*(Studio.point(s,receiver).radius || receiver.M);
      const z1=(src.lift||0)/s.unit+.32*r;
      let vis=1;
      for(let i=0;i<marks.length && vis>.03;i++){
        const q=marks[i],o=i*10;
        if(q===k || q===receiver || !(q.glass || selected.has(q)) || pose[o+5]<.01) continue;
        const u=pose[o]-x,v=pose[o+1]-y,t=(u*dx+v*dy)/d2;
        if(t<=.01 || t>=.99) continue;
        const R=pose[o+3]*s.mMed;
        const radial=Math.hypot(u-t*dx,v-t*dy)/R;
        if(radial>1.28) continue;
        const h=(z0+t*(z1-z0)-(active.get(q)?.lift || 0)/s.unit)/R;
        const height=selected.has(q)?.475-.14*radial*radial:.053;
        vis*=1-pose[o+5]*sat((1.25-radial)/.53)*sat((h+.065)/.12)*sat((height-h+.08)/.16);
      }
      bits+=Math.round(vis*7)*8**j;
    }
    return bits;
  }
  return {enabled,neck,begin,legend,visibility,neighbours};
})();
const shaders={
edge:`
uniform vec4 u_panel;
`,
cast:`
    if(v_c.z>9.){
      // Five rays from this point on the sheet to an extended key.
      // Test the extruded die between foot and crown, including the
      // clearance under a lifted foot. A subpixel cone filters each hit.
      float top=floor(v_h.x)/16., foot=max(0.,top-3.68*v_c.w);
      vec2 dir=(u_panel.xy-v_p)/u_panel.z;
      float shadow=0.;
      for(int i=0;i<5;i++){
        float a=float(i)*2.399963;
        vec2 ray=dir+u_panel.w*sqrt((float(i)+.5)*.2)*vec2(cos(a),sin(a));
        float t=clamp(-dot(q,ray)/max(.001,dot(ray,ray)),foot,top);
        float d=min(sdShape(q+ray*foot,v_c.z,v_c.w),
                    sdShape(q+ray*top,v_c.z,v_c.w));
        d=min(d,sdShape(q+ray*t,v_c.z,v_c.w));
        float pen=.42+.38*u_panel.w*t;
        shadow+=1.-smoothstep(-pen,pen,d);
      }
      gl_FragColor=vec4(vec3(1.-.2*al*shadow),1.);
      return;
    }
`,
optics:`
#ifdef PORCELAIN
uniform sampler2D u_glaze;
uniform vec4 u_afterlight;
uniform sampler2D u_print;
uniform float u_inkLight;
// Mean squared normal change over a pixel, in piece coordinates. A round
// crown is usually resolved. The turned lip can sweep through the entire
// window in one sample. Use the projected roll width without derivatives.
float afterVariance(vec3 n,float pxSize,float lip){
  if(u_afterlight.z<.5)return 0.;
#ifdef AFTERLIGHT_DERIV
  vec3 dx=dFdx(n),dy=dFdy(n);
  return min(.33,(dot(dx,dx)+dot(dy,dy))*.25);
#else
  float turn=pxSize*(.188+9.6*lip);
  return min(.33,.25*turn*turn);
#endif
}

// Convolve a narrow normalized specular lobe with the projected normal
// distribution, retaining the integrated energy when the peak broadens.
float afterSpec(float cosine,float exponent,float variance){
  float fit=1./(1.+exponent*variance);
  return fit*pow(max(0.,cosine),exponent*fit);
}

// Each blank already includes its room. The other piece replaces part of
// that room around the turned shoulder. Use the real height of each foot.
void afterNeighbour(inout vec3 base,vec4 obj,vec2 pos,vec3 refl,float lip,
                    float z,float pxSize,float variance,vec2 panel){
  if(obj.z>=0.)return;
  float code=floor(obj.w+.5);
  float h=mod(code,128.)/32.-.25, size=-obj.z;
  float shape=mod(floor(code/128.),4.);
  float dye=floor(code/512.);
  vec2 delta=obj.xy-pos;
  float d=max(.001,length(delta));
  vec2 dir=delta/d;
  float above=h+.41*size-z;
  float elevation=clamp(dot(delta,panel)/dot(panel,panel),0.,max(0.,above));
  float pen=pxSize+.032+elevation*mix(.39,.28,u_night);
  float kind=shape==0.?1.:shape==1.?2.:shape==2.?0.:1.25;
  float gap=clayEdge((delta-panel*elevation)/size,kind)*size;
  float shadow=(1.-smoothstep(-pen,pen,gap))*smoothstep(.0,.14,above);
  float dz=h+.205*size-z;
  float range=length(vec2(max(.0,d-size),dz));
  float nearField=(1.-smoothstep(.55,2.95,range/size))/(1.+2.2*range*range/(size*size));
  float side=max(0.,dot(dir,pos));
  vec3 pigment=pow(mod(floor(dye/vec3(256.,16.,1.)),16.)/15.,vec3(2.2));
  vec3 beam=normalize(vec3(dir*max(.12,d-.72*size),dz));
  float spec=afterSpec(dot(beam,refl),11.,variance);
  float aperture=nearField*side*side*smoothstep(.56,.86,length(pos));
  base*=1.-.49*shadow;
  if(u_afterlight.x>.5){
    // One is the achromatic comparison. Two keeps a weak colour return
    // without borrowing the entire shoulder from a silent neighbour.
    float Y=dot(base,afterWeights);
    vec3 neutral=base*min(7.,dot(pigment,afterWeights)/max(.0001,Y));
    pigment=mix(neutral,pigment,u_afterlight.x>1.5?.29:0.);
  }
  if(u_afterlight.w>.5){
    float blocked=clamp(.25*aperture*(.12*lip+.39*spec+.011+.064*lip),0.,1.);
    base=mix(base,pigment*(1.-.49*shadow),blocked);
  }else{
    base=mix(base,pigment,aperture*(.12*lip+.39*spec));
    base+=pigment*aperture*(.011+.064*lip)*(1.-shadow);
  }
}

#endif
`,
face:`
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
    // The original diamond atlas stores a green body under a neutral
    // reflection. Change only its diffuse component, keeping the highlight.
    if(matId==6.&&kind==2.){
      float body=max(0.,base.g-base.r);
      base+=vec3(3.1,-.92,-.21)*body;
      if(u_night>.5)base*=1.+1.38*(1.-smoothstep(.036,.17,bodyY));
    }else if(matId==6.&&(kind==0.||kind==1.25)){
      // Same diffuse-dye substitution as Opal. The baked square is red,
      // the hexagon blue. Keep the room reflection and the live lamps.
      bool home=kind==0.;
      vec3 oldDye=home?vec3(.37,.017,.015):vec3(.014,.061,.284);
      float diffuse=home?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
      vec3 dye=v_k.rgb*2.34*mix(.52,.15,u_night);
      base=max(vec3(0.),base+diffuse*(dye-oldDye));
    }
    float altitude=z+v_i.b/radius;
    afterNeighbour(base,v_g,pos,r,lip,altitude,pxSize,variance,panel);
    afterNeighbour(base,v_h,pos,r,lip,altitude,pxSize,variance,panel);
    for(int j=0;j<6;j++){
      if(float(j)>=u_nL)break;
      float visible=mod(floor((v_i.g+.5)/exp2(3.*float(j))),8.)/7.;
      if(visible<.01||inset>.31||lab+labSeam>.01)continue;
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
      float band=1.-smoothstep(.023,.31,inset);
      float diffuse=band*side*(.18+.82*facing);
      float arc=reflectedArc(v/d,ray,r,dx,variance);
      float reflection=side*facing*band*(1.3*arc+.29*afterSpec(dot(ray,r),9.,variance));
      vec3 response=(.10+.25*min(base,vec3(.8)))*diffuse+(.46+.38*fresnel)*reflection;
      vec3 dye=wallDye(u_emit[j],u_LC[j],v/sourceRadius,dx);
      bounce+=visible*dye*noteGain(u_L[j].z,noteStops())*response*area*mix(1.21,2.68,u_night);
      // Intersect the reflected ray with the current print. A grazing
      // bevel can see a displaced stroke even when its old line is bare.
      vec2 axis=u_inkLight<0.?vec2(0.,1.):vec2(1.,0.);
      float along=dot(v,axis);
      if(abs(u_inkLight)>.5 && inset<.18 && abs(along)<4.*radius && r.z<-.08){
        vec2 hit=p-r.xy*(altitude*radius/r.z);
        vec2 tap=hit*u_dpr/u_res;
        vec2 dist=(hit-u_L[j].xy)/sourceRadius;
        vec4 pigment=texture2D(u_print,tap);
        vec3 ink=pow(max(pigment.rgb,vec3(.001)),vec3(2.2));
        float falloff=side*smoothstep(.08,.3,-r.z)/(.82+dot(dist,dist));
        bounce+=mix(.15,.44,u_night)*visible*pigment.a*(.23+.77*ink)*dye*u_L[j].z*falloff*lip;
      }
    }
  }else
#endif
`,
paper:`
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
`,
emission:`#ifndef LITE
    // A recessed strip behind a clear rolled foot. Trace meridional
    // rays through the glass into air, then intersect the printed plane.
    // In radius units the roll is .065 wide and its centre is .13 up.
    // Keep the source finite. As the foot rises the ray bundle spreads.
    float radM=13.*sc;
    float height=L.w/radM+(u_T[j].w< -2.5?.24:0.);
    float gap=sd/radM;
    if(gap<2.25+3.*height && vis>0. && u_T[j].w!=-2.){
      float focus=0.;
      float width=.054+.17*height+.46*u_unit/(radM*u_dpr);
      if(gap<1.+3.*height)for(int i=0;i<7;i++){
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
      float spill=exp(-max(0.,gap)/(.43+.45*height));
      float exitAngle=dot(q/max(.01,length(q)),vec2(.063,-.072));
      float aperture=clamp(1.+3.1*exitAngle,.62,1.36);
      float clear=smoothstep(.012,.17,gap+.55*height);
      float caustic=.96*.054*focus/(7.*width);
      float exitLight=mix(1.44,11.8,u_vnight)*(.94*spill+3.65*caustic);
      direct+=on*L.z*vis*relief*(1.-m)*clear*aperture*exitLight/(1.+height);
    }
#endif
`
};
window.IntervalFolio.afterlight={Afterlight,Porcelain,Finish,Studio,shaders};
})();
