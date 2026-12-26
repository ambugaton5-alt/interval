// Every frame: the room, plus each sounding piece's own light times how loud it is, through one film.
struct D { size: vec2f, view: vec2f, ppm: f32, swap: f32, exposure: f32, night: f32, tile: vec2f, pmin: vec2f, psize: vec2f, glare: f32, zoom: f32, pan: vec2f, soft: f32, open: f32, edge: vec4f, study: vec4f /* how far the lamp is up, what is left of the room by colour */, desk: Desk };
@group(0) @binding(0) var<uniform> d: D;
@group(0) @binding(1) var lin: sampler;
@vertex fn vsFull(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4. - 1., f32(i >> 1u) * 4. - 1., 0., 1.); }

// From one picture to the next. Each piece that changes has its moment, the lowest string first, as a strum goes, and the change spreads from there, so that no piece is ever seen half there. The map says when each place has its turn.
fn goes(t: texture_2d<f32>, px: vec2f) -> f32 { if (d.swap >= 1.) { return 1.; } return smoothstep(0., 1., (d.swap - textureSampleLevel(t, lin, (d.view + px / d.ppm - d.pmin) / d.psize, 0.).x) / d.soft); }
@group(1) @binding(11) var turnR: texture_2d<f32>;
@group(1) @binding(0) var roomA: texture_2d<f32>;
@group(1) @binding(1) var roomB: texture_2d<f32>;
@group(1) @binding(2) var dirA: texture_2d<f32>;
@group(1) @binding(3) var dirB: texture_2d<f32>;
@group(1) @binding(4) var clayA2: texture_2d<f32>;
@group(1) @binding(5) var clayB2: texture_2d<f32>;
@group(1) @binding(6) var sheet0: texture_2d<f32>;
@group(1) @binding(7) var sheet1: texture_2d<f32>;
@group(1) @binding(8) var envT: texture_2d<f32>;
@group(1) @binding(9) var sheet2: texture_2d<f32>;
@group(1) @binding(10) var tri: sampler;
fn schlick(c: f32, f0: f32) -> f32 { return f0 + (1. - f0) * pow(1. - saturate(c), 5.); }
fn ggxD(c: f32, a: f32) -> f32 { let k = c * c * (a * a - 1.) + 1.; return a * a / (3.14159265 * k * k); }
// The window and the room, mirrored in ink. The window is a wide light, so the lobe is widened by its size.
override GLOSS: f32 = 1.; override ENVK: f32 = .24; override GLOWD: f32 = 1.; override GLOWN: f32 = 1.;
fn mirror(mm: vec2f, n: vec3f, rough: f32, sees: f32) -> vec3f {
  let o = vec3f(mm, 0.); let v = normalize(i.eye.xyz - o); let to = i.lamp.xyz - o; let far2 = dot(to, to); let l = to / sqrt(far2); let wn = normalize(vec3f(-to.xy, 0.)); let omega = 4. * i.lamp.w * i.lampE.w * max(0., dot(-l, wn)) / far2;
  let a = rough * rough; let w = min(1., a + .5 * sqrt(omega / 3.14)); let h = normalize(l + v); let nv = max(dot(n, v), .05); let nl = max(dot(n, l), 0.); let f0 = mix(.040, .012, smoothstep(.4, .6, rough));
  let sun = i.lampE.rgb * omega * nl * ggxD(max(dot(n, h), 0.), w) * (a * a) / (w * w) * schlick(dot(v, h), f0) / (4. * nv * mix(1., nl, .5) + 1e-3) * sees * GLOSS;
  let r = reflect(-v, n); let t = vec3f(dot(r.xy, vec2f(-.652, -.758)), dot(r.xy, vec2f(.758, -.652)), r.z); let s = textureSampleLevel(envT, tri, vec2f(i.eye.w + atan2(t.y, t.x) / 6.2831853, acos(clamp(t.z, -1., 1.)) / 3.14159265), mix(3., 6., saturate(rough * 2.))).rgb;
  return sun + s * ENVK * schlick(nv, f0) * mix(.2, 1., smoothstep(.05, .5, length(r.xy)));
}
// The study lamp's own layer, one for each of the two pictures: the light it gives, and how much of the lamp each spot can see. study.wgsl.
@group(1) @binding(12) var deskA: texture_2d<f32>;
@group(1) @binding(13) var deskB: texture_2d<f32>;
// What is left of the room's own light while the lamp is up: a scrim drawn over the window, as a theatre takes its house lights down. Over the line `open` nothing is drawn: a picture laid above the neck keeps its light. The lamps inside the pieces are not touched, so a note that sounds out of the pool still glows.
fn left(px: vec2f) -> vec3f { if (d.view.y + px.y / d.ppm < d.open) { return vec3f(1.); } return d.study.yzw; }
// Clay outside the pool keeps more of the room than the paper does. A real room would not do that. It is a choice about the picture, as when a printer holds back part of a photograph: the letters on the clay are dark, and taken down as far as the paper they fell to 2.3 to 1 (tools/clay.cjs). Under the lamp nothing is held back.
override KEEP: f32 = .60;
fn kept(px: vec2f, clay: f32, seen: f32) -> vec3f { return mix(left(px), vec3f(1.), KEEP * clay * (1. - min(seen, 1.))); }
// The disc of the lamp, mirrored in ink, as mirror() has the window.
fn mirrorDesk(mm: vec2f, n: vec3f, rough: f32) -> vec3f {
  let o = vec3f(mm, 0.); let v = normalize(i.eye.xyz - o); let to = d.desk.at.xyz - o; let far2 = dot(to, to); let l = to / sqrt(far2); let omega = 3.14159265 * d.desk.at.w * d.desk.at.w * l.z / far2;
  let a = rough * rough; let w = min(1., a + .5 * sqrt(omega / 3.14)); let h = normalize(l + v); let nv = max(dot(n, v), .05); let nl = max(dot(n, l), 0.); let f0 = mix(.040, .012, smoothstep(.4, .6, rough));
  return d.desk.light.rgb * omega * nl * ggxD(max(dot(n, h), 0.), w) * (a * a) / (w * w) * schlick(dot(v, h), f0) / (4. * nv * mix(1., nl, .5) + 1e-3) * GLOSS;
}
@group(1) @binding(14) var castT: texture_2d<f32>;
// It comes in low, so a fibre that leans towards it catches far more of it than one that leans away.
fn inkThrows(px: vec2f, tilt: vec2f) -> vec3f {
  let s = 1. / d.size; let k = max(1.5, .05 * d.ppm); let c = textureSampleLevel(castT, lin, px * s, 0.).rgb; let y = lumi(c); if (y < 1e-5) { return vec3f(0.); }
  let from_ = vec2f(textureSampleLevel(castT, lin, (px + vec2f(k, 0.)) * s, 0.).a - textureSampleLevel(castT, lin, (px - vec2f(k, 0.)) * s, 0.).a, textureSampleLevel(castT, lin, (px + vec2f(0., k)) * s, 0.).a - textureSampleLevel(castT, lin, (px - vec2f(0., k)) * s, 0.).a) * d.ppm / (2. * k);
  return c * clamp(1. + dot(tilt, from_) / y, .1, 3.5);
}
fn lumi(c: vec3f) -> f32 { return dot(c, vec3f(.2126, .7152, .0722)); }
@fragment fn fsRoom(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let q = vec2i(p.xy); let S = goes(turnR, p.xy); let light = mix(textureLoad(roomA, q, 0).rgb, textureLoad(roomB, q, 0).rgb, S); let clay = mix(textureLoad(clayA2, q, 0).w, textureLoad(clayB2, q, 0).w, S); var lamp = vec4f(0.); if (d.study.x > 0.) { lamp = mix(textureLoad(deskA, q, 0), textureLoad(deskB, q, 0), S) * d.study.x; } if (clay > .995) { return vec4f(light * kept(p.xy, 1., lamp.a) + lamp.rgb, 1.); }
  let dir = mix(textureLoad(dirA, q, 0), textureLoad(dirB, q, 0), S); let s = textureLoad(sheet0, q, 0); let b = textureLoad(sheet1, q, 0); let lean = clamp(1. + dot(b.xy, dir.xy), .25, 2.2); let mm = d.view + p.xy / d.ppm; let n = normalize(vec3f(b.xy, 1.));
  var o = kept(p.xy, clay, lamp.a) * (light * mix(s.rgb * lean, vec3f(1.), clay) + (1. - clay) * mirror(mm, n, b.z, dir.z / max(1. - clay, .05))) + (1. - clay) * (textureLoad(sheet2, q, 0).rgb * select(GLOWD, GLOWN, d.night > .5) + inkThrows(p.xy, b.xy) * stockOf(d.night > .5) * s.rgb);      // what the ink gives off, and what that throws on the paper and the print round it, is its own light: the scrim does not touch it
  // The lamp hangs low and to one side, so it rakes the paper: every fibre and every ridge of ink has a bright flank and a dark one, and they turn as the lamp moves.
  if (lamp.a > 0. || clay > 0.) { let to = d.desk.at.xy - mm; let rake = clamp(1. + dot(b.xy, to) / d.desk.at.z, .15, 2.6); o += lamp.rgb * mix(s.rgb * rake, vec3f(1.), clay) + mirrorDesk(mm, n, b.z) * lamp.a * (1. - clay); }
  return vec4f(o, 1.);
}

