'use strict';
// node tools/inks.cjs   Can the inks be told apart, by day and by night, and read on their paper? In Node, a second.
const path = require('path'), at = f => require('url').pathToFileURL(path.join(__dirname, '..', f)).href;
const lab = v => { const M = [[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]], f = M.map(r => { const x = r.reduce((s, k, i) => s + k * Math.min(1, Math.max(0, v[i])), 0) / r.reduce((s, k) => s + k, 0); return x > .008856 ? Math.cbrt(x) : 7.787 * x + 16 / 116; }); return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])]; };
function apart([L1, a1, b1], [L2, a2, b2]) {      // CIEDE2000
  const R = Math.PI / 180, C = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = .5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7))); a1 *= 1 + G; a2 *= 1 + G; const c1 = Math.hypot(a1, b1), c2 = Math.hypot(a2, b2), h = (a, b) => (Math.atan2(b, a) / R + 360) % 360, h1 = h(a1, b1), h2 = h(a2, b2); let d = c1 * c2 ? h2 - h1 : 0; if (d > 180) d -= 360; if (d < -180) d += 360;
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin(d / 2 * R), L = (L1 + L2) / 2, cc = (c1 + c2) / 2, H = !(c1 * c2) ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2, T = 1 - .17 * Math.cos((H - 30) * R) + .24 * Math.cos(2 * H * R) + .32 * Math.cos((3 * H + 6) * R) - .2 * Math.cos((4 * H - 63) * R);
  const Rc = 2 * Math.sqrt(cc ** 7 / (cc ** 7 + 25 ** 7)), t = 30 * Math.exp(-(((H - 275) / 25) ** 2)), x = (L2 - L1) / (1 + .015 * (L - 50) ** 2 / Math.sqrt(20 + (L - 50) ** 2)), y = (c2 - c1) / (1 + .045 * cc), z = dH / (1 + .015 * cc * T); return Math.sqrt(x * x + y * y + z * z - Math.sin(2 * t * R) * Rc * y * z);
}
(async () => {
  const B = await import(at('board.js')), Y = v => .2126 * v[0] + .7152 * v[1] + .0722 * v[2], LAMPS = 1.26 /* how bright the lamps make the sheet on the screen */; let right = 0, wrong = 0; const ok = (w, c, ...x) => { if (c) right++; else { wrong++; console.log('WRONG', w, ...x); } };
  const NOTES = ['ink', 'home', 'root', 'colour', ...[2, 3, 4, 5, 6, 7].map(i => 'hue:' + i)], AREAS = ['C', 'A', 'G', 'E', 'D', 'n5', 'n6'].map(k => 'box:' + k).concat('first', 'second');
  for (const night of [false, true]) {
    const when = night ? 'by night' : 'by day', see = n => B.tone(n, night).map(v => v * LAMPS * (night && n.startsWith('box:') ? 1 / LAMPS : 1)), paper = Y(B.STOCK[night ? 1 : 0]) * LAMPS, stands = n => { const y = Y(see(n)); return (Math.max(y, paper) + .05) / (Math.min(y, paper) + .05); }; let near = [99];
    // What a note is printed in says what it is, so no two of these may be taken for one another.
    NOTES.forEach((a, i) => NOTES.slice(i + 1).forEach(b => { const d = apart(lab(see(a)), lab(see(b))); if (d < near[0]) near = [d, a, b]; ok(`${a} and ${b} are far enough apart ${when}`, d >= 15.5, d.toFixed(1)); }));
    for (const n of NOTES) ok(`${n} can be read ${when}`, stands(n) >= (night ? 5.5 : n === 'root' ? 3.7 : 4.2), stands(n).toFixed(1));
    // An area says where something lies. It is softer, so that no box looks like a step or a role.
    for (const a of AREAS) { const [d, b] = NOTES.map(b => [apart(lab(see(a)), lab(see(b))), b]).sort((p, q) => p[0] - q[0])[0]; ok(`area ${a} is not ${b} ${when}`, d >= 9, d.toFixed(1)); const c = Math.hypot(...lab(see(a)).slice(1)); ok(`area ${a} is soft ${when}`, c < 40, c.toFixed(0)); }
    console.log(`${when}: the two note inks nearest to each other are ${near[1]} and ${near[2]}, ${near[0].toFixed(1)} apart`);
    const g = B.glazes(night), G = ['ivory', 'root', 'home', 'colour', 'step 2', 'step 3', 'step 4', 'step 5', 'step 6', 'step 7'].map((n, i) => [n, [...g.slice(i * 16, i * 16 + 3)]]); let n2 = [99]; G.forEach(([a, x], i) => { ok(`a dark letter can be read on ${a} ${when}`, (Y(x) * .8 + .05) / .062 >= 4.2, a); G.slice(i + 1).forEach(([b, y]) => { const d = apart(lab(x.map(v => v * .8)), lab(y.map(v => v * .8))); if (d < n2[0]) n2 = [d, a, b]; ok(`clay ${a} and ${b} are far enough apart ${when}`, d >= 14.5, d.toFixed(1)); }); }); console.log(`  and of the clays ${n2[1]} and ${n2[2]}, ${n2[0].toFixed(1)}`);
  }
  // The papers of the chord cards: home, away, tension, at rest and while the chord plays. Read from the page's own styles.
  const css = require('fs').readFileSync(path.join(__dirname, '..', 'ideas.css'), 'utf8'), lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), J = ['home', 'away', 'tension'], says = (a, b) => (Math.max(Y(a), Y(b)) + .05) / (Math.min(Y(a), Y(b)) + .05);
  for (const [i, when, ink, plain] of [[0, 'by night', '#d8cdb8', '#37322c'], [1, 'by day', '#25201c', '#f4f1ea']]) for (const on of ['', '-on']) {
    const p = J.map(j => lin([...css.matchAll(new RegExp(`--p-${j}${on}:(#[0-9a-f]{6})`, 'g'))][i][1])), bar = J.map(j => lin([...css.matchAll(new RegExp(`--do-${j}:(#[0-9a-f]{6})`, 'g'))][i][1])), part = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => apart(lab(p[a]), lab(p[b])));
    ok(`the three papers part ${when}${on}`, Math.min(...part) >= 9.5, part.map(x => x.toFixed(1))); ok(`home and away differ in lightness ${when}${on}`, lab(p[1])[0] - lab(p[0])[0] >= 4, (lab(p[1])[0] - lab(p[0])[0]).toFixed(1));
    J.forEach((j, k) => { ok(`words on ${j} ${when}${on}`, says(p[k], lin(ink)) >= 4.5, says(p[k], lin(ink)).toFixed(1)); ok(`the bar on ${j} ${when}${on}`, says(p[k], bar[k]) >= 3, says(p[k], bar[k]).toFixed(1)); ok(`${j} is not plain paper ${when}${on}`, apart(lab(p[k]), lab(lin(plain))) >= 12); });
  }
  console.log(right + ' right, ' + wrong + ' wrong'); process.exitCode = wrong ? 1 : 0;
})();
