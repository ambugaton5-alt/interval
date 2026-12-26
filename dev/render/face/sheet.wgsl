// The sheet, laid again every frame. The tracer gives the light that lands on bare paper; this lays the paper's fibres, the frets, the strings and the ink under it, so what moves is lit, shaded and mirrored like what does not. The marks themselves come from ink.wgsl, each drawn by its own outline. stock.wgsl stands before this file. Lengths in mm, times in seconds.
struct Ink { viewA: vec2f, ppmA: f32, time: f32, pminA: vec2f, psizeA: vec2f, neck: vec4f /* fret ratio, first fret, hand, last wire */, n: f32, gap: f32, two: f32, tooth: f32, rule: vec4f /* the column where the frets make way for the string names, how many frets, top and bottom of the neck */, ruleA: vec4f, lamp: vec4f /* middle of the window, half its width */, lampE: vec4f /* its light, half its height */, eye: vec4f, dents: array<vec4f, 8> /* where, how deep, 1 under a piece and 0 under a finger */ };
struct Str { a: vec4f /* y, width, fret it is stopped at, throw with its direction */, b: vec4f /* where it was plucked, how much of the first shape is left, first tone, third */, c: vec4f /* second tone, where it starts, where it is bent, 1 if there */, d: vec4f /* how far it is bent, lean, the fret where it is held fast, how far apart its windings lie, 0 for a plain one */ };
@group(0) @binding(2) var<uniform> i: Ink;
@group(1) @binding(1) var paperT: texture_2d<f32>;
@group(1) @binding(2) var rep: sampler;
@group(1) @binding(3) var<storage, read> strs: array<Str, 32>;
@group(1) @binding(5) var clayA: texture_2d<f32>;
@group(1) @binding(6) var clayB: texture_2d<f32>;
@group(1) @binding(7) var turnS: texture_2d<f32>;
@group(2) @binding(0) var pigT: texture_2d<f32>;       // by day how much light the ink swallows, by night its pigment; how much of it
@group(2) @binding(1) var skinT: texture_2d<f32>;      // which way it leans, how wet, how damp the paper is
@group(2) @binding(2) var glowT: texture_2d<f32>;      // light of its own
@group(2) @binding(3) var openT: texture_2d<f32>;      // 0 where a mark keeps strings and frets away

