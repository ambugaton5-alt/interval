const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/'; const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b] of list) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 90)); s = s.replace(a, () => b); } fs.writeFileSync(D + f, s); };
edit('board.js', [
  ["  for (const t of b.all) { if (t.homeCue && t.shape === 2) { const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u; put('c'", "  for (const t of b.all) { if (t.ring) put('r' + [t.p, t.solid, t.ring, t.shape], 'ink', { kind: 'ring', len: 30, note: t }, [[3, ...t.p, t.solid ? 4.6 : t.role === 'passing' && t.ring === 'next' ? 4.0 : 4.6, 0, 7.4, 0, 1]]);\n    if (t.homeCue && t.shape === 2) { const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u; put('c'"],
  ["{ kind: 'cue', len: 6, note: t }, [[0, t.p[0] + v, t.p[1] + u, t.p[0] + u, t.p[1] + v, .6, 0, 1]]); }\n    if (t.ring) put('r' + [t.p, t.solid, t.ring, t.shape], 'ink', { kind: 'ring', len: 30, note: t }, [[1, ...t.p, 0, 0, 7.4, 0, 1]]); }", "{ kind: 'cue', len: 6, note: t }, [[0, t.p[0] + v, t.p[1] + u, t.p[0] + u, t.p[1] + v, .6, 0, 1]]); } }"],
  ['// Shapes: [kind, ax, ay, bx, by, radius, first, last]. 0: along a line from a to b. 1: round a middle, clockwise from the top, with what is written inside laid from left to right. 2: a box from a to b, left to right.', '// Shapes: [kind, ax, ay, bx, by, radius, first, last]. 0: along a line from a to b. 1: round a middle, clockwise from the top, with what is written within bx of it laid from left to right. 2: a box from a to b, left to right. 3: round a middle, beyond bx only.'],
]);
fs.writeFileSync(D + 'sheet.wgsl', String.raw`// The sheet, printed again every frame. The tracer gives the light that lands on bare paper; this lays the paper's grain, the ink and the strings under it, so what moves is lit, shaded and reflected like what does not.
struct Ink { viewA: vec2f, ppmA: f32, time: f32, pminA: vec2f, psizeA: vec2f, neck: vec4f /* fret ratio, first fret, hand, last wire */, n: f32, gap: f32, two: f32, tooth: f32, washB: vec4f /* from where, how far, how soft */, washA: vec4f, lamp: vec4f /* middle of the window, half its width */, lampE: vec4f /* its light, half its height */, eye: vec4f, dents: array<vec4f, 8> /* where, how deep, how wide */ };
struct Mark { tone: vec4f /* its ink, and how much it glows */, t: vec4f /* seconds since it began, seconds it takes, seconds since it began to leave or -1, seconds that takes */, p: vec4f /* seconds since fresh ink last ran along it or -1, seconds that takes, 1 to run backwards, how strong */ };
struct Str { a: vec4f /* y, half width, fret it is stopped at, swing in mm */, b: vec4f /* 0 a fresh pluck to 1 a pure tone, drift in mm, lift in mm, how far it is bent */, c: vec4f /* where it starts, where the bend is, 1 if there, ink */ };
@group(1) @binding(0) var<uniform> i: Ink;
@group(1) @binding(1) var paperT: texture_2d<f32>;
@group(1) @binding(2) var rep: sampler;
@group(1) @binding(3) var<storage, read> strs: array<Str, 32>;
@group(1) @binding(4) var over: texture_2d<f32>;        // marks that come and go while playing
@group(1) @binding(5) var clayA: texture_2d<f32>;
@group(1) @binding(6) var clayB: texture_2d<f32>;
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

fn hash2(p: vec2i) -> f32 { var x = u32(p.x * 73856093) ^ u32(p.y * 19349663); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return f32((x ^ (x >> 16u)) >> 8u) / 16777216.; }
fn wave(p: vec2f) -> f32 { let c = floor(p); let f = p - c; let w = f * f * (3. - 2. * f); let q = vec2i(c); return mix(mix(hash2(q), hash2(q + vec2i(1, 0)), w.x), mix(hash2(q + vec2i(0, 1)), hash2(q + vec2i(1, 1)), w.x), w.y) * 2. - 1.; }

// ---- Strings ----
// A string swings far faster than any eye or lens can follow, so what is seen is where it spends its time. Just after the pluck a sharp corner runs up and down it and every place in its path is visited alike: an even band. Soon only the pure tone is left, which lingers where it turns: two edges with a thinner middle.
fn along(x: f32) -> f32 { let h = x * i.neck.z; if (i.neck.x > .9999) { return h / i.neck.y; } return log(max(1e-6, 1. - h * (1. - i.neck.x) / i.neck.y)) / log(i.neck.x); }      // millimetres to frets
fn far(f: f32) -> f32 { return 1. - exp2(-max(f, 0.) / 12.); }      // how far along a real string that fret lies
fn spent(u: f32, pure: f32) -> f32 { let c = clamp(u, -1., 1.); return .5 + mix(.5 * c, asin(c) / 3.14159265, pure); }
struct Thread { cov: f32, lift: f32, wide: f32 };
fn thread(mm: vec2f, s: Str, soft: f32) -> Thread {
  if (s.c.z < .5) { return Thread(0., 0., 0.); } let past = (mm.x - s.c.x) * i.neck.z; if (past < -.5) { return Thread(0., 0., 0.); }
  let f = along(mm.x); let from = far(s.a.z); let x = saturate((far(f) - from) / (1. - from)); let on = step(s.a.z, f + .0001);
  var y = s.a.x; if (abs(s.b.w) > .001) { let b = s.c.y; let k = select((1. - far(f)) / max(1e-3, 1. - far(b)), far(f) / max(1e-3, far(b)), f < b); y += s.b.w * min(1., k); }
  let shape = sin(3.14159265 * x) * on; let sharp = min(x / .22, (1. - x) / .78) * on; let A = s.a.w * mix(max(sharp * .9, shape * .75), shape, s.b.x); y += s.b.y * shape;
  let w = s.a.y; let reach = sqrt(A * A + soft * soft); let v = mm.y - y; let cov = spent((v + w) / reach, s.b.x) - spent((v - w) / reach, s.b.x);
  return Thread(cov * smoothstep(-.12, .12, past), s.b.z * shape, A);
}
fn threads(mm: vec2f, set: u32, soft: f32) -> Thread {
  let r = i32(round(mm.y / i.gap)); var o = Thread(0., 0., 0.); for (var k = r - 1; k <= r + 1; k++) { if (k < 0 || k > 15) { continue; } let t = thread(mm, strs[set + u32(k)], soft); if (t.cov > o.cov) { o = t; } } return o;
}

// ---- Ink ----
struct Lay { cov: f32, tone: vec3f, wet: f32, glow: f32, g: vec2f, edge: f32, cut: f32, wash: vec4f };
override FRONT: f32 = .035; override DRY: f32 = .55;      // seconds: how soft the edge of a stroke being laid is, and how fast fresh ink sinks in
fn order(st: Mark, tau: f32) -> vec3f {      // how much of the ink is there, how fresh it is, how much there is of a bead at the tip
  let q = select(tau, 1. - tau, st.p.z > .5); let age = st.t.x - q * st.t.y; var o = smoothstep(0., FRONT, age); var wet = exp(-max(age, 0.) / DRY) * step(st.t.x, 60.);
  if (st.t.z >= 0.) { o *= 1. - smoothstep(0., FRONT * 2.4, st.t.z - (1. - q) * st.t.w); }
  if (st.p.x >= 0.) { let a = st.p.x - q * st.p.y; wet = max(wet, st.p.w * smoothstep(0., FRONT, a) * exp(-max(a, 0.) / DRY)); }
  return vec3f(o, wet * o, exp(-pow(max(age, 0.) / .05, 2.)) * o * step(st.t.x, 60.));
}
fn gather(c0: f32, g: vec2f, wide: f32, st: Mark, tau: f32, cut: f32, wash: vec4f) -> Lay { let v = order(st, tau); return Lay(c0 * v.x, st.tone.rgb, v.y + .6 * v.z, st.tone.w * v.x, g * v.x, wide, cut * select(v.x, 1., st.t.x > 60. && st.t.z < 0.), wash); }
fn soak(w: vec4f, at: vec2f, k: vec4f, rough: f32) -> vec4f { let q = k.z - distance(at, k.xy) + rough * 2.2; let on = smoothstep(0., max(k.w, .1), q); let rim = exp(-q * q / 1.2) * step(k.z, 900.); return vec4f(w.rgb, w.a * on * (1. + 1.2 * rim)); }
const RIM = array<vec2f, 6>(vec2f(1., 0.), vec2f(.5, .866), vec2f(-.5, .866), vec2f(-1., 0.), vec2f(-.5, -.866), vec2f(.5, -.866));
override WIDE: f32 = .085;      // millimetres: how far round a point its share of ink is felt, for the ridge at a stroke's edge and the shade the paper scatters under it
fn layB(mm: vec2f, q: vec2f, at: vec2i, rough: f32) -> Lay {
  let m = textureLoad(marksB, at, 0).xy; let uv = (q - d.pmin) / d.psize; let e = WIDE / d.psize; let c = textureSampleLevel(coverB, lin, uv, 0.).x; var g = vec2f(0); var s = 0.;
  for (var k = 0; k < 6; k++) { let v = textureSampleLevel(coverB, lin, uv + RIM[k] * e, 0.).x; g += RIM[k] * v; s += v; }
  return gather(c, g / (3. * WIDE), s / 6., stateB[m.x], f32(m.y) / 65535., textureSampleLevel(clearB, lin, (mm - d.pmin) / d.psize, 0.).x, soak(textureSampleLevel(washB, lin, (mm - d.pmin) / d.psize, 0.), mm, i.washB, rough));
}
fn layA(mm: vec2f, q: vec2f, at: vec2i, rough: f32) -> Lay {
  let m = textureLoad(marksA, at, 0).xy; let uv = (q - i.pminA) / i.psizeA; let e = WIDE / i.psizeA; let c = textureSampleLevel(coverA, lin, uv, 0.).x; var g = vec2f(0); var s = 0.;
  for (var k = 0; k < 6; k++) { let v = textureSampleLevel(coverA, lin, uv + RIM[k] * e, 0.).x; g += RIM[k] * v; s += v; }
  return gather(c, g / (3. * WIDE), s / 6., stateA[m.x], f32(m.y) / 65535., textureSampleLevel(clearA, lin, (mm - i.pminA) / i.psizeA, 0.).x, soak(textureSampleLevel(washA, lin, (mm - i.pminA) / i.psizeA, 0.), mm, i.washA, rough));
}
struct Sheet { @location(0) a: vec4f /* its colour beside bare paper, how much ink */, @location(1) b: vec4f /* which way it leans, how rough, how much it glows */ };
override RAISED: f32 = .030; override SKIP: f32 = .16; override CREEP: f32 = .016; override YULE: f32 = .10; override MOTTLE: f32 = .014; override PITS: f32 = .022; override TOOTHD: f32 = 1.; override TOOTHN: f32 = 1.3; override SHADE: f32 = .55;
@fragment fn fsSheet(@builtin(position) p: vec4f) -> Sheet {
  let at = vec2i(p.xy); let solid = min(textureLoad(clayB, at, 0).w, mix(textureLoad(clayA, at, 0).w, 1., step(i.two, .5))); if (solid > .995) { return Sheet(vec4f(1., 1., 1., 0.), vec4f(0., 0., 1., 0.)); }
  let night = d.night > .5; let stock = select(vec3f(.648, .604, .540), vec3f(.0200, .0196, .0196) * STOCKN, night); let mm = d.view + p.xy / d.ppm; let pap = textureSampleLevel(paperT, rep, mm / 48., 0.);
  let rough = wave(mm * 4.1) * .6 - .35 * pap.z; let q = mm + CREEP * vec2f(wave(mm * 5.3), wave(mm * 5.3 + 40.)) + CREEP * .7 * vec2f(wave(mm * 13.), wave(mm * 13. + 80.));      // ink creeps along the fibres
  var l = layB(mm, q, at, rough); let soft = .62 / d.ppm; var t = threads(q, 0u, soft); var open = 1. - l.cut;
  if (i.two > .5) { let mA = i.viewA + p.xy / i.ppmA; let k = layA(mA, q - mm + mA, at, rough); let u = threads(q - mm + mA, 16u, soft); let more = k.cov > l.cov; l = Lay(max(l.cov, k.cov), select(l.tone, k.tone, more), select(l.wet, k.wet, more), max(l.glow, k.glow), select(l.g, k.g, more), max(l.edge, k.edge), 0., mix(k.wash, l.wash, d.swap)); t = Thread(mix(u.cov, t.cov, d.swap), max(u.lift, t.lift), max(u.wide, t.wide)); open *= 1. - k.cut; }
  // The strings, under whatever is printed over them.
  let string = select(vec3f(.0085, .0070, .0058), vec3f(.624, .552, .423), night); var sc = t.cov; sc = mix(sc, pow(max(sc, 0.), .62), saturate(t.wide * 4.)); sc *= open; let e = .05; let up = threads(q + vec2f(0., e), 0u, soft).cov; let dn = threads(q - vec2f(0., e), 0u, soft).cov;
  if (sc > l.cov) { l.tone = string; l.wet *= .3; } l.g = select(l.g, vec2f(0., (up - dn) / (2. * e)) * open, sc > l.cov); l.cov = max(l.cov, sc); l.edge = max(l.edge, sc * .7);
  { let o = textureLoad(over, at, 0); if (o.a > .003) { let g = o.rgb / o.a; l.tone = mix(l.tone, select(pow((g + .055) / 1.055, vec3f(2.4)), g / 12.92, g < vec3f(.04045)), saturate(o.a * 1.2)); l.cov = max(l.cov * (1. - step(.5, o.a) * step(o.a, l.cov) * 0.), o.a); } }
  // How thick it lies: pushed up into a ridge at the edges, missing from the pits of the paper, thicker while it is fresh.
  let skip = 1. - SKIP * smoothstep(-.1, .9, rough) * (1. - .8 * l.wet); let k = saturate(l.cov) * skip; let ridge = saturate((1. - l.edge) * 1.6) * k; let thick = k * (.86 + .5 * ridge + .35 * l.wet);
  let base = stock * (1. + MOTTLE * wave(mm * .30) + PITS * pap.z) * (1. - select(YULE, .0, night) * l.edge * (1. - k)); let tint = mix(base, l.wash.rgb, saturate(l.wash.a * (1. - .22 * rough)));
  let deep = mix(l.tone, l.tone * select(.72, .84, night), l.wet); let rho = select(tint * exp(log(max(deep, vec3f(.002)) / stock) * thick), mix(tint, deep, (1. - exp(-2.6 * thick)) / .926), night);
  // The shadow of a string that has left the paper.
  var shade = 1.; if (t.lift > .01) { let to = normalize(i.lamp.xy - mm); let o = threads(mm + to * t.lift * 1.5, 0u, soft + t.lift * .45).cov; shade = 1. - SHADE * saturate(o * 1.6) * open * (1. - sc) * saturate(t.lift * 8.); }
  var n = -(pap.xy * select(TOOTHD, TOOTHN, night) * i.tooth * (1. - .5 * k) + l.g * RAISED * (1. + .8 * l.wet)); for (var j = 0; j < 8; j++) { let z = i.dents[j]; if (z.z == 0.) { continue; } let v = mm - z.xy; let r2 = dot(v, v) / (z.w * z.w); if (r2 < 9.) { n -= v * (z.z / (z.w * z.w)) * exp(-.5 * r2 * r2) * 2. * r2; } }
  return Sheet(vec4f(rho * shade / stock, k), vec4f(n, mix(mix(.62, .34, k), .10, l.wet * k), l.glow * k));
}
`);
edit('show.wgsl', [
  ['@fragment fn fsRoom(@builtin(position) p: vec4f) -> @location(0) vec4f { let q = vec2i(p.xy); return vec4f(mix(textureLoad(roomA, q, 0).rgb, textureLoad(roomB, q, 0).rgb, d.swap), 1.); }', `@group(1) @binding(2) var dirA: texture_2d<f32>;
@group(1) @binding(3) var dirB: texture_2d<f32>;
@group(1) @binding(4) var clayA2: texture_2d<f32>;
@group(1) @binding(5) var clayB2: texture_2d<f32>;
@group(1) @binding(6) var sheet0: texture_2d<f32>;
@group(1) @binding(7) var sheet1: texture_2d<f32>;
@group(1) @binding(8) var envT: texture_2d<f32>;
@group(1) @binding(9) var<uniform> i: Ink;
@group(1) @binding(10) var tri: sampler;
fn schlick(c: f32, f0: f32) -> f32 { return f0 + (1. - f0) * pow(1. - saturate(c), 5.); }
fn ggxD(c: f32, a: f32) -> f32 { let k = c * c * (a * a - 1.) + 1.; return a * a / (3.14159265 * k * k); }
// The window and the room, mirrored in ink. The window is a wide light, so the lobe is widened by its size.
override GLOSS: f32 = 1.;
fn mirror(mm: vec2f, n: vec3f, rough: f32, sees: f32) -> vec3f {
  let o = vec3f(mm, 0.); let v = normalize(i.eye.xyz - o); let to = i.lamp.xyz - o; let far2 = dot(to, to); let l = to / sqrt(far2); let wn = normalize(vec3f(-to.xy, 0.)); let omega = 4. * i.lamp.w * i.lampE.w * max(0., dot(-l, wn)) / far2;
  let a = rough * rough; let w = min(1., a + .5 * sqrt(omega / 3.14)); let h = normalize(l + v); let nv = max(dot(n, v), .05); let nl = max(dot(n, l), 0.); let f0 = mix(.040, .012, smoothstep(.4, .6, rough));
  let sun = i.lampE.rgb * omega * nl * ggxD(max(dot(n, h), 0.), w) * (a * a) / (w * w) * schlick(dot(v, h), f0) / (4. * nv * mix(1., nl, .5) + 1e-3) * sees * GLOSS;
  let r = reflect(-v, n); let t = vec3f(dot(r.xy, vec2f(-.652, -.758)), dot(r.xy, vec2f(.758, -.652)), r.z); let s = textureSampleLevel(envT, tri, vec2f(i.eye.w + atan2(t.y, t.x) / 6.2831853, acos(clamp(t.z, -1., 1.)) / 3.14159265), mix(3., 6., saturate(rough * 2.))).rgb;
  return sun + s * i.lamp_env() * schlick(nv, f0) * mix(.2, 1., smoothstep(.05, .5, length(r.xy)));
}
@fragment fn fsRoom(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let q = vec2i(p.xy); let light = mix(textureLoad(roomA, q, 0).rgb, textureLoad(roomB, q, 0).rgb, d.swap); let clay = mix(textureLoad(clayA2, q, 0).w, textureLoad(clayB2, q, 0).w, d.swap); if (clay > .995) { return vec4f(light, 1.); }
  let dir = mix(textureLoad(dirA, q, 0), textureLoad(dirB, q, 0), d.swap); let s = textureLoad(sheet0, q, 0); let b = textureLoad(sheet1, q, 0); let lean = clamp(1. + dot(b.xy, dir.xy), .25, 2.2); let mm = d.view + p.xy / d.ppm;
  return vec4f(light * mix(s.rgb * lean, vec3f(1.), clay) + (1. - clay) * (mirror(mm, normalize(vec3f(b.xy, 1.)), b.z, dir.z / max(1. - clay, .05)) + s.rgb * b.w * select(.10, .30, d.night > .5) * vec3f(.0240, .0235, .0235)), 1.);
}`],
  ['fn fsGlow(q: Q) -> @location(0) vec4f {\n  let own = textureLoad(roomT, vec2i(q.p.xy), 0).w *', 'fn fsGlow(q: Q) -> @location(0) vec4f {\n  let clay = textureLoad(roomT, vec2i(q.p.xy), 0).w; let own = clay *'],
  ['  return vec4f(textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb * w * pow(', '  let light = textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb; var on = vec3f(1.); if (clay < .995) { on = mix(lampOn(q.p.xy, (q.org + .5 * d.tile.x - q.p.xy) / d.ppm), vec3f(1.), clay); }\n  return vec4f(light * on * w * pow('],
  ['override HOLD: f32 = .55;', `@group(1) @binding(2) var sheetA: texture_2d<f32>;
@group(1) @binding(3) var sheetB: texture_2d<f32>;
// A lamp's light runs low over the paper, so it finds every fibre and every ridge of ink, and wet ink answers with a glint.
override GRAZE: f32 = .50;
fn lampOn(px: vec2f, to: vec2f) -> vec3f {
  let s = textureLoad(sheetA, vec2i(px), 0); let b = textureLoad(sheetB, vec2i(px), 0); let l = max(length(to), 1e-3); let e = to / l; let o = max(l - 4.4, .2); let lean = clamp(1. + GRAZE * dot(b.xy, e) * min(o, 6.) / 1.1, .35, 2.4);
  let low = normalize(vec3f(e * o, 1.1)); let h = normalize(low + vec3f(0., 0., 1.)); let a = max(b.z * b.z, .02); let c = max(dot(normalize(vec3f(b.xy, 1.)), h), 0.); let k = c * c * (a * a - 1.) + 1.; let glint = s.a * .05 * a * a / (k * k) / max(low.z, .15) / 4.;
  return s.rgb * lean + min(glint, 1.5) / select(.60, .0235, d.night > .5);
}
override HOLD: f32 = .55;`],
  ['fn fsLift(q: Q) -> @location(0) vec4f { return vec4f((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - textureLoad(roomT, vec2i(q.p.xy), 0).rgb) * q.w, q.w); }', 'fn fsLift(q: Q) -> @location(0) vec4f { let at = vec2i(q.p.xy); return vec4f((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - textureLoad(roomT, at, 0).rgb) * mix(textureLoad(sheetA, at, 0).rgb, vec3f(1.), textureLoad(clayL, at, 0).w) * q.w, q.w); }'],
  ['@vertex fn vsTile(', '@group(1) @binding(4) var clayL: texture_2d<f32>;\n@vertex fn vsTile('],
  ['@group(1) @binding(2) var inkT: texture_2d<f32>;\n@vertex fn vsInk', '@group(1) @binding(5) var<uniform> unused: vec4f;\n@vertex fn vsInk'],
  ['  let mm = d.view + q.p.xy / d.ppm; let c = textureSampleLevel(inkT, lin, (mm - d.pmin) / d.psize, 0.).rgb; let l = dot(c, vec3f(.2126, .7152, .0722)); let k = saturate(select(1. - l / .609, (l - .0197 * STOCKN) / .30, d.night > .5) * 1.04 - .02);', '  let s = textureLoad(sheetA, vec2i(q.p.xy), 0); let c = s.rgb * .0197 * STOCKN; let k = smoothstep(.05, .95, s.a);'],
  ['fn fsLink(', 'fn fsLinkOld('],
  ['let k = textureLoad(link, q, 0).xy; let ov = textureLoad(over, q, 0);\n', '\n'],
]);
let s = fs.readFileSync(D + 'show.wgsl', 'utf8');
{ const a = s.indexOf('  if (max(max(k.x, k.y), ov.a) > 0.) {'), z = s.indexOf('  let veil = textureSampleLevel(blur'); if (a < 0 || z < 0) throw 4; s = s.slice(0, a) + s.slice(z); }
{ const a = s.indexOf('struct K { @builtin(position)'), z = s.indexOf('override HALO: f32'); if (a < 0 || z < 0) throw 5; s = s.slice(0, a) + s.slice(z); }
s = s.replace('@group(1) @binding(5) var<uniform> unused: vec4f;\n', '').replace('@group(1) @binding(2) var link: texture_2d<f32>;\n', '').replace("@group(1) @binding(5) var over: texture_2d<f32>;        // marks that come and go while playing, printed in the room's own light\n", '');
s += String.raw`
// ---- Which mark is where ----  Drawn once per picture: for every point the number of its mark, and when in the stroke it is laid.
struct M { @builtin(position) p: vec4f, @location(0) @interpolate(flat) ab: vec4f, @location(1) @interpolate(flat) r: vec4f, @location(2) @interpolate(flat) kid: vec2f };
@vertex fn vsMark(@builtin(vertex_index) n: u32, @location(0) ab: vec4f, @location(1) r: vec4f, @location(2) kid: vec2f) -> M {
  let round = kid.x == 1. || kid.x == 3.; let lo = select(min(ab.xy, ab.zw), ab.xy, round) - r.x - .3; let hi = select(max(ab.xy, ab.zw), ab.xy, round) + r.x + .3; let a = (lo - d.view) * d.ppm; return M(quad(n, a, (hi - lo) * d.ppm), ab, r, kid);
}
@fragment fn fsMark(q: M) -> @location(0) vec2u {
  let mm = d.view + q.p.xy / d.ppm; let v = mm - q.ab.xy; var t = 0.; let r = length(v);
  if (q.kid.x == 0.) { let b = q.ab.zw - q.ab.xy; t = saturate(dot(v, b) / max(dot(b, b), 1e-6)); if (distance(v, b * t) > q.r.x) { discard; } }
  else if (q.kid.x == 2.) { t = saturate(v.x / max(q.ab.z - q.ab.x, 1e-3)); }
  else { if (r > q.r.x || q.kid.x == 3. && r < q.ab.z) { discard; } t = fract(atan2(v.x, -v.y) / 6.2831853 + 1.); if (q.kid.x == 1. && r < q.ab.z) { t = .25 + .6 * saturate(.5 + .5 * v.x / q.ab.z); } }
  return vec2u(u32(q.kid.y), u32(mix(q.r.y, q.r.z, t) * 65535.));
}
`;
s = s.replace(' * i.lamp_env() * ', ' * ENVK * ').replace('override GLOSS: f32 = 1.;', 'override GLOSS: f32 = 1.; override ENVK: f32 = .24;');
fs.writeFileSync(D + 'show.wgsl', s); console.log('ok');
