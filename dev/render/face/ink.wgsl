// What each printed mark leaves on the sheet. Every stroke, ring, letter and tint is drawn here by its own true outline, so a mark keeps its own ink however close its neighbour lies, can lie anywhere, and can move.
// Ink adds up, as it does on paper: where two strokes cross there is twice as much. sheet.wgsl then lays all of it on the paper, under the light. Lengths in mm, times in seconds.
struct Board { view: vec2f, ppm: f32, night: f32, size: vec2f, share: f32 /* how much of this picture is on show */, tooth: f32, soak: vec4f /* where a tint soaks in from, how far it has to go */ };
struct Stamp { a: vec2f, b: vec2f /* a stroke's ends; or a middle and half a box; or two corners */, a0: vec2f, b0: vec2f /* where they were, for a mark on its way */, ta: vec2f, tb: vec2f /* which way a stroke runs at each joint; or a letter's place in the atlas; or a shape's other two corners */, ta0: vec2f, tb0: vec2f, w: vec4f /* half its width at a and at b, millimetres along at a and at b */, t: vec4f /* when it is laid, first and last; the stroke's whole length; a number of its own */, d: vec4f /* dash, gap, radius, how strong or how far a cut reaches */, i: vec4u /* kind, mark, flags and which shape, first edge and how many */ };
struct Mark { tone: vec4f /* its ink, how deep it bites */, t: vec4f /* seconds since it began, seconds it takes, seconds since it began to leave or -1, 1 if pressed on whole */, p: vec4f /* seconds since fresh ink last ran along it or -1, seconds that takes, 1 to run backwards, thousandths of a mm laid */, q: vec4f /* how loud its two ends are, its length, 1 if one end alone may shine */, lamp: vec4f /* the light it takes, how fresh it still is from the time before */, lamp2: vec4f /* the light at its other end, how strongly it glows */ };
struct Way { a: vec4f /* how strong it is, how strong where it still waits, how much of it is inked, 1 if its far end has an ink of its own */, b: vec4f /* the ink of its far end, how far it has moved to its new place */, c: vec4f /* ink that is on its way out: how strong, and how far along it reached; 1 if this mark is one that waits */ };
@group(0) @binding(0) var<uniform> u: Board;
@group(0) @binding(1) var paperT: texture_2d<f32>;
@group(0) @binding(2) var rep: sampler;
@group(0) @binding(3) var typeT: texture_2d<f32>;      // distance to each letter's edge, in millimetres, inside < 0
@group(0) @binding(4) var lin: sampler;
@group(1) @binding(0) var<storage, read> stamps: array<Stamp>;
@group(1) @binding(1) var<storage, read> marks: array<Mark>;
@group(1) @binding(2) var<storage, read> ways: array<Way>;
@group(1) @binding(3) var<storage, read> edges: array<vec4f>;
const STROKE = 0u; const SHAPE = 1u; const POLY = 2u; const TYPE = 3u; const AREA = 4u; const BOX = 5u;
const START = 1u; const END = 2u; const FLAT = 4u; const PRESSED = 8u; const TINT = 16u; const STRINGS = 32u; const LINES = 64u; const FILL = 128u; const FAR = 1024u;      // and in bits 8 and 9 which shape it is: circle, square, diamond, hexagon
const REACH = .55;      // how far beyond its edge a mark still shades the paper, and lights it

struct V { @builtin(position) p: vec4f, @location(0) @interpolate(flat) k: u32 };
@vertex fn vsStamp(@builtin(vertex_index) n: u32, @builtin(instance_index) k: u32) -> V {
  let s = stamps[k]; let way = ways[s.i.y]; if (way.a.x + way.a.y + way.c.x <= 0.) { return V(vec4f(2., 2., 0., 1.), k); } let m = way.b.w; let a = mix(s.a0, s.a, m); let b = mix(s.b0, s.b, m); let c = vec2f(f32(n & 1u), f32(n >> 1u)) * 2. - 1.; var q: vec2f; let out = REACH + select(0., s.d.w, (s.i.z & (STRINGS | LINES)) != 0u);
  switch s.i.x {
    case STROKE: { let e = b - a; let L = max(length(e), 1e-4); let x = e / L; let h = max(s.w.x, s.w.y) * 1.2 + out; q = (a + b) * .5 + x * c.x * (L * .5 + h) + vec2f(-x.y, x.x) * c.y * h; }
    case SHAPE: { q = a + c * (s.d.z * select(1.12, 1.42, ((s.i.z >> 8u) & 3u) == 2u) + s.w.x + out); }
    case TYPE: { q = a + c * s.b; }
    case POLY: { let lo = min(min(a, b), min(mix(s.ta0, s.ta, m), mix(s.tb0, s.tb, m))) - out; let hi = max(max(a, b), max(mix(s.ta0, s.ta, m), mix(s.tb0, s.tb, m))) + out; q = mix(lo, hi, c * .5 + .5); }
    default: { q = mix(min(a, b) - out, max(a, b) + out, c * .5 + .5); }
  }
  let px = (q - u.view) * u.ppm; return V(vec4f(px.x / u.size.x * 2. - 1., 1. - px.y / u.size.y * 2., 0., 1.), k);
}

