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
    s.innerHTML = '<defs>' + g('fo-n-face', [[0, '#9A948A'], [0.5, '#8E887E'], [1, '#857F76']]) + g('fo-n-edge', [[0, '#BFB6A5'], [0.3, '#7C766C'], [0.55, '#1E1D1B'], [1, '#0C0C0B']]) +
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
  if (t < 0.5) d = sdBox(q, vec2(11.7), 3.9);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.7), 3.9); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -4.72, 4.72), 8.18); d = length(h) * sign(h.y) - 4.86; }
  else d = length(q) - 13.0;
  return d * s;
}
void main(){
  vec2 q = v_p - v_c.xy;
  float al = fract(v_h.x) * 2.0;
  float h = floor(v_h.x) / 16.0;
  if (u_mode < 0.5) {
    vec2 ko = u_ko; float w = 0.5 + h * 0.55;
    // night shadows v3: Chris (6 Dec, on v2's 2.4x height): "look a little sharp and unrealistic ... softening the light
    // and changing the angle". The lamp is lower (150 px, was 300) and broad (a shaded lamp, 70 px across its opening,
    // was a 25 px bulb), so a card at its true thickness (a hair proud, 1.6x: its bow and the room it stands in) casts a longer shadow at a lower
    // angle whose edge softens as far as it reaches: a penumbra as wide as the lamp's size over its height
    if (u_lp.w > 0.0) { h *= 1.6; ko = (u_lp.xy - v_c.xy) / u_lp.z; w = 0.5 + 2.0 * h * u_lp.w / u_lp.z; }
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
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
  q /= s; float d;
  if (t < 0.5) d = sdBox(q, vec2(11.7), 3.9);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.7), 3.9); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -4.72, 4.72), 8.18); d = length(h) * sign(h.y) - 4.86; }
  else d = length(q) - 13.0;
  return d * s;
}
float ggx(vec3 n, vec3 l, float rough, float f0){
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0)); float nh = clamp(dot(n, h), 0.0, 1.0), nl = clamp(dot(n, l), 0.0001, 1.0), nv = clamp(n.z, 0.0001, 1.0);
  float a = rough * rough, a2 = a * a, dd = nh * nh * (a2 - 1.0) + 1.0;
  float Vis = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  return 3.14159265 * a2 / (3.14159265 * dd * dd) * Vis * (f0 + (1.0 - f0) * pow(1.0 - clamp(h.z, 0.0, 1.0), 5.0));
}
vec3 pageLight(vec2 q){
  if (u_night > 0.5) { float t = length((q - u_vp.zw * vec2(0.24, 0.16)) / u_vp.zw / vec2(1.15, 0.75));
    vec3 a = vec3(255., 248., 236.) / 255., b = vec3(241., 232., 218.) / 255., c = vec3(185., 177., 164.) / 255., d = vec3(124., 118., 109.) / 255., e = vec3(95., 91., 85.) / 255.;
    return t < .22 ? mix(a, b, t / .22) : t < .5 ? mix(b, c, (t - .22) / .28) : t < .78 ? mix(c, d, (t - .5) / .28) : mix(d, e, min((t - .78) / .22, 1.)); }
  vec2 d = vec2(0.62932, 0.777146);
  return mix(vec3(1.0), vec3(0.93725, 0.92549, 0.90588), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - 0.18) / 0.82, 0.0, 1.0));
}
vec3 shade(vec3 alb, vec3 n, vec3 L, float Ik, float ndl, float rough, float f0){
  vec3 rad = (alb * (Ik * ndl + mix(0.58, 0.25, u_night)) + vec3(ggx(n, L, rough, f0) * Ik * ndl * 0.6)) * u_expo, kn = vec3(0.86);
  return pow(clamp(mix(rad, kn + (1.0 - kn) * (1.0 - exp(-(rad - kn) / (1.0 - kn))), step(kn, rad)), 0.0, 1.0), vec3(1.0 / 2.2));
}
float lum(vec3 c){ return dot(pow(c, vec3(2.2)), vec3(0.2126, 0.7152, 0.0722)); }
// a ring printed round a card (radius, width, dash, gap; css px): its coverage at d px from the centre, angle t
// g = radius, width, dash and gap packed (sixteenths of a px: dash * 4096 + gap), ink packed (r * 65536 + g * 256 + b)
float ringAt(vec4 g, float d, float t){
  if (g.x <= 0.0) return 0.0;
  float aa = 0.5 / u_dpr, c = 1.0 - smoothstep(g.y * 0.5 - aa, g.y * 0.5 + aa, abs(d - g.x));
  float dash = floor(g.z / 4096.0) / 16.0, gap = mod(g.z, 4096.0) / 16.0;
  if (dash > 0.0) { float s = mod(t * g.x, dash + gap); c *= smoothstep(-aa, aa, s) * (1.0 - smoothstep(dash - aa, dash + aa, s)); }
  return c;
}
vec3 inkOf(float w){ return floor(vec3(w / 65536.0, mod(w / 256.0, 256.0), mod(w, 256.0))) / 255.0; }
float cr(float a, float b){ return (max(a, b) + 0.05) / (min(a, b) + 0.05); }
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  float sc = max(v_r.z, 0.05), s = v_c.w;
  vec2 q = (p - v_c.xy) * u_unit;
  float sdp = sdShape(q, v_c.z, s) / u_unit, hs = v_f.w, aa = 0.5 / u_dpr;
  float ac = clamp(1.0 - (sdp - hs) * u_dpr, 0.0, 1.0);
  vec2 dp = (p - v_c.xy) / sc; float dr = length(dp), th = atan(dp.y, dp.x) + 3.14159265;
  float r1 = ringAt(v_g, dr, th), r2 = ringAt(v_h, dr, th), rg = max(r1, r2) * (1.0 - ac);
  float a = max(ac, rg) * v_r.w;
  if (a < 0.003) discard;
  vec2 pS = v_r.xy + (p - v_c.xy) / sc;
  vec2 uv = pS * u_dpr / u_res;
  float lab = texture2D(u_mask, uv).b * clamp(0.5 - (sdp + 0.5) * u_dpr, 0.0, 1.0);
  float sk = hs > 0.05 ? (v_k.w > 0.5 ? smoothstep(-aa, aa, sdp) : 1.0 - smoothstep(hs - aa, hs + aa, abs(sdp))) : 0.0;
  vec3 face = mix(v_f.rgb, v_k.rgb, sk);
  // the card bows a hair (its face falls off from the lamp), its cut edge turns toward the light or away, its stock has tooth
  vec3 n = vec3(q / (13.0 * s) * mix(0.2, 0.16, u_night), 1.0); // the night lamp is lower (night shadows v3): the same bow, a little flatter to it
  float e = 0.35 * u_unit;
  vec2 g = vec2(sdShape(q + vec2(e, 0.0), v_c.z, s) - sdShape(q - vec2(e, 0.0), v_c.z, s), sdShape(q + vec2(0.0, e), v_c.z, s) - sdShape(q - vec2(0.0, e), v_c.z, s));
  g /= max(length(g), 1e-4);
  n.xy += g * (1.0 - smoothstep(0.0, 0.9, -(sdp - hs * step(0.5, v_k.w)))) * 0.9;
  vec4 pp = texture2D(u_paper, uv);
  // card stock v2 (CHANGELOG): coated stock, smoother than the sheet, so the low night lamp does not rake it into grain
  n.xy -= (pp.rg - 0.5) * mix(0.5, 0.18, u_night) * (1.0 - 0.6 * lab);
  n = normalize(n);
  vec2 pg = u_vp.xy + vec2(p.x, u_size.y - p.y);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.70));
  if (u_night > 0.5) { if (u_vp.z > 0.5) { vec3 d = vec3(u_vp.z * 0.24 - pg.x, pg.y - u_vp.w * 0.16, 150.0); L = normalize(d); } else L = normalize(vec3(-0.55, 0.68, 0.22)); }
  float Ik = mix(0.42, 0.52, u_night) / L.z, ndl = max(dot(n, L), 0.0);
  // night ambient v2: Chris (6 Dec): "very slightly soften and brighten the night ambient light". The room by night is
  // 0.25 (was 0.18) and the lamp 0.52 (was 0.54) on cards, 0.75 (was 0.82) on the paper, whose open sheet still sums to
  // the desk's light; the falloff floor is 0.64 (was 0.6). Shadows fill a little, faces lift about 7 %.
  // night falloff v1: Chris (6 Dec, by night): "the light falloff in night mode is a little too intense, impacting the
  // legibility". The desk keeps the page's pool; a card far from the lamp falls off no further than 0.6 of the lamp's
  // light (its warmth kept). Not a lift everywhere: a silent cream card must stay at 0.30 or under, so a sounding one
  // (near white) stands 3:1 above it (the plan's rule; a lift of a quarter everywhere measured 2.92:1)
  vec3 pl = u_vp.z > 0.5 ? pageLight(pg) : vec3(1.0);
  pl *= max(1.0, 0.64 * u_night / max(dot(pl, vec3(0.2126, 0.7152, 0.0722)), 1e-3));
  vec3 cF = shade(face, n, L, Ik, ndl, 0.55, 0.03) * pl, cI = shade(v_i.rgb, n, L, Ik, ndl, 0.42, 0.05) * pl;
  // legibility wins: a label lit too dark against its face (a dark letter on a dyed card under the low lamp) is printed in
  // pale ink instead, whichever reads better, 4.5:1 or as near as it gets
  float yF = lum(cF), yI = lum(cI);
  if (cr(yF, yI) < 4.5) {
    vec3 cW = shade(vec3(1.0), n, L, Ik, ndl, 0.32, 0.06) * pl, cB = shade(vec3(0.004), n, L, Ik, ndl, 0.9, 0.02) * pl;
    float c0 = cr(yF, yI), cw = cr(yF, lum(cW)), cb = cr(yF, lum(cB));
    if (cw > c0 && cw >= cb) cI = cW; else if (cb > c0) cI = cB;
  }
  // a ring lies on the paper round its card: printed ink, lit as the paper is (flat), by the same lamp
  vec3 rc = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  vec3 nF = vec3(0.0, 0.0, 1.0), cR = shade(pow(rc, vec3(2.2)), nF, L, Ik, max(L.z, 0.0), 0.46, 0.045) * pl;
  gl_FragColor = vec4(mix(mix(cF, cI, lab), cR, rg / max(a / max(v_r.w, 1e-3), 1e-3)), a);
}`;
  const lin = (c) => c.map((v) => Math.pow(v / 255, 2.2));
  // lit cards v1: night token -> the stock it stands for (folio.css #8E887E is #EEEAE1 dimmed; the night role colours of
  // 34-iv-cut-paper.css are the day dyes brightened for paint on black)
  const NIGHT_DYE = { '142,136,126': [238, 234, 225], '240,105,74': [201, 69, 43], '134,169,236': [44, 93, 176], '240,181,68': [231, 166, 48], '125,187,132': [78, 140, 87] };
  const lumOf = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // a card's rings (radius, width, dash, gap in css px at rest; up to two) and their ink, read once a measure
  const ringsOf = (s, k) => {
    const out = [];
    try {
      for (const c of k.el.querySelectorAll('.udf-n-ring circle')) {
        const cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.stroke === 'none' || parseFloat(cs.strokeOpacity || '1') < 0.05) continue;
        const m = s.xf(c); if (!m) continue; const kk = Math.hypot(m.a, m.b), da = (cs.strokeDasharray || 'none').split(/[ ,]+/).map(parseFloat).filter((v) => v >= 0);
        const col = (cs.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/) || [0, 0, 0, 0]).slice(1, 4).map((v) => Math.round(+v));
        const q = (v) => Math.min(4095, Math.round(v * 16));
        out.push([(+c.getAttribute('r') || 0) * kk, (parseFloat(cs.strokeWidth) || 1) * kk, da.length >= 2 ? q(da[0] * kk) * 4096 + q(da[1] * kk) : 0, col[0] * 65536 + col[1] * 256 + col[2]]);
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
    const u = {}; ['u_res', 'u_size', 'u_dpr', 'u_unit', 'u_night', 'u_expo', 'u_vp', 'u_mask', 'u_paper'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
    return { p, u, buf: gl.createBuffer() };
  },
  // lit cards v1: draw every solid card where it is painted now into its own layer; only when something changed
  cards(gl, P, s, canvas, sy, sheetNight) {
    const expo = s.sheet && s.vp && s.night ? sheetNight : 0.84, C = P.cards, marks = (s.marks || []).filter((k) => k.type <= 2), was = s.livePrev;
    if (!s.cv) {
      s.cv = document.createElement('canvas'); s.cv.className = 'ivl-over fo-cards'; s.cv.setAttribute('aria-hidden', 'true');
      s.over.before(s.cv); s.cvx = s.cv.getContext('2d');
    }
    for (const k of ['left', 'top', 'width', 'height']) if (s.cv.style[k] !== s.glass.style[k]) s.cv.style[k] = s.glass.style[k];
    if (s.cv.width !== s.cw || s.cv.height !== s.ch) { s.cv.width = s.cw; s.cv.height = s.ch; s.cvSig = ''; }
    const sig = [s.geoSig, s.night ? 'n' : 'd', expo, s.vp ? s.vp.join(',') : '', s.W, s.H, was ? Array.prototype.join.call(was, ',') : ''].join('|');
    if (sig === s.cvSig) return;
    s.cvSig = sig;
    const out = [], drawn = new Set();
    marks.forEach((k, i) => {
      if (!k.glass || !k.fill) return;
      if (k.fo === undefined) { const st = getComputedStyle(k.shapeEl).stroke || ''; k.fo = /url\(/.test(st) ? 1 : 0; }
      const o = i * 10, live = was && was.length >= o + 10;
      const x = live ? was[o] : k.x, y = live ? was[o + 1] : k.y, al = live ? was[o + 5] : 1;
      const sc = live ? was[o + 3] * (s.mMed || k.M) / k.M : 1;
      if (al < 0.01) return;
      // folio.css paints a night silent card of plain stock dimmed (#8E887E for #EEEAE1): here the lamp does that
      // a card is the same card day and night; only the light changes. The night palette's brightened dyes (a trick for a
      // painted card on black) are the day's dyes here, and the dark room does the dimming
      const fill = s.night ? (NIGHT_DYE[k.fill.map(Math.round).join()] || k.fill) : k.fill;
      // a cut wall painted as a gradient is light, not print: the edge is lit here; a light outline on a dark card stays (it is cut)
      let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
      if (k.rings === undefined) {
        k.rings = ringsOf(s, k);
        // folio.css paints a night card's ring pre-dimmed for the low lamp (125,119,110 round #8E887E); lit here, it is the
        // card's own stock, a shade under its face (a ring is never whiter than the face it rings)
        if (s.night && k.fill.join() === '142,136,126') for (const g of k.rings) if (g[3] === 125 * 65536 + 119 * 256 + 110) g[3] = 214 * 65536 + 210 * 256 + 202;
      }
      const R2 = [0, 1].map((j) => k.rings[j] || [0, 0, 0, 0]);
      const f = lin(fill), kc = lin(st), ic = lin(k.ink || fill);
      const sx = Math.max(k.M * 1.3 * sc + (k.sw || 0) + 3, ...k.rings.slice(0, 2).map((g) => (g[0] + g[1]) * sc + 2));
      const v = [x, s.H - y, k.type, k.M / (s.mMed || k.M) * sc, k.x, s.H - k.y, sc, al, f[0], f[1], f[2], (k.sw || 0) / 2 * sc, kc[0], kc[1], kc[2], k.po ? 1 : 0, ic[0], ic[1], ic[2], 0, ...R2[0], ...R2[1]];
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) out.push(x + dx * sx, s.H - y + dy * sx, ...v);
      drawn.add(k.el);
    });
    for (const el of s.svg.querySelectorAll('.udf-n.fo-lit')) if (!drawn.has(el)) el.classList.remove('fo-lit');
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
    if (s.svg) for (const el of s.svg.querySelectorAll('.udf-n.fo-lit')) el.classList.remove('fo-lit');
    if (s.cv) { s.cv.remove(); s.cv = null; s.cvSig = ''; }
  },
  glsl: [
    `uniform sampler2D u_sun;
