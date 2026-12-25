// A band that listens to its soloist. The backing under a solo used to be one bar of drums sixteen times over; here it starts back, moves to the ride when the solo opens up,
// gets louder with it, sets up the highest note, and says a small word when the soloist breathes. The kick, the backbeat, the bass and the rhythm guitar keep the part they had.
import { T, rng } from '../theory.mjs'; import { looseness } from '../feel.mjs';
/** Styles whose drummer goes to the ride cymbal when things open up. The others stay on the hat and play the fuller hat of the tune. */
export const RIDES = new Set('rock grunge indie pop gallop metal thrash powermetal stoner doom lowriff prog prog70s shuffle slowblues soul68 gospel ballad country hardcore punk ska folk'.split(' '));
/** score: with a solo written into it. runs: [{ a, z }]. said: what the soloist did and when. */
export function support(score, runs, said, notes) {
  const st = score.styleObj, len = score.chart.m.len; score.swells = []; if (!runs.length || !notes.length) return score;
  for (const { a, z } of runs) {
    const D = score.tracks.drums, bars = Math.round((z - a) / len); if (bars < 8) continue; const mine = notes.filter(n => n.t >= a && n.t < z); if (!mine.length) continue;
    const top = said.find(x => x.at >= a && x.at < z && / peak$/.test(x.src)), peak = top ? Math.round((top.at - a) / len) * len + a : a + Math.round(bars * .72) * len, open = a + Math.round((peak - a) / len * .5 / 2) * 2 * len; score.swells.push({ a, z, open, peak });
    if (!D?.length || st.drums?.jazz || st.noDrums || st.exact) continue; const r = rng(score.seed, 'support', a), bar = t => Math.floor((t - a) / len), here = n => n.t >= a && n.t < z, big = n => 'TMF'.includes(n.lane), filled = new Set(D.filter(n => here(n) && big(n)).map(n => bar(n.t)));
    // The tune's own hat and ghost notes, for a drummer who stays on the hat. Bars with a fill in them are no use.
    const tune = score.sections.find(s => ['return', 'state'].includes(s.role) && s.n >= 4 && (s.at >= z || s.end <= a)), src = tune && [0, 1, 2, 3].map(i => tune.at + (tune.n >= 8 ? 4 : 0) * len + i * len).map(t => { const b = D.filter(n => n.t >= t && n.t < t + len); return b.some(big) || !b.length ? null : { t, b }; });
    let out = []; for (const n of D) {
      if (!here(n) || n.t < open) { out.push(n); continue; } const k = bar(n.t); if (filled.has(k)) { out.push(n); continue; }
      if (RIDES.has(st.id)) out.push(n.lane === 'H' ? { ...n, lane: n.t >= peak && n.v >= .7 && score.chart.key && ['gallop', 'metal', 'thrash', 'powermetal'].includes(st.id) ? 'B' : 'R', v: Math.min(1, n.v * 1.02) } : n); else if (src?.[k % 4] && 'HO'.includes(n.lane)) continue; else out.push(n);
    }
    if (!RIDES.has(st.id) && src) for (let k = bar(open); k < bars; k++) { const s = src[k % 4]; if (!s || filled.has(k)) continue; const at = a + k * len, has = new Set(out.filter(n => n.t >= at && n.t < at + len).map(n => n.lane + n.t)); for (const n of s.b) if ('HOP'.includes(n.lane) || n.lane === 'S' && n.v < .45) { const t = n.t - s.t + at; if (!has.has(n.lane + t)) out.push({ ...n, t, sec: undefined }); } }
    // A bar that sets up the top of the solo, borrowed from this drummer's own fills.
    const k = bar(peak) - 1; if (k > 1 && !filled.has(k) && !filled.has(k - 1)) { const F = [...new Set(D.filter(n => big(n) && !here(n)).map(n => Math.floor(n.t / len)))].map(b => D.filter(n => Math.floor(n.t / len) === b)).filter(b => b.filter(big).length >= 2); if (F.length) { const f = r.pick(F), t0 = Math.floor(f[0].t / len) * len, first = Math.min(...f.filter(big).map(n => n.t)) - t0, cut = Math.max(len / 2, first - first % T), at = a + k * len; out = out.filter(n => !(n.t >= at + cut && n.t < at + len)); out.push(...f.filter(n => n.t - t0 >= cut).map(n => ({ ...n, t: n.t - t0 + at }))); filled.add(k); } }
    for (const t of [open, peak]) if (!out.some(n => n.t === t && n.lane === 'C')) { out = out.filter(n => !(n.t === t && 'HRBO'.includes(n.lane))); out.push({ t, lane: 'C', v: t === peak ? .82 : .66, d: 3 * T }); }
    // When the soloist breathes for a beat and a half or more, the drummer may answer with a small pick-up into the next beat. Tight styles leave it alone.
    if (looseness(st)[1] >= .5 && st.grid === 4) { let last = -9; for (let i = 0; i + 1 < mine.length; i++) { const e = mine[i].t + mine[i].d, x = mine[i + 1].t; if (x - e < T * 1.6) continue; const t = Math.ceil((e + T * .4) / T) * T, k = bar(t); if (t + T > x + T * .5 || k - last < 3 || filled.has(k) || !r.chance(.7)) continue; last = k; const has = q => out.some(n => n.t === q && 'SX'.includes(n.lane)); for (const [q, v] of r.pick([[[T / 4, .24], [T * 3 / 4, .36]], [[T / 2, .3], [T * 3 / 4, .4]], [[T * 3 / 4, .34]]])) if (!has(t + q)) out.push({ t: t + q, lane: 'S', v, d: T / 4 }); } }
    score.tracks.drums = out.sort((x, y) => x.t - y.t);
  }
  return score;
}