// ---- How far from the edge ----
fn box_(p: vec2f, h: vec2f, r: f32) -> f32 { let q = abs(p) - h + r; return length(max(q, vec2f(0.))) + min(max(q.x, q.y), 0.) - r; }
fn shape_(p: vec2f, which: u32, r: f32) -> f32 {      // the outlines that board.js draws: circle, square, diamond, hexagon
  if (which == 0u) { return length(p) - r; } if (which == 1u) { return box_(p, vec2f(r * .9), 1.15); } if (which == 2u) { return box_(vec2f(p.x + p.y, p.y - p.x) * .70710678, vec2f(r * .86), 1.); }
  let q = abs(p); let ap = r * .93531 - .9; let k = vec3f(-.8660254, .5, .57735027); var v = vec2f(q.y, q.x); v -= 2. * min(dot(k.xy, v), 0.) * k.xy; v -= vec2f(clamp(v.x, -k.z * ap, k.z * ap), ap); return length(v) * sign(v.y) - .9;
}
fn side(p: vec2f, a: vec2f, b: vec2f) -> vec3f { let e = b - a; let v = p - a; let w = v - e * saturate(dot(v, e) / max(dot(e, e), 1e-9)); let up = p.y >= a.y; let down = p.y < b.y; let left = (e.x * v.y) > (e.y * v.x); return vec3f(dot(w, w), select(0., 1., (up && down && left) || !(up || down || left)), 0.); }
struct Here { d: f32 /* to the nearest edge, inside < 0 */, y: f32 /* from the middle of the line */, h: f32 /* half its width, or 9 */, s: f32 /* along it */, tau: f32 /* when it is laid */, on: bool, ends: vec2f /* how far from where the pen was set down and lifted */, g: vec2f /* straight out from the edge, or nothing */ };
fn here(q: vec2f, s: Stamp, m: f32) -> Here {
  let a = mix(s.a0, s.a, m); let b = mix(s.b0, s.b, m);
  switch s.i.x {
    case STROKE: {
      let e = b - a; let L = max(length(e), 1e-4); let x = e / L; let v = q - a; let at = dot(v, x); let across = dot(v, vec2f(-x.y, x.x)); let y = abs(across); let first = (s.i.z & START) != 0u; let last = (s.i.z & END) != 0u;
      if ((!first && dot(v, mix(s.ta0, s.ta, m)) < 0.) || (!last && dot(q - b, mix(s.tb0, s.tb, m)) >= 0.)) { return Here(9., 9., 0., 0., 0., false, vec2f(9.), vec2f(0.)); }      // every point belongs to one piece of the line, so a curve has no seams
      let along = mix(s.w.z, s.w.w, saturate(at / L)); let whole = max(s.t.z, 1e-3); let tips = vec2f(along, whole - along); var h = mix(s.w.x, s.w.y, saturate(at / L)); var out = 0.; if (first) { out = max(out, -at); } if (last) { out = max(out, at - L); }
      // The pen is set down with a little more ink, runs fastest in the middle, and is lifted.
      if ((s.i.z & (FLAT | TINT)) == 0u) { let pool = exp(-sq(tips.x / (1.8 * h + .20))) * .10 + exp(-sq(tips.y / (1.5 * h + .15))) * .06; h *= 1. + pool + .055 * wave(vec2f(along * .37 + s.t.w * 17., s.t.w * 5.)) - .05 * 4. * (along / whole) * (1. - along / whole); }
      if (s.d.x > 0.) { let P = s.d.x + s.d.y; let t = fract(along / P) * P; if (t > s.d.x) { out = max(out, min(t - s.d.x, P - t)); } }
      let tau = mix(s.t.x, s.t.y, along / whole); let g = vec2f(-x.y, x.x) * sign(across); if ((s.i.z & FLAT) != 0u) { let r = select(y, max(y, h + out), out > 0.); return Here(r - h, r, h, along, tau, true, tips, g); } let r = length(vec2f(out, y)); return Here(r - h, r, h, along, tau, true, tips, g);
    }
    case SHAPE: {
      let p = q - a; let sd = shape_(p, (s.i.z >> 8u) & 3u, s.d.z); let turn = fract(atan2(p.x, -p.y) / 6.2831853 + 1.); let tau = mix(s.t.x, s.t.y, turn); if ((s.i.z & FILL) != 0u) { return Here(sd, 9., 9., 0., tau, true, vec2f(9.), vec2f(0.)); }
      var r = abs(sd); let round = 6.2831853 * s.d.z; let along = turn * round; if (s.d.x > 0.) { let n = max(1., floor(round / (s.d.x + s.d.y) + .5)); let P = round / n; let on = s.d.x * P / (s.d.x + s.d.y); let t = fract(along / P) * P; if (t > on) { r = length(vec2f(min(t - on, P - t), r)); } } return Here(r - s.w.x, r, s.w.x, along, tau, true, vec2f(9.), vec2f(0.));
    }
    case TYPE: { let p = (q - a) / s.b; if (any(abs(p) > vec2f(1.))) { return Here(9., 9., 9., 0., 0., false, vec2f(9.), vec2f(0.)); } let d = textureSampleLevel(typeT, lin, mix(s.ta, s.tb, p * .5 + .5), 0.).x; return Here(d, 9., 9., 0., mix(s.t.x, s.t.y, saturate(p.x * .5 + .5)), true, vec2f(9.), vec2f(0.)); }
    case POLY: { let c = mix(s.ta0, s.ta, m); let e = mix(s.tb0, s.tb, m); let r = array<vec3f, 4>(side(q, a, b), side(q, b, c), side(q, c, e), side(q, e, a)); let d = sqrt(min(min(r[0].x, r[1].x), min(r[2].x, r[3].x))); let odd = fract((r[0].y + r[1].y + r[2].y + r[3].y) * .5) > .25; return Here(select(d, -d, odd), 9., 9., 0., mix(s.t.x, s.t.y, .5), true, vec2f(9.), vec2f(0.)); }
    case AREA: { var near = 1e9; var cross = 0.; let first = s.i.w >> 10u; let n = s.i.w & 1023u; for (var j = 0u; j < n; j++) { let e = edges[first + j]; let r = side(q, e.xy, e.zw); near = min(near, r.x); cross += r.y; } let d = sqrt(near); return Here(select(d, -d, fract(cross * .5) > .25), 9., 9., 0., 0., true, vec2f(9.), vec2f(0.)); }
    default: { return Here(box_(q - (a + b) * .5, abs(b - a) * .5, s.d.z), 9., 9., 0., mix(s.t.x, s.t.y, .5), true, vec2f(9.), vec2f(0.)); }
  }
}
fn share(h: Here, px: f32) -> f32 { if (h.h > 8.) { return saturate(.5 - h.d / px); } return clamp(min(h.h, h.y + .5 * px) - max(-h.h, h.y - .5 * px), 0., px) / px; }      // how much of a spot this wide lies on the mark. A line thinner than the spot covers just its own share of it

