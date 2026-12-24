/* Interval · folio-lit v1 (5 Dec 2026): Folio's own lighting, fetched with the look (blocks/66-iv-folio-hook.js) and
   used by the lit paper layer (blocks/19-fw-script.js, which waits for it). Nothing here runs with the switch off.
   Built to /folio-lit.js by dev/tools/page.py (whitespace only: the names are the contract with the page).

   - glsl[n]: the LIVE half of each `#ifdef LIVE` in the page's shaders, where the page has //@Fn. Order is the page's.
   - VS, FS: the cards' own pass, two minimum-blended targets a frame: `sun` (what each card leaves of the window's
     light) and `field` (distance to the nearest card).
   - live(): draws that pass. liveStep(): where every card is painted this frame (called as a surface's method).
     sheetStep(): whether a neck is a strip of the desk, and where on the page (also a surface's method).

   folio live light v1 (5 Dec 2026). Owner: "photorealistic shadow and light movement plus resulting material
   interaction, when note markers move/fade/grow". With the Folio look on, a neck's shadow field is no longer a still
   measured on the CPU and redrawn when cards land: every card is drawn into two small textures each frame it moves,
   from where it is painted now (place, size, opacity), at the height its size implies. `sun` holds what each card
   leaves of the window's light, in the card's own colour (thin stock passes about 15 %); `field` is the distance to
   the nearest card, which the lamps' shadows and the contact shade read. Both are minima, so cards at rest give the
   same shadow the union's distance gave. Off (the default) nothing here runs and the lighting is pixel for pixel
   what it was (tests/lit_fidelity_hash.py). */
