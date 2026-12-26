// Face, live. A path tracer for the clay fretboard. Millimetres, x right, y down the sheet, z up.
// Light adds up, so the room and each piece's own lamp are traced apart: lit < 0 traces the room, lit = i traces piece i alone.
// One approximation: light leaving the clay is treated as diffuse, so the lamp can be sampled directly.
struct U { org: vec2u, dst: vec2u, view: vec2f, ppm: f32, lampK: f32, mid: vec2f, pmin: vec2f, psize: vec2f, n: u32, spp: u32, lit: i32, lifted: i32, lift: f32, night: u32, count: u32, mode: u32, seed: u32, power: f32, size: vec2u, box: vec2u };
// One piece and what is its own, worked out in kiln.js: how it leans and is turned, how heavily it was dipped (coat, pool, breaks), its shoulder and face, how far its outline is out of round, the slow wave in its glaze, its shade, and which part of the clouds it looks at.
struct Piece { p: vec2f, shape: u32, glaze: u32, label: u32, turn: f32, tilt: vec2f, size: f32, lens: f32, rx: f32, rz: f32, out: vec4f, wave: vec4f };
struct Coat { coat: f32, pool: f32, breaks: f32, seed: f32, tone: vec4f, at: vec4f };
struct Whole { body: Piece, coat: Coat };
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> pieces: array<Whole>;
@group(0) @binding(2) var inkT: texture_2d<f32>;            // how much ink lies where. Only light on its second bounce asks: what the eye sees of the sheet is printed afterwards, every frame, in show.wgsl
struct Glaze { skin: vec4f, warm: vec4f, low: vec4f, heart: vec4f };         // slip colour and 1 for a pale letter; the lamp inside and how strongly the glass over the slip is tinted; the light thrown along the paper and how much of the lamp still reaches the rim
@group(0) @binding(13) var<uniform> glazes: array<Glaze, 12>;
@group(0) @binding(3) var cloudT: texture_2d<f32>;          // one repeating 12 mm square of cloudiness for slip and glaze, see clouds() in kiln.js
@group(0) @binding(4) var glyphT: texture_2d_array<f32>;    // distance to the letter's edge, inside < 0
@group(0) @binding(5) var nearT: texture_2d<u32>;           // nearest piece, one cell per mm
@group(0) @binding(8) var maskT: texture_2d<u32>;            // 1 where a pixel can see clay
@group(0) @binding(9) var<storage, read> clayPx: array<u32>;  // those pixels, piece by piece
@group(0) @binding(10) var envT: texture_2d<f32>;           // the room, by day or by night, without its window
@group(0) @binding(11) var winT: texture_2d<f32>;           // the window, square on
@group(0) @binding(12) var tri: sampler;
@group(0) @binding(6) var lin: sampler;
@group(0) @binding(7) var rep: sampler;
@group(1) @binding(0) var sumT: texture_storage_2d<rgba32float, read_write>;
@group(1) @binding(1) var auxT: texture_storage_2d<rgba16float, read_write>;   // mean first-hit colour, share of clay
@group(1) @binding(2) var momT: texture_storage_2d<r32float, read_write>;      // mean squared luminance
@group(1) @binding(3) var dirT: texture_storage_2d<rgba16float, read_write>;   // where the light on the bare sheet comes from: its slant (light times the slope towards it), how much of the window the spot can see, how much of the light is the window's
const PI = 3.14159265; const ETA = 1.52; const KEEP = .908; const TOP = 2.85; const LENS = .034; const CUT = .14; const SS = 4.5; override COAT: f32 = .21; override SLIP: f32 = 1.1; const ROOF = 3.8; const FURNACE = 1u; const GLYPH = 8.; override INLAY: f32 = .17; override BASE: f32 = 0.; override LONGEST: i32 = 1000; override FOOT: f32 = 4.;      // TOP: height. LENS: the face falls away like a very shallow lens. How wide and deep the shoulder rolls is each piece's own. CUT: a hair-wide flat round the top edge. SS: how open the pale clay is, per mm. COAT: the depth of the glass, SLIP: of the colour under it

var<private> rng: u32; var<private> px0: u32; var<private> dim: u32; var<private> idx: u32;
fn hash(a: u32) -> u32 { var x = a; x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return x ^ (x >> 16u); }
// The first ten choices of every path follow an even lattice, so the picture settles faster than with plain chance.
const LAT = array<u32, 10>(4020386219u, 3763359354u, 3522764445u, 3297550983u, 3086735617u, 2889397865u, 2704676091u, 2531763745u, 2369905838u, 2218395651u);
fn rnd() -> f32 {
  if (dim < 10u) { let v = hash(px0 + dim * 0x9e3779b9u) + idx * LAT[dim]; dim++; return f32(v >> 8u) / 16777216.; }
  let s = rng; rng = s * 747796405u + 2891336453u; let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return f32(((w >> 22u) ^ w) >> 8u) / 16777216.;
}
fn rnd2() -> vec2f { let a = rnd(); return vec2f(a, rnd()); }
fn noise(p: vec2f, s: u32) -> f32 { let c = vec2i(floor(p)); var f = p - floor(p); f = f * f * (3. - 2. * f); let h = vec4u(0u, 1u, 0u, 1u); var v: array<f32, 4>;
  for (var i = 0; i < 4; i++) { let q = vec2u(c + vec2i(i & 1, i >> 1u) + 8192); v[i] = f32(hash((q.x * 73856093u) ^ (q.y * 19349663u) ^ s) >> 8u) / 16777216.; } return mix(mix(v[0], v[1], f.x), mix(v[2], v[3], f.x), f.y) * 2. - 1.; }

