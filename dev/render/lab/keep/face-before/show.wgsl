// Every frame: the room, plus each sounding piece's own light times how loud it is, through one film.
struct D { size: vec2f, view: vec2f, ppm: f32, swap: f32, exposure: f32, night: f32, tile: vec2f, pmin: vec2f, psize: vec2f, glare: f32, zoom: f32, pan: vec2f };
@group(0) @binding(0) var<uniform> d: D;
@group(0) @binding(1) var lin: sampler;
@vertex fn vsFull(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4. - 1., f32(i >> 1u) * 4. - 1., 0., 1.); }

@group(1) @binding(0) var roomA: texture_2d<f32>;
@group(1) @binding(1) var roomB: texture_2d<f32>;
@fragment fn fsRoom(@builtin(position) p: vec4f) -> @location(0) vec4f { let q = vec2i(p.xy); return vec4f(mix(textureLoad(roomA, q, 0).rgb, textureLoad(roomB, q, 0).rgb, d.swap), 1.); }

struct Q { @builtin(position) p: vec4f, @location(0) @interpolate(flat) org: vec2f, @location(1) @interpolate(flat) w: f32, @location(2) @interpolate(flat) layer: u32, @location(3) @interpolate(flat) ember: f32 };
@group(1) @binding(0) var tiles: texture_2d_array<f32>;
@group(1) @binding(1) var roomT: texture_2d<f32>;
fn quad(i: u32, org: vec2f, size: vec2f) -> vec4f { let c = org + vec2f(f32(i & 1u), f32(i >> 1u)) * size; return vec4f(c.x / d.size.x * 2. - 1., 1. - c.y / d.size.y * 2., 0., 1.); }
@vertex fn vsTile(@builtin(vertex_index) i: u32, @location(0) a: vec4f) -> Q { return Q(quad(i, a.xy, d.tile.xx), a.xy, a.z, u32(a.w), fract(a.w)); }      // the fraction says how far this lamp reddens as it dims
@vertex fn vsLift(@builtin(vertex_index) i: u32, @location(0) a: vec4f) -> Q { return Q(quad(i, a.xy, d.tile.yy), a.xy, a.z, u32(a.w), 0.); }
// A filament reddens as it dims. From Planck's law through the CIE eye curves, 2800 K at full: at level x its red goes as x^-.090, green as x^.055 and blue as x^.42, beside its brightness. Light passes through the clay one colour at a time, so this is exact and nothing is traced again.
// Loud notes throw their light further. The lamp's own face is held back above HOLD, as a photographer holds back a lamp when printing, so its middle stays hotter than its edge and its colour stays rich. What it throws on the paper and its neighbours is untouched.
override HOLD: f32 = .55; override GIVE: f32 = .22;
@fragment fn fsGlow(q: Q) -> @location(0) vec4f {
  let own = textureLoad(roomT, vec2i(q.p.xy), 0).w * (1. - smoothstep(5.2, 6.2, length(q.p.xy - q.org - .5 * d.tile.x) / d.ppm)); let w = q.w * mix(1., min(q.w, HOLD + GIVE * max(q.w - HOLD, 0.)) / max(q.w, 1e-4), own);
  return vec4f(textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb * w * pow(vec3f(max(q.w, .01)), q.ember * vec3f(-.090, .055, .42)), 0.);
}
@fragment fn fsLift(q: Q) -> @location(0) vec4f { return vec4f((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - textureLoad(roomT, vec2i(q.p.xy), 0).rgb) * q.w, q.w); }      // the last number tells the film how far this piece is lifted

