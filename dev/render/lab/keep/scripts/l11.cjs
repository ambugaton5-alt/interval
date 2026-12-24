const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
out['sheet.wgsl'] = edit('sheet.wgsl', [
  ['lines: vec4f /* how both lean */ };', 'lines: vec4f /* how both lean */, own: f32 /* 1 where the gap belongs to a printed mark, 0 to a piece or a name */ };'],
  ['cut: f32, wash: vec4f, pap: f32) -> Lay {', 'cut: f32, own: f32, wash: vec4f, pap: f32) -> Lay {'],
  ['vec4f(gx.y, gy.y, gx.z, gy.z));', 'vec4f(gx.y, gy.y, gx.z, gy.z), own);'],
  ['textureSampleLevel(clearB, lin, flat, 0.).x, soak(', 'textureSampleLevel(clearB, lin, flat, 0.).x, step(.5, f32(m.x)), soak('],
  ['textureSampleLevel(clearA, lin, flat, 0.).x, soak(', 'textureSampleLevel(clearA, lin, flat, 0.).x, step(.5, f32(m.x)), soak('],
  ['open *= 1. - k.cut; t = Thread(', 'open = (1. - mix(k.cut * (1. - k.own), l.cut * (1. - l.own), d.swap)) * (1. - k.cut * k.own) * (1. - l.cut * l.own); t = Thread('],
  ['mix(k.lines, l.lines, d.swap));', 'mix(k.lines, l.lines, d.swap), 0.);'],
  ['let k = 16. * st.t.z;', 'let k = 26. * st.t.z;'],
]);
out['pen.js'] = edit('pen.js', [
  ['if (PRESSED.has(m.kind)) to.pens.set(m.key, pen({ born: t0 }));', 'if (PRESSED.has(m.kind)) to.pens.set(m.key, pen({ born: now + (from ? .07 : .02) }));      // once what was there has mostly gone'],
  ['now - p.gone < .42) return true;', 'now - p.gone < .34) return true;'],
]);
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
