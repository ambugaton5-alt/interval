// Magenta Groove MIDI Dataset v1.0.0 (Google LLC, CC BY 4.0) → short phrases.
// Every hit keeps its slot (1/12 beat), its touch and the drummer's own offset in ms.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const G = path.join(os.homedir(), '.cache/interval-gpu/groove-midi/groove-v1.0.0/groove').replaceAll('\\', '/');
const LANE = { 35: 'K', 36: 'K', 38: 'S', 40: 'S', 37: 'X', 42: 'H', 22: 'H', 44: 'P', 46: 'O', 26: 'O', 51: 'R', 59: 'R', 53: 'B', 49: 'C', 57: 'C', 55: 'C', 52: 'C', 48: 'T', 50: 'T', 45: 'M', 47: 'M', 41: 'F', 43: 'F' };
const BUCKET = [[/shuffle$/, 'shuffle'], [/^blues/, 'shuffle'], [/purdie/, 'purdie'], [/neworleans\/(funk|secondline)/, 'nola'], [/^funk|jazz\/funk/, 'funk'], [/motown/, 'motown'], [/^soul/, 'soul'], [/^hiphop/, 'hiphop'], [/^gospel/, 'gospel'], [/jazz\/(swing|fast|mediumfast)|^jazz$/, 'swing'], [/fusion|linear/, 'fusion'], [/bossa/, 'bossa'], [/samba$/, 'samba'], [/songo|^latin$|rhumba|afrocuban$|ijexa|calypso/, 'latin'], [/baiao|maracatu|frevo|sambareggae/, 'baiao'], [/bembe/, 'bembe'], [/afrobeat|highlife/, 'afrobeat'], [/reggaeton/, 'reggaeton'], [/^reggae/, 'reggae'], [/country/, 'country'], [/rockabilly/, 'rockabilly'], [/disco/, 'disco'], [/breakbeat/, 'breakbeat'], [/punk/, 'punk'], [/halftime/, 'halftime'], [/indie/, 'indie'], [/prog/, 'prog'], [/folk|pop\/soft/, 'softpop'], [/^pop/, 'pop'], [/^rock/, 'rock']];
function midi(f) {
  const b = fs.readFileSync(f); let p = 8; const u16 = () => { p += 2; return b.readUInt16BE(p - 2); }, u32 = () => { p += 4; return b.readUInt32BE(p - 4); }, vl = () => { let v = 0, c; do { c = b[p++]; v = v << 7 | c & 127; } while (c & 128); return v; };
  u16(); const n = u16(), tpb = u16(), out = [];
  for (let t = 0; t < n; t++) { p += 4; const len = u32(), e = p + len; let k = 0, st = 0; while (p < e) { k += vl(); let s = b[p]; if (s & 128) { st = s; p++; } else s = st; if (s === 255) { p++; const l = vl(); p += l; } else if (s === 240 || s === 247) { const l = vl(); p += l; } else { const a = b[p++], h = s >> 4; let v = 0; if (h !== 12 && h !== 13) v = b[p++]; if (h === 9 && v > 0 && LANE[a]) out.push({ beat: k / tpb, lane: LANE[a], v: v / 127, note: a }); } } p = e; }
  return out;
}
const rows = fs.readFileSync(G + '/info.csv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(','));
const bank = {}, fills = {}, feel = {};
for (const [, , id, style, bpm, type, ts, mf] of rows) {
  const b = BUCKET.find(([r]) => r.test(style))?.[1]; if (!b) continue;
  const [num, den] = ts.split('-').map(Number), bl = num * 4 / den; let ev; try { ev = midi(path.join(G, mf)); } catch { continue; }
  if (ev.length < 8) continue; const T = 60 / bpm;
  // Straight, swung-sixteenth or triplet grid, judged by where the off-beat strokes fall.
  const fr = ev.map(e => e.beat - Math.floor(e.beat + .06)), hit = g => fr.filter(x => Math.abs(x - g) < .06).length;
  const trip = hit(2 / 3) + hit(1 / 3) > 1.1 * (hit(.5) + .5 * (hit(.25) + hit(.78))), sixt = ev.filter(e => { const x = e.beat * 2 % 1; return x > .35 && x < .85; }).map(e => e.beat * 2 % 1).sort((a, b) => a - b), sw = sixt.length > 12 ? sixt[sixt.length >> 1] : .5;
  const grid = trip ? [0, 4, 8, 12] : [0, 3, 6, 9, 12];
  const q = ev.map(e => { const w = Math.floor(e.beat + 1 / 24), x = (e.beat - w) * 12; let s = grid[0]; for (const g of grid) if (Math.abs(x - g) < Math.abs(x - s)) s = g; let d = (x - s) / 12 * T * 1000; const odd = !trip && s % 6 === 3; if (Math.abs(d) > 46 && !odd) { s = Math.round(x); d = (x - s) / 12 * T * 1000; } if (!trip && s % 6 === 3) d -= (sw - .5) * .5 * T * 1000; return { ...e, slot: w * 12 + s, off: Math.max(-60, Math.min(90, d)) }; });
  const bars = []; for (const e of q) { const i = Math.floor(e.slot / 12 / bl); (bars[i] ||= []).push([e.slot - i * bl * 12, e.lane, +e.v.toFixed(2), Math.round(e.off)]); }
  for (let i = 0; i < bars.length; i++) bars[i] ||= [];
  const sig = br => new Set(br.filter(e => 'KSXHRO'.includes(e[1]) && e[2] > .25).map(e => e[0] + e[1])), sim = (a, c) => { let n = 0; for (const x of a) if (c.has(x)) n++; return n / Math.max(1, a.size + c.size - n); };
  const meta = { id: id.replace('drummer', 'd').replace('session', 's').replace('eval_s', 'e'), style, bpm: +bpm, trip: trip ? 1 : 0, sw: +sw.toFixed(3), bl };
  if (type === 'fill') { for (let i = 0; i < Math.min(2, bars.length); i++) { const br = bars[i]; if (br.length < 5 || br.length > 26) continue; (fills[b] ||= []).push({ ...meta, bar: br }); } continue; }
  if (bars.length < 6) continue; const S = bars.map(sig), n = bars.length, mean = S.map((s, i) => { let t = 0, c = 0; for (let j = 1; j < n; j += Math.max(1, n >> 5)) if (j !== i) { t += sim(s, S[j]); c++; } return t / c; });
  const win = []; for (let i = 1; i + 4 < n; i += 2) { const part = bars.slice(i, i + 4), cnt = part.map(x => x.length); if (Math.min(...cnt) < 4) continue; const back = part.every(x => x.some(e => 'SXK'.includes(e[1]))); if (!back) continue; const toms = part.flat().filter(e => 'TMFC'.includes(e[1])).length; win.push({ i, s: (mean[i] + mean[i + 1] + mean[i + 2] + mean[i + 3]) / 4 - toms * .012 }); }
  win.sort((a, c) => c.s - a.s); const got = [];
  for (const w of win) { if (got.length >= 3) break; if (got.some(g => sim(sig(bars[g.i]), sig(bars[w.i])) > .72)) continue; got.push(w); (bank[b] ||= []).push({ ...meta, at: w.i, fit: +w.s.toFixed(3), bars: bars.slice(w.i, w.i + 4) }); }
  const F = (feel[b] ||= {}); for (const e of q) { const key = e.lane + (trip ? 't' : 's') + (((e.slot % 12) + 12) % 12); (F[key] ||= []).push([e.off, e.v]); }
}
const out = { source: 'Magenta Groove MIDI Dataset v1.0.0, Google LLC, CC BY 4.0, https://magenta.withgoogle.com/datasets/groove', grooves: {}, fills: {} };
const spread = (a, n, val) => { a = a.slice().sort((x, y) => val(y) - val(x)); const seen = {}, r = []; for (const x of a) { const k = x.id; if ((seen[k] || 0) >= 2) continue; seen[k] = (seen[k] || 0) + 1; r.push(x); if (r.length >= n) break; } return r; };
for (const k in bank) out.grooves[k] = spread(bank[k], k === 'rock' ? 26 : k === 'funk' ? 24 : 16, x => x.fit);
for (const k in fills) { const u = new Map(); for (const f of fills[k]) u.set(f.bar.map(e => e[0] + e[1]).join(), f); out.fills[k] = [...u.values()].filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 22)) === 0).slice(0, 22); }
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1]; const table = {};
for (const b in feel) { table[b] = {}; for (const k in feel[b]) if (feel[b][k].length > 30) table[b][k] = [med(feel[b][k].map(x => x[0])), +med(feel[b][k].map(x => x[1])).toFixed(2), feel[b][k].length]; }
fs.writeFileSync('dev/src/ensemble/drummers.json', JSON.stringify(out)); fs.writeFileSync('dev/ensemble/out/feel.json', JSON.stringify(table));
console.log('bank bytes', fs.statSync('dev/src/ensemble/drummers.json').size); for (const k in out.grooves) console.log(k.padEnd(11), 'grooves', out.grooves[k].length, 'fills', (out.fills[k] || []).length, 'trip', out.grooves[k].filter(x => x.trip).length, 'sw', out.grooves[k].map(x => x.sw).join(' ').slice(0, 70), 'bpm', Math.min(...out.grooves[k].map(x => x.bpm)) + '-' + Math.max(...out.grooves[k].map(x => x.bpm)));
const show = (b, keys) => console.log(b, keys.map(k => k + ':' + (table[b]?.[k] ? table[b][k].slice(0, 2).join('/') : '-')).join('  '));
for (const b of ['funk', 'soul', 'hiphop', 'rock', 'motown', 'reggae', 'disco']) show(b, ['Ks0', 'Ss0', 'Hs0', 'Hs3', 'Hs6', 'Hs9', 'Ss3', 'Ss9', 'Ks9']);
for (const b of ['swing', 'shuffle', 'purdie']) show(b, ['Kt0', 'St0', 'Rt0', 'Rt8', 'Ht0', 'Ht8', 'Pt0', 'St8', 'St4']);
