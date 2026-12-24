const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
out['board.js'] = edit('board.js', [
  ["as === 'cover' ? (k, a = 1) => k === 'paper' ? '#000' : `rgb(255 255 255 / ${a})` :", "as === 'cover' ? (k, a = 1) => k === 'paper' ? '#000' : `rgb(${!fixed ? '255 0 0' : k === 'grid' ? '0 0 255' : '0 255 0'} / ${a})` :"],
  ["  const W = Math.round(psize[0] * ppm), H = Math.round(psize[1] * ppm), c = new OffscreenCanvas(W, H), g", "  let fixed = false; const W = Math.round(psize[0] * ppm), H = Math.round(psize[1] * ppm), c = new OffscreenCanvas(W, H), g"],
  ["'cover': how much ink lies where, white on black, without the strings, which move.", "'cover': how much ink lies where, without the strings, which move. Red for the marks, green for the type that never changes, blue for the frets, each whole under the others."],
  ["  g.strokeStyle = ink('grid'); for (let f = 1; f <= fr.count; f++) { if (x !== home", "  const under = () => {\n  g.strokeStyle = ink('grid'); for (let f = 1; f <= fr.count; f++) { if (x !== home"],
  ["(n - 1) * GAP + 4.2, 3.0); g.lineCap = 'butt'; }\n", "(n - 1) * GAP + 4.2, 3.0); g.lineCap = 'butt'; }\n  }, marks = () => {\n"],
  ["stamp(g, b, i, night, bare, pen); return c;\n}", "stamp(g, b, i, night, bare, pen);\n  };\n  if (as === 'cover') { marks(); fixed = true; g.globalCompositeOperation = 'lighter'; under(); } else { under(); marks(); } return c;\n}"],
  ["export const FIRST_MARK = 2;      // 0 is what never changes (nut, numbers, string names), 1 the frets", "export const FIRST_MARK = 1;      // 0 is what never changes: nut, numbers, string names, frets"],
  ["// The frets, as shapes, so that they keep their own ink.\nexport const fretShapes = b => Array.from({ length: b.scene.frets.count }, (_, k) => { const x = b.X(b.wire(k + 1)); return [2, x - .6, -2.7, x + .6, (b.n - 1) * GAP + 2.7, 0, 0, 1]; });\n\n", ''],
]);
out['pen.js'] = edit('pen.js', [["rest(0, tone('ink', night), .5); rest(1, tone('grid', night), 1); }", "rest(0, tone('ink', night), .5); }"]]);
out['face.js'] = edit('face.js', [
  ['performance.now() / 1000', 'clock()', 5],
  ['// ---- Showing ----\n', '// ---- Showing ----\nconst clock = () => state.clock ?? performance.now() / 1000;      // seconds, for everything the ink does; can be stopped, to look at one moment\n'],
  ['ink.soak(b)', 'ink.soak(b, clock())'], ['ink.soak(o)', 'ink.soak(o, clock())'], ["'liftd', 'liftn']", "'liftd', 'liftn', 'inkn']"],
  ['marksOf, fretShapes, FIRST_MARK', 'marksOf, FIRST_MARK'], ["rows = [...fretShapes(b).map(r => [r, 1]), ...list_.flatMap(", "rows = [...list_.flatMap("], ["print('cover', 1, 'r8unorm')", "print('cover', 1, 'rgba8unorm')"],
]);
out['pen.js'] = out['pen.js'].replace('const soak = b => { const t = performance.now() / 1000 - ', 'const soak = (b, now) => { const t = now - ');
out['sheet.wgsl'] = edit('sheet.wgsl', [
  ['override BITE: f32 = .075; override PROUD: f32 = .040;', 'override BITE: f32 = .15; override PROUD: f32 = .10; override INKN: f32 = .84;'], ['override CREEP: f32 = .013;', 'override CREEP: f32 = .011;'], ['mix(under, tone, saturate(1.06', 'mix(under, tone * INKN, saturate(1.06'],
  ['edge: f32, cut: f32, wash: vec4f };', 'edge: f32, cut: f32, wash: vec4f, type_: vec2f /* fixed type, frets */, lines: vec4f /* how both lean */ };'],
  ['fn gather(c0: f32, g: vec2f, wide: f32, st: Mark, tau: f32, cut: f32, wash: vec4f, pap: f32) -> Lay {', 'fn gather(c0: vec3f, gx: vec3f, gy: vec3f, around: vec3f, st: Mark, tau: f32, cut: f32, wash: vec4f, pap: f32) -> Lay {'],
  ['return Lay(c0 * v.on,', 'return Lay(c0.x * v.on,'],
  ['g * v.on * st.tone.w, wide * v.on, cut * select(v.on, 1., st.t.x > 60. && st.t.z < 0.), wash);', 'vec2f(gx.x, gy.x) * v.on * st.tone.w, (.25 * c0.x + .125 * around.x) * v.on, cut * select(v.on, 1., st.t.x > 60. && st.t.z < 0.), wash, c0.yz, vec4f(gx.y, gy.y, gx.z, gy.z));'],
  ['let c = textureSampleLevel(coverB, lin, uv, 0.).x; var g = vec2f(0); var s = 0.;', 'let c = textureSampleLevel(coverB, lin, uv, 0.).xyz; var gx = vec3f(0); var gy = vec3f(0); var s = vec3f(0.);'], ['let c = textureSampleLevel(coverA, lin, uv, 0.).x; var g = vec2f(0); var s = 0.;', 'let c = textureSampleLevel(coverA, lin, uv, 0.).xyz; var gx = vec3f(0); var gy = vec3f(0); var s = vec3f(0.);'],
  ['let v = textureSampleLevel(coverB, lin, uv + RIM[k] * e, 0.).x; g += RIM[k] * v;', 'let v = textureSampleLevel(coverB, lin, uv + RIM[k] * e, 0.).xyz; gx += RIM[k].x * v; gy += RIM[k].y * v;'], ['let v = textureSampleLevel(coverA, lin, uv + RIM[k] * e, 0.).x; g += RIM[k] * v;', 'let v = textureSampleLevel(coverA, lin, uv + RIM[k] * e, 0.).xyz; gx += RIM[k].x * v; gy += RIM[k].y * v;'],
  ['return gather(c, g / (3. * WIDE), .25 * c + .125 * s,', 'return gather(c, gx / (3. * WIDE), gy / (3. * WIDE), s,', 2],
  ['max(l.edge, k.edge), 0., mix(k.wash, l.wash, d.swap));', 'max(l.edge, k.edge), 0., mix(k.wash, l.wash, d.swap), mix(k.type_, l.type_, d.swap), mix(k.lines, l.lines, d.swap));'],
  ['  let tr = trail(mm + stray); let ct = tr.cov * open * .5;\n', '  let tr = trail(mm + stray); let ct = tr.cov * open * .5; let fret = l.type_.y * open;\n'],
  ['let near = saturate(l.edge + t.edge * open);', 'let near = saturate(l.edge + t.edge * open + .6 * (l.type_.x + fret));'],
  ['rho = mix(rho, coat(tint, string, 1., night), ct);', 'rho = mix(rho, coat(tint, string, 1., night), ct);\n  let black = select(vec3f(.0085, .0070, .0058), vec3f(.624, .552, .423), night); rho = mix(rho, coat(tint, select(vec3f(.227, .191, .150), vec3f(.266, .227, .168), night), 1. - even, night), saturate(fret)); rho = mix(rho, coat(tint, black, 1. - even, night), saturate(l.type_.x));'],
  ['let k = saturate(max(max(l.cov, cs * exp(-t.wide * 3.)), ct));', 'let k = saturate(max(max(max(l.cov, cs * exp(-t.wide * 3.)), ct), max(l.type_.x, fret)));'],
  ['(l.g + vec2f(0., t.slope * open * .8))', '(l.g + vec2f(0., t.slope * open * .8) + .5 * l.lines.xy + .7 * open * l.lines.zw)'],
]);
fs.writeFileSync(process.argv[2] + '/tones.txt', out['board.js'].match(/export (const|function) tone[\s\S]{0,900}/)?.[0] || out['board.js'].match(/tone = [\s\S]{0,900}/)?.[0] || 'none');
fs.writeFileSync(process.argv[2] + '/inkt.txt', fs.readFileSync(D + 'trace.wgsl', 'utf8').split('\n').map((l, i) => i + 1 + ': ' + l).filter(l => /inkT|inkAt/.test(l)).join('\n'));
if (process.argv[3]) { for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('written'); } else console.log('dry run fine');
