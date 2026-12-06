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
  // the penumbra widens with the height and the shadow travels with it. Pass 1, the field: a card fading out lets go
  // of the paper, its edge receding until nothing is shaded.
  const FS = `precision highp float;
varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;
uniform float u_mode; uniform vec2 u_ko;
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
    float w = 0.5 + h * 0.55;
    float occ = (1.0 - smoothstep(-w, w, sdShape(q + u_ko * h, v_c.z, v_c.w))) * al;
    gl_FragColor = vec4(vec3(1.0 - occ), 1.0);
  } else {
    float d = sdShape(q, v_c.z, v_c.w) + (1.0 - al) * 16.0;
    gl_FragColor = vec4(vec3(clamp((d + 8.0) / 32.0, 0.0, 1.0)), 1.0);
  }
}`;
  window.IntervalFolioLit = {
  VS, FS,
  glsl: [
    `uniform sampler2D u_sun;
uniform float u_live;
uniform vec4 u_vp;
uniform float u_expo;
uniform float u_vnight;
const float FW = 0.0105;
const float TOE = 1.5;
vec3 tn(vec3 c){ float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float np = 1. - .0576 / (p - .52); c *= np / p; return mix(c, vec3(np), 1. - 1. / (.15 * (p - np) + 1.)); }
vec3 pageLight(vec2 q){
  if (u_vnight > 0.5) { float t = length((q - u_vp.zw * vec2(0.24, 0.16)) / u_vp.zw / vec2(1.15, 0.75));
    vec3 a = vec3(255., 248., 236.) / 255., b = vec3(241., 232., 218.) / 255., c = vec3(185., 177., 164.) / 255., d = vec3(124., 118., 109.) / 255., e = vec3(95., 91., 85.) / 255.;
    return t < .22 ? mix(a, b, t / .22) : t < .5 ? mix(b, c, (t - .22) / .28) : t < .78 ? mix(c, d, (t - .5) / .28) : mix(d, e, min((t - .78) / .22, 1.)); }
  vec2 d = vec2(0.62932, 0.777146);
  return mix(vec3(1.0), vec3(0.93725, 0.92549, 0.90588), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - 0.18) / 0.82, 0.0, 1.0));
}`,
    `  float mS = mix(m, 1.0 - smoothstep(-0.6, 0.4, sdfAt(pu)), u_live);
  vec3 Vk = vec3(1.0) - (1.0 - mS) * (vec3(1.0) - mix(vec3(smoothstep(-wK, wK, sdfAt(pu + ko * TH))), texture2D(u_sun, uv).rgb, u_live));
  float ao = 1.0 - (1.0 - mS) * (1.0 - smoothstep(-1.0, 8.0, sdfAt(pu))) * 0.30;`,
    `    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));`,
    `  if (u_vp.z > 0.5) win = 1.0;`,
    `  rad *= mix(u_expo, 0.84, icov);`,
    `  if (u_vp.z > 0.5) col *= pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y));`,
    `float n2 = 0.;
for (int i = 0; i < 8; i++) n2 += texture2D(u_mask, (pS + 1.5 * vec2(cos(float(i) * .785398), sin(float(i) * .785398))) * u_dpr / u_res).b;
float br = clamp(u_K.y * exp(-rd / 2.9) - cut, 0., 1.) * aaIn, bq = clamp(n2 / 5. - cut, 0., 1.) * aaIn;
vec3 em = vec3(1., .25, .03), go = vec3(1., .6, .15);
seen *= mix(vec3(1.), vec3(1., .72, .4), ring * (1. - lab));
body += (mix(em, go, br) * br * (.45 + .7 * br) + mix(em, go, bq) * bq * (.22 + .55 * bq) + em * .07 * lobe * lobe * exp(-1.5 * (thick - 1.))) * E;`,
    // ink texture v1 (//@F7): printed ink is density, not a cut-out. A solid stays solid; its edge wanders a hair along the
    // sheet (half-pixel cells), its body is mottled by a few percent where the film is thinner, and it thins on the fibres.
    `float ie = ik.a * (1. - ik.a) * 4.;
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
    // night curve v1 (R1, Chris 6 Dec: "Reference for day, pbr for night"): Khronos PBR Neutral's shoulder (Apache 2.0): every
    // colour under 0.76 untouched, so the night sheet, ink and silent cards keep their values and the desk still matches; above,
    // the peak is compressed and the colour moves toward white, keeping its hue (the per-channel shoulder skewed a bright red to
    // orange). Neutral's toe (its flare offset) is left out: it would darken black stock and part the strip from the desk.
    `vec3 tn(vec3 c){ float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float np = 1. - .0576 / (p - .52); c *= np / p; return mix(c, vec3(np), 1. - 1. / (.15 * (p - np) + 1.)); }`
  ],
  lamp: [1, 0.52, 0.2], // film light v1: the neck's lamp (was #EDA04F's linear 1, .416, .092)
  W: [[1, 0.8, 0.55], [1, 0.62, 0.3]], // the lamp's colour through a card's dye, day and night (was 1 .77 .48, 1 .58 .21)
  // folio live light v1: draw this frame's cards into the surface's sun and field textures. `cards` is ten floats a
  // card: x, y (css px), shape, scale, height (board units), opacity
  live(gl, P, tex, setp, s, cards, n) {
      const L = P.live, un = s.unit, ss = Math.min(2, s.dpr), night = s.night;
      const lk = [-0.45, 0.55, 0.70];
      const ko = [lk[0] / lk[2], lk[1] / lk[2]];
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
        const R = 15.6 * sc + 26 + Math.hypot(ko[0], ko[1]) * h;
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
