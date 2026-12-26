// Your song, as the pieces you hold: places in a row, each played by a part, each part with chords and rhythms of its own. The band's song document is the only copy. These read it and give back what to change.
//   text      '[A] | Em | C | [B] | G | D |'      the chords, a letter for each set
//   form      [{ id, part, role, of: 'A', name, bars, e, out, play: { gtr: 'r1' } }]      the places in the order they are played
//   rhythms   { r1: { who, name, bars, grid, hits } }
import { parse } from '../../src/ensemble/chart.mjs'; import { held, barsOf } from '../../src/ensemble/write.mjs'; import { NAMES, STRENGTH } from './take.js';
export const LETTERS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ', uid = p => p + Math.random().toString(36).slice(2, 8), copy = x => JSON.parse(JSON.stringify(x));
/** The song, read. @param sections  what the band is playing, for a song nobody has arranged yet */
export function read(doc, sections = []) {
  const c = parse(doc.text, { key: doc.key, meter: doc.meter || '4/4', group: doc.group || null }), G = new Map(); for (const b of c.bars) (G.get(b.sec) || G.set(b.sec, []).get(b.sec)).push(b); const beats = c.m.beats, m = c.m, f = doc.form, own = Array.isArray(f) && f.some(x => typeof x === 'object'), labels = [...G.keys()], one = labels.length === 1 ? labels[0] : null;
  const grounds = Object.fromEntries([...G].map(([k, B]) => [k, { chords: held(B), bars: B.length }])), src = own ? f.map(x => typeof x === 'string' ? { role: x } : x) : sections.filter(q => q.role !== 'end' && q.role !== 'intro').map(q => ({ role: q.role, bars: q.n }));
  const places = src.map((x, i) => { const of = x.of && G.has(x.of) ? x.of : one, n = of ? G.get(of).length : c.bars.length; return { id: x.id || 'c' + i, part: x.part || (x.role + (x.of || '')), kind: x.role, name: x.name || NAMES[x.role] || x.role, of, bars: x.bars || n, round: n, e: x.e ?? STRENGTH[x.role] ?? .5, out: x.out || [], play: { ...x.play } }; });
  return { key: doc.key, meter: doc.meter || '4/4', beats, m: { len: m.len, pulses: m.pulses, comp: m.comp, sig: m.sig }, grounds, places, rhythms: copy(doc.rhythms || {}), text: doc.text, whole: !one };
}
/** What to tell the band. */
export function write(S) {
  const used = [...new Set(S.places.map(p => p.of).filter(Boolean))], keep = Object.keys(S.grounds).filter(k => used.includes(k) || !used.length), text = keep.map(k => (keep.length > 1 || used.length ? `[${k}] ` : '') + barsOf(S.grounds[k].chords, S.m).map(b => '| ' + b + ' ').join('') + '|').join(' '), ids = new Set(S.places.flatMap(p => Object.values(p.play)));
  return { text, form: S.places.map(p => ({ id: p.id, part: p.part, role: p.kind, ...(p.of ? { of: p.of } : {}), name: p.name, bars: p.bars, e: p.e, ...(p.out.length ? { out: p.out } : {}), ...(Object.keys(p.play).length ? { play: p.play } : {}) })), rhythms: Object.fromEntries(Object.entries(S.rhythms).filter(([k]) => ids.has(k))) };
}
const letter = S => [...LETTERS].find(l => !S.grounds[l]) || uid('Z'), mates = (S, id) => { const p = S.places.find(x => x.id === id); return p ? S.places.filter(x => x.part === p.part) : []; }, count = (L, beats) => Math.max(1, Math.ceil(L.reduce((a, c) => a + c.d, 0) / beats - 1e-6));
/** Everything you can do to a song. Each takes the song as it was read and gives back a new one. */
export const DO = {
  /** New chords for a part. Places that went once, twice or four times through the old ones go as often through the new. */
  chords(S, id, chords) { S = copy(S); const p = S.places.find(x => x.id === id), of = p.of ||= single(S), was = S.grounds[of].bars, n = count(chords, S.beats); S.grounds[of] = { chords, bars: n }; for (const q of S.places) if (q.of === of) { q.bars = Math.max(1, Math.min(64, q.bars % was === 0 ? n * (q.bars / was) : Math.max(n, q.bars))); q.round = n; } return S; },
  /** Chords this part shares with others become its own. */
  split(S, id) { S = copy(S); const M = mates(S, id), of = M[0].of ||= single(S), l = letter(S); S.grounds[l] = copy(S.grounds[of]); for (const q of S.places) if (q.part === M[0].part) q.of = l; return S; },
  /** A rhythm for one player in a part, or none, and then the band chooses again. */
  rhythm(S, id, who, r) { S = copy(S); const M = S.places.filter(x => x.part === S.places.find(q => q.id === id).part), had = M[0].play[who], shared = had && S.places.some(q => q.part !== M[0].part && q.play[who] === had); if (!r) { for (const q of M) delete q.play[who]; return S; } const k = had && !shared ? had : uid('r'); S.rhythms[k] = { ...r, who }; for (const q of M) { q.play[who] = k; q.out = q.out.filter(w => w !== who); } return S; },
  /** Use what one part plays in another part too. */
  borrow(S, id, who, from) { S = copy(S); const r = S.places.find(q => q.id === from)?.play[who]; if (r) for (const q of mates(S, id)) q.play[who] = r; return S; },
  part(S, id, patch) { S = copy(S); const k = S.places.find(x => x.id === id)?.part; for (const q of S.places) if (q.part === k) Object.assign(q, copy(patch)); return S; }, place(S, id, patch) { S = copy(S); Object.assign(S.places.find(x => x.id === id) || {}, copy(patch)); return S; },
  /** The same part again, right after. What you change in one is changed in both. */
  again(S, id) { S = copy(S); const i = S.places.findIndex(x => x.id === id); S.places.splice(i + 1, 0, { ...copy(S.places[i]), id: uid('c') }); return S; },
  /** This place gets a part of its own, starting from what it was. */
  own(S, id) { S = copy(S); const p = S.places.find(x => x.id === id), l = letter(S); p.of ||= single(S); S.grounds[l] = copy(S.grounds[p.of]); p.of = l; p.part = uid('p'); p.name = named(S, p.name); for (const w in p.play) { const k = uid('r'); S.rhythms[k] = copy(S.rhythms[p.play[w]]); p.play[w] = k; } return S; },
  add(S, { kind = 'lift', name = null, chords = null, after = null } = {}) { S = copy(S); const l = letter(S), i = after ? S.places.findIndex(x => x.id === after) + 1 : S.places.length, id = uid('c'); S.grounds[l] = { chords: chords || [{ s: home(S), d: S.beats * 4 }], bars: chords ? count(chords, S.beats) : 4 }; for (const q of S.places) q.of ||= single(S, l); const n = S.grounds[l].bars; S.places.splice(i, 0, { id, part: uid('p'), kind, name: named(S, name || NAMES[kind]), of: l, bars: n < 8 ? n * Math.ceil(8 / n) : n, round: n, e: STRENGTH[kind] ?? .6, out: [], play: {} }); return { song: S, id }; },
  drop(S, id) { S = copy(S); if (S.places.length > 1) S.places = S.places.filter(x => x.id !== id); return S; },
};
const single = (S, not = null) => Object.keys(S.grounds).find(k => k !== not), home = S => { const [t, m = ''] = S.key.split(' '); return t + (/minor|dorian|phrygian$|aeolian|Minor/.test(m) ? 'm' : ''); }, named = (S, n) => { const have = new Set(S.places.map(p => p.name)); if (!have.has(n)) return n; const base = n.replace(/ \d+$/, ''); let i = 2; while (have.has(base + ' ' + i)) i++; return base + ' ' + i; };
/** An empty song: four bars of home, waiting. */
export const blank = ({ key = 'E minor', style = 'rock', bpm = 0, meter = '4/4', text = null, title = '' }) => { const h = home({ key }); return { title, key, style, bpm, meter, text: text || `[A] | ${h} | ${h} | ${h} | ${h} |`, form: [{ id: 'c0', part: 'a', role: 'state', of: 'A', name: 'Verse', bars: 8, e: .55 }], rhythms: {}, loop: true, ending: false, tune: false, stay: false }; };

// ─── your songs, kept on this device ─────────────────────────────────────────
const SHELF = 'interval.room.songs.v1', shelf = () => { try { return JSON.parse(localStorage.getItem(SHELF)) || []; } catch { return []; } }, put = L => { try { localStorage.setItem(SHELF, JSON.stringify(L.slice(0, 200))); return true; } catch { return false; } };
export const songs = { list: () => shelf().sort((a, b) => b.at - a.at), get: id => shelf().find(x => x.id === id) || null, keep(id, doc, title) { const L = shelf().filter(x => x.id !== id), k = { id: id || uid('s'), title, at: Date.now(), doc }; return put([k, ...L]) ? k.id : null; }, drop: id => put(shelf().filter(x => x.id !== id)) };
