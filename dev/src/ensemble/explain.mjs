// Point at one bar that matters, using only notes somebody really played.
import { T, mod, guides, nameIn, functionOf, degOf, tone, low } from './theory.mjs';
import { NAME } from './song.mjs';
const SKIP = new Set(['drums', 'gtrR', 'gtr3']), DEG = d => ({ 1: 'root', b3: 'minor third', 3: 'third', 4: 'fourth', 5: 'fifth', b5: 'flat fifth', '#5': 'sharp fifth', 6: 'sixth', b7: 'seventh', 7: 'major seventh', bb7: 'seventh', 9: 'ninth', b9: 'flat ninth', '#9': 'sharp ninth', 11: 'eleventh', '#11': 'sharp eleventh', 13: 'thirteenth', b13: 'flat thirteenth', 2: 'second' })[d] || d;
const OPEN = [64, 59, 55, 50, 45, 40];
/** Where a note sits on a guitar in standard tuning. String 1 is the thinnest. */
export function spotFor(m, near = 7) { while (m < 40) m += 12; while (m > 86) m -= 12; let b = null; OPEN.forEach((o, i) => { const f = m - o; if (f < 0 || f > 22) return; const v = Math.abs(f - near) + (f === 0 ? 1 : 0) + Math.max(0, f - 15) * 3; if (!b || v < b.v) b = { v, string: i + 1, fret: f, m }; }); return b; }
const real = n => n.m != null && !['dead', 'ghost'].includes(n.art);

