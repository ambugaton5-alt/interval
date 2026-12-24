const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
out['face.js'] = edit('face.js', [
  ['performance.now() / 1000', 'clock()', 6],
  ['// ---- Showing ----\n', '// ---- Showing ----\nconst clock = () => state.clock ?? performance.now() / 1000;      // seconds, for everything the ink does; can be stopped, to look at one moment\n'],
  ['ink.soak(b)', 'ink.soak(b, clock())'], ['ink.soak(o)', 'ink.soak(o, clock())'],
  ["'liftd', 'liftn']", "'liftd', 'liftn', 'inkn']"],
]);
out['pen.js'] = edit('pen.js', [['const soak = b => { const t = performance.now() / 1000 - ', 'const soak = (b, now) => { const t = now - ']]);
out['sheet.wgsl'] = edit('sheet.wgsl', [
  ['override BITE: f32 = .075; override PROUD: f32 = .040;', 'override BITE: f32 = .15; override PROUD: f32 = .10; override INKN: f32 = .84;'],
  ['override CREEP: f32 = .013;', 'override CREEP: f32 = .011;'],
  ['fn coat(under: vec3f, tone: vec3f, thick: f32, night: bool) -> vec3f { return select(', 'fn coat(under: vec3f, tone: vec3f, thick: f32, night: bool) -> vec3f { return select('],
  ['mix(under, tone, saturate(1.06', 'mix(under, tone * INKN, saturate(1.06'],
]);
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