// ---- The life of a mark ----
override FRONT: f32 = .022; override DAMP: f32 = .5; override DRINK: f32 = 1.1;      // how soft the tip of a stroke is, how long the ink stays dark, how fast the paper drinks
struct Laid { on: f32, age: f32, more: f32 };
fn when(st: Mark, tau: f32, pap: f32) -> Laid {
  let q = select(tau, 1. - tau, st.p.z > .5); let k0 = .5 - sin(asin(clamp(1. - 2. * q, -1., 1.)) / 3.);      // a hand starts and stops gently
  let age = st.t.x - select(k0, 1. - k0, st.p.z > .5) * st.t.y * (1. - st.t.w); var a = max(age, 0.); var o = select(smoothstep(-.5 * FRONT, .5 * FRONT, age), step(0., st.t.x), st.t.w > .5) * (.86 + .14 * smoothstep(0., .06, a));
  if (st.t.z >= 0.) { let k = 26. * st.t.z; o *= pow(max(0., (1. + k) * exp(-k)), 1.3 + .45 * clamp(pap, -1., 1.)); }      // taken up as blotting paper takes it: evenly, only a little sooner from the tops of the fibres
  var more = 0.; if (st.p.x >= 0.) { let b = st.p.x - k0 * st.p.y; if (b > 0.) { a = min(a, b); more = smoothstep(0., .03, b) * exp(-b / 1.4); } } return Laid(o, a, max(more, st.lamp.w));
}
fn shine(st: Mark, tau: f32) -> f32 { let a = st.q.x; let b = st.q.y; if (a + b < .004) { return 0.; } let j = sqrt(a * b); let s = tau * st.q.z; return j + st.q.w * ((a - j) * exp(-s / 14.) + (b - j) * exp(-(st.q.z - s) / 14.)); }      // the whole line only while both its notes sound
// Strength is what the eye reads as strength: at one half the ink looks halfway between the paper and its full colour. A film that thin holds much less than half the ink. On pale paper the eye needs more of it than on black, or whatever steps back by day is washed out, and a pale ink such as gold needs more still.
override SEEN: f32 = 1.8; override PALER: f32 = .6;
fn thin(a: f32, night: bool, tone: vec3f) -> f32 { let o = select(1. - pow(max(1. - a, 0.), SEEN * (1. + PALER * smoothstep(.012, .07, dot(tone, vec3f(.2126, .7152, .0722))))), a, night); return select(-log(1. - .8892 * o) / 2.2, a, a >= 1.); }
// A mark that waits is there already: the plate has been pressed into the card with next to no ink on it. Full ink runs into that impression as its note is heard.
fn inkedAt(w: Way, tau: f32) -> f32 { return smoothstep(.012, -.012, tau - w.a.z); }
fn strong(w: Way, tau: f32) -> f32 { return max(mix(w.a.y, w.a.x, inkedAt(w, tau)), w.c.x * smoothstep(.012, -.012, tau - w.c.y)); }
override SUNK: f32 = 3.4;      // how much deeper an impression without ink looks than a printed line: there is no ink to fill it

