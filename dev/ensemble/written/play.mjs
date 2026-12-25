// The band plays an arrangement somebody else wrote. The notes are theirs. Every sound is the band's own.
//   node dev/ensemble/written/play.mjs                      metal, prog and jazz, with every recording this machine has
//   node dev/ensemble/written/play.mjs metal "D dorian"     one of them, in the scale you are practicing
// Finished files go to dev/ensemble/out/written, which stays out of the repository.
process.env.IV_AMPS ??= 'full'; process.env.IV_STUDIO ??= '1';
import fs from 'node:fs'; import path from 'node:path';
const { Song } = await import('../../src/ensemble/song.mjs'), { drummers } = await import('../try-band.mjs'), { T } = await import('../../src/ensemble/theory.mjs'), { perform } = await import('../../src/ensemble/feel.mjs'), { adapt } = await import('../../src/ensemble/adapt.mjs'), { render, wav, finish } = await import('../host.mjs'), { cardOf } = await import('./score.mjs'), { PIECES } = await import('./pieces.mjs'), { here } = await import('../studio.mjs');
const LANE = { 35: 'K', 36: 'K', 37: 'X', 38: 'S', 39: 'S', 40: 'S', 41: 'F', 42: 'H', 43: 'F', 44: 'P', 45: 'M', 46: 'O', 47: 'M', 48: 'T', 49: 'C', 50: 'T', 51: 'R', 52: 'C', 53: 'B', 55: 'C', 57: 'C', 59: 'R' }, HIT = { K: .84, S: .88, X: .7, H: .5, P: .45, O: .62, C: .8, R: .56, B: .62, F: .8, M: .78, T: .78 }, OPEN = [40, 45, 50, 55, 59, 64];
/** These scores mostly have one loudness. Where in the bar a note falls decides how hard a person plays it. */
const pulse = b => Math.abs(b) < .02 ? .08 : Math.abs(b - Math.round(b)) < .02 ? .045 : Math.abs(b * 2 - Math.round(b * 2)) < .03 ? 0 : -.055;
/** Strings and frets for one guitar, and the palm on the bridge where short low notes run together. */
function onNeck(L, solo) {
  const G = []; for (const n of L) if (G.at(-1)?.[0].t === n.t) G.at(-1).push(n); else G.push([n]); const chords = G.filter(g => g.length > 1).length > G.length * .4; let hand = 7; const out = [];
  G.forEach((g, i) => { const lo = g[0].m, can = OPEN.map((o, s) => s).filter(s => lo >= OPEN[s]); let s = can.at(-1) ?? 0; if (chords || lo < 52) s = can.find(s => lo - OPEN[s] <= (s ? 12 : 8)) ?? s; else { s = can.filter(s => lo - OPEN[s] <= 19 && s + g.length <= 6).sort((a, b) => Math.abs(lo - OPEN[a] - hand) - Math.abs(lo - OPEN[b] - hand))[0] ?? s; hand = hand * .6 + (lo - OPEN[s]) * .4; }
    const next = G[i + 1]?.[0].t ?? Infinity, gap = Math.min(next - g[0].t, g[0].t - (G[i - 1]?.[0].t ?? -Infinity)), palm = !solo && lo < 58 && gap <= T / 4 + 5 && Math.max(...g.map(n => n.d)) <= T * .3;
    g.forEach((n, k) => { while (k && s < 5 && n.m - OPEN[s] > 12) s++; const at = Math.min(5, s), d = palm ? Math.min(n.d, T / 4) : next - n.t > n.d && next - n.t <= T / 2 ? next - n.t - 20 : n.d; out.push({ ...n, d, s: at, f: Math.max(0, n.m - OPEN[at]), off: k, hit: n.t, art: palm ? 'palm' : null, tok: palm ? 'p' : 'X', v: palm ? Math.max(.3, n.v - .08) : n.v }); s++; }); });
  return out;
}
/** @param play [[first bar, bar after the last]], in the order they are heard. `played`: the score holds a real player's timing, so it is left alone. */
export function arrange(card, { play = [[0, card.bars.length]], sound = {}, played = false, key = null } = {}) {
  const map = []; let at = 0; for (const [a, z] of play) for (const [t, len] of card.bars.slice(a, z)) { map.push({ t, len, at }); at += len; }
  const song = new Song({ style: card.style, key: key || card.key || 'E minor', bpm: Math.round(card.bpm), text: '| E5 |', seed: 3, tune: true, seconds: 60, sound }, { drummers }), x = song.score(), tracks = Object.fromEntries(Object.keys(x.tracks).map(k => [k, []]));
  for (const [who, t, d, m, v] of card.notes) for (const b of map) { if (t < b.t - .03 || t >= b.t + b.len - .03) continue; const u = Math.max(0, t - b.t), beat = played ? u : Math.round(u * 4) / 4, n = { t: Math.round((b.at + beat) * T), d: Math.max(120, Math.round(d * T)), by: 'written' }, more = (v - .75) * .7;
    if (who === 'drums') { const lane = LANE[m]; if (lane) tracks.drums.push({ ...n, d: T, lane, v: Math.max(.2, Math.min(1, HIT[lane] + more + ('HRO'.includes(lane) ? pulse(beat) * 1.6 : 0))) }); } else (tracks[who] ||= []).push({ ...n, m, art: null, v: Math.max(.3, Math.min(.98, .7 + more + pulse(beat))) }); }
  for (const w of Object.keys(tracks)) { const seen = new Set(); let L = tracks[w].sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0)).filter(n => { const k = n.t + ':' + (n.lane || n.m); return !seen.has(k) && seen.add(k); }); if (w === 'bass') L.forEach((n, i) => { const y = L[i + 1]; n.tok = 'R'; if (y && n.t + n.d > y.t) n.d = y.t - n.t; }); if (/^gtr|^lead/.test(w)) L = onNeck(L, w !== 'gtr' && w !== 'gtrR'); tracks[w] = L; }
  return { song, sec: at * 60 / card.bpm, score: { ...x, tracks, len: at * T, bpm: card.bpm, sections: [{ ...x.sections[0], role: 'return', at: 0, end: at * T, from: 0, n: map.length, e: .8, i: 0 }], swells: [] } };
}
export async function play(card, o, file) {
  const { song, score, sec } = arrange(card, o), full = song.sheet(), ch = { ...full.ch }; for (const [k, v] of Object.entries(o.desk || {})) ch[k] = { ...ch[k], ...v }; for (const [k, g] of Object.entries(o.gain || {})) if (ch[k]) ch[k] = { ...ch[k], gain: ch[k].gain + g };
  const r = await render({ ...full, ch: Object.fromEntries(Object.entries(ch).filter(([k]) => score.tracks[k]?.length)) }, perform(score, { exact: o.played || song.doc.exact }), sec + 1.4), m = finish(r.L, r.R, -16), f = Math.round(1.2 * 48000), n = m.L.length; for (let i = 0; i < f; i++) { const g = (1 - i / f) ** 2; m.L[n - f + i] *= g; m.R[n - f + i] *= g; }
  fs.mkdirSync(path.dirname(file), { recursive: true }); wav(file, m.L, m.R); return { sec, lufs: m.lufs, score };
}
if (process.argv[1]?.endsWith(path.join('written', 'play.mjs'))) {
  const [, , only, key] = process.argv, OUT = path.resolve(import.meta.dirname, '../out/written'); console.log(here ? 'Playing with the full sound library.' : 'The full sound library isn’t on this machine, so the small built-in sounds play.');
  for (const [name, p] of Object.entries(PIECES)) { if (only && only !== name) continue; if (!fs.existsSync(p.file)) { console.log(`${name}: the score isn’t here yet. Fetch it with: node dev/ensemble/sounds/fetch.mjs --only data-bands,data-written`); continue; }
    let card = cardOf(p.file, p); if (key) { card = adapt(card, key, { stretches: p.play }); console.log(name, 'in', key + ':', card.names.filter((x, i, a) => x && x !== a[i - 1]).slice(0, 24).join(' ')); } const file = path.join(OUT, `${name}${key ? ' ' + key.replace('#', ' sharp') : ''}.wav`), r = await play(card, p, file); console.log(`${name}: ${r.sec.toFixed(0)} s, ${path.relative(process.cwd(), file)}\n   “${p.title}”, ${p.credit}`); }
}
