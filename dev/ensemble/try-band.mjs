import fs from 'node:fs';
import { parse } from '../src/ensemble/chart.mjs';
import { compose } from '../src/ensemble/ensemble.mjs'; import { FAMILY } from '../src/ensemble/styles.mjs';
export const drummers = JSON.parse(fs.readFileSync(new URL('../src/ensemble/drummers.json', import.meta.url)));
// Development charts. None of these is an evaluation chart.
export const DEV = {
  shuffle: ['| A7 | D7 | A7 | A7 | D7 | D7 | A7 | F#m7 | B7 | E7 | A7 D7 | A7 E7 |', 114, '4/4'],
  funk: ['| Em7 | A13 | Em9 | A7 |', 106, '4/4'],
  slowblues: ['| Gm7 | Gm7 | Cm7 | Gm7 | Cm9 | Cm7 | Gm7 | Gm7 | Eb7 | D7 | Gm7 Cm7 | Gm7 D7 |', 58, '12/8'],
  rock: ['| A | G | D | A | F#m | G | D | E |', 126, '4/4'],
  grunge: ['| D | F | C | G |', 116, '4/4'],
  soul68: ['| G | Bm | C | C D | Em | Bm | Am | D |', 58, '6/8'],
  neosoul: ['| Dm9 | G7sus4 | Cmaj9 | Am9 |', 84, '4/4'],
  swing: ['| Gm9 | C13 | Fmaj9 | D7 | Gm9 | C13 | Fmaj9 | F6 |', 132, '4/4'],
  gallop: ['| E5 | C5 | D5 | E5 | G5 | D5 | C5 | D5 |', 154, '4/4'],
  lowriff: ['| B5 | B5 | B5 | C5 |', 120, '4/4'],
};
/** Any other style gets a plain chart. */
export const anySong = (s, o = {}) => { if (DEV[s]) return devSong(s, o); const st = FAMILY[s], minor = ['metal', 'thrash', 'powermetal', 'doom', 'stoner', 'death', 'blackmetal', 'djent', 'thall', 'hardcore', 'synthwave', 'trap', 'gfunk', 'acid', 'trance', 'dembow', 'house', 'italo', 'hiphop', 'salsa', 'rumba', 'afrobeat'].includes(s); return compose({ chart: parse(o.text || (st.shade ? '| Am9 | D9 | Gmaj9 | Cmaj7 |' : minor ? '| Em | C | G | D |' : '| G | Em | C | D |'), { bpm: st.bpm, meter: st.meter || '4/4', key: o.key || null }), style: s, seed: 7, drummers, ...o }); };
export const devSong = (s, o = {}) => { const [t, bpm, m] = DEV[s]; return compose({ chart: parse(t, { bpm: o.bpm || bpm, meter: m, key: o.key || { shuffle: 'A mixolydian', lowriff: 'B phrygian', gallop: 'E minor' }[s] || null }), style: s, seed: 7, drummers, ...o }); };
if (process.argv[1]?.endsWith('try-band.mjs')) for (const s of process.argv[2] ? [process.argv[2]] : Object.keys(DEV)) {
  const out = [];
  for (const a of ['talk', 'plan', 'alone']) {
    const t0 = performance.now(), x = devSong(s, { approach: a }); out.push(a + ' ' + x.cost + ' ' + (performance.now() - t0).toFixed(0) + 'ms');
    if (a !== 'talk') continue;
    console.log(s, '·', x.chart.key.name, x.tl.bars.length + ' bars', (x.len / 1680 / x.bpm * 60).toFixed(0) + 's', Object.entries(x.tracks).map(([k, v]) => k + ':' + v.length).join(' '));
    console.log('  hook', x.hook.shape, x.hook.score, x.hook.made.map(n => n.m + '/' + (n.deg || '·')).join(' '), '· said', x.said.map(q => q.bar + ' ' + q.how + ' ' + q.like).join(', '));
    console.log('  parts', x.ledger.filter(l => l.kind === 'parts').map(l => l.role + ': ' + Object.values(l.picks).join(', ')).join(' | '));
    const tk = x.ledger.flatMap(l => l.talk); console.log('  talk', tk.length, tk.slice(0, 4).map(l => `${l.who} ${l.from} → ${l.to} (${l.because})`).join('; '));
  }
  console.log('  cost', out.join(' · '));
}
