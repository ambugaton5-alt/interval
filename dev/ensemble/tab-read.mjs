// Reads a DadaGP token file (Guitar Pro tab written as text) into what midi() returns, so mine-leads.mjs can learn from tab too.
// ProgGP, 173 progressive metal songs, comes in this format. Any .gp3, .gp4 or .gp5 file can be turned into it with DadaGP's dadagp.py.
// Tab says what a MIDI file can only hint at: which string, which bends, which notes are muted. Repeats are read once, as written.
import { fileURLToPath } from 'node:url';
const TICKS = 960, GUITAR = [64, 59, 55, 50, 45, 40, 35], BASS = [48, 43, 38, 33, 28, 23], num = (s, k) => { const m = new RegExp(k + '(-?\\d+)').exec(s); return m ? +m[1] : null; };
/** Pitch of a tabbed note. Frets are written as if the guitar were in standard tuning, so a dropped low string can give fret -2. Bass strings count from a high C, so an ordinary bass starts at string 2. */
function pitch(kind, s, f, down) { const open = (kind === 'bass' ? BASS : GUITAR)[s - 1]; return open === undefined ? null : open + f - down; }
/** Bend points sit at 0 to 12 along the note, in quarter tones: 4 is a full bend. */
function bend(pts, t, d) { const w = pts.map(p => [p[0] / 12, p[1] / 2]), out = []; w.forEach(([x, v], i) => { const [x0, v0] = w[i - 1] || [x, v]; for (let k = 1; k <= 4; k++) out.push([t + d * (x0 + (x - x0) * k / 4), v0 + (v - v0) * k / 4]); }); return out; }
/** whole: keep only stretches of bars that are whole beats long, each starting on a beat and far from the next, so one bar of 7/8 does not cost the song. */
export function tab(text, { whole = false } = {}) {
  const tok = text.split(/\s+/).filter(Boolean), notes = [], tempo = [], sig = [], open = new Map(); let t = 0, down = 0, last = [], bar = null, bars = 0, group = [];
  const stop = who => { for (const [k, n] of open) if (n.who === who) { n.d = t - n.t; open.delete(k); } };
  for (let i = 0; i < tok.length; i++) { const x = tok[i], p = x.split(':');
    if (p[0] === 'downtune') down = -Number(p[1]) || 0; else if (p[0] === 'tempo') tempo.push([t, +p[1]]);
    else if (p[0] === 'wait') { t += +p[1] / TICKS; group = []; }
    else if (p[0] === 'new_measure') { if (bar !== null && t > bar) sig.push([bar, (t - bar)]); bar = t; bars++; }
    else if (x.startsWith('bfx:tempo_change:')) tempo.push([t, +p[2]]);
    else if (x.startsWith('nfx:') && last.length) { const n = last.at(-1), e = p[1];
      if (e === 'tie') { const was = n.was; if (was) { notes.splice(notes.indexOf(n), 1); was.d = 0; open.delete(n.key); open.set(n.key, was); last[last.length - 1] = was; } else { notes.splice(notes.indexOf(n), 1); open.delete(n.key); last.pop(); } }
      else if (e === 'bend') { n.bend = [...x.matchAll(/pos(\d+):val(\d+)/g)].map(q => [+q[1], +q[2]]); let at = 0; for (; /^param:/.test(tok[i + 1] || ''); i++) { const q = tok[i + 1], v = num(q, 'val'), l = num(q, 'dur'); if (l !== null) at += l; if (v !== null) n.bend.push([at, v]); } } else if (e === 'vibrato') n.vib = 1; else if (e === 'dead') n.dead = 1; else if (e === 'palm_mute') n.pm = 1; else if (e === 'hammer') n.leg = 1; else if (e === 'slide') n.slide = p[2]; else if (e === 'harmonic') n.harm = 1; }
    else if (x === 'bfx:vibrato') for (const n of last) n.vib = 1;
    else if (p[1] === 'rest') { stop(p[0]); last = []; }
    else if (p[1] === 'note') { const who = p[0]; if (who === 'drums') { notes.push({ t, d: .1, m: +p[2], v: 90, ch: 9, prog: 0, name: 'drums', w: [] }); last = []; continue; }
      const kind = who === 'bass' ? 'bass' : /^(clean|distorted)/.test(who) ? 'guitar' : 'other', s = num(p[2], 's'), f = num(p[3], 'f'), m = pitch(kind, s, f, down); if (m === null) { last = []; continue; }
      const key = who + s, was = open.get(key); if (!group.includes(who)) { stop(who); group.push(who); last = []; }
      const n = { t, d: 0, m, v: 90, ch: { clean0: 0, clean1: 1, distorted0: 2, distorted1: 3, distorted2: 4, bass: 5 }[who] ?? 6, prog: kind === 'bass' ? 33 : kind === 'other' ? 81 : who.startsWith('clean') ? 27 : 30, name: who, w: [], s, f, who, key, was }; open.set(key, n); notes.push(n); last.push(n); }
  }
  for (const n of open.values()) n.d = t - n.t; if (bar !== null && t > bar) sig.push([bar, t - bar]);
  for (const n of notes) { if (n.bend) n.w = bend(n.bend, n.t, n.d); else if (n.vib) for (let q = n.t + Math.min(.25, n.d / 3), k = 0; q < n.t + n.d; q += .11, k++) n.w.push([q, k % 2 ? .2 : -.2]); delete n.was; delete n.key; delete n.who; delete n.bend; }
  // midi() gives a time signature as beats over a note value. Bars that are not whole beats long are shown in eighths or sixteenths.
  const S = []; for (const [at, len] of sig) { const u = [1, 2, 4].find(u => Math.abs(len * u - Math.round(len * u)) < 1e-6) || 4, a = Math.round(len * u), b = 4 * u; if (!S.length || S.at(-1)[1] !== a || S.at(-1)[2] !== b) S.push([at, a, b]); }
  let N = notes.filter(n => n.d > 0 && !n.dead).sort((a, b) => a.t - b.t || b.m - a.m), T = tempo.length ? tempo : [[0, 120]];
  if (whole && S.some(q => q[2] > 4)) { const runs = []; for (const [at, len] of sig) { if (Math.abs(len - Math.round(len)) > 1e-6) { runs.push(null); continue; } const l = runs.at(-1); if (l) l[1] = at + len; else runs.push([at, at + len]); }
    const out = [], speed = []; let to = 0; for (const r of runs) { if (!r) continue; const by = to - r[0]; speed.push([to, T.filter(q => q[0] <= r[0]).at(-1)?.[1] ?? T[0][1]], ...T.filter(q => q[0] > r[0] && q[0] < r[1]).map(q => [q[0] + by, q[1]])); for (const n of N) if (n.t >= r[0] - 1e-6 && n.t < r[1] - 1e-6) out.push({ ...n, t: n.t + by, d: Math.min(n.d, r[1] - n.t), w: n.w.map(q => [q[0] + by, q[1]]) }); to += Math.ceil(r[1] - r[0]) + 8; }
    N = out; T = speed; S.length = 0; }
  return { notes: N, tempo: T, sig: S, bars };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { readFileSync } = await import('node:fs'); for (const f of process.argv.slice(2)) { const r = tab(readFileSync(f, 'utf8')), by = {}; for (const n of r.notes) by[n.name] = (by[n.name] || 0) + 1; console.log(f.split(/[\\/]/).pop(), r.bars, 'bars', r.tempo[0][1], 'bpm', JSON.stringify(by)); } }
