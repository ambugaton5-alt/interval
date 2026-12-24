// Is this a piece of music that goes somewhere? Measures a song as bars of parts, whoever wrote it.
// Limits come from professional songs (limits.json), not from this engine's own habits.
const K = 8; // blocks of eight bars
const jac = (a, b) => { if (!a.size && !b.size) return 1; let s = 0; for (const x of a) if (b.has(x)) s++; return s / (a.size + b.size - s); };
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, r2 = x => x == null ? null : +x.toFixed(2);
export function measure(song, { changes = null } = {}) {
  const N = song.bars.length, P = song.parts.filter(p => p.notes.length > 7), pit = P.filter(p => p.name !== 'drums'), out = { bars: N, parts: P.length };
  // 1. The band behind the tune: how like an earlier eight bars is each eight bars?
  const tune = pit.map(p => ({ p, q: mono(p) })).filter(x => x.q > .9 && x.p.name !== 'bass').sort((a, b) => score(b.p) - score(a.p))[0]?.p, back = pit.filter(p => p !== tune);
  const blocks = []; for (let b = 0; b + K <= N; b += K) blocks.push(back.map(p => new Set(p.notes.filter(n => n.bar >= b && n.bar < b + K).map(n => (n.bar - b) * 48 + n.pos + ':' + n.m))));
  const like = (x, y) => { let s = 0, w = 0; for (let i = 0; i < x.length; i++) { const k = x[i].size + y[i].size; if (!k) continue; s += jac(x[i], y[i]) * k; w += k; } return w ? s / w : 1; };
  const kinds = []; let copy = 0; for (const x of blocks) { const best = Math.max(0, ...kinds.map(y => like(x, y))); if (kinds.length && best > .8) copy++; else kinds.push(x); }
  out.copied = blocks.length > 1 ? r2(copy / (blocks.length - 1)) : null; out.kinds = r2(kinds.length / Math.max(1, blocks.length));
  const step = []; for (let i = 1; i < blocks.length; i++) step.push(1 - like(blocks[i], blocks[i - 1])); out.contrast = r2(step.length ? step.reduce((a, b) => a + b, 0) / step.length : null);
  // 2. Does each player ever do anything new?
  const fresh = p => { const by = new Map(); for (const n of p.notes) { if (!by.has(n.bar)) by.set(n.bar, []); by.get(n.bar).push(n.pos + ':' + n.m); } const seen = new Set([...by.values()].map(v => v.sort().join(' '))); return seen.size / by.size; };
  const bass = P.find(p => p.name === 'bass'), dr = P.find(p => p.name === 'drums'); out.freshBass = r2(bass && fresh(bass)); out.freshDrums = r2(dr && fresh(dr)); out.freshRest = r2(med(back.filter(p => p !== bass).map(fresh)));
  // 3. Does it stop dead? Beats with nobody holding or striking a pitched note, away from the ends.
  const at = []; let t = 0; for (const b of song.bars) { at.push(t); t += b.beats; } const on = new Uint8Array(Math.ceil(t * 2) + 2); for (const p of pit) for (const n of p.notes) for (let x = Math.floor((at[n.bar] + n.pos / 12) * 2); x < Math.min(on.length, (at[n.bar] + n.pos / 12 + Math.max(n.d, .5)) * 2 - .1); x++) on[x] = 1;
  let gaps = 0, run = 0; const a0 = at[Math.min(N - 1, 4)] * 2, z0 = at[Math.max(0, N - 2)] * 2; for (let x = Math.floor(a0); x < z0; x++) { if (!on[x]) run++; else { if (run >= 4) gaps++; run = 0; } } out.stalls = r2(gaps / Math.max(1, N - 6) * 32);
  // 4. Does the band arrive with the bar, and with the chord?
  const strikes = new Map(); for (const p of pit) if (p !== tune) for (const n of p.notes) { const x = Math.round((at[n.bar] + n.pos / 12) * 12); strikes.set(x, (strikes.get(x) || 0) + 1); }
  const lands = x => { for (let k = -6; k <= 1; k++) if (strikes.has(x * 12 + k)) return true; return false; }; let L = 0, M = 0; for (let b = 2; b < N - 1; b++) { M++; if (lands(at[b])) L++; } out.arrives = r2(L / Math.max(1, M));
  if (changes) { let c = 0, m = 0; for (const x of changes) { m++; if (lands(x)) c++; } out.chordArrives = r2(c / Math.max(1, m)); }
  // 5. Is there a tune, and does it move?
  if (tune) { const bars = new Set(tune.notes.map(n => n.bar)); out.tuneBars = r2(bars.size / N); out.tuneNotes = r2(tune.notes.length / bars.size); out.tuneRange = Math.max(...tune.notes.map(n => n.m)) - Math.min(...tune.notes.map(n => n.m)); } else out.tuneBars = 0;
  // 6. Who is playing changes too.
  const who = []; for (let b = 0; b + K <= N; b += K) who.push(new Set(P.filter(p => p.notes.filter(n => n.bar >= b && n.bar < b + K).length > 3).map(p => p.name))); let sw = 0; for (let i = 1; i < who.length; i++) for (const p of P) if (who[i].has(p.name) !== who[i - 1].has(p.name)) sw++; out.comings = r2(sw / Math.max(1, who.length - 1));
  return out;
}
function mono(p) { let c = 0; for (let i = 1; i < p.notes.length; i++) { const a = p.notes[i - 1], b = p.notes[i]; if (a.bar === b.bar && Math.abs(a.pos - b.pos) < 2) c++; } return 1 - c / p.notes.length; }
function score(p) { const m = p.notes.reduce((s, n) => s + n.m, 0) / p.notes.length, bars = new Set(p.notes.map(n => n.bar)).size, v = new Set(p.notes.map(n => n.bar + ':' + n.pos)).size / bars; return (m > 54 ? 2 : 0) + Math.min(bars, 60) / 40 + Math.min(v, 6) / 6 + new Set(p.notes.map(n => n.m)).size / 12; }
/** This engine's own files, read the same way. */
export function fromNotes(j) {
  const per = j.ticksPerBeat, tr = Array.isArray(j.tracks) ? j.tracks : Object.entries(j.tracks).map(([name, v]) => ({ name, notes: Array.isArray(v) ? v : v.notes })), N = j.chart.at(-1)[0], end = Math.max(...tr.flatMap(t => t.notes.map(n => n[0]))), T = Math.round(end / (N - 1) / per * 2) / 2 * per;
  const parts = tr.filter(t => !['gtrR', 'gtr3'].includes(t.name) && t.notes.length).map(t => ({ name: t.name, notes: t.notes.filter(n => t.name === 'drums' || typeof n[2] === 'number').map(n => { const bar = Math.min(N - 1, Math.max(0, Math.floor((n[0] + per / 24) / T))); return { bar, pos: Math.max(0, Math.round((n[0] - bar * T) / per * 12)), m: n[2], v: n[3], d: n[1] / per }; }) }));
  return { song: { bars: Array.from({ length: N }, () => ({ beats: T / per })), parts }, changes: j.chart.slice(1, -1).map(c => (c[0] - 1) * T / per) };
}
/** Compare with the limits. Every complaint is a plain sentence. */
const SAY = { copied: v => `${Math.round(v * 100)}% of the eight-bar stretches copy an earlier one`, kinds: () => 'too few different stretches of music', contrast: () => 'one section hardly differs from the next', freshBass: () => 'the bass hardly ever plays anything new', freshDrums: () => 'the drums hardly ever play anything new', freshRest: () => 'the chords hardly ever play anything new', stalls: v => `the band stops dead ${v} times every 32 bars`, arrives: () => 'the band often misses the start of the bar', chordArrives: v => `nobody marks ${Math.round((1 - v) * 100)}% of the chord changes`, tuneBars: () => 'there is hardly any tune', tuneNotes: () => 'the tune barely moves', tuneRange: () => 'the tune stays on a few notes', comings: () => 'nobody ever joins or leaves' };
export function verdict(m, limits) { const bad = []; for (const [k, [lo, hi]] of Object.entries(limits)) { const v = m[k]; if (v == null) continue; if (lo != null && v < lo || hi != null && v > hi) bad.push({ k, v, say: SAY[k](v) }); } return bad; }
