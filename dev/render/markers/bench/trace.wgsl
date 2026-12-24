// Face, live. A path tracer for the clay fretboard. Millimetres, x right, y down the sheet, z up.
// Light adds up, so the room and each piece's own lamp are traced apart: lit < 0 traces the room, lit = i traces piece i alone.
// One approximation: light leaving the clay is treated as diffuse, so the lamp can be sampled directly.
struct U { org: vec2u, dst: vec2u, view: vec2f, ppm: f32, lampK: f32, mid: vec2f, pmin: vec2f, psize: vec2f, n: u32, spp: u32, lit: i32, lifted: i32, lift: f32, night: u32, count: u32, mode: u32, seed: u32, power: f32, size: vec2u, box: vec2u };
struct Piece { p: vec2f, shape: u32, glaze: u32, label: u32, seed: f32, tilt: f32, turn: f32 };
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> pieces: array<Piece>;
@group(0) @binding(2) var inkT: texture_2d<f32>;            // the printed sheet, in its own colours on the paper's colour
struct Glaze { skin: vec4f, warm: vec4f, low: vec4f, mat: vec4f, band: vec4f, edge: vec4f };      // mat: roughness, scattering per mm, depth of the clear coat, share of slip (9 = one clay all through). band: a second colour, and 1 for metal. edge: from and to (distance from the outline), the plinth wears the band, spare
              // slip colour and 1 for a pale letter, the lamp inside, the light thrown along the paper
@group(0) @binding(13) var<uniform> glazes: array<Glaze, 32>;
@group(0) @binding(3) var reliefT: texture_2d<f32>;         // one repeating 48 mm square: slope x, slope y, height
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
const PI = 3.14159265; const ETA = 1.52; const KEEP = .908;  const ROOF = 4.4; const FURNACE = 1u; const GLYPH = 8.; const INLAY = .36; override LONGEST: i32 = 1000; override FOOT: f32 = 30.;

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
/*SHAPES*/
fn form(k: Piece) -> Form { return FORMS[(k.shape >> 8u) & 255u]; }
fn foot(k: Piece) -> u32 { return (k.shape >> 16u) & 255u; }
fn corner(e: vec2f, m: f32) -> f32 { return (min(max(e.x, e.y), 0.) + length(max(e, vec2f(0))) - 1.) * m; }
fn own(xy: vec2f, k: Piece) -> vec2f { let q = xy - k.p; return q + k.turn * vec2f(-q.y, q.x); }      // set down by hand, a degree or so off square
fn liftOf(id: i32) -> f32 { return select(0., u.lift, id == u.lifted); }
fn sdf(p: vec3f, k: Piece, lift: f32) -> f32 {
  let q = own(p.xy, k); let zz = p.z - lift + k.tilt * (q.x * cos(k.seed) + q.y * sin(k.seed)); let b = max(length(q) - 6.4, abs(zz - 1.8) - 2.3); if (b > .6) { return b; }
  let f = form(k); let d = outline(q, k.shape); let hand = .009 * sin(q.x * .83 + k.seed) * sin(q.y * .91 + k.seed * 2.7);      // a hand made it
  let g = (d - f.c.y) / f.c.z; let rr = max(0., d + 3.9); let z = zz + select(f.a.w * dot(q, q), f.d.y * rr * rr, f.d.y > 0.) + hand + f.b.x * (1. - smoothstep(f.b.z, f.b.y, d)) + f.c.x * exp(-g * g);
  var s = max(corner(vec2f((d + f.a.y) / f.a.y, (z - (f.a.x - f.a.z)) / f.a.z), min(f.a.y, f.a.z)), corner(vec2f((d + .75) / .75, (.68 - zz - hand) / .65), .65));
  if (f.d.x > 0.) { let t = (d + z - f.a.x + f.d.x) * .7071; let h = saturate(.5 + .5 * (t - s) / .10); s = mix(s, t, h) + .10 * h * (1. - h); }
  if (f.b.w > 0.) { let e = outline(q, foot(k)) - f.c.w; let t = max(corner(vec2f((e + .42) / .42, (zz + hand - (f.b.w - .36)) / .36), .36), corner(vec2f((e + .5) / .5, (.46 - zz - hand) / .44), .44)); let h = saturate(.5 + .5 * (t - s) / .16); s = mix(t, s, h) - .16 * h * (1. - h); }
  return s;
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
  for (var i = 0; i < 180; i++) { if (t >= end) { break; } let p = o + d * t; let id = nearest(p.xy); let k = pieces[id]; let r = distance(p.xy, k.p);
    if (r > 7.6) { t += (r - 6.9) / h; continue; } let s = sdf(p, k, liftOf(id)) * .62; if (s < .0008) { return Hit(t, id); } t += max(s, .0006); }
  return Hit(tmax, -1);
}