window.IntervalCreateFolioLight = (stage = {}) => {
  const {Afterlight, Porcelain, Finish, Studio, shaders={}}=stage;

  let clayReady = false;
  // night tokens v1: a white card under a low lamp, not a grey one. The lamp is up and to the left (the lit paper's), so
  // the face falls off a little across the card (gently: a flat card, not a dome), and the die-cut wall facing the lamp catches it while the far one is
  // in shadow. Used by folio.css (fill and stroke of a plain silent card by night); before this arrives the cards show
  // the flat fallback colour.
  const defs = () => {
    if (document.getElementById('fo-defs')) return;
    if (!document.body) { requestAnimationFrame(defs); return; }
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.id = 'fo-defs'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none');
    const g = (id, stops) => '<linearGradient id="' + id + '" x1=".18" y1="0" x2=".82" y2="1">' + stops.map(([o, c]) => '<stop offset="' + o + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';
    s.innerHTML = '<defs>' + g('fo-n-face', [[0, '#CEC8BD'], [0.5, '#C4BEB3'], [1, '#B8B2A7']]) + g('fo-n-edge', [[0, '#D4CCC0'], [0.3, '#8F897E'], [0.55, '#1E1D1B'], [1, '#0C0C0B']]) +
      g('fo-d-edge', [[0, '#FFFEFA'], [0.45, '#F4F0E8'], [1, '#B9B2A6']]) + '</defs>';
    document.body.appendChild(s);
  };
  defs();
  const VS = 'attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;' +
    ' void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }';
  // v_h.x packs the card's height (sixteenths of a unit) with half its opacity. Pass 0, the window: an area light, so
  // the penumbra widens with the height and the shadow travels with it. By night on the desk's own stock (u_lp: the
  // page's low lamp, x, y and height in board units, and its radius; a radius of 0: the window) each card's shadow falls
  // away from the lamp, as long as the lamp is low, its edge as soft as the lamp is big seen from the card (photoreal
  // plan step 2: "Night is its own lamp"). Pass 1, the field: a card fading out lets go
  // of the paper, its edge receding until nothing is shaded.
  const profile = `float clayEdge(vec2 p,float kind){
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=.305;
    float apothem=.902;
    vec2 side=vec2(-.8660254,.5);
    a.x*=.911;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=.918;
  float r=.477;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=.875;
    r=.376;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(1.115,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}
float sdShape(vec2 q,float t,float s){return clayEdge(q/(13.*s),t>9.?t-10.:t)*13.*s;}`;
  const display = `vec3 afterlightDisplay(vec3 light,float night){
  vec3 c=max(light,vec3(0.))*exp2(mix(.06,-.09,night));
  c*=1.034*(c+.014)/(c+.024);
  const float knee=.51;
  vec3 high=max(c-knee,vec3(0.));
  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
  float peak=max(max(c.r,c.g),max(.0001,c.b));
  float over=max(0.,peak-knee);
  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
  vec3 positive=mix(c*white/peak,channels,.32+.59*smoothstep(1.1,5.9,peak));
  return pow(positive,vec3(1./2.2));
}`;
  // Four equal sectors of a disk with radius 0.20 times the throw.
  // Match the disk's second moment. The order is also the RGBA layout.
  const pupil=`vec2 pupil(int i){return vec2(i<2?-.1:.1,i==0||i==2?-.1:.1);}`;
  const FS = `precision highp float;
varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;
uniform float u_mode; uniform vec2 u_ko; uniform vec4 u_lp;
${shaders.edge||''}

${profile}
${pupil}
void main(){
  vec2 q = v_p - v_c.xy;
  float al = fract(v_h.x) * 2.0;
  float h = floor(v_h.x) / 16.0;
  if(u_mode<-.5){
    // Visibility from the paper to each part of the emitter. MIN over
    // blockers happens per ray, before integration on the receiving sheet.
    float radius=13.*v_c.w;
    float foot=max(0.,h-.31*radius);
    vec4 vis;
    for(int i=0;i<4;i++){
      vec2 ray=(u_lp.xy-v_p)/u_lp.z+pupil(i);
      float t=clamp(-dot(q,ray)/max(.00001,dot(ray,ray)),foot,h);
      float d=min(sdShape(q+ray*foot,v_c.z,v_c.w),sdShape(q+ray*t,v_c.z,v_c.w));
      d=min(d,sdShape(q+ray*h,v_c.z,v_c.w));
      // Broad shoulder and inset crown. The penumbra comes from the
      // angular extent of the source, with a subpixel filter per sector.
      d=min(d,sdShape(q+ray*(h+.10*radius),v_c.z,v_c.w)+.14*radius);
      float w=.42+.082*t;
      vis[i]=1.-al*(1.-smoothstep(-w,w,d));
    }
    gl_FragColor=vis;
    return;
  }
  if (u_mode < 0.5) {
    vec2 ko = u_ko; float w = 0.32 + h * 0.36;
    // night shadows v3: broad low lamp softens penumbra naturally with height
    if (u_lp.w > 0.0) { h *= 1.42; ko = (u_lp.xy - v_c.xy) / u_lp.z; w = 0.40 + 1.65 * h * u_lp.w / u_lp.z; }
${shaders.cast||''}
    float occ = (1.0 - smoothstep(-w, w, sdShape(q + ko * h, v_c.z, v_c.w))) * al;
    gl_FragColor = vec4(vec3(1.0 - occ), 1.0);
  } else {
    float d = sdShape(q, v_c.z, v_c.w) + (1.0 - al) * 16.0;
    float gap=max(0.,d)/max(.1,v_c.w);
    float lift=max(-.6,h-3.68*v_c.w);
    float nearPaper=exp(-.235*gap-.19*lift)*al;
    gl_FragColor=vec4(clamp((d+8.)/32.,0.,1.),1.-nearPaper*v_h.yzw);
  }
}`;
  // The paper shadow pass, Standard and Afterlight use the same profile.
  const CVS = 'attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h;' +
    ' uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h;' +
    ' void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }';
  // External light in sheet coordinates (CSS pixels, y up). Aim the optical
  // axis through the selected print. Both materials and the shadow pass
  // use the same finite source. No note attack, glow layer or extra canvas.
  const aperture = `${pupil}
uniform vec4 u_study;
uniform bool u_grip;
uniform bool u_inset;
uniform vec3 u_source;
uniform vec2 u_aim;
float study(vec2 p,float height){
  // Project a point on a raised face back onto the aperture plane.
  vec2 d=p+(p-u_source.xy)*height/max(1.,u_source.z-height)-u_study.xy;
  vec2 q=vec2(dot(d,u_aim),dot(d,vec2(-u_aim.y,u_aim.x)))/u_study.zw;
  float rho=length(q);
  if(rho>=2.45)return 0.;
  float tail=1.-smoothstep(1.85,2.45,rho);
  return (.64*(1.-smoothstep(.38,1.52,rho))+.36*exp(-.82*rho*rho))*tail;
}
// Solid angle, source foreshortening and inverse square attenuation.
// Normalise to a unit response on axis on a horizontal sheet. Receiver
// cosine and visibility are applied separately, once per ray.
float irradiance(vec3 v){
  float d2=dot(v,v);
  return .25*1.52*1.52*u_source.z*u_source.z*v.z*inversesqrt(d2)/d2;
}`;
  function source([x,y,w,h]) {
    const z=Math.max(410,3.2*Math.max(w,h));
    return [x-.4*z, y+.6*z, z];
  }
  // Shared by the standard paper pass and the desktop camera. q is in
  // mark radii, y up. A satin binder catches the window briefly on
  // the top shoulder. Keep the grain fixed when a note repeats.
  const wetInk=`
vec3 wetDye(vec2 q,float phase,vec3 dye,float grain,out float edge){
  float settle=smoothstep(.04,.94,phase);
  vec2 spot=q-vec2(-.48+.39*settle,.77+.026*grain);
  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));
  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(1.+.18*grain);
  // Keep the musical colour. Clear binder reads a little cooler while
  // wet, then the warm neutral pigment shows through.
  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);
  return body*(.964+.034*grain);
}
uniform int wetCount;
uniform vec4 wetStop[8],wetColour[8];
uniform vec2 wetGauge[8];
// Change in sheet radiance. The dry impression already includes paper
// between the fibres, so exchange only the part occupied by the dye.
vec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,float whiteGain,
              sampler2D plate,vec2 uv,vec2 pitch){
  vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec4 stop=wetStop[i], paint=wetColour[i];
    float r=abs(stop.z);
    vec2 q=(p-stop.xy)/r;
    if(max(abs(q.x),abs(q.y))>2.2)continue;
    float edge;
    // Wet and dry deposits follow the same sheet. The binder gathers
    // in hollows and breaks up at the tips of the raised fibres.
    float grain=clamp(fibre*1.6,-1.,1.);
    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,grain,edge);
    vec2 a=abs(q);
    float d=length(q);
    if(paint.a==2.)d=(a.x+a.y)*.707107;
    if(paint.a==0.)d=max(a.x,a.y);
    if(paint.a==1.25)d=max(a.y,dot(a,vec2(.866,.5)));
    // The press knocks out the grid under a named mark. Inside the
    // outer pen edge the plate contains both the letter and the stroke.
    vec2 gauge=wetGauge[i];
    float limit=1.-smoothstep(gauge.x,gauge.x+gauge.y,(d-1.)*r);
    float cover=coverage*limit;
    float gap=stop.z<0.?max(d-1.,0.):abs(d-1.);
    float spread=exp(-gap*4.7)*(1.-smoothstep(.64,1.,gap));
    // Gather light from the actual letterforms, including accidentals.
    // Keep the counters open and stop before sampling a passing string.
    if(stop.z>0. && d<.78){
      vec2 dx=vec2(.12*r*pitch.x,0.),dy=vec2(0.,.12*r*pitch.y);
      float nearInk=texture2D(plate,uv+dx).a+texture2D(plate,uv-dx).a
                   +texture2D(plate,uv+dy).a+texture2D(plate,uv-dy).a;
      spread+=.22*nearInk*(1.-smoothstep(.54,.78,d));
    }
    float scatter=(1.-coverage)*spread*(1.+.24*grain);
    // At noon a pale lamp alone clips against the stock. Fluorescence
    // absorbs short wavelengths and returns light in the dye's band.
    float power=max(paint.r,max(paint.g,paint.b));
    float activeDye=power/(.38+.68*power);
    vec3 hue=dye/max(.001,power);
    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);
    // A thin, clear shoulder reflects the light already reaching the
    // stroke. Keep this glint off the surrounding paper and counters.
    vec3 sheen=vec3(.10,.093,.084)+.21*clamp(dry,0.,1.);
    vec3 source=mix(day,1.55*hue,night)+edge*sheen;
    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);
    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);
    // The traced white ink starts brighter on charcoal. Give the solid
    // letter and its outline matching headroom without raising the halo.
    float charge=paint.a==1.&&stop.z>0.?whiteGain*cover:0.;
    sum+=activeDye*((source-loss)*cover*(1.+charge)+bounce*scatter);
  }
  return sum;
}`;
  // Printed grips share the same emulsion on both cameras. q is in
  // impression radii. The soft window travels only as the binder settles.
  const chartInk=`
vec3 chartSource(vec2 q,float phase,vec3 dye,float kind,float pen,float night){
  float wet=1.-smoothstep(.18,1.,phase);
  float neutral=kind==1.?1.:0.;
  // Optical path to the outside of this impression. The plate still
  // provides the exact edge, rounded corners and finger-number cuts.
  vec2 a=abs(q);
  float depth=kind==1.?1.-length(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);
  float inset=depth+pen;
  float lip=1.-smoothstep(.035,.22,inset);
  float window=dot(q,vec2(-.48,.877));
  float flank=dot(q,vec2(.877,.48))-.48*(.62-wet);
  float band=(window-.49-.32*wet)*5.;
  float satin=exp(-band*band-flank*flank*1.65)*wet;
  // Light escapes most freely at the thin edge. A dense centre
  // preserves a dark field behind the number as the shoulder lights.
  float bed=.98+.16*window;
  float rim=lip*(.5+.5*window)*mix(1.4,2.7,neutral)*(.55+.45*wet);
  if(pen>0.)rim*=.20;
  float peak=max(dye.r,max(dye.g,dye.b));
  float catchLight=mix(.78*satin,4.2*satin*satin,neutral);
  return dye*(bed+(rim+catchLight)*mix(1.,.52,night))
       +vec3(.084*peak*satin*(1.-neutral));
}
// Use the local paper normal and fibre height for the light leaving the
// dye and for the longer, more strongly filtered path through the sheet.
vec3 chartExposure(vec3 direct,vec3 flux,float grain,float slope,float night,
                   vec4 ink,float printed,vec3 reflected){
  float tooth=clamp(grain,-.72,.72);
  float facing=clamp(slope,-.8,.8);
  vec3 body=direct*(1.+.46*tooth+.37*facing);
  float paper=1.-ink.a;
  // Graphite takes up part of the return. Pale rules at night reflect
  // more than the dark rules by day. Reverse type remains legible.
  float rule=ink.a*(1.-printed)*mix(1.-smoothstep(.38,.76,ink.r),smoothstep(.24,.66,ink.r),night);
  float path=clamp(1.+.64*tooth+.42*facing,.42,1.62);
  vec3 bleed=flux*path;
  // The local field already contains reflected room light. Use its
  // colour for the return through daylight stock. Leave the camera's
  // shoulder to develop the combined exposure once.
  vec3 returnLight=bleed/(1.+bleed*mix(.24,.45,night));
  vec3 stock=mix(clamp(reflected,vec3(.62),vec3(1.12)),vec3(1.),night);
  return body+returnLight*(paper*stock+rule*mix(.155,.53,night));
}`;
  function studyLight(gl,program,s) {
    const u=program.u;
    if (!('u_study' in u)) {
      u.u_grip=gl.getUniformLocation(program.p,'u_grip');
      u.u_inset=gl.getUniformLocation(program.p,'u_inset');
      u.u_study=gl.getUniformLocation(program.p,'u_study');
      u.u_source=gl.getUniformLocation(program.p,'u_source');
      u.u_aim=gl.getUniformLocation(program.p,'u_aim');
    }
    gl.uniform1i(u.u_grip,s.grip ? 1 : 0);
    gl.uniform1i(u.u_inset,+!!s.inset);
    gl.uniform4fv(u.u_study,s.study ? s.study.slice(0,4) : [0,0,0,0]);
    if(s.study){
      gl.uniform3fv(u.u_source,source(s.study));
      gl.uniform2fv(u.u_aim,s.study.slice(4));
    }
  }
  const CFS = `precision highp float;
varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h;
uniform vec2 u_res; uniform vec2 u_size; uniform float u_dpr; uniform float u_unit; uniform float u_night; uniform vec4 u_vp;
uniform sampler2D u_mask;
uniform vec4 u_L[6]; uniform vec3 u_LC[6]; uniform float u_nL;
uniform vec4 u_emit[6];
${profile}
${display}
const vec3 afterWeights=vec3(.213,.715,.072);
// Linear RGB. Lengths are measured in token radii. Effective extinction
// includes loss into paths that scatter away from the eye.
vec3 extinction(float kind){
  if(kind==0.)return vec3(9.37,6.02,2.89);
  if(kind==2.)return vec3(2.13,6.75,9.21);
  if(kind==1.)return vec3(0.76,2.24,5.26);
  if(kind==1.25)return vec3(9.37,3.02,5.65);
  return vec3(0.);
}
float noteStops(){return 2.25+0.2*u_night;}
// One finite diffuser under the clay. The centre sees the source directly,
// the shoulder receives a broader scattered component and a grazing return.
// This runs in linear light, before the fixed film curve.
vec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,
                 float cosine,float rim){
  bool ivory=kind==1.;
  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);
  float rr=dot(q,q);
  float radial=dot(pos,pos);
  vec3 dye=extinction(kind);
  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));
  vec3 scattered=exp(-dye*(.31+.068*radial));
  float footprint=(1.-smoothstep(.13,1.04,rr));
  float disk=footprint*(.48+2.87*exp(-6.2*rr));
  float wrap=(.81+.14*cosine)*(1.-.80*rim);
  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);
  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;
  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));
  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));
  light+=exp(-dye*.33)*(.059*roll+.013*rim);
  return light*(.18+.82*cosine);
}
float noteGain(float intensity,float power){
  // Preserve the tail and give a soft pluck headroom below a hard one.
  return exp2(power)*intensity*1.68/(1.+.68*intensity);
}
${shaders.optics||''}
${aperture}
/*@@PAGE_LIGHT_GLSL:u_night@@*/
// a ring printed round a card (radius, width, dash, gap; css px): its coverage at d px from the centre, angle t
// g = radius, width, dash and gap packed (sixteenths of a px: dash * 4096 + gap), ink packed (r * 65536 + g * 256 + b)
float ringAt(vec4 g, float d, float t){
  if (g.x <= 0.0) return 0.0;
  float aa = 0.5 / u_dpr, c = 1.0 - smoothstep(g.y * 0.5 - aa, g.y * 0.5 + aa, abs(d - g.x));
  float dash = floor(g.z / 4096.0) / 16.0, gap = mod(g.z, 4096.0) / 16.0;
  if (dash > 0.0) {
    float tot = max(dash + gap, 0.5);
    float nD = max(4.0, floor(6.2831853 * g.x / tot + 0.5));
    float per = 6.2831853 * g.x / nD, dS = dash * per / tot;
    float s = mod(t * g.x, per);
    c *= smoothstep(-aa, aa, s) * (1.0 - smoothstep(dS - aa, dS + aa, s));
  }
  return c;
}
vec3 inkOf(float w){ return floor(vec3(w / 65536.0, mod(w / 256.0, 256.0), mod(w, 256.0))) / 255.0; }
// Sample the visible side of the source, in the same orientation as its
// cap. A distant receiver sees more of both dyes through the curved wall.
vec3 wallDye(vec4 emitter,vec3 dye,vec2 toward,float gap){
  if(emitter.z==0.)return dye;
  float axis=emitter.z>1.5?toward.y:-toward.x*emitter.z;
  float span=.22+.47*gap;
  return mix(dye,inkOf(emitter.w),smoothstep(-span,span,axis));
}
// A low, wide luminous opening reflected in a polished bevel. Integrate
// its two angular widths separately as the normal turns across a pixel.
float reflectedArc(vec2 dir,vec3 ray,vec3 eye,float gap,float variance){
  vec2 miss=vec2(dot(eye.xy,vec2(-dir.y,dir.x)),eye.z-ray.z);
  vec2 spread=vec2(.116,.083)+vec2(.72,.14)/(.69+gap);
  vec2 blurred=spread*spread+vec2(.32,2.4)*variance;
  float q=1.+dot(miss*miss,1./blurred);
  float energy=spread.x*spread.y*inversesqrt(blurred.x*blurred.y);
  return energy*smoothstep(.24,.8,dot(ray,eye))/(q*q);
}
// Printed sheets carry the two neighbouring pigments in the unused ring
// slots. Positive radii still describe rules on a non-sheet surface.
vec3 reflected(vec4 source, vec2 normal){
  if(source.x >= 0.0) return vec3(0.0);
  float f = max(0.0, dot(normal, source.yz));
  vec3 dye = inkOf(source.w);
  return mix(vec3(dot(dye,vec3(.213,.715,.072))),dye,.38) * (-source.x * f*f);
}
// Ray segment through a neighbouring die, in receiver radii. Its lift
// occupies the same seven low bits as the reflected material packet.
float clearance(vec4 tile,vec2 pos,float z,vec2 ray,float pixel){
  if(tile.z>=0.)return 1.;
  float r=-tile.z,code=floor(tile.w+.5);
  float h=mod(code,128.)/32.-.25-z;
  if(h+.45*r<=0.)return 1.;
  vec2 d=tile.xy-pos;
  float k=mod(floor(code/128.),4.);
  float kind=k==0.?1.:k==1.?2.:k==2.?0.:1.25;
  float t=clamp(dot(d,ray)/max(.001,dot(ray,ray)),max(0.,h),max(0.,h+.4*r));
  float gap=clayEdge((d-ray*t)/r,kind)*r+max(0.,t-h-.31*r);
  float w=pixel+.08*t;
  return mix(1.,smoothstep(-w,w,gap),smoothstep(.0,.1*r,h+.43*r));
}
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  float sc = max(v_r.z, 0.05), s = v_c.w;
  float matId = floor(v_i.w+.0001); // low fraction holds self-light on the live neck
  vec2 q = (p - v_c.xy) * u_unit;
  float sdp = sdShape(q, v_c.z, s) / u_unit, hs = v_f.w, aa = 0.5 / u_dpr;
  vec2 wOff=vec2(.01,-.055)*(13.*s/u_unit);
  float sdb = sdShape(q - wOff * u_unit, v_c.z, s) / u_unit;
  float acTop = clamp(1.0 - (sdp - hs) * u_dpr, 0.0, 1.0);
  float acBase = clamp(1.0 - (sdb - hs) * u_dpr, 0.0, 1.0);
  float ac = max(acTop, acBase);
  float isWall = clamp(acBase - acTop, 0.0, 1.0);
  vec2 dp = (p - v_c.xy) / sc; float th = atan(dp.y, dp.x) + 3.14159265;
  float m0 = 13.0 * (s / sc) / u_unit, dRing = m0 + sdp / sc;
  float r1 = v_g.z<0. ? 0. : ringAt(v_g, dRing, th), r2 = v_h.z<0. ? 0. : ringAt(v_h, dRing, th), rg = max(r1, r2) * (1.0 - ac);
  float a = max(ac, rg) * v_r.w;
  if (a < 0.003) discard;
  vec2 pS = v_r.xy + (p - v_c.xy) / sc;
  vec2 uv = pS * u_dpr / u_res;
  vec2 pg = u_vp.xy + vec2(p.x, u_size.y - p.y);
  vec3 L = normalize(vec3(-0.48, 0.56, 0.67));
  if (u_night > 0.5) { if (u_vp.z > 0.5) { vec3 d = vec3(u_vp.z * 0.39 - pg.x, pg.y - u_vp.w * 0.16, 480.0); L = normalize(d); } else L = normalize(vec3(-0.55, 0.68, 0.22)); }
  float inFace = clamp(0.5 - (sdp + 0.45) * u_dpr, 0.0, 1.0) * (1.0 - isWall);
  float lab = texture2D(u_mask, uv).b * inFace;
  // Sub-pixel directional glyph micro-relief along the real light vector (for crisp engraved/debossed/inlaid cohesion)
  vec2 ld = normalize(u_study.z>0.?u_source.xy-p:L.xy);
  vec2 maskStep = vec2(1.0) / u_res;
  vec2 sL = ld * 0.85 * maskStep;
  vec2 sT = vec2(-ld.y, ld.x) * 0.75 * maskStep;
  float mUp = texture2D(u_mask, uv + sL).b * inFace;
  float mDn = texture2D(u_mask, uv - sL).b * inFace;
  float mL  = texture2D(u_mask, uv + sT).b * inFace;
  float mR  = texture2D(u_mask, uv - sT).b * inFace;
  float labInSh   = clamp(lab - mUp, 0.0, 1.0);
  float labSeam=clamp(max(max(mUp,mDn),max(mL,mR))-lab,0.,1.);
  float e = 0.35 * u_unit;
  vec2 g = vec2(sdShape(q + vec2(e, 0.0), v_c.z, s) - sdShape(q - vec2(e, 0.0), v_c.z, s), sdShape(q + vec2(0.0, e), v_c.z, s) - sdShape(q - vec2(0.0, e), v_c.z, s));
  g /= max(length(g), 1e-4);
  float radius=13.*s/u_unit, pxSize=1./(radius*u_dpr);
  vec2 pos=q/(13.*s);
  float inset=-sdp/radius;
  float lip=1.-smoothstep(.02,.27,inset);
  float roll=1.-smoothstep(0.,.59,inset);
  float z=.365+.094*(1.-dot(pos,pos))-.052*roll*roll;
  float slope=.24*roll+1.85*(1.-smoothstep(.0,.134,inset));
  vec3 normal=normalize(vec3(.188*pos+g*slope,1.));
  vec3 rd=normalize(vec3(-.036,.296,-1.));
  float view=clamp(dot(normal,-rd),0.,1.);
  vec3 r=reflect(rd,normal);
  vec2 xy=pos*vec2(1.,-1.);
  float fresnel=.041+.959*pow(1.-view,5.);
  bool glazed=v_c.z>9.;
  float kind=glazed?v_c.z-10.:v_c.z;
  bool bisque=matId==5., black=matId==7., pearl=matId==8., custom=matId>=9., split=matId==10., ivory=matId==6.&&kind==1.;
  vec2 room=(u_vp.z>.5 ? pg/u_vp.zw : pg/u_size)-.5;
  float power=noteGain(glazed?v_i.r:max(0.,v_i.w-matId)*8.,noteStops());
  float top=1.-isWall;
  vec3 pigment=v_f.rgb;
  if(split){
    float axis=v_k.w>1.5?-pos.y:pos.x*v_k.w;
    pigment=mix(v_f.rgb,v_k.rgb,smoothstep(-.57*pxSize,.57*pxSize,axis));
  }
  vec3 base, bounce=vec3(0.);
${shaders.face||''}
  {
    // Standard and recovery rendering use the same silhouette, dye and
    // transmission with an analytic approximation to the room integral.
    vec3 albedo=custom?vec3(.53):pearl?mix(vec3(.664,.637,.584),vec3(.079,.093,.104),u_night):
                ivory?vec3(.88,.72,.56):black?vec3(.0044,.0035,.0032):
                kind==2.?vec3(.38,.029,.011):kind==0.?vec3(.009,.036,.193):vec3(.004,.102,.052);
    vec3 panel=mix(vec3(-.74,.83,1.),vec3(-.95,.71,1.),u_night);
    vec3 light=mix(vec3(1.,.99,.99),vec3(1.,.875,.742),u_night);
    vec2 uv=(r.xy/max(.1,r.z)-panel.xy+room*vec2(.07,-.07))/mix(vec2(.46,.32),vec2(.31,.263),u_night);
    float w=clamp(pxSize*4.,.12,.95);
    float softbox=(1.-smoothstep(1.-w,1.+w,mix(max(abs(uv.x),abs(uv.y)),length(uv),u_night)))*smoothstep(.1,.51,r.z);
    float ndl=max(0.,dot(normal,normalize(panel)));
    base=albedo*light*mix(.37+.66*ndl,.28+.68*ndl,u_night)*(1.-.43*lip);
    base+=light*(.007+.88*softbox)+vec3(.052,.057,.068)*pow(max(0.,dot(r,normalize(vec3(.73,-.42,.51)))),18.);
    base*=1.-.57*isWall;
    if(u_study.z<=0.)bounce=(reflected(v_g,g)+reflected(v_h,g))*.019*roll;
    for(int j=0;j<6;j++){
      if(float(j)>=u_nL)break;
      vec4 lamp=u_L[j];
      if(distance(lamp.xy,v_c.xy)<1.)continue;
      float size=max(.1,u_emit[j].x);
      vec2 v=(lamp.xy-p)/size;
      vec2 dir=v/max(.01,length(v));
      float facing=max(0.,dot(g,dir));
      float gap=max(.08,clayEdge(v,u_emit[j].y)+.11);
      if(facing<=0.||gap>3.9||lip<=0.)continue;
      float dz=(lamp.w/u_unit-v_i.b-z*radius)/size+.32;
      vec3 ray=normalize(vec3(dir*gap,dz));
      float pickup=reflectedArc(dir,ray,r,gap,min(.33,23.*pxSize*pxSize*lip*lip));
      float mask=lip*(1.-smoothstep(.0,.12,lab+labSeam))*(1.-smoothstep(2.1,3.9,gap));
      float flux=mask*facing*(.069*facing+.24*pickup)*mix(1.04,2.22,u_night);
      bounce+=wallDye(u_emit[j],u_LC[j],v,gap)*noteGain(lamp.z,noteStops())*flux/(.52+gap*gap+dz*dz);
    }
  }
  // On an open table the window is the key. Let the far shoulder
  // pick up the cooler room while retaining the warm ivory midtones.
  if(ivory && u_study.z<=0.){
    float side=max(0.,dot(normal.xy,vec2(.8,-.6)));
    base*=vec3(1.10,1.11,1.14)*(1.-.43*side);
    base+=vec3(.15,.18,.22)*side*side*top;
  }
  // The centre is lapped satin. The steep turn still picks up a clear
  // image of the source. Keep this in die space through lift and travel.
  bool chroma=matId==6. && !ivory;
  float crown=smoothstep(.09,.43,inset);
  float satin=chroma ? crown : black ? .46*crown : 0.;
  // The satin shoulder around an engraving scatters the room reflection.
  // Keep the clear window at the outer bevel, away from the letter.
  float etch=smoothstep(.15,.37,inset)+max(lab,labSeam);
  if(!custom)base*=1.-clamp(etch,0.,1.)*smoothstep(.12,.54,dot(base,afterWeights))*(ivory||pearl?.07:.87);
  // The diamond carries vermilion through the shoulder.
  // pigment. Red minus green isolates the body under a neutral window.
  // Keep the lamp and its halo on their original, independent channel.
  bool vermilion=chroma && kind==2.;
  if(vermilion){
    float body=max(0.,base.r-base.g);
    base+=body*vec3(.80*v_k.r,-.025,-.006);
    if(u_night>.5){
      vec3 stock=v_k.rgb*vec3(.84,.59,.55);
      float wrap=.72+.49*dot(normal,normalize(vec3(-.95,.71,1.)));
      base=mix(base,stock*wrap*(1.-.52*lip),.7*top*(1.-smoothstep(.13,.5,dot(base,afterWeights))));
    }
  }
  // Night stock transmits some of the room light at the turn. The
  // cool return is strongest on the facet opposite the window.
  if(chroma && u_night>.5){
    base*=1.-.19*crown;
    float turn=smoothstep(.019,.072,inset)*(1.-smoothstep(.102,.209,inset));
    float wrap=.84+dot(g,vec2(.048,-.16));
    base+=turn*wrap*top*(.19+v_f.rgb)*.2;
  }
  // Keep the specular reflection clear across paired dyes. The comparison
  // tint lives in the body. Nothing is drawn around a silent note.
  float bodyY=dot(base,afterWeights);
  bool ruled=pearl&&v_k.w>.5;
  if(custom){
    float glare=smoothstep(mix(.52,.34,u_night),mix(.77,.64,u_night),bodyY);
    base=mix(base*clamp(pigment*1.25,vec3(.022),vec3(1.2)),base,glare);
  }else if(pearl){
    float shine=smoothstep(mix(.58,.22,u_night),mix(.85,.57,u_night),bodyY);
    vec3 tint=v_k.rgb/max(.03,max(v_k.r,max(v_k.g,v_k.b)));
    vec3 dye=ruled?mix(vec3(1.),tint,mix(.37,.53,u_night)):vec3(1.-.67*u_night);
    base*=mix(dye,vec3(1.),shine);
    // An open string has a contrasting rim on a stock-coloured face.
    // Keep at least one physical pixel of ink inside a tiny shoulder.
    if(v_k.w>1.5){
      float width=clamp(1.4*pxSize,.30,.46);
      float ring=1.-smoothstep(width-.5*pxSize,width+.5*pxSize,inset);
      vec3 paper=mix(vec3(.76,.72,.65),vec3(.018,.016,.013),u_night);
      vec3 rule=v_k.rgb*(1.+.85*u_night);
      base=mix(paper,rule,ring)*(.92+.16*normal.z)+.07*base;
    }
  }
  // The visiting piece is unglazed. Its broad diffuse return has no window.
  if(bisque){
    float wrap=.74+.35*dot(normal,normalize(vec3(-.74,.83,1.)));
    base=vec3(.296,.132,.057)*wrap*(1.-.44*lip)*(1.-.58*isWall);
    bounce*=.25;
  }
  vec3 letter=ivory?vec3(.018,.012,.009):black?vec3(.694,.625,.511):vec3(.82,.67,.47);
  letter*=mix(vec3(.85,.81,.76),vec3(.69,.56,.43),u_night);
  if(!ivory && !black && !custom && !pearl)
    letter=mix(vec3(.88,.80,.68),vec3(.98,.88,.79),u_night);
  bool dark=ivory || (pearl && u_night<.5);
  if(pearl){
    letter=mix(vec3(.012,.014,.018),vec3(.42,.375,.305),u_night);
  }else if(custom){
    // Each glaze on a split piece needs its own local contrast.
    dark=dot(pigment,afterWeights)>=mix(.29,.57,u_night);
    letter=dark?vec3(.015,.011,.009):vec3(.94,.85,.73);
  }
  float cut=clamp(lab+.38*lab*(1.-lab)+mix(.19,.28,u_night)*labSeam,0.,1.);
  float groove=clamp(mDn-mUp,0.,1.)*(1.-lab);
  float glint=clamp(mUp-mDn,0.,1.)*(1.-lab);
  vec3 substrate=base*(1.-.61*groove-.22*labSeam)+vec3(.165,.146,.123)*glint;
  float tooth=clamp(mUp-mDn,-1.,1.);
  substrate+=vec3(.29,.25,.21)*max(tooth,0.)*(1.-lab)*mix(.78,.39,u_night);
  if(u_study.z>0.){
    float height=z*radius+v_i.b;
    float beam=study(p,height);
    float body=0.,coat=0.;
    if(beam>.001){
      vec3 v=u_source-vec3(p,height);
      for(int i=0;i<4;i++){
        vec3 ray=v+vec3(u_source.z*pupil(i),0.);
        vec3 l=normalize(ray);
        float energy=irradiance(ray)*max(0.,dot(normal,l));
        vec2 slopeToLight=ray.xy/ray.z;
        energy*=min(clearance(v_g,pos,height/radius,slopeToLight,pxSize),
                    clearance(v_h,pos,height/radius,slopeToLight,pxSize));
        body+=energy;
        // The area source is reflected by the clear coat. Broaden its
        // microfacet lobe by the angular footprint of one emitter sector.
        float nh=max(0.,dot(normal,normalize(l-rd)));
        float den=1.-.967*nh*nh;
        coat+=energy*.033/(den*den);
      }
    }
    vec3 key=vec3(1.045,1.,.916)*beam;
    vec3 fill=vec3(.56,.58,.61);
    substrate=substrate*(fill+.64*body*key*(1.-satin*mix(.27,.48,u_night)))
      +key*top*coat*fresnel*(bisque?.014:.125)*(1.-max(lab,labSeam))*(1.-.92*satin);
    letter*=fill+.12+.49*body*key;
  }
  vec3 incident=substrate+bounce;
  vec3 engraving=letter*(1.-.18*labInSh);
  engraving*=1.-.16*labInSh/(1.+power);
  engraving+=vec3(.065,.057,.048)*max(-tooth,0.)/(1.+power);
  float slit=0.;
  vec3 filament=vec3(0.);
  if(power>0.){
    // Both dyes cover the same diffuser. Use the portion of the glaze
    // under this ray, including on a turned or mirrored split marker.
    vec3 lamp=custom?.055+.945*pigment/max(.025,max(pigment.r,max(pigment.g,pigment.b))):v_f.rgb;
    float w=max(.022,.91*pxSize);
    float gap=abs(inset-max(.113,1.63*pxSize));
    slit=clamp((w-gap)/pxSize+.5,0.,1.)*top;
    float drive=power/(power+.66);
    float halo=exp(-gap*20.);
    float spread=exp(-gap*9.);
    vec3 source=lamp*power;
    vec3 hot=(lamp+.062)*power*(1.-fresnel);
    // The thin return at the edge follows the view and the polish. Most
    // light leaves through the wider shoulder behind that reflection.
    float returnLight=.65+.35*max(0.,dot(normal,normalize(vec3(-.68,.5,.54))));
    filament=hot*(.53-.15*min(1.,gap/w))*returnLight+incident*(1.-.48*drive);
    slit*=.42;
    // Diffusion in the clay stays local to the cut. Never reverse a
    // letter's contrast during the attack or release. Pale stones have
    // an opaque engraved centre with a light-transmitting bevel.
    vec2 stepUV=maskStep*max(1.3,.081/(pxSize*sc));
    vec2 dx=stepUV*vec2(.924,.383),dy=stepUV*vec2(-.383,.924);
    float blur=.25*(texture2D(u_mask,uv+dx).b+texture2D(u_mask,uv-dx).b+
                    texture2D(u_mask,uv+dy).b+texture2D(u_mask,uv-dy).b);
    float shoulder=top*smoothstep(.10,.24,inset);
    float edge=(.25*(mUp+mDn+mL+mR)+.49*blur)*shoulder;
    float seam=labSeam*shoulder;
    if(dark){
      incident*=1.-.76*drive*exp(-140.*gap*gap);
      incident+=source*(.84*seam+.24*edge+.078*shoulder);
      cut=mix(cut,lab+.3*lab*(1.-lab),drive);
    }else{
      vec3 clear=mix(hot,vec3(1.,.97,.92)*power,.81);
      engraving=engraving*(1.-.46*drive)+clear*(.89-.16*labInSh);
      incident+=source*(.052*seam+.017*edge)*(1.-.4*satin);
    }
    if(black)incident+=source*.062*top*exp(-2.8*inset)*(1.-labSeam);
    if(matId==6.){
      vec3 ray=refract(rd,normal,1./1.51)*vec3(1.,-1.,1.);
      vec3 flux=throughClay(kind,xy,ray,max(.03,z),view,lip);
      incident+=power*flux*(ivory?.24:.062-.038*satin)*(1.-fresnel)*top*(1.-.82*labSeam);
    }
    // An off-centre diffuser seen through the curved cap. The denser
    // clay around the inscription occludes it at the centre.
    float path=inset+dot(pos,vec2(.038,-.05));
    float polish=smoothstep(.02,.195,inset)*(1.-smoothstep(.15,.57,path));
    float seat=dark?1.:1.-.84*max(labSeam,blur);
    float wrap=polish*seat*(.035+.15*returnLight)*(1.-fresnel);
    incident+=source*((wrap+.066*halo+.013*spread)*top+.044*isWall);
    if(bisque){
      slit=0.;
      incident=substrate+bounce+source*.019*top;
      engraving=letter*(1.+drive);
    }
  }
  // The edge turns away from the room. Keep the opal channel separate.
  if(chroma)incident*=1.-.98*(1.-smoothstep(.009,.075,inset));
  vec3 exposed=afterlightDisplay(incident,u_night);
  if(slit>0.)exposed=mix(exposed,afterlightDisplay(filament,u_night),slit*power/(power+.09));
  vec3 cTok=mix(exposed,afterlightDisplay(engraving,u_night),cut);
  vec3 pl=u_vp.z>.5?max(pageLight(pg),vec3(.82,.79,.76)):vec3(1.);
  // a ring lies on the paper round its card: printed ink, lit as the paper is (flat), by the same lamp
  vec3 rc = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  vec3 cR=rc*pl;
  gl_FragColor = vec4(mix(cTok, cR, rg / max(a / max(v_r.w, 1e-3), 1e-3)), a);
}`;
  const lin = (c) => c.map((v) => Math.pow(v / 255, 2.2));
  // R2b (Conv 06): night silent plain stock (#C4BEB3) maps to undimmed warm bone #EEEAE1; lifted Night Cinnabar [228,76,46], Night Cobalt [64,126,224], Night Cotton Chips [46,43,39] (#2E2B27), and Night Vellum Wafers
  const NIGHT_DYE = { '196,190,179': [238, 234, 225], '142,136,126': [238, 234, 225], '228,94,66': [228, 76, 46], '240,105,74': [228, 76, 46], '94,142,226': [64, 126, 224], '134,169,236': [64, 126, 224], '36,34,31': [46, 43, 39], '46,43,39': [46, 43, 39], '44,41,37': [52, 48, 43], '50,36,32': [66, 44, 38], '223,176,74': [232, 174, 56], '240,181,68': [232, 174, 56], '125,187,132': [88, 154, 98] };
  const lumOf = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // One mapping for both GPU paths. The same stop keeps its finish while
  // loading the lighting data and on recovery from an unavailable texture.
  const shapeOfRole={home:0,root:2,tone:1,colour:1.25};
  const shell={id:8,lamp:[.32,.63,1],dye:[.022,.019,.014]};
  const comparison={...shell,band:true,dye:[.063,.057,.047]};
  const slate={id:7,lamp:[1,.318,.069],dye:[.184,.18,.177]};
  const bisque={id:5,lamp:[1,.62,.30],dye:[.106,.143,.164]};
  const palette=Object.fromEntries(Object.entries({
    0:[.163,.365,1], 1:[1,.62,.327], 2:[1,.177,.053], 1.25:[.12,1,.54]
  }).map(([shape,lamp])=>[shape,{id:6,lamp,dye:shape==='1'?[.015,.034,.054]:lamp.map(c=>.175-.144*c)}]));
  function mappedPaint(k) {
    const rgb=lin(k.fill),peak=Math.max(...rgb,.025);
    return {id:k.splitInk?10:9,lamp:rgb.map(c=>.14+.86*c/peak),dye:rgb.map(c=>.16-.141*c/peak)};
  }
  function selectedPaint(k,night){
    if(!k.el || !k.fill || !(k.glass || k.splitInk) || k.type>2 ||
        k.el.matches('.k-target,.m-was'))return null;
    return stonePaint(k,night);
  }
  const pcDyes=[new WeakMap(),new WeakMap()];
  function pcDye(k,night){
    const cache=pcDyes[night?1:0];
    if(!cache.has(k))cache.set(k,k.fill?stonePaint(k,night):shell);
    return cache.get(k);
  }
  function stonePaint(k,night) {
    const el=k.el;
    if(k.splitInk)return mappedPaint(k);
    if(el.matches('.fw-visit'))return bisque;
    if(el.matches('.fb-ghost-under-triad,html[data-fb-ghost="1"] :is(.is-mini,.k-ghost)'))
      return {...comparison,edge:k.skc || k.ink};
    const role=window.IntervalMarks?.roleOf(el.__n);
    if(!role || role==='rest')return shell;
    if(el.matches('.is-open'))return {...comparison,band:2,edge:k.skc || k.ink,lamp:palette[k.type]?.lamp || shell.lamp};
    if(el.matches('.is-dim,.k-ghost,.is-bx.t-pn:not(.k-tonic)'))return {...comparison,edge:k.skc || k.ink};
    if(role==='scale'||role==='passing'||role==='other')return el.matches('.p-b,.is-mini.s-sq')?comparison:shell;
    if(role!=='home' && el.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]'))return mappedPaint(k);
    if(el.matches('.p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq'))return comparison;
    if(role==='tone' && !night)return slate;
    return shapeOfRole[role]===k.type?palette[k.type]:comparison;
  }
  // Independent relationship rules, printed on the sheet.
  const ringsOf = (s, k) => {
    const out = [];
    try {
      for (const c of k.el.querySelectorAll('.udf-n-ring > *')) {
        const cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.stroke === 'none' || parseFloat(cs.strokeOpacity || '1') < 0.05) continue;
        const m = s.xf(c); if (!m) continue; const kk = Math.hypot(m.a, m.b), da = (cs.strokeDasharray || 'none').split(/[ ,]+/).map(parseFloat).filter((v) => v >= 0);
        const col = (cs.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/) || [0, 0, 0, 0]).slice(1, 4).map((v) => Math.round(+v));
        const q = (v) => Math.min(4095, Math.round(v * 16));
        const rad = +c.getAttribute('r') || +c.getAttribute('data-r') || 0;
        out.push([rad * kk, (parseFloat(cs.strokeWidth) || 1) * kk, da.length >= 2 ? q(da[0] * kk) * 4096 + q(da[1] * kk) : 0, col[0] * 65536 + col[1] * 256 + col[2]]);
      }
    } catch (e) {}
    return out;
  };
  // Pair adjacent strings at the same fret, in either orientation. This
  // is linear in the number of marks. Live coordinates follow the hand.
  function returnsOf(marks, live, studyScale) {
    const cells = new Map();
    marks.forEach((k,i) => {
      const n = k.el?.__n;
      if (n && k.glass && k.fill && !k.el.classList.contains('m-was')) cells.set(n.f * 32 + n.s, i);
    });
    const blank = [0,0,0,0];
    return (k,x,y,sc) => {
      const n = k.el?.__n;
      if (!n) return [blank,blank];
      return [-1,1].map(step => {
        const j = cells.get(n.f * 32 + n.s + step), b = marks[j];
        if (!b) return blank;
        const i = 10*j;
        const dx = (live ? live[i] : b.x) - x, dy = y - (live ? live[i+1] : b.y);
        const d = Math.hypot(dx,dy);
        if (d < 1) return blank;
        if(studyScale && live){
          const r=k.M*sc, shape=b.type===1?0:b.type===2?1:b.type===0?2:3;
          const lift=live[i+4]/13-.31*live[i+3];
          return [dx/r,dy/r,-live[i+3]*studyScale/r,shape*128+Math.max(0,Math.min(127,8+Math.round(32*lift*studyScale/r)))];
        }
        const gap = Math.max(0, d - k.M*sc - b.M);
        const gain = Math.max(0,1-gap/(1.6*b.M)) ** 2 * (live ? live[i+5] : 1);
        const [r,g,blue] = b.fill;
        return [-gain,dx/d,dy/d,Math.round(r)*65536 + Math.round(g)*256 + Math.round(blue)];
      });
    };
  }
  // Aim in sheet pixels. Only neighbouring lanes and overlapping hand
  // positions on the same neck can share a move. An offscreen subject,
  // new projection or unrelated instruction gets a clean cut.
  function stillStudy(s) {
    return !s.visible || document.hidden || s.host.closest('.udf-reduced,[data-motion="reduce"]') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function syncStudyGutter(s) {
    const st = s.host?.style;
    if (!st) return;
    if (!s.study || !s.box) {
      if (s._studyCss) {
        st.removeProperty('--study-x');
        st.removeProperty('--study-y');
        st.removeProperty('--study-rx');
        st.removeProperty('--study-ry');
        s._studyCss = '';
      }
      return;
    }
    const [cx, cy, rx, ry] = s.study;
    const x = Math.round(s.box.offsetLeft - s.box.scrollLeft + cx);
    const y = Math.round(s.box.offsetTop - s.box.scrollTop + (s.H - cy));
    const wrx = Math.round(Math.max(40, rx * 1.45));
    const wry = Math.round(Math.max(40, ry * 1.45));
    const sig = x + ',' + y + ',' + wrx + ',' + wry;
    if (sig === s._studyCss) return;
    s._studyCss = sig;
    st.setProperty('--study-x', x + 'px');
    st.setProperty('--study-y', y + 'px');
    st.setProperty('--study-rx', wrx + 'px');
    st.setProperty('--study-ry', wry + 'px');
  }
  function aimStudy(s, cue, next) {
    const b=s.host.__udf, g=b?.geometry, old=s.studyTarget;
    const lane=cue==='lane';
    const sheet=next && g && [cue,g.vert,g.lh,g.sp,g.from,g.to,g.ss,
      lane ? g.across : [g.fw,s.W,s.H],b.instrument?.midi,b.instrument?.starts,b.instrument?.capo].join('/');
    const same=sheet===s.studySheet;
    if (same && String(old)===String(next)) return;
    // Selecting a different string can also refit the run. The length
    // must follow that zoom exactly, only the cross-string axis eases.
    const axis=lane && g ? (g.vert ? 0 : 1) : null;
    if (same && s.studyMove && old && next && (lane
        ? Math.abs(old[axis]-next[axis])<.01
        : next.every((v,i)=>Math.abs(v-old[i])<.01))) {
      s.studyTarget=next;
      return;
    }
    const from=s.study;
    let move=false,duration=144;
    if (sheet && same && old && from && s.liveOn && !stillStudy(s) && (lane || cue==='hand' || cue==='grip')) {
      const v=s.box, x=v.scrollLeft, y=s.H-v.scrollTop, w=v.clientWidth, h=v.clientHeight;
      const visible=([cx,cy])=>(axis===1 || (cx>x && cx<x+w)) && (axis===0 || (cy>y-h && cy<y));
      // Repeated taps can put the new target several strings beyond the
      // actual beam even when every pair of requests is adjacent.
      const near=at=>lane ? Math.abs(next[axis]-at[axis])<=g.ss+1
        : Math.abs(next[0]-at[0])<Math.min(w*.4,at[2],next[2]) &&
          Math.abs(next[1]-at[1])<Math.min(h*.4,at[3],next[3]);
      const distance=lane ? Math.abs(next[axis]-old[axis])
        : Math.abs(next[0]-old[0])+Math.abs(next[1]-old[1]);
      move=distance>1 && near(old) && near(from) && visible(next) && visible(old) && visible(from);
      // An interrupted lane move may only have travelled a few pixels.
      // Return from the displayed pool in proportion to the remaining
      // distance, keeping a soft turn and the usual full-string timing.
      if(move && lane && s.studyMove){
        const remaining=Math.abs(next[axis]-from[axis]);
        duration*=Math.max(.5,Math.min(1,Math.sqrt(remaining/distance)));
      }
    }
    s.studySheet=sheet;
    s.studyTarget=next;
    s.studyMove=move ? {from,axis,duration,start:document.timeline.currentTime ?? performance.now(),elapsed:0} : null;
    if (!move) s.study=next;
    s.cvSig=''; s.valid=null;
    s.host.toggleAttribute('data-study',!!next);
    syncStudyGutter(s);
  }
  function advanceStudy(s) {
    const m=s.studyMove;
    if (!m) return false;
    // A cold redraw can consume most of the handoff. Limit the step on
    // that frame, but never resume an old instruction after a long pause.
    const now=document.timeline.currentTime ?? performance.now();
    m.elapsed+=Math.min(40,Math.max(0,now-(m.at ?? m.start)));
    m.at=now;
    const t=m.elapsed/m.duration;
    if (t>=1 || now-m.start>=300 || stillStudy(s)) {
      s.study=s.studyTarget;
      s.studyMove=null;
    } else {
      // These three subjects all have fixed axes. Retarget from the last
      // displayed beam, including the aperture, without moving the ink.
      const u=t*t*(3-2*t);
      s.study=s.studyTarget.map((v,i)=>m.axis!=null && i!==m.axis ? v : m.from[i]+(v-m.from[i])*u);
    }
    s.valid=null;
    syncStudyGutter(s);
    return !!s.studyMove;
  }
  window.IntervalFolioLit = {
  studyLight,
  syncStudyGutter,
  // Only printed instructions may shape the daylight. A hidden answer,
  // hovering finger or playing note is never a source for this light.
  frameStudy(s, printed) {
    let next = null;
    const scene=s.host.__udf?.scene;
    const cue=scene?.study && (scene.activeString!=null?'lane':scene.study);
    if (cue && !scene.question && !s.jam && !s.host.closest('[data-question],[data-study-light="off"]') &&
        !matchMedia('(forced-colors:active), (prefers-contrast:more)').matches) {
      // An outline can also be a playback cursor or an inactive comparison.
      // Require the named subject AND its visible, successfully printed ink.
      const groups = [
        ['lane','.udf-lane.is-active',1.55,22],
        ['grip','.udf-hull:is([class*=" t-bxf-"],.t-sel,.t-chord) .udf-hull-a',1.63,46],
        ['pitch','.udf-n.r-unison .udf-n-ring > *',1.46,55,true],
        ['route','.udf-link.k-route:not(.is-dim) .udf-link-b,.udf-n.r-held .udf-n-ring > *',1.6,64],
        ['hand','.udf-region:is(.t-cur,.t-sel,.t-focus,.t-win-cur,.t-win-focus)',1.55,44],
        ['voicing','.udf-n:not(.m-was) .udf-n-shape',1.6,49]
      ];
      for (const [role,selector,fit,pad,align] of groups) {
        if (cue!==role) continue;
        const boxes=[];
        let sheet;
        for (const el of s.svg.querySelectorAll(selector)) if (printed.has(el) ||
            role==='voicing' && s.marks.some(k=>k.shapeEl===el && k.glass)) {
          // A bend or a moving face must not drag the study lamp away
          // from the instruction printed beneath it.
          const card=el.closest('.udf-n');
          let rect;
          if (card?.__xy) {
            const m=sheet ||= card.parentNode.getScreenCTM();
            if (!m) continue;
            const p=new DOMPoint(card.__xy.x,card.__xy.y).matrixTransform(m);
            const b=el.getBBox();
            rect=new DOMRect(p.x+b.x*m.a,p.y+b.y*m.d,b.width*m.a,b.height*m.d);
          } else rect=el.getBoundingClientRect();
          if(rect.width || rect.height) boxes.push(rect);
        }
        if (!boxes.length) continue;
        const o=s.area.getBoundingClientRect();
        // Align the long axis to a row of unisons, including on a mirrored
        // or upright neck. Project every corner into this local frame.
        let a=1,b=0;
        if (align && boxes.length>1) {
          const first=boxes[0];
          let far=0;
          for(const q of boxes){
            const x=q.left-first.left+(q.width-first.width)*.5, y=first.top-q.top+(first.height-q.height)*.5, d=Math.hypot(x,y);
            if(d>far) {far=d; a=x/d; b=y/d;}
          }
        }
        let l=Infinity,lo=Infinity,r=-Infinity,hi=-Infinity;
        for(const q of boxes) for(const x of [q.left-o.left,q.right-o.left])
          for(const y of [s.H+o.top-q.top,s.H+o.top-q.bottom]){
            const u=a*x+b*y,v=a*y-b*x;
            l=Math.min(l,u);r=Math.max(r,u);lo=Math.min(lo,v);hi=Math.max(hi,v);
          }
        const u=(l+r)*.5,v=(lo+hi)*.5;
        next=[a*u-b*v,b*u+a*v,(r-l)*fit*.5+pad,(hi-lo)*fit*.5+pad,a,b];
        break;
      }
    }
    aimStudy(s,cue,next);
  },
  VS, FS,
  // lit cards v1: compile the card pass (called by the page once WebGL is up)
  cardsInit(gl, sh) {
    clayReady = false;
    if (Porcelain?.enabled) try {
      const cards = this.cardsProg(gl, sh, Studio.prefix(gl));
      clayReady = true;
      return cards;
    } catch (e) { console.warn('[interval lit] porcelain unavailable:', e.message); }
    try { return this.cardsProg(gl, sh); } catch (e) { console.warn('[interval lit] lit cards off:', e && e.message); return null; }
  },
  cardsProg(gl, sh, prefix = '') {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, CVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, prefix + CFS));
    ['a_pos', 'a_c', 'a_r', 'a_f', 'a_k', 'a_i', 'a_g', 'a_h'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    const u = {}; ['u_res', 'u_size', 'u_dpr', 'u_unit', 'u_night', 'u_vp', 'u_mask', 'u_L', 'u_LC', 'u_nL'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
    u.emit=gl.getUniformLocation(p,'u_emit[0]');
    return { p, u, buf: gl.createBuffer() };
  },
  // lit cards v1: draw every solid card where it is painted now into its own layer; only when something changed
  cards(gl, P, s, canvas, sy, sheetNight, act) {
    const C = P.cards, marks = (s.marks || []).filter((k) => k.type <= 2), was = s.livePrev;
    const lamps = (act || []).filter((a) => a.I > 0.01).slice(0, 6);
    let bounce;
    const playing=[], boxes=[];
    s.unified=s.grip || s.svg.matches('.udf-neck');
    if (!s.cv) {
      s.cv = document.createElement('canvas'); s.cv.className = 'ivl-over fo-cards'; s.cv.setAttribute('aria-hidden', 'true');
      s.over.before(s.cv); s.cvx = s.cv.getContext('2d');
    }
    for (const k of ['left', 'top', 'width', 'height']) if (s.cv.style[k] !== s.glass.style[k]) s.cv.style[k] = s.glass.style[k];
    if (s.cv.width !== s.cw || s.cv.height !== s.ch) { s.cv.width = s.cw; s.cv.height = s.ch; s.cvSig = ''; }
    const lSig = lamps.map((a) => Math.round(a.k.x) + ',' + Math.round(a.k.y) + ',' + Math.round(a.I * 40)).join(';');
    const sig = [s.geoSig, s.study, s.night ? 'n' : 'd', s.vp ? s.vp.join(',') : '', s.W, s.H, lSig, s.unified && s.litSig, was ? Array.prototype.join.call(was, ',') : ''].join('|');
    if (sig === s.cvSig && (!s.clay || s.clayMarks === s.marks)) {
      for (const k of marks) if ((k.glass || s.clayDrawn?.has(k)) && k.fill && k.el && !k.el.classList.contains('fo-lit')) k.el.classList.add('fo-lit');
      return s.clayDrawn;
    }
    const porcelain = s.clay && new Set();
    const out = [], drawn = new Set();
    marks.forEach((k, i) => {
      if ((!k.glass && !s.clay?.selected.has(k)) || !k.fill) return;
      if (!s.clay && s.sheetInk && !bounce) bounce = returnsOf(marks,was,s.study && s.mMed);
      if (k.fo === undefined) { const st = getComputedStyle(k.shapeEl).stroke || ''; k.fo = /url\(/.test(st) ? 1 : 0; }
      const o = i * 10, live = was && was.length >= o + 10;
      const x = live ? was[o] : k.x, y = live ? was[o + 1] : k.y, al = live ? was[o + 5] : 1;
      const sc = live ? was[o + 3] * (s.mMed || k.M) / k.M : 1;
      if (al < 0.01) return;
      const glazed = s.clay?.selected.has(k);
      // folio.css paints a night silent card of plain stock dimmed (#C4BEB3 / #8E887E for #EEEAE1): here the lamp does that
      const fillKey = k.fill.map(Math.round).join();
      const fill = s.night ? (NIGHT_DYE[fillKey] || k.fill) : k.fill;
      // a cut wall painted as a gradient is light, not print: the edge is lit here; a light outline on a dark card stays (it is cut)
      let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
      if (k.rings === undefined) {
        k.rings = s.sheetInk ? [] : ringsOf(s, k);
        if (s.night && (fillKey === '196,190,179' || fillKey === '142,136,126')) {
          for (const g of k.rings) if (g[3] === 156 * 65536 + 150 * 256 + 139 || g[3] === 125 * 65536 + 119 * 256 + 110) g[3] = 196 * 65536 + 191 * 256 + 183;
        }
      }
      const R2 = bounce ? bounce(k,x,y,sc) : [0, 1].map((j) => k.rings[j] || [0, 0, 0, 0]);
      const paint=s.clay?.selected.get(k) || stonePaint(k,s.night);
      // Pack the lamp into the fractional part of the material slot so
      // WebGL 1 still fits the minimum eight vertex attributes.
      const voice=s.unified && s.voices?.get(k);
      const power=voice?.I || 0;
      const matId=paint.id+Math.min(7.9,power)/8;
      if (power) {
        const d=s.dpr,r=k.M*1.4*sc+(k.sw||0)+3;
        const l=Math.max(0,Math.floor((x-r)*d)),t=Math.max(0,Math.floor((y-r)*d));
        const w=Math.min(s.cw,Math.ceil((x+r)*d))-l,h=Math.min(s.ch,Math.ceil((y+r)*d))-t;
        if(w>0&&h>0) boxes.push([l,t,w,h]);
      }
      const f=paint.id>=9?lin(k.fill):paint.lamp, ic=[0,0,(voice?.lift||0)/s.unit];
      // CSS can replace the authored stroke with a paper cut on a lit neck.
      // Use the author’s comparison colour to tint the entire blank.
      const edgeInk=k.type===2 ? (s.night?[251,113,72]:[188,51,23]) :
        k.type===0 ? (s.night?[144,185,252]:[38,78,148]) :
        k.type===1.25 ? (s.night?[114,210,171]:[16,98,70]) :
        s.night?[200,188,169]:[58,52,49];
      const dyedFace=paint.id===6 && k.type!==1;
      const kc=lin(dyedFace ? k.fill : paint.band ? paint.edge || edgeInk : k.splitInk || st);
      const sx = Math.max(k.M * 1.40 * sc + (k.sw || 0) + 7, ...k.rings.slice(0, 2).map((g) => (g[0] + g[1]) * sc + 2));
      if (glazed) {
        const hit = s.clay.active.get(k);
        ic[0] = hit?.I || 0;
        ic[2] = (hit?.lift || 0) / s.unit;
        ic[1] = Porcelain.visibility(s, marks, lamps, k, x, y, ic[2]);
        Porcelain.neighbours(s,marks,k,x,y,k.M*sc,R2);
        porcelain.add(k);
      }
      const v = [x, s.H - y, k.type + (glazed ? 10 : 0), k.M / (s.mMed || k.M) * sc, k.x, s.H - k.y, sc, al, f[0], f[1], f[2], 0, kc[0], kc[1], kc[2], k.splitAxis || +paint.band || 0, ic[0], ic[1], ic[2], glazed ? paint.id : matId, ...R2[0], ...R2[1]];
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) (power ? playing : out).push(x + dx * sx, s.H - y + dy * sx, ...v);
      drawn.add(k.el);
    });
    for (const el of s.svg.querySelectorAll('.udf-n.fo-lit, .fw-visit.fo-lit')) if (!drawn.has(el)) el.classList.remove('fo-lit');
    for (const el of drawn) if (!el.classList.contains('fo-lit')) el.classList.add('fo-lit');
    const n = out.length / 30;
    if (playing.length) out.push(...playing);
    if (s.unified && s.glassBoxes) {
      for (const rect of s.glassBoxes) s.gctx.clearRect(...rect);
      s.glassBoxes=[];
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, s.cw, s.ch);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, s.cw, s.ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
    if (out.length) {
      gl.useProgram(C.p); const u = C.u;
      if (s.clay) { Finish.bind(gl,C,s); Afterlight.bind(gl,C,s); }
      gl.uniform2f(u.u_res, s.cw, s.ch); gl.uniform2f(u.u_size, s.W, s.H); gl.uniform1f(u.u_dpr, s.dpr); gl.uniform1f(u.u_unit, s.unit);
      gl.uniform1f(u.u_night, s.night ? 1 : 0);
      const vp = s.sheet && s.vp; gl.uniform4f(u.u_vp, vp ? vp[0] : 0, vp ? vp[1] : 0, vp ? vp[2] : 0, vp ? vp[3] : 0);
      studyLight(gl,C,s);
      gl.uniform1i(u.u_mask, 0);
      const LA = C.la ||= new Float32Array(24), LC = C.lc ||= new Float32Array(18), size = C.sz ||= new Float32Array(24);
      LA.fill(0); LC.fill(0); size.fill(0);
      lamps.forEach((a, j) => {
        const point = Studio?.point(s,a.k) || a.k.live || a.k;
        LA.set([point.x,s.H-point.y,a.I,a.lift || 0],j*4);
        const paint=s.clay?s.clay.selected.get(a.k):selectedPaint(a.k,s.night);
        // Reuse the spare components of the six existing emitter uniforms.
        const pair=paint?.id===10 && a.k.splitInk;
        const other=pair && (a.k.splitLamp??=mappedPaint({fill:pair}).lamp);
        const packed=other?other.reduce((v,c)=>v*256+Math.round(255*c),0):0;
        size.set([point.radius || a.k.M,a.k.type,other?a.k.splitAxis:0,packed],j*4);
        LC.set(paint?.lamp || [1,.72,.42], j * 3);
      });
      gl.uniform4fv(u.u_L, LA); gl.uniform3fv(u.u_LC, LC); gl.uniform1f(u.u_nL, lamps.length);
      gl.uniform4fv(u.emit,size);
      gl.bindBuffer(gl.ARRAY_BUFFER, C.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW);
      const F = 120; gl.vertexAttribPointer(0, 2, gl.FLOAT, false, F, 0);
      for (let i = 1; i <= 7; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F, 8 + (i - 1) * 16); }
      // Draw held notes on the existing upper canvas. Their inlays stay
      // above the reflected light without a second material or a new target.
      if (playing.length) {
        gl.drawArrays(gl.TRIANGLES,n,playing.length/30);
        for (const [x,y,w,h] of boxes) s.gctx.drawImage(canvas,x,sy+y,w,h,x,y,w,h);
        s.glassBoxes=boxes;
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.drawArrays(gl.TRIANGLES, 0, n);
      for (let i = 1; i <= 7; i++) gl.disableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, P.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    s.cvx.clearRect(0, 0, s.cw, s.ch); s.cvx.drawImage(canvas, 0, sy, s.cw, s.ch, 0, 0, s.cw, s.ch);
    s.cvSig = sig;
    s.clayMarks = s.clay && s.marks;
    s.clayDrawn = porcelain;
    if (Porcelain?.enabled) Afterlight.legend(s, !!porcelain?.size);
    return porcelain;
  },
  // Feed the same emitter to the face, the sheet and neighbouring pieces
  // even before the lighting data arrives or if it cannot be decoded.
  clayLight(s,a,j,T,C,G,L,F) {
    const paint=s.clay?s.clay.selected.get(a.k):selectedPaint(a.k,s.night);
    if(!paint)return;
    const p=Studio?.point(s,a.k) || a.k.live || a.k;
    L[j*4]=p.x*s.unit;
    L[j*4+1]=(s.H-p.y)*s.unit;
    // Negative identifies a stone. Unglazed clay has no clear edge,
    // and ivory also transmits through the high shoulder.
    T[j*4+3]=paint===bisque?-2:paint===palette[1]?-3:-1;
    T[j*4+1]=(p.radius || a.k.M)/s.mMed;
    const gain=(s.night?.223:.136)*(paint===bisque?.23:paint===slate?1.3:1);
    for(let i=0;i<3;i++){
      C[j*3+i]=paint.lamp[i]*gain;
      G[j*4+i]=paint.lamp[i];
    }
    if(F && paint.id===10 && a.k.splitInk){
      const dye=a.k.splitLamp??=mappedPaint({fill:a.k.splitInk}).lamp;
      for(let i=0;i<3;i++)F[j*4+i]=dye[i]*gain;
      F[j*4+3]=a.k.splitAxis===2?-3:a.k.splitAxis===-1?-2:-1;
    }
  },
  room: Studio?.room,
  clayEnabled(s) { return clayReady && !s.clayFailed && Porcelain.neck(s); },
  cardsOff(s) {
    s.voices = s.clay = s.clayDrawn = s.clayMarks = null;
    s.host.removeAttribute('data-room');
    Afterlight?.release(s);
    if (Porcelain?.enabled) Afterlight.legend(s, false);
    if (s.svg) for (const el of s.svg.querySelectorAll('.udf-n.fo-lit, .fw-visit.fo-lit')) el.classList.remove('fo-lit');
    if (s.cv) { s.cv.remove(); s.cv = null; s.cvSig = ''; }
  },
  bindPrint(gl,s,at) {
    const count=s.printHits?.length||0;
    gl.uniform1i(at('wetCount'),count);
    if(!count)return;
    const stops=s.printStops ||= new Float32Array(32);
    const colours=s.printColours ||= new Float32Array(32);
    const gauges=s.printGauges ||= new Float32Array(16);
    s.printHits.forEach(({k,I,phase},i)=>{
      const j=i*4;
      stops[j]=k.x*s.unit;stops[j+1]=k.y*s.unit;
      stops[j+2]=k.M*s.unit*(k.dot?-1:1);stops[j+3]=phase;
      const dye=palette[k.type].lamp;
      for(let c=0;c<3;c++)colours[j+c]=dye[c]*I;
      colours[j+3]=k.type;
      gauges[i*2]=k.nib*s.unit;
      gauges[i*2+1]=s.unit/s.dpr;
    });
    gl.uniform4fv(at('wetStop[0]'),stops);
    gl.uniform4fv(at('wetColour[0]'),colours);
    gl.uniform2fv(at('wetGauge[0]'),gauges);
  },
  glsl: [
    `uniform sampler2D u_sun;
uniform vec3 u_room;
${display}
${wetInk}
${chartInk}
uniform float u_live;
uniform vec4 u_vp;
uniform float u_expo;
uniform float u_vnight;
${aperture}
const float FW = 0.0082;
const float TOE = 1.65;
vec3 pbrNeutral(vec3 c){
  float ks = 0.80, pk = max(c.r, max(c.g, c.b));
  if (pk < ks) return max(c, 0.0);
  float d = 1.0 - ks, npk = 1.0 - d * d / (pk + d - ks);
  c *= npk / pk;
  return mix(c, vec3(npk), 1.0 - 1.0 / (0.15 * (pk - npk) + 1.0));
}
/*@@PAGE_LIGHT_GLSL:u_vnight@@*/`,
    // F1. night lamp v2 + deep grounded physical contact crevice & studio ambient occlusion
    `  if (u_vnight > 0.5 && u_vp.z > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y); ko = vec2(u_vp.z * 0.39 - g.x, g.y - u_vp.w * 0.16) / 480.0; }
  float dF = sdfAt(pu);
  float mS = mix(m, 1.0 - smoothstep(-0.6, 0.4, dF), u_live);
  vec3 Vk = vec3(1.0) - (1.0 - mS) * (vec3(1.0) - mix(vec3(smoothstep(-wK, wK, sdfAt(pu + ko * TH))), texture2D(u_sun, uv).rgb, u_live));
  float aoC = 1.0 - smoothstep(-0.35, mix(2.1, 2.8, u_vnight), dF);
  float aoB = 1.0 - smoothstep(-0.7, mix(9.6, 12.0, u_vnight), dF);
  float ao = 1.0 - (1.0 - mS) * clamp(aoC * mix(0.54, 0.64, u_vnight) + aoB * mix(0.24, 0.36, u_vnight), 0.0, mix(0.70, 0.82, u_vnight));`,
    `    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));`,
    // F3. photoreal plan step 2, night lamp v1: by night the strip of the desk's stock is lit by the page's low lamp (where
    // the night pool is drawn: 0.24 W, 0.16 H, 150 px up, broad: night shadows v3), not the day window the shader names (the u_night slip). The
    // lamp is low, so it rakes the sheet's tooth and casts long clean shadows (the live pass); the room is dark (0.18, as
    // the cards' room) and the lamp is the rest of open paper's light, so the strip still sits level with the desk. The
    // sheet's sheen keeps the window's light (Ls, Ks, ns): the desk beside the strip is painted with none, and the strip
    // must stay its stock (folio "one surface"). Measured: the lamp hangs nearly over a neck near the top of the page, so
    // it does not rake there and the tooth shows no more than before (std 0.87 -> 0.89 of 255 on the Fretboard by night);
    // what changes is the shadows, which now fall from the lamp, crisp as a small lamp casts them, on a darker room.
    `  if (u_vp.z > 0.5) { win = 1.0; if (u_vnight > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y);
    Lk = normalize(vec3(u_vp.z * 0.39 - g.x, g.y - u_vp.w * 0.16, 480.0)); Ik = 0.75 / Lk.z; ndk = clamp(dot(n, Lk), 0.0, 1.0); ao *= 0.43;
    // Where the desk lamp grazes the page, the room supplies more of
    // the exposure. Only direct light can be lost in a long cast.
    Vk=mix(vec3(1.),Vk,smoothstep(.05,.72,Lk.z)); } }
${shaders.paper||''}

`,
    // F4 & F5: balanced night ink density (refined opaque pigment ink under warm lamp, never over-bright)
    `  rad *= mix(u_expo, u_grip ? mix(.84-.46*max(0.,ik.r-ik.g)-.92*max(0.,ik.b-ik.r),.96-.09*max(0.,ik.r-ik.g),u_vnight) : mix(0.84, 0.76, u_vnight), icov);
  if(u_study.z>0.){
    vec4 seen=texture2D(u_sun,uv);
    vec3 direct=vec3(0.);
    float beam=study(p,0.);
    if(beam>.001)for(int i=0;i<4;i++){
      vec3 ray=u_source+vec3(pupil(i)*u_source.z-p,0.);
      vec3 l=normalize(ray);
      float light=seen[i]*irradiance(ray)*max(0.,dot(n,l));
      direct+=light*(alb+ggx(n,l,rgh,f0)*mix(.37,.48,ifilm));
    }
    // The contact term attenuates the room. Cast shadows occlude only
    // the lamp. Keep the paper and ink in linear light through development.
    rad=(alb*ao*(vec3(.46,.47,.49)+.4*u_vnight)+direct*beam*vec3(1.045,1.,.916)*mix(.85,2.5,u_vnight))
      *mix(u_expo,.84,icov);
  }
  if(u_live>.5) rad*=SDFTEX(uv).gba;`,
    // F5. night falloff v1: printed ink (strings, frets, numbers) falls off softly with the lamp pool
    `  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0),
      max((u_grip ? .87 : .36)*icov,inkEmission)*u_vnight);
  if(u_inset){
    vec2 edge=min(p,u_size-p);
    sheetAlpha=smoothstep(0.,.32,ik.a+min(.32,sheetSpill)*smoothstep(0.,3.5,min(edge.x,edge.y)));
  }`,
    // F6, Folio v3 crisp honed-ebony backlit inlay + physical inner rim band (>=3.0:1 by day while keeping inner face <0.10 black)
    `float hwR = max(hw * 0.65, 0.56 * u_unit);
float rN = (1. - u_K.y) * (1. - smoothstep(hwR - aa * 0.6, hwR + aa * 0.6, abs(sdA + 0.42 * u_unit)));
cut = max(cut, rN); float rg = max(ring, rN) * (1. - lab);
float n2 = 0.;
for (int i = 0; i < 8; i++) n2 += texture2D(u_mask, (pS + 0.95 * vec2(cos(float(i) * .785398), sin(float(i) * .785398))) * u_dpr / u_res).b;
float brW = mix(2.25, 1.15, u_night);
float br = clamp(max(u_K.y, 1.0 - u_night) * exp(-rd / brW) - cut, 0., 1.) * aaIn, bq = clamp(n2 / 6.2 - cut, 0., 1.) * aaIn;
vec3 em = vec3(1., .32, .06), go = vec3(1., .72, .28);
seen *= mix(vec3(1.), vec3(1., .78, .46), rg) * mix(1., .62, rg * u_night);
body += (mix(em, go, br) * br * (mix(.55, .24, u_night) + mix(.75, .32, u_night) * br) + mix(em, go, bq) * bq * (.12 + .26 * bq) + em * .018 * lobe * lobe * exp(-2.2 * (thick - 1.))) * E * mix(4.15, .12, u_night);`,
    // ink texture v2 (//@F7): expensive archival letterpress/intaglio ink sitting in the cotton tooth:
    // microscopic fibre feathering at stroke edges & tapered line ends, rich subtle ink-meniscus pooling, and delicate pulp-valley modulation
    `float ie = ik.a * (1. - ik.a) * 4. * smoothstep(.06, .28, ik.a);
icov = clamp(icov + ie * (.19 * (vnoise(p * 1.9 + 3.7) - .5) + (1. - u_vnight) * .055) - ik.a * (.065 * (vnoise(rot(1.1) * p * .45) - .5) + .06 * fib), 0., 1.);
if(u_grip)icov=mix(icov,ik.a,.72);`,
    // film light v1 (//@F8, //@F9, //@F10). Owner, 5 Dec: "too hazy looking, and slightly too warm ... make it look like
    // real light cast, exposed on high quality film". F8: beside a card the paper is lit by the card's own wall, a low
    // source as long as the card is round, so the pool falls off as one over the distance squared from the cut and the
    // tooth rakes in its light; the lamp hung over the card's middle lit a wide soft wash. The light rises over the
    // first device pixel past the cut, so the card's anti-aliased edge never shows a hard step under it.
    // F8: low raking wall light — reveals paper tooth crisply and casts sharp radial cone shadows (never hazy!)
    `if (ty < 2.5) { float hw = TH + .24 * L.w; l = normalize(vec3(-q / max(length(q), 1e-3) * max(sd, 0.4), hw));
  direct = on * phi * vis * FW * hw / (sd * sd + hw * hw) * max(dot(nl, l), 0.) / max(l.z, .08) * mix(.82, 1., u_night) * clamp(sd * u_dpr / u_unit, 0., 1.);

  if(u_T[j].w<0.){
    // The two glazes also colour the sheet and printed string. A finite
    // exit area softens the seam with distance from the foot.
    if(u_F[j].w<0.){
      float axis=u_F[j].w< -2.5?-q.y:u_F[j].w< -1.5?-q.x:q.x;
      float width=2.9*sc+.47*max(0.,sd);
      castDye=mix(castDye,u_F[j].rgb,smoothstep(-width,width,axis));
    }
    nl=normalize(mix(vec3(0.,0.,1.),nl,.38+.49*iw));
    // The light exits above the foot even with motion disabled. Use
    // clearance to the real die, including the flats of a hexagon.
    float size=13.*sc;
    float a=.85*size;
    float h=(u_T[j].w< -2.5?.43:.25)*size+.72*L.w;
    float h2=h*h;
    float b=(size+sd)*(size+sd)+h2-a*a;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float factor=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
    vec3 low=normalize(vec3(-q,sqrt(h2)));
    float relief=clamp(dot(mix(n,nl,.18),low)/max(low.z,.08),.44,1.56);
    direct=on*vis*factor*phi*mix(.046,.039,u_night)*relief;
${shaders.emission||''}
    // Use the signed distance to the die to keep the square's tight
    // leak and the jewel's facets while polished circles diffuse wider.
    if(ty!=1.)direct*=exp(-(ty==0.?3.2:ty==1.25?1.4:.86)*max(sd,0.)/size);
  }
// A strip along the sounding string, clipped by the pigment actually
// printed at its centre. Diffuse scatter samples the same stroke one
// fibre away. Release and blocker visibility are the lamp's own.
if(abs(u_room.z)>.5 && u_T[j].w<0. && abs(u_room.z<0.?q.x:q.y)<3.2*u_unit && sd<13.*sc){
  float across=abs(u_room.z<0.?q.x:q.y)/u_unit;
  float lengthMask=1.-smoothstep(1.*sc,13.*sc,max(0.,sd));
  float strand=icov*(1.-smoothstep(.48,1.15,across));
  vec2 centre=u_room.z<0.?vec2(L.x/u_unit*u_dpr/u_res.x,uv.y):vec2(uv.x,L.y/u_unit*u_dpr/u_res.y);
  float sheet=texture2D(u_ink,centre).a;
  float scatterInk=sheet*exp(-across*1.38)*(.08+.024*form)*(1.-strand);
  float throughput=on*L.z*vis*lengthMask*sheet*(1.-m);
  rad+=castDye*throughput*(strand+scatterInk)*mix(.23,.10,u_vnight);
}
}

`,
    // F9: bare stock's sheen is weak and broken by its tooth (the warm veil was mostly the paper's gloss), and film has a
    // toe: light much fainter than the night sheet's own exposure barely registers, so a pool ends instead of fogging
    `glowS *= mix(.3, 1., ifilm);
float yg = dot(alb * glowD + glowS, vec3(.2126, .7152, .0722)), tf = yg / (yg + TOE * u_vnight * dot(rad, vec3(.2126, .7152, .0722)) + 1e-6);
glowD *= tf; glowS *= tf;
if(u_grip){
  vec4 plate=texture2D(u_mask,uv);
  float typeInk=plate.g*plate.a;
  rad=rad*(1.-.50*u_vnight*typeInk)+vec3(.48*(1.-u_vnight)*typeInk);
}
// The desk lamp falls off towards the nut. The light produced in
// the ink itself does not depend on its distance from that lamp.
float inkEmission=0.;
if(wetCount>0){
  vec3 emittedInk=wetPaper(vec2(pu.x,u_size.y*u_unit-pu.y),icov,rad,u_vnight,(form-.5)*2.2+.22*fib,0.,
    u_ink,uv,u_dpr/(u_res*u_unit))*(1.-mS);
  inkEmission=.88*smoothstep(0.,.42,max(emittedInk.r,max(emittedInk.g,emittedInk.b)));
  rad+=emittedInk;
}`,
    // F10: the lamp under a card, a little cooler: a halogen's white on tungsten film, not a candle's amber
    `lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);`,
    // F11, printed rim v1 (photoreal step 2-3). Owner (6 Dec): "Let's aim for realism re: the ring, while keeping it as
    // visually legible as possible". A sounding card's outline glowed as brightly as its face (R0's worst region, rim
    // ΔE 19-23; the path tracer prints it as an outline). It is printed ink on the lit sheet: the ink filters the light
    // coming through (its own colour, dimmer) and reflects the room, so the lit face ends in a defined ring of its own
    // ink, which is also what gives the glowing face a crisp edge. A stencil card's light outline is a cut; by night it
    // burns half as bright and its black keeps a third of the ember (F6: the path tracer's black stays black, its cuts
    // glow); by day both stay, as legibility asks (a sounding black card must read 3:1 against a silent one in daylight).
    `if (u_Rk.w > 0.05 && u_K.z < 0.5) {
  float rMx = max(u_Rk.r, max(u_Rk.g, u_Rk.b)), rMn = min(u_Rk.r, min(u_Rk.g, u_Rk.b));
  float dyed = step(0.28, (rMx - rMn) / (rMx + 0.02));
  if (dyed < 0.5 || u_night < 0.5) {
    float hw = u_Rk.w * u_unit, ra = 0.55 * u_unit;
    float rg = (u_K.w > 0.5 ? smoothstep(-0.5 * ra, 0.5 * ra, sdA) : 1.0 - smoothstep(hw - ra, hw + ra, abs(sdA))) * (1.0 - lab);
    vec3 rl = u_Rk.rgb * mix(0.85, 0.5, u_night) + trans * u_Rk.rgb * 0.6;
    rl = pbrNeutral(rl);
    lit = mix(lit, rl, rg * mix(1.0, 0.35, dyed)); rest = mix(rest, u_Rk.rgb, rg);
  }
}`,
    // The separation holds the string and the numeral knockout.
    // Approximate the short and long sheet paths on the smaller GPU.
    `if(u_grip){
  vec4 ink=texture2D(u_mask,uv);
  float cover=ink.a*(1.-ink.g)*step(abs(ink.b*15.9375-u_T[j].w),.5);
  float d=max(0.,abs(sd)-.5*u_T[j].z);
  if(d>16. && cover==0.)continue;
  float spill=(.64*exp(-d*.57)+.36*exp(-d*.25))*mix(2.5,.34,u_vnight);
  float screen=mix(ty==2.?.27:.21,ty==2.?1.55:1.,u_vnight);
  float radius=max(1.,u_F[j].y);
  vec3 dye=chartSource(q/radius,u_F[j].x,u_C[j],ty,.5*u_T[j].z/radius,u_vnight);
  // An open stroke has less ink feeding the inner edge than a solid.
  if(u_T[j].z>0. && sd<0.)spill*=1.-.88*smoothstep(0.,5.,d);
  vec3 flux=u_C[j]*spill;
  rad+=L.z*chartExposure(dye*cover*screen,flux,(form-.5)*2.,dot(pg,vec2(.64,.86)),
                         u_vnight,ik,ink.a,rad);
  if(u_inset)sheetSpill=max(sheetSpill,spill*L.z*mix(1.5,5.4,u_vnight));
  continue;
}`
  ],
  // Open strings have a paper-coloured fill. Use the measured pen on
  // those shapes and the measured deposit on a solid impression.
  chartDye(k,night) {
    const rgb=(k.el.classList.contains('is-open')?k.skc:k.fill)||[0,0,0];
    const peak=Math.max(...rgb);
    // The small warmth of the press black and ivory comes from the
    // paper. Keep their emitted light neutral, even along the grid.
    if(peak-Math.min(...rgb)<24) {
      const power=night?.76:.40;
      return [power,power,power];
    }
    // Normalise in linear light. Compensate for the camera compressing
    // the strongest channel when the brighter night base lights up.
    const power=k.type===2?(night?1.52:.99):(night?1.14:.86);
    return rgb.map(c=>power*Math.pow(c/peak,night?3.12:2.2));
  },
  // printed rim v1: the outline's ink for the glass face
  rim(gl, p, k, s) {
    const fill = s.night ? (NIGHT_DYE[k.fill.map(Math.round).join()] || k.fill) : k.fill;
    let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
    const c = lin(st); // the outline as painted (by night folio.css prints a plain card's outline in a darker ink)
    gl.uniform4f(p.rk || (p.rk = gl.getUniformLocation(p, 'u_Rk')), c[0], c[1], c[2], (k.sw || 0) / 2);
  },
  lamp: [1, 0.59, 0.24], // film light v1: the neck's lamp (was #EDA04F's linear 1, .416, .092)
  // bulb v1 (photoreal step 2, Owner's pick: the frosted bulb). The bulb hangs under the lifted card, so the paper round
  // it sees the bulb itself and only some light that bounced off the card's dyed underside: by night its pool keeps this
  // share of the dye's colour (the path-traced frosted bulb: a root's pool is amber with red in it, not red; R0 root-night
  // pool ΔE 14.8 -> 11.3). By day the dyed pool already matched (ΔE 2) and an undyed one burned white (ΔE 11): kept
  dye: [1, 0.35],
  W: [[1, 0.8, 0.55], [1, 0.62, 0.3]], // the lamp's colour through a card's dye, day and night (was 1 .77 .48, 1 .58 .21)
  // folio live light v1: draw this frame's cards into the surface's sun and field textures. `cards` is ten floats a
  // card: x, y (css px), shape, scale, height (board units), opacity
  live(gl, P, tex, setp, s, cards, n) {
      const L = P.live, un = s.unit, ss = Math.min(2, s.dpr), night = s.night;
      const lk = [-0.48, 0.56, 0.67];
      const ko = [lk[0] / lk[2], lk[1] / lk[2]];
      const vp = night && s.sheet && s.vp, lamp = s.study && source(s.study);
      const lp = lamp
        ? [...lamp.map(x=>x*un),lamp[2]*un*.20] : vp ? [(vp[2] * 0.24 - vp[0]) * un, (s.H - vp[3] * 0.16 + vp[1]) * un, 150 * un, 70 * un] : [0, 0, 1, 0];
      const sz = [[Math.max(1, Math.round(s.W * ss)), Math.max(1, Math.round(s.H * ss))], [s.W, s.H]];
      ['tSun', 'tField'].forEach((k, i) => {
        if (s[k] && s[k + 'Z'] === sz[i].join('x')) return;
        if (!s[k]) s[k] = tex();
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, s[k]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sz[i][0], sz[i][1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null); setp();
        s[k + 'Z'] = sz[i].join('x');
      });
      // two triangles a card, wide enough for its shadow at its height and for the field's reach
      if (!L.verts || L.verts.length < n * 60) L.verts = new Float32Array(Math.max(n * 60, 60));
      const V = n ? L.verts.subarray(0, n * 60) : L.verts.subarray(0, 0), Q = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
      for (let i = 0, o = 0; i < n; i++) {
        const c = i * 10, x = cards[c] * un, y = (s.H - cards[c + 1]) * un, sc = cards[c + 3], h = cards[c + 4];
        const R = 15.6 * sc + 26 + (vp || lamp ? Math.hypot(lp[0] - x, lp[1] - y) / lp[2] * 1.6 + 2 * lp[3] / lp[2] : Math.hypot(ko[0], ko[1])) * h;
        const hp = Math.round(Math.min(60, h) * 16) + Math.min(0.4995, Math.max(0, cards[c + 5]) * 0.5);
        for (let v = 0; v < 6; v++) {
          V[o++] = x + Q[v * 2] * R; V[o++] = y + Q[v * 2 + 1] * R;
          V[o++] = x; V[o++] = y; V[o++] = cards[c + 2]; V[o++] = sc;
          V[o++] = hp; V[o++] = cards[c + 6]; V[o++] = cards[c + 7]; V[o++] = cards[c + 8];
        }
      }
      gl.useProgram(L.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, L.buf); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 40, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 40, 8);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
      gl.uniform2f(L.u.u_wh, s.W * un, s.H * un); gl.uniform2f(L.u.u_ko, ko[0], ko[1]);
      if (s.clay) {
        if(s.study){
          L.u.u_panel??=gl.getUniformLocation(L.p,'u_panel');
          gl.uniform4f(L.u.u_panel,lp[0],lp[1],lp[2],.20);
        }else Studio.cast(gl,L,s,un,night);
      }
      gl.uniform4fv(L.u.u_lp || (L.u.u_lp = gl.getUniformLocation(L.p, 'u_lp')), lp);
      gl.bindFramebuffer(gl.FRAMEBUFFER, P.fb); gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND); gl.blendEquation(L.min); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(1, 1, 1, 1);
      ['tSun', 'tField'].forEach((k, i) => {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s[k], 0);
        gl.viewport(0, 0, sz[i][0], sz[i][1]); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(L.u.u_mode, lamp && !i ? -1 : i);
        if (n) gl.drawArrays(gl.TRIANGLES, 0, n * 6);
      });
      gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.bindBuffer(gl.ARRAY_BUFFER, P.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    },
  // Sample the moving stop and use one pose for its face, lamp and both casts.
  liveStep(Engine, TH_CARD) {
      const aiming=advanceStudy(this);
      this.clay = (this.pcTrace || clayReady) ? Afterlight.begin(this,this.pcTrace ? pcDye : selectedPaint) : null;
      const marks = this.marks || [], hot = new Map();
      const voices=this.voices=new Map((this.faces||[]).map(a=>[a.k,a]));
      for(const a of this.silentPoses||[]) if(!voices.has(a.k))voices.set(a.k,a);
      let busy = false;
      try {
        for (const a of this.svg.getAnimations?.({subtree:true}) ?? document.getAnimations()) {
          const t = a.effect && a.effect.target; if (!t || !this.svg.contains(t)) continue;
          const run = a.playState === 'running' || a.pending;
          for (const e of [t, t.parentNode]) hot.set(e, hot.get(e) || run);
        }
      } catch (e) {}
      const out = new Float32Array(marks.length * 10); let n = 0, ar = null, pmMap = null;
      for (const k of marks) {
        if (k.type > 2) continue;
        let x = k.x, y = k.y, sc = 1, al = 1;
        const pose = k.el?.__pose;
        if (pose) {
          pmMap ||= new Map();
          let pm = pmMap.get(k.el.parentNode);
          if (pm === undefined) { pm = this.xf(k.el.parentNode) || null; pmMap.set(k.el.parentNode, pm); }
          if (pm) { x = pm.a * pose.x + pm.c * pose.y + pm.e; y = pm.b * pose.x + pm.d * pose.y + pm.f; }
          if (pose.scale != null) sc = pose.scale;
          if (pose.alpha != null) al = pose.alpha;
          if (pose.moving) busy = true;
        } else {
          const h0 = hot.get(k.el), h1 = k.shapeEl && hot.get(k.shapeEl);
          if ((h0 !== undefined || h1 !== undefined) && k.shapeEl && k.w0 > 0) {
            if (h0 || h1) busy = true;
            const r = k.shapeEl.getBoundingClientRect(); ar = ar || this.area.getBoundingClientRect();
            x = r.left + r.width / 2 - ar.left; y = r.top + r.height / 2 - ar.top; sc = Math.max(0.05, r.width / k.w0);
            al = (parseFloat(getComputedStyle(k.el).opacity) || 0) * (parseFloat(getComputedStyle(k.shapeEl).opacity) || 0) / (k.a0 > 0.05 ? k.a0 : 1);
          }
        }
        const o = n * 10;
        if (this.pcTrace && this.clay?.selected.has(k)) {
          const z=pose?.lift ?? voices.get(k)?.lift ?? 0;
          if(!window.porcelain?.overhead && this.depths?.has(k.id)){ x-=.38*z; y-=1.25*z; }
          k.live=x!==k.x || y!==k.y ? {x,y,radius:k.M} : null;
          out[o]=x; out[o+1]=y; out[o+2]=k.type+10;
          out[o+3]=k.M/(this.mMed||k.M||1); out[o+4]=z; out[o+5]=al;
          n++;
          continue;
        }
        const cl = k.el && k.el.classList;
        if (cl && (cl.contains('fb-custom-off') || cl.contains('fb-live-twin') || cl.contains('fb-ghost-under-triad') || (document.documentElement.dataset.fbGhost==='1' && (cl.contains('is-mini')||cl.contains('k-ghost'))))) al *= k.a0;
        const flat = !!(cl && cl.contains('is-small'));
        const wafer = !!(cl && (cl.contains('p-b') || cl.contains('is-mini') || cl.contains('is-dim') || cl.contains('k-ghost')));
        const chip = !!(cl && cl.contains('t-pn'));
        const glazed = this.clay?.selected.has(k), hit = this.clay?.active.get(k);
        const z = pose?.lift ?? hit?.lift ?? voices.get(k)?.lift ?? 0;
        // Project lift along the viewing axis. The moving face, inlay,
        // emitter and shadow use one centre, with the paper held still.
        if (pose?.lift) { x -= .22 * z; y -= .72 * z; }
        else if (this.depths?.has(k.id)) { x -= .38 * z; y -= 1.25 * z; }
        if (!pose && (k.glass || glazed)) sc=1;
        k.live=x!==k.x || y!==k.y ? {x,y,radius:k.M*sc} : null;
        if (glazed) {
          out.set(this.clay.selected.get(k).dye,o+6);
        }
        out[o] = x; out[o + 1] = y; out[o + 2] = k.type + (glazed ? 10 : 0); out[o + 3] = sc * k.M / (this.mMed || k.M || 1);
        const stock=flat ? .12 : wafer ? TH_CARD*.36 : chip ? TH_CARD*.76 : TH_CARD;
        const rest=this.study && (glazed || k.glass) ? .31*13*out[o+3] : glazed ? 3.68*out[o+3] : stock;
        out[o+4]=Math.max(.06,rest+z);
        out[o + 5] = flat && !glazed ? Math.min(0.14, al * 0.14) : Math.min(1, al);
        n++;
      }
      const sig = [n,this.W,this.H,this.night,this.unit,this.dpr,this.study,this.night && this.sheet && this.vpSig].join('|'), was = this.livePrev;
      let same = sig === this.liveSig && !!was;
      for (let i = 0; same && i < n * 10; i++) if (out[i] !== was[i]) same = false;
      if(this.clay) Studio.pose(this,out);
      if (!same) { this.liveSig = sig; this.livePrev = out; if (!this.pcTrace) Engine.live(this, out, n); this.valid = null; }
      return busy || aiming;
    },
  // one surface v1: a neck with nothing painted between it and the desk is a strip of the desk's own stock. Where it
  // lies on the page (in steps of 48 px: the page's light changes by a level or less over that) decides its light.
  sheetStep() {
      const now = performance.now();
      if (!(now - (this.sheetAt || -1e9) < 1500)) {
        this.sheetAt = now; let ok = true, e = this.host.parentElement, iv = null;
        // A grip is inset into its card. Use the same lamp position as
        // the neck even when the card has its own opaque background.
        if (this.grip) iv = e?.closest('.iv');
        else for (; e; e = e.parentElement) { if (e.classList.contains('iv')) { iv = e; break; } const c = getComputedStyle(e); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') { ok = false; break; } }
        this.sheetIv = ok ? iv : null; if (!!this.sheetIv !== !!this.sheet) { this.sheet = !!this.sheetIv; this.valid = null; }
      }
      if (!this.sheet) return;
      const a = this.area.getBoundingClientRect(), b = this.sheetIv.getBoundingClientRect(), q = this.grip && this.pcTrace ? Math.round : (v) => Math.round(v / 32) * 32;
      const vp = [q(a.left - b.left), q(a.top - b.top), Math.round(b.width), Math.round(b.height)], sig = vp.join(',');
      if (sig !== this.vpSig) { this.vpSig = sig; this.vp = vp; this.valid = null; }
    }
  };
};
