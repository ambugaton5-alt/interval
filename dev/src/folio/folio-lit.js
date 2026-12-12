/* Interval · folio-lit v1 (5 Dec 2026): Folio's own lighting, fetched with the look (blocks/66-iv-folio-hook.js) and
   used by the lit paper layer (blocks/19-fw-script.js, which waits for it). Nothing here runs with the switch off.
   Built to /folio-lit.js by dev/tools/page.py (whitespace only: the names are the contract with the page).

   - glsl[n]: the LIVE half of each `#ifdef LIVE` in the page's shaders, where the page has //@Fn. Order is the page's.
   - VS, FS: the cards' own pass, two minimum-blended targets a frame: `sun` (what each card leaves of the window's
     light) and `field` (distance to the nearest card).
   - live(): draws that pass. liveStep(): where every card is painted this frame (called as a surface's method).
     sheetStep(): whether a neck is a strip of the desk, and where on the page (also a surface's method).

   folio live light v1 (5 Dec 2026). Chris: "photorealistic shadow and light movement plus resulting material
   interaction, when note markers move/fade/grow". With the Folio look on, a neck's shadow field is no longer a still
   measured on the CPU and redrawn when cards land: every card is drawn into two small textures each frame it moves,
   from where it is painted now (place, size, opacity), at the height its size implies. `sun` holds what each card
   leaves of the window's light, in the card's own colour (thin stock passes about 15 %); `field` is the distance to
   the nearest card, which the lamps' shadows and the contact shade read. Both are minima, so cards at rest give the
   same shadow the union's distance gave. Off (the default) nothing here runs and the lighting is pixel for pixel
   what it was (tests/lit_fidelity_hash.py). */
