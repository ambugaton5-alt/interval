// The pieces as solids, in millimetres: their outline, how they were made, and how far any point is from their skin. trace.wgsl walks light through them, lamp.wgsl throws their shadows, so both see exactly the same clay.
const PI = 3.14159265; const ETA = 1.52; const TOP = 2.85; const CUT = .14; const ROOF = 3.8;      // TOP: height. CUT: a hair-wide flat round the top edge. ROOF: nothing stands higher, even lifted
// One piece and what is its own, worked out in kiln.js: how it leans and is turned, how heavily it was dipped (coat, pool, breaks), its shoulder and face, how far its outline is out of round, the slow wave in its glaze, its shade, and which part of the clouds it looks at.
struct Piece { p: vec2f, shape: u32, glaze: u32, label: u32, turn: f32, tilt: vec2f, size: f32, lens: f32, rx: f32, rz: f32, out: vec4f, wave: vec4f };
struct Coat { coat: f32, pool: f32, breaks: f32, seed: f32, tone: vec4f, at: vec4f };
struct Whole { body: Piece, coat: Coat };
fn outline(q: vec2f, shape: u32) -> f32 {
  if (shape == 0u) { return length(q) - 4.05; }
  if (shape == 3u) { var a = abs(vec3f(q.y, q.x * .8660254 + q.y * .5, q.x * .8660254 - q.y * .5)); let m = max(a.x, max(a.y, a.z)) + 1e-5; a /= m; a *= a; a *= a; a *= a; a *= a; return m * pow(a.x + a.y + a.z, .0625) - 3.86; }
  var a = abs(q); if (shape == 2u) { a = abs(vec2f(q.x + q.y, q.x - q.y)) * .70710678; } let m = max(a.x, a.y) + 1e-5; a /= m; a *= a; a = a * a * a; return m * pow(a.x + a.y, .16666667) - 3.70;
}
// A shape made by hand is out of true in two slow ways, twofold and threefold round the middle. One set of four numbers bends the outline (out), another the surface (wave): molten glaze pulls every shorter ripple flat.
fn slow(q: vec2f, r2: f32) -> vec4f { let a = q * q; return vec4f(a.x - a.y, 2. * q.x * q.y, .25 * q.x * (a.x - 3. * a.y), .25 * q.y * (3. * a.x - a.y)) / (r2 + 2.); }
fn corner(e: vec2f, m: f32) -> f32 { return (min(max(e.x, e.y), 0.) + length(max(e, vec2f(0))) - 1.) * m; }
fn own(xy: vec2f, k: Piece) -> vec2f { let q = xy - k.p; return q + k.turn * vec2f(-q.y, q.x); }      // set down by hand, a degree or so off square
fn sdf(p: vec3f, k: Piece, lift: f32) -> f32 {
  let q = own(p.xy, k); let zz = p.z - lift + dot(k.tilt, q); let r2 = dot(q, q); let b = max(sqrt(r2) - 5.3, abs(zz - 1.5) - 2.); if (b > .6) { return b; }
  let H = slow(q, r2); let d = outline(q, k.shape) + k.size + dot(k.out, H); let hand = dot(k.wave, H); let rr = max(0., d + 3.9); let z = zz + k.lens * rr * rr + hand;
  let s = max(corner(vec2f((d + k.rx) / k.rx, (z - (TOP - k.rz)) / k.rz), k.rz), corner(vec2f((d + .75) / .75, (.68 - zz - hand) / .65), .65)); let c = (d + z - TOP + CUT) * .7071; let h = saturate(.5 + .5 * (c - s) / .10); return mix(s, c, h) + .10 * h * (1. - h);
}
fn normalAt(p: vec3f, k: Piece, l: f32) -> vec3f { let h = .006; let a = vec3f(1, -1, -1); let b = vec3f(-1, -1, 1); let c = vec3f(-1, 1, -1); let d = vec3f(1);
  return normalize(a * sdf(p + a * h, k, l) + b * sdf(p + b * h, k, l) + c * sdf(p + c * h, k, l) + d * sdf(p + d * h, k, l)); }
// Along a straight line until it meets clay. Whoever uses this file says which piece is nearest (nearest), what it is (bodyOf) and how far it is lifted (liftOf).
struct Hit { t: f32, id: i32 };
fn shoot(o: vec3f, d: vec3f, tmax: f32) -> Hit {
  var t = 0.; if (o.z > ROOF) { if (d.z >= 0.) { return Hit(tmax, -1); } t = (ROOF - o.z) / d.z; }
  var end = tmax; if (d.z > 0.) { end = min(tmax, (ROOF - o.z) / d.z); } else if (d.z < 0.) { end = min(tmax, -o.z / d.z); }
  let h = max(length(d.xy), 1e-4);
  for (var i = 0; i < 180; i++) { if (t >= end) { break; } let p = o + d * t; let id = nearest(p.xy); let r = distance(p.xy, bodyOf(id).p);
    if (r > 7.) { t += (r - 6.2) / h; continue; } let k = bodyOf(id); let s = sdf(p, k, liftOf(id)) * .76; if (s < .0008) { return Hit(t, id); } t += max(s, .0006); }
  return Hit(tmax, -1);
}

// ---- The glaze ----  Its colours, how thick it lies, and the small unevenness of its surface. Whoever uses this file also says what glyph(q, label) and cloud(q, coat) are.
struct Glaze { skin: vec4f, warm: vec4f, low: vec4f, heart: vec4f };         // slip colour and 1 for a pale letter; the lamp inside and how strongly the glass over the slip is tinted; the light thrown along the paper and how much of the lamp still reaches the rim
override THIN: f32 = .36;
// The one line round the top where glaze runs thin and the body shows.
fn crest(d: f32, z: f32) -> f32 { let e = (d + .62) / THIN; return exp(-e * e) * smoothstep(TOP - 1.05, TOP - .50, z); }
override SHELL: f32 = .34; override DEEP: f32 = 1.; override CLAYS: f32 = 12.; override OFF: f32 = .38; override SETTLE: f32 = .22;
fn shell(d: f32, z: f32, s: Coat, run: f32) -> f32 { let g = (z - .75) / .45; return SHELL * (1. - OFF * s.breaks * crest(d, z) + SETTLE * s.pool * exp(-g * g) * step(d, .6)) * (1. + .05 * run); }
fn tinted(g: Glaze) -> vec3f { return min(-log(max(g.skin.rgb, vec3f(.004))) * DEEP / .95, vec3f(7.)); }
// The letter lies under the glaze, which sank a little along its edge as it cooled: a slope a hair wide that catches the window on one side.
override DIP: f32 = .045; override FINE: f32 = 1.;
fn settled(n: vec3f, q: vec2f, top: bool, own_: Coat, label: u32) -> vec3f {
  let c = cloud(q, own_); var s = vec2f(0.); if (FINE > 0.) { let h = .06; s = FINE * .0022 * (vec2f(cloud(q + vec2f(h, 0.), own_).w, cloud(q + vec2f(0., h), own_).w) - c.w) / h; }
  if (top && DIP > 0.) { let x = (glyph(q, label) + .10) / .20; if (x > 0. && x < 1.) { let h = .035; let g = vec2f(glyph(q + vec2f(h, 0.), label) - glyph(q - vec2f(h, 0.), label), glyph(q + vec2f(0., h), label) - glyph(q - vec2f(0., h), label)) / (2. * h); s += DIP * 6. * x * (1. - x) / .20 * g; } }
  return normalize(n - vec3f(s, 0.));
}