// ---- Shapes ----
fn outline(q: vec2f, shape: u32) -> f32 {
  if (shape == 0u) { return length(q) - 4.05; }
  if (shape == 3u) { var a = abs(vec3f(q.y, q.x * .8660254 + q.y * .5, q.x * .8660254 - q.y * .5)); let m = max(a.x, max(a.y, a.z)) + 1e-5; a /= m; a *= a; a *= a; a *= a; a *= a; return m * pow(a.x + a.y + a.z, .0625) - 3.86; }
  var a = abs(q); if (shape == 2u) { a = abs(vec2f(q.x + q.y, q.x - q.y)) * .70710678; } let m = max(a.x, a.y) + 1e-5; a /= m; a *= a; a = a * a * a; return m * pow(a.x + a.y, .16666667) - 3.70;
}
// A shape made by hand is out of true in two slow ways, twofold and threefold round the middle. One set of four numbers bends the outline (out), another the surface (wave): molten glaze pulls every shorter ripple flat.
fn slow(q: vec2f, r2: f32) -> vec4f { let a = q * q; return vec4f(a.x - a.y, 2. * q.x * q.y, .25 * q.x * (a.x - 3. * a.y), .25 * q.y * (3. * a.x - a.y)) / (r2 + 2.); }
fn corner(e: vec2f, m: f32) -> f32 { return (min(max(e.x, e.y), 0.) + length(max(e, vec2f(0))) - 1.) * m; }
fn own(xy: vec2f, k: Piece) -> vec2f { let q = xy - k.p; return q + k.turn * vec2f(-q.y, q.x); }      // set down by hand, a degree or so off square
fn liftOf(id: i32) -> f32 { return select(0., u.lift, id == u.lifted); }
fn sdf(p: vec3f, k: Piece, lift: f32) -> f32 {
  let q = own(p.xy, k); let zz = p.z - lift + dot(k.tilt, q); let r2 = dot(q, q); let b = max(sqrt(r2) - 5.3, abs(zz - 1.5) - 2.); if (b > .6) { return b; }
  let H = slow(q, r2); let d = outline(q, k.shape) + k.size + dot(k.out, H); let hand = dot(k.wave, H); let rr = max(0., d + 3.9); let z = zz + k.lens * rr * rr + hand;
  let s = max(corner(vec2f((d + k.rx) / k.rx, (z - (TOP - k.rz)) / k.rz), k.rz), corner(vec2f((d + .75) / .75, (.68 - zz - hand) / .65), .65)); let c = (d + z - TOP + CUT) * .7071; let h = saturate(.5 + .5 * (c - s) / .10); return mix(s, c, h) + .10 * h * (1. - h);
}
fn normalAt(p: vec3f, k: Piece, l: f32) -> vec3f { let h = .006; let a = vec3f(1, -1, -1); let b = vec3f(-1, -1, 1); let c = vec3f(-1, 1, -1); let d = vec3f(1);
  return normalize(a * sdf(p + a * h, k, l) + b * sdf(p + b * h, k, l) + c * sdf(p + c * h, k, l) + d * sdf(p + d * h, k, l)); }
fn glyph(q: vec2f, label: u32) -> f32 { return textureSampleLevel(glyphT, lin, q / GLYPH + .5, label, 0.).x; }
fn nearest(p: vec2f) -> i32 { let c = clamp(vec2i(floor(p - u.pmin)), vec2i(0), vec2i(u.psize) - 1); return i32(textureLoad(nearT, c, 0).x); }
struct Hit { t: f32, id: i32 };
fn shoot(o: vec3f, d: vec3f, tmax: f32) -> Hit {
  var t = 0.; if (o.z > ROOF) { if (d.z >= 0.) { return Hit(tmax, -1); } t = (ROOF - o.z) / d.z; }
  var end = tmax; if (d.z > 0.) { end = min(tmax, (ROOF - o.z) / d.z); } else if (d.z < 0.) { end = min(tmax, -o.z / d.z); }
  let h = max(length(d.xy), 1e-4);
  for (var i = 0; i < 180; i++) { if (t >= end) { break; } let p = o + d * t; let id = nearest(p.xy); let r = distance(p.xy, pieces[id].body.p);
    if (r > 7.) { t += (r - 6.2) / h; continue; } let k = pieces[id].body; let s = sdf(p, k, liftOf(id)) * .76; if (s < .0008) { return Hit(t, id); } t += max(s, .0006); }
  return Hit(tmax, -1);
}

