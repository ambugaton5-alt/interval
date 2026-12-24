// The sheet, printed again every frame. The tracer gives the light that lands on bare paper; this lays the paper's fibres, the ink and the strings under it, so what moves is lit, shaded and mirrored like what does not. Lengths in mm, times in seconds.
struct Ink { viewA: vec2f, ppmA: f32, time: f32, pminA: vec2f, psizeA: vec2f, neck: vec4f /* fret ratio, first fret, hand, last wire */, n: f32, gap: f32, two: f32, tooth: f32, washB: vec4f /* from where, how far, how soft */, washA: vec4f, lamp: vec4f /* middle of the window, half its width */, lampE: vec4f /* its light, half its height */, eye: vec4f, dents: array<vec4f, 8> /* where, how deep, 1 under a piece and 0 under a finger */, trail: array<vec4f, 6> /* from, to; then age, seconds to draw, how strong, bow */, live: array<vec4f, 24> /* marks that come and go: where, how long ago its name and its ring were printed; then how long ago each began to leave, or -1 */ };
struct Mark { tone: vec4f /* its ink, how deep it bites */, t: vec4f /* seconds since it began, seconds it takes, seconds since it began to leave or -1, 1 if pressed on whole */, p: vec4f /* seconds since fresh ink last ran along it or -1, seconds that takes, 1 to run backwards, thousandths of a mm laid */, q: vec4f /* how loud its two ends are, its length, 1 if one end alone may shine */, lamp: vec4f /* the light it takes, how fresh it still is from the time before */, lamp2: vec4f /* the light at its other end, how strongly it glows */ };
struct Str { a: vec4f /* y, width, fret it is stopped at, throw with its direction */, b: vec4f /* where it was plucked, how much of the first shape is left, first tone, third */, c: vec4f /* second tone, where it starts, where it is bent, 1 if there */, d: vec4f /* how far it is bent, lean, the fret where it is held fast */ };
@group(0) @binding(2) var<uniform> i: Ink;
@group(1) @binding(1) var paperT: texture_2d<f32>;
@group(1) @binding(2) var rep: sampler;
@group(1) @binding(3) var<storage, read> strs: array<Str, 32>;
@group(1) @binding(4) var over: texture_2d<f32>;        // marks that come and go while playing
@group(1) @binding(5) var clayA: texture_2d<f32>;
@group(1) @binding(6) var clayB: texture_2d<f32>;
@group(1) @binding(7) var turnS: texture_2d<f32>;
@group(2) @binding(0) var coverB: texture_2d<f32>;
@group(2) @binding(1) var clearB: texture_2d<f32>;
@group(2) @binding(2) var washB: texture_2d<f32>;
@group(2) @binding(3) var marksB: texture_2d<u32>;
@group(2) @binding(4) var<storage, read> stateB: array<Mark>;
@group(3) @binding(0) var coverA: texture_2d<f32>;
@group(3) @binding(1) var clearA: texture_2d<f32>;
@group(3) @binding(2) var washA: texture_2d<f32>;
@group(3) @binding(3) var marksA: texture_2d<u32>;
@group(3) @binding(4) var<storage, read> stateA: array<Mark>;

fn hash2(p: vec2i) -> u32 { var x = u32(p.x * 73856093) ^ u32(p.y * 19349663); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return x ^ (x >> 16u); }
fn wave(p: vec2f) -> f32 {
  let c = floor(p); let f = p - c; let w = f * f * (3. - 2. * f); let q = vec2i(c); let h = vec4f(f32(hash2(q) >> 8u), f32(hash2(q + vec2i(1, 0)) >> 8u), f32(hash2(q + vec2i(0, 1)) >> 8u), f32(hash2(q + vec2i(1, 1)) >> 8u)) / 8388608. - 1.;
  return mix(mix(h.x, h.y, w.x), mix(h.z, h.w, w.x), w.y);
}
fn sq(v: f32) -> f32 { return v * v; }

