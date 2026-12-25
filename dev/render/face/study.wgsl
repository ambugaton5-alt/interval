// What the study lamp gives each point of the picture, worked out and not traced, so that it can move. Drawn into its own layer, once for every place the lamp hangs, and added to the room by strength (fsRoom in show.wgsl). shape.wgsl and lamp.wgsl stand before this file.
// The light that would arrive with nothing in the way is known exactly. How much of the disc the clay hides is found by looking at a few fixed spots on it past the very same solids the tracer uses. The two are multiplied, as Heitz, Hill and McGuire showed in 2018 that they may be: what is hidden is weighed by the light it hides.
struct Study { view: vec2f, ppm: f32, rays: f32, pmin: vec2f, psize: vec2f, mid: vec2f, lifted: f32, lift: f32, stock: vec4f /* bare paper; how many looks a pixel of clay gets */, desk: Desk };
@group(1) @binding(0) var<uniform> st: Study;
@group(1) @binding(1) var<storage, read> solids: array<Whole>;
@group(1) @binding(2) var nearS: texture_2d<u32>;
@group(1) @binding(3) var firstS: texture_2d<f32>;
fn bodyOf(id: i32) -> Piece { return solids[id].body; }
fn liftOf(id: i32) -> f32 { return select(0., st.lift, f32(id) == st.lifted); }
fn nearest(p: vec2f) -> i32 { let c = clamp(vec2i(floor(p - st.pmin)), vec2i(0), vec2i(st.psize) - 1); return i32(textureLoad(nearS, c, 0).x); }
fn bit(i: i32, n: i32) -> vec2f { let a = 2.3999632 * f32(i) + .5; return st.desk.at.xy + st.desk.at.w * sqrt((f32(i) + .5) / f32(n)) * vec2f(cos(a), sin(a)); }      // evenly strewn spots on the disc
// The share of a round disc on the inner side of a straight edge that lies s from its middle.
fn slice(s: f32, r: f32) -> f32 { let t = clamp(s / r, -1., 1.); return (acos(t) - t * sqrt(1. - t * t)) / PI; }
fn through(o: vec3f) -> f32 { return slice(mouth(st.desk, o.xy + (o.xy - st.desk.at.xy) * o.z / (st.desk.at.z - o.z)), st.desk.at.w * st.desk.shade.y); }
// Light from a level disc on a level spot under it. The exact sum over the disc.
fn falls(o: vec3f) -> f32 { let h = st.desk.at.z - o.z; let q = o.xy - st.desk.at.xy; let a2 = dot(q, q); let r2 = st.desk.at.w * st.desk.at.w; let z = a2 + h * h + r2; return .5 * PI * (1. - (a2 + h * h - r2) / sqrt(z * z - 4. * r2 * a2)); }
// Of the disc that shows through the shade, how much is not behind clay. The disc seen from here is a narrow cone, so first the cone is followed up as one: where it clears every piece all of the disc is seen, where a piece swallows it whole none is, and only on the edge of a shadow is the disc looked at spot by spot, from where the cone first touched.
fn clear_(o: vec3f, n: vec3f, rays: i32) -> f32 {
  let x0 = st.desk.at.xyz - o; let far = length(x0); let l0 = x0 / far; let open = st.desk.at.w / far; let end = (ROOF - o.z) / l0.z; var t = 0.; var met = -1.;
  for (var i = 0; i < 40; i++) { if (t >= end) { break; } let p = o + l0 * t; let id = nearest(p.xy); let k = bodyOf(id); let r = open * t; let s = sdf(p, k, liftOf(id)); if (s < r + .004) { if (met < 0.) { met = t; } if (s < -r) { return 0.; } } t += max((s - r) * .72 / (1. + open), select(.02, .09, met >= 0.)); }
  if (met < 0.) { return 1.; } let skip = max(0., met - .02) / far;
  var all = 1e-6; var got = 0.; for (var i = 0; i < rays; i++) { let e = bit(i, rays); if (!passes(st.desk, o, e)) { continue; } let x = vec3f(e, st.desk.at.z) - o; let l = length(x); let c = max(dot(n, x / l), 0.); if (c <= 0.) { continue; } all += c; if (shoot(o + x * skip, x / l, l).id < 0) { got += c; } } return got / all;
}
fn onPaper(p: vec2f) -> vec2f {      // the light, and how much of the lamp is seen
  let o = vec3f(p, .004); let s = through(o); if (s <= 0.) { return vec2f(0.); } let q = st.desk.at.xy - p; let far = 6.4 + (length(q) + st.desk.at.w) / st.desk.at.z * ROOF; var w = 1.; if (distance(p, bodyOf(nearest(p)).p) < far) { w = clear_(o, vec3f(0., 0., 1.), i32(st.rays)); }
  return vec2f(falls(o) * w, w) * s;
}
struct Seen { c: vec3f, on: f32 };
fn onClay(xy: vec2f, skin: vec3f) -> Seen {
  let eye = vec3f(st.mid + vec2f(0., 130.), 2000.); let d = normalize(vec3f(xy, 0.) - eye); let g = -eye.z / d.z; let h = shoot(eye, d, g); if (h.id < 0) { return Seen(vec3f(0.), 0.); }
  let o = eye + d * h.t; let k = bodyOf(h.id); let n = normalAt(o, k, liftOf(h.id)); let q = o + n * .012; let s = through(q); if (s <= 0.) { return Seen(vec3f(0.), 1.); }
  let x = st.desk.at.xyz - q; let r2 = dot(x, x); let l = x / sqrt(r2); let c = max(dot(n, l), 0.); let w = clear_(q, n, i32(st.rays)); let e = PI * st.desk.at.w * st.desk.at.w * l.z / r2 * c * w * s;
  return Seen(st.desk.light.rgb * e * skin / PI, 1.);
}
@fragment fn fsStudy(@builtin(position) p: vec4f) -> @location(0) vec4f { if (any(p.xy > d.size)) { discard; }
  let first = textureLoad(firstS, vec2i(p.xy), 0); let c = first.w; let mm = st.view + p.xy / st.ppm; var out_ = vec3f(0.); var seen = 0.;
  if (c < .998) { let e = onPaper(mm); out_ = st.desk.light.rgb * st.stock.rgb / PI * e.x * (1. - c); seen = e.y * (1. - c); }
  if (c > .002) { let skin = max(first.rgb * first.rgb - (1. - c) * st.stock.rgb, vec3f(0.)) / c; let m = i32(st.stock.w); var a = vec3f(0.); var on = 1e-4; for (var i = 0; i < m; i++) { let j = vec2f(fract(.5 + f32(i) * .7548777), fract(.5 + f32(i) * .5698403)) - .5; let r = onClay(mm + j * 1.4 / st.ppm, skin); a += r.c; on += r.on; } out_ += a / on * c; }
  return vec4f(out_, seen);
}