// ---- What lies on the paper ----
struct Out { @location(0) pig: vec4f /* by day how much light it swallows, by night its pigment; how much of it */, @location(1) skin: vec4f /* which way it leans, how wet, how damp the paper is round it */, @location(2) glow: vec4f /* light of its own */ };
override BODY: f32 = .62; override MOTTLE: f32 = .15; override RIM: f32 = .55; override CREEP: f32 = .034; override SPREAD: f32 = .55; override SKIP: f32 = .46; override SHADE: f32 = 1.15; override SIFT: f32 = .20; override TIDE: f32 = .75; override FRESH: f32 = .55; override TINTD: f32 = .60; override TINTN: f32 = .21; override FULL: f32 = .18; override TYPED: f32 = .32; override FIRM: f32 = .014;      // FIRM: a dark line on pale paper looks thinner than a pale one on black, so by day it gets this much more on either side, in millimetres

// Ink stands a tenth of a millimetre proud, and that low wall is all the paper beside it can see. For a wall of height H that gives off light evenly, a spot of level paper o away gets half of 1 - o / sqrt(o o + H H) of its light. So it is bright right beside the ink and almost gone a millimetre off.
override PROUD: f32 = .16;
fn spill(o: f32) -> f32 { return .5 * (1. - o / sqrt(o * o + PROUD * PROUD)) * smoothstep(REACH, REACH * .6, o); }
const NONE = Out(vec4f(0.), vec4f(0.), vec4f(0.));
fn drinks(tone: vec3f) -> vec3f { return -log(clamp(tone, vec3f(.002), vec3f(.95)) / stockOf(false)); }
@fragment fn fsStamp(v: V) -> Out {
  let s = stamps[v.k]; let st = marks[s.i.y]; let way = ways[s.i.y]; let mm = u.view + v.p.xy / u.ppm; let px = 1. / u.ppm; let night = u.night > .5; let h = here(mm, s, way.b.w); let gx = dpdx(h.d); let gy = dpdy(h.d); if (!h.on || h.d > REACH) { return NONE; }
  let pap = stockAt(paperT, rep, mm, u.ppm); let l = when(st, h.tau, pap.z); let whole = select(1., u.share, s.i.y == 0u); let tint = (s.i.z & TINT) != 0u; let given = strong(way, h.tau) * s.d.w; let amount = select(thin(given, night, st.tone.rgb), given, tint) * whole * l.on; if (amount < .002) { return NONE; }
  let tone = mix(st.tone.rgb, way.b.rgb, way.a.w * select(smoothstep(.2, .8, h.tau), 1., (s.i.z & FAR) != 0u)); let fine = smoothstep(3., 6., .19 * u.ppm); let near = .6 * wave(mm * 1.7) + .42 * wave(mm * 1.7 + 80.) + fine * (.42 * wave(mm * 5.3) + .3 * wave(mm * 9.1 + 40.));
  if (tint) {      // a wash: its water carries the colour outwards and leaves it at the edge, and what stays settles between the fibres
    let since = max(st.t.x, 0.); let going = since < 1.3; let front = u.soak.z * sqrt(since / 1.1) - distance(mm, u.soak.xy) + pap.z * 2.2; let in_ = select(1., smoothstep(0., 3. + 5. * since, front), going); let wet = select(0., exp(-front * front / 1.2), going); let d = h.d + .16 * wave(mm * .42 + s.t.w * 9.) + .07 * wave(mm * 1.5) + .05 * near - .02 * pap.z;
    let w = max(px, .05); let c = saturate(.5 - d / w); let line = exp(-sq((d + .13) / max(.12, px * .8))); let T = amount * in_ * c * (.86 + TIDE * line + .20 * exp(min(d, 0.) / 1.6) + .10 * wave(mm * .12 + s.t.w * 5.) + .05 * wave(mm * .37)) * clamp(1. - SIFT * pap.z, .3, 1.9) * (1. + 1.2 * wet); if (T < .001) { return NONE; }
    if (night) { return Out(vec4f(tone, 1.) * T * TINTN, vec4f(0.), vec4f(0.)); } return Out(vec4f(drinks(tone) * T * TINTD, 0.), vec4f(0.), vec4f(0.));      // by day it is not counted as ink that shines
  }
  let film = smoothstep(-1.6, 1.6, st.p.w - DRINK * sqrt(l.age * 1000.) - 2.7 * pap.z) * l.on; let damp = exp(-l.age / DAMP) * l.on; let dry = 1. - film; let soaked = min(1., sqrt(l.age / 1.6)); let pen = (s.i.z & PRESSED) == 0u && s.i.x != TYPE;
  // Ink runs a little way along whatever fibre it meets, further where the paper lies low, and further still as it soaks in: a fresh edge is clean and a dry one is not.
  let stray = CREEP * mix(.25, 1., soaked) * (near - SPREAD * clamp(pap.z, -2., 2.)); let firm = select(FIRM, 0., night || h.h > 8.); let d = h.d + stray - firm; var e = h; e.d = d; e.y = max(h.y + stray, 0.); e.h = h.h + firm; let soft = max(px, mix(.012, .034, soaked)); let c = share(e, soft);
  // Where the press or the drying squeezes it out there is a thin dark rim, and inside that the ink is thinner on the tops of the fibres. Freshly laid it is one level pool.
  let sg = .026; let wide = sqrt(sg * sg + .16 * px * px); let rim = exp(-sq((d + .032) / wide)) * sg / wide; let part = h.s / max(s.t.z, 1e-3); let quick = select(0., 4. * part * (1. - part), pen && s.i.x == STROKE); let pool = select(0., exp(-sq(h.ends.x / (2.2 * h.h + .2))) * .34 + exp(-sq(h.ends.y / (1.8 * h.h + .15))) * .22, pen && s.i.x == STROKE);
  let light = dot(tone, vec3f(.2126, .7152, .0722)); let type_ = s.i.x == TYPE; let body = BODY * select(mix(1.5, 1., smoothstep(.05, .012, light)) * select(1., 1. + FULL + TYPED * smoothstep(.012, .07, light), type_), 1.2, night);      // black is measured on a real card; a letter is inked more fully than a line, a colour needs a fuller film to stand on it, and a letter in a colour more still
  let bald = SKIP * select(select(1., .45, (s.i.z & FLAT) != 0u), .22, type_) * smoothstep(1.45, 2.5, pap.z + .45 * wave(mm * .9) + .30 * quick - 1.2 * pool) * dry; let settled = body * (1. - MOTTLE * select(1., .6, type_) * clamp(pap.z, -2.2, 2.2) - .05 * quick) * (1. - bald) + RIM * rim + pool; let T = mix(settled, 1.05, max(film * .85, .28 * damp)) * (1. + FRESH * l.more) * amount * c;
  let hot = shine(st, h.tau); let lamp = mix(st.lamp.rgb, st.lamp2.rgb, smoothstep(.15, .85, h.tau)); let ink = tone * (1. + select(0., .5, night) * l.more);
  // Light that enters the paper beside a stroke is lost under it, red furthest of all. Measured on a printed card: a fifth is gone .04 mm from the edge and a twentieth at .2 mm.
  let o = max(d, 0.); let edge = select(1., saturate(h.h * 7.), h.h < 8.); let lost = SHADE * amount * edge * (.30 * exp(-o / .075) + .045 * exp(-o / .25)) * vec3f(1.12, 1., .92) * (1. - .8 * c) * smoothstep(REACH, REACH - .2, h.d);
  // Type is pressed in and the paper rolls over into it; by night the ink stands proud.
  let turn = vec2f(gx, gy); let g = select(turn / max(length(turn), 1e-6), h.g, s.i.x == STROKE); var lean = -g * exp(-sq(h.d / .14)) * 4.; if (h.h < 8.) { lean += g * exp(-sq((h.y + h.h) / .14)) * 4.; } let empty = way.c.z * (1. - inkedAt(way, h.tau)) * step(.001, way.a.y); lean *= st.tone.w * amount; if (empty > .001) { var wall = -g * exp(-sq(h.d / .24)); if (h.h < 8.) { wall += g * exp(-sq((h.y + h.h) / .24)); } lean = mix(lean, wall * select(4., -4., night) * SUNK * st.tone.w * l.on * s.d.w, empty); }      // by night ink stands proud, but an impression is sunk by night as well
  var out = Out(vec4f(0.), vec4f(lean, film * c * whole, damp * max(c, exp(-o / .2)) * whole), vec4f(lamp * hot * l.on * whole * strong(way, h.tau) * s.d.w * select(1., select(0., .5, night), type_) * (c * mix(.55, 1.15, saturate(-d / .11)) + (1. - c) * edge * spill(o) * stockOf(night)), 0.));      // the ink gives off light in its own colour, most where the film is even and least at the rim, where it has to come up through more of it. What it throws on the paper beside it is worked out, not drawn. A letter stays dark by day and is held back by night, so that it can be read in the middle of its own ring
  if (night) { out.pig = vec4f(ink, 1.) * T; } else { out.pig = vec4f(drinks(ink) * T + lost, T); } return out;
}
// Paper kept clear round a mark, so that what lies under it never touches it: strings and frets, or other lines, or both.
struct Clear { @location(0) pig: vec4f, @location(1) skin: vec4f, @location(2) glow: vec4f, @location(3) open: vec4f };
@fragment fn fsClear(v: V) -> Clear {
  let s = stamps[v.k]; let st = marks[s.i.y]; let mm = u.view + v.p.xy / u.ppm; let h = here(mm, s, ways[s.i.y].b.w); let l = when(st, h.tau, 0.); var a = select(0., saturate(.5 - (h.d - s.d.w) * u.ppm), h.on) * select(1., u.share, s.i.y == 0u);
  a *= select(l.on, 1., st.t.x > 60. && st.t.z < 0.); let w = ways[s.i.y]; if (w.a.y <= 0. && w.a.z < 1.5) { a *= smoothstep(0., .3, w.a.z); } /* what is not printed yet leaves no gap in the strings to give it away */ let lines = vec4f(0., 0., 0., select(0., a, (s.i.z & LINES) != 0u)); return Clear(lines, lines, lines, vec4f(0., 0., 0., select(0., a, (s.i.z & STRINGS) != 0u)));
}
