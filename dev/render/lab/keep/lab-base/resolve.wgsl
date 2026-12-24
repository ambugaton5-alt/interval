// Turns running sums into a picture. The filter's strength follows the measured noise, so it fades out by itself as the light settles.
struct R { size: vec2u, step: i32, fade: f32 };
@group(0) @binding(0) var<uniform> r: R;
@group(0) @binding(1) var sumT: texture_2d<f32>;
@group(0) @binding(2) var auxT: texture_2d<f32>;
@group(0) @binding(3) var momT: texture_2d<f32>;
@group(0) @binding(4) var inT: texture_2d<f32>;
@group(0) @binding(5) var outT: texture_storage_2d<rgba16float, write>;
@group(0) @binding(6) var albT: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(7) var dirS: texture_2d<f32>;                        // the slant of the light on the sheet, smoothed with the same weights as the light
@group(0) @binding(8) var dirI: texture_2d<f32>;
@group(0) @binding(9) var dirO: texture_storage_2d<rgba16float, write>;
override CLAY: f32 = 4.;
// A lamp's light on paper falls away steeply but smoothly. This lets the filter follow the slope; without it, clumps of leftover grain survive as small terraces.
override EVEN: f32 = .30;
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(.2126, .7152, .0722)); }
fn den(a: vec4f) -> vec3f { return a.rgb * (1. - a.w) + a.w + .01; }
@compute @workgroup_size(8, 8) fn prep(@builtin(global_invocation_id) g: vec3u) {
  if (any(g.xy >= r.size)) { return; }
  let s = textureLoad(sumT, g.xy, 0); let a = textureLoad(auxT, g.xy, 0); let n = max(s.w, 1.); let c = s.rgb / n; let y = lum(c); let d = den(a);
  var v = max(textureLoad(momT, g.xy, 0).x - y * y, 0.) / n; if (n < 4.) { v = max(v, y * y / n + 1e-6); }
  textureStore(dirO, g.xy, textureLoad(dirS, g.xy, 0)); textureStore(outT, g.xy, vec4f(c / d, select(min(v / pow(lum(d), 2.), 60000.), -1., s.w == 0.)));      // -1: nothing traced here yet
}
@compute @workgroup_size(8, 8) fn smooth_(@builtin(global_invocation_id) g: vec3u) {
  if (any(g.xy >= r.size)) { return; }
  let p = vec2i(g.xy); let c = textureLoad(inT, p, 0); let a = textureLoad(auxT, p, 0); let y = lum(c.rgb); var v = 0.; var vw = 0.; if (c.w < 0.) { textureStore(outT, p, c); return; } var sd = textureLoad(dirI, p, 0);
  for (var j = -1; j <= 1; j++) { for (var i = -1; i <= 1; i++) {
    let q = clamp(p + vec2i(i, j), vec2i(0), vec2i(r.size) - 1); let w = f32((2 - abs(i)) * (2 - abs(j))); let x = textureLoad(inT, q, 0).w; if (x >= 0.) { v += w * x; vw += w; }
  } }
   let few = exp(-textureLoad(sumT, p, 0).w / 20.);      // soft at first and sharper as it settles, never grainy
  let sg = select(select(CLAY, 2.5, a.w < .02), 5., r.fade > 0. && a.w < .02) * (1. + select(1.6, 6., a.w < .02) * few) * sqrt(v / vw) + 1e-5 + select(0., EVEN * y, r.fade > 0. && a.w < .02); var sum = c.rgb; var sv = c.w; var w0 = 1.; var K = array<f32, 3>(1., .6667, .1667);
  for (var j = -2; j <= 2; j++) { for (var i = -2; i <= 2; i++) {
    if (i == 0 && j == 0) { continue; }
    let q = p + vec2i(i, j) * r.step; if (any(q < vec2i(0)) || any(q >= vec2i(r.size))) { continue; }
    let e = textureLoad(inT, q, 0); if (e.w < 0.) { continue; } let b = textureLoad(auxT, q, 0); let dc = (a.rgb - b.rgb) * max(a.w, b.w);
    let w = K[abs(i)] * K[abs(j)] * exp(-abs(lum(e.rgb) - y) / sg - 14. * abs(a.w - b.w) - 60. * dot(dc, dc));
    sum += w * e.rgb; sv += w * w * e.w; w0 += w; sd += w * textureLoad(dirI, q, 0);
  } }
  textureStore(outT, p, vec4f(sum / w0, sv / (w0 * w0))); textureStore(dirO, p, sd / w0);
}
@compute @workgroup_size(8, 8) fn done(@builtin(global_invocation_id) g: vec3u) {
  if (any(g.xy >= r.size)) { return; }
  let a = textureLoad(auxT, g.xy, 0); var c = textureLoad(inT, g.xy, 0).rgb * den(a);
  if (r.fade > 0.) { let q = (vec2f(g.xy) + .5) / vec2f(r.size) * 2. - 1.; c *= 1. - smoothstep(.72, 1., length(q)); }
  textureStore(outT, g.xy, vec4f(c, 1.)); textureStore(albT, g.xy, vec4f(sqrt(a.rgb), a.w));
  let v = textureLoad(dirI, g.xy, 0); let y = max(lum(c), 1e-6); textureStore(dirO, g.xy, vec4f(clamp(v.xy / y, vec2f(-3.), vec2f(3.)), v.z, saturate(v.w / y)));
}

// Where nothing near a point has changed since the last picture, keep its finished light and let the new light join it at its true weight.
struct Keep { view: vec2f, ppm: f32, worth: f32, pmin: vec2f, psize: vec2f };
@group(0) @binding(0) var<uniform> k: Keep;
@group(0) @binding(1) var newT: texture_storage_2d<rgba16float, read_write>;
@group(0) @binding(2) var oldT: texture_2d<f32>;
@group(0) @binding(3) var dirN: texture_storage_2d<rgba16float, read_write>;
@group(0) @binding(4) var dirL: texture_2d<f32>;
@group(0) @binding(5) var sameT: texture_2d<f32>;
@group(0) @binding(6) var countT: texture_2d<f32>;
@group(0) @binding(7) var lin: sampler;
@group(0) @binding(8) var edgeN: texture_2d<f32>;      // each picture's own colour and outline: they travel with the light, or a kept piece has no edge
@group(0) @binding(9) var edgeO: texture_2d<f32>;
@group(0) @binding(10) var edgeT: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(8, 8) fn keep(@builtin(global_invocation_id) g: vec3u) {
  let size = textureDimensions(newT); if (any(g.xy >= size)) { return; }
  let uv = (k.view + (vec2f(g.xy) + .5) / k.ppm - k.pmin) / k.psize; var w = textureSampleLevel(sameT, lin, uv, 0.).x; if (w <= 0.) { return; }
  let n = textureLoad(countT, g.xy, 0).w; let a = select(w * k.worth / (k.worth + n), 1., n == 0.); textureStore(newT, g.xy, vec4f(mix(textureLoad(newT, g.xy).rgb, textureLoad(oldT, g.xy, 0).rgb, a), 1.)); textureStore(dirN, g.xy, mix(textureLoad(dirN, g.xy), textureLoad(dirL, g.xy, 0), a));
  let fresh = textureLoad(edgeN, g.xy, 0); textureStore(edgeT, g.xy, mix(vec4f(sqrt(fresh.rgb), fresh.a), textureLoad(edgeO, g.xy, 0), a));
}