// ---- Strings ----
// A string swings far faster than any eye or lens can follow, so what is seen is where it spends its time. Just after the pluck a sharp corner runs up and down it: each place rests at one edge, crosses at an even speed, and rests at the other, which reads as two fine lines with a thin even veil between. Soon only the pure tone is left, slowest where it turns: a spindle, stronger at its rims.
fn along(x: f32) -> f32 { let h = x * i.neck.z; if (i.neck.x > .9999) { return h / i.neck.y; } return log(max(1e-6, 1. - h * (1. - i.neck.x) / i.neck.y)) / log(i.neck.x); }      // millimetres to frets
fn still(s: f32, w: f32, q: f32) -> f32 { let a = .5 * (w + q); let b = .5 * (w - q); return (abs(s + a) - abs(s + b) - abs(s - b) + abs(s - a)) / (2. * q); }      // share of a spot of size q that a line of width w covers, s from its middle
fn ramp(v: f32) -> f32 { return v * abs(v); }
fn whole(s: f32, w: f32, q: f32) -> f32 { let a = .5 * (w + q); let b = .5 * (w - q); return (ramp(s + a) - ramp(s + b) - ramp(s - b) + ramp(s - a)) / (4. * q); }
fn sweep(y: f32, e1: f32, e2: f32, w: f32, q: f32) -> f32 { let lo = min(e1, e2); let hi = max(e1, e2); if (hi - lo < .02) { return still(y - .5 * (lo + hi), w, q); } return (whole(y - lo, w, q) - whole(y - hi, w, q)) / (hi - lo); }
fn turned(s: f32, A: f32) -> f32 { let a = abs(s); if (a >= A) { return 1.5707963 * a; } return s * asin(clamp(s / A, -1., 1.)) + sqrt(max(0., A * A - s * s)); }
fn swung(s: f32, w: f32, q: f32, A0: f32) -> f32 { let A = max(A0, 1e-3); let a = .5 * (w + q); let b = .5 * (w - q); return ((turned(s + a, A) - turned(s + b, A)) - (turned(s - b, A) - turned(s - a, A))) / (3.14159265 * q); }
fn tent(u: f32, p: f32) -> f32 { return select((1. - u) / (1. - p), u / p, u < p); }
struct Thread { wrap: f32 /* how much ink its windings leave */, cov: f32, edge: f32, slope: f32, wide: f32, d: f32 /* to its edge while it rests, inside < 0 */ };
// A wound string is printed as an engraver cuts one: hair-fine gaps where one turn of the wire meets the next. From far off they close, and the string is only a little lighter than a plain one, so the thick strings do not shout.
fn wound(x: f32, y: f32, pitch: f32, q: f32) -> f32 { if (pitch <= 0.) { return 1.; } let c = .5 + .5 * cos(6.2831853 * (x + .16 * y) / pitch); return 1. - .34 * mix(.5, c * c * 1.33, smoothstep(2.5, 6., pitch / q)); }
fn thread(mm: vec2f, s: Str, q: f32) -> Thread {
  let past = (mm.x - s.c.y) * i.neck.z; if (s.c.w < .5 || past < -.5) { return Thread(1., 0., 0., 0., 0., 9.); }
  let end = smoothstep(-.10, .10, past); var y = mm.y - s.a.x; let f = along(mm.x); let u = 1. - exp2(-(f - s.a.z) / 12.);
  if (abs(s.d.x) > .001) { let r = 1. - exp2(-max(f - s.d.z, 0.) / 12.); let rb = 1. - exp2(-max(s.c.z - s.d.z, .01) / 12.); y -= s.d.x * select((1. - r) / (1. - rb), r / rb, f < s.c.z); }
  let soft = still(y, s.a.y, .17); let tilt = (still(y + .04, s.a.y, .17) - still(y - .04, s.a.y, .17)) / .08; if (u <= 0. || abs(s.a.w) < .02) { return Thread(wound(mm.x, y, s.d.w, q), still(y, s.a.y, q) * end, soft * end, tilt * end, 0., max(abs(y) - .5 * s.a.y, -past)); }
  let P = s.b.x; let lean = s.d.y * sin(3.14159265 * u); let e1 = s.a.w * tent(u, P) + lean; let e2 = -s.a.w * tent(u, 1. - P) + lean; let f1 = abs(u - P); let f2 = abs(u - (1. - P)); let H = abs(s.b.z * sin(3.14159265 * u) + s.b.w * sin(9.42477796 * u)); let c = s.c.x * sin(6.2831853 * u) + lean;
  let blur = q + s.a.y * smoothstep(.2, 1., abs(e1 - e2)); let half_ = .5 * (f1 + f2); let early = half_ * (still(y - e1, s.a.y, blur) + still(y - e2, s.a.y, blur)) + max(0., 1. - f1 - f2) * sweep(y, e1, e2, s.a.y, q); let cov = mix(swung(y - c, s.a.y, q + .6 * s.a.y * smoothstep(.1, .5, H), H), early, s.b.y); let reach = max(H, .5 * abs(e1 - e2)); let calm = exp(-sq(reach / s.a.y));
  return Thread(mix(.86, wound(mm.x, y, s.d.w, q), calm), cov * end, mix(cov, soft, calm) * end, calm * tilt * end, reach, abs(y) - .5 * s.a.y + 9. * (1. - calm));
}
fn threads(mm: vec2f, at: u32, q: f32) -> Thread {
  let r = i32(round(mm.y / i.gap)); var o = Thread(1., 0., 0., 0., 0., 9.); for (var k = r - 1; k <= r + 1; k++) { if (k < 0 || k > 15) { continue; } let s = strs[at + u32(k)]; if (k != r && abs(s.d.x) < .001) { continue; } let t = thread(mm, s, q); if (t.cov + t.edge > o.cov + o.edge) { o = t; } } return o;
}

// ---- Frets ----  Drawn from the same sums as the notes' own places, so a wire is always exactly where it should be. At the octave the neck starts over, so that wire is broad, like a second nut.
fn wireAt(k: f32) -> f32 { if (i.neck.x > .9999) { return k * i.neck.y; } return i.neck.y * (1. - pow(i.neck.x, k)) / (1. - i.neck.x); }
fn wires(mm: vec2f, r: vec4f, q: f32) -> f32 {
  let ends = saturate((mm.y - r.z) / q + .5) * saturate((r.w - mm.y) / q + .5); if (ends <= 0.) { return 0.; } let k = clamp(floor(along(mm.x) + .5), 1., r.y); let x = wireAt(k); if (abs(x * i.neck.z - r.x) < 4.8) { return 0.; }
  return still(mm.x * i.neck.z - x, select(.22, .60, abs(fract(k / 12. + .001) - .001) < .002), q) * ends;
}

