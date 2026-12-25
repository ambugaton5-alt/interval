// Real phrases from real solos, kept in beats with the chord under every note.
// Private use: the result stays on G:, outside every repository.
//   node dev/ensemble/mine-phrases.mjs G:/interval-sounds G:/interval-band/phrases.json
import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const [, , SRC, OUT] = process.argv, bank = [], PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, r3 = x => +x.toFixed(3);
const chord = s => { const m = /^([A-G])([#b]?)(.*)$/.exec((s || '').trim()); if (!m) return null; const q = m[3].split('/')[0], f = /j|maj7|Δ/.test(q) ? 'maj' : /^(-|m(?!aj))/.test(q) ? (/7b5|b5/.test(q) ? 'hdim' : 'min') : /^(o|dim)/.test(q) ? 'dim' : /^m7b5|hdim/.test(q) ? 'hdim' : /^(\+|aug)/.test(q) ? 'dom' : /7|9|13|alt/.test(q) ? 'dom' : 'maj'; return { r: (PC[m[1]] + (m[2] === '#' ? 1 : m[2] ? 11 : 0)) % 12, f }; };
/** notes: [beat, midi, beats, touch, root, family]; at: where in the bar it starts; feel: 2 straight, 3 swung or triplet. */
function keep(ns, o) {
  if (ns.length < 3 || ns.length > 40) return; const s0 = Math.floor(ns[0].b / o.beats) * o.beats, span = ns.at(-1).b + ns.at(-1).d - s0; if (span > 26) return; const ch = ns.map(n => o.at(n.b)); if (ch.some(c => !c)) return;
  const frac = ns.map(n => (n.b % 1 + 1) % 1), off = frac.filter(f => f > .28 && f < .92), trip = off.length ? off.filter(f => Math.min(Math.abs(f - 1 / 3), Math.abs(f - 2 / 3)) < Math.min(Math.abs(f - .5), Math.abs(f - .25), Math.abs(f - .75))).length / off.length : 0;
  bank.push({ src: o.src, kind: o.kind, by: o.by, bpm: Math.round(o.bpm), beats: o.beats, trip: r3(trip), n: ns.map((n, i) => [r3(n.b - s0), n.m, r3(n.d), r3(n.v), ch[i].r, ch[i].f, ...(n.bend ? [n.bend] : [])]) });
}
{ // Weimar: 456 transcribed solos with phrase marks, loudness and pitch gestures.
  const db = new DatabaseSync(path.join(SRC, 'data-solos/source/wjazzd.db'), { readOnly: true }), q = s => db.prepare(s);
  for (const s of q('select * from solo_info').all()) {
    const M = q('select * from melody where melid=? order by eventid').all(s.melid), B = q('select onset,chord,signature from beats where melid=? order by onset').all(s.melid), P = q("select start,end from sections where melid=? and type='PHRASE'").all(s.melid); if (B.length < 8 || !/^4\/4/.test(s.signature)) continue;
    const first = q('select bar,beat from beats where melid=? order by onset limit 1').get(s.melid), ph = (first.beat - 1 + 4) % 4; let c = null; const C = B.map(b => c = chord(b.chord) || c), beat = t => { let a = 0, z = B.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (B[k].onset <= t) a = k; else z = k - 1; } const g = (B[a + 1]?.onset ?? B[a].onset + 60 / s.avgtempo) - B[a].onset; return a + (t - B[a].onset) / g + ph; };
    const N = M.map(m => ({ b: beat(m.onset), d: Math.max(.08, beat(m.onset + m.duration) - beat(m.onset)), m: Math.round(m.pitch), v: m.loud_med || 60, bend: /bend|slide|fall/.exec(m.f0_mod || '')?.[0], vib: /vibrato/.test(m.f0_mod || '') })), lv = N.map(n => n.v).sort((a, b) => a - b), lo = lv[lv.length * .1 | 0], hi = lv[lv.length * .95 | 0]; for (const n of N) n.v = Math.max(.35, Math.min(1, .5 + .42 * (n.v - lo) / (hi - lo + 1e-6)));
    const kind = /FUNK/.test(s.rhythmfeel) ? 'funk' : /LATIN/.test(s.rhythmfeel) ? 'latin' : /BALLAD/.test(s.rhythmfeel) ? 'ballad' : 'swing', blues = /blues/i.test(q('select form,template from composition_info where compid=?').get(s.compid)?.template || s.title);
    for (const p of P) keep(N.slice(p.start, p.end + 1), { src: 'W' + s.melid, kind: blues && kind === 'swing' ? 'blues' : kind, by: s.instrument, bpm: s.avgtempo, beats: 4, at: b => C[Math.max(0, Math.min(C.length - 1, Math.floor(b - ph + .12)))] });
  }
}
{ // GuitarSet: 180 improvised guitar solos in five styles.
  const D = path.join(SRC, 'data-guitar/unpacked/'); for (const f of fs.readdirSync(D).filter(x => /_solo\.jams$/.test(x))) {
    const j = JSON.parse(fs.readFileSync(D + f)), m = /_([A-Za-z]+)\d-(\d+)-/.exec(f), A = j.annotations, ch = A.filter(a => a.namespace === 'chord')[0].data.map(c => { const [r, q] = c.value.split(':'); return { a: c.time, z: c.time + c.duration, c: chord(r + ({ maj: 'j', min: '-', maj7: 'j7', min7: '-7', hdim7: 'm7b5', dim: 'o', dim7: 'o7' }[(q || 'maj').split('/')[0].split('(')[0]] ?? '7')) }; }), sp = 60 / +m[2];
    const N = A.filter(a => a.namespace === 'note_midi').flatMap(a => a.data).map(n => ({ b: n.time / sp, d: Math.max(.08, n.duration / sp), m: Math.round(n.value), v: .7 })).sort((a, b) => a.b - b.b); let p = [];
    for (const n of N) { const l = p.at(-1); if (l && n.b - l.b < .06) continue; if (l && (n.b - (l.b + l.d) > .7 || n.b - l.b > 2.6)) { keep(p, { src: 'G' + f.slice(0, 2) + m[1], kind: { Rock: 'rock', Funk: 'funk', SS: 'folk', BN: 'latin', Jazz: 'swing' }[m[1]], by: 'g', bpm: +m[2], beats: 4, at: b => ch.find(c => b * sp >= c.a - .06 && b * sp < c.z - .06)?.c }); p = []; } p.push(n); }
    keep(p, { src: 'G' + f.slice(0, 2) + m[1], kind: { Rock: 'rock', Funk: 'funk', SS: 'folk', BN: 'latin', Jazz: 'swing' }[m[1]], by: 'g', bpm: +m[2], beats: 4, at: b => ch.find(c => b * sp >= c.a - .06 && b * sp < c.z - .06)?.c });
  }
}
fs.writeFileSync(OUT, JSON.stringify(bank)); const c = {}; for (const p of bank) { const k = p.kind + (p.by === 'g' ? ' guitar' : ' other'); (c[k] ??= [0, 0, 0]); c[k][0]++; c[k][1] += p.n.length; c[k][2] += p.trip; }
console.log(bank.length, 'phrases', (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB'); for (const k in c) console.log(k.padEnd(16), c[k][0], 'phrases', (c[k][1] / c[k][0]).toFixed(1), 'notes each, swung', (c[k][2] / c[k][0]).toFixed(2)); console.log(JSON.stringify(bank.find(p => p.kind === 'rock')));
