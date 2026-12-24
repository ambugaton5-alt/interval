const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
out['show.wgsl'] = edit('show.wgsl', [
  ["return vec4f((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - textureLoad(roomT, at, 0).rgb) * mix(", "let was = textureLoad(roomT, at, 0).rgb; return vec4f(max((textureLoad(tiles, vec2i(q.p.xy - q.org), q.layer, 0).rgb - was) * q.w, -.35 * was - step(0., q.w) * 9.) * mix("],
  ["vec3f(1.), textureLoad(clayL, at, 0).w) * q.w, q.w); }      // the last number tells the film how far this piece is lifted", "vec3f(1.), textureLoad(clayL, at, 0).w), q.w); }      // the last number tells the film how far this piece is lifted; a piece that is pressed runs the same way backwards, a little"],
]);
out['face.js'] = edit('face.js', [['const PUSH = .28;', 'const PUSH = .34;'], ["'liftd', 'liftn', 'inkn']", "'liftd', 'liftn', 'inkn', 'fresh']"]]);
out['board.js'] = edit('board.js', [["oct && !i.hot ? .30 : 1)", "oct && !i.hot ? (night ? .32 : .46) : 1)"]]);
out['pen.js'] = edit('pen.js', [["press: (p, on, deep = .24) =>", "press: (p, on, deep = on ? .46 : .34) =>"]]);
out['sheet.wgsl'] = edit('sheet.wgsl', [
  ['override INKN: f32 = .84;', 'override INKN: f32 = .84; override FRESH: f32 = 1.1;      // how much more ink lies along a line while it is freshly gone over\n'],
  ['struct Laid { on: f32, age: f32 };', 'struct Laid { on: f32, age: f32, more: f32 };'],
  ['return Laid(o, a);', 'var more = 0.; if (st.p.x >= 0.) { let b = st.p.x - u * st.p.y; if (b > 0.) { more = smoothstep(0., .03, b) * exp(-b / 1.4); } } return Laid(o, a, more);'],
  ['return Lay(c0.x * v.on,', 'return Lay(saturate(c0.x * v.on * (1. + FRESH * v.more)),'],
]);
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
