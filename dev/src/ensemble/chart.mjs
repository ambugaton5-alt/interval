// A chart as written: bars, split bars, rests, pickups, meter and grouping.
import { T, chord, parseKey, findKey, shift, mod, parseNote } from './theory.mjs';

// A player selects numbered beats as in the app and Groove. The ensemble
// keeps its own tempo and tick grid, so a counted beat lasts m.len / count.
export const countedBeats = m => m.d === 8 ? (m.n === 6 || m.n === 12 ? m.n / 3 : m.n) : m.beats;

export function meter(s = '4/4', group = null) {
  const [n, d] = s.split('/').map(Number); if (!n || ![2, 4, 8, 16].includes(d)) throw Error('Meter “' + s + '” isn’t one I can count.');
  const compound = d === 8 && n % 3 === 0 && n > 3 && !group;
  if (compound) { const b = n / 3; return { sig: s, n, d, beats: b, len: b * T, comp: true, pulses: Array.from({ length: b }, (_, i) => i * T), groups: Array.from({ length: b }, (_, i) => i * T), unit: T / 3, tri: true }; }
  const unit = T * 4 / d, len = n * unit;
  const g = group || { '5/4': [3, 2], '7/4': [4, 3], '5/8': [3, 2], '7/8': [2, 2, 3], '9/8': [2, 2, 2, 3], '11/8': [3, 3, 3, 2], '3/8': [3], '15/8': [4, 4, 4, 3] }[s] || (d === 4 ? Array(n).fill(1) : d === 2 ? Array(n).fill(1) : Array.from({ length: Math.ceil(n / 2) }, (_, i) => Math.min(2, n - i * 2)));
  if (g.reduce((a, b) => a + b, 0) !== n) throw Error(`Grouping ${g.join('+')} doesn’t fill ${s}.`);
  const groups = []; let at = 0; for (const x of g) { groups.push(at * unit); at += x; }
  const pulses = d === 4 || d === 2 ? Array.from({ length: n }, (_, i) => i * unit) : groups;
  return { sig: s, n, d, beats: len / T, len, comp: false, pulses, groups, grouping: g, unit, odd: d === 8 || d === 16 || n % 2 === 1 };
}

/** `| Gm9 | C13 . Db7 . | % | N.C. |` with `[A]` labels, `(3/4)` meter changes and `x2`. */
export function parse(text, { key = null, meter: sig = '4/4', group = null, bpm = 120, pickup = 0, title = '' } = {}) {
  let M = meter(sig, group), sec = 'A', prev = null; const bars = [], labels = [];
  const src = text.replace(/\r/g, '').replace(/\n/g, ' ').trim(), parts = src.split(/(\[[^\]]+\]|\|)/).map(s => s.trim()).filter(s => s && s !== '|');
  for (const p of parts) {
    if (/^\[/.test(p)) { sec = p.slice(1, -1).trim(); continue; }
    let body = p; const mm = /^\((\d+\/\d+)(?::([\d+]+))?\)\s*/.exec(body); if (mm) { M = meter(mm[1], mm[2] ? mm[2].split('+').map(Number) : null); body = body.slice(mm[0].length); }
    const rep = /\s*x(\d+)$/.exec(body); if (rep) body = body.slice(0, rep.index);
    const toks = body.split(/\s+/).filter(Boolean); let cells;
    if (toks[0] === '%') { if (!prev) throw Error('The chart starts with a repeat sign but nothing to repeat.'); cells = prev.map(c => ({ ...c })); }
    else {
      const slots = toks.length, counted = toks.includes('.') || toks.includes('/'), pos = counted && slots === M.pulses.length * 2 ? halves(M) : M.pulses; /* twice as many places as beats: chords may change between them */ cells = [];
      if (!slots) continue;
      if (counted && slots !== pos.length) throw Error(`Bar ${bars.length + 1} counts ${slots} beats in ${M.sig}, which has ${pos.length}.`);
      toks.forEach((t, i) => { if (t === '.' || t === '/') return; const at = counted ? pos[i] : slots === 1 ? 0 : slots <= pos.length ? pos[Math.floor(i * pos.length / slots)] : Math.round(i * M.len / slots); cells.push({ t: at, sym: t }); });
      if (cells[0].t !== 0 && prev) cells.unshift({ t: 0, sym: prev.at(-1).sym });
    }
    cells = cells.map((c, i, a) => ({ t: c.t, d: (a[i + 1]?.t ?? M.len) - c.t, sym: c.sym, c: chord(c.sym) }));
    for (let r = 0; r < (rep ? +rep[1] : 1); r++) bars.push({ sec, m: M, chords: cells.map(c => ({ ...c })) }); prev = cells;
  }
  if (!bars.length) throw Error('There are no bars in that chart.');
  return finish({ title, bpm, bars, pickup, key: key ? parseKey(key) : findKey(bars.flatMap(b => b.chords.map(c => c.c))) });
}
/** The beats and the places halfway between them. */
export const halves = M => M.pulses.flatMap((p, i) => [p, Math.round((p + (M.pulses[i + 1] ?? M.len)) / 2)]);
export function finish(ch) {
  let at = 0; ch.bars.forEach((b, i) => { b.i = i; b.at = at; b.len = b.m.len; at += b.len; }); ch.len = at; ch.m = ch.bars[0].m; return ch;
}
export function transpose(ch, to) {
  const k = typeof to === 'number' ? null : parseKey(to), semis = k ? mod(k.pc - ch.key.pc) : to; let letters = k ? mod(k.l - ch.key.l, 7) : 0;
  const nk = k ? { ...parseKey((/^[A-G][#b♯♭]*/.exec(to)[0]) + ' ' + ch.key.mode) } : ch.key;
  return finish({ ...ch, key: nk, bars: ch.bars.map(b => ({ ...b, chords: b.chords.map(c => { const s = c.c.nc ? c.sym : shift(c.sym, semis, letters); return { ...c, sym: s, c: chord(s) }; }) })) });
}
export function replaceChord(ch, bar, slot, sym) { const c = chord(sym); return finish({ ...ch, bars: ch.bars.map((b, i) => i !== bar ? b : { ...b, chords: b.chords.map((x, k) => k !== slot ? x : { ...x, sym, c }) }) }); }
export const chordAt = (bar, t) => { let r = bar.chords[0]; for (const c of bar.chords) if (c.t <= t) r = c; return r; };
export const show = ch => { let s = '', sec = ch.bars.every(b => b.sec === 'A') ? 'A' : null, sig = null; for (const b of ch.bars) { if (b.sec !== sec) { s += (s ? ' ' : '') + '[' + b.sec + '] '; sec = b.sec; } s += '| ' + (b.m.sig !== (sig || ch.m.sig) ? '(' + b.m.sig + ') ' : ''); sig = b.m.sig; const P = b.m.pulses; if (b.chords.length === 1) s += b.chords[0].sym + ' '; else s += (b.chords.every(c => P.includes(c.t)) ? P : halves(b.m)).map(p => b.chords.find(c => c.t === p)?.sym || '.').join(' ') + ' '; } return s + '|'; };
export { parseNote };