// ---- Light ----
// A real room, photographed: Lythwood Room by Greg Zaal, Poly Haven, CC0. tools/room.cjs splits it into daylight and lamplight and cuts out the window.
// The photo was taken mid-room. Its walls are put back at their real distances, so the page can lie on a desk by the window and see the room from there. Metres, a towards the window, b to its right, c up.
const WIN = vec2f(-.652, -.758); const CAM = vec3f(2.74, 1.45, .6105); const RECT = vec3f(.765, .60, 2.28); override DESK: f32 = 0.; override NEAR: f32 = 2.2; override SIDE: f32 = 0.; override SUNK: f32 = 3.; override ROOMK: f32 = .7; override GLIM: f32 = 4.;
fn turn(v: vec3f) -> vec3f { return vec3f(dot(v.xy, WIN), dot(v.xy, vec2f(-WIN.y, WIN.x)), v.z); }
fn lodOf(pdf: f32, w: f32) -> f32 { return clamp(.5 * log2(w / max(pdf, 1e-4)), 0., 8.); }      // a wide scatter reads a blurred room, a sharp reflection the sharp one
fn pane(s: vec2f, lod: f32) -> vec3f { return textureSampleLevel(winT, lin, s * .5 + .5, lod).rgb; }
struct Lamp { c: vec3f, a: vec3f, b: vec3f, n: vec3f, e: vec3f, area: f32 };
override SOFT: f32 = 1.; override GRIT: f32 = 1.4; override ROLL: f32 = 1.; override EYE: f32 = 2000.; override LEAN: f32 = 130.; override SPIKE: f32 = 2000.;
// NIGHT, SLIT: how bright the night window is, and how near and small beside the day one (further off for a long neck, so the far end is not left in the dark). SOFT: a lens a little softer than a pixel. GRIT: the deeper tooth dark paper needs before it shows.
// ROLL: thin curtains at the sides of the day window, so a shadow has no step in it. EYE, LEAN: where the camera stands, in millimetres. SPIKE: the most one path may bring from a sounding piece.
var<private> L: Lamp;
// Night is the same window at dusk, close by, so it falls away across the page. It is a third as wide as by day and the room round it is dark, so a piece has a lit side, a shaded side and a shadow with an edge. With more light from everywhere the pieces looked flat.
override SLIT: f32 = .38; override PANE: f32 = .35; override NIGHT: f32 = 1.8; override CLOSE: f32 = 1.05; override BLUE: f32 = -.10; override STOCKN: f32 = .8;
fn near() -> f32 { return select(NEAR, CLOSE, u.night == 1u); }
fn setLamp() {
  let m = vec3f(u.mid, 0.);
  let q = select(1., SLIT * u.lampK, u.night == 1u); let small = select(1., PANE, u.night == 1u); let hw = RECT.x * 1e3 * q * small; let hh = (RECT.z - RECT.y) * 500. * q * small; L = Lamp(m + q * vec3f(WIN * near() * 1e3 - vec2f(-WIN.y, WIN.x) * SIDE * 1e3, (RECT.y + RECT.z) * 500. - DESK * 1e3), vec3f(-WIN.y, WIN.x, 0.) * hw, vec3f(0, 0, -hh), vec3f(-WIN, 0.), select(vec3f(SUNK), NIGHT / (PANE * PANE) * mix(vec3f(1.), vec3f(1.13, .98, .78), BLUE), u.night == 1u), 4. * hw * hh);
}
fn lampE(s: vec2f, lod: f32) -> vec3f {
  if (ROLL > 0.) { let q = 1. - smoothstep(vec2f(.35), vec2f(1.), abs(s)); let y = dot(pane(s, 6.), vec3f(.2126, .7152, .0722)); return L.e * mix(pane(s, lod), y * vec3f(1.02, .995, .965), .5) * q.x * q.y * vec3f(2.28, 2.27, 2.42); }
  return L.e * pane(s, lod);
}
// What the glaze mirrors is the window itself, not the soft light it sheds: dim under its head and bright at the sill, one upright post, and a clean edge where the frame ends.
var<private> gloss: bool; override GLINT: f32 = 1.5; override GLINTN: f32 = 2.6; override POST: f32 = .15;
fn lampG(s: vec2f, lod: f32) -> vec3f { let mean = max(dot(pane(s, 7.), vec3f(.2126, .7152, .0722)), 1e-3); let v = s.y * .5 + .5; let shape = mix(.30, 1.25, smoothstep(0., .70, v)) * mix(POST, 1., smoothstep(.045, .085, abs(s.x))) * (1. - smoothstep(.90, 1., abs(s.x))) * (1. - smoothstep(.95, 1., s.y)); return L.e * select(GLINT, GLINTN, u.night == 1u) * shape * mix(vec3f(mean), pane(s, max(lod, 3.)), .3); }
fn lampBy(s: vec2f, lod: f32) -> vec3f { if (gloss) { return lampG(s, lod); } return lampE(s, lod); }
struct Ray { d: vec3f, e: vec3f, pdf: f32 };
fn toLamp(q: vec3f) -> Ray {            // pdf 0 when something is in the way
  var s = rnd2(); s = s * 2. - 1.;
  let x = L.c + L.a * s.x + L.b * s.y - q; let l = length(x); let d = x / l; if (shoot(q, d, l).id >= 0) { return Ray(d, vec3f(0), 0.); }
  return Ray(d, lampBy(s, 2.), l * l / (max(1e-6, abs(dot(L.n, d))) * L.area));
}
fn seen(o: vec3f, d: vec3f) -> Ray {    // the lamp, found by chance
  let k = dot(d, L.n); let t = dot(L.c - o, L.n) / k; if (t <= 0.) { return Ray(d, vec3f(0), 0.); } let q = o + d * t - L.c; let s = vec2f(dot(q, L.a) / dot(L.a, L.a), dot(q, L.b) / dot(L.b, L.b));
  if (max(abs(s.x), abs(s.y)) > 1.) { return Ray(d, vec3f(0), 0.); } let pdf = t * t / (max(1e-6, abs(k)) * L.area); return Ray(d, lampBy(s, lodOf(last * L.area * max(1e-6, abs(k)) / (t * t), 65536.)), pdf);
}
// What a ray that leaves the page meets: the wall it reaches from the desk, looked up in the photograph. Someone leans over the page, and the lamp's shade has a back.
// A black card hung round the lens, as a product photographer would, so the glaze over the letters mirrors black instead of pale ceiling.
override CARD: f32 = 420.; override HOLE: f32 = .12; override HOLEN: f32 = .16;      // by night the room is dark enough for the glaze to show a little of it even there
fn carded(o: vec3f, d: vec3f) -> f32 { if (CARD <= 0. || d.z < .3) { return 1.; } let p = (o.xy + d.xy * (EYE - o.z) / d.z - u.mid - vec2f(0., LEAN)) * 1000. / EYE; return mix(select(HOLE, HOLEN, u.night == 1u), 1., smoothstep(CARD * .8, CARD * 1.2, length(p))); }
fn room(o: vec3f, d: vec3f) -> vec3f { return carded(o, d) * bare(o, d); }
fn bare(o: vec3f, d: vec3f) -> vec3f {
  let night = u.night == 1u; let p = vec3f(CAM.x - near(), SIDE, DESK - CAM.y) + turn(o - vec3f(u.mid, 0.)) * .001; let r = turn(d) + vec3f(1e-6); let w = (select(vec3f(-3.6, -2.5, -1.45), vec3f(2.74, 2.15, 1.62), r > vec3f(0)) - p) / r; let t = min(w.x, min(w.y, w.z)); let x = p + r * t;
  let who = 1. - .6 * smoothstep(.80, .93, dot(d, normalize(vec3f(.12, .80, .60))));
  if (t == w.x && r.x > 0.) { let s = vec2f(x.y / RECT.x, (RECT.z + RECT.y - 2. * (x.z + CAM.y)) / (RECT.z - RECT.y)); if (max(abs(s.x), abs(s.y)) < 1.) { return vec3f(0); } }
  return textureSampleLevel(envT, tri, vec2f(CAM.z + atan2(x.y, x.x) / (2. * PI), acos(clamp(x.z / length(x), -1., 1.)) / PI), lodOf(last, 41700.)).rgb * who * select(vec3f(ROOMK), vec3f(GLIM), night);
}