// ---- The sheet ----
override BITE: f32 = .065; override PROUD: f32 = .10; override INKN: f32 = .68; override YULE: f32 = .16; override CLOUD: f32 = .010; override PITS: f32 = .012; override HAIR: f32 = .05; override TOOTHD: f32 = 1.75; override TOOTHN: f32 = 2.1; override LIFTD: f32 = 2.4; override LIFTN: f32 = 1.15; override LAID: f32 = .74; override UNEVEN: f32 = .13; override EDGE: f32 = .45;
fn drinks(tone: vec3f) -> vec3f { return -log(clamp(tone, vec3f(.002), vec3f(.95)) / stockOf(false)); }      // how much light a full film of ink swallows, there and back
fn hides(T: f32) -> f32 { return min(1., 1.06 * (1. - exp(-2.9 * max(T, 0.)))); }      // how much of black paper a film of pale pigment covers
struct Sheet { @location(0) a: vec4f /* its colour beside bare paper, how much ink */, @location(1) b: vec4f /* which way it leans, how rough */, @location(2) c: vec4f /* light of its own */ };
@fragment fn fsSheet(@builtin(position) p: vec4f) -> Sheet {
  let at = vec2i(p.xy); let solid = min(textureLoad(clayB, at, 0).w, mix(textureLoad(clayA, at, 0).w, 1., step(i.two, .5))); if (solid > .995) { return Sheet(vec4f(1., 1., 1., 0.), vec4f(0., 0., 1., 0.), vec4f(0.)); }
  let night = d.night > .5; let stock = stockOf(night); let mm = d.view + p.xy / d.ppm; let pap = stockAt(paperT, rep, mm, d.ppm); let px = 1. / d.ppm;
  let pig = textureLoad(pigT, at, 0); let skin = textureLoad(skinT, at, 0); let shine = textureLoad(glowT, at, 0).rgb; let open = textureLoad(openT, at, 0).r;
  // A printed line wavers a little with the paper it lies on.
  let stray = .016 * (vec2f(wave(mm * 1.7), wave(mm * 1.7 + 80.)) * .7 + smoothstep(3., 6., .19 * d.ppm) * vec2f(wave(mm * 5.3), wave(mm * 5.3 + 40.))) + .22 * pap.xy; var t = threads(mm + stray, 0u, px); var f = wires(mm + stray, i.rule, px);
  if (i.two > .5) { let S = goes(turnS, p.xy); let mA = i.viewA + p.xy / i.ppmA; let u = threads(mA + stray, 16u, px); t = Thread(mix(u.wrap, t.wrap, S), mix(u.cov, t.cov, S), mix(u.edge, t.edge, S), mix(u.slope, t.slope, S), max(u.wide, t.wide), mix(u.d, t.d, S)); f = mix(wires(mA + stray, i.ruleA, px), f, S); }
  // Strings and frets are printed too: a little thinner on the tops of the fibres, a little thicker at the edge.
  let calm = exp(-3. * t.wide); let sg = sqrt(.0007 + .16 * px * px); let rim = exp(-sq((t.d + .032) / sg)) * .026 / sg; let laid = LAID * (1. - UNEVEN * clamp(pap.z, -2.2, 2.2)); let cs = mix(t.cov, 1. - pow(max(1. - t.cov, 0.), select(LIFTD, LIFTN, night)), smoothstep(.12, .5, t.wide)) * open; let Ts = cs * (laid + EDGE * rim * calm) * t.wrap; let Tf = f * open * (laid + .10);
  let string = select(vec3f(.0085, .0070, .0058), vec3f(.624, .552, .423), night); let wire = select(vec3f(.227, .191, .150), vec3f(.266, .227, .168), night); let all = pig.a + Ts + Tf;
  // Bare paper: faint clouds, pits and hairs. Near ink it is a little darker, because light that goes in beside a stroke is lost under it; near wet ink it is damp.
  let near = saturate(t.edge * open + .6 * f * open) * (1. - saturate(cs)); let base = stock * (1. + CLOUD * wave(mm * .17) + CLOUD * .8 * wave(mm * .5 + 9.) + PITS * pap.z + HAIR * pap.w) * (1. - select(YULE, .03, night) * near) * (1. - select(.05, .16, night) * skin.w * (1. - saturate(all)));
  var rho = base; if (night) { rho = mix(rho, wire * INKN, hides(Tf)); rho = mix(rho, string * INKN, hides(Ts)); rho = mix(rho, pig.rgb / max(pig.a, 1e-4) * INKN, hides(pig.a)); } else { rho *= exp(-(pig.rgb + drinks(string) * Ts + drinks(wire) * Tf)); }
  let k = saturate(1.6 * all); let film = min(skin.z, 1.);
  // Which way the surface leans. By day type is pressed in and the paper rolls over into it; by night the ink stands proud. Wet ink lies level, hides the fibres and swells a little.
  var n = -pap.xy * select(TOOTHD, TOOTHN, night) * i.tooth * (1. - .4 * k) * (1. - .9 * film) + select(BITE, -PROUD, night) * (skin.xy + vec2f(0., t.slope * open * select(0., .5, night))) - skin.xy * .012 * film;
  for (var j = 0; j < 8; j++) { let z = i.dents[j]; if (abs(z.z) < .002) { continue; } let v = mm - z.xy; let r = max(length(v), 1e-3); let e = select(sqrt(r * r + 4.) - 2., max(r - 4., 0.), z.w > .5) / 4.; n += v / r * exp(-.88 * e) * (-.124 * cos(.62 * e) - 1.694 * sin(.62 * e)) * z.z / 4.; }
  return Sheet(vec4f(rho / stock, k), vec4f(n, mix(mix(.66, select(.52, .47, night), k), .16, film), pap.z), vec4f(shine, 1.));
}
