// Reads a band score the way a player learns a record: who has which job, what key each stretch is in, which chord is under every beat, and where the sections change.
import { timed, counted } from './score.mjs'; import { MODES, mod } from '../../src/ensemble/theory.mjs';
const sum = a => a.reduce((p, q) => p + q, 0), med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const HOMES = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'harmonicMinor'];
export const KINDS = { 5: [0, 7], '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], sus4: [0, 5, 7], dim: [0, 3, 6, 9], aug: [0, 4, 8] };
/** Pianists leave the root to the bass and play ninths and thirteenths on top. Without these shapes a D minor ninth reads as an A minor chord. */
const SHAPES = [...Object.entries(KINDS), ['m7', [0, 3, 7, 10, 2]], ['7', [0, 4, 7, 10, 2]], ['maj7', [0, 4, 7, 11, 2]], ['7', [0, 4, 10, 9, 2]], ['m7', [0, 3, 10, 2, 5]]];
const RARE = { sus4: .09, m7b5: .07, dim: .14, aug: .16 };
export const family = p => p < 8 ? 'keys' : p < 16 ? 'mallet' : p < 24 ? 'organ' : p < 26 ? 'acoustic' : p < 29 ? 'clean' : p < 32 ? 'heavy' : p < 40 ? 'bass' : p < 56 ? 'strings' : p < 64 ? 'brass' : p < 72 ? 'reed' : p < 80 ? 'pipe' : p < 88 ? 'synth' : p < 96 ? 'pad' : 'other';

/** A second drummer often sits on a channel of his own, where his hats and congas look like notes. They are drums, and nobody's harmony. */
const KIT = /(^|[^a-z])(drums?|dr|hat|hi-?hat|hh|[sb]d|toms?|cymb?|cym|cyn|cimbal|conga|bongo|castanet|shaker|808|scratch|taiko|kane|gong|agogo|claps?|cow ?bell|wood ?block|timbales?|tamb\w*|triang\w*|perc?|percus\w*|wood perc|rev\.sd|bd&sd)($|[^a-z])/i, TUNED = /org|steel ?drum|synth ?drum pad/i, EFFECT = /(^|[^a-z])(s\.?e|noi[sz]e|bruit|birds?|sea|applause|gunshot|laser\w*|leser\w*|(pick ?)?scrape|chimes?|chimre|chaim|windbell|rev(erse)?|scream|alarme)($|[^a-z])/i;
/** What an odd channel is: 'drums', 'effect', or a player of notes (null). */
export function disguise(name, prog, L) {
  const kinds = new Set(L.map(n => n.m)).size, brief = L.filter(n => n.d < .3).length / L.length, gm = L.filter(n => n.m >= 27 && n.m <= 87).length / L.length; if (TUNED.test(name)) return null; if (prog >= 119 && kinds < 24) return 'effect'; if (KIT.test(name) && gm > .9 && kinds < 24) return 'drums'; if (EFFECT.test(name) && kinds < 45 || prog >= 119) return kinds > 8 && prog < 112 ? null : 'effect'; if ([112, 113, 115, 116, 117, 118].includes(prog) && kinds < 9) return 'effect';
  return prog < 24 && kinds <= 2 && L.length > 60 && brief > .9 ? 'effect' : null; // one or two notes for a whole song, on no string and no bass
}

/** Notes struck together, lowest first. */
export function grips(L, near = .045) { const out = []; for (const n of L) { const g = out.at(-1); if (g && n.t - g.t < near) g.n.push(n); else out.push({ t: n.t, n: [n] }); } for (const g of out) { g.n.sort((a, b) => a.m - b.m); g.d = Math.max(...g.n.map(n => n.d)); g.v = Math.max(...g.n.map(n => n.v)); } return out; }

/** A piano part is often a tune in one hand and chords in the other. Read as one part it is neither, so it becomes two. */
export function hands(q) {
  if (!['keys', 'organ', 'mallet'].includes(q.fam)) return [q]; const G = grips(q.notes, .055), R = [], L = []; for (const { n } of G) { if (n.length <= 2 && (n.length === 1 || n[1].m - n[0].m === 12 || n[0].m >= 60 && n[1].m - n[0].m < 6)) { (n.at(-1).m >= 59 ? R : L).push(...n); continue; } let cut = 0, wide = 6; for (let i = 1; i < n.length; i++) if (n[i].m - n[i - 1].m > wide && n[i].m >= 62) { wide = n[i].m - n[i - 1].m; cut = i; } if (cut && n.length - cut <= 2) { R.push(...n.slice(cut)); L.push(...n.slice(0, cut)); } else L.push(...n); }
  const r = grips(R).length, l = grips(L).length; if (r < 12 || l < 6 || r / (r + l) < .3 || l / (r + l) < .12) return [q]; return [{ ...q, notes: L }, { ...q, id: q.id + 'R', right: true, notes: R }];
}
/** What somebody is doing for these bars. */
export function job(L, fam, beats) {
  if (!L.length) return null; const G = grips(L), poly = sum(G.map(g => new Set(g.n.map(n => mod(n.m))).size)) / G.length, low = med(G.map(g => g.n[0].m)), rate = G.length / beats, long = med(G.map(g => g.d));
  const open = G.filter(g => g.n.length > 1 && g.n.every(n => [0, 5, 7].includes(mod(n.m - g.n[0].m)))).length / G.length, iv = G.slice(1).map((g, i) => Math.abs(g.n.at(-1).m - G[i].n.at(-1).m)), leap = iv.length ? sum(iv) / iv.length : 0;
  if (fam === 'bass' || poly < 1.2 && low < 45) return 'bass';
  if (['heavy', 'clean', 'acoustic'].includes(fam) && low < 58 && (open > .45 || fam === 'heavy' && poly < 2.6)) return 'riff';
  if (poly >= 2.2) return long >= 1.7 || rate < .4 && long >= 1.2 ? 'pad' : 'comp';
  if (poly < 1.7 && rate >= 1.3 && leap >= 2.9 && G.length > 10 && fam !== 'reed') return 'arp';
  if (['pad', 'strings', 'organ'].includes(fam) && long >= 2.5 && poly >= 1.5) return 'pad';
  return 'line';
}

/** Home and scale for a stretch. `lean` is what the whole piece is in, which counts when the stretch doesn't say much. */
export function keyOf(P, B, lean = null) {
  const all = Array(12).fill(0), low = Array(12).fill(0); for (const n of P) all[mod(n.m)] += Math.min(n.d, 2); for (const n of B) low[mod(n.m)] += Math.min(n.d, 2); const A = sum(all) || 1, L = sum(low) || 1;
  const T = HOMES.flatMap(mode => Array.from({ length: 12 }, (_, home) => ({ mode, home, s: sum(MODES[mode].map(o => all[mod(home + o)])) / A + .9 * low[home] / L + .25 * low[mod(home + 7)] / L - (mode === 'harmonicMinor' ? .03 : 0) + (lean ? (lean.home === home ? .12 : 0) + (lean.home === home && lean.mode === mode ? .06 : 0) : 0) })));
  return T.sort((p, q) => q.s - p.s)[0];
}

/** The chord under every beat. A change has to earn its place, and one that falls inside a bar has to earn it more. */
export function chordsOf(parts, bars, keyAt) {
  const beats = bars.flatMap(([t, l], b) => { const n = Math.max(1, Math.round(l)); return Array.from({ length: n }, (_, k) => ({ t: t + k * l / n, l: l / n, b, k, n })); }), W = beats.map(() => Array(12).fill(0)), LO = beats.map(() => Array(12).fill(0)), ONE = Array(beats.length).fill(-1), weigh = { comp: 1, pad: 1, riff: 1, arp: .8, bass: .8, line: .3, voice: .12 };
  const find = t => { let a = 0, z = beats.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (beats[k].t <= t) a = k; else z = k - 1; } return a; };
  for (const p of parts) if (p.role !== 'drums') for (const n of p.notes) { const w = weigh[p.jobs?.[find(n.t)] ?? p.role] ?? .3; for (let i = find(n.t + .02), z = n.t + n.d; i < beats.length && beats[i].t < z - .02; i++) { const o = Math.min(z, beats[i].t + beats[i].l) - Math.max(n.t, beats[i].t); if (o <= 0) continue; W[i][mod(n.m)] += o * w; if (p.role === 'bass' && beats[i].k === 0 && Math.abs(n.t - beats[i].t) < .12) ONE[i] = mod(n.m); if (p.role === 'bass') LO[i][mod(n.m)] += o * (Math.abs(n.t - beats[i].t) < .08 ? 1.5 : 1); } }
  const cand = Array.from({ length: 12 }, (_, r) => SHAPES.map(([kind, tones]) => ({ r, kind, tones }))).flat(), score = beats.map((b, i) => { const w = W[i], lo = LO[i], A = sum(w), O = sum(lo); if (A < .05) return null; const S = MODES[keyAt(b.b).mode].map(o => mod(o + keyAt(b.b).home));
    return cand.map(({ r, kind, tones }) => { const T = tones.map(o => mod(r + o)); return sum(T.map(p => w[p])) / A - .045 * T.length + .5 * lo[r] / (O || 1) + (ONE[i] === r ? .22 : 0) + .06 * T.filter(p => S.includes(p)).length / T.length - (RARE[kind] || 0); }); });
  let V = cand.map(() => 0); const back = []; beats.forEach((b, i) => { let best = 0; for (let c = 1; c < V.length; c++) if (V[c] > V[best]) best = c; const cost = b.k === 0 ? .2 : b.n % 2 === 0 && b.k === b.n / 2 ? .34 : .62, from = new Int16Array(cand.length); V = V.map((v, c) => { const go = V[best] - cost - (cand[best].r === cand[c].r ? .06 : 0), stay = v >= go; from[c] = stay ? c : best; return (stay ? v : go) + (score[i] ? score[i][c] : 0); }); back.push(from); });
  let c = V.indexOf(Math.max(...V)); const out = Array(beats.length); for (let i = beats.length - 1; i >= 0; i--) { out[i] = score[i] ? [cand[c].r, cand[c].kind] : null; c = back[i][c]; } return { beats, chords: out, find };
}

