// How different is the written music when one chart is played in several styles? Reads out/<prefix>*.events.json.
//   node dev/ensemble/incumbent/compare-styles.mjs [prefix=d-amfcg-]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { here } from './harness.mjs';

const prefix = process.argv[2] || 'd-amfcg-', out = path.join(here, 'out');
const songs = readdirSync(out).filter((f) => f.startsWith(prefix) && f.endsWith('.events.json')).map((f) => ({ id: f.slice(prefix.length, -12), ...JSON.parse(readFileSync(path.join(out, f))) }));
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const jac = (a, b) => { const A = new Set(a), B = new Set(b); if (!A.size && !B.size) return null; let n = 0; for (const x of A) if (B.has(x)) n++; return +(n / (A.size + B.size - n)).toFixed(2); };
const hist = (rows) => { const h = {}; for (const r of rows) h[r] = (h[r] || 0) + 1; return h; };
const barOf = (n, s) => Math.floor((n.sec + 0.06) / (s.secPerBeat * s.beatsPerBar));
// position in the bar on the nearest 1/12 of a beat, wide enough to hold swing and played timing
const cell = (n, s) => { const b = n.sec / s.secPerBeat; return Math.round((((b % s.beatsPerBar) + s.beatsPerBar) % s.beatsPerBar) * 12) % (s.beatsPerBar * 12); };
const grid = (n, s) => Math.round(cell(n, s) / 3) * 3; // nearest sixteenth
const report = {};
for (const s of songs) {
  s.body = s.notes.filter((n) => barOf(n, s) >= 0 && barOf(n, s) < s.bars);
  s.by = (role) => s.body.filter((n) => n.player === role || (role === 'gtr' && n.player === 'gtr2'));
  const roles = {};
  for (const role of ['bass', 'keys', 'gtr', 'synth']) {
    const notes = s.by(role); if (!notes.length) continue;
    const perBar = Array.from({ length: s.bars }, (_, b) => notes.filter((n) => barOf(n, s) === b));
    const chordOf = (b) => s.marks.findLast((m) => m.bar <= b);
    let tones = 0, colour = 0, outside = 0;
    const IV = { maj: [0, 4, 7], min: [0, 3, 7] };
    for (let b = 0; b < s.bars; b++) for (const n of perBar[b]) {
      const c = chordOf(b), i = ((n.midi - c.bass) % 12 + 12) % 12, iv = IV[c.chord.q] || [0, 4, 7], min = c.chord.q === 'min';
      if (iv.includes(i)) tones++; else if ([2, min ? 10 : 11, 9, 5, min ? 5 : 10].includes(i)) colour++; else outside++;
    }
    // distinct bars once each bar is measured from its own root: the size of the vocabulary actually used
    const shapes = new Set(perBar.map((v, b) => v.map((n) => grid(n, s) + ':' + ((n.midi - chordOf(b).bass) % 12 + 12) % 12).sort().join(' ')));
    const rhythms = new Set(perBar.map((v) => [...new Set(v.map((n) => grid(n, s)))].sort((a, b) => a - b).join(' ')));
    roles[role] = { notes: notes.length, attacksPerBar: +(perBar.reduce((a, v) => a + new Set(v.map((n) => grid(n, s))).size, 0) / s.bars).toFixed(1), range: [Math.min(...notes.map((n) => n.midi)), Math.max(...notes.map((n) => n.midi))],
      pitchClasses: Object.fromEntries(Object.entries(hist(notes.map((n) => NAMES[n.midi % 12]))).sort((a, b) => b[1] - a[1])), chordTones: +(tones / notes.length).toFixed(2), addedColour: +(colour / notes.length).toFixed(2), outside: +(outside / notes.length).toFixed(2),
      distinctBars: shapes.size, distinctRhythms: rhythms.size, bar1: perBar[0].map((n) => `${(cell(n, s) / 12 + 1).toFixed(2)}:${NAMES[n.midi % 12]}${Math.floor(n.midi / 12) - 1}`).join(' ') };
  }
  const drums = s.by('drums'), lanes = {};
  for (const lane of [...new Set(drums.map((n) => n.lane))].sort()) {
    const h = hist(drums.filter((n) => n.lane === lane && n.vel > 0.0).map((n) => (grid(n, s) / 3) % 16));
    lanes[lane] = Array.from({ length: 16 }, (_, i) => { const x = (h[i] || 0) / s.bars; return x >= .75 ? 'X' : x >= .35 ? 'x' : x > .1 ? '.' : '-'; }).join('');
  }
  report[s.id] = { v2: s.v2?.style, engine: s.engine, counts: s.counts, bars: s.bars, drums: lanes, drumBars: new Set(Array.from({ length: s.bars }, (_, b) => drums.filter((n) => barOf(n, s) === b).map((n) => n.lane + grid(n, s)).sort().join(' '))).size, roles };
}
const pairs = [];
for (let i = 0; i < songs.length; i++) for (let j = i + 1; j < songs.length; j++) {
  const [a, b] = [songs[i], songs[j]], row = { pair: a.id + ' / ' + b.id };
  for (const role of ['drums', 'bass', 'keys', 'gtr']) {
    const key = (s, f) => s.by(role).map((n) => barOf(n, s) + '|' + f(n, s));
    if (!a.by(role).length || !b.by(role).length) { row[role] = null; continue; }
    row[role] = role === 'drums' ? { lanesAndTimes: jac(key(a, (n, s) => n.lane + grid(n, s)), key(b, (n, s) => n.lane + grid(n, s))) }
      : { sameRhythm: jac(key(a, grid), key(b, grid)), samePitchClasses: jac(key(a, (n) => n.midi % 12), key(b, (n) => n.midi % 12)), sameNoteSameTime: jac(key(a, (n, s) => n.midi % 12 + '@' + grid(n, s)), key(b, (n, s) => n.midi % 12 + '@' + grid(n, s))) };
  }
  pairs.push(row);
}
writeFileSync(path.join(out, prefix + 'comparison.json'), JSON.stringify({ note: 'Overlap is Jaccard, bar by bar, on a sixteenth grid. 1 is identical, 0 shares nothing.', styles: report, pairs }, null, 1));
for (const [id, r] of Object.entries(report)) {
  console.log(`\n${id}  (${r.engine} ${r.v2})  ${JSON.stringify(r.counts)}  distinct drum bars ${r.drumBars}/${r.bars}`);
  for (const [l, g] of Object.entries(r.drums)) console.log('   ' + l + ' ' + g);
  for (const [role, x] of Object.entries(r.roles)) console.log(`   ${role}: ${x.attacksPerBar}/bar, range ${x.range}, chord ${x.chordTones} colour ${x.addedColour} outside ${x.outside}, distinct bars ${x.distinctBars}, rhythms ${x.distinctRhythms}\n      pcs ${JSON.stringify(x.pitchClasses)}\n      bar 1 ${x.bar1}`);
}
console.log(); for (const p of pairs) console.log(JSON.stringify(p));