// ---- Light ----
// A real room, photographed: Lythwood Room by Greg Zaal, Poly Haven, CC0. tools/room.cjs splits it into daylight and lamplight and cuts out the window.
// The photo was taken mid-room. Its walls are put back at their real distances, so the page can lie on a desk by the window and see the room from there. Metres, a towards the window, b to its right, c up.
const WIN = vec2f(-.652, -.758); const CAM = vec3f(2.74, 1.45, .6105); const RECT = vec3f(.765, .60, 2.28); override DESK: f32 = 0.; override NEAR: f32 = 2.2; override SIDE: f32 = 0.; override SUNK: f32 = 3.; override ROOMK: f32 = .7; override DUSK: f32 = 1.5; override GLIM: f32 = .18;
fn turn(v: vec3f) -> vec3f { return vec3f(dot(v.xy, WIN), dot(v.xy, vec2f(-WIN.y, WIN.x)), v.z); }
fn lodOf(pdf: f32, w: f32) -> f32 { return clamp(.5 * log2(w / max(pdf, 1e-4)), 0., 8.); }      // a wide scatter reads a blurred room, a sharp reflection the sharp one
fn pane(s: vec2f, lod: f32) -> vec3f { return textureSampleLevel(winT, lin, s * .5 + .5, lod).rgb; }
struct Lamp { c: vec3f, a: vec3f, b: vec3f, n: vec3f, e: vec3f, area: f32 };
override WIDE: f32 = 1.5; override SOFT: f32 = 1.; override GRIT: f32 = 1.4; override COOL: f32 = 4.; override ROLL: f32 = 1.; override EVEN: f32 = 1.; override EYE: f32 = 2000.; override LEAN: f32 = 130.; override SPIKE: f32 = 40.;
// WIDE: a wider night lamp, for gentler shadows. SOFT: a lens a little softer than a pixel. GRIT: the deeper tooth dark paper needs before it shows. COOL: evening light from the far side of the room at night, so a glaze has a second, blue edge.
// ROLL: thin curtains at the sides of the day window, so a shadow has no step in it. EVEN: the night lamp as one even disc. EYE, LEAN: where the camera stands, in millimetres. SPIKE: the most one path may bring from a sounding piece.
var<private> L: Lamp;
fn setLamp() {
  let m = vec3f(u.mid, 0.);
  if (u.night == 1u) { let c = m + vec3f(-165, -175, 235) * u.lampK; let n = normalize(m - c); let a = normalize(cross(n, vec3f(0, 1, 0))); let r = 40. * WIDE * u.lampK; L = Lamp(c, a * r, normalize(cross(n, a)) * r, n, vec3f(1., .80, .585) * 116. / (WIDE * WIDE), PI * r * r); }
  else { let hw = RECT.x * 1e3; let hh = (RECT.z - RECT.y) * 500.; L = Lamp(m + vec3f(WIN * NEAR * 1e3 - vec2f(-WIN.y, WIN.x) * SIDE * 1e3, (RECT.y + RECT.z) * 500. - DESK * 1e3), vec3f(-WIN.y, WIN.x, 0.) * hw, vec3f(0, 0, -hh), vec3f(-WIN, 0.), vec3f(SUNK), 4. * hw * hh); }
}
fn lampE(s: vec2f, lod: f32) -> vec3f {
  if (u.night == 1u) { let r = dot(s, s); if (r > 1.) { return vec3f(0); } if (EVEN > 0.) { return L.e * mix(1.25, .75, r); } return L.e * (.55 * mix(1.15, .75, r) + 3.4 * smoothstep(.17, .11, r)); }      // a frosted bulb in a white reflector
  if (ROLL > 0.) { let q = 1. - smoothstep(vec2f(.35), vec2f(1.), abs(s)); let y = dot(pane(s, 6.), vec3f(.2126, .7152, .0722)); return L.e * mix(pane(s, lod), y * vec3f(1.02, .995, .965), .5) * q.x * q.y * vec3f(2.28, 2.27, 2.42); }
  return L.e * pane(s, lod);
}
struct Ray { d: vec3f, e: vec3f, pdf: f32 };
fn toLamp(q: vec3f) -> Ray {            // pdf 0 when something is in the way
  var s = rnd2(); if (u.night == 1u) { let r = sqrt(s.x); let a = 2. * PI * s.y; s = r * vec2f(cos(a), sin(a)); } else { s = s * 2. - 1.; }
  let x = L.c + L.a * s.x + L.b * s.y - q; let l = length(x); let d = x / l; if (shoot(q, d, l).id >= 0) { return Ray(d, vec3f(0), 0.); }
  return Ray(d, lampE(s, 2.), l * l / (max(1e-6, abs(dot(L.n, d))) * L.area));
}
fn seen(o: vec3f, d: vec3f) -> Ray {    // the lamp, found by chance
  let k = dot(d, L.n); let t = dot(L.c - o, L.n) / k; if (t <= 0.) { return Ray(d, vec3f(0), 0.); } let q = o + d * t - L.c; let s = vec2f(dot(q, L.a) / dot(L.a, L.a), dot(q, L.b) / dot(L.b, L.b));
  if (max(abs(s.x), abs(s.y)) > 1.) { return Ray(d, vec3f(0), 0.); } let pdf = t * t / (max(1e-6, abs(k)) * L.area); return Ray(d, lampE(s, lodOf(last * L.area * max(1e-6, abs(k)) / (t * t), 65536.)), pdf);
}
// What a ray that leaves the page meets: the wall it reaches from the desk, looked up in the photograph. Someone leans over the page, and the lamp's shade has a back.
// A black card hung round the lens, as a product photographer would, so the glaze over the letters mirrors black instead of pale ceiling.
override CARD: f32 = 420.; override HOLE: f32 = .12;
fn carded(o: vec3f, d: vec3f) -> f32 { if (CARD <= 0. || d.z < .3) { return 1.; } let p = (o.xy + d.xy * (EYE - o.z) / d.z - u.mid - vec2f(0., LEAN)) * 1000. / EYE; return mix(HOLE, 1., smoothstep(CARD * .8, CARD * 1.2, length(p))); }
fn room(o: vec3f, d: vec3f) -> vec3f { return carded(o, d) * bare(o, d); }
fn bare(o: vec3f, d: vec3f) -> vec3f {
  let night = u.night == 1u; let p = vec3f(CAM.x - NEAR, SIDE, DESK - CAM.y) + turn(o - vec3f(u.mid, 0.)) * .001; let r = turn(d) + vec3f(1e-6); let w = (select(vec3f(-3.6, -2.5, -1.45), vec3f(2.74, 2.15, 1.62), r > vec3f(0)) - p) / r; let t = min(w.x, min(w.y, w.z)); let x = p + r * t;
  var cool = vec3f(0); let who = 1. - .6 * smoothstep(.80, .93, dot(d, normalize(vec3f(.12, .80, .60))));
  if (night) { let k = dot(d, L.n); cool = COOL * vec3f(.31, .43, .59) * smoothstep(.93, .985, dot(d, normalize(vec3f(.80, .30, .52)))); let g = dot(L.c - o, L.n) / k; if (g > 0.) { let q = o + d * g - L.c; let c = dot(q, q) / dot(L.a, L.a); if (c < 1.45) { return vec3f(.020, .015, .011); } } }
  if (t == w.x && r.x > 0.) { let s = vec2f(x.y / RECT.x, (RECT.z + RECT.y - 2. * (x.z + CAM.y)) / (RECT.z - RECT.y)); if (max(abs(s.x), abs(s.y)) < 1.) { return select(vec3f(0), pane(s, lodOf(last, 40000.)) * vec3f(.046, .062, .100) * DUSK, night); } }
  return textureSampleLevel(envT, tri, vec2f(CAM.z + atan2(x.y, x.x) / (2. * PI), acos(clamp(x.z / length(x), -1., 1.)) / PI), lodOf(last, 41700.)).rgb * who * select(ROOMK, GLIM, night) + cool;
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
fn stock() -> vec3f { return select(vec3f(.648, .604, .540), vec3f(.0200, .0184, .0170), u.night == 1u); }
fn inkAt(xy: vec2f) -> vec3f { return textureSampleLevel(inkT, lin, (xy - u.pmin) / u.psize, 0.).xyz; }
override BITE: f32 = .045; override TOOTH: f32 = 1.; override WAVE: f32 = 1.3; override MOT: f32 = .08;
fn printed(xy: vec2f, tone: f32, full: f32) -> vec4f {   // colour, coverage
  let c = inkAt(xy); let s = stock(); let l = dot(c, vec3f(.2126, .7152, .0722)); let ls = dot(s, vec3f(.2126, .7152, .0722)); let k = saturate(select(1. - l / ls, (l - ls) / .30, u.night == 1u) * 1.04 - .02); return vec4f(select(c * tone, mix(s * tone, c, full), k > .02), k * full);      // under .02 it is bare paper or a tint, which has the sheet's own mottling
}
fn far() -> f32 { return 1. + 1.2 * saturate((12.7 - u.ppm) / 4.); }   // seen from further off the grain averages away, so it is raised a little to stay paper
fn sheet(xy: vec2f, first: bool) -> Sheet {
  if ((u.mode & FURNACE) != 0u) { return Sheet(vec3f(1), 0., 1., vec3f(0, 0, 1)); }
  if (!first) { let k = printed(xy, 1., 1.); return Sheet(k.rgb, .016, .45, vec3f(0, 0, 1)); }
  let r = textureSampleLevel(reliefT, rep, xy / 48., 0.).xyz; let tone = 1. + .016 * noise(xy * .30, 11u) + .020 * r.z;
  let j = -.075 * log(1. - rnd()); let a = 2. * PI * rnd(); let s = xy + .010 * vec2f(noise(xy * 4.3, 3u), noise(xy * 4.3, 5u)); let full = 1. - MOT * smoothstep(-.1, .9, noise(xy * 4.1, 7u) * .6 - .35 * r.z);      // ink creeps along the fibres and skips the high ones
  let k = printed(s, tone, full); let e = printed(s + j * vec2f(cos(a), sin(a)), tone, full);         // light goes in through one spot of ink and comes out through another
  let h = vec2f(.05, 0.); let g = vec2f(printed(s + h.xy, 1., 1.).w - printed(s - h.xy, 1., 1.).w, printed(s + h.yx, 1., 1.).w - printed(s - h.yx, 1., 1.).w) / .1;    // the press leaves a shallow bite
  let c = saturate(k.w); return Sheet(sqrt(k.rgb * e.rgb), mix(.016, .040, c), mix(.45, .30, c), normalize(vec3f(-r.xy * TOOTH * far() * select(1., GRIT, u.night == 1u) * mix(1., .55, c) + g * BITE, 1.)));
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
// While tracing a piece's lamp, everything near it looks towards it part of the time.
struct Lure { axis: vec3f, cm: f32, p: f32 };
fn lure(q: vec3f, me: i32) -> Lure { if (u.lit < 0 || me == u.lit) { return Lure(vec3f(0, 0, 1), 2., 0.); } let x = vec3f(pieces[u.lit].p, 1.4) - q; let l = length(x); if (l < 5.1) { return Lure(vec3f(0, 0, 1), 2., 0.); } return Lure(x / l, sqrt(1. - 25. / (l * l)), .7); }
fn lurePdf(a: Lure, d: vec3f) -> f32 { return select(0., a.p / (2. * PI * (1. - a.cm)), dot(d, a.axis) > a.cm); }
fn lureDir(a: Lure) -> vec3f { let z = 1. - rnd() * (1. - a.cm); let r = sqrt(saturate(1. - z * z)); let t = 2. * PI * rnd(); return out(frame(a.axis), vec3f(r * cos(t), r * sin(t), z)); }

// ---- Clay ----
fn pig(seenC: vec3f, ss: f32) -> vec3f { let r = clamp(seenC / (.384 + .6 * seenC), vec3f(.004), vec3f(.985)); return min(ss * .1875 * (1. - r) * (1. - r) / r, vec3f(9.5)); }
// glazes[].low is a narrow slot of light under each piece's overhang. It shines along the paper to the neighbours, in the piece's own colour, and the overhang hides it from above. It tilts up a little, towards the pieces rather than the paper.
struct Med { ss: f32, sa: vec3f };
override KILN: f32 = .035;
fn kiln(k: Piece) -> vec3f { let a = sin(k.seed * 78.233); let b = sin(k.seed * 37.719 + 1.3); return 1. + KILN * vec3f(a, .85 * a + .15 * b, .5 * a - .6 * b); }      // no two pieces come out of the kiln quite the same colour
override BREAK: f32 = .60; override POOL: f32 = .28;
fn thickness(q: vec2f, d: f32, z: f32, s: f32, H: f32) -> f32 {      // the coloured slip thins towards the rim, breaks over the shoulder where the paler clay shows through, gathers below it, and is wiped off the foot
  let e = (d + .62) / .36; let over = exp(-e * e) * smoothstep(H - 1.05, H - .55, z); let g = (z - 1.25) / .42; return mix(.30, .62, smoothstep(.1, 1.5, -d)) * mix(.15, 1., smoothstep(.35, 1.05, z)) * (1. - BREAK * over + .25 * exp(-g * g)) * (1. + POOL * noise(q * .62 + s * 5., 77u)); }
// The coat is tinted glass, warm.w strong. It lies deeper on the face and in the hollow above the foot, and runs thin over the shoulder, so the colour deepens and breaks as a real glaze does.
fn coatAt(q: vec2f, z: f32, k: Piece, H: f32) -> f32 { let g = glazes[k.glaze]; if (g.warm.w <= 0.) { return g.mat.z; } let d = outline(q, k.shape); let e = (d + .62) / .40; let over = exp(-e * e) * smoothstep(H - 1.05, H - .45, z); let p = (z - 1.05) / .50; return g.mat.z * (1. - .62 * over + .55 * exp(-p * p) * step(d, .6)) * (1. + .22 * noise(q * .55 + k.seed * 3., 53u)); }
fn glass(g: Glaze) -> vec3f { let m = max(g.skin.r, max(g.skin.g, g.skin.b)); return min(-log(g.skin.rgb / m) * g.warm.w, vec3f(6.)); }
fn floor_(f: Form) -> f32 { return f.a.x - f.b.x - .06 - f.d.y * 6.; }      // the lowest the middle of the face can be
fn banded(q: vec2f, z: f32, k: Piece, f: Form) -> bool { let g = glazes[k.glaze]; let d = outline(q, k.shape); return (g.edge.z > .5 && f.b.w > 0. && z < f.b.w + .10 && d > -.25) || (d > g.edge.x && d < g.edge.y && z > f.b.w + .10); }
fn inside(o: vec3f, k: Piece, depth: f32, lift: f32, sa: vec3f) -> Med {
  let g = glazes[k.glaze]; let ss = g.mat.y; if ((u.mode & FURNACE) != 0u) { return Med(7., vec3f(0)); } let core = Med(ss, vec3f(.004, .007, .014) * ss / 7.); let solid = g.mat.w > 8.; if (depth > .95 && !solid) { return core; } let q = own(o.xy, k); let z = o.z - lift; let f = form(k);
  if (z > floor_(f) - INLAY - .16 && depth < INLAY && glyph(q, k.label) < 0.) { if (g.skin.w > .5) { return Med(9., vec3f(.02, .025, .04)); } return Med(.5, vec3f(22., 22.4, 22.8)); }
  if (depth < g.mat.z * 1.9 && depth < coatAt(q, z, k, f.a.x)) { return Med(0., select(vec3f(0), glass(g), g.warm.w > 0.)); } if (g.edge.x < g.edge.y || g.edge.z > .5) { if (depth < .62 && banded(q, z, k, f)) { return Med(7., sb); } }
  if (solid) { return Med(ss, sa); } if (depth > thickness(q, outline(q, k.shape), z, k.seed, f.a.x) * g.mat.w) { return core; } return Med(7., sa);
}
// One path, held so that it can pause: some paths walk ten steps through the clay and some a thousand, and a lane that finishes early starts the next one.
var<private> T: vec3f; var<private> E: vec3f; var<private> first: vec4f; var<private> O: vec3f; var<private> Dir: vec3f; var<private> last: f32; var<private> counted: bool; var<private> bounce: i32;
var<private> within: i32; var<private> k: Piece; var<private> lift: f32; var<private> deep: f32; var<private> steps: i32; var<private> sa: vec3f; var<private> sb: vec3f; var<private> thin: f32; var<private> dense: f32;
override LANT: f32 = 1.5; override OFFS: f32 = .9; override LIP: f32 = -1.5;      // low.w above 0 makes the lamp a lantern: brightest in the middle (LANT), low.w at the rim, set OFFS mm away from the room's light, so a lit piece stays round and its highlight lies on its darker side
  override HEART: f32 = .42;      // how much of a ring lamp's light still comes from the middle
  override CORE: f32 = 1.; override REACH: f32 = 1.; override RIM: f32 = -.6;
fn white() -> bool { return (u.mode & FURNACE) != 0u; }
fn onward() -> bool { bounce++; if (bounce >= select(40, 9, u.lit >= 0)) { return false; } if (bounce > select(4, 1, u.lit >= 0) && !white()) { let q = min(.95, max(T.x, max(T.y, T.z)) * select(1., 2., u.lit >= 0)); if (rnd() > q) { return false; } T /= q; } return true; }
fn enter(id: i32, o: vec3f, d: vec3f) { within = id; O = o; Dir = d; steps = 0; let g = glazes[k.glaze]; sa = pig(min(g.skin.rgb * kiln(k), vec3f(.95)), select(7., g.mat.y, g.mat.w > 8.)); sb = pig(g.band.rgb, 7.); dense = 7.02 + max(max(sa.x, max(sa.y, sa.z)), max(sb.x, max(sb.y, sb.z))); thin = g.mat.y + .02 + select(0., max(sa.x, max(sa.y, sa.z)), g.mat.w > 8.); deep = -sdf(o, k, lift); }
fn leave(p: vec3f, n: vec3f) -> bool {
  let id = within; within = -1; O = p + n * .004; let f = frame(n); let a = lure(O, id); var x: vec3f; let nee = u.lit < 0 && !white();
  if (nee) { let s = toLamp(O); let c = dot(s.d, n); if (s.pdf > 0. && c > 0.) { E += T * (1. - fres(c, ETA)) / KEEP * c / PI * s.e / (s.pdf + c / PI); } }
  if (a.p > 0. && rnd() < a.p) { x = lureDir(a); } else { x = out(f, cosine(rnd2())); } let c = dot(x, n); if (c <= 0.) { return false; }
  let pdf = (1. - a.p) * c / PI + lurePdf(a, x); T *= (1. - fres(c, ETA)) / KEEP * (c / PI) / pdf; last = pdf; counted = !nee; Dir = x; return onward();
}
fn stroll() -> bool {
  let zl = lift + floor_(form(k)) - INLAY - .18; let lit = within == u.lit; let w = glazes[k.glaze].warm.rgb * u.power;
  for (var i = 0; i < 20; i++) {
    steps++; if (steps > LONGEST) { var p = O; for (var j = 0; j < 4; j++) { p += normalAt(p, k, lift) * max(0., -sdf(p, k, lift) - .0005); } return leave(p, normalAt(p, k, lift)); }   // lost in the middle: out through the nearest side
    var m = max(dense, 23.4); var cap = 1e9;                              // how dense the clay can be here, and how far that holds
    if (deep > .98) { m = thin; cap = (deep - .95) * .74 + .02; } else if (O.z < zl) { m = dense; if (Dir.z > 0.) { cap = (zl - O.z) / Dir.z + 1e-4; } } else { let e = glyph(own(O.xy, k), k.label); if (e > .06) { m = dense; cap = e - .02; } }
    let free = -log(1. - rnd()) / m; let hop = free > cap; let s = min(free, cap); let b = O + Dir * s; let next = -sdf(b, k, lift);
    if (next <= 0.) {
      var lo = 0.; var hi = s; for (var j = 0; j < 10; j++) { let c = .5 * (lo + hi); if (sdf(O + Dir * c, k, lift) < 0.) { lo = c; } else { hi = c; } }
      let p = O + Dir * lo; let n = normalAt(p, k, lift); if (rnd() < fres(max(1e-3, dot(Dir, n)), 1. / ETA)) { Dir = normalize(Dir - 2. * dot(Dir, n) * n); O = p - n * .002; deep = 0.; continue; } return leave(p, n);
    }
    if (lit) { let c = O + Dir * s * rnd(); let z = c.z - lift; let e = outline(c.xy - k.p, k.shape); let deepest = glazes[k.glaze].low.w; if (deepest > 0. && z > .35 && z < form(k).a.x - .8) { E += T * w * s * smoothstep(-.30, -1.25, e) * mix(deepest, LANT, smoothstep(LIP, -4., outline(c.xy - k.p - OFFS * vec2f(.62, .78), k.shape))); } else if (deepest <= 0. && z > .35 && z < form(k).a.x - .8) { let y = (e + 1.05) / .55; E += T * w * s * (mix(1., HEART, step(1e-3, glazes[k.glaze].edge.w)) * smoothstep(-.7, -1.5, e) * mix(1., 2.6 * smoothstep(RIM, -4., e), CORE) + glazes[k.glaze].edge.w * exp(-y * y)); } }
    O = b; deep = next; if (hop) { continue; } let c = inside(O, k, deep, lift, sa); if (rnd() < c.ss / m) { Dir = ball(); } else { T *= saturate((m - c.ss - c.sa) / max(1e-6, m - c.ss)); }
    if (steps > 10) { let q = max(T.x, max(T.y, T.z)); if (q < .3) { let r = max(q, .03); if (rnd() > r) { return false; } T /= r; } }
  }
  return true;
}
// How the paper's own slope should take the main light. The filter divides this out before it smooths and puts it back after, so the paper's tooth is there from the first picture.
override AIM: f32 = -1.;
fn tooth(n: vec3f, p: vec3f) -> f32 { if (u.lit >= 0 || white()) { return 1.; } let d = normalize(L.c - p); return clamp(1. + select(select(.55, .90, u.night == 1u), AIM, AIM >= 0.) * (dot(n, d) / d.z - 1.), .35, 2.); }
fn surface() -> bool {
  let o = O; let d = Dir; let glow = u.lit >= 0; let nee = !white() && !glow; let g = select(1e6, -o.z / d.z, d.z < 0.); let h = shoot(o, d, g);
  if (h.id < 0 && d.z >= 0.) { if (white()) { E += T; return false; } if (glow) { return false; } let s = seen(o, d); if (s.pdf > 0. && any(s.e > vec3f(0))) { E += T * s.e * select(last / (last + s.pdf), 1., counted); return false; } E += T * room(o, d); return false; }
  let p = o + d * select(h.t, g, h.id < 0); var x: vec3f;
  if (h.id < 0) {
    let m = sheet(p.xy, bounce == 0); if (bounce == 0) { first = vec4f(m.rho * tooth(m.n, p), 0.); } var n = m.n; if (dot(n, -d) < .02) { n = normalize(n - d * (.03 + dot(n, d))); } let f = frame(n); let v = into(f, -d); let q = vec3f(p.xy, .004); let a = lure(q, -1);
    if (nee) { let s = toLamp(q); let l = into(f, s.d); if (s.pdf > 0. && l.z > 0.) { let r = sheetF(m, v, l); E += T * r.f * l.z * s.e / (s.pdf + r.pdf); } }
    if (a.p > 0. && rnd() < a.p) { x = lureDir(a); } else if (m.f0 > 0. && rnd() < .25) { x = out(f, reflect(-v, vndf(v, m.a, rnd2()))); } else { x = out(f, cosine(rnd2())); }
    let l = into(f, x); let r = sheetF(m, v, l); let pdf = (1. - a.p) * r.pdf + lurePdf(a, x); if (pdf <= 0. || l.z <= 0. || x.z <= 0.) { return false; } T *= r.f * l.z / pdf; last = pdf; counted = !nee; Dir = x; O = q; return onward();
  }
  k = pieces[h.id]; lift = liftOf(h.id); if (h.id == u.lit && p.z - lift < .70) { let night = u.night == 1u; let a = d.z / select(.34, select(.09, .22, night), d.z > 0.); E += T * glazes[k.glaze].low.rgb * REACH * FOOT * select(7.2, 6., night) * exp(-a * a); } var n = normalAt(p, k, lift); let q0 = own(p.xy, k);
  if (bounce == 0) { first = vec4f(select(select(glazes[k.glaze].skin.rgb, glazes[k.glaze].band.rgb, banded(q0, p.z - lift, k, form(k))), vec3f(select(.02, .85, glazes[k.glaze].skin.w > .5)), glyph(q0, k.label) < 0. && p.z > lift + .9), 1.); if (!white()) { let e = .15; let w = q0 * 1.15 + k.seed * 9.; let c = noise(w, 31u); let y = w * 3.1; let c2 = noise(y, 37u); n = normalize(n + WAVE * (.013 * vec3f(noise(w + vec2f(e, 0.), 31u) - c, noise(w + vec2f(0., e), 31u) - c, 0.) + .0032 * vec3f(noise(y + vec2f(e, 0.), 37u) - c2, noise(y + vec2f(0., e), 37u) - c2, 0.)) / e); } }   // the glaze settled unevenly as it cooled
  if (dot(n, -d) < .001) { n = normalize(n - d * (.002 + dot(n, d))); } let f = frame(n); let v = into(f, -d); let shine = select(glazes[k.glaze].mat.x, .03, p.z > lift + .9 && glyph(q0, k.label) < 0.); let rough = select(max(.18, shine), shine, bounce == 0);
  if (glazes[k.glaze].band.w > .5 && banded(q0, p.z - lift, k, form(k))) {      // a metal rim or foot: brushed a little, no light inside
    let a = .17; let w = vndf(v, a, rnd2()); let c0 = glazes[k.glaze].band.rgb; let q = p + n * .004; if (nee) { let s = toLamp(q); let l = into(f, s.d); if (s.pdf > 0. && l.z > 0.) { let hh = normalize(v + l); let D = ggx(hh, a); E += T * (c0 + (1. - c0) * pow(1. - dot(v, hh), 5.)) * D / (1. + lam(v, a) + lam(l, a)) / (4. * v.z) * s.e / (s.pdf + D / (1. + lam(v, a)) / (4. * v.z)); } }
    let l = reflect(-v, w); if (l.z <= 0.) { return false; } T *= (c0 + (1. - c0) * pow(1. - dot(v, w), 5.)) * (1. + lam(v, a)) / (1. + lam(v, a) + lam(l, a)); last = ggx(w, a) / (1. + lam(v, a)) / (4. * v.z); counted = !nee; Dir = out(f, l); O = q; return onward();
  }
   let w = vndf(v, rough, rnd2()); let fr = fres(dot(v, w), ETA); let pr = select(fr, max(fr, .3), bounce == 0);
  if (rnd() < pr) {
    T /= pr; let q = p + n * .004; if (nee) { let s = toLamp(q); let l = into(f, s.d); if (s.pdf > 0. && l.z > 0.) { let hh = normalize(v + l); let D = ggx(hh, rough); E += T * fres(dot(v, hh), ETA) * D / (1. + lam(v, rough) + lam(l, rough)) / (4. * v.z) * s.e / (s.pdf + D / (1. + lam(v, rough)) / (4. * v.z)); } }
    let l = reflect(-v, w); if (l.z <= 0.) { return false; } T *= fr * (1. + lam(v, rough)) / (1. + lam(v, rough) + lam(l, rough)); last = ggx(w, rough) / (1. + lam(v, rough)) / (4. * v.z); counted = !nee; Dir = out(f, l); O = q; return onward();
  }
  T *= (1. - fr) / (1. - pr); let l = refract(-v, w, 1. / ETA); enter(h.id, p - n * .004, normalize(out(f, vec3f(l.xy, min(l.z, -1e-3))))); return true;
}
// Each point of the picture gathers a little from its neighbours, as a lens does, so edges are soft and not stepped.
fn spread(r: vec2f) -> vec2f { let t = select(1. - sqrt(2. - 2. * r), sqrt(2. * r) - 1., r < vec2f(.5)); return mix(r - .5, t, SOFT); }
fn shoot_(px: vec2u, at: vec2i) {
  setLamp(); var c = vec3f(0); var a = vec4f(0); var m = 0.; let eye = vec3f(u.mid + vec2f(0., LEAN), EYE); var s = 0u; var fresh = true;
  loop {
    if (fresh) { idx = u.n + s; dim = 0u; px0 = hash(px.x + hash(px.y + u.seed)); rng = hash(px0 + idx * 7919u); let xy = u.view + (vec2f(px) + .5 + spread(rnd2())) / u.ppm; first = vec4f(0); O = eye; Dir = normalize(vec3f(xy, 0.) - eye); T = vec3f(1); E = vec3f(0); last = 0.; counted = true; bounce = 0; within = -1; fresh = false; }
    var alive = true; if (within < 0) { alive = surface(); } if (alive && within >= 0) { alive = stroll(); }
    if (!alive) { if (all(E < vec3f(1e6)) && all(E >= vec3f(0))) { if (u.lit >= 0) { E *= min(1., SPIKE / max(SPIKE, dot(E, vec3f(.2126, .7152, .0722)))); } c += E; let y = dot(E, vec3f(.2126, .7152, .0722)); m += y * y; } a += first; s++; fresh = true; if (s >= u.spp) { break; } }
  }
  let n0 = f32(u.n); let n1 = n0 + f32(u.spp); var old = vec4f(0); var oa = vec4f(0); var om = 0.; if (u.n > 0u) { old = textureLoad(sumT, at); oa = textureLoad(auxT, at); om = textureLoad(momT, at).x; }
  textureStore(sumT, at, vec4f(old.rgb + c, n1)); textureStore(auxT, at, (oa * n0 + a) / n1); textureStore(momT, at, vec4f((om * n0 + m) / n1, 0, 0, 0));
}
// Paper goes tile by tile. Clay takes longer and unevenly, so its pixels are gathered into one list to keep the whole card busy.
@compute @workgroup_size(8, 8) fn paper(@builtin(global_invocation_id) g: vec3u) { if (any(g.xy >= u.size)) { return; } let px = u.org + g.xy; if (textureLoad(maskT, px, 0).x == 0u) { shoot_(px, vec2i(u.dst + g.xy)); } }
@compute @workgroup_size(64) fn clay(@builtin(global_invocation_id) g: vec3u) { if (g.x >= u.size.x) { return; } let v = clayPx[u.size.y + g.x]; let px = vec2u(v & 0xffffu, v >> 16u); let q = vec2i(px) - vec2i(u.org); if (any(q < vec2i(0)) || any(vec2u(q) >= u.box)) { return; } shoot_(px, vec2i(u.dst) + q); }
