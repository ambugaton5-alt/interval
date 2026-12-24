// Every kind of change, at random moments, while the band plays. Simulated time.
//   node dev/ensemble/proof/changes.mjs [songs]
// Counts notes sent too late, jumps to another bar of the same chart, doubled notes and long silences from the drums.
import fs from 'node:fs'; import { Transport } from '../../src/ensemble/transport.mjs'; import { drummers } from '../try-band.mjs'; import { rng } from '../../src/ensemble/theory.mjs';
const SR = 48000, songs = +(process.argv[2] || 120), TEXT = ['| E7 | A7 | E7 | E9 | A7 | A#dim7 | E7 | C#7 | F#m7 | B7 | E7 C#7 | F#7 B7 |', '| Am7 | D7 | Gmaj7 | E7 |', '| Dm7 | G7 | Cmaj7 | A7 | Dm7 |', '| C | G | Am | F | C | G | F | F |'], STYLE = ['shuffle', 'rock', 'funk', 'swing', 'neosoul', 'grunge'];
const map = B => JSON.stringify([...new Map(B.map(b => [b.ci, b.chords.map(c => c.sym).join()])).entries()].sort((a, b) => a[0] - b[0])), out = { songs, changes: 0, refused: 0, late: 0, wrongBar: 0, doubled: 0, silences: 0, kinds: {}, notes: 0, faults: [] };
for (let i = 0; i < songs; i++) {
  const r = rng(i, 'fuzz'), loop = r() < .75, posts = []; let F = 0, late = 0, why = '', leg = null;
  const tr = new Transport({ drummers, post: m => { if (m.k === 'post') for (const n of m.list) { if (n.k === 'on') posts.push(n); if (n.f < F - 200) late++; } }, tell: m => { if (m.k !== 'segment') return; if (leg && why) { const f = m.zero + (m.start / 1680 * 60 / m.bpm + m.lead) * SR, t = ((f - leg.zero) / SR - leg.lead) * leg.bpm / 60 * 1680, o = leg.bars.findLast(b => b.at <= t + 2), n = m.bars.findLast(b => b.at <= m.start + 2); if (o && n && map(leg.bars) === map(m.bars) && t < leg.end - 2 && o.ci !== n.ci) { out.wrongBar++; out.faults.push([i, why, o.ci, n.ci]); } } leg = m; } });
  tr.load({ text: TEXT[i % 4], bpm: 90 + r() * 60 | 0, style: STYLE[i % 6], seed: i, seconds: [40, 70, 110, 300][r() * 4 | 0], loop, ending: !loop }); tr.play(0); let next = 1 + r() * 9;
  for (; F < 150 * SR && tr.on; F += 512) {
    tr.advance(F); if (F / SR <= next) { if (late) break; continue; }
    out.changes++; const k = r(); why = k < .22 ? 'tempo' : k < .36 ? 'style' : k < .48 ? 'text' : k < .6 ? 'seconds' : k < .7 ? 'key' : k < .8 ? 'chord' : 'undo'; out.kinds[why] = (out.kinds[why] || 0) + 1;
    try { tr.change(s => { if (why === 'tempo') s.setTempo(80 + r() * 80 | 0); else if (why === 'style') { const v = STYLE[r() * 6 | 0]; s.set({ style: v, bpm: 80 + r() * 70 | 0 }); } else if (why === 'text') s.set({ text: TEXT[r() * 4 | 0] }); else if (why === 'seconds') s.set({ seconds: 30 + r() * 200 | 0 }); else if (why === 'key') s.setKey('F major'); else if (why === 'chord') s.setChord(1, 0, 'G7'); else s.undo(); }, why); } catch (e) { out.refused++; const m = e.message.slice(0, 80); (out.why ||= {})[m] = (out.why[m] || 0) + 1; }
    next += .2 + r() * 9;
  }
  if (late) { out.late += late; out.faults.push([i, why, 'late', late, +(F / SR).toFixed(1)]); }
  posts.sort((a, b) => a.f - b.f); out.notes += posts.length; const D = posts.filter(p => p.ch === 'drums'), seen = new Set(); for (let j = 1; j < D.length; j++) if (D[j].f - D[j - 1].f > 4.5 * SR) { out.silences++; out.faults.push([i, 'silence', +((D[j].f - D[j - 1].f) / SR).toFixed(1)]); }
  let dup = 0; for (const p of posts) { const k = p.ch + (p.lane || p.m) + Math.round(p.f / 480); if (seen.has(k)) dup++; seen.add(k); } if (dup > posts.length * .01) { out.doubled += dup; out.faults.push([i, 'doubled', dup]); }
}
fs.mkdirSync('dev/ensemble/out/listen', { recursive: true }); fs.writeFileSync('dev/ensemble/out/listen/changes.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1)); process.exitCode = out.late || out.wrongBar || out.doubled || out.silences ? 1 : 0;