(() => {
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
      // card grain v1: every card's face has the tooth of card stock (dev/render/folio_card_grain.py.txt), as a mask sized to the card
      g('fo-d-edge', [[0, '#FFFEFA'], [0.45, '#F4F0E8'], [1, '#B9B2A6']]) +
      '<mask id="fo-grain" maskContentUnits="objectBoundingBox"><image href="paper/folio/card-grain.webp" x="-.1" y="-.1" width="1.2" height="1.2" preserveAspectRatio="none"/></mask></defs>';
    document.body.appendChild(s);
  };
  defs();
  const LIVE_LIFT = 140; // board units of height per unit of scale above rest: a carried card (1.05) rides CARRY_LIFT
  const VS = 'attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;' +
    ' void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }';
  // v_h.x packs the card's height (sixteenths of a unit) with half its opacity. Pass 0, the window: an area light, so
  // the penumbra widens with the height and the shadow travels with it. By night on the desk's own stock (u_lp: the
  // page's low lamp, x, y and height in board units, and its radius; a radius of 0: the window) each card's shadow falls
  // away from the lamp, as long as the lamp is low, its edge as soft as the lamp is big seen from the card (photoreal
  // plan step 2: "Night is its own lamp"). Pass 1, the field: a card fading out lets go
  // of the paper, its edge receding until nothing is shaded.
  const FS = `precision highp float;
varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;
uniform float u_mode; uniform vec2 u_ko; uniform vec4 u_lp;
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
  q /= s; float d;
  if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
  else d = length(q) - 13.0;
  return d * s;
}
void main(){
  vec2 q = v_p - v_c.xy;
  float al = fract(v_h.x) * 2.0;
  float h = floor(v_h.x) / 16.0;
  if (u_mode < 0.5) {
    vec2 ko = u_ko; float w = 0.32 + h * 0.36;
    // night shadows v3: broad low lamp softens penumbra naturally with height
    if (u_lp.w > 0.0) { h *= 1.42; ko = (u_lp.xy - v_c.xy) / u_lp.z; w = 0.40 + 1.65 * h * u_lp.w / u_lp.z; }
    float occ = (1.0 - smoothstep(-w, w, sdShape(q + ko * h, v_c.z, v_c.w))) * al;
    gl_FragColor = vec4(vec3(1.0 - occ), 1.0);
  } else {
    float d = sdShape(q, v_c.z, v_c.w) + (1.0 - al) * 16.0;
    gl_FragColor = vec4(vec3(clamp((d + 8.0) / 32.0, 0.0, 1.0)), 1.0);
  }
}`;
  // lit cards v1 (photoreal plan step 1, 6 Dec 2026). Night is a darker room (Chris, 6 Dec: "Darker room, lit notes pop"):
  // the low lamp and little else, so a lit note stands well above the silent cards round it. Chris, by night: "the materials are less realistic, especially the
  // note markers, and the unlit markers are very dull looking". A silent card was SVG paint (a flat colour, a painted
  // gradient, a grain mask) that no light reached. Now every solid card is drawn here as a lit object, in its own canvas
  // above the SVG (which stays for taps and for the fallback, its card paint hidden with `fo-lit`): its face is its stock,
  // its outline and label printed on it, lit by the same lamp and room as the paper under it (day: the window; night:
  // the low lamp the page's night light draws, from where it hangs), at the paper's exposure, through the same curve
  // and the page's light. Its cut edge catches the lamp on one side and falls into shade on the other; it bows a hair,
  // so its face falls off gently from the lamp; it carries the stock's tooth and a satin sheen. A sounding card's lit
  // face is still the glass pass, over this one.
  const CVS = 'attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h;' +
    ' uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h;' +
    ' void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }';
  const CFS = `precision highp float;
varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h;
uniform vec2 u_res; uniform vec2 u_size; uniform float u_dpr; uniform float u_unit; uniform float u_night; uniform float u_expo; uniform vec4 u_vp;
uniform sampler2D u_mask; uniform sampler2D u_paper;
uniform vec4 u_L[6]; uniform vec3 u_LC[6]; uniform float u_nL;
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
  q /= s; float d;
  if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
  else d = length(q) - 13.0;
  return d * s;
}
vec3 pbrNeutral(vec3 c){
  float ks = 0.80, pk = max(c.r, max(c.g, c.b));
  if (pk < ks) return max(c, 0.0);
  float d = 1.0 - ks, npk = 1.0 - d * d / (pk + d - ks);
  c *= npk / pk;
  return mix(c, vec3(npk), 1.0 - 1.0 / (0.15 * (pk - npk) + 1.0));
}
float ggx(vec3 n, vec3 l, float rough, float f0){
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0)); float nh = clamp(dot(n, h), 0.0, 1.0), nl = clamp(dot(n, l), 0.0001, 1.0), nv = clamp(n.z, 0.0001, 1.0);
  float a = rough * rough, a2 = a * a, dd = nh * nh * (a2 - 1.0) + 1.0;
  float Vis = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  return 3.14159265 * a2 / (3.14159265 * dd * dd) * Vis * (f0 + (1.0 - f0) * pow(1.0 - clamp(h.z, 0.0, 1.0), 5.0));
}
/*@@PAGE_LIGHT_GLSL:u_night@@*/
// Analytical studio environment IBL (soft architectural overhead-left skylight / warm desk lamp + hemisphere wrap + delicate rim fill + warm paper desk bounce)
vec3 studioEnv(vec3 n, vec3 L, float rough){
  vec3 R = normalize(vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0));
  vec3 wDir = u_night > 0.5 ? normalize(vec3(L.xy * 0.65, max(L.z, 0.35) + 0.68)) : normalize(vec3(-0.36, 0.42, 0.83));
  float dw = dot(R, wDir);
  float edge = mix(0.90, 0.48, rough);
  float soft = mix(0.065, 0.42, rough);
  float box = smoothstep(edge - soft, edge + soft, dw) * mix(0.86, 0.20, rough * rough);
  vec3 boxCol = mix(vec3(1.03, 1.01, 0.97), vec3(1.08, 0.91, 0.68), u_night);
  float sky = smoothstep(-0.12, 0.88, R.z) * mix(0.15, 0.045, u_night);
  vec3 skyCol = mix(vec3(0.96, 0.975, 1.00), vec3(0.74, 0.72, 0.70), u_night);
  // Subtle opposite cool rim card so dark ebony/lacquer/ceramic bevels separate crisply from cast shadow
  float fill = smoothstep(0.45, 0.95, dot(R, normalize(vec3(0.58, -0.54, 0.61)))) * mix(0.16, 0.055, u_night) * (1.0 - 0.55 * rough);
  vec3 fillCol = mix(vec3(0.86, 0.91, 0.99), vec3(0.76, 0.80, 0.92), u_night);
  // Warm cotton-paper desk reflection caught on steep chamfers and side walls
  float gnd = smoothstep(0.30, -0.22, R.z) * mix(0.46, 0.16, u_night);
  vec3 gndCol = mix(vec3(0.92, 0.88, 0.80), vec3(0.18, 0.15, 0.12), u_night);
  return boxCol * box * mix(0.96, 0.82, u_night) + skyCol * sky + fillCol * fill + gndCol * gnd;
}
vec3 shadeM(vec3 alb, vec3 n, vec3 L, float Ik, float ndl, float rough, float f0, vec3 specTint, float specGain, float envGain, float diffScale, vec3 bounce){
  vec3 kCol = mix(vec3(1.03, 1.005, 0.97), vec3(1.06, 0.96, 0.84), u_night);
  vec3 aCol = mix(vec3(0.97, 0.985, 1.01), vec3(0.96, 0.94, 0.91), u_night);
  float nv = clamp(n.z, 0.001, 1.0);
  float fres = f0 + (1.0 - f0) * pow(1.0 - nv, 4.4);
  float kd = diffScale * (1.0 - fres * 0.42);
  float wrapNdl = mix(ndl, max((dot(n, L) + 0.12) / 1.12, 0.0), 0.24);
  vec3 amb = mix(aCol * mix(0.47, 0.18, u_night), mix(vec3(0.44, 0.41, 0.36), vec3(0.13, 0.11, 0.09), u_night), clamp(0.5 - 0.5 * n.z, 0.0, 1.0));
  vec3 env = studioEnv(n, L, rough) * specTint * fres * envGain;
  vec3 spec = kCol * specTint * ggx(n, L, rough, f0) * Ik * ndl * specGain;
  vec3 rad = (alb * kd * (kCol * Ik * wrapNdl + amb) + spec + env) * u_expo + bounce;
  return pow(clamp(pbrNeutral(rad), 0.0, 1.0), vec3(1.0 / 2.2));
}
vec3 shade(vec3 alb, vec3 n, vec3 L, float Ik, float ndl, float rough, float f0, vec3 bounce){
  return shadeM(alb, n, L, Ik, ndl, rough, f0, vec3(1.0), mix(0.46, 0.40, u_night), 0.22, 1.0, bounce);
}
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float mnoise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float lum(vec3 c){ return dot(pow(c, vec3(2.2)), vec3(0.2126, 0.7152, 0.0722)); }
float lumL(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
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
float cr(float a, float b){ return (max(a, b) + 0.05) / (min(a, b) + 0.05); }
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  float sc = max(v_r.z, 0.05), s = v_c.w;
  float matId = v_i.w; // 0: ebony/bone/enamel, 1: cinnabar lacquer, 2: cotton rag chip, 3: cobalt glazed ceramic, 4: brushed brass, 5: vellum wafer
  vec2 q = (p - v_c.xy) * u_unit;
  float sdp = sdShape(q, v_c.z, s) / u_unit, hs = v_f.w, aa = 0.5 / u_dpr;
  // Tactile 2.5D physical side-wall thickness: genuinely legible ~2.0px depth on solid tokens, substantial cotton board on chips, thin vellum wafers
  float wallScale = matId > 4.5 ? 0.30 : (matId > 1.5 && matId < 2.5) ? 0.68 : 1.0;
  vec2 wOff = vec2(1.18, -1.56) * clamp(sc, 0.65, 1.18) * wallScale;
  float sdb = sdShape(q - wOff * u_unit, v_c.z, s) / u_unit;
  float acTop = clamp(1.0 - (sdp - hs) * u_dpr, 0.0, 1.0);
  float acBase = clamp(1.0 - (sdb - hs) * u_dpr, 0.0, 1.0);
  float ac = max(acTop, acBase);
  float isWall = clamp(acBase - acTop, 0.0, 1.0);
  vec2 dp = (p - v_c.xy) / sc; float th = atan(dp.y, dp.x) + 3.14159265;
  float m0 = 13.0 * (s / sc) / u_unit, dRing = m0 + sdp / sc;
  float r1 = ringAt(v_g, dRing, th), r2 = ringAt(v_h, dRing, th), rg = max(r1, r2) * (1.0 - ac);
  float a = max(ac, rg) * v_r.w;
  if (a < 0.003) discard;
  vec2 pS = v_r.xy + (p - v_c.xy) / sc;
  vec2 uv = pS * u_dpr / u_res;
  vec2 pg = u_vp.xy + vec2(p.x, u_size.y - p.y);
  vec3 L = normalize(vec3(-0.48, 0.56, 0.67));
  if (u_night > 0.5) { if (u_vp.z > 0.5) { vec3 d = vec3(u_vp.z * 0.24 - pg.x, pg.y - u_vp.w * 0.16, 150.0); L = normalize(d); } else L = normalize(vec3(-0.55, 0.68, 0.22)); }
  float Ik = mix(0.54, 0.50, u_night) / L.z;
  float inFace = clamp(0.5 - (sdp + 0.45) * u_dpr, 0.0, 1.0) * (1.0 - isWall);
  float lab = texture2D(u_mask, uv).b * inFace;
  // Sub-pixel directional glyph micro-relief along the real light vector (for crisp engraved/debossed/inlaid cohesion)
  vec2 ld = normalize(L.xy);
  vec2 px = vec2(1.0) / u_res;
  vec2 sL = ld * 0.85 * px;
  vec2 sT = vec2(-ld.y, ld.x) * 0.75 * px;
  float mUp = texture2D(u_mask, uv + sL).b * inFace;
  float mDn = texture2D(u_mask, uv - sL).b * inFace;
  float mL  = texture2D(u_mask, uv + sT).b * inFace;
  float mR  = texture2D(u_mask, uv - sT).b * inFace;
  float labInSh   = clamp(lab - mUp, 0.0, 1.0);
  float labOutRim = clamp(mUp - lab, 0.0, 1.0);
  float labOutDip = clamp(mDn - lab, 0.0, 1.0);
  float labSeam   = clamp(max(max(mUp, mDn), max(mL, mR)) - lab, 0.0, 1.0);
  vec2 lg = ld * (mUp - mDn) + vec2(-ld.y, ld.x) * (mL - mR);
  // Printed rim sits cleanly on the top face (just inside the cut bevel), modulated by paper tooth so borders feel letterpress-printed
  float sk = hs > 0.05 ? (v_k.w > 0.5 ? smoothstep(-aa, aa, sdp) : 1.0 - smoothstep(hs - aa, hs + aa, abs(sdp + hs * 0.72))) * (1.0 - isWall) : 0.0;
  vec4 pp = texture2D(u_paper, uv);
  float skTex = sk * (1.0 - 0.14 * (pp.b - 0.5) - 0.05 * (1.0 - pp.a));
  vec3 face = mix(v_f.rgb, v_k.rgb, clamp(skTex, 0.0, 1.0));
  // Per-token deterministic grain orientation & local coordinates (locked to each physical piece)
  vec2 seed = fract(v_r.xy * vec2(0.0173, 0.0239)) * 131.0;
  float ang = fract(sin(dot(v_r.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.28318;
  float ca = cos(ang), sa = sin(ang);
  mat2 rTok = mat2(ca, -sa, sa, ca);
  vec2 loc = rTok * (q / max(s, 0.25));
  float e = 0.35 * u_unit;
  vec2 g = vec2(sdShape(q + vec2(e, 0.0), v_c.z, s) - sdShape(q - vec2(e, 0.0), v_c.z, s), sdShape(q + vec2(0.0, e), v_c.z, s) - sdShape(q - vec2(0.0, e), v_c.z, s));
  g /= max(length(g), 1e-4);
  float dIn = -(sdp - hs * step(0.5, v_k.w));
  float fMx0 = max(v_f.r, max(v_f.g, v_f.b)), fMn0 = min(v_f.r, min(v_f.g, v_f.b));
  float fChroma = (fMx0 - fMn0) / (fMx0 + 0.02);
  float fLum0 = lumL(v_f.rgb);
  // Sculpted per-material cross-section, micro-surface, specular, clearcoat & cohesive native glyph craft
  float camb = 0.13;
  float bevW = 1.70;
  float bevTilt = 0.66;
  float rFace = 0.44;
  float f0Face = 0.044;
  float specGain = mix(0.54, 0.48, u_night);
  float envGain = 0.56;
  float diffScale = 1.0;
  vec3 specTint = vec3(1.0);
  float coatW = 0.0;
  float coatR = 0.14;
  float coatF0 = 0.054;
  vec3 subTint = vec3(0.0);
  vec2 microN = vec2(0.0);
  vec3 grainMod = vec3(1.0);
  // Glyph-to-face physical cohesion parameters (material-native inlay / under-lacquer / underglaze / letterpress / engraving)
  vec3 inkAlb = v_i.rgb;
  float inkRgh = 0.40;
  float inkF0 = 0.042;
  float inkSpecGain = 0.42;
  float inkEnvGain = 0.36;
  float inkCoat = 0.0;
  float inkDiff = 1.0;
  vec3 inkLift = vec3(0.0);
  float engraveAmt = 0.20;
  float seamAmt = 0.12;
  float toothCarry = 0.22;
  float inDepth = 0.14;
  if (matId < 0.5) {
    if (fChroma > 0.24) {
      // Material 0 (Chromatic degree colours): Satin Mineral Enamel — clean fine mineral tooth, soft satin sheen & harmonized inlay
      float en = mnoise(loc * 2.2 + seed) * 0.6 + mnoise(loc * 5.2 + seed * 1.7) * 0.4;
      grainMod = mix(vec3(0.96, 0.96, 0.95), vec3(1.04, 1.03, 1.02), en);
      face *= grainMod;
      camb = 0.14; bevW = 1.75; bevTilt = 0.68;
      float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
      rFace = mix(0.36, 0.24, b0); f0Face = 0.048; specGain = 0.50; envGain = 0.42;
      coatW = mix(0.52, 0.48, u_night); coatR = 0.17; coatF0 = 0.050;
      microN = vec2(mnoise(loc * 2.8 + vec2(1.0, 0.0)) - mnoise(loc * 2.8 - vec2(1.0, 0.0)),
                    mnoise(loc * 2.8 + vec2(0.0, 1.0)) - mnoise(loc * 2.8 - vec2(0.0, 1.0))) * 0.025;
      bool hiInk = lumL(v_i.rgb) > 0.35;
      inkAlb = hiInk ? vec3(0.96, 0.93, 0.88) : vec3(0.015, 0.013, 0.011);
      inkDiff = hiInk ? mix(1.0, 1.65, u_night) : 1.0;
      inkLift = hiInk ? vec3(0.065, 0.062, 0.056) * u_night : vec3(0.0);
      inkRgh = 0.36; inkF0 = 0.044; inkSpecGain = 0.44; inkEnvGain = 0.34; inkCoat = 0.65;
      engraveAmt = 0.20; seamAmt = 0.12; toothCarry = 0.18; inDepth = 0.12;
    } else if (fLum0 < 0.22) {
      // Material 0 (Day): Honed Gabon Ebony — tight silky straight wood filaments, hand-rubbed oil satin & flush-inlaid warm bone glyph
      float eb = mnoise(vec2(loc.x * 0.55, loc.y * 5.6) + seed);
      float eb2 = mnoise(vec2(loc.x * 1.35, loc.y * 11.5) + seed * 1.7);
      float pore = smoothstep(0.72, 0.94, eb2);
      grainMod = mix(vec3(0.90, 0.89, 0.88), vec3(1.16, 1.10, 1.02), eb) * (1.0 - 0.12 * pore);
      face *= grainMod;
      camb = 0.135; bevW = 1.75; bevTilt = 0.68;
      float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
      rFace = mix(0.35, 0.23, b0) + 0.08 * pore;
      f0Face = 0.045; specGain = 0.58; envGain = 0.74 * (1.0 - 0.30 * pore);
      microN = vec2(-sa, ca) * ((eb - 0.5) * 0.065 + (eb2 - 0.5) * 0.075);
      // Warm flush-lapped natural bone/ivory inlay sharing the ebony's satin hand-sanded finish & subtle inlay seam
      inkAlb = vec3(0.84, 0.79, 0.71);
      inkRgh = 0.32; inkF0 = 0.048; inkSpecGain = 0.54; inkEnvGain = 0.62; inkCoat = 0.0;
      engraveAmt = 0.24; seamAmt = 0.28; toothCarry = 0.26; inDepth = 0.18;
    } else {
      // Material 0 (Night): Turned Luthier's Bone / Warm Alabaster — luminous creamy ivory-bone, enhanced upper-bevel skylight sheen & engraved sumi-walnut glyph
      // Calibrated for R2b so centre face holds cr(silent, sounding) >= 3.0:1 & warmRB >= 12 while bevel rims catch the lamp cleanly across frets 0-22
      float bn = mnoise(loc * 0.70 + seed) * 0.60 + mnoise(loc * 2.1 + seed * 1.3) * 0.40;
      float vein = sin(loc.x * 0.62 + bn * 3.4) * 0.5 + 0.5;
      grainMod = mix(vec3(0.97, 0.95, 0.91), vec3(1.045, 1.02, 0.965), bn * 0.68 + vein * 0.32);
      face *= grainMod;
      camb = 0.135; bevW = 1.75; bevTilt = 0.64;
      float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
      rFace = mix(0.32, 0.18, b0);
      f0Face = 0.046; specGain = mix(0.52, 0.52, b0 * u_night); envGain = mix(0.62, 0.60, b0 * u_night);
      diffScale = mix(1.0, 0.76, u_night);
      subTint = vec3(0.020, 0.014, 0.006) * mix(1.0 - smoothstep(0.0, 2.5, dIn), 1.15 * (1.0 - smoothstep(0.0, 1.85, dIn)), u_night);
      microN = -(pp.rg - 0.5) * 0.032 + vec2(mnoise(loc * 2.4 + vec2(1.0, 0.0)) - mnoise(loc * 2.4 - vec2(1.0, 0.0)),
                                             mnoise(loc * 2.4 + vec2(0.0, 1.0)) - mnoise(loc * 2.4 - vec2(0.0, 1.0))) * 0.032;
      // Engraved warm sumi-walnut scrimshaw ink recessed into the bone with delicate warm lip catchlight
      inkAlb = vec3(0.004, 0.003, 0.002);
      inkRgh = 0.78; inkF0 = 0.014; inkSpecGain = mix(0.24, 0.04, u_night); inkEnvGain = mix(0.14, 0.02, u_night); inkCoat = 0.0;
      engraveAmt = 0.52; seamAmt = 0.06; toothCarry = 0.20; inDepth = 0.26;
    }
  } else if (matId < 1.5) {
    // Material 1: Hand-Rubbed Cinnabar Urushi Lacquer — R2b lifted luminous vermilion ([228,76,46] night), warm crimson bevel lift & silk-ivory inlay (>=4.2:1 night, hue <=25 deg)
    float cn = mnoise(loc * 2.3 + seed) * 0.60 + mnoise(loc * 5.8 + seed * 1.9) * 0.40;
    float b0 = 1.0 - smoothstep(0.0, 1.90, dIn);
    grainMod = mix(vec3(0.965, 0.945, 0.935), vec3(1.035, 1.01, 1.00), cn);
    face *= grainMod * mix(vec3(0.93, 0.82, 0.80) * mix(1.0, 0.90, b0 * 0.85), vec3(0.76, 0.63, 0.61) * mix(1.0, 1.40, b0), u_night);
    camb = 0.15; bevW = 1.90; bevTilt = 0.70;
    rFace = 0.35; f0Face = 0.046; specGain = mix(0.44, 0.54, u_night); envGain = mix(0.32, 0.42, u_night);
    diffScale = mix(1.0, 1.18, u_night);
    coatW = mix(0.95, 0.98, u_night); coatR = 0.14; coatF0 = 0.054;
    subTint = vec3(0.055, 0.010, 0.004) * b0 * u_night;
    microN = vec2(mnoise(loc * 3.0 + vec2(1.2, 0.0)) - mnoise(loc * 3.0 - vec2(1.2, 0.0)),
                  mnoise(loc * 3.0 + vec2(0.0, 1.2)) - mnoise(loc * 3.0 - vec2(0.0, 1.2))) * 0.022;
    // Under-lacquer luminous silk-ivory inlay (>=4.5:1 day, >=4.2:1 night across frets 0-22) with continuous clearcoat sheen
    inkAlb = mix(vec3(0.98, 0.95, 0.89), vec3(1.0, 0.985, 0.95), u_night);
    inkDiff = mix(1.08, 2.75, u_night);
    inkLift = vec3(0.205, 0.198, 0.185) * u_night;
    inkRgh = 0.32; inkF0 = 0.046; inkSpecGain = 0.46; inkEnvGain = 0.34; inkCoat = 0.92;
    engraveAmt = 0.15; seamAmt = 0.24; toothCarry = 0.15; inDepth = 0.12;
  } else if (matId < 2.5) {
    // Material 2: Mould-Made Letterpress Cotton Rag Chip — R2b lifted slate-charcoal night body (#2E2B27) + bright warm-bone debossed ring & ink (#D8D0C0, >=6.5:1)
    float mg = mnoise(pS * 2.8 + vec2(3.1, 7.4)) - 0.5;
    float pulp = 1.0 - mix(0.048, 0.032, u_night) * (pp.b - 0.5) + mix(0.028, 0.018, u_night) * pp.a + mg * mix(0.036, 0.022, u_night);
    grainMod = vec3(pulp);
    face *= grainMod;
    camb = 0.062; bevW = 1.22; bevTilt = 0.54;
    rFace = 0.86; f0Face = 0.018; specGain = 0.14; envGain = 0.08;
    diffScale = mix(1.0, mix(1.16, 1.62, clamp(skTex, 0.0, 1.0)), u_night);
    microN = -(pp.rg - 0.5) * mix(0.34, 0.20, u_night);
    // Debossed archival letterpress ink sharing the cotton rag tooth
    inkAlb = u_night > 0.5 ? vec3(0.92, 0.88, 0.80) : vec3(0.018, 0.016, 0.014);
    inkDiff = mix(1.0, 1.72, u_night);
    inkLift = vec3(0.075, 0.071, 0.063) * u_night;
    inkRgh = 0.74; inkF0 = 0.022; inkSpecGain = 0.16; inkEnvGain = 0.08; inkCoat = 0.0;
    engraveAmt = 0.44; seamAmt = 0.06; toothCarry = 0.68; inDepth = 0.24;
  } else if (matId < 3.5) {
    // Material 3: Kiln-Glazed Mineral Cobalt Ceramic — R2b lifted cerulean-cobalt night body ([64,126,224]), brighter kiln-glaze rim catchlight & crisp porcelain slip (>=4.6:1)
    float lp = mnoise(loc * 1.85 + seed) * 0.58 + mnoise(loc * 4.6 + seed * 2.1) * 0.42;
    float fleck = smoothstep(0.88, 0.97, mnoise(loc * 5.6 + seed * 3.1));
    float b0 = 1.0 - smoothstep(0.0, 1.95, dIn);
    grainMod = mix(vec3(0.95, 0.96, 0.98), vec3(1.05, 1.04, 1.02), lp);
    face = face * grainMod * mix(mix(1.0, 0.90, b0 * 0.85), 0.72 * mix(1.0, 1.44, b0), u_night) + vec3(0.020, 0.024, 0.034) * fleck * (1.0 - sk);
    camb = 0.16; bevW = 1.95; bevTilt = 0.72;
    rFace = mix(0.25, 0.15, b0);
    f0Face = 0.054; specGain = mix(0.52, 0.64, u_night); envGain = mix(0.36, 0.50, u_night);
    diffScale = mix(1.0, 1.18, u_night);
    coatW = mix(1.08, 1.10, u_night); coatR = 0.11; coatF0 = 0.062;
    subTint = vec3(0.012, 0.034, 0.080) * b0 * u_night;
    microN = vec2(mnoise(loc * 2.0 + vec2(1.0, 0.0)) - mnoise(loc * 2.0 - vec2(1.0, 0.0)),
                  mnoise(loc * 2.0 + vec2(0.0, 1.0)) - mnoise(loc * 2.0 - vec2(0.0, 1.0))) * 0.018;
    // Underglaze porcelain slip sealed beneath the continuous vitreous kiln glaze (>=4.6:1 night across frets 0-22)
    inkAlb = mix(vec3(0.94, 0.95, 0.97), vec3(1.0, 1.0, 1.0), u_night);
    inkDiff = mix(1.0, 2.82, u_night);
    inkLift = vec3(0.215, 0.218, 0.226) * u_night;
    inkRgh = 0.25; inkF0 = 0.052; inkSpecGain = 0.48; inkEnvGain = 0.36; inkCoat = 0.96;
    engraveAmt = 0.16; seamAmt = 0.26; toothCarry = 0.16; inDepth = 0.11;
  } else if (matId < 4.5) {
    // Material 4: Satin Brushed Aged Brass — fine directional lathe brushing, warm metallic gold specular & acid-etched dark patina glyph
    float br = mnoise(vec2(loc.x * 0.42, loc.y * 8.5) + seed) * 0.62 + mnoise(vec2(loc.x * 1.1, loc.y * 16.0) + seed * 1.4) * 0.38;
    grainMod = vec3(0.925 + 0.15 * br);
    face *= grainMod;
    camb = 0.13; bevW = 1.65; bevTilt = 0.70;
    float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
    rFace = mix(0.30, 0.19, b0);
    f0Face = 0.52; diffScale = 0.62; specGain = 0.92; envGain = 1.25;
    float mPeak = max(face.r, max(face.g, max(face.b, 0.05)));
    specTint = mix(vec3(1.0), face / mPeak, 0.86);
    microN = vec2(-sa, ca) * (br - 0.5) * 0.12;
    inkAlb = vec3(0.020, 0.015, 0.010);
    inkRgh = 0.78; inkF0 = 0.024; inkSpecGain = 0.20; inkEnvGain = 0.10; inkCoat = 0.0;
    engraveAmt = 0.56; seamAmt = 0.08; toothCarry = 0.15; inDepth = 0.28;
  } else {
    // Material 5: Translucent Vellum Wafer — R2b lifted night vellum chip & ring legibility while preserving subordinate 3-tier height hierarchy
    float mg = mnoise(pS * 2.6 + vec2(5.2, 1.8)) - 0.5;
    grainMod = vec3(1.0 - 0.024 * (pp.b - 0.5) + mg * 0.018);
    face *= grainMod;
    camb = 0.032; bevW = 0.72; bevTilt = 0.42;
    rFace = 0.80; f0Face = 0.022; specGain = 0.20; envGain = 0.08;
    diffScale = mix(1.0, mix(1.22, 1.56, clamp(skTex, 0.0, 1.0)), u_night);
    microN = -(pp.rg - 0.5) * mix(0.16, 0.09, u_night);
    inkAlb = v_i.rgb;
    inkDiff = mix(1.0, lumL(v_i.rgb) > 0.25 ? 1.58 : 1.0, u_night);
    inkLift = lumL(v_i.rgb) > 0.25 ? vec3(0.052, 0.049, 0.044) * u_night : vec3(0.0);
    inkRgh = 0.64; inkF0 = 0.026; inkSpecGain = 0.22; inkEnvGain = 0.10; inkCoat = 0.0;
    engraveAmt = 0.18; seamAmt = 0.04; toothCarry = 0.48; inDepth = 0.12;
  }
  // Contrast safety net (keeps curated material-native inks on canon roles, guarantees legibility on any custom/degree colour)
  if (fChroma <= 0.28 || lumL(v_i.rgb) <= 0.35) {
    float yf0 = lumL(face), yi0 = lumL(inkAlb);
    if (cr(yf0, yi0) < 4.5) {
      vec3 cW0 = vec3(0.93, 0.90, 0.84), cB0 = vec3(0.014, 0.012, 0.010);
      float cw0 = cr(yf0, lumL(cW0)), cb0 = cr(yf0, lumL(cB0));
      inkAlb = cw0 >= cb0 ? cW0 : cB0;
    }
  }
  // Apply subtle material-native physical relief around and inside the glyph BEFORE unified shading
  face *= (1.0 - labSeam * seamAmt * 0.55 - labOutDip * engraveAmt * 0.20);
  inkAlb *= mix(vec3(1.0), grainMod, toothCarry) * (1.0 - labInSh * engraveAmt * mix(0.22, 0.15, u_night));
  // Smooth C1 bevel-shoulder profile rolling naturally from gently crowned face into chamfer & seamless wall rollover
  vec3 n = vec3(q / (13.0 * s) * camb, 1.0);
  float bev = 1.0 - smoothstep(0.0, bevW, dIn);
  float bevCurve = bev * bev * (2.1 - 1.1 * bev);
  n.xy += g * bevCurve * bevTilt;
  n.xy += lg * inDepth * (1.0 - 0.22 * u_night) * (1.0 - isWall);
  n.xy += microN * mix(1.0, toothCarry, lab);
  n = normalize(n);
  // Subtle continuous top-shoulder rollover on shadow-facing edge so top face flows smoothly into side wall
  float edgeRoll = smoothstep(0.55, 1.0, bev) * clamp(-dot(g, ld), 0.0, 1.0) * (1.0 - isWall);
  face *= (1.0 - 0.10 * edgeRoll);
  // Physical side-wall normal, rich self-saturated material depth & grounded paper-bounce crease
  float wallBot = clamp(1.0 + sdb / max(length(wOff), 0.25), 0.0, 1.0);
  vec3 nWall = normalize(vec3(g * 0.88, 0.38));
  vec3 nUse = normalize(mix(n, nWall, isWall));
  float ndl = max(dot(nUse, L), 0.0);
  // Analytical 1-bounce rim light from nearby sounding lamps onto facing bevels & physical side walls
  vec3 rimB = vec3(0.0);
  if (u_nL > 0.5) {
    float rimW = max(1.0 - smoothstep(0.0, bevW + 0.25, dIn), isWall);
    for (int j = 0; j < 6; j++) {
      if (float(j) >= u_nL) break;
      vec4 lp = u_L[j];
      vec2 toL = lp.xy - p;
      float d2 = dot(toL, toL);
      if (d2 < 144.0 || lp.z < 0.01) continue;
      float invD = inversesqrt(d2);
      vec2 dirL = toL * invD;
      float facing = max(dot(g, dirL), 0.0);
      float att = lp.z / (1.0 + d2 / 3600.0);
      rimB += u_LC[j] * att * (rimW * facing * mix(0.66, 1.38, u_night) + 0.08 * mix(0.35, 0.82, u_night) * max(dot(nUse.xy, dirL), 0.0));
    }
  }
  vec3 pl = u_vp.z > 0.5 ? pageLight(pg) : vec3(1.0);
  // R2b: raise night marker-only lamp-falloff floor (0.66 -> 0.76) so upper frets 12-22 stay luminous while bare black-cotton desk stays dramatic
  pl *= max(1.0, 0.76 * u_night / max(dot(pl, vec3(0.2126, 0.7152, 0.0722)), 1e-3));
  // Rich self-saturated side wall (deep oxblood on cinnabar, deep sapphire on cobalt, warm shaded ivory on bone) + subtle bottom contact AO
  float wallPly = 0.96 + 0.07 * mnoise(vec2(th * 8.0, wallBot * 4.5) + seed);
  vec3 deepWall = v_f.rgb * mix(vec3(mix(0.56, 0.44, u_night)), pow(clamp(v_f.rgb, 0.02, 1.0), vec3(0.24)) * mix(0.68, 0.54, u_night), smoothstep(0.15, 0.55, fChroma));
  float baseCrease = 1.0 - 0.16 * smoothstep(0.72, 1.0, wallBot);
  vec3 wallAlb = deepWall * wallPly * mix(0.88, 1.04, wallBot) * baseCrease;
  vec3 paperBounce = isWall * smoothstep(0.15, 0.82, wallBot) * (1.0 - 0.35 * smoothstep(0.84, 1.0, wallBot)) * mix(vec3(0.068, 0.062, 0.052), vec3(0.016, 0.013, 0.010), u_night) * (v_f.rgb * 0.45 + 0.55);
  // Subtle lower-right engraved/debossed lip catchlight kiss (zero fake drop-shadow, purely physical light-grazing bevel lip)
  vec3 lipGlow = labOutRim * (1.0 - lab) * engraveAmt * mix(0.070, 0.046, u_night) * (face * 0.55 + 0.45) * mix(vec3(1.02, 1.00, 0.96), vec3(1.06, 0.94, 0.78), u_night);
  // Continuous glossy clearcoat studio reflection — flows seamlessly over under-lacquer & underglaze glyphs
  vec3 coatAdd = vec3(0.0);
  if (coatW > 0.01) {
    float cF = coatF0 + (1.0 - coatF0) * pow(1.0 - clamp(nUse.z, 0.001, 1.0), 4.2);
    vec3 cEnv = studioEnv(nUse, L, coatR) * cF * coatW;
    vec3 cDir = vec3(ggx(nUse, L, coatR, coatF0) * Ik * ndl * coatW * 0.46);
    float coatMask = mix(1.0 - 0.68 * isWall, inkCoat, lab);
    coatAdd = (cEnv + cDir) * coatMask * u_expo;
  }
  // Unified linear-space material blending across glyph edges -> ONE physical shading, tone-map & gamma pass (zero sRGB fringing!)
  vec3 surfAlb = mix(mix(face, wallAlb, isWall), inkAlb, lab);
  float surfRgh = mix(mix(rFace, 0.60, isWall), inkRgh, lab);
  float surfF0 = mix(mix(f0Face, 0.032, isWall), inkF0, lab);
  vec3 surfSpecTint = mix(mix(specTint, vec3(1.0), isWall), vec3(1.0), lab);
  float surfSpecGain = mix(mix(specGain, 0.30, isWall), inkSpecGain, lab);
  float surfEnvGain = mix(mix(envGain, 0.24, isWall), inkEnvGain, lab);
  float surfDiffScale = mix(mix(diffScale, 0.92, isWall), inkDiff, lab);
  vec3 surfBounce = rimB * mix((v_f.rgb * 0.45 + 0.55) * mix(1.0, 1.35, isWall), vec3(0.24), lab) + paperBounce + subTint * (1.0 - isWall) * (1.0 - 0.5 * lab) + lipGlow + coatAdd + inkLift * lab * (1.0 - isWall);
  vec3 plTok = mix(pl, mix(pl, vec3(1.0), 0.38 * u_night), lab * step(0.5, lumL(inkAlb)) * (1.0 - isWall));
  vec3 cTok = shadeM(surfAlb, nUse, L, Ik, ndl, surfRgh, surfF0, surfSpecTint, surfSpecGain, surfEnvGain, surfDiffScale, surfBounce) * plTok;
  // a ring lies on the paper round its card: printed ink, lit as the paper is (flat), by the same lamp
  vec3 rc = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  vec3 nF = vec3(0.0, 0.0, 1.0), cR = shade(pow(rc, vec3(2.2)), nF, L, Ik, max(L.z, 0.0), 0.44, 0.044, vec3(0.0)) * pl;
  gl_FragColor = vec4(mix(cTok, cR, rg / max(a / max(v_r.w, 1e-3), 1e-3)), a);
}`;
  const lin = (c) => c.map((v) => Math.pow(v / 255, 2.2));
  // R2b (Conv 06): night silent plain stock (#C4BEB3) maps to undimmed warm bone #EEEAE1; lifted Night Cinnabar [228,76,46], Night Cobalt [64,126,224], Night Cotton Chips [46,43,39] (#2E2B27), and Night Vellum Wafers
  const NIGHT_DYE = { '196,190,179': [238, 234, 225], '142,136,126': [238, 234, 225], '228,94,66': [228, 76, 46], '240,105,74': [228, 76, 46], '94,142,226': [64, 126, 224], '134,169,236': [64, 126, 224], '36,34,31': [46, 43, 39], '46,43,39': [46, 43, 39], '44,41,37': [52, 48, 43], '50,36,32': [66, 44, 38], '223,176,74': [232, 174, 56], '240,181,68': [232, 174, 56], '125,187,132': [88, 154, 98] };
  const lumOf = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // a card's rings (radius, width, dash, gap in css px at rest; up to two) and their ink, read once a measure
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
  window.IntervalFolioLit = {
  VS, FS,
  // lit cards v1: compile the card pass (called by the page once WebGL is up)
  cardsInit(gl, sh) { try { return this.cardsProg(gl, sh); } catch (e) { console.warn('[interval lit] lit cards off:', e && e.message); return null; } },
  cardsProg(gl, sh) {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, CVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, CFS));
    ['a_pos', 'a_c', 'a_r', 'a_f', 'a_k', 'a_i', 'a_g', 'a_h'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    const u = {}; ['u_res', 'u_size', 'u_dpr', 'u_unit', 'u_night', 'u_expo', 'u_vp', 'u_mask', 'u_paper', 'u_L', 'u_LC', 'u_nL'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
    return { p, u, buf: gl.createBuffer() };
  },
  // lit cards v1: draw every solid card where it is painted now into its own layer; only when something changed
  cards(gl, P, s, canvas, sy, sheetNight, act) {
    const expo = s.sheet && s.vp && s.night ? sheetNight : 0.84, C = P.cards, marks = (s.marks || []).filter((k) => k.type <= 2), was = s.livePrev;
    const lamps = (act || []).filter((a) => a.I > 0.01).slice(0, 6);
    if (!s.cv) {
      s.cv = document.createElement('canvas'); s.cv.className = 'ivl-over fo-cards'; s.cv.setAttribute('aria-hidden', 'true');
      s.over.before(s.cv); s.cvx = s.cv.getContext('2d');
    }
    for (const k of ['left', 'top', 'width', 'height']) if (s.cv.style[k] !== s.glass.style[k]) s.cv.style[k] = s.glass.style[k];
    if (s.cv.width !== s.cw || s.cv.height !== s.ch) { s.cv.width = s.cw; s.cv.height = s.ch; s.cvSig = ''; }
    const lSig = lamps.map((a) => Math.round(a.k.x) + ',' + Math.round(a.k.y) + ',' + Math.round(a.I * 40)).join(';');
    const sig = [s.geoSig, s.night ? 'n' : 'd', expo, s.vp ? s.vp.join(',') : '', s.W, s.H, lSig, was ? Array.prototype.join.call(was, ',') : ''].join('|');
    if (sig === s.cvSig) {
      for (const k of marks) if (k.glass && k.fill && k.el && !k.el.classList.contains('fo-lit')) k.el.classList.add('fo-lit');
      return;
    }
    s.cvSig = sig;
    const out = [], drawn = new Set();
    marks.forEach((k, i) => {
      if (!k.glass || !k.fill) return;
      if (k.fo === undefined) { const st = getComputedStyle(k.shapeEl).stroke || ''; k.fo = /url\(/.test(st) ? 1 : 0; }
      const o = i * 10, live = was && was.length >= o + 10;
      const x = live ? was[o] : k.x, y = live ? was[o + 1] : k.y, al = live ? was[o + 5] : 1;
      const sc = live ? was[o + 3] * (s.mMed || k.M) / k.M : 1;
      if (al < 0.01) return;
      // folio.css paints a night silent card of plain stock dimmed (#C4BEB3 / #8E887E for #EEEAE1): here the lamp does that
      const fillKey = k.fill.map(Math.round).join();
      const fill = s.night ? (NIGHT_DYE[fillKey] || k.fill) : k.fill;
      // a cut wall painted as a gradient is light, not print: the edge is lit here; a light outline on a dark card stays (it is cut)
      let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
      if (k.rings === undefined) {
        k.rings = ringsOf(s, k);
        if (s.night && (fillKey === '196,190,179' || fillKey === '142,136,126')) {
          for (const g of k.rings) if (g[3] === 156 * 65536 + 150 * 256 + 139 || g[3] === 125 * 65536 + 119 * 256 + 110) g[3] = 196 * 65536 + 191 * 256 + 183;
        }
      }
      const R2 = [0, 1].map((j) => k.rings[j] || [0, 0, 0, 0]);
      const cl = k.el && k.el.classList;
      // Per-role canon material ID: 0=ebony/bone, 1=cinnabar lacquer, 2=cotton rag chip, 3=cobalt ceramic, 4=brushed brass, 5=vellum wafer
      const matId = cl && (cl.contains('is-mini') || cl.contains('is-dim') || cl.contains('k-ghost')) ? 5
        : cl && cl.contains('t-pn') ? 2
        : cl && (cl.contains('k-tonic') || cl.contains('s-dia') || k.type === 0 || k.type === 2) ? 1
        : cl && (cl.contains('t-b') || cl.contains('s-hex') || k.type === 1.25) ? 3
        : cl && (cl.contains('t-a') || cl.contains('t-ab')) ? 4
        : 0;
      const f = lin(fill), kc = lin(st), ic = lin(k.ink || fill);
      const sx = Math.max(k.M * 1.40 * sc + (k.sw || 0) + 7, ...k.rings.slice(0, 2).map((g) => (g[0] + g[1]) * sc + 2));
      const v = [x, s.H - y, k.type, k.M / (s.mMed || k.M) * sc, k.x, s.H - k.y, sc, al, f[0], f[1], f[2], (k.sw || 0) / 2 * sc, kc[0], kc[1], kc[2], k.po ? 1 : 0, ic[0], ic[1], ic[2], matId, ...R2[0], ...R2[1]];
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) out.push(x + dx * sx, s.H - y + dy * sx, ...v);
      drawn.add(k.el);
    });
    for (const el of s.svg.querySelectorAll('.udf-n.fo-lit, .fw-visit.fo-lit')) if (!drawn.has(el)) el.classList.remove('fo-lit');
    for (const el of drawn) if (!el.classList.contains('fo-lit')) el.classList.add('fo-lit');
    const n = out.length / 30;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, s.cw, s.ch);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, s.cw, s.ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
    if (n) {
      gl.useProgram(C.p); const u = C.u;
      gl.uniform2f(u.u_res, s.cw, s.ch); gl.uniform2f(u.u_size, s.W, s.H); gl.uniform1f(u.u_dpr, s.dpr); gl.uniform1f(u.u_unit, s.unit);
      gl.uniform1f(u.u_night, s.night ? 1 : 0); gl.uniform1f(u.u_expo, expo);
      const vp = s.sheet && s.vp; gl.uniform4f(u.u_vp, vp ? vp[0] : 0, vp ? vp[1] : 0, vp ? vp[2] : 0, vp ? vp[3] : 0);
      gl.uniform1i(u.u_mask, 0); gl.uniform1i(u.u_paper, 2);
      const LA = new Float32Array(24), LC = new Float32Array(18);
      lamps.forEach((a, j) => {
        LA[j * 4] = a.k.x; LA[j * 4 + 1] = s.H - a.k.y; LA[j * 4 + 2] = a.I; LA[j * 4 + 3] = a.lift || 0;
        const fc = a.k.fill ? lin(s.night ? (NIGHT_DYE[a.k.fill.map(Math.round).join()] || a.k.fill) : a.k.fill) : [1, 0.72, 0.42];
        const mx = Math.max(fc[0], fc[1], fc[2], 0.05), chroma = (mx - Math.min(fc[0], fc[1], fc[2])) / mx;
        const mixC = Math.min(1, chroma * 0.65);
        LC[j * 3] = 1.0 * (1 - mixC) + (fc[0] / mx) * mixC;
        LC[j * 3 + 1] = 0.72 * (1 - mixC) + (fc[1] / mx) * 0.85 * mixC;
        LC[j * 3 + 2] = 0.42 * (1 - mixC) + (fc[2] / mx) * 0.75 * mixC;
      });
      gl.uniform4fv(u.u_L, LA); gl.uniform3fv(u.u_LC, LC); gl.uniform1f(u.u_nL, lamps.length);
      gl.bindBuffer(gl.ARRAY_BUFFER, C.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW);
      const F = 120; gl.vertexAttribPointer(0, 2, gl.FLOAT, false, F, 0);
      for (let i = 1; i <= 7; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F, 8 + (i - 1) * 16); }
      gl.drawArrays(gl.TRIANGLES, 0, n);
      for (let i = 1; i <= 7; i++) gl.disableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, P.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    s.cvx.clearRect(0, 0, s.cw, s.ch); s.cvx.drawImage(canvas, 0, sy, s.cw, s.ch, 0, 0, s.cw, s.ch);
  },
  cardsOff(s) {
    if (s.svg) for (const el of s.svg.querySelectorAll('.udf-n.fo-lit, .fw-visit.fo-lit')) el.classList.remove('fo-lit');
    if (s.cv) { s.cv.remove(); s.cv = null; s.cvSig = ''; }
  },
  glsl: [
    `uniform sampler2D u_sun;
uniform float u_live;
uniform vec4 u_vp;
uniform float u_expo;
uniform float u_vnight;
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
    `  if (u_vnight > 0.5 && u_vp.z > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y); ko = vec2(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16) / 150.0; }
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
    Lk = normalize(vec3(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16, 150.0)); Ik = 0.75 / Lk.z; ndk = clamp(dot(n, Lk), 0.0, 1.0); ao *= 0.43; } }`,
    // F4 & F5: balanced night ink density (refined opaque pigment ink under warm lamp, never over-bright)
    `  rad *= mix(u_expo, mix(0.84, 0.76, u_vnight), icov);`,
    // F5. night falloff v1: printed ink (strings, frets, numbers) falls off softly with the lamp pool
    `  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0), 0.36 * u_vnight * icov);`,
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
icov = clamp(icov + ie * (.34 * (vnoise(p * 1.9 + 3.7) - .5) + (1. - u_vnight) * .055) - ik.a * (.065 * (vnoise(rot(1.1) * p * .45) - .5) + .06 * fib), 0., 1.);`,
    // film light v1 (//@F8, //@F9, //@F10). Chris, 5 Dec: "too hazy looking, and slightly too warm ... make it look like
    // real light cast, exposed on high quality film". F8: beside a card the paper is lit by the card's own wall, a low
    // source as long as the card is round, so the pool falls off as one over the distance squared from the cut and the
    // tooth rakes in its light; the lamp hung over the card's middle lit a wide soft wash. The light rises over the
    // first device pixel past the cut, so the card's anti-aliased edge never shows a hard step under it.
    // F8: low raking wall light — reveals paper tooth crisply and casts sharp radial cone shadows (never hazy!)
    `if (ty < 2.5) { float hw = TH + .24 * L.w; l = normalize(vec3(-q / max(length(q), 1e-3) * max(sd, 0.4), hw));
  direct = on * phi * vis * FW * hw / (sd * sd + hw * hw) * max(dot(nl, l), 0.) / max(l.z, .08) * mix(.82, 1., u_night) * clamp(sd * u_dpr / u_unit, 0., 1.); }`,
    // F9: bare stock's sheen is weak and broken by its tooth (the warm veil was mostly the paper's gloss), and film has a
    // toe: light much fainter than the night sheet's own exposure barely registers, so a pool ends instead of fogging
    `glowS *= mix(.3, 1., ifilm);
float yg = dot(alb * glowD + glowS, vec3(.2126, .7152, .0722)), tf = yg / (yg + TOE * u_vnight * dot(rad, vec3(.2126, .7152, .0722)) + 1e-6);
glowD *= tf; glowS *= tf;`,
    // F10: the lamp under a card, a little cooler: a halogen's white on tungsten film, not a candle's amber
    `lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);`,
    // F11, printed rim v1 (photoreal step 2-3). Chris (6 Dec): "Let's aim for realism re: the ring, while keeping it as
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
}`
  ],
  // printed rim v1: the outline's ink for the glass face
  rim(gl, p, k, s) {
    const fill = s.night ? (NIGHT_DYE[k.fill.map(Math.round).join()] || k.fill) : k.fill;
    let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
    const c = lin(st); // the outline as painted (by night folio.css prints a plain card's outline in a darker ink)
    gl.uniform4f(p.rk || (p.rk = gl.getUniformLocation(p, 'u_Rk')), c[0], c[1], c[2], (k.sw || 0) / 2);
  },
  lamp: [1, 0.59, 0.24], // film light v1: the neck's lamp (was #EDA04F's linear 1, .416, .092)
  // bulb v1 (photoreal step 2, Chris's pick: the frosted bulb). The bulb hangs under the lifted card, so the paper round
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
      const vp = night && s.sheet && s.vp, lp = vp ? [(vp[2] * 0.24 - vp[0]) * un, (s.H - vp[3] * 0.16 + vp[1]) * un, 150 * un, 70 * un] : [0, 0, 1, 0];
      const sz = [[Math.max(1, Math.round(s.W * ss)), Math.max(1, Math.round(s.H * ss))], [s.W, s.H]];
      ['tSun', 'tField'].forEach((k, i) => {
        if (s[k] && s[k + 'Z'] === sz[i].join('x')) return;
        if (!s[k]) s[k] = tex();
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, s[k]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sz[i][0], sz[i][1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null); setp();
        s[k + 'Z'] = sz[i].join('x');
      });
      // two triangles a card, wide enough for its shadow at its height and for the field's reach
      const V = new Float32Array(n * 6 * 10), Q = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
      for (let i = 0, o = 0; i < n; i++) {
        const c = i * 10, x = cards[c] * un, y = (s.H - cards[c + 1]) * un, sc = cards[c + 3], h = cards[c + 4];
        const R = 15.6 * sc + 26 + (vp ? Math.hypot(lp[0] - x, lp[1] - y) / lp[2] * 1.6 + 2 * lp[3] / lp[2] : Math.hypot(ko[0], ko[1])) * h;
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
      gl.uniform4fv(L.u.u_lp || (L.u.u_lp = gl.getUniformLocation(L.p, 'u_lp')), lp);
      gl.bindFramebuffer(gl.FRAMEBUFFER, P.fb); gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND); gl.blendEquation(L.min); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(1, 1, 1, 1);
      ['tSun', 'tField'].forEach((k, i) => {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s[k], 0);
        gl.viewport(0, 0, sz[i][0], sz[i][1]); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(L.u.u_mode, i);
        if (n) gl.drawArrays(gl.TRIANGLES, 0, n * 6);
      });
      gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.bindBuffer(gl.ARRAY_BUFFER, P.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    },
  // folio live light v1: where every card is painted this frame. A card with an animation on it or on its parts
  // (a morph's travel, an arrival's pop, a leaving card's shrink, a dissolve) is read from the page; the rest are
  // where they were measured. A sounding card is left to its lamp, which lifts it as before. Returns whether
  // anything is still moving (another frame is wanted).
  liveStep(Engine, TH_CARD) {
      const marks = this.marks || [], hot = new Map();
      let busy = false;
      try {
        for (const a of document.getAnimations()) {
          const t = a.effect && a.effect.target; if (!t || !this.svg.contains(t)) continue;
          const run = a.playState === 'running' || a.pending;
          for (const e of [t, t.parentNode]) hot.set(e, hot.get(e) || run);
        }
      } catch (e) {}
      const out = new Float32Array(marks.length * 10); let n = 0, ar = null;
      for (const k of marks) {
        if (k.type > 2) continue;
        let x = k.x, y = k.y, sc = 1, al = 1;
        const h0 = hot.get(k.el), h1 = k.shapeEl && hot.get(k.shapeEl);
        if ((h0 !== undefined || h1 !== undefined) && k.shapeEl && !k.sounding && k.w0 > 0) {
          if (h0 || h1) busy = true;
          const r = k.shapeEl.getBoundingClientRect(); ar = ar || this.area.getBoundingClientRect();
          x = r.left + r.width / 2 - ar.left; y = r.top + r.height / 2 - ar.top; sc = Math.max(0.05, r.width / k.w0);
          al = (parseFloat(getComputedStyle(k.el).opacity) || 0) * (parseFloat(getComputedStyle(k.shapeEl).opacity) || 0) / (k.a0 > 0.05 ? k.a0 : 1);
        }
        const o = n * 10;
        const cl = k.el && k.el.classList;
        const flat = !!(cl && cl.contains('is-small'));
        const wafer = !!(cl && (cl.contains('is-mini') || cl.contains('is-dim') || cl.contains('k-ghost')));
        const chip = !!(cl && cl.contains('t-pn'));
        out[o] = x; out[o + 1] = y; out[o + 2] = k.type; out[o + 3] = sc * k.M / (this.mMed || k.M || 1);
        out[o + 4] = (flat ? 0.12 : wafer ? TH_CARD * 0.36 : chip ? TH_CARD * 0.76 : TH_CARD) + Math.max(0, sc - 1) * LIVE_LIFT;
        out[o + 5] = flat ? Math.min(0.14, al * 0.14) : Math.min(1, al);
        n++;
      }
      const sig = n + '|' + this.W + 'x' + this.H + '|' + (this.night ? 'n' : 'd'), was = this.livePrev;
      let same = sig === this.liveSig && !!was;
      for (let i = 0; same && i < n * 10; i++) if (out[i] !== was[i]) same = false;
      if (!same) { this.liveSig = sig; this.livePrev = out; Engine.live(this, out, n); this.valid = null; }
      return busy;
    },
  // one surface v1: a neck with nothing painted between it and the desk is a strip of the desk's own stock. Where it
  // lies on the page (in steps of 48 px: the page's light changes by a level or less over that) decides its light.
  sheetStep() {
      const now = performance.now();
      if (!(now - (this.sheetAt || -1e9) < 1500)) {
        this.sheetAt = now; let ok = true, e = this.host.parentElement, iv = null;
        for (; e; e = e.parentElement) { if (e.classList.contains('iv')) { iv = e; break; } const c = getComputedStyle(e); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') { ok = false; break; } }
        this.sheetIv = ok ? iv : null; if (!!this.sheetIv !== !!this.sheet) { this.sheet = !!this.sheetIv; this.valid = null; }
      }
      if (!this.sheet) return;
      const a = this.area.getBoundingClientRect(), b = this.sheetIv.getBoundingClientRect(), q = (v) => Math.round(v / 32) * 32;
      const vp = [q(a.left - b.left), q(a.top - b.top), Math.round(b.width), Math.round(b.height)], sig = vp.join(',');
      if (sig !== this.vpSig) { this.vpSig = sig; this.vp = vp; this.valid = null; }
    }
  };
})();