/** Every audible step across a chord change, strongest first. */
export function steps(score, { from = 0, to = Infinity } = {}) {
  const out = [], tl = score.tl, key = score.chart.key;
  tl.changes.forEach((g, i) => {
    const n = tl.changes[i + 1]; if (!n || n.t < from || n.t >= to || g.c.nc || n.c.nc || n.c === g.c || g.sec.role === 'intro' || g.sec !== n.sec) return;
    for (const [who, ns] of Object.entries(score.tracks)) {
      if (SKIP.has(who)) continue;
      const before = ns.filter(x => real(x) && x.t < n.t - 20 && x.t >= Math.max(g.t, n.t - T * 4) && x.t + x.d > n.t - T * 2.1), after = ns.filter(x => real(x) && x.t >= n.t - 20 && x.t < Math.min(n.end, n.t + T * 2.1)); if (!before.length || !after.length) continue;
      const topA = Math.max(...before.map(x => x.m)), topB = Math.max(...after.map(x => x.m));
      for (const a of before) for (const b of after) {
        const s = b.m - a.m; if (!s || Math.abs(s) > 2) continue; const f = g.c.tones.find(t => t.pc === mod(a.m)), z = n.c.tones.find(t => t.pc === mod(b.m)); if (!f || !z) continue;
        const guide = guides(g.c).includes(f.deg), home = guides(n.c).includes(z.deg), chroma = !key.scale.some(k => k.pc === f.pc);
        let v = (Math.abs(s) === 1 ? 1 : .55) * (guide ? 1.5 : .8) * (home ? 1.35 : 1) + (chroma ? .45 : 0) + (a.m === topA && b.m === topB ? .5 : 0) + (a.role === 'hook' || who === 'lead' ? .6 : 0) + Math.min(a.d, b.d) / T * .12 - Math.max(0, (n.t - a.t) / T - 2) * .15; if (who === 'bass') v -= .3;
        out.push({ v, who, bar: tl.barAt(g.t).i, at: n.t, from: { t: a.t, d: a.d, m: a.m, name: nameIn(g.c, key, a.m), deg: f.deg, chord: g.sym }, to: { t: b.t, d: b.d, m: b.m, name: nameIn(n.c, key, b.m), deg: z.deg, chord: n.sym }, chroma, fn: functionOf(g.c, n.c, key), sec: g.sec.role });
      }
    }
  });
  return out.sort((x, y) => y.v - x.v);
}
/** One decisive bar: the notes, who plays them, what changes, what to try, and how to hear it alone. */
export function decisive(score, o = {}) {
  const s = steps(score, o)[0]; if (!s) return color(score);
  const tl = score.tl, b = tl.bars[s.bar], z = tl.barAt(s.to.t), way = s.to.m < s.from.m ? 'falls' : 'rises', size = Math.abs(s.to.m - s.from.m) === 1 ? 'a half step' : 'a whole step', A = spotFor(s.from.m), B = spotFor(s.to.m, A.fret), who = NAME[s.who];
  const because = s.fn.role === 'secondary dominant' ? `${s.from.chord} isn’t from the key. It is there to point at ${s.to.chord}, and ${s.from.name} is the note doing the pointing.` : s.fn.role === 'dominant' ? `${s.from.chord} wants to go home, and this is the note that takes it there.` : s.chroma ? `${s.from.name} isn’t in the key, so it asks for an answer.` : `It is one small move, and it changes what every other note means.`;
  return {
    bar: s.bar + 1, to: z.i + 1, who: s.who, from: s.from, land: s.to, sec: s.sec, value: +s.v.toFixed(2),
    say: `Listen to the ${who} going into bar ${z.i + 1}. ${s.from.name}, the ${DEG(s.from.deg)} of ${s.from.chord}, ${way} ${size} to ${s.to.name}, the ${DEG(s.to.deg)} of ${s.to.chord}. ${because}`,
    try: `Play ${s.from.name} at string ${A.string}, fret ${A.fret}, over ${s.from.chord}. When the chord changes, move to ${s.to.name} at string ${B.string}, fret ${B.fret}. Then stay on ${s.from.name} instead, and hear what doesn’t happen.`,
    spots: [A, B], alone: { only: [s.who], from: b.at, to: z.at + z.len }, together: { from: b.at, to: z.at + z.len },
  };
}
/** When the chords don't move, one color does the work. */
function color(score) {
  const key = score.chart.key, major = [0, 2, 4, 5, 7, 9, 11], minor = [0, 2, 3, 5, 7, 8, 10]; let best = null;
  for (const [who, ns] of Object.entries(score.tracks)) { if (SKIP.has(who)) continue; for (const n of ns) { if (!real(n)) continue; const g = score.tl.at(n.t); if (g.c.nc || g.sec.role === 'intro') continue; const s = mod(n.m - key.pc), base = key.scale.some(k => mod(k.pc - key.pc) === 3) ? minor : major; let v = (base.includes(s) ? 0 : 1.4) + Math.min(2, n.d / T) * .4 + (n.role === 'hook' ? .5 : 0) + (guides(g.c).includes(degOf(g.c, n.m)) ? .3 : 0) - (s === 0 || s === 7 ? 1 : 0); if (!best || v > best.v) best = { v, who, n, g }; } }
  if (!best) return null; const { who, n, g } = best, b = score.tl.barAt(n.t), nm = nameIn(g.c, key, n.m), A = spotFor(n.m), d = degOf(g.c, n.m), hm = nameIn(null, key, key.pc), H = spotFor(key.pc + 60, A.fret);
  return { bar: b.i + 1, to: b.i + 1, who, from: { t: n.t, d: n.d, m: n.m, name: nm, deg: d, chord: g.sym }, land: null, sec: g.sec.role, value: +best.v.toFixed(2), say: `The chords hardly move here, so one note gives the place its color. In bar ${b.i + 1} the ${NAME[who]} plays ${nm}, the ${DEG(d)} of ${g.sym}.`, try: `Hold ${nm} at string ${A.string}, fret ${A.fret}, then let it go to ${hm} at string ${H.string}, fret ${H.fret}. Which one sounds finished?`, spots: [A, H], alone: { only: [who], from: b.at, to: b.at + b.len }, together: { from: b.at, to: b.at + b.len } };
}
/** Why one player did what they did in a bar, in their own words. */
export function because(score, bar, who = null) {
  const L = score.ledger.filter(l => l.bar <= bar), at = L.filter(l => l.kind === 'bars').at(-1), part = L.filter(l => l.kind === 'parts').at(-1), out = [];
  for (const t of [...(part?.talk || []), ...(at?.talk || [])]) { if (who && t.who !== who) continue; const [w, ...r] = t.because.split(': '), other = r.length ? w : null; out.push({ who: t.who, from: t.from, to: t.to, say: other && other !== 'everyone' ? `The ${NAME[t.who]} went from “${t.from}” to “${t.to}” because of the ${NAME[other]}: “${r.join(': ')}.”` : other ? `The ${NAME[t.who]} went from “${t.from}” to “${t.to}”. ${r.join(': ').replace(/^./, c => c.toUpperCase())}.` : `The ${NAME[t.who]} chose “${t.to}” over “${t.from}”.` }); }
  return out;
}
export { tone, low };