// ---- Paper ----  Three patches of the same square, each picked from anywhere in it, melt into one another, so nothing repeats.
fn paperAt(mm: vec2f) -> vec4f {
  let u = mm / 15.; let k = vec2f(u.x - .57735 * u.y, 1.1547 * u.y); let c = floor(k); let f = k - c; let up = f.x + f.y < 1.; var w = vec3f(1. - f.x - f.y, f.y, f.x); if (!up) { w = vec3f(f.x + f.y - 1., 1. - f.y, 1. - f.x); }
  w = w * w * w; w /= w.x + w.y + w.z; let q = vec2i(c); let lod = max(0., log2(51.2 / d.ppm) - .15);
  var v = array<vec2i, 3>(q, q + vec2i(0, 1), q + vec2i(1, 0)); if (!up) { v = array<vec2i, 3>(q + vec2i(1, 1), q + vec2i(1, 0), q + vec2i(0, 1)); } var o = vec4f(0.);
  for (var j = 0; j < 3; j++) { let h = hash2(v[j]); o += w[j] * textureSampleLevel(paperT, rep, mm / 40. + vec2f(f32(h & 0xffffu), f32(h >> 16u)) / 65536., lod); } return vec4f(o.xyz / length(w), o.w);
}

// ---- Strings ----
// A string swings far faster than any eye or lens can follow, so what is seen is where it spends its time. Just after the pluck a sharp corner runs up and down it: each place rests at one edge, crosses at an even speed, and rests at the other, which reads as two fine lines with a thin even veil between. Soon only the pure tone is left, slowest where it turns: a spindle, stronger at its rims.
fn along(x: f32) -> f32 { let h = x * i.neck.z; if (i.neck.x > .9999) { return h / i.neck.y; } return log(max(1e-6, 1. - h * (1. - i.neck.x) / i.neck.y)) / log(i.neck.x); }      // millimetres to frets
fn still(s: f32, w: f32, q: f32) -> f32 { let a = .5 * (w + q); let b = .5 * (w - q); return (abs(s + a) - abs(s + b) - abs(s - b) + abs(s - a)) / (2. * q); }      // share of a spot of size q that a line of width w covers, s from its middle
fn ramp(v: f32) -> f32 { return v * abs(v); }
fn whole(s: f32, w: f32, q: f32) -> f32 { let a = .5 * (w + q); let b = .5 * (w - q); return (ramp(s + a) - ramp(s + b) - ramp(s - b) + ramp(s - a)) / (4. * q); }
fn sweep(y: f32, e1: f32, e2: f32, w: f32, q: f32) -> f32 { let lo = min(e1, e2); let hi = max(e1, e2); if (hi - lo < .02) { return still(y - .5 * (lo + hi), w, q); } return (whole(y - lo, w, q) - whole(y - hi, w, q)) / (hi - lo); }
fn turned(s: f32, A: f32) -> f32 { let a = abs(s); if (a >= A) { return 1.5707963 * a; } return s * asin(clamp(s / A, -1., 1.)) + sqrt(max(0., A * A - s * s)); }
fn swung(s: f32, w: f32, q: f32, A0: f32) -> f32 { let A = max(A0, 1e-3); let a = .5 * (w + q); let b = .5 * (w - q); return ((turned(s + a, A) - turned(s + b, A)) - (turned(s - b, A) - turned(s - a, A))) / (3.14159265 * q); }
fn tent(u: f32, p: f32) -> f32 { return select((1. - u) / (1. - p), u / p, u < p); }
struct Thread { cov: f32, edge: f32, slope: f32, wide: f32 };
fn thread(mm: vec2f, s: Str, q: f32) -> Thread {
  let past = (mm.x - s.c.y) * i.neck.z; if (s.c.w < .5 || past < -.5) { return Thread(0., 0., 0., 0.); }
  let end = smoothstep(-.10, .10, past); var y = mm.y - s.a.x; let f = along(mm.x); let u = 1. - exp2(-(f - s.a.z) / 12.);
  if (abs(s.d.x) > .001) { let r = 1. - exp2(-max(f - s.d.z, 0.) / 12.); let rb = 1. - exp2(-max(s.c.z - s.d.z, .01) / 12.); y -= s.d.x * select((1. - r) / (1. - rb), r / rb, f < s.c.z); }
  let soft = still(y, s.a.y, .17); let tilt = (still(y + .04, s.a.y, .17) - still(y - .04, s.a.y, .17)) / .08; if (u <= 0. || abs(s.a.w) < .02) { return Thread(still(y, s.a.y, q) * end, soft * end, tilt * end, 0.); }
  let P = s.b.x; let lean = s.d.y * sin(3.14159265 * u); let e1 = s.a.w * tent(u, P) + lean; let e2 = -s.a.w * tent(u, 1. - P) + lean; let f1 = abs(u - P); let f2 = abs(u - (1. - P)); let H = abs(s.b.z * sin(3.14159265 * u) + s.b.w * sin(9.42477796 * u)); let c = s.c.x * sin(6.2831853 * u) + lean;
  let blur = q + s.a.y * smoothstep(.2, 1., abs(e1 - e2)); let half_ = .5 * (f1 + f2); let early = half_ * (still(y - e1, s.a.y, blur) + still(y - e2, s.a.y, blur)) + max(0., 1. - f1 - f2) * sweep(y, e1, e2, s.a.y, q); let cov = mix(swung(y - c, s.a.y, q + .6 * s.a.y * smoothstep(.1, .5, H), H), early, s.b.y); let reach = max(H, .5 * abs(e1 - e2)); let calm = exp(-sq(reach / s.a.y));
  return Thread(cov * end, mix(cov, soft, calm) * end, calm * tilt * end, reach);
}
fn threads(mm: vec2f, at: u32, q: f32) -> Thread {
  let r = i32(round(mm.y / i.gap)); var o = Thread(0., 0., 0., 0.); for (var k = r - 1; k <= r + 1; k++) { if (k < 0 || k > 15) { continue; } let s = strs[at + u32(k)]; if (k != r && abs(s.d.x) < .001) { continue; } let t = thread(mm, s, q); if (t.cov + t.edge > o.cov + o.edge) { o = t; } } return o;
}