uniform float u_live;
uniform vec4 u_vp;
uniform float u_expo;
uniform float u_vnight;
const float FW = 0.0105;
const float TOE = 1.5;
vec3 pageLight(vec2 q){
  if (u_vnight > 0.5) { float t = length((q - u_vp.zw * vec2(0.24, 0.16)) / u_vp.zw / vec2(1.15, 0.75));
    vec3 a = vec3(255., 248., 236.) / 255., b = vec3(241., 232., 218.) / 255., c = vec3(185., 177., 164.) / 255., d = vec3(124., 118., 109.) / 255., e = vec3(95., 91., 85.) / 255.;
    return t < .22 ? mix(a, b, t / .22) : t < .5 ? mix(b, c, (t - .22) / .28) : t < .78 ? mix(c, d, (t - .5) / .28) : mix(d, e, min((t - .78) / .22, 1.)); }
  vec2 d = vec2(0.62932, 0.777146);
  return mix(vec3(1.0), vec3(0.93725, 0.92549, 0.90588), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - 0.18) / 0.82, 0.0, 1.0));
}`,
    // F1. night lamp v2: by night a sounding (lifted) card's own shadow falls from the night lamp too
    `  if (u_vnight > 0.5 && u_vp.z > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y); ko = vec2(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16) / 150.0; }
  float mS = mix(m, 1.0 - smoothstep(-0.6, 0.4, sdfAt(pu)), u_live);
  vec3 Vk = vec3(1.0) - (1.0 - mS) * (vec3(1.0) - mix(vec3(smoothstep(-wK, wK, sdfAt(pu + ko * TH))), texture2D(u_sun, uv).rgb, u_live));
  float ao = 1.0 - (1.0 - mS) * (1.0 - smoothstep(-1.0, mix(8.0, 11.0, u_vnight), sdfAt(pu))) * mix(0.30, 0.5, u_vnight);`,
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
    `  rad *= mix(u_expo, 0.84, icov);`,
    // F5. night falloff v1: printed ink (strings, frets, numbers) falls off half as far as the sheet it is printed on
    `  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0), 0.45 * u_vnight * icov);`,
    // F6, black note v2 (Chris's pick, 6 Dec: "Night like reference"): by night the outline is cut too, a thin warm rim,
    // and the black keeps almost none of the ember; by day the glowing band stays (the 3:1 rule)
    `float rN = u_night * (1. - u_K.y) * (1. - smoothstep(hw - aa, hw + aa, abs(sdA)));