// ---- Surfaces ----
struct Frame { x: vec3f, y: vec3f, z: vec3f };
fn frame(n: vec3f) -> Frame { let s = select(-1., 1., n.z >= 0.); let a = -1. / (s + n.z); let c = n.x * n.y * a; return Frame(vec3f(1. + s * n.x * n.x * a, s * c, -s * n.x), vec3f(c, s + n.y * n.y * a, -n.y), n); }
fn into(f: Frame, v: vec3f) -> vec3f { return vec3f(dot(v, f.x), dot(v, f.y), dot(v, f.z)); }
fn out(f: Frame, v: vec3f) -> vec3f { return f.x * v.x + f.y * v.y + f.z * v.z; }
fn vndf(v: vec3f, a: f32, s: vec2f) -> vec3f { let w = normalize(vec3f(a * v.xy, v.z)); let phi = 2. * PI * s.x; let z = (1. - s.y) * (1. + w.z) - w.z; let r = sqrt(saturate(1. - z * z)); let h = vec3f(r * cos(phi), r * sin(phi), z) + w; return normalize(vec3f(a * h.xy, max(1e-6, h.z))); }
fn lam(v: vec3f, a: f32) -> f32 { let c = v.z * v.z; return .5 * (sqrt(1. + a * a * (1. - c) / max(c, 1e-7)) - 1.); }
fn ggx(h: vec3f, a: f32) -> f32 { let k = h.z * h.z * (a * a - 1.) + 1.; return a * a / (PI * k * k); }
fn fres(c: f32, eta: f32) -> f32 { let s2 = (1. - c * c) / (eta * eta); if (s2 >= 1.) { return 1.; } let t = sqrt(1. - s2); let a = (c - eta * t) / (c + eta * t); let b = (eta * c - t) / (eta * c + t); return .5 * (a * a + b * b); }
fn cosine(s: vec2f) -> vec3f { let r = sqrt(s.x); let a = 2. * PI * s.y; return vec3f(r * cos(a), r * sin(a), sqrt(1. - s.x)); }
fn ball() -> vec3f { let z = 1. - 2. * rnd(); let r = sqrt(saturate(1. - z * z)); let a = 2. * PI * rnd(); return vec3f(r * cos(a), r * sin(a), z); }

struct Sheet { rho: vec3f, f0: f32, a: f32, n: vec3f };
fn stock() -> vec3f { return select(vec3f(.478, .446, .399), vec3f(.0206, .0192, .0176) * STOCKN, u.night == 1u); }
// The first time a path meets the sheet it finds bare, level paper of one colour. So the picture keeps only the light that arrives, which is smooth and settles fast, and the grain, the ink and anything that moves are laid under that light when it is shown.
fn sheet(xy: vec2f, first: bool) -> Sheet {
  if ((u.mode & FURNACE) != 0u) { return Sheet(vec3f(1), 0., 1., vec3f(0, 0, 1)); } if (first) { return Sheet(stock(), 0., 1., vec3f(0, 0, 1)); }
  let k = saturate(dot(textureSampleLevel(inkT, lin, (xy - u.pmin) / u.psize, 0.).xyz, vec3f(1.))); return Sheet(mix(stock(), select(vec3f(.012), vec3f(.55, .49, .39), u.night == 1u), k), .016, .45, vec3f(0, 0, 1));
}
// Energy-preserving Oren-Nayar, Portsmouth, Kutz and Hill 2024 (MIT). r = .55, a soft uncoated sheet.
fn eonG(m: f32) -> f32 { let c = 1. - m; return c * (.0571085289 + c * (.491881867 + c * (-.332181442 + c * .0714429953))); }
fn eon(rho: vec3f, v: vec3f, l: vec3f) -> vec3f {
  let r = .55; let A = 1. / (1. + (.5 - 2. / (3. * PI)) * r); let s = dot(v, l) - v.z * l.z; let st = select(s / max(v.z, l.z), s, s <= 0.); let ei = A * (1. + r * eonG(l.z)); let eo = A * (1. + r * eonG(v.z)); let av = A * (1. + (2. / 3. - 28. / (15. * PI)) * r);
  return rho / PI * A * (1. + r * st) + rho * rho * av / (1. - rho * (1. - av)) / PI * max(1e-7, 1. - ei) * max(1e-7, 1. - eo) / max(1e-7, 1. - av);
}
struct F { f: vec3f, pdf: f32 };
fn sheetF(m: Sheet, v: vec3f, l: vec3f) -> F {
  if (v.z <= 0. || l.z <= 0.) { return F(vec3f(0), 0.); } if (m.f0 == 0.) { return F(m.rho / PI, l.z / PI); }
  let h = normalize(v + l); let D = ggx(h, m.a); let g1 = 1. / (1. + lam(v, m.a)); let g2 = 1. / (1. + lam(v, m.a) + lam(l, m.a)); let f = m.f0 + (1. - m.f0) * pow(1. - dot(v, h), 5.);
  let fv = m.f0 + (1. - m.f0) * pow(1. - v.z, 5.); let fl = m.f0 + (1. - m.f0) * pow(1. - l.z, 5.); return F(eon(m.rho, v, l) * (1. - fv) * (1. - fl) + f * D * g2 / (4. * v.z * l.z), .75 * l.z / PI + .25 * D * g1 / (4. * v.z));
}
// While tracing a piece's lamp, everything near it looks towards it part of the time: half of that at the whole piece, half at the low band where its foot shines (lo to hi: sine of the height, half: how wide).
struct Lure { axis: vec3f, cm: f32, p: f32, lo: f32, hi: f32, half: f32, foot: f32 };
fn lure(q: vec3f, me: i32) -> Lure { let none = Lure(vec3f(0, 0, 1), 2., 0., 0., 1., 1., 0.); if (u.lit < 0 || me == u.lit) { return none; } let x = vec3f(pieces[u.lit].body.p, 1.4) - q; let l = length(x); if (l < 5.1) { return none; } let D = length(x.xy); let g = max(D - 4.75, .02); let a = -q.z / g; let b = (.92 - q.z) / g; return Lure(x / l, sqrt(1. - 25. / (l * l)), .34, a / sqrt(1. + a * a), b / sqrt(1. + b * b), select(1.5707963, asin(min(1., 4.8 / D)), D > 4.8), .40); }
fn lurePdf(a: Lure, d: vec3f) -> f32 { var o = select(0., a.p / (2. * PI * (1. - a.cm)), dot(d, a.axis) > a.cm); if (a.foot > 0. && d.z > a.lo && d.z < a.hi) { let h = max(length(d.xy) * length(a.axis.xy), 1e-6); if (dot(d.xy, a.axis.xy) / h > cos(a.half)) { o += a.foot / (2. * a.half * (a.hi - a.lo)); } } return o; }
fn lureDir(a: Lure) -> vec3f { if (rnd() * (a.p + a.foot) < a.foot) { let s = mix(a.lo, a.hi, rnd()); let w = atan2(a.axis.y, a.axis.x) + (2. * rnd() - 1.) * a.half; let c = sqrt(max(0., 1. - s * s)); return vec3f(c * cos(w), c * sin(w), s); } let z = 1. - rnd() * (1. - a.cm); let r = sqrt(saturate(1. - z * z)); let t = 2. * PI * rnd(); return out(frame(a.axis), vec3f(r * cos(t), r * sin(t), z)); }