const DRUM = { 35: 'K', 36: 'K', 37: 'S', 38: 'S', 39: 'S', 40: 'S', 49: 'C', 52: 'C', 55: 'C', 57: 'C' }, TOM = [41, 43, 45, 47, 48, 50];
/** Where one section ends and the next begins: somebody enters or leaves, the pattern changes, a crash after a fill. */
export function sectionsOf(parts, bars) {
  const n = bars.length, at = t => { let a = 0, z = n - 1; while (a < z) { const k = (a + z + 1) >> 1; if (bars[k][0] <= t + .06) a = k; else z = k - 1; } return a; };
  const P = parts.filter(p => p.role !== 'voice').map(p => { const B = bars.map(() => new Set()), crash = bars.map(() => false), fill = bars.map(() => 0); for (const x of p.notes) { const b = at(x.t), g = Math.round((x.t - bars[b][0]) * 12); if (p.role === 'drums') { const l = DRUM[x.m]; if (l === 'C' && g < 3) crash[b] = true; if (TOM.includes(x.m)) fill[b]++; if (l && l !== 'C') B[b].add(l + g); } else B[b].add(g); } return { p, B, crash, fill, w: p.role === 'drums' ? 1.5 : 1 }; });
  const like = (a, b) => { if (!a.size && !b.size) return 1; let k = 0; for (const x of a) if (b.has(x)) k++; return k / (a.size + b.size - k); };
  const force = Array(n).fill(0); for (let i = 1; i < n; i++) { let act = 0, pat = 0, W = 0, U = 0, more = 0; for (const { p, B, crash, fill, w } of P) { const a = B.slice(Math.max(0, i - 4), i), z = B.slice(i, i + 4), x = a.filter(s => s.size).length / a.length, y = z.filter(s => s.size).length / z.length; act += w * Math.abs(x - y); W += w * Math.max(x, y); if (x > .4 && y > .4) { pat += w * sum(z.map(s => 1 - Math.max(...a.map(q => like(q, s))))) / z.length; U += w; } if (p.role === 'drums') { if (crash[i]) more += .22; if (fill[i - 1] > 2) more += .1; } } force[i] = 1.25 * act / (W || 1) + .8 * pat / (U || 1) + more; }
  const usual = med(force.slice(1)); for (let i = 1; i < n; i++) force[i] -= .85 * usual; // where nothing ever repeats, change is no news
  const length = l => ({ 8: 0, 16: .04, 4: .08, 12: .16, 6: .35, 10: .4, 2: .6 })[l] ?? .55 + (l < 2 ? .5 : 0), best = [0], from = [0]; for (let i = 1; i <= n; i++) { best[i] = -1e9; for (let l = 1; l <= 16 && l <= i; l++) { const s = best[i - l] + (i < n ? force[i] : 0) - .36 - (l < 3 && (l === i || i === n) ? .02 : length(l)); /* a count-in or a last chord may be short */ if (s > best[i]) { best[i] = s; from[i] = i - l; } } }
  const cut = []; for (let i = n; i > 0; i = from[i]) cut.unshift([from[i], i]);
  // Sections that are the same music get the same letter.
  const names = [], sig = cut.map(([a, z]) => P.map(({ B, w }) => ({ w, B: B.slice(a, Math.min(z, a + 8)) }))), same = (x, y) => { let s = 0, W = 0; x.forEach((p, k) => { const q = y[k], m = Math.min(p.B.length, q.B.length), on = p.B.concat(q.B).some(b => b.size); if (!on) return; W += p.w; s += p.w * sum(Array.from({ length: m }, (_, i) => like(p.B[i], q.B[i]))) / m; }); return W ? s / W : 1; };
  return cut.map(([a, z], i) => { let k = names.findIndex(j => same(sig[j], sig[i]) > .62); if (k < 0) { names.push(i); k = names.length - 1; } return { a, z, name: String.fromCharCode(65 + Math.min(k, 25)) }; });
}

