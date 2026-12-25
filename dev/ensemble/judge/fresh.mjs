// Charts written on 22 Dec 2026 after the arranger repairs, to see whether they hold on music that did not shape them. Do not tune against these.
//   node dev/ensemble/judge/fresh.mjs [path to a copy of the engine] [phrases.json, to add the soloist]
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { measure, verdict } from './music.mjs';
const root = pathToFileURL((process.argv[2] || process.cwd()) + '/dev/').href, { Song, audit } = await import(root + 'src/ensemble/song.mjs'), { drummers } = await import(root + 'ensemble/try-band.mjs'), { T } = await import(root + 'src/ensemble/theory.mjs'), { physical } = await import(root + 'ensemble/physical.mjs'), { sing } = await import(root + 'src/ensemble/players.mjs'), { limits } = JSON.parse(fs.readFileSync(new URL('./limits.json', import.meta.url)));
const solo = process.argv[3], bank = solo && JSON.parse(fs.readFileSync(solo)), { improvise } = solo ? await import(root + 'src/ensemble/solo.mjs') : {};
export const FRESH = [
  { style: 'shuffle', bpm: 122, key: 'G mixolydian', text: '| G7 | G7 | C7 | G7 | C7 | C7 | G7 | E7 | A7 | D7 | G7 C7 | G7 D7 |' },
  { style: 'funk', bpm: 98, key: 'A dorian', text: '| Am9 | Am9 | D9 | D9 | Am9 | Am9 | Cmaj7 | D9 |' },
  { style: 'slowblues', bpm: 62, key: 'C minor', meter: '12/8', text: '| Cm7 | Fm7 | Cm7 | Cm7 | Fm7 | Fm7 | Cm7 | Cm7 | Ab7 | G7 | Cm7 | G7 |' },
  { style: 'rock', bpm: 134, key: 'D mixolydian', text: '| D | C | G | D | D | C | G | A |' },
  { style: 'grunge', bpm: 104, key: 'F# minor', text: '| F#5 | D5 | A5 | E5 | F#5 | D5 | B5 | C#5 |' },
  { style: 'soul68', bpm: 66, key: 'Bb major', meter: '6/8', text: '| Bb | Gm7 | Eb | F7 | Bb | D7 | Eb | Ebm |' },
  { style: 'neosoul', bpm: 82, key: 'E minor', text: '| Em9 | A13 | Dmaj9 | Gmaj7 | Cmaj9 | B7 | Em9 | Em9 |' },
  { style: 'swing', bpm: 148, key: 'Bb major', text: '| Cm7 | F7 | Bbmaj7 | Ebmaj7 | Am7b5 | D7 | Gm7 | Gm7 |' },
  { style: 'gallop', bpm: 152, key: 'D minor', text: '| D5 | Bb5 | C5 | D5 | D5 | F5 | G5 | A5 |' },
  { style: 'lowriff', bpm: 112, key: 'B minor', text: '| B5 | B5 | G5 | A5 | B5 | B5 | D5 | E5 |' },
];
const seconds = 128, all = {}; let sum = 0, tracks = 0, bad = 0;
for (const d of FRESH) { const F = [], P = []; for (const seed of [41, 42, 43, 44]) { const s = new Song({ seconds, loop: false, ending: true, ...d, seed }, { drummers }), sc = s.score(), a = audit(sc), p = physical(s.events(), { style: sc.styleObj, sheet: s.sheet(), bpm: sc.bpm }); P.push(a.wrong.length + (a.bassAt - a.root) + p.bad.length); if (solo) improvise(sc, { bank, seed, sing });
    const B = sc.tl.bars, parts = Object.entries(sc.tracks).filter(([k, v]) => v.length && !['gtrR', 'gtr3'].includes(k)).map(([name, v]) => ({ name, notes: v.filter(n => name === 'drums' || n.m != null && n.art !== 'dead').map(n => { const b = B.findLast(b => b.at <= n.t + T / 24) || B[0]; return { bar: b.i, pos: Math.max(0, Math.round((n.t - b.at) / T * 12)), m: name === 'drums' ? n.lane : n.m, v: n.v, d: n.d / T }; }) }));
    const v = verdict(measure({ bars: B.map(b => ({ beats: b.len / T })), parts }, { changes: sc.tl.changes.slice(1).map(c => c.t / T) }), limits); F.push(v); sum += v.length; tracks++; if (!v.length) all.clean = (all.clean || 0) + 1; for (const x of v) all[x.k] = (all[x.k] || 0) + 1; }
  bad += P.reduce((x, y) => x + y, 0); console.log(d.style.padEnd(10), 'faults', F.map(v => v.length).join(' '), '| wrong notes, bass or hands', P.join(' '), '|', [...new Set(F.flatMap(v => v.map(x => x.k)))].join(', ')); }
console.log('total', sum, 'in', tracks, 'tracks, wrong notes, bass or hands', bad, JSON.stringify(all));
