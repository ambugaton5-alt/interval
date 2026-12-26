// Every solo and lead line this machine has, read into one shape: horn players from the Weimar Jazz Database, six guitarists from GuitarSet, and the lead parts in the band scores.
// Times are in beats from the first bar line, loudness in decibels around the player's own middle. Nothing here is written to the repository.
//   node dev/ensemble/sounds/fetch.mjs --only data-solos,data-guitar,data-bands,data-written
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { ROOT } from '../sounds/fetch.mjs'; import { gesture } from './hands.mjs'; import { pieces } from '../written/corpus.mjs'; import { readBand } from '../written/read.mjs';
const IN = process.env.IV_WRITTEN || ROOT, mod = (a, n = 12) => ((a % n) + n) % n, sum = a => a.reduce((p, q) => p + q, 0), med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, r3 = x => Math.round(x * 1000) / 1000;
export const HORNS = path.join(IN, 'data-solos/source/wjazzd.db'), GUITARS = path.join(IN, 'data-guitar/source/annotation.zip');
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, rootOf = s => { const m = /^([A-G])([#b]?)/.exec(s || ''); return m ? mod(PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)) : null; };

/** A beat that somebody tapped wobbles by a hundredth of a second or two. The band under these players didn't. Each beat is put on a straight line through its neighbors. */
export function steady(on, w = 4) { return on.map((_, i) => { const a = Math.max(0, i - w), z = Math.min(on.length - 1, i + w); let n = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (let j = a; j <= z; j++) { const k = 1 - Math.abs(j - i) / (w + 1); n += k; sx += k * j; sy += k * on[j]; xx += k * j * j; xy += k * j * on[j]; } const b = (n * xy - sx * sy) / (n * xx - sx * sx || 1); return (sy - b * sx) / n + b * i; }); }

// ─── Horn players ───────────────────────────────────────────────────────────
/** Weimar's chord symbols: C-7, Fj7, G79b, A7alt, Bm7b5, Do7. */
export function hornChord(s) {
  const r = rootOf(s); if (r == null) return null; const q = s.split('/')[0].replace(/^[A-G][#b]?/, ''); if (/^(m7b5|-7b5)/.test(q)) return [r, 'm7b5']; if (/^o/.test(q)) return [r, 'dim']; if (/^(-|m)/.test(q)) return [r, /7|9/.test(q) ? 'm7' : 'm']; if (/^sus/.test(q)) return [r, 'sus4']; if (/^\+7|^7.*alt|^7.*(9b|9#|13b|5b|5#|11#)|^\+j/.test(q)) return [r, /j/.test(q) ? 'aug' : /9b|9#|alt|13b|\+/.test(q) ? '7b9' : '7'];
  if (/^\+/.test(q)) return [r, 'aug']; if (/j7|j9/.test(q)) return [r, 'maj7']; if (/7|^9|^13/.test(q)) return [r, '7']; return [r, ''];
}
const HAND = { vibrato: { vib: 28 }, slide: { by: 1 }, bend: { by: 1, bent: 1 }, 'fall-off': { fall: -3 } };
export async function horns(file = HORNS) {
  if (!fs.existsSync(file)) return []; const { DatabaseSync } = await import('node:sqlite'), db = new DatabaseSync(file, { readOnly: true }), all = (q, ...a) => db.prepare(q).all(...a), out = [];
  const ton = new Map(all('select compid, tonalitytype from composition_info').map(c => [c.compid, String(c.tonalitytype || '').toLowerCase()]));
  for (const s of all('select * from solo_info order by melid')) {
    const m = { '4/4': 4, '3/4': 3 }[s.signature]; if (!m) continue; const B = all('select onset, bar, beat, chord, form, chorus_id from beats where melid = ? order by onset', s.melid); if (B.length < 24) continue; const one = B.findIndex(b => b.beat === 1 && b.bar >= 0); if (one < 0) continue;
    const on = steady(B.map(b => b.onset)), at = x => { let a = 0, z = on.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (on[k] <= x) a = k; else z = k - 1; } const i = Math.min(a, on.length - 2); return i - one + (x - on[i]) / (on[i + 1] - on[i]); };
    const N = all('select onset, pitch, duration, loud_med, f0_mod, f0_med_dev from melody where melid = ? order by onset', s.melid), mid = med(N.map(n => n.loud_med).filter(x => x)), chords = []; let was = ''; B.forEach((b, i) => { if (b.chord && b.chord !== was) { was = b.chord; const c = hornChord(b.chord); chords.push([i - one, ...(c || [null, ''])]); } });
    const n = N.map(q => { const t = at(q.onset), z = at(q.onset + q.duration); return { t: r3(t), d: r3(Math.max(.03, z - t)), m: Math.round(q.pitch), v: q.loud_med ? Math.max(-14, Math.min(12, Math.round((q.loud_med - mid) * 10) / 10)) : 0, ...(HAND[q.f0_mod] || {}) }; });
    const S = all("select type, start, end, value from sections where melid = ? and type in ('IDEA', 'PHRASE') order by start", s.melid), k = /^([A-G][b#]?)-?(.*)$/.exec(s.key || '') || [];
    const ones = B.map((b, i) => b.beat === 1 ? i - one : null).filter(x => x != null);
    out.push({ id: 'W' + s.melid, src: 'weimar', kind: /FUNK|ROCK/.test(s.rhythmfeel) || s.style === 'FUSION' ? 'fusion' : /LATIN/.test(s.rhythmfeel) ? 'latin' : 'jazz', style: s.style, feel: s.rhythmfeel, inst: s.instrument, who: s.performer, title: s.title, ton: ton.get(s.compid), bpm: s.avgtempo, m, played: true, key: [rootOf(k[1]), k[2] || ''], ones, chords, form: B.map((b, i) => b.form ? [i - one, b.form] : null).filter(Boolean), n,
      ideas: S.filter(x => x.type === 'IDEA').map(x => [x.start, x.end, x.value]), phrases: S.filter(x => x.type === 'PHRASE').map(x => [x.start, x.end]) });
  } return out;
}

// ─── Six guitarists ─────────────────────────────────────────────────────────
/** The files inside a zip, without unpacking anything to disk. */
export function* zipped(file, want = () => true) {
  const b = fs.readFileSync(file); let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) return; let p = b.readUInt32LE(e + 16); const n = b.readUInt16LE(e + 10);
  for (let i = 0; i < n; i++) { const how = b.readUInt16LE(p + 10), z = b.readUInt32LE(p + 20), full = b.readUInt32LE(p + 24), l = b.readUInt16LE(p + 28), x = b.readUInt16LE(p + 30), c = b.readUInt16LE(p + 32), at = b.readUInt32LE(p + 42), name = b.toString('utf8', p + 46, p + 46 + l); p += 46 + l + x + c; if (!full || full > 6e7 || !want(name)) continue; const s = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28), raw = b.subarray(s, s + z); yield { name, text: () => (how ? zlib.inflateRawSync(raw) : raw).toString('utf8') }; }
}
const BOX = { maj: '', min: 'm', 7: '7', maj7: 'maj7', min7: 'm7', hdim7: 'm7b5', dim: 'dim', '': '', maj6: '', sus4: 'sus4', min6: 'm', 9: '7', min9: 'm7', maj9: 'maj7' }, STYLE = { Rock: 'rock', Funk: 'funk', SS: 'folk', Jazz: 'jazz', BN: 'latin' };
export function guitarists(file = GUITARS) {
  if (!fs.existsSync(file)) return []; const out = []; for (const z of zipped(file, n => n.endsWith('_solo.jams'))) {
    const J = JSON.parse(z.text()), name = path.basename(z.name, '.jams'), f = /^(\d+)_([A-Za-z]+)(\d)-(\d+)-([A-G][#b]?)_solo$/.exec(name); if (!f) continue; const A = J.annotations, B = A.find(a => a.namespace === 'beat_position').data, on = B.map(b => b.time), m = B[0].value.num_beats, first = B[0].value.position - 1, L = on.length;
    const at = x => { let a = 0, y = L - 1; while (a < y) { const k = (a + y + 1) >> 1; if (on[k] <= x) a = k; else y = k - 1; } const i = Math.min(a, L - 2); return i + (x - on[i]) / (on[i + 1] - on[i]) + first; };
    const N = [], P = A.filter(a => a.namespace === 'pitch_contour'), M = A.filter(a => a.namespace === 'note_midi'); M.forEach((a, s) => { const c = P[s].data, by = new Map(); c.time.forEach((t, i) => { const v = c.value[i]; if (!v.voiced || !v.frequency) return; (by.get(v.index) || by.set(v.index, []).get(v.index)).push([t, 69 + 12 * Math.log2(v.frequency / 440)]); });
      a.data.forEach((q, i) => { const L0 = by.get(i) || [], w = Math.round(q.value), h = L0.length > 4 ? gesture(L0.map(([t, p]) => [t - q.time, p - w]), q.duration) : { to: 0 }, { to, ...hand } = h, t = at(q.time); N.push({ t: r3(t), d: r3(Math.max(.03, at(q.time + q.duration) - t)), m: w + to, v: 0, s: s + 1, ...hand }); }); }); N.sort((a, b) => a.t - b.t || b.m - a.m);
    const C = A.filter(a => a.namespace === 'chord')[0].data.map(c => { const r = rootOf(c.value), q = c.value.replace(/^[A-G][#b]?:?/, '').split('/')[0].split('(')[0]; return [r3(at(c.time + .01)), r, BOX[q] ?? '']; }).map(c => [Math.round(c[0]), c[1], c[2]]), k = A.find(a => a.namespace === 'key_mode')?.data[0].value.split(':') || [f[5], 'major'];
    out.push({ id: 'G' + name.replace('_solo', ''), src: 'guitarset', kind: STYLE[f[2]], inst: 'g', who: 'player ' + f[1], title: f[2] + f[3], bpm: +f[4], m, played: true, key: [rootOf(k[0]), k[1]], ones: Array.from({ length: Math.ceil((L + first) / m) }, (_, i) => i * m), chords: C, n: line(N) });
  } return out;
}
/** One voice out of two strings: the upper note leads, and the one struck with it stays on as a double stop. */
export function line(N) { const out = []; for (const n of N) { const p = out.at(-1); if (p && n.t - p.t < .05) { if (n.m > p.m) { const lo = p.m; Object.assign(p, n, { t: p.t, with: n.m - lo }); } else if (n.m < p.m) p.with = p.with ? Math.min(p.with, p.m - n.m) : p.m - n.m; continue; } out.push({ ...n }); } return out; }

// ─── Leads out of the band scores ───────────────────────────────────────────
const GENRE = [[/metal/i, 'metal'], [/^rock$/i, 'rock'], [/blues/i, 'blues'], [/fusion/i, 'fusion'], [/funk|soul|r&b|rap|disco|house/i, 'funk'], [/bossa|samba|latin|salsa|cuba|reggae|tango|flamenco/i, 'latin'], [/jazz|swing|big band|modal|bop|duo|trio|quartet|free/i, 'jazz'], [/country|folk|gospel|ballad/i, 'folk']];
/** What the pitch wheel did to one note, or nothing. `C`: the clock of the file. */
export const wheel = (n, C) => { const t0 = C.sec(n.t), z = C.sec(n.t + n.d), W = n.w; let a = 0, b = W.length; while (a < b) { const k = (a + b) >> 1; if (W[k][0] <= n.t + 1e-4) a = k + 1; else b = k; } const L = a ? [[0, W[a - 1][1]]] : [[0, 0]]; for (let i = a; i < W.length && W[i][0] < n.t + n.d; i++) L.push([C.sec(W[i][0]) - t0, W[i][1]]); return L.length === 1 && Math.abs(L[0][1]) < .2 ? null : gesture(L, z - t0); };
/** The lead lines in one score that has been read, with the chords they were played over, what the wheel did to each note, and the bars in which somebody sings. */
export function leadsIn(x, { id, src, kind, title = '', key = null, by = null }) {
  const len = med(x.bars.map(b => b[1])), out = []; if (![3, 4, 5, 6, 7].includes(len) || x.bars.filter(b => b[1] !== len).length > x.bars.length * .25) return out; let sung = null;
  for (const q of x.parts) {
    if (['drums', 'bass', 'voice'].includes(q.role) || q.fam === 'bass' || q.fam === 'other') continue; const L = line(q.notes.map(n => { const { to = 0, ...h } = n.h || {}; return { t: r3(n.t), d: r3(n.d), m: n.m + to, v: n.v, ...h }; })), two = L.filter(n => n.with).length / L.length, ref = med(L.map(n => n.v)) || .6; if (L.length < 24 || two > .3) continue; for (const n of L) n.v = Math.max(-14, Math.min(12, Math.round(400 * Math.log10(Math.max(.05, n.v) / ref)) / 10));
    const inside = x.secs.map(s => ({ a: s.a, z: s.z, key: [s.key.home, s.key.mode], job: s.jobs[q.id], mean: (g => g.length ? sum(g.map(n => n.m)) / g.length : 0)(L.filter(n => n.t >= x.bars[s.a][0] - .05 && n.t < x.bars[s.z - 1][0] + x.bars[s.z - 1][1] - .05)) })).filter(s => s.job && s.job !== 'pad' && s.job !== 'comp' && s.job !== 'arp' && (s.job === 'line' || ['heavy', 'clean', 'acoustic', 'reed', 'brass'].includes(q.fam)) && s.mean >= 58); if (!inside.length) continue;
    if (!sung) { sung = new Set(); for (const v of x.parts) if (v.role === 'voice') { let b = 0; for (const n of v.notes) { while (b + 1 < x.bars.length && n.t >= x.bars[b + 1][0] - .02) b++; while (b > 0 && n.t < x.bars[b][0] - .02) b--; sung.add(b); } } }
    const C = []; x.beats.forEach((b, i) => { const c = x.chords[i], w = C.at(-1); if (c && (!w || w[1] !== c[0] || w[2] !== c[1])) C.push([r3(b.t), c[0], c[1]]); });
    out.push({ id: `${id}:${q.id}`, src, kind, inst: q.fam, who: q.name.trim(), title, ...(by ? { by } : {}), bpm: x.bpm, m: len, played: x.played, key: key || [x.key.home, x.key.mode], ones: x.bars.map(b => b[0]), chords: C, n: L, where: inside, ...(sung.size ? { sung: [...sung].sort((a, b) => a - b) } : {}) });
  } return out;
}
/** Lead lines from the band scores. */
export function leads({ say = () => {} } = {}) {
  const out = []; for (const p of pieces()) { let x; try { x = readBand(p, { hands: wheel }); } catch (e) { say(`  ${p.id} can’t be read: ${e.message.slice(0, 70)}`); continue; }
    const heavy = x.parts.some(q => q.fam === 'heavy' && q.role === 'riff' && q.notes.length > 80), kind = p.genre === 'Freedoom' ? heavy ? 'metal' : 'prog' : GENRE.find(([re]) => re.test(p.genre))?.[1] || (heavy ? 'rock' : 'pop'); out.push(...leadsIn(x, { id: p.id, src: p.genre === 'Freedoom' ? 'freedoom' : 'rwc', kind, title: p.title }));
  } return out;
}
export async function everyone(o = {}) { return [...await horns(), ...guitarists(), ...leads(o)]; }