// ---- Clay ----
fn pig(seenC: vec3f, ss: f32) -> vec3f { let r = clamp(seenC / (.384 + .6 * seenC), vec3f(.004), vec3f(.985)); return min(ss * .1875 * (1. - r) * (1. - r) / r, vec3f(9.5 * ss / 7.)); }
// glazes[].low is a narrow slot of light under each piece's overhang. It shines along the paper to the neighbours, in the piece's own colour, and the overhang hides it from above. It tilts up a little, towards the pieces rather than the paper.
struct Med { ss: f32, sa: vec3f };
override MILK: f32 = 7.; override TOAST: f32 = 1.; override THIN: f32 = .36; override POOLK: f32 = .90; override RUN: f32 = .14; override MOTT: f32 = .20; override IRON: f32 = .10;      // how cloudy the slip is, and how much iron shows in the clouds
fn cloud(q: vec2f, k: Coat) -> vec4f { let v = textureSampleLevel(cloudT, rep, q / 12. + k.at.xy, 0.); return vec4f(clamp((v.xy - .5) * 6., vec2f(-2.), vec2f(2.)), v.z, (v.w - .5) * 6.); }
override BARE: f32 = 0.; override PLATE: f32 = .15; override LOW: f32 = .45; override REEVE: f32 = -.9; override BREAK: f32 = .45; override POOL: f32 = .28;
// The one line round the top where glaze runs thin and the body shows.
fn crest(d: f32, z: f32) -> f32 { let e = (d + .62) / THIN; return exp(-e * e) * smoothstep(TOP - 1.05, TOP - .50, z); }
fn thickness(d: f32, z: f32, k: Coat, run: f32) -> f32 {      // the coloured slip thins towards the rim, breaks over the shoulder where the paler clay shows through, gathers below it, and is wiped off the foot
  let over = crest(d, z); let g = (z - 1.25) / .42; return SLIP * mix(.30, .62, smoothstep(.1, 1.5, -d)) * mix(BARE, 1., smoothstep(.45, 1.15, z)) * (1. - BREAK * k.breaks * over + .25 * exp(-g * g)) * (1. + POOL * .5 * run); }
// Over the slip lies tinted glass, warm.w strong. It is deeper on the face and in the hollow above the foot, and thin over the shoulder, so the colour deepens and breaks as a real glaze does.
fn coatAt(d: f32, z: f32, k: Coat, run: f32) -> f32 { let over = crest(d, z); let p = (z - 1.05) / .50; return COAT * k.coat * (1. - .62 * k.breaks * over + POOLK * k.pool * exp(-p * p) * step(d, .6)) * (1. + RUN * run); }
fn glass(g: Glaze) -> vec3f { let m = max(g.skin.r, max(g.skin.g, g.skin.b)); return min(-log(g.skin.rgb / m) * g.warm.w, vec3f(6.)); }
// SHELL: the glaze of the first render. White clay under clear coloured glass, as thick as real glazes are: deep on the face and the walls, thinner over the shoulder where it ran off while it was hot (OFF), a little thicker in the hollow above the foot. Seen aslant the way through it is longer, so the colour deepens towards the rim by itself. DEEP says how strong the colour of the glass is.
override SHELL: f32 = .34; override DEEP: f32 = 1.; override CLAYS: f32 = 12.; override OFF: f32 = .38; override SETTLE: f32 = .22;
fn shell(d: f32, z: f32, s: Coat, run: f32) -> f32 { let g = (z - .75) / .45; return SHELL * (1. - OFF * s.breaks * crest(d, z) + SETTLE * s.pool * exp(-g * g) * step(d, .6)) * (1. + .05 * run); }
fn tinted(g: Glaze) -> vec3f { return min(-log(max(g.skin.rgb, vec3f(.004))) * DEEP / .95, vec3f(7.)); }
const FLOOR = TOP - .12 - LENS * 6.;      // the lowest the middle of the face can be
fn inside(o: vec3f, k: Piece, depth: f32, lift: f32, sa: vec3f) -> Med {
  var core = Med(SS, vec3f(.004, .007, .014) * SS / 7.); if (SHELL > 0.) { core = Med(CLAYS, vec3f(.0016, .0032, .0070)); } if ((u.mode & FURNACE) != 0u) { return Med(7., vec3f(0)); } if (depth > .95) { return core; } let q = own(o.xy, k); let z = o.z - lift;
  if (z > FLOOR - INLAY - BASE && depth < INLAY + BASE && glyph(q, k.label) < 0.) { if (depth >= INLAY) { return Med(30., vec3f(.03, .04, .06)); }      // a white layer is printed first and the letter on it, as on real ware. Without it the letter's underside drinks the light inside the clay and the gaps in the letter go grey
    if (glazes[k.glaze].skin.w > .5) { return Med(9., vec3f(.02, .025, .04)); } return Med(.5, vec3f(34., 34.3, 34.6)); }
  if (SHELL > 0.) { let co = pieces[within].coat; let run = cloud(q, co).y; if (depth > shell(outline(q, k.shape), z, co, run)) { return Med(CLAYS, vec3f(.0016, .0032, .0070)); } return Med(0., tinted(glazes[k.glaze]) * (1. + .08 * run)); }
  let d = outline(q, k.shape); let s = pieces[within].coat; let c = cloud(q, s); if (depth < COAT * (1.75 + POOLK) && depth < coatAt(d, z, s, c.y)) { return Med(0., glass(glazes[k.glaze])); } if (depth > thickness(d, z, s, c.y)) { return core; } return Med(MILK, sa * (1. + MOTT * c.x) + MILK / 7. * IRON * vec3f(.42, .66, 1.) * (max(0., c.x + .6) + TOAST * crest(d, z) * max(0., 1. + .7 * c.y)));
}
// One path, held so that it can pause: some paths walk ten steps through the clay and some a thousand, and a lane that finishes early starts the next one.
var<private> T: vec3f; var<private> E: vec3f; var<private> first: vec4f; var<private> O: vec3f; var<private> Dir: vec3f; var<private> last: f32; var<private> counted: bool; var<private> bounce: i32;
var<private> within: i32; var<private> k: Piece; var<private> lift: f32; var<private> deep: f32; var<private> steps: i32; var<private> sa: vec3f; var<private> dense: f32;
// The lamp is a lantern: brightest in the middle (LANT), falling from LIP inwards of the outline to low.w at the rim, and set OFFS mm away from the room's own light, so a sounding piece stays round and its highlight lies on its darker side.
// CORE: the lamp of the first render. One small warm light low in the middle of the piece, the same for every colour. All the rest, the colour, the darker rim and what falls on the paper, is light that has found its own way out through clay and glaze. Nothing is painted on.
override CORE: f32 = .36; override VERD: f32 = 1.15;      // green light reads far brighter than red or blue: the same lamp would bleach it to mint
 override CORER: f32 = 2.3; override COREZ: f32 = .95; const CORELIGHT = vec3f(1., .80, .56);
