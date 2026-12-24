// Standard MIDI files, from the same performed events the speakers get.
import { T } from './theory.mjs';
const PPQ = 960, SR = 48000, GM = { K: 36, S: 38, X: 37, L: 39, H: 42, P: 44, O: 46, R: 51, B: 53, C: 49, T: 50, M: 47, F: 43, Y: 70, Q: 54, Z: 75, U: 62, V: 63, W: 64, I: 75, J: 56 };
const PROG = { bass: 33, gtr: 27, gtrR: 27, gtr2: 27, gtr3: 29, keys: 0, keys2: 48, lead: 29, you: 27 }, CH = { drums: 9, bass: 0, gtr: 1, gtr2: 2, keys: 3, keys2: 4, lead: 5, gtrR: 6, gtr3: 7, you: 8 };
const TITLE = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', gtr2: 'Guitar 2', gtrR: 'Guitar, second take', gtr3: 'Guitar harmony', keys: 'Keys', keys2: 'Keys 2', lead: 'Lead', you: 'You' };
const vlq = n => { const b = [n & 127]; while (n >>= 7) b.unshift(n & 127 | 128); return b; }, str = s => [...new TextEncoder().encode(s)], u32 = n => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255], u16 = n => [n >> 8 & 255, n & 255];
const chunk = (id, data) => [...str(id), ...u32(data.length), ...data], meta = (k, d) => [255, k, ...vlq(d.length), ...d];
function track(evs) { evs.sort((a, b) => a.t - b.t || a.o - b.o); let at = 0; const out = []; for (const e of evs) { out.push(...vlq(Math.max(0, e.t - at)), ...e.b); at = Math.max(at, e.t); } out.push(0, ...meta(47, [])); return chunk('MTrk', out); }

/** `events` are what perform() returns. Human timing is kept as fine tick offsets against a steady tempo. */
export function toMidi(score, events, { title = '', lead = .12 } = {}) {
  const tick = f => Math.max(0, Math.round((f / SR - lead) * score.bpm / 60 * PPQ)), head = [{ t: 0, o: 0, b: meta(3, str(title || score.chart.title || 'Interval')) }, { t: 0, o: 0, b: meta(81, (n => [n >> 16 & 255, n >> 8 & 255, n & 255])(Math.round(6e7 / score.bpm))) }];
  let sig = null; for (const b of score.tl.bars) if (b.m.sig !== sig) { sig = b.m.sig; head.push({ t: Math.round(b.at / T * PPQ), o: 0, b: meta(88, [b.m.n, Math.log2(b.m.d), 24, 8]) }); }
  for (const s of score.sections) head.push({ t: Math.round(s.at / T * PPQ), o: 1, b: meta(6, str(s.label)) }); for (const c of score.tl.changes) head.push({ t: Math.round(c.t / T * PPQ), o: 2, b: meta(1, str(c.sym)) });
  const by = new Map(); for (const e of events) (by.get(e.ch) || by.set(e.ch, []).get(e.ch)).push(e); const tracks = [track(head)];
  for (const [ch, es] of by) {
    const c = CH[ch] ?? 10, out = [{ t: 0, o: 0, b: meta(3, str(TITLE[ch] || ch)) }], last = new Map(); if (ch !== 'drums') out.push({ t: 0, o: 1, b: [192 | c, PROG[ch] ?? 0] });
    for (const e of es) {
      if (e.art === 'dead') continue; const n = ch === 'drums' ? GM[e.lane] : e.m; if (n == null) continue; const v = Math.max(1, Math.min(127, Math.round(e.v * 127))), a = tick(e.f), z = Math.max(a + 10, ch === 'drums' ? a + 60 : tick(e.f + e.d)), p = last.get(n);
      if (p && p.t > a) p.t = a; const off = { t: z, o: 0, b: [128 | c, n, 0] }; out.push({ t: a, o: 3, b: [144 | c, n, v] }, off); last.set(n, off);
      if (e.bend) { const B = Array.isArray(e.bend) ? e.bend : [e.bend], w = z - a, put = (t, s) => { const x = Math.max(0, Math.min(16383, Math.round(8192 + s / 2 * 8191))); out.push({ t: Math.round(t), o: 2, b: [224 | c, x & 127, x >> 7] }); }; if (Array.isArray(B[0])) { const at = x => a + (tick(e.f + x * SR / 1000) - tick(e.f)); B.forEach(([x, cents], i) => { const p = B[i - 1]; if (p) for (let k = 1; k < 4 && B.length < 8; k++) put(Math.min(z, at(p[0] + (x - p[0]) * k / 4)), (p[1] + (cents - p[1]) * k / 4) / 100); if (at(x) <= z) put(at(x), cents / 100); }); put(z + 2, 0); } else { for (const q of B) { const s = typeof q === 'number' ? q : q.to ?? q.s ?? q.semis ?? 0, d = Math.min(w * .5, PPQ * .35); for (let i = 0; i <= 8; i++) put(a + d * i / 8, s * i / 8); } put(z + 2, 0); } }
    }
    tracks.push(track(out));
  }
  return new Uint8Array([...chunk('MThd', [...u16(1), ...u16(tracks.length), ...u16(PPQ)]), ...tracks.flat()]);
}
/** Enough of a reader to check a file, or to bring in a melody. */
export function fromMidi(bytes) {
  let p = 0; const d = bytes, n32 = () => (d[p++] << 24 | d[p++] << 16 | d[p++] << 8 | d[p++]) >>> 0, n16 = () => d[p++] << 8 | d[p++], id = () => String.fromCharCode(d[p++], d[p++], d[p++], d[p++]); if (id() !== 'MThd') throw Error('That isn’t a MIDI file.'); n32(); n16(); const n = n16(), ppq = n16(), tracks = []; let bpm = 120;
  for (let k = 0; k < n; k++) { if (id() !== 'MTrk') throw Error('That MIDI file is damaged.'); const end = n32() + p; let t = 0, run = 0; const on = new Map(), notes = [], texts = []; let name = ''; const len = () => { let v = 0, b; do { b = d[p++]; v = v << 7 | b & 127; } while (b & 128); return v; };
    while (p < end) { t += len(); let s = d[p]; if (s & 128) { p++; if (s < 240) run = s; } else s = run; if (s === 255) { const m = d[p++], l = len(), x = d.slice(p, p + l); p += l; if (m === 81) bpm = 6e7 / (x[0] << 16 | x[1] << 8 | x[2]); else if (m === 3) name = new TextDecoder().decode(x); else if (m === 1) texts.push([t, new TextDecoder().decode(x)]); continue; } if (s === 240 || s === 247) { p += len(); continue; }
      const h = s >> 4, a = d[p++], b = h === 12 || h === 13 ? 0 : d[p++]; if (h === 9 && b) on.set(a, { t, v: b }); else if (h === 8 || h === 9) { const o = on.get(a); if (o) { notes.push({ t: o.t * T / ppq, d: Math.max(1, (t - o.t) * T / ppq), m: a, v: o.v / 127, ch: s & 15 }); on.delete(a); } } }
    tracks.push({ name, notes: notes.sort((x, y) => x.t - y.t), texts, hanging: on.size }); p = end; }
  return { bpm, tracks };
}