override STOCKN: f32 = 1.2;
// A printed note has no piece to light, so its lamp lies under the sheet: brightest in the middle, soft past the ring. By day the paper lets it through and the ink stands dark against it. By night the paper is nearly black and the pale ink glows.
override UNDER: f32 = 1.; const TINT = array<vec3f, 4>(vec3f(1., .70, .36), vec3f(.36, .62, 1.15), vec3f(1.2, .34, .07), vec3f(.22, 1., .40));
@group(1) @binding(2) var inkT: texture_2d<f32>;
@vertex fn vsInk(@builtin(vertex_index) i: u32, @location(0) a: vec4f) -> Q { let s = vec2f(18. * d.ppm); return Q(quad(i, a.xy - s * .5, s), a.xy, a.z, u32(a.w), 0.); }
@fragment fn fsInk(q: Q) -> @location(0) vec4f {
  let mm = d.view + q.p.xy / d.ppm; let c = textureSampleLevel(inkT, lin, (mm - d.pmin) / d.psize, 0.).rgb; let l = dot(c, vec3f(.2126, .7152, .0722)); let k = saturate(select(1. - l / .609, (l - .0197 * STOCKN) / .30, d.night > .5) * 1.04 - .02); let v = (q.p.xy - q.org) / d.ppm; let w = abs(select(v, vec2f(v.x + v.y, v.x - v.y) * .7071068, q.layer == 2u)); let sq = w - 2.4;
  var r = length(v); if (q.layer == 1u || q.layer == 2u) { r = length(max(sq, vec2f(0))) + min(max(sq.x, sq.y), 0.) + 2.79; } if (q.layer == 3u) { r = max(abs(v.y), abs(v.x) * .8660254 + abs(v.y) * .5) * 1.06; } if (q.layer == 4u) { r = length(v) + 2.2; }
  let spot = exp(-r * r / 13.) + .16 * exp(-r / 2.2); let t = TINT[select(q.layer, 0u, q.layer > 3u)] * spot * q.w * UNDER * (1. - smoothstep(7.5, 9., length(v)));
  if (d.night < .5) { return vec4f(mix(t, vec3f(dot(t, vec3f(.3, .5, .2))), .25) * 1.9 * (1. - .97 * k), 0.); }
  return vec4f(t * (.10 + 3.2 * k) + c / max(max(c.r, c.g), max(c.b, .02)) * k * spot * q.w * UNDER * 1.6, 0.);
}

struct K { @builtin(position) p: vec4f, @location(0) @interpolate(flat) ab: vec4f, @location(1) @interpolate(flat) w: vec2f };
@vertex fn vsLink(@builtin(vertex_index) i: u32, @location(0) ab: vec4f, @location(1) w: vec2f) -> K {
  let lo = (min(ab.xy, ab.zw) - .5 - d.view) * d.ppm; let hi = (max(ab.xy, ab.zw) + .5 - d.view) * d.ppm; return K(quad(i, lo, hi - lo), ab, w);
}
@fragment fn fsLink(q: K) -> @location(0) vec4f {
  let mm = d.view + q.p.xy / d.ppm; let a = q.ab.xy; let b = q.ab.zw - a; let e = distance(mm, a + b * saturate(dot(mm - a, b) / dot(b, b))); let f = .6 / d.ppm;
  return vec4f((1. - smoothstep(.165 - f, .165 + f, e)) * q.w.x, (1. - smoothstep(.165 - f, .165 + f, e)) * q.w.y, 0., 1.);
}

override HALO: f32 = .95;
// Light spreads a little inside any lens or eye. Down and up a small pyramid.
@group(1) @binding(0) var src: texture_2d<f32>;
@fragment fn fsDown(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let s = 1. / vec2f(textureDimensions(src)); let c = p.xy * 2. * s; var o = textureSampleLevel(src, lin, c, 0.).rgb * 4.;
  for (var i = 0; i < 4; i++) { o += textureSampleLevel(src, lin, c + (vec2f(f32(i & 1), f32(i >> 1u)) * 2. - 1.) * s, 0.).rgb; } return vec4f(o / 8., 1.);
}
@fragment fn fsUp(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let s = 1. / vec2f(textureDimensions(src)); let c = p.xy * .5 * s; var o = vec3f(0);
  for (var i = 0; i < 4; i++) { let k = vec2f(f32(i & 1), f32(i >> 1u)) * 2. - 1.; o += textureSampleLevel(src, lin, c + k * s * .5, 0.).rgb * 2. + textureSampleLevel(src, lin, c + select(vec2f(k.x, 0.), vec2f(0., k.x), i > 1) * s, 0.).rgb; }
  return vec4f(o / 12. * HALO, 1.);
}

