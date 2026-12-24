const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
const fret = ' rho = mix(rho, coat(tint, select(vec3f(.227, .191, .150), vec3f(.266, .227, .168), night), 1. - even, night), saturate(fret));';
out['sheet.wgsl'] = edit('sheet.wgsl', [
  // frets first, strings over them
  [fret, ''],
  ['; var rho = mix(tint, coat(tint, string, 1. - even, night), saturate(cs));', '; var rho = mix(tint, coat(tint, select(vec3f(.227, .191, .150), vec3f(.266, .227, .168), night), 1. - even, night), saturate(fret)); rho = mix(rho, coat(tint, string, 1. - even, night), saturate(cs));'],
  // a swinging string has soft rims of equal weight
  ['let early = f1 * still(y - e1, s.a.y, q) + f2 * still(y - e2, s.a.y, q)', 'let blur = q + s.a.y * smoothstep(.2, 1., abs(e1 - e2)); let half_ = .5 * (f1 + f2); let early = half_ * (still(y - e1, s.a.y, blur) + still(y - e2, s.a.y, blur))'],
  ['mix(swung(y - c, s.a.y, q, H), early, s.b.y)', 'mix(swung(y - c, s.a.y, q + .6 * s.a.y * smoothstep(.1, .5, H), H), early, s.b.y)'],
  // ink leaves evenly, with only a hint of the fibres
  ['o *= 1. - smoothstep(hold - .2, hold + .2, gone * 1.4 - .2); }', 'o *= (1. - smoothstep(hold - .6, hold + .6, gone * 2.2 - .6)) * (1. - gone * gone); }'],
  ['let hold = saturate(.5 - .3 * pap);', 'let hold = saturate(.5 - .16 * pap);'],
  ['override DAMP: f32 = 1.5;', 'override DAMP: f32 = .5;'], ['select(.55, .66, night), wet)', 'select(.86, .72, night), wet)'],
  ['override BITE: f32 = .15;', 'override BITE: f32 = .065;'], ['override WIDE: f32 = .085;', 'override WIDE: f32 = .14;'],
  ['vec2f(0., t.slope * open * .8)', 'vec2f(0., t.slope * open * select(0., .5, night))'],
  // by day a line that sounds is richer ink, not paler
  ['return Lay(saturate(c0.x * v.on * (1. + FRESH * v.more)),', 'return Lay(saturate(c0.x * v.on * (1. + FRESH * v.more + select(1.2, 0., d.night > .5) * hot)),'],
  // the gap in a string stays while one mark gives way to another
  [', own: f32 /* 1 where the gap belongs to a printed mark, 0 to a piece or a name */ };', ', own: f32 /* 1 where the gap belongs to a printed mark, 0 to a piece or a name */, gap: f32 /* the whole gap, whether its mark is there yet or not */ };'],
  ['vec4f(gx.y, gy.y, gx.z, gy.z), own);', 'vec4f(gx.y, gy.y, gx.z, gy.z), own, cut * own);'],
  ['mix(k.lines, l.lines, d.swap), 0.);', 'mix(k.lines, l.lines, d.swap), 0., 0.);'],
  ['* (1. - k.cut * k.own) * (1. - l.cut * l.own);', '* (1. - k.cut * k.own) * (1. - l.cut * l.own) * (1. - k.gap * l.gap);'],
]);
out['pen.js'] = edit('pen.js', [
  ['const PICK = 120 / 629, THROW = [2.2, 2, 1.8, 1.6, 1.4, 1.2],', 'const push = [], thick = new WeakMap(), rankOf = t => { let r = thick.get(t); if (!r) { const w = t.map((v, s) => [v.width, s]).sort((a, z) => z[0] - a[0] || a[1] - z[1]); r = t.map((_, s) => w.findIndex(x => x[1] === s)); thick.set(t, r); } return r; };\n  const PICK = 120 / 629, THROW = [1.5, 1.4, 1.25, 1.1, 1, .85],'],
  ['z = Math.round(s / Math.max(1, n - 1) * 5)', 'z = Math.round(rankOf(b.scene.strings)[s] / Math.max(1, n - 1) * 5)'],
  ['Math.min(2.4, THROW[z]', 'Math.min(1.7, THROW[z]'],
  ['m = Math.exp(-h.t / (z < 4 ? .42 : .32));', 'm = Math.exp(-h.t / .16);'],
  ["        if (h.bend) { bent = Math.sign((n - 1) / 2 - y || 1) * Math.min(.36, Math.abs(h.bend) * .18) * GAP; busy = true; }\n      }", "      }\n      if (!at) { const p = push[s] ??= { x: 0, v: 0, f: 0 }, held = h && h.bend && h.f > (t.start || 0), to = held && !calm?.matches ? (h.way ? h.way * down * (b.row(0) > b.row(n - 1) ? -1 : 1) : Math.sign((n - 1) / 2 - y || 1)) * Math.min(.36, Math.abs(h.bend) * .18) * GAP : 0; if (held) p.f = h.f; crit(p, to, 70, tick); if (Math.abs(p.x) > .004 || to) { bent = p.x; busy = true; } else p.x = p.v = 0; if (bent) f = f || p.f; }"],
  ['a2, from, f, 1, bent,', 'a2, from, bent ? push[s].f : f, 1, bent,'],
  ['trails = [], seen = new WeakSet();', 'trails = [], seen = new WeakSet(); let tick = 0;'],
  ['before = now; if (!b) return false;', 'before = now; tick = dt; if (!b) return false;'],
  ['for (const v of notes) if (v.id && !seen', 'for (const v of notes) if (last && v.id && v.id === last.id) last.f = v.f;      // a slide carries the hand along\n    for (const v of notes) if (v.id && !seen'],
  ['last = { s: v.s, f: v.f, at: t };', 'last = { id: v.id, s: v.s, f: v.f, at: t };'],
  ['if (!kin) trails.length = 0;', 'if (!kin) { trails.length = 0; last = null; }'],
  ['pen({ born: now + (from ? .07 : .02) })', 'pen({ born: now + (from ? .10 : .02) })'],
  ['a = hot ? Math.min(1, live[key(m.ends[0])] * 1.6) : 0, z = hot ? Math.min(1, live[key(m.ends[1])] * 1.6) : 0', 'a = hot ? glow(m.ends[0]) : 0, z = hot ? glow(m.ends[1]) : 0'],
  ['  const quick = () =>', '  const glow = e => Math.min(1, Math.max(0, (live[key(e)] || 0) - .04) * 1.5);      // gone no later than the piece it comes from\n  const quick = () =>'],
  ['...(lit ? tone(m.oct ? m.role : m.tone, true) : [0, 0, 0])', '...(lit ? tone(m.oct ? m.role : m.tone, night) : [0, 0, 0])'],
]);
out['sound.js'] = edit('sound.js', [
  ['if (v.cut && v.cut <= at) return; v.g', 'if (v.cut && v.cut <= at) return; if (v.t > at) { try { v.b.stop(); } catch {} v.cut = at; v.end = 0; return; } v.g'],
  ['at: v.t, up: v.up,', 'at: v.t, up: v.up, way: v.way,'],
]);
out['hands.js'] = edit('hands.js', [
  ['p.voice.then(v => v && sound.bend(v, p.u, .0083));', 'const way = Math.sign(dy); p.voice.then(v => { if (v) { v.way = way; sound.bend(v, p.u, .0083); } });'],
  ["go('strum', () => start(p));", "go('strum', () => { start(p); const ys = rows(), up = dy > 0 === ys[0] > ys.at(-1); p.voice?.then(v => { if (v) v.up = up; }); });"],
]);
out['face.js'] = edit('face.js', [['() => room(24), () => me ? need(b.glows.filter(j => live[j.key] > .002), LIT) : [],', '() => room(24), () => me && held >= 0 ? need(b.lifts.filter(j => j.key === held), 48) : [], () => me ? need(b.glows.filter(j => live[j.key] > .002), LIT) : [],']]);
// bend direction: the drag is in screen terms, and y in the picture grows downwards as on the screen
out['pen.js'] = out['pen.js'].replace("(h.way ? h.way * down * (b.row(0) > b.row(n - 1) ? -1 : 1) : Math.sign((n - 1) / 2 - y || 1))", "(h.way || Math.sign((n - 1) / 2 - y || 1))");
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
