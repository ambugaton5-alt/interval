// What the study lamp gives each point of the picture, worked out and not traced, so that it can move. Drawn into its own layer, once for every place the lamp hangs, and added to the room by strength (fsRoom in show.wgsl). shape.wgsl and lamp.wgsl stand before this file.
// The light that would arrive with nothing in the way is known exactly. How much of the disc the clay hides is found by looking at a few fixed spots on it past the very same solids the tracer uses. The two are multiplied, as Heitz, Hill and McGuire showed in 2018 that they may be: what is hidden is weighed by the light it hides.
struct Study { view: vec2f, ppm: f32, rays: f32, pmin: vec2f, psize: vec2f, mid: vec2f, lifted: f32, lift: f32, stock: vec4f /* bare paper; how many looks a pixel of clay gets */, desk: Desk };
@group(1) @binding(0) var<uniform> st: Study;
@group(1) @binding(1) var<storage, read> solids: array<Whole>;
@group(1) @binding(2) var nearS: texture_2d<u32>;
@group(1) @binding(3) var firstS: texture_2d<f32>;
@group(1) @binding(4) var<uniform> glazeS: array<Glaze, 12>;
@group(1) @binding(5) var cloudS: texture_2d<f32>;
@group(1) @binding(6) var glyphS: texture_2d_array<f32>;
@group(1) @binding(7) var linS: sampler;
@group(1) @binding(8) var repS: sampler;
fn cloud(q: vec2f, k: Coat) -> vec4f { let v = textureSampleLevel(cloudS, repS, q / 12. + k.at.xy, 0.); return vec4f(clamp((v.xy - .5) * 6., vec2f(-2.), vec2f(2.)), v.z, (v.w - .5) * 6.); }
fn glyph(q: vec2f, label: u32) -> f32 { return textureSampleLevel(glyphS, linS, q / 8. + .5, label, 0.).x; }
fn bodyOf(id: i32) -> Piece { return solids[id].body; }
fn liftOf(id: i32) -> f32 { return select(0., st.lift, f32(id) == st.lifted); }
fn nearTwo(p: vec2f) -> vec2i { let c = clamp(vec2i(floor(p - st.pmin)), vec2i(0), vec2i(st.psize) - 1); let v = textureLoad(nearS, c, 0).x; return vec2i(i32(v & 0xffffu), i32(v >> 16u)); }
fn nearest(p: vec2f) -> i32 { return nearTwo(p).x; }
fn bit(i: i32, n: i32) -> vec2f { let a = 2.3999632 * f32(i) + .5; return st.desk.at.xy + st.desk.at.w * sqrt((f32(i) + .5) / f32(n)) * vec2f(cos(a), sin(a)); }      // evenly strewn spots on the disc
// How much of the disc shows through the shade's opening from here, and how far aside the middle of that part lies. The disc is cut into eight strips, and each strip is measured against the opening as it is, round corners and all.
struct Part { share: f32, aside: vec2f };
fn part(o: vec3f) -> Part {
  let p = o.xy + (o.xy - st.desk.at.xy) * o.z / (st.desk.at.z - o.z); let r = st.desk.at.w * st.desk.shade.y; let m = mouth(st.desk, p); if (m <= -r) { return Part(1., vec2f(0.)); } if (m >= r) { return Part(0., vec2f(0.)); }
  let q = p - st.desk.pool.xy; let C = st.desk.shade.z; let S = st.desk.shade.w; let u = q.x * C + q.y * S; let v = q.y * C - q.x * S; let k = st.desk.shade.x; var a = 0.; var c = vec2f(0.);
  // The strips share out what the opening leaves of the disc from side to side, so that they narrow at its edge and none is ever switched off whole. That would show as steps.
  let t0 = asin(clamp((-st.desk.pool.z - u) / r, -1., 1.)); let t1 = asin(clamp((st.desk.pool.z - u) / r, -1., 1.)); let wide = (t1 - t0) / 8.;
  for (var i = 0; i < 8; i++) { let t = t0 + (f32(i) + .5) * wide; let x = u + r * sin(t); let reach = r * cos(t); let over = max(abs(x) - st.desk.pool.z + k, 0.); let top = st.desk.pool.w - k + sqrt(max(k * k - over * over, 0.)); let lo = max(v - reach, -top); let hi = min(v + reach, top); let g = max(hi - lo, 0.) * cos(t); a += g; c += g * vec2f(x - u, (lo + hi) * .5 - v); }
  if (a < 1e-5) { return Part(0., vec2f(0.)); } c /= a * st.desk.shade.y; return Part(a * wide / (PI * r), vec2f(c.x * C - c.y * S, c.x * S + c.y * C));
}
fn through(o: vec3f) -> f32 { return part(o).share; }
// Light from a level disc on a level spot under it. The exact sum over the disc.
fn falls(o: vec3f) -> f32 { return fallsFrom(o, st.desk.at.xy); }
fn fallsFrom(o: vec3f, middle: vec2f) -> f32 { let h = st.desk.at.z - o.z; let q = o.xy - middle; let a2 = dot(q, q); let r2 = st.desk.at.w * st.desk.at.w; let z = a2 + h * h + r2; return .5 * PI * (1. - (a2 + h * h - r2) / sqrt(z * z - 4. * r2 * a2)); }
// Of the disc that shows through the shade, how much is not behind clay. The disc seen from here is a narrow cone, so first the cone is followed up as one: where it clears every piece all of the disc is seen, where a piece swallows it whole none is, and only on the edge of a shadow is the disc looked at spot by spot, from where the cone first touched.
fn clear_(o: vec3f, n: vec3f, rays: i32) -> f32 {
  let x0 = st.desk.at.xyz - o; let far = length(x0); let l0 = x0 / far; let open = st.desk.at.w / far; let end = (ROOF - o.z) / l0.z; var t = 0.; var met = -1.;
  for (var i = 0; i < 40; i++) { if (t >= end) { break; } let p = o + l0 * t; let id = nearest(p.xy); let k = bodyOf(id); let r = open * t; let s = sdf(p, k, liftOf(id)); if (s < r + .004) { if (met < 0.) { met = t; } if (s < -r) { return 0.; } } t += max((s - r) * .72 / (1. + open), select(.02, .09, met >= 0.)); }
  if (met < 0.) { return 1.; } let skip = max(0., met - .02) / far;
  var all = 1e-6; var got = 0.; for (var i = 0; i < rays; i++) { let e = bit(i, rays); if (!passes(st.desk, o, e)) { continue; } let x = vec3f(e, st.desk.at.z) - o; let l = length(x); let c = max(dot(n, x / l), 0.); if (c <= 0.) { continue; } all += c; if (shoot(o + x * skip, x / l, l).id < 0) { got += c; } } return got / all;
}
// The clay's own colour. Light goes in through the coloured glass, wanders in the pale clay and comes out again, so it is coloured twice: more where it is seen aslant and less over the shoulder, where the glass ran thin. Where the glass is nearly clear some of it goes round again, and the clay looks brighter still. The numbers were fitted to the traced truth on ivory, orange and green (tools/lamp.cjs says how well they do).
fn dims(c: f32) -> f32 { return .043 + .957 * pow(1. - c, 5.); }
fn body(skin: vec3f, glass: f32, seenAt: f32, in_: f32) -> vec3f { let tau = min(-log(max(skin, vec3f(.004))) / .95, vec3f(7.)) * glass; let down = sqrt(1. - (1. - seenAt * seenAt) / (ETA * ETA)); return .44 * exp(-2.1 * tau * pow(down, -1.5)) / (1. - .356 * exp(-4. * tau)) * (1. - dims(seenAt)) / .957 * (1. - dims(in_)) / .957 * mix(.70, 1., smoothstep(.45, .88, seenAt)); }
// The side of a piece that the lamp shines on throws a little of its colour on the paper at its foot: as much as a wall 2.85 mm high and one piece wide fills of the sky there.
fn thrown(p: vec2f, id: i32) -> vec3f {
  let k = bodyOf(id); let v = p - k.p; let l = max(length(v), 1e-3); let d = outline(own(p, k), k.shape); if (d > 9.) { return vec3f(0.); } let u_ = v / l; let foot = vec3f(k.p + u_ * 3.9, 1.4 + liftOf(id)); let x = st.desk.at.xyz - foot; let r2 = dot(x, x); let to = x / sqrt(r2); let c = max(dot(u_, to.xy), 0.); if (c <= 0.) { return vec3f(0.); }
  let e = max(d, .05); let sky = .5 * (1. - e / sqrt(e * e + TOP * TOP)) * .6366 * atan2(4., e); return PI * st.desk.at.w * st.desk.at.w * to.z / r2 * c * through(foot) * body(glazeS[k.glaze].skin.rgb, SHELL, .62, c) * sky;
}
fn onPaper(p: vec2f) -> vec4f {      // the light, by colour as the lamp sends it, and how much of the lamp is seen
  let o = vec3f(p, .004); let two = nearTwo(p); let seen = part(o); let s = seen.share; let q = st.desk.at.xy - p; let far = 6.4 + (length(q) + st.desk.at.w) / st.desk.at.z * ROOF; var w = 1.; let near_ = distance(p, bodyOf(two.x).p); if (s > 0. && near_ < far) { w = clear_(o, vec3f(0., 0., 1.), i32(st.rays)); }
  var e = vec3f(fallsFrom(o, st.desk.at.xy + seen.aside) * s * w);      // in the edge the light is that of the part that shows, and its middle lies aside from the disc's
  if (near_ < 13.) { e += thrown(p, two.x) + select(vec3f(0.), thrown(p, two.y), two.y != two.x); } return vec4f(e, w * s);
}
struct Seen { c: vec3f, on: f32, share: f32 };
fn onClay(xy: vec2f, cell: f32) -> Seen {
  let eye = vec3f(st.mid + vec2f(0., 130.), 2000.); let d = normalize(vec3f(xy, 0.) - eye); let g = -eye.z / d.z; let h = shoot(eye, d, g); if (h.id < 0) { return Seen(vec3f(0.), 0., 0.); }
  let o = eye + d * h.t; let k = bodyOf(h.id); let coat = solids[h.id].coat; let up = liftOf(h.id); let n = normalAt(o, k, up); let q = o + n * .012; let s = through(q); if (s <= 0.) { return Seen(vec3f(0.), 1., 0.); }
  let x = st.desk.at.xyz - q; let r2 = dot(x, x); let far = sqrt(r2); let l = x / far; let c = dot(n, l); let small = PI * st.desk.at.w * st.desk.at.w * l.z / r2; let soft_ = st.desk.at.w / far;
  // The edge between the lit side and the dark one is as soft as the lamp is large.
  let lit = select(max(c, 0.), (c + soft_) * (c + soft_) / (4. * soft_), abs(c) < soft_); let w = select(0., clear_(q, n, i32(st.rays)), lit > 0.);
  let at = own(o.xy, k); let edge = outline(at, k.shape) + k.size; let z = o.z - up; let top = z > 1.6; let ink = select(9., glyph(at, k.label), top); let letter = smoothstep(.06, -.06, ink); let skin = glazeS[k.glaze].skin.rgb;
  // The paper round the piece is lit too and throws light back under its shoulder. On the dark side most of what it sees is its own shadow.
  let hue = body(skin, shell(edge, z, coat, cloud(at, coat).y), max(dot(n, -d), .05), max(c, .35)); let under = .5 * (1. - n.z) * mix(1., .40, saturate(-dot(n.xy, normalize(l.xy)) / max(length(n.xy), .2))); let back = st.stock.rgb * falls(vec3f(o.xy, 0.)) * under * s;
  // Light that went in through the steep side facing the lamp wanders on and comes out on top, about a millimetre inside the shoulder.
  let deep = -edge; let wall = .32 * max(dot((o.xy - k.p) / max(distance(o.xy, k.p), .01), l.xy), 0.) * smoothstep(-.2, .9, deep) * exp(-max(deep - 1.2, 0.) / 1.1);
  // Close to the letter some of the light that wandered in ends in the ink.
  let lost = 1. - .40 * exp(-max(ink, 0.) / .65) * f32(top); var e = st.desk.light.rgb * (small * (lit + wall) * w * s * (1. - .14 * exp(-(deep - .5) * (deep - .5) * 5.)) + back) / PI * hue * mix(lost, .006, letter);
  // The lamp itself, mirrored in the glaze: a small round light that slides over the shoulder as the lamp moves. Over the letter the glaze is less smooth, and there it is spread.
  let m = settled(n, at, top, coat, k.label); let r = reflect(d, m); let sheen = dims(max(dot(m, -d), 0.)); if (r.z > .05) { let hit = q.xy + r.xy * (st.desk.at.z - q.z) / r.z - st.desk.at.xy; let bend = mix(.10, .85, smoothstep(.002, .10, 1. - n.z)); let blur = (st.desk.at.z / r.z) * (2. * bend * cell + mix(.018, .075, smoothstep(.22, -.02, ink))); let R2 = st.desk.at.w * st.desk.at.w; let wide = R2 + blur * blur; e += st.desk.light.rgb * sheen * R2 / wide * exp(-pow(dot(hit, hit) / wide, mix(1., 4., R2 / wide))) * s * w; }
  // Round the rim the glaze is seen so aslant that it mirrors the lit paper at its foot.
  else if (r.z < -.02) { let foot = vec3f(q.xy - r.xy * q.z / r.z, .004); e += st.desk.light.rgb * st.stock.rgb / PI * sheen * falls(foot) * through(foot) * clear_(foot, vec3f(0., 0., 1.), 5); }
  return Seen(e, 1., s);
}
@fragment fn fsStudy(@builtin(position) p: vec4f) -> @location(0) vec4f { if (any(p.xy > d.size)) { discard; }
  let c = textureLoad(firstS, vec2i(p.xy), 0).w; let mm = st.view + p.xy / st.ppm; var out_ = vec3f(0.); var seen = 0.;
  if (c < .998) { let e = onPaper(mm); out_ = st.desk.light.rgb * st.stock.rgb / PI * e.rgb * (1. - c); seen = e.w * (1. - c); }
  if (c > .002) { let m = i32(st.stock.w); var a = vec3f(0.); var on = 1e-4; var share = 0.; for (var i = 0; i < m; i++) { let j = vec2f(fract(.5 + f32(i) * .7548777), fract(.5 + f32(i) * .5698403)) - .5; let r = onClay(mm + j * 1.5 / st.ppm, .5 / st.ppm / sqrt(f32(m))); a += r.c; on += r.on; share += r.share; } out_ += a / on * c; seen += share / on * c; }
  return vec4f(out_, seen);
}