@group(1) @binding(0) var hdr: texture_2d<f32>;
@group(1) @binding(1) var blur: texture_2d<f32>;
@group(1) @binding(2) var link: texture_2d<f32>;
@group(1) @binding(3) var albA: texture_2d<f32>;
@group(1) @binding(4) var albB: texture_2d<f32>;
@group(1) @binding(5) var over: texture_2d<f32>;        // marks that come and go while playing, printed in the room's own light
// Gran Turismo 7's film curve, Polyphony Digital 2025 (MIT), in its standard-range setting.
const PK = 2.5;
fn curve(x: f32) -> f32 {
  let k = (.444 - 1.) / (.25 - 1.); if (x < .444 * PK) { return mix(.538 * pow(max(x, 0.) / .538, 1.28), x, smoothstep(0., .538, x)); }
  return PK * .444 + PK * k - PK * k * exp(.444 / k) * exp(-x / (k * PK));
}
fn pq(c: vec3f) -> vec3f { let y = pow(max(c, vec3f(0)) / 100., vec3f(.1593017578125)); return pow((.8359375 + 18.8515625 * y) / (1. + 18.6875 * y), vec3f(78.84375)); }
fn unpq(c: vec3f) -> vec3f { let y = pow(max(c, vec3f(0)), vec3f(1. / 78.84375)); return 100. * pow(max(y - .8359375, vec3f(0)) / (18.8515625 - 18.6875 * y), vec3f(1. / .1593017578125)); }
fn toI(c: vec3f) -> vec3f {
  let l = pq(vec3f(dot(c, vec3f(1688, 2146, 262)), dot(c, vec3f(683, 2951, 462)), dot(c, vec3f(99, 309, 3688))) / 4096.);
  return vec3f(.5 * l.x + .5 * l.y, dot(l, vec3f(6610, -13613, 7003)) / 4096., dot(l, vec3f(17933, -17390, -543)) / 4096.);
}
fn fromI(c: vec3f) -> vec3f {
  let l = unpq(vec3f(c.x + .00860904 * c.y + .11103 * c.z, c.x - .00860904 * c.y - .11103 * c.z, c.x + .560031 * c.y - .320627 * c.z));
  return max(vec3f(dot(l, vec3f(3.43661, -2.50645, .0698454)), dot(l, vec3f(-.79133, 1.9836, -.192271)), dot(l, vec3f(-.0259499, -.0989137, 1.12486))), vec3f(0));
}
// A screen cannot show every rich colour the film can. Cutting off what does not fit leaves a lit face flat, with one channel stuck at full. This eases it in by darkening, never by paling: a glowing orange goes to amber, not to pink. Pale colours have been eased in by the film already, so they are left alone.
override HOT: f32 = .65; override KNEE: f32 = .58; override PALE: f32 = 0.; override VIVID: f32 = .9;
fn fit(c0: vec3f) -> vec3f {
  let y = max(dot(c0, vec3f(.2126, .7152, .0722)), 0.); let lo = min(c0.r, min(c0.g, c0.b)); var c = select(c0, mix(vec3f(y), c0, y / max(y - lo, 1e-5)), lo < 0.);
  let hi = max(c.r, max(c.g, c.b)); let rich = 1. - min(c.r, min(c.g, c.b)) / max(hi, 1e-5); let k = mix(.98, KNEE, smoothstep(.45, .85, rich)); if (hi <= k) { return c; }
  let to = 1. - (1. - k) * exp(-(hi - k) / (1. - k)); return saturate(mix(c * to / hi, mix(vec3f(y), c, saturate((to - y) / max(hi - y, 1e-5))), PALE * step(y, to)));
}
fn film(c709: vec3f) -> vec3f {
  let c = max(vec3f(dot(c709, vec3f(.627404, .329283, .043313)), dot(c709, vec3f(.069097, .919540, .011362)), dot(c709, vec3f(.016391, .088013, .895595))), vec3f(0)) * 2.5;
  let u = toI(c); let s = vec3f(curve(c.x), curve(c.y), curve(c.z)); let top = toI(vec3f(PK)).x; let k = mix(1. - smoothstep(.98, 1.16, u.x / top), 1., VIVID);
  let q = fromI(vec3f(toI(s).x, u.yz * k)); let o = min(mix(s, q, HOT), vec3f(PK)) / PK;
  return fit(vec3f(dot(o, vec3f(1.660491, -.587641, -.072850)), dot(o, vec3f(-.124550, 1.132900, -.008349)), dot(o, vec3f(-.018151, -.100579, 1.118730))));
}
fn hash(p: vec2u) -> f32 { var x = (p.x * 73856093u) ^ (p.y * 19349663u); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return f32((x ^ (x >> 16u)) >> 8u) / 16777216.; }
fn look(q: vec2i) -> vec4f { let p = clamp(q, vec2i(0), vec2i(d.size) - 1); return mix(textureLoad(albA, p, 0), textureLoad(albB, p, 0), d.swap); }      // the colour a point is made of, and how much of it is clay
fn grey(c: vec4f) -> f32 { return dot(c.rgb, vec3f(.3, .5, .2)); }
fn side(q: vec2i, veil: vec3f) -> vec3f { return film(mix(textureLoad(hdr, clamp(q, vec2i(0), vec2i(d.size) - 1), 0).rgb, veil, d.glare) * d.exposure); }
@fragment fn fsFilm(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let at = (p.xy - d.pan) / d.zoom; let q = clamp(vec2i(at), vec2i(0), vec2i(d.size) - 1); let uv = at / d.size; let still = d.zoom == 1. && all(d.pan == vec2f(0)); let raw = select(textureSampleLevel(hdr, lin, uv, 0.), textureLoad(hdr, q, 0), still); var c = raw.rgb; let k = textureLoad(link, q, 0).xy; let ov = textureLoad(over, q, 0);
  if (max(max(k.x, k.y), ov.a) > 0.) {
    let a = mix(textureLoad(albA, q, 0), textureLoad(albB, q, 0), d.swap); let night = d.night > .5; let e = c / (a.rgb * a.rgb + .004); let on = 1. - a.w;
    c = mix(c, e * select(vec3f(.0055, .0250, .1750), vec3f(.266, .456, .888), night), k.x * on);      // an octave line of home lights blue, one of the chord's root orange c = mix(c, e * select(vec3f(.305, .0165, .0056), vec3f(1., .195, .098), night), k.y * on);
    if (ov.a > 0.) { let g = ov.rgb / ov.a; c = mix(c, e * select(pow((g + .055) / 1.055, vec3f(2.4)), g / 12.92, g < vec3f(.04045)), ov.a * on); }
  }
  let veil = textureSampleLevel(blur, lin, uv, 0.).rgb; c = mix(c, veil, d.glare); var o = film(c * d.exposure);
  // A lit piece is far brighter than the paper or the letter on it, so a pixel shared by two of them would look all lit and the edge would turn to steps.
  // Find the purest bit of each side close by, film each by itself, then share the pixel between them.
  let down = 1. - saturate((raw.a - 1.) * 2.);      // a lifted piece has moved off the outline this goes by, and it is never a lit one
  let me = look(q); let e1 = abs(look(q + vec2i(1, 0)) - look(q - vec2i(1, 0))); let e2 = abs(look(q + vec2i(0, 1)) - look(q - vec2i(0, 1))); let e3 = max(e1, e2);
  if (max(max(e3.x, e3.y), max(e3.z, e3.w)) > .06) {
    var w1 = vec2f(-9., 9.); var g1 = vec2f(-9., 9.); var pw = array<vec2i, 2>(q, q); var pg = array<vec2i, 2>(q, q);
    for (var j = -2; j <= 2; j++) { for (var i = -2; i <= 2; i++) { let at2 = q + vec2i(i, j); let c2 = look(at2); let far = .012 * f32(i * i + j * j); let y = grey(c2);
      if (c2.w - far > w1.x) { w1.x = c2.w - far; pw[0] = at2; } if (c2.w + far < w1.y) { w1.y = c2.w + far; pw[1] = at2; } if (y - far * .5 > g1.x) { g1.x = y - far * .5; pg[0] = at2; } if (y + far * .5 < g1.y) { g1.y = y + far * .5; pg[1] = at2; } } }
    let a = look(pw[0]).w; let b = look(pw[1]).w; let rim = smoothstep(.45, .9, a - b) * down;
    if (rim > 0.) { o = mix(o, mix(side(pw[1], veil), side(pw[0], veil), saturate((me.w - b) / (a - b))), rim); }
    else if (b > .97 && down > 0.) { let hi = grey(look(pg[0])); let lo = grey(look(pg[1])); let k2 = smoothstep(.15, .35, hi - lo) * down; if (k2 > 0.) { o = mix(o, mix(side(pg[1], veil), side(pg[0], veil), saturate((grey(me) - lo) / (hi - lo))), k2); } }
  }
  let s = select(1.055 * pow(o, vec3f(1. / 2.4)) - .055, 12.92 * o, o < vec3f(.0031308)); let g = vec2u(p.xy); return vec4f(s + (hash(g) + hash(g + 977u) - 1.) / 255., 1.);
}