cut = max(cut, rN); float rg = max(ring, rN) * (1. - lab);
float n2 = 0.;
for (int i = 0; i < 8; i++) n2 += texture2D(u_mask, (pS + 1.5 * vec2(cos(float(i) * .785398), sin(float(i) * .785398))) * u_dpr / u_res).b;
float br = clamp(u_K.y * exp(-rd / 2.9) - cut, 0., 1.) * aaIn, bq = clamp(n2 / 5. - cut, 0., 1.) * aaIn;
vec3 em = vec3(1., .25, .03), go = vec3(1., .6, .15);
seen *= mix(vec3(1.), vec3(1., .72, .4), rg) * mix(1., .5, rg * u_night);
body += (mix(em, go, br) * br * (.45 + .7 * br) + mix(em, go, bq) * bq * (.22 + .55 * bq) + em * .07 * lobe * lobe * exp(-1.5 * (thick - 1.))) * E * mix(1., .12, u_night);`,
    // ink texture v1 (//@F7): printed ink is density, not a cut-out. A solid stays solid; its edge wanders a hair along the
    // sheet (half-pixel cells), its body is mottled by a few percent where the film is thinner, and it thins on the fibres.
    // (fret markers v2: the edge's wander starts above a third of cover; a light tint stays an even film)
    `float ie = ik.a * (1. - ik.a) * 4. * smoothstep(.16, .36, ik.a);
