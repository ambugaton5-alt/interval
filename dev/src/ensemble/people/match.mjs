// Do these two parts belong together? Learned from parts that were played together, against the same parts put next to somebody else's.
// It listens to rhythm only: who strikes with whom, on which beats they lean, whether they agree about the notes that come early, and who leaves room.
const bin = (x, E) => { let i = 0; while (i < E.length && x > E[i]) i++; return i; }, H = [.02, .12, .25, .4, .55, .7, .85, .97];
/** The rhythm of a part: twelve places to a beat, how hard and how long. notes: [[start, length, pitch, strength], …] in beats. */
export function rhythm(notes, m, n, drums = false) {
  const N = m * n * 12, on = new Float32Array(N), kick = drums ? new Float32Array(N) : null, snare = drums ? new Float32Array(N) : null, hold = new Float32Array(N); let trip = 0, sixteen = 0; const P = [];
  for (const [t, d, p, v] of notes) { const i = Math.round(t * 12); if (i < 0 || i >= N) continue; on[i] = Math.max(on[i], v ?? .7); if (drums) { if (p === 35 || p === 36) kick[i] = 1; if (p >= 37 && p <= 40) snare[i] = 1; } else for (let k = i; k < Math.min(N, i + Math.max(1, Math.round(d * 12))); k++) hold[k] = 1; const q = i % 12; if (q === 4 || q === 8) trip++; if (q === 3 || q === 9) sixteen++; if (!drums) P.push(p); }
  P.sort((a, b) => a - b); return { on, kick, snare, hold, N, m, n, trip, sixteen, hits: on.reduce((a, x) => a + (x ? 1 : 0), 0), mid: P[P.length >> 1] ?? 0 };
}
const share = (a, b) => { let k = 0, all = 0; for (let i = 0; i < a.length; i++) if (a[i]) { all++; if (b[i] || b[i - 1] || b[i + 1]) k++; } return all ? k / all : null; };
const offbeat = x => { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) if (x[i] && i % 6) o[i] = 1; return o; }, off8 = x => { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) if (x[i] && i % 12) o[i] = 1; return o; };
/** What there is to hear in a pair. a is the drums where there are drums. */
export function pairing(a, b, kind) {
  const out = [], put = (k, x, E = H) => { if (x != null) out.push(kind + k + bin(x, E)); }, A = a.kick ? { K: a.kick, S: a.snare, X: a.on } : { X: a.on }; for (const [k, x] of Object.entries(A)) { put('in' + k, share(b.on, x)); put('of' + k, share(x, b.on)); const p = offbeat(x), q = offbeat(b.on); put('sin' + k, share(q, p)); put('sof' + k, share(p, q)); if (k !== 'X') { const p8 = off8(x), q8 = off8(b.on); put('ein' + k, share(q8, p8)); put('eof' + k, share(p8, q8)); } }
  const D = Math.log2((b.hits + 1) / (a.hits + 1)); put('den', D, [-3, -2, -1.4, -.9, -.4, .1, .7]); put('dn', b.hits / (b.m * b.n), [.3, .6, 1, 1.5, 2.2, 3]); const ta = a.trip > a.sixteen * 1.5 && a.trip > 3 ? 't' : a.sixteen > 3 ? 's' : 'e', tb = b.trip > b.sixteen * 1.5 && b.trip > 3 ? 't' : b.sixteen > 3 ? 's' : 'e'; out.push(kind + 'grid' + ta + tb);
  // Notes that come just before a bar line and hang over it: either everybody does that together or nobody does.
  const M = a.m * 12, early = x => { let e = 0, on = 0; for (let b = 1; b < x.n; b++) { const i = b * M; if (x.on[i - 6] && !x.on[i]) e++; if (x.on[i]) on++; } return [e, on]; }, [ea, oa] = early(a), [eb, ob] = early(b); out.push(kind + 'push' + bin(ea / (a.n - 1), [.05, .3, .6]) + bin(eb / (b.n - 1), [.05, .3, .6])); out.push(kind + 'one' + bin(oa / (a.n - 1), [.3, .8]) + bin(ob / (b.n - 1), [.3, .8]));
  if (!a.kick) { let both = 0, alone = 0; for (let i = 0; i < a.N; i++) { if (a.hold[i] && b.hold[i]) both++; else if (b.hold[i]) alone++; } put('room', alone / (both + alone || 1)); put('gap', b.mid - a.mid, [-12, -5, 0, 5, 12, 19, 27]); }
  // Do both change over at the same places? The bars where each one does something different from the bar before.
  const change = x => Array.from({ length: x.n - 1 }, (_, b) => { let d = 0, k = 0; for (let i = 0; i < M; i++) { const p = !!x.on[b * M + i], q = !!x.on[(b + 1) * M + i]; if (p || q) k++; if (p !== q) d++; } return k ? d / k : 0; }), ca = change(a), cb = change(b); let xy = 0, xx = 0, yy = 0; const ma = ca.reduce((p, q) => p + q, 0) / ca.length, mb = cb.reduce((p, q) => p + q, 0) / cb.length; ca.forEach((v, i) => { xy += (v - ma) * (cb[i] - mb); xx += (v - ma) ** 2; yy += (cb[i] - mb) ** 2; }); if (xx > 1e-4 && yy > 1e-4) put('turn', xy / Math.sqrt(xx * yy), [-.4, 0, .4, .8]);
  const wide = kind.split('-')[0] + '-any:', k = kind.length; for (let i = out.length - 1; i >= 0; i--) out.push(wide + out[i].slice(k)); // what goes for one pair of players mostly goes for others too
  return out;
}
export const beats = p => p.n.map(([t, d, m, v]) => [t / 96, d / 96, m, v / 100]);