/** Everything about one piece. */
export function readBand(p, { hands: wheel = null } = {}) {
  const x = counted(timed(p.file, { beats: p.beats, hands: wheel })), by = new Map(), odd = new Map(); { const T = new Map(); for (const n of x.notes) if (n.ch !== 9) { const k = n.ch + ':' + n.prog + ':' + n.name; (T.get(k) || T.set(k, []).get(k)).push(n); } for (const [k, L] of T) odd.set(k, disguise(L[0].name.trim(), L[0].prog, L)); }
  for (const n of x.notes) { const what = n.ch === 9 ? 'drums' : odd.get(n.ch + ':' + n.prog + ':' + n.name); if (what === 'effect') continue; const k = what === 'drums' ? 'drums' : n.ch + ':' + n.prog; if (!by.has(k)) by.set(k, { id: k, ch: what === 'drums' ? 9 : n.ch, prog: n.prog, name: n.name, fam: what === 'drums' ? 'drums' : family(n.prog), notes: [] }); by.get(k).notes.push({ t: n.t, d: n.d, m: n.m, v: n.v / 127, ...(n.r ? { r: n.r } : {}), ...(n.h ? { h: n.h } : {}) }); }
  for (const q of by.values()) q.notes.sort((a, b) => a.t - b.t || a.m - b.m); const all = [...by.values()].flatMap(q => p.singers.includes(q.name.trim()) ? [q] : hands(q)).filter(q => q.notes.length > 3), beats = x.bars.at(-1)[0] + x.bars.at(-1)[1]; for (const q of all) { q.notes.sort((a, b) => a.t - b.t || a.m - b.m); q.role = q.fam === 'drums' ? 'drums' : p.singers.includes(q.name.trim()) ? 'voice' : job(q.notes, q.fam, beats); }
  if (!all.some(q => q.role === 'bass')) { const low = all.filter(q => q.role !== 'drums' && q.role !== 'voice').sort((a, b) => med(a.notes.map(n => n.m)) - med(b.notes.map(n => n.m)))[0]; if (low && med(low.notes.map(n => n.m)) < 46) low.role = 'bass'; }
  const secs = sectionsOf(all, x.bars), inside = (q, s) => { const a = x.bars[s.a][0] - .06, z = x.bars[s.z - 1][0] + x.bars[s.z - 1][1] - .06; return q.notes.filter(n => n.t >= a && n.t < z); }, tones = all.filter(q => q.role !== 'drums'), bass = all.filter(q => q.role === 'bass');
  const whole = keyOf(tones.flatMap(q => q.notes), bass.flatMap(q => q.notes));
  for (const s of secs) { s.key = keyOf(tones.flatMap(q => inside(q, s)), bass.flatMap(q => inside(q, s)), whole); s.jobs = {}; const len = sum(x.bars.slice(s.a, s.z).map(b => b[1])); for (const q of all) { const L = inside(q, s); if (L.length >= 2) s.jobs[q.id] = q.role === 'drums' || q.role === 'voice' ? q.role : q.role === 'bass' ? 'bass' : job(L, q.fam, len); } }
  const secOf = x.bars.map((_, b) => secs.find(s => b >= s.a && b < s.z)), c = chordsOf(all, x.bars, b => secOf[b].key);
  return { id: p.id, title: p.title, credit: p.credit, genre: p.genre, bpm: x.bpm, played: x.played, bars: x.bars, parts: all, key: whole, secs, beats: c.beats, chords: c.chords, beatAt: c.find };
}
const N = 'C C# D Eb E F F# G Ab A Bb B'.split(' ');
export const chordName = c => c ? N[c[0]] + c[1] : '-';
/** One line for each section, for choosing. */
export function brief(x) {
  const out = [`${x.id}  ${x.title}  ${x.genre}  ${Math.round(x.bpm)} bpm  ${N[x.key.home]} ${x.key.mode}${x.played ? '  played by hand' : ''}`];
  for (const s of x.secs) { const L = x.beats.map((b, i) => ({ b, c: x.chords[i] })).filter(o => o.b.b >= s.a && o.b.b < Math.min(s.z, s.a + 8)), names = []; let bar = -1; for (const { b, c } of L) { const w = chordName(c); if (b.b !== bar) { names.push([w]); bar = b.b; } else if (names.at(-1).at(-1) !== w) names.at(-1).push(w); }
    out.push(`  ${s.name} ${String(s.a).padStart(3)}+${String(s.z - s.a).padEnd(2)} ${(N[s.key.home] + ' ' + s.key.mode).padEnd(14)} ${Object.entries(s.jobs).filter(([, j]) => j !== 'drums').map(([id, j]) => { const q = x.parts.find(p => p.id === id); return q.fam.slice(0, 4) + q.ch + ':' + j; }).join(' ')} | ${names.map(n => n.join('.')).join(' ')}`); }
  return out.join('\n');
}
