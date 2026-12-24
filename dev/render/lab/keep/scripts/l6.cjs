const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b] of list) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.replace(a, () => b); } return s; };
const out = {};
out['sheet.wgsl'] = edit('sheet.wgsl', [
  [`  let age = st.t.x - .5 * st.t.y * (1. - st.t.w) * (2. * (.5 - sin(asin(clamp(1. - 2. * tau, -1., 1.)) / 3.))); var a`, `  let age = st.t.x - select(u, 1. - u, st.p.z > .5) * st.t.y * (1. - st.t.w); var a`],
  ['fn shine(st: Mark, tau: f32) -> vec3f { let a = st.q.x; let b = st.q.y; if (a + b < .004) { return vec3f(0.); } let j = sqrt(a * b); let s = tau * st.q.z; return st.lamp.rgb * (j + st.q.w * ((a - j) * exp(-s / 14.) + (b - j) * exp(-(st.q.z - s) / 14.))); }', 'fn shine(st: Mark, tau: f32) -> f32 { let a = st.q.x; let b = st.q.y; if (a + b < .004) { return 0.; } let j = sqrt(a * b); let s = tau * st.q.z; return saturate(j + st.q.w * ((a - j) * exp(-s / 14.) + (b - j) * exp(-(st.q.z - s) / 14.))); }'],
  ['damp = exp(-v.age / DAMP) * v.on;\n  return Lay(c0 * v.on, st.tone.rgb, film, damp, shine(st, tau) * v.on,', 'damp = exp(-v.age / DAMP) * v.on; let hot = shine(st, tau);\n  return Lay(c0 * v.on, mix(st.tone.rgb, st.lamp.rgb, hot), film, damp, st.lamp.rgb * hot * v.on,'],
]);
out['show.wgsl'] = edit('show.wgsl', [
  ['@group(1) @binding(10) var tri: sampler;', '@group(1) @binding(9) var sheet2: texture_2d<f32>;\n@group(1) @binding(10) var tri: sampler;'],
  ['override GLOSS: f32 = 1.; override ENVK: f32 = .24;', 'override GLOSS: f32 = 1.; override ENVK: f32 = .24; override GLOWD: f32 = .10; override GLOWN: f32 = .16;'],
  ['+ s.rgb * b.w * select(.10, .30, d.night > .5) * vec3f(.0240, .0235, .0235))', '+ textureLoad(sheet2, q, 0).rgb * select(GLOWD, GLOWN, d.night > .5))'],
]);
out['face.js'] = edit('face.js', [
  ['glazes, EMBER, relief, keyOf,', 'glazes, EMBER, keyOf,'],
  ["rep = dev.createSampler({ magFilter: 'linear', minFilter: 'linear',", "rep = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear',"],
  ["(fs === 'fsRoom' ? ['gloss', 'envk'] : ['stockn', 'front', 'dry', 'wide', 'raised', 'skip', 'creep', 'yule', 'mottle', 'pits', 'toothd', 'toothn', 'shade'])", "(fs === 'fsRoom' ? ['gloss', 'envk', 'glowd', 'glown'] : ['stockn', 'front', 'damp', 'drink', 'wide', 'bite', 'proud', 'skip', 'creep', 'yule', 'cloud', 'pits', 'hair', 'toothd', 'toothn', 'liftd', 'liftn'])"],
  ["sheet: draw('vsFull', 'fsSheet', [HF, HF])", "sheet: draw('vsFull', 'fsSheet', [HF, HF, HF])"],
  ["const RL = relief(), reliefT = tex('rgba32float', RL.n, RL.n, CP); Q.writeTexture({ texture: reliefT }, RL.data, { bytesPerRow: RL.n * 16 }, [RL.n, RL.n]);", "const reliefT = tex(HF, 1, 1, CP); let paperT = reliefT, tooth = 0;      // smooth until its fibres are made\n{ const w = new Worker('paper.js'); w.onmessage = ({ data: { n, levels } }) => { w.terminate(); if (ended) return; const t = dev.createTexture({ format: HF, size: [n, n], mipLevelCount: levels.length, usage: CP }); levels.forEach((d, l) => Q.writeTexture({ texture: t, mipLevel: l }, d, { bytesPerRow: (n >> l) * 8 }, [n >> l, n >> l])); paperT = t; wake(); }; w.onerror = e => console.error('paper: ' + e.message); }"],
  ["inkB = dev.createBuffer({ size: 288,", "inkB = dev.createBuffer({ size: 320,"],
  ["strB = dev.createBuffer({ size: 32 * 48,", "strB = dev.createBuffer({ size: 32 * 64,"],
  ["size: (list_.length + FIRST_MARK) * 48,", "size: (list_.length + FIRST_MARK) * 80,"],
  ['V.s0, V.s1, V.over,', 'V.s0, V.s1, V.s2, V.over,'],
  ["s1: tex(HF, W, H, RT),", "s1: tex(HF, W, H, RT), s2: tex(HF, W, H, RT),"],
  ["d = new Float32Array(72), n = b.night,", "d = new Float32Array(80), n = b.night,"],
  ["+(q.get('grain') || 1)]); d.set(ink.soak(b), 16);", "+(q.get('grain') || 1) * tooth]); d.set(ink.soak(b), 16);"],
  ['d.set(ink.dents(), 36); return d;', 'd.set(ink.dents(), 36); d.set(ink.lines(performance.now() / 1000), 52); return d;'],
  ["s1 = V.s1.createView();", "s1 = V.s1.createView(), s2 = V.s2.createView();"],
  ["colorAttachments: [s0, s1].map(", "colorAttachments: [s0, s1, s2].map("],
  ["[null, reliefT.createView(), rep, { buffer: strB }", "[null, paperT.createView(), rep, { buffer: strB }"],
  ["(cur.night ? envNight : envDay).createView(), null, tri])); p.draw(3); for", "(cur.night ? envNight : envDay).createView(), s2, tri])); p.draw(3); for"],
  ["b.lifts.filter(j => b.h[j.i] > .001 && j.have)", "b.lifts.filter(j => Math.abs(b.h[j.i]) > .001 && j.have)"],
  ["const to = b === cur && b.pieces[i].key === hover && live[hover] < .02 && b.lifts[i].have ? 1 : 0;", "const k = b.pieces[i].key, to = b !== cur || !b.lifts[i].have ? 0 : k === held ? -PUSH : k === hover && live[hover] < .02 ? 1 : 0;"],
  ["const n = h + (to - h) * (1 - Math.exp(-dt / (to ? 38 : 13)));", "const n = h + (to - h) * (1 - Math.exp(-dt / (to > 0 ? 38 : 13)));"],
  ["ink.turn(prev, next_, performance.now() / 1000); cur = next_;", "ink.turn(prev, next_, performance.now() / 1000, next_.how === 'step' || next_.how === 'near'); cur = next_;"],
  ["    if (ink.step(performance.now() / 1000)) moving = true;", "    if (ink.step(performance.now() / 1000)) moving = true; if (tooth < 1 && paperT !== reliefT) { tooth = Math.min(1, tooth + dt / 300); moving = true; }"],
  ["next_ = board(st, scene, cam); next_.light(); const lit", "next_ = board(st, scene, cam); next_.how = o.how; next_.light(); const lit"],
  ["  strings: f => { ink.hear(f); wake(); }, ink,", "  strings: f => { ink.hear(f); wake(); }, ink, get paper() { return tooth; },\n  // A finger comes down on a place, moves along to another, or lifts. The paper and the piece answer at once, whatever the sound is doing.\n  press: (s, f) => { if (s == null || !cur) { held = -1; ink.press(null); return wake(); } held = keyOf(s, f); const on = cur.find(s, f); ink.press(cur.at(s, f), !!on?.solid); wake(); },"],
]);
out['face.js'] = (() => { let s = out['face.js']; const a = s.match(/let [^;\n]*\bhover = -1[^;\n]*;/); if (!a) throw new Error('hover'); return s.replace(a[0], () => a[0] + ' let held = -1; const PUSH = .28;      // how far a finger pushes a piece down, in lifts'); })();
out['sound.js'] = edit('sound.js', [
  ["export function levels(into) {", "// What each string is doing: its newest note, how loud its recording is right now, how long since the pluck, and how far it is pushed sharp. Nothing for the held home note, which is on no string of its own.\nexport function strings() {\n  const by = new Map(); if (!ctx) return []; const now = heard();\n  for (const v of voices) { if (typeof v.s !== 'number' || now < v.t || now > v.end) continue; const s = v.key >> 5, was = by.get(s); if (was && was.at >= v.t) continue; const k = (v.pos + Math.max(0, now - v.at) * v.rate) * HOP, j = Math.floor(k), p = v.env[j] || 0; let a = (p + ((v.env[j + 1] || 0) - p) * (k - j)) * Math.min(1.1, v.vel * 1.25); if (v.decay) a *= Math.exp(-Math.max(0, now - v.t - .03) / v.decay); if (v.cut && now > v.cut) a *= Math.exp((v.cut - now) / .04); const f = v.key & 31; by.set(s, { id: v, s, f, a, t: now - v.t, at: v.t, up: v.up, bend: 12 * Math.log2(v.rate / v.base) - (f - v.f) }); }\n  return [...by.values()];\n}\nexport function levels(into) {"],
]);
out['hands.js'] = edit('hands.js', [
  ["function strike(s, f, v = .8, delay = 0) {", "function strike(s, f, v = .8, delay = 0, up = false) {"],
  [".then(x => { ours(x); face.wake(); return x; }, () => null);", ".then(x => { x.up = up; ours(x); face.wake(); return x; }, () => null);"],
  ["strike(o.s, f, v * (1 - .03 * i), i * gap); });", "strike(o.s, f, v * (1 - .03 * i), i * gap, way > 0 === ys[0] > ys.at(-1)); });"],
  ["const quit = p => { if (!p) return;", "const quit = p => { face.press(); if (!p) return;"],
  ["guests.delete(keyOf(s, p.f)); p.f = to;", "face.press(s, to); guests.delete(keyOf(s, p.f)); p.f = to;"],
  ["face.hover(-1); ink(); if (moving || !p.at) return;", "face.hover(-1); ink(); if (moving || !p.at) return; face.press(p.at.s, p.at.f);"],
  ["p.mode = mode; f?.(); };", "p.mode = mode; if (mode === 'pan' || mode === 'strum') face.press(); f?.(); };"],
]);
let ui = fs.readFileSync(D + 'ui.js', 'utf8'); fs.writeFileSync(process.argv[2] + '/ui-grep.txt', ui.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /\.listen\(|hover\b|wake\b|board\.set|face\.set/.test(l)).map(([i, l]) => i + ': ' + l).join('\n'));
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