struct Q { @builtin(position) p: vec4f, @location(0) @interpolate(flat) org: vec2f, @location(1) @interpolate(flat) w: f32, @location(2) @interpolate(flat) layer: u32, @location(3) @interpolate(flat) ember: f32 };
@group(1) @binding(0) var tiles: texture_2d_array<f32>;
@group(1) @binding(1) var roomT: texture_2d<f32>;
fn quad(i: u32, org: vec2f, size: vec2f) -> vec4f { let c = org + vec2f(f32(i & 1u), f32(i >> 1u)) * size; return vec4f(c.x / d.size.x * 2. - 1., 1. - c.y / d.size.y * 2., 0., 1.); }
@group(1) @binding(4) var clayL: texture_2d<f32>;
@vertex fn vsTile(@builtin(vertex_index) i: u32, @location(0) a: vec4f) -> Q { return Q(quad(i, a.xy, d.tile.xx), a.xy, a.z, u32(a.w), fract(a.w)); }      // the fraction says how far this lamp reddens as it dims
@vertex fn vsLift(@builtin(vertex_index) i: u32, @location(0) a: vec4f) -> Q { return Q(quad(i, a.xy, d.tile.yy), a.xy, a.z, u32(a.w), 0.); }
// A filament reddens as it dims. From Planck's law through the CIE eye curves, 2800 K at full: at level x its red goes as x^-.090, green as x^.055 and blue as x^.42, beside its brightness. Light passes through the clay one colour at a time, so this is exact and nothing is traced again.
// Loud notes throw their light further. The lamp's own face is held back above HOLD, as a photographer holds back a lamp when printing, so its middle stays hotter than its edge and its colour stays rich. What it throws on the paper and its neighbours is untouched.
@group(1) @binding(2) var sheetA: texture_2d<f32>;
@group(1) @binding(3) var sheetB: texture_2d<f32>;
// A lamp's light runs low over the paper, so it finds every fibre and every ridge of ink, and wet ink answers with a glint.
// The wall that gives it off is 2.8 mm high. Weighed by how much each part of it sends to level paper, the light comes from two thirds of the way up, so a fibre that leans towards it by s gets 1 + s o / 1.9 times as much, o mm away.
override GRAZE: f32 = 1.; const RISE: f32 = 1.9;
fn lampOn(px: vec2f, to: vec2f) -> vec3f {
  let s = textureLoad(sheetA, vec2i(px), 0); let b = textureLoad(sheetB, vec2i(px), 0); let l = max(length(to), 1e-3); let e = to / l; let o = max(l - 4.4, .2); let lean = clamp(1. + GRAZE * dot(b.xy, e) * min(o, 9.) / RISE, .15, 3.2);
  let low = normalize(vec3f(e * o, RISE)); let h = normalize(low + vec3f(0., 0., 1.)); let a = max(b.z * b.z, .02); let c = max(dot(normalize(vec3f(b.xy, 1.)), h), 0.); let k = c * c * (a * a - 1.) + 1.; let glint = s.a * .05 * a * a / (k * k) / max(low.z, .15) / 4.;
  return s.rgb * lean + min(glint, 1.5) / select(.449, .0194 * STOCKN, d.night > .5);
}
override FACE: f32 = 1.5; override FACED: f32 = 1.; override HOLD: f32 = 9.; override GIVE: f32 = .22;      // 9: the face and what it throws are one light and keep their true ratio
@fragment fn fsGlow(q: Q) -> @location(0) vec4f {
  let clay = textureLoad(roomT, vec2i(q.p.xy), 0).w; let own = clay * (1. - smoothstep(5.2, 6.2, length(q.p.xy - q.org - .5 * d.tile.x) / d.ppm)); let w = q.w * mix(select(FACED, FACE, d.night > .5), min(q.w, HOLD + GIVE * max(q.w - HOLD, 0.)) / max(q.w, 1e-4), own);
  let light = textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb; var on = vec3f(1.); if (clay < .995) { on = mix(lampOn(q.p.xy, (q.org + .5 * d.tile.x - q.p.xy) / d.ppm), vec3f(1.), smoothstep(.35, .95, clay)); }      // a sliver of clay in a pixel must not turn the light on dark paper into light on white
  return vec4f(light * on * w * pow(vec3f(max(q.w, .01)), q.ember * vec3f(-.090, .055, .42)), 0.);
}
@fragment fn fsLift(q: Q) -> @location(0) vec4f { let at = vec2i(q.p.xy); let was = textureLoad(roomT, at, 0).rgb; return vec4f(max((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - was) * q.w, -.35 * was - step(0., q.w) * 9.) * mix(textureLoad(sheetA, at, 0).rgb, vec3f(1.), textureLoad(clayL, at, 0).w) * left(q.p.xy), q.w); }      // the last number tells the film how far this piece is lifted; a piece that is pressed runs the same way backwards, a little

