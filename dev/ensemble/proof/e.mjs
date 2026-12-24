// The risk, as sound. One lick of yours, played eight times with a small change of
// placement each time. The band says nothing about its first guesses. Once two of
// them were right, it lands on your last note with you. Then the same take with
// that turned off, and a take where you change the ending just after it has learned.
//   node dev/ensemble/proof/e.mjs [--render]
import fs from 'node:fs'; import { drummers } from '../try-band.mjs'; import { parse } from '../../src/ensemble/chart.mjs'; import { player, run, sound, tell } from '../live.mjs'; import { T } from '../../src/ensemble/theory.mjs';
const dir = 'dev/ensemble/out/listen/E/', render = process.argv.includes('--render'), bpm = 104; fs.mkdirSync(dir, { recursive: true }); const out = {};
const chart = parse('| Bm7 | E9 | Bm7 | E9 |', { bpm, key: 'B dorian' }), at = b => (b - 1) * 4, wob = [0, .012, -.01, .015, -.008, .01, .004, -.012];
const lick = (b, k, end = 2.5) => [[0, 'F#4', .45, .72], [.5, 'A4', .45, .68], [1, 'B4', .7, .74], [1.75, 'A4', .7, .7], [end, 'D5', 1.9, .84]].map(([x, n, d, v], i) => [at(b) + x + wob[(k + i) % 8], n, d, v]);
for (const [name, meet, changed] of [['landing with you', true, false], ['same take, never lands', false, false], ['you change the ending', true, true]]) {
  const L = [...Array(8)].flatMap((_, k) => lick(5 + k * 4, k, changed && k === 5 ? 3.25 : 2.5)), t = player(L, { bpm }), s = run({ song: { chart, style: 'funk', drummers, seconds: 110 }, mode: 'short', seed: 5, meet }, t, { bars: 38 }), g = s.log.filter(l => ['catch', 'silent guess'].includes(l.k) && l.result).map(l => ({ bar: l.bar + 1, seconds: +(s.secs(l.t ?? 0) + .12).toFixed(1), what: l.k === 'catch' ? 'played it' : 'guessed in silence', result: l.result }));
  out[name] = g; console.log('\n' + name + '\n' + g.map(x => `  bar ${x.bar}, ${x.seconds} s: ${x.what}, ${x.result}`).join('\n')); const file = dir + name.replace(/[ ,]+/g, '-'); fs.writeFileSync(file + '.txt', tell(s)); if (render) { const r = await sound(s, t, file + '.wav'); console.log('  ', r.ears.lufs, 'LUFS', r.ears.peak, 'dBTP, late', r.late); }
}
fs.writeFileSync(dir + 'landing.json', JSON.stringify(out, null, 1)); void T;
