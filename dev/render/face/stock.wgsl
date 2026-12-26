// The paper itself, for whatever is laid on it. sheet.wgsl and ink.wgsl both begin with this, so a fibre lies in the same place for the sheet, for the ink that runs along it and for the ink that skips it.
fn hash2(p: vec2i) -> u32 { var x = u32(p.x * 73856093) ^ u32(p.y * 19349663); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return x ^ (x >> 16u); }
fn wave(p: vec2f) -> f32 {
  let c = floor(p); let f = p - c; let w = f * f * (3. - 2. * f); let q = vec2i(c); let h = vec4f(f32(hash2(q) >> 8u), f32(hash2(q + vec2i(1, 0)) >> 8u), f32(hash2(q + vec2i(0, 1)) >> 8u), f32(hash2(q + vec2i(1, 1)) >> 8u)) / 8388608. - 1.;
  return mix(mix(h.x, h.y, w.x), mix(h.z, h.w, w.x), w.y);
}
fn sq(v: f32) -> f32 { return v * v; }
// Slope x, slope y, height (1 is its usual spread), stray hair. Three patches of the same square, each picked from anywhere in it, melt into one another, so nothing repeats.
fn stockAt(T: texture_2d<f32>, S: sampler, mm: vec2f, ppm: f32) -> vec4f {
  let u = mm / 15.; let k = vec2f(u.x - .57735 * u.y, 1.1547 * u.y); let c = floor(k); let f = k - c; let up = f.x + f.y < 1.; var w = vec3f(1. - f.x - f.y, f.y, f.x); if (!up) { w = vec3f(f.x + f.y - 1., 1. - f.y, 1. - f.x); }
  w = w * w * w; w /= w.x + w.y + w.z; let q = vec2i(c); let lod = max(0., log2(51.2 / ppm) - .15);
  var v = array<vec2i, 3>(q, q + vec2i(0, 1), q + vec2i(1, 0)); if (!up) { v = array<vec2i, 3>(q + vec2i(1, 1), q + vec2i(1, 0), q + vec2i(0, 1)); } var o = vec4f(0.);
  for (var j = 0; j < 3; j++) { let h = hash2(v[j]); o += w[j] * textureSampleLevel(T, S, mm / 40. + vec2f(f32(h & 0xffffu), f32(h >> 16u)) / 65536., lod); } return vec4f(o.xyz / length(w), o.w);
}
// What bare stock sends back, by day and by night. The same two stand in STOCK in board.js and in stock() in trace.wgsl.
override STOCKN: f32 = .8;
fn stockOf(night: bool) -> vec3f { return select(vec3f(.478, .446, .399), vec3f(.0206, .0192, .0176) * STOCKN, night); }