// ---- What lit ink throws on the paper ----  Ink stands proud, as enamel does, so its side looks out over the paper. A small piece of it that stands h high shines on level paper r away with h / (r r + h h)^1.5: strong close by, and an eighth twice as far off.
// Every lit spot shines on every other, so the light is gathered in a pyramid of ever wider blurs, weighed in face.js (casting) to follow that law. Nothing is drawn round a mark: a ring lights its own inside, two lines side by side light the paper between them.
// The fourth number is the same light weighed by 1 / sqrt(r r + h h): its slope is how much of the light comes in from the side, and from which side. Light from all round cancels out, as it does inside a ring.
fn four(uv: vec2f, k: f32) -> vec4f { let s = k / vec2f(textureDimensions(src)); var o = textureSampleLevel(src, lin, uv, 0.) * 2.; for (var i = 0; i < 4; i++) { o += textureSampleLevel(src, lin, uv + (vec2f(f32(i & 1), f32(i >> 1u)) * 2. - 1.) * s, 0.) * 1.5; } return o / 8.; }
@fragment fn fsSeed(@builtin(position) p: vec4f) -> @location(0) vec4f { let c = four(p.xy * 2. / vec2f(textureDimensions(src)), .5).rgb; return vec4f(c, lumi(c)); }
@fragment fn fsWide(@builtin(position) p: vec4f) -> @location(0) vec4f { return four(p.xy * 2. / vec2f(textureDimensions(src)), 1.); }
@fragment fn fsCast(@builtin(position) p: vec4f) -> @location(0) vec4f { return four(p.xy * .5 / vec2f(textureDimensions(src)), .75); }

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
@group(1) @binding(3) var albA: texture_2d<f32>;
@group(1) @binding(4) var albB: texture_2d<f32>;
@group(1) @binding(5) var turnF: texture_2d<f32>;
// Gran Turismo 7's film curve, Polyphony Digital 2025 (MIT). Its shoulder there aims past full and is cut off, so white ran flat from about one and a half times paper white. Here it aims at full exactly and never gets cut: a lit face and the window in a glaze keep their shape.
const PK = 2.5;
fn curve(x: f32) -> f32 {
  let k = .556; if (x < .444 * PK) { return mix(.538 * pow(max(x, 0.) / .538, 1.28), x, smoothstep(0., .538, x)); }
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
// A screen cannot show every rich colour the film can. Cutting off what does not fit leaves a lit face flat, with one channel stuck at full. This eases it in by darkening, not by paling: a glowing orange goes to amber, not to pink. But paper beside an orange lamp would then get darker as the light on it grows, which light cannot do. So a colour that is not rich is paled as well, by just enough that its brightness keeps up with a gently rounded copy of the true one (NEEDA to NEEDB).
override HOT: f32 = .65; override KNEE: f32 = .58; override PALE: f32 = 1.; override NEEDA: f32 = .62; override NEEDB: f32 = .86; override VIVID: f32 = .7;
fn fit(c0: vec3f) -> vec3f {
  let y = max(dot(c0, vec3f(.2126, .7152, .0722)), 0.); let lo = min(c0.r, min(c0.g, c0.b)); var c = select(c0, mix(vec3f(y), c0, y / max(y - lo, 1e-5)), lo < 0.);
  let hi = max(c.r, max(c.g, c.b)); let rich = 1. - min(c.r, min(c.g, c.b)) / max(hi, 1e-5); let k = mix(.98, KNEE, smoothstep(.45, .85, rich)); if (hi <= k) { return c; }
  let to = 1. - (1. - k) * exp(-(hi - k) / (1. - k)); let has = y * to / hi; let round = select(NEEDA + (NEEDB - NEEDA) * (1. - exp(-(y - NEEDA) / (NEEDB - NEEDA))), y, y < NEEDA);
  let e = PALE * (1. - smoothstep(.62, .74, rich)) * (round - has); let lack = .5 * (e + sqrt(e * e + .0004)) * smoothstep(k, k + .05, hi); return saturate(mix(c * to / hi, vec3f(to), saturate(lack / max(to - has, 1e-4))));
}
// By day the picture is balanced for the window, as a camera is: the paper is a soft neutral white and not cream. Night keeps its warmth.
override BALANCE: f32 = 1.;
fn film(c7: vec3f) -> vec3f { let c709 = c7 * mix(vec3f(1.), vec3f(.972, 1.002, 1.075), BALANCE * (1. - step(.5, d.night)));
  let c = max(vec3f(dot(c709, vec3f(.627404, .329283, .043313)), dot(c709, vec3f(.069097, .919540, .011362)), dot(c709, vec3f(.016391, .088013, .895595))), vec3f(0)) * 2.5;
  let u = toI(c); let s = vec3f(curve(c.x), curve(c.y), curve(c.z)); let top = toI(vec3f(PK)).x; let k = mix(1. - smoothstep(.98, 1.16, u.x / top), 1., VIVID);
  let q = fromI(vec3f(toI(s).x, u.yz * k)); let o = min(mix(s, q, HOT), vec3f(PK)) / PK;
  return fit(vec3f(dot(o, vec3f(1.660491, -.587641, -.072850)), dot(o, vec3f(-.124550, 1.132900, -.008349)), dot(o, vec3f(-.018151, -.100579, 1.118730))));
}
fn hash(p: vec2u) -> f32 { var x = (p.x * 73856093u) ^ (p.y * 19349663u); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; return f32((x ^ (x >> 16u)) >> 8u) / 16777216.; }
fn look(q: vec2i) -> vec4f { let p = clamp(q, vec2i(0), vec2i(d.size) - 1); if (d.swap >= 1.) { return textureLoad(albB, p, 0); } return mix(textureLoad(albA, p, 0), textureLoad(albB, p, 0), goes(turnF, vec2f(p) + .5)); }      // the colour a point is made of, and how much of it is clay
fn grey(c: vec4f) -> f32 { return dot(c.rgb, vec3f(.3, .5, .2)); }
fn side(q: vec2i, veil: vec3f) -> vec3f { return film(mix(textureLoad(hdr, clamp(q, vec2i(0), vec2i(d.size) - 1), 0).rgb, veil, d.glare) * d.exposure); }
// A hand that slides the neck uncovers a part that has no light yet. The paper and the strings simply run on there, taken from a bare strip between two frets near the edge (edge: where it starts and how wide, left and right), until the hand lets go and the rest is traced.
fn fold(o: f32, w: f32) -> f32 { return w * abs(fract(o / w * .5) * 2. - 1.); }
fn within(p: vec2f) -> vec2f {
  var q = p; let e = select(d.edge.zw, d.edge.xy, q.x < 0.); if ((q.x < 0. || q.x > d.size.x) && e.y > 0.) { q.x = e.x + fold(select(q.x - d.size.x, -q.x, q.x < 0.), e.y); }
  let h = 3. * d.ppm; if (q.y < 0.) { q.y = h - fold(-q.y, h); } else if (q.y > d.size.y) { q.y = d.size.y - h + fold(q.y - d.size.y, h); } return clamp(q, vec2f(0.), d.size - .01);
}
@fragment fn fsFilm(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let at = within((p.xy - d.pan) / d.zoom); let q = clamp(vec2i(at), vec2i(0), vec2i(d.size) - 1); let uv = at / d.size; let still = d.zoom == 1. && all(d.pan == vec2f(0)); let raw = select(textureSampleLevel(hdr, lin, uv, 0.), textureLoad(hdr, q, 0), still); var c = raw.rgb; 
  let veil = textureSampleLevel(blur, lin, uv, 0.).rgb; c = mix(c, veil, d.glare); var o = film(c * d.exposure);
  // A lit piece is far brighter than the paper or the letter on it, so a pixel shared by two of them would look all lit and the edge would turn to steps.
  // Find the purest bit of each side close by, film each by itself, then share the pixel between them.
  let down = 1. - saturate((raw.a - 1.) * 2.);      // a lifted piece has moved off the outline this goes by, and it is never a lit one
  let me = look(q); let e1 = abs(look(q + vec2i(1, 0)) - look(q - vec2i(1, 0))); let e2 = abs(look(q + vec2i(0, 1)) - look(q - vec2i(0, 1))); let e3 = max(e1, e2);
  if (max(max(e3.x, e3.y), max(e3.z, e3.w)) > .06 || (me.w > .002 && me.w < .998)) {
    var w1 = vec2f(-9., 9.); var g1 = vec2f(-9., 9.); var pw = array<vec2i, 2>(q, q); var pg = array<vec2i, 2>(q, q);
    for (var j = -2; j <= 2; j++) { for (var i = -2; i <= 2; i++) { let at2 = q + vec2i(i, j); let c2 = look(at2); let far = .012 * f32(i * i + j * j); let y = grey(c2);
      if (c2.w - far > w1.x) { w1.x = c2.w - far; pw[0] = at2; } if (8. * c2.w + far < w1.y) { w1.y = 8. * c2.w + far; pw[1] = at2; } if (y - far * .5 > g1.x) { g1.x = y - far * .5; pg[0] = at2; } if (y + far * .5 < g1.y) { g1.y = y + far * .5; pg[1] = at2; } } }
    let a = look(pw[0]).w; let b = look(pw[1]).w; let rim = smoothstep(.45, .9, a - b) * down;
    if (rim > 0.) { o = mix(o, mix(side(pw[1], veil), side(pw[0], veil), saturate((me.w - b) / (a - b))), rim); }
    else if (b > .97 && down > 0.) { let hi = grey(look(pg[0])); let lo = grey(look(pg[1])); let k2 = smoothstep(.15, .35, hi - lo) * down; if (k2 > 0.) { o = mix(o, mix(side(pg[1], veil), side(pg[0], veil), saturate((grey(me) - lo) / (hi - lo))), k2); } }
  }
  let s = select(1.055 * pow(o, vec3f(1. / 2.4)) - .055, 12.92 * o, o < vec3f(.0031308)); let g = vec2u(p.xy); return vec4f(s + (hash(g) + hash(g + 977u) - 1.) / 255., 1.);
}