// ---- Ink ----
struct Lay { cov: f32, tone: vec3f, film: f32, damp: f32, glow: vec3f, g: vec2f, edge: f32, cut: f32, wash: vec4f, type_: vec2f /* fixed type, frets */, lines: vec4f /* how both lean */, own: f32 /* 1 where the gap belongs to a printed mark, 0 to a piece or a name */, gap: f32 /* the whole gap, whether its mark is there yet or not */ };
override FRONT: f32 = .022; override DAMP: f32 = .5; override DRINK: f32 = 1.1;      // how soft the tip of a stroke is, how long the ink stays dark, how fast the paper drinks
struct Laid { on: f32, age: f32, more: f32 };
fn when(st: Mark, tau: f32, pap: f32) -> Laid {
  let q = select(tau, 1. - tau, st.p.z > .5); let u = .5 - sin(asin(clamp(1. - 2. * q, -1., 1.)) / 3.);      // a hand starts and stops gently
  let age = st.t.x - select(u, 1. - u, st.p.z > .5) * st.t.y * (1. - st.t.w); var a = max(age, 0.); var o = select(smoothstep(-.5 * FRONT, .5 * FRONT, age), step(0., st.t.x), st.t.w > .5) * (.86 + .14 * smoothstep(0., .06, a));
  if (st.t.z >= 0.) { let k = 26. * st.t.z; let gone = 1. - (1. + k) * exp(-k); o *= pow(max(0., 1. - gone), 1.3 + .45 * clamp(pap, -1., 1.)); }      // taken up as blotting paper takes it: evenly, only a little sooner from the tops of the fibres
  if (st.p.x >= 0.) { let b = st.p.x - u * st.p.y; if (b > 0.) { a = min(a, b); } } var more = 0.; if (st.p.x >= 0.) { let b = st.p.x - u * st.p.y; if (b > 0.) { more = smoothstep(0., .03, b) * exp(-b / 1.4); } } return Laid(o, a, max(more, st.lamp.w));
}
fn shine(st: Mark, tau: f32) -> f32 { let a = st.q.x; let b = st.q.y; if (a + b < .004) { return 0.; } let j = sqrt(a * b); let s = tau * st.q.z; return saturate(j + st.q.w * ((a - j) * exp(-s / 14.) + (b - j) * exp(-(st.q.z - s) / 14.))); }      // the whole line only while both its notes sound
fn gather(c0: vec3f, gx: vec3f, gy: vec3f, around: vec3f, st: Mark, tau: f32, cut: f32, own: f32, wash: vec4f, pap: f32) -> Lay {
  let v = when(st, tau, pap); let film = smoothstep(-1.6, 1.6, st.p.w - DRINK * sqrt(v.age * 1000.) - 2.7 * pap) * v.on; let damp = exp(-v.age / DAMP) * v.on; let hot = shine(st, tau); let lamp = mix(st.lamp.rgb, st.lamp2.rgb, smoothstep(.15, .85, tau));
  return Lay(saturate(c0.x * v.on * (1. + FRESH * v.more + select(1.2, 0., d.night > .5) * hot)), mix(st.tone.rgb * (1. + select(0., .75, d.night > .5) * v.more), lamp, hot), film, damp, lamp * st.lamp2.w * hot * v.on, vec2f(gx.x, gy.x) * v.on * st.tone.w, (.25 * c0.x + .125 * around.x) * v.on, cut * select(v.on, 1., st.t.x > 60. && st.t.z < 0.), wash, c0.yz, vec4f(gx.y, gy.y, gx.z, gy.z), own, cut * own);
}
fn soak(w: vec4f, at: vec2f, k: vec4f, rough: f32) -> vec4f { let q = k.z - distance(at, k.xy) + rough * 2.2; let on = smoothstep(0., max(k.w, .1), q); let rim = exp(-q * q / 1.2) * step(k.z, 900.); return vec4f(w.rgb, w.a * on * (1. + 1.2 * rim)); }
const RIM = array<vec2f, 6>(vec2f(1., 0.), vec2f(.5, .866), vec2f(-.5, .866), vec2f(-1., 0.), vec2f(-.5, -.866), vec2f(.5, -.866));
override WIDE: f32 = .14;      // how far round a point its share of ink is felt, for the slope at a stroke's edge and the shade the paper scatters under it
fn layB(mm: vec2f, q: vec2f, at: vec2i, pap: vec4f) -> Lay {
  let m = textureLoad(marksB, at, 0).xy; let uv = (q - d.pmin) / d.psize; let e = WIDE / d.psize; let c = textureSampleLevel(coverB, lin, uv, 0.).xyz; var gx = vec3f(0); var gy = vec3f(0); var s = vec3f(0.); let flat = (mm - d.pmin) / d.psize;
  for (var k = 0; k < 6; k++) { let v = textureSampleLevel(coverB, lin, uv + RIM[k] * e, 0.).xyz; gx += RIM[k].x * v; gy += RIM[k].y * v; s += v; }
  return gather(c, gx / (3. * WIDE), gy / (3. * WIDE), s, stateB[m.x], f32(m.y) / 65535., textureSampleLevel(clearB, lin, flat, 0.).x, step(.5, f32(m.x)), soak(textureSampleLevel(washB, lin, flat, 0.), mm, i.washB, pap.z), pap.z);
}
fn layA(mm: vec2f, q: vec2f, at: vec2i, pap: vec4f) -> Lay {
  let m = textureLoad(marksA, at, 0).xy; let uv = (q - i.pminA) / i.psizeA; let e = WIDE / i.psizeA; let c = textureSampleLevel(coverA, lin, uv, 0.).xyz; var gx = vec3f(0); var gy = vec3f(0); var s = vec3f(0.); let flat = (mm - i.pminA) / i.psizeA;
  for (var k = 0; k < 6; k++) { let v = textureSampleLevel(coverA, lin, uv + RIM[k] * e, 0.).xyz; gx += RIM[k].x * v; gy += RIM[k].y * v; s += v; }
  return gather(c, gx / (3. * WIDE), gy / (3. * WIDE), s, stateA[m.x], f32(m.y) / 65535., textureSampleLevel(clearA, lin, flat, 0.).x, step(.5, f32(m.x)), soak(textureSampleLevel(washA, lin, flat, 0.), mm, i.washA, pap.z), pap.z);
}
// A thin line drawn from the last note to this one, where nothing printed joins them.
struct Trace { cov: f32, age: f32 };
fn trail(mm: vec2f) -> Trace {
  var o = Trace(0., 1e4); for (var j = 0; j < 3; j++) {
    let a = i.trail[j * 2]; let b = i.trail[j * 2 + 1]; if (b.z < .004) { continue; } let v = a.zw - a.xy; let L = length(v); let e = v / L; let p = mm - a.xy; let x = dot(p, e); if (x < -.2 || x > L + .2) { continue; }
    let t = saturate(x / L); let y = dot(p, vec2f(-e.y, e.x)) - 4. * b.w * L * t * (1. - t); let away = abs(y) / sqrt(1. + sq(4. * b.w * (1. - 2. * t))); let age = b.x - (.5 - sin(asin(clamp(1. - 2. * t, -1., 1.)) / 3.)) * b.y;
    let c = saturate((.10 * (1. - .4 * smoothstep(.95, 1., t)) - away) * d.ppm + .5) * smoothstep(-.5 * FRONT, .5 * FRONT, age) * b.z; if (c > o.cov) { o = Trace(c, max(age, 0.)); }
  } return o;
}
// The names, rings and cues printed while the player plays. They are ink like the rest: wet at first, dry in a second, and taken up again.
struct Live { ink: f32, clear: f32, film: f32, damp: f32, g: vec2f };
fn laid(age: f32, gone: f32, pap: f32) -> vec3f {
  var on = smoothstep(0., .03, age) * (.86 + .14 * smoothstep(0., .06, age)); if (gone >= 0.) { let k = 26. * gone; on *= pow(max(0., (1. + k) * exp(-k)), 1.3 + .45 * clamp(pap, -1., 1.)); }
  let a = max(age, 0.); return vec3f(on, smoothstep(-1.6, 1.6, 16. - DRINK * sqrt(a * 1000.) - 2.7 * pap) * on, exp(-a / DAMP) * on);
}
fn liveAt(at: vec2i, mm: vec2f, pap: f32) -> Live {
  let o = textureLoad(over, at, 0).rgb; let x1 = textureLoad(over, at + vec2i(1, 0), 0).rg; let x0 = textureLoad(over, max(at - vec2i(1, 0), vec2i(0)), 0).rg; let y1 = textureLoad(over, at + vec2i(0, 1), 0).rg; let y0 = textureLoad(over, max(at - vec2i(0, 1), vec2i(0)), 0).rg;
  if (o.r + o.g + o.b + x1.x + x1.y + x0.x + x0.y + y1.x + y1.y + y0.x + y0.y < .004) { return Live(0., 0., 0., 0., vec2f(0.)); }
  var near = 9.; var a = vec4f(0., 0., 1e4, 1e4); var z = vec2f(-1.); for (var j = 0; j < 12; j++) { let m = i.live[j * 2]; let e = i.live[j * 2 + 1]; if (e.z < .5) { continue; } let r = distance(mm, m.xy); if (r < near) { near = r; a = m; z = e.xy; } }
  let n = laid(a.z, z.x, pap); let r = laid(a.w, z.y, pap); let k = vec2f(n.x, r.x); let ink = max(o.r * n.x, o.g * r.x); let ring = step(o.r * n.x, o.g * r.x);
  return Live(ink, o.b * n.x, mix(n.y, r.y, ring), mix(n.z, r.z, ring), vec2f(dot(x1 - x0, k), dot(y1 - y0, k)) * .5 * d.ppm);
}
override BITE: f32 = .065; override PROUD: f32 = .10; override INKN: f32 = .84; override FRESH: f32 = 1.1;      // how much more ink lies along a line while it is freshly gone over
 override SKIP: f32 = .14; override CREEP: f32 = .011; override YULE: f32 = .16; override CLOUD: f32 = .010; override PITS: f32 = .012; override HAIR: f32 = .05; override TOOTHD: f32 = 1.75; override TOOTHN: f32 = 2.1; override LIFTD: f32 = 2.4; override LIFTN: f32 = 1.15;
