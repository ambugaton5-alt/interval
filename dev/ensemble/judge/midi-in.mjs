// Reads a MIDI file into parts on a beat grid. No dependencies.
import fs from 'node:fs';
export function readMidi(file) {
  const b = fs.readFileSync(file), div = b.readUInt16BE(12); let p = 14; const notes = [], tempo = [], meter = [], names = {};
  for (let tr = 0; p + 8 <= b.length; tr++) {
    const end = p + 8 + b.readUInt32BE(p + 4), tag = b.toString('latin1', p, p + 4); p += 8; if (tag !== 'MTrk') { p = end; continue; } let t = 0, st = 0; const on = new Map(), prog = {};
    const vl = () => { let v = 0, c; do { c = b[p++]; v = v << 7 | c & 127; } while (c & 128); return v; };
    while (p < end) {
      t += vl(); let s = b[p]; if (s & 128) p++; else s = st;
      if (s === 0xff) { const k = b[p++], n = vl(); if (k === 0x51) tempo.push([t, b.readUIntBE(p, 3)]); if (k === 0x58) meter.push([t, b[p], 2 ** b[p + 1]]); if (k === 3) names[tr] = b.toString('latin1', p, p + n).trim(); p += n; continue; }
      if (s === 0xf0 || s === 0xf7) { p += vl(); continue; } st = s; const h = s >> 4, ch = s & 15, a = b[p++], v = h === 12 || h === 13 ? 0 : b[p++];
      if (h === 12) prog[ch] = a; else if (h === 9 && v) { const k = ch * 128 + a; if (!on.has(k)) on.set(k, []); on.get(k).push([t, v, prog[ch] ?? 0]); } else if (h === 8 || h === 9) { const o = on.get(ch * 128 + a)?.shift(); if (o) notes.push({ tr, ch, m: a, t: o[0], d: t - o[0], v: o[1], prog: o[2] }); }
    } p = end;
  }
  return { div, notes, tempo, meter: meter.length ? meter : [[0, 4, 4]], names };
}
/** The same song as bars of parts: { drums, bass, other… }, each note on a 1/12-beat grid. */
export function songOf(file) {
  const x = readMidi(file), per = x.div, M = x.meter.sort((a, b) => a[0] - b[0]), last = Math.max(...x.notes.map(n => n.t + n.d)), bars = []; let t = 0;
  while (t < last) { const m = M.filter(q => q[0] <= t + 1).at(-1) || M[0], len = m[1] * 4 / m[2] * per; bars.push({ t, len, beats: m[1] * 4 / m[2] }); t += len; }
  const parts = new Map(); for (const n of x.notes) { const k = n.ch === 9 ? 'drums' : `${n.tr}/${n.ch}/${n.prog}`; if (!parts.has(k)) parts.set(k, []); parts.get(k).push(n); }
  const P = [...parts].map(([k, ns]) => { const med = ns.map(n => n.m).sort((a, b) => a - b)[ns.length >> 1]; return { k, name: k === 'drums' ? 'drums' : ns[0].prog >= 32 && ns[0].prog < 40 || med < 45 ? 'bass' : 'p' + k, notes: ns }; });
  let i = 0; for (const p of P) { p.notes.sort((a, b) => a.t - b.t); i = 0; for (const n of p.notes) { while (i + 1 < bars.length && bars[i + 1].t <= n.t + per / 16) i++; n.bar = i; n.pos = Math.max(0, Math.round((n.t - bars[i].t) / per * 12)); n.len = n.d / per; } }
  return { bars: bars.map(b => ({ beats: b.beats })), parts: P.map(p => ({ name: p.name, notes: p.notes.map(n => ({ bar: n.bar, pos: n.pos, m: n.m, v: n.v / 127, d: n.len })) })), bpm: x.tempo.length ? 6e7 / x.tempo.map(q => q[1]).sort((a, b) => a - b)[x.tempo.length >> 1] : 120 };
}
