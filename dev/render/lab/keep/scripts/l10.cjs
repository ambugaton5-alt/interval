const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';
const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b, c = 1] of list) { const n = s.split(a).length - 1; if (n !== c) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 140)); s = s.split(a).join(b); } return s; }, out = {};
out['board.js'] = edit('board.js', [
  ["const css = (c, a = 1) =>", "// How much of the paper a tint of strength a covers. The strengths are chosen by eye, as a screen mixes them; ink on paper adds up as light does.\nconst share = (a, night) => a >= 1 ? 1 : night ? a < .2 ? a * .4 : a : Math.max(0, (.604 - ((.80 * (1 - a) + .07 * a + .055) / 1.055) ** 2.4) / .597);\nconst css = (c, a = 1) =>"],
  [" / ${a})` : k => k === 'paper' ? '#fff'", " / ${share(a, night)})` : k => k === 'paper' ? '#fff'"],
  ["g.globalAlpha = k === 'ink' && !small ? firm(.82) : 1;", "g.globalAlpha = k === 'ink' && !small ? as === 'cover' ? share(firm(.82), night) : firm(.82) : 1;"],
  ["(night ? .32 : .46) : 1)", ".32 : 1)"],
]);
out['sheet.wgsl'] = edit('sheet.wgsl', [['let fine = smoothstep(1.6, 3.2, .19 * d.ppm);', 'let fine = smoothstep(3., 6., .19 * d.ppm);']]);
for (const [f, s] of Object.entries(out)) fs.writeFileSync(D + f, s); console.log('ok');