override LANT: f32 = 1.; override OFFS: f32 = .9; override LIP: f32 = -2.2; override REACH: f32 = 1.;
fn white() -> bool { return (u.mode & FURNACE) != 0u; }
fn onward() -> bool { bounce++; if (bounce >= select(40, 9, u.lit >= 0)) { return false; } if (bounce > select(4, 1, u.lit >= 0) && !white()) { let q = min(.95, max(T.x, max(T.y, T.z)) * select(1., 2., u.lit >= 0)); if (rnd() > q) { return false; } T /= q; } return true; }
fn enter(id: i32, o: vec3f, d: vec3f) { within = id; O = o; Dir = d; steps = 0; sa = pig(min(glazes[k.glaze].skin.rgb * pieces[id].coat.tone.rgb, vec3f(.95)), MILK); dense = MILK + .02 + max(sa.x, max(sa.y, sa.z)) * (1. + 2. * MOTT) + MILK / 7. * IRON * (2.6 + 2.4 * TOAST); if (SHELL > 0.) { dense = CLAYS + 3.; } deep = -sdf(o, k, lift); }
fn leave(p: vec3f, n: vec3f) -> bool {
  gloss = false;
  let id = within; within = -1; O = p + n * .004; let f = frame(n); let a = lure(O, id); var x: vec3f; let nee = u.lit < 0 && !white();
  if (nee) { let s = toLamp(O); let c = dot(s.d, n); if (s.pdf > 0. && c > 0.) { E += T * (1. - fres(c, ETA)) / KEEP * c / PI * s.e / (s.pdf + c / PI); } }
  if (a.p > 0. && rnd() < a.p + a.foot) { x = lureDir(a); } else { x = out(f, cosine(rnd2())); } let c = dot(x, n); if (c <= 0.) { return false; }
  let pdf = (1. - a.p - a.foot) * c / PI + lurePdf(a, x); T *= (1. - fres(c, ETA)) / KEEP * (c / PI) / pdf; last = pdf; counted = !nee; Dir = x; return onward();
}
fn stroll() -> bool {
  let zl = lift + FLOOR - INLAY - BASE - .02; let lit = within == u.lit; let through = exp(-.6 * tinted(glazes[k.glaze])); let even_ = (1. - VERD * saturate((through.g - max(through.r, through.b)) / through.g)) / sqrt(max(.05, lum(through)));      // dark glass gets a stronger lamp, as one would choose for it
  let G = glazes[k.glaze];
  for (var i = 0; i < 20; i++) {
    steps++; if (steps > LONGEST) { var p = O; for (var j = 0; j < 4; j++) { p += normalAt(p, k, lift) * max(0., -sdf(p, k, lift) - .0005); } return leave(p, normalAt(p, k, lift)); }   // lost in the middle: out through the nearest side
    var m = max(dense, 35.2); var cap = 1e9;                              // how dense the clay can be here, and how far that holds
    if (deep > .98) { m = select(select(SS, CLAYS, SHELL > 0.), 7., (u.mode & FURNACE) != 0u) + .02; cap = (deep - .95) * .74 + .02; } else if (O.z < zl) { m = dense; if (Dir.z > 0.) { cap = (zl - O.z) / Dir.z + 1e-4; } } else { let e = glyph(own(O.xy, k), k.label); if (e > .06) { m = dense; cap = e - .02; } }
    let free = -log(1. - rnd()) / m; let hop = free > cap; let s = min(free, cap); let b = O + Dir * s; let next = -sdf(b, k, lift);
    if (next <= 0.) {
      var lo = 0.; var hi = s; for (var j = 0; j < 10; j++) { let c = .5 * (lo + hi); if (sdf(O + Dir * c, k, lift) < 0.) { lo = c; } else { hi = c; } }
      let p = O + Dir * lo; let n = normalAt(p, k, lift); if (rnd() < fres(max(1e-3, dot(Dir, n)), 1. / ETA)) { Dir = normalize(Dir - 2. * dot(Dir, n) * n); O = p - n * .002; deep = 0.; continue; } return leave(p, n);
    }
    if (lit) { let c = O + Dir * s * rnd(); let z = c.z - lift; let e = outline(c.xy - k.p, k.shape); if (CORE > 0.) { let r = length(c.xy - k.p); E += T * s * u.power * CORE * even_ * CORELIGHT * (1. - smoothstep(CORER - .5, CORER + .5, r)) * step(.10, z) * step(z, COREZ); } else if (z > .04 && z < TOP - .8) { E += T * s * u.power * (step(.35, z) * smoothstep(-.30, -1.25, e) * mix(G.warm.rgb * G.low.w, G.heart.rgb * LANT, smoothstep(LIP, -4., outline(c.xy - k.p - OFFS * vec2f(.62, .78), k.shape))) + PLATE * step(z, LOW) * smoothstep(REEVE + .2, REEVE - .2, e) * G.warm.rgb); } }
    O = b; deep = next; if (hop) { continue; } let c = inside(O, k, deep, lift, sa); if (rnd() < c.ss / m) { Dir = ball(); } else { T *= saturate((m - c.ss - c.sa) / max(1e-6, m - c.ss)); }
    if (steps > 10) { let q = max(T.x, max(T.y, T.z)); if (q < .3) { let r = max(q, .03); if (rnd() > r) { return false; } T /= r; } }
  }
  return true;
}
// The foot is clear tinted glass with the lamp's stem standing in its middle. Light from the stem is bent by the wall on its way out, so a flat side throws a beam, a corner gathers it, and the uneven glass draws faint lines on the paper: a caustic.
// The whole wall of a sounding piece glows, not only its foot: deepest at the bottom and gone where the shoulder turns to the sky.
override WALL: f32 = 0.; override WALLD: f32 = .04;
fn wallight(p: vec3f, d: vec3f, z: f32) -> vec3f { let c = dot(normalAt(p, k, lift), -d); if (c <= .01) { return vec3f(0); } let c3 = max(vec3f(.02), glazes[k.glaze].low.rgb); return c3 * (1. - fres(c, ETA)) * REACH * WALL * select(WALLD, 1., u.night == 1u) * u.power * (1. - smoothstep(1.3, 2.75, z)); }
override STEM: f32 = 1.2; override CAUST: f32 = 6.; override HAZE: f32 = .5; override RIPPLE: f32 = .20; override FOOTD: f32 = .09; override TINT: f32 = .16;
fn footlight(p: vec3f, d: vec3f, z: f32) -> vec3f {
  let q = own(p.xy, k); var n = normalAt(p, k, lift); let w = atan2(q.y, q.x) * 4.05 + pieces[u.lit].coat.seed * 7.; let r1 = noise(vec2f(w * 1.1, z * .8), 91u) + .5 * noise(vec2f(w * 2.7, z * 1.4), 97u); n = normalize(n + RIPPLE * r1 * vec3f(-n.y, n.x, 0.));
  let c = dot(n, -d); if (c <= .01) { return vec3f(0); } let r = refract(d, n, 1. / ETA); let v = own(r.xy + k.p, k); let l = max(length(v), 1e-4); let b = abs(q.x * v.y - q.y * v.x) / l; let t = max(0., -dot(q, v) / l) / l; let up = z + r.z * t;
  let c3 = max(vec3f(.03), glazes[k.glaze].low.rgb); let deep = exp(log(c3) * TINT * t); let g = exp(-b * b / (STEM * STEM)) * (1. - smoothstep(1.2, 2.6, up));
  return c3 * (HAZE + CAUST * g * deep) * (1. - fres(c, ETA)) * REACH * FOOT * select(FOOTD, 1., u.night == 1u) * u.power * (1. - smoothstep(.60, .90, z));
}
// The letter lies under the glaze, which sank a little along its edge as it cooled: a slope a hair wide that catches the window on one side.
override DIP: f32 = .045; override FINE: f32 = 1.;
fn settled(n: vec3f, q: vec2f, top: bool, own_: Coat) -> vec3f {
  let c = cloud(q, own_); var s = vec2f(0.); if (FINE > 0.) { let h = .06; s = FINE * .0022 * (vec2f(cloud(q + vec2f(h, 0.), own_).w, cloud(q + vec2f(0., h), own_).w) - c.w) / h; }
  if (top && DIP > 0.) { let x = (glyph(q, k.label) + .10) / .20; if (x > 0. && x < 1.) { let h = .035; let g = vec2f(glyph(q + vec2f(h, 0.), k.label) - glyph(q - vec2f(h, 0.), k.label), glyph(q + vec2f(0., h), k.label) - glyph(q - vec2f(0., h), k.label)) / (2. * h); s += DIP * 6. * x * (1. - x) / .20 * g; } }
  return normalize(n - vec3f(s, 0.));
}
var<private> slant: vec4f; var<private> aim: vec2f; var<private> before: f32;      // for the path in hand: what it adds to dirT, the slope towards where it went from the sheet, and its light until then
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(.2126, .7152, .0722)); }
fn surface() -> bool {
  let o = O; let d = Dir; let glow = u.lit >= 0; let nee = !white() && !glow; let g = select(1e6, -o.z / d.z, d.z < 0.); let h = shoot(o, d, g);
  if (h.id < 0 && d.z >= 0.) { if (white()) { E += T; return false; } if (glow) { return false; } let s = seen(o, d); if (s.pdf > 0. && any(s.e > vec3f(0))) { E += T * s.e * select(last / (last + s.pdf), 1., counted); return false; } E += T * room(o, d); return false; }
  let p = o + d * select(h.t, g, h.id < 0); var x: vec3f;
  if (h.id < 0) {
    gloss = false; let m = sheet(p.xy, bounce == 0); if (bounce == 0) { first = vec4f(m.rho, 0.); } var n = m.n; if (dot(n, -d) < .02) { n = normalize(n - d * (.03 + dot(n, d))); } let f = frame(n); let v = into(f, -d); let q = vec3f(p.xy, .004); let a = lure(q, -1);
    if (nee) { let s = toLamp(q); let l = into(f, s.d); if (s.pdf > 0. && l.z > 0.) { let r = sheetF(m, v, l); let e = T * r.f * l.z * s.e / (s.pdf + r.pdf); E += e; if (bounce == 0) { slant = vec4f(lum(e) * s.d.xy / max(s.d.z, .15), 1., lum(e)); } } }
    if (bounce == 0) { before = lum(E); }
    if (a.p > 0. && rnd() < a.p + a.foot) { x = lureDir(a); } else if (m.f0 > 0. && rnd() < .25) { x = out(f, reflect(-v, vndf(v, m.a, rnd2()))); } else { x = out(f, cosine(rnd2())); }
    let l = into(f, x); let r = sheetF(m, v, l); let pdf = (1. - a.p - a.foot) * r.pdf + lurePdf(a, x); if (pdf <= 0. || l.z <= 0. || x.z <= 0.) { return false; } T *= r.f * l.z / pdf; last = pdf; counted = !nee; if (bounce == 0) { aim = x.xy / max(x.z, .2); } Dir = x; O = q; return onward();
  }
  k = pieces[h.id].body; lift = liftOf(h.id); if (h.id == u.lit && bounce > 0) { if (FOOT > 0. && p.z - lift < .90) { E += T * footlight(p, d, p.z - lift); } if (WALL > 0.) { E += T * wallight(p, d, p.z - lift); } } var n = normalAt(p, k, lift); let q0 = own(p.xy, k);
  if (bounce == 0) { first = vec4f(select(glazes[k.glaze].skin.rgb, vec3f(select(.02, .85, glazes[k.glaze].skin.w > .5)), glyph(q0, k.label) < 0. && p.z > lift + 1.6), 1.); if (!white()) { n = settled(n, q0, p.z > lift + 1.6, pieces[h.id].coat); } }
  if (dot(n, -d) < .001) { n = normalize(n - d * (.002 + dot(n, d))); } let f = frame(n); let v = into(f, -d); let rough = select(.18, select(.014, .03, p.z > lift + 1.6 && glyph(q0, k.label) < 0.), bounce == 0); let w = vndf(v, rough, rnd2()); let fr = fres(dot(v, w), ETA); let pr = select(fr, max(fr, .3), bounce == 0);
  if (rnd() < pr) {
    T /= pr; let q = p + n * .004; gloss = true; if (nee) { let s = toLamp(q); let l = into(f, s.d); if (s.pdf > 0. && l.z > 0.) { let hh = normalize(v + l); let D = ggx(hh, rough); E += T * fres(dot(v, hh), ETA) * D / (1. + lam(v, rough) + lam(l, rough)) / (4. * v.z) * s.e / (s.pdf + D / (1. + lam(v, rough)) / (4. * v.z)); } }
    let l = reflect(-v, w); if (l.z <= 0.) { return false; } T *= fr * (1. + lam(v, rough)) / (1. + lam(v, rough) + lam(l, rough)); last = ggx(w, rough) / (1. + lam(v, rough)) / (4. * v.z); counted = !nee; Dir = out(f, l); O = q; return onward();
  }
  T *= (1. - fr) / (1. - pr); let l = refract(-v, w, 1. / ETA); enter(h.id, p - n * .004, normalize(out(f, vec3f(l.xy, min(l.z, -1e-3))))); return true;
}
// Each point of the picture gathers a little from its neighbours, as a lens does, so edges are soft and not stepped.
fn spread(r: vec2f) -> vec2f { let t = select(1. - sqrt(2. - 2. * r), sqrt(2. * r) - 1., r < vec2f(.5)); return mix(r - .5, t, SOFT); }
fn shoot_(px: vec2u, at: vec2i) {
  setLamp(); var c = vec3f(0); var a = vec4f(0); var b = vec4f(0); var m = 0.; let eye = vec3f(u.mid + vec2f(0., LEAN), EYE); var s = 0u; var fresh = true;
  loop {
    if (fresh) { idx = u.n + s; dim = 0u; px0 = hash(px.x + hash(px.y + u.seed)); rng = hash(px0 + idx * 7919u); let xy = u.view + (vec2f(px) + .5 + spread(rnd2())) / u.ppm; first = vec4f(0); slant = vec4f(0); aim = vec2f(0); before = 0.; O = eye; Dir = normalize(vec3f(xy, 0.) - eye); T = vec3f(1); E = vec3f(0); last = 0.; counted = true; gloss = false; bounce = 0; within = -1; fresh = false; }
    var alive = true; if (within < 0) { alive = surface(); } if (alive && within >= 0) { alive = stroll(); }
    if (!alive) { if (all(E < vec3f(1e6)) && all(E >= vec3f(0))) { if (u.lit >= 0) { E *= min(1., SPIKE / max(SPIKE, dot(E, vec3f(.2126, .7152, .0722)))); } c += E; let y = dot(E, vec3f(.2126, .7152, .0722)); m += y * y; } a += first; let away = lum(E) - before; if (away > 0. && away < 1e5) { slant += vec4f(away * aim, 0., 0.); } b += slant; s++; fresh = true; if (s >= u.spp) { break; } }
  }
  let n0 = f32(u.n); let n1 = n0 + f32(u.spp); var old = vec4f(0); var oa = vec4f(0); var om = 0.; if (u.n > 0u) { old = textureLoad(sumT, at); oa = textureLoad(auxT, at); om = textureLoad(momT, at).x; }
  textureStore(sumT, at, vec4f(old.rgb + c, n1)); textureStore(auxT, at, (oa * n0 + a) / n1); textureStore(momT, at, vec4f((om * n0 + m) / n1, 0, 0, 0));
  if (u.lit < 0 && u.lifted < 0) { var ob = vec4f(0); if (u.n > 0u) { ob = textureLoad(dirT, at); } textureStore(dirT, at, (ob * n0 + b) / n1); }
}
// Paper goes tile by tile. Clay takes longer and unevenly, so its pixels are gathered into one list to keep the whole card busy.
@compute @workgroup_size(8, 8) fn paper(@builtin(global_invocation_id) g: vec3u) { if (any(g.xy >= u.size)) { return; } let px = u.org + g.xy; if (textureLoad(maskT, px, 0).x == 0u) { shoot_(px, vec2i(u.dst + g.xy)); } }
@compute @workgroup_size(64) fn clay(@builtin(global_invocation_id) g: vec3u) { if (g.x >= u.size.x) { return; } let v = clayPx[u.size.y + g.x]; let px = vec2u(v & 0xffffu, v >> 16u); let q = vec2i(px) - vec2i(u.org); if (any(q < vec2i(0)) || any(vec2u(q) >= u.box)) { return; } shoot_(px, vec2i(u.dst) + q); }