icov = clamp(icov + ie * .32 * (vnoise(p * 1.9 + 3.7) - .5) - ik.a * (.07 * (vnoise(rot(1.1) * p * .45) - .5) + .06 * fib), 0., 1.);`,
    // film light v1 (//@F8, //@F9, //@F10). Chris, 5 Dec: "too hazy looking, and slightly too warm ... make it look like
    // real light cast, exposed on high quality film". F8: beside a card the paper is lit by the card's own wall, a low
    // source as long as the card is round, so the pool falls off as one over the distance squared from the cut and the
    // tooth rakes in its light; the lamp hung over the card's middle lit a wide soft wash. The light rises over the
    // first device pixel past the cut, so the card's anti-aliased edge never shows a hard step under it.
    `if (ty < 2.5) { float hw = TH + .5 * L.w; l = normalize(vec3(-q / max(length(q), 1e-3) * sd, hw));
  direct = on * phi * vis * FW * hw / (sd * sd + hw * hw) * max(dot(nl, l), 0.) / max(l.z, .05) * mix(.62, 1., u_night) * clamp(sd * u_dpr / u_unit, 0., 1.); }`,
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
  float hw = u_Rk.w * u_unit, ra = 0.55 * u_unit;
  float rg = (u_K.w > 0.5 ? smoothstep(-0.5 * ra, 0.5 * ra, sdA) : 1.0 - smoothstep(hw - ra, hw + ra, abs(sdA))) * (1.0 - lab);
  vec3 rl = u_Rk.rgb * mix(0.85, 0.5, u_night) + trans * u_Rk.rgb * 0.6;
  rl = mix(rl, kn + (1.0 - kn) * (1.0 - exp(-(rl - kn) / (1.0 - kn))), step(kn, rl));
  lit = mix(lit, rl, rg); rest = mix(rest, u_Rk.rgb, rg);
}`
  ],
  // printed rim v1: the outline's ink for the glass face
  rim(gl, p, k, s) {
    const fill = s.night ? (NIGHT_DYE[k.fill.map(Math.round).join()] || k.fill) : k.fill;
    let st = k.skc || fill; if (k.fo && lumOf(st) < lumOf(fill)) st = fill;
    const c = lin(st); // the outline as painted (by night folio.css prints a plain card's outline in a darker ink)
    gl.uniform4f(p.rk || (p.rk = gl.getUniformLocation(p, 'u_Rk')), c[0], c[1], c[2], (k.sw || 0) / 2);
  },
  lamp: [1, 0.52, 0.2], // film light v1: the neck's lamp (was #EDA04F's linear 1, .416, .092)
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
      const lk = [-0.45, 0.55, 0.70];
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
        out[o] = x; out[o + 1] = y; out[o + 2] = k.type; out[o + 3] = sc * k.M / (this.mMed || k.M || 1);
        out[o + 4] = TH_CARD + Math.max(0, sc - 1) * LIVE_LIFT; out[o + 5] = Math.min(1, al);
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
      const a = this.area.getBoundingClientRect(), b = this.sheetIv.getBoundingClientRect(), q = (v) => Math.round(v / 48) * 48;
      const vp = [q(a.left - b.left), q(a.top - b.top), Math.round(b.width), Math.round(b.height)], sig = vp.join(',');
      if (sig !== this.vpSig) { this.vpSig = sig; this.vp = vp; this.valid = null; }
    }
  };
})();
