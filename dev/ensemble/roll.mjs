// Read a score as text: who plays what, in which slot. A reading aid, not a listening result.
import { T, spell, nameIn } from '../src/ensemble/theory.mjs';
export function roll(x, a = 0, b = a + 2, who = null) {
  const out = [], g = x.chart.m.comp ? 3 : x.styleObj.grid, un = T / g;
  for (let i = a; i < b && i < x.tl.bars.length; i++) {
    const B = x.tl.bars[i], n = Math.round(B.len / un), W = 4; out.push(`— bar ${i + 1} ${B.sec.role} (${B.n + 1}/${B.sec.n}) ${B.chords.map(c => c.sym + (c.t ? '@' + c.t / T : '')).join(' ')}`);
    const head = Array.from({ length: n }, (_, k) => (k % g === 0 ? String(k / g + 1) : '·').padEnd(W)).join(''); out.push('        ' + head);
    const row = (name, ns, f) => { const c = Array(n).fill(''); for (const q of ns) { const k = Math.round((q.t - B.at) / un); if (k >= 0 && k < n) c[k] = c[k] ? c[k] : f(q); } if (c.some(Boolean)) out.push(name.padEnd(8) + c.map(s => (s || '.').padEnd(W)).join('')); };
    for (const [w, ns] of Object.entries(x.tracks)) {
      if (who && !who.includes(w) || w === 'gtrR') continue; const m = ns.filter(q => q.t >= B.at && q.t < B.at + B.len); if (!m.length) continue;
      if (w === 'drums') { for (const l of 'CROHPXSTMFK') row(l, m.filter(q => q.lane === l), q => q.v > .8 ? 'X' : q.v > .55 ? 'x' : q.v > .33 ? 'o' : 'g'); continue; }
      const nm = q => nameIn(x.tl.at(q.t).c, x.chart.key, q.m, false) + (Math.floor(q.m / 12) - 1), by = new Map(); for (const q of m) { const k = Math.round(q.t / 40); (by.get(k) || by.set(k, []).get(k)).push(q); }
      const rows = [...by.values()], top = rows.map(r => r.reduce((p, q) => q.m > p.m ? q : p)), low = rows.filter(r => r.length > 1).map(r => r.reduce((p, q) => q.m < p.m ? q : p));
      row(w, top, q => (q.art === 'dead' ? 'x' : nm(q)) + (q.art === 'ghost' ? 'g' : q.bend ? '^' : q.vib ? '~' : q.art === 'palm' ? '_' : '')); if (low.length && w !== 'bass') row('  low', low.filter(q => q.art !== 'dead'), nm);
      row('  len', rows.map(r => r[0]), q => q.art === 'dead' ? '' : (q.d / T).toFixed(1));
    }
  }
  return out.join('\n');
}
if (process.argv[1]?.endsWith('roll.mjs')) { const { devSong } = await import('./try-band.mjs'); const [s, a, b, seed] = process.argv.slice(2); console.log(roll(devSong(s, { seed: +(seed || 7), seconds: 70 }), +a, +b)); }