fn stockOf(night: bool) -> vec3f { return select(vec3f(.648, .604, .540), vec3f(.0200, .0196, .0196) * STOCKN, night); }
// What a film of ink makes of the paper under it. Dark ink lets light through and back; pale ink on black covers it.
fn coat(under: vec3f, tone: vec3f, thick: f32, night: bool) -> vec3f { return select(under * exp(log(max(tone, vec3f(.002)) / stockOf(false)) * thick), mix(under, tone * INKN, saturate(1.06 - exp(-2.9 * max(thick, 0.)))), night); }
struct Sheet { @location(0) a: vec4f /* its colour beside bare paper, how much ink */, @location(1) b: vec4f /* which way it leans, how rough */, @location(2) c: vec4f /* light of its own */ };
@fragment fn fsSheet(@builtin(position) p: vec4f) -> Sheet {
  let at = vec2i(p.xy); let solid = min(textureLoad(clayB, at, 0).w, mix(textureLoad(clayA, at, 0).w, 1., step(i.two, .5))); if (solid > .995) { return Sheet(vec4f(1., 1., 1., 0.), vec4f(0., 0., 1., 0.), vec4f(0.)); }
  let night = d.night > .5; let stock = stockOf(night); let mm = d.view + p.xy / d.ppm; let pap = paperAt(mm); let px = 1. / d.ppm;
  // Ink reaches out along whatever fibre it meets, so an edge wavers with the paper it lies on.
  let fine = smoothstep(3., 6., .19 * d.ppm); let stray = CREEP * (vec2f(wave(mm * 1.7), wave(mm * 1.7 + 80.)) * .7 + fine * vec2f(wave(mm * 5.3), wave(mm * 5.3 + 40.))) + CREEP * 16. * pap.xy; let q = mm + stray; let S = goes(turnS, p.xy); let v = liveAt(at, mm, pap.z);
  var l = layB(mm, q, at, pap); var t = threads(mm + stray * .8, 0u, px); var open = 1. - l.cut;
  if (i.two > .5) {      // the picture before is still being taken up
    let mA = i.viewA + p.xy / i.ppmA; let k = layA(mA, mA + stray, at, pap); let u = threads(mA + stray * .8, 16u, px); let more = k.cov > l.cov; open = (1. - mix(k.cut * (1. - k.own), l.cut * (1. - l.own), S)) * (1. - k.cut * k.own) * (1. - l.cut * l.own) * (1. - k.gap * l.gap); t = Thread(mix(u.cov, t.cov, S), mix(u.edge, t.edge, S), mix(u.slope, t.slope, S), max(u.wide, t.wide));
    l = Lay(max(l.cov, k.cov), select(l.tone, k.tone, more), select(l.film, k.film, more), select(l.damp, k.damp, more), max(l.glow, k.glow), select(l.g, k.g, more), max(l.edge, k.edge), 0., mix(k.wash, l.wash, S), mix(k.type_, l.type_, S), mix(k.lines, l.lines, S), 0., 0.);
  }
  open *= 1. - v.clear; l.cov *= 1. - v.clear;
  let tr = trail(mm + stray); let ct = tr.cov * open * .5; let fret = l.type_.y * open;
  // Bare paper: faint clouds, pits and hairs. Near ink it is a little darker, because light that goes in beside a stroke is lost under it; near wet ink it is damp.
  let near = saturate(l.edge + t.edge * open + .6 * (l.type_.x + fret)); let base = stock * (1. + CLOUD * wave(mm * .17) + CLOUD * .8 * wave(mm * .5 + 9.) + PITS * pap.z + HAIR * pap.w) * (1. - select(YULE, .03, night) * near) * (1. - select(.05, .16, night) * max(l.damp * near * (1. - l.cov), v.damp * v.clear * (1. - v.ink))); let tint = mix(base, l.wash.rgb, saturate(l.wash.a * (1. + .16 * clamp(-pap.z, -1.5, 1.5))));
  // The ink: a little thicker where the press squeezed it to the edge, thinner on the tops of the fibres. By day it dries lighter; pale ink on black goes on thin and blooms as it dries.
  let string = select(vec3f(.0085, .0070, .0058), vec3f(.624, .552, .423), night); let even = SKIP * smoothstep(-.4, 1.8, pap.z + .6 * wave(mm * .9)); let rim = saturate((1. - l.edge) * 1.5);
  let cs = mix(t.cov, 1. - pow(max(1. - t.cov, 0.), select(LIFTD, LIFTN, night)), smoothstep(.12, .5, t.wide)) * open; var rho = mix(tint, coat(tint, select(vec3f(.227, .191, .150), vec3f(.266, .227, .168), night), 1. - even, night), saturate(fret)); rho = mix(rho, coat(tint, string, 1. - even, night), saturate(cs)); rho = mix(rho, coat(tint, string, 1., night), ct);
  let black = select(vec3f(.0085, .0070, .0058), vec3f(.624, .552, .423), night); rho = mix(rho, coat(tint, black, 1. - even, night), saturate(l.type_.x));
  let wet = max(l.film, .6 * l.damp); rho = mix(rho, coat(tint, l.tone * mix(1., select(.86, .72, night), wet), (1. - even * (1. - l.film)) * (.92 + .20 * rim + .25 * l.film), night), saturate(l.cov));
  rho = mix(rho, coat(tint, black * mix(1., select(.86, .72, night), max(v.film, .6 * v.damp)), (1. - even * (1. - v.film)) * (1. + .25 * v.film), night), saturate(v.ink));
  let k = saturate(max(max(max(max(l.cov, v.ink), cs * exp(-t.wide * 3.)), ct), max(l.type_.x, fret))); let film = max(l.film * saturate(l.cov), v.film * v.ink);
  // Which way the surface leans. By day type is pressed in and the paper rolls over into it; by night the ink stands proud. Wet ink lies level, hides the fibres and swells a little.
  var n = -pap.xy * select(TOOTHD, TOOTHN, night) * i.tooth * (1. - .4 * k) * (1. - .9 * max(l.film, v.film * v.ink)) + select(BITE, -PROUD, night) * (l.g + .7 * v.g + vec2f(0., t.slope * open * select(0., .5, night)) + .5 * l.lines.xy + .7 * open * l.lines.zw) - l.g * .012 * l.film;
  for (var j = 0; j < 8; j++) { let z = i.dents[j]; if (abs(z.z) < .002) { continue; } let v = mm - z.xy; let r = max(length(v), 1e-3); let e = select(sqrt(r * r + 4.) - 2., max(r - 4., 0.), z.w > .5) / 4.; n += v / r * exp(-.88 * e) * (-.124 * cos(.62 * e) - 1.694 * sin(.62 * e)) * z.z / 4.; }
  return Sheet(vec4f(rho / stock, k), vec4f(n, mix(mix(.66, select(.52, .47, night), k), .16, film), pap.z), vec4f(l.glow * saturate(l.cov), 1.));
}
