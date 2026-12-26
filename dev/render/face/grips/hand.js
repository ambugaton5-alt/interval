// What a hand does to hold a grip, and to get from one to the next. Pure: places and fingers in, facts and words out. The chart (chart.js) draws it, a card prints the short words.
// A note is { s, f, finger, role, below }: s and f as everywhere (0 is the lowest string), finger 0 for an open string, role as on the neck (root, home, colour, tone), below what is written under the string.
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), up = t => t[0].toUpperCase() + t.slice(1);

// Everything the chart needs to know about a grip. rig: { n, starts, capo, widths, inlays: { single, double }, left }.
export function gripOf(notes, rig, name = '') {
  const low = s => Math.max(rig.capo || 0, rig.starts?.[s] || 0), on = notes.filter(o => o.f > low(o.s)), open = notes.filter(o => o.f === low(o.s)), fs = on.map(o => o.f), cap = rig.capo || 0;
  const lo = fs.length ? Math.min(...fs) : cap + 1, hi = fs.length ? Math.max(...fs) : cap + 4, nut = hi <= cap + 4, from = nut ? cap + 1 : lo, rows = Math.max(4, hi - from + 1), by = new Map();
  for (const o of on) { const k = o.finger || `?${o.s}`; if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
  // One finger is one piece. Lying flat, it is a long piece from its first string to its last, and its number stands once, at the thick end.
  const fingers = [...by].map(([k, l]) => { l.sort((a, b) => a.s - b.s); return { k: typeof k === 'number' ? k : null, f: l[0].f, strings: l.map(o => o.s), flat: l.length > 1, notes: l }; }).sort((a, b) => (a.k ?? 9) - (b.k ?? 9));
  return { name, n: rig.n, rig, notes, open, on, fingers, silent: Array.from({ length: rig.n }, (_, s) => s).filter(s => !notes.some(o => o.s === s)), from, rows, nut, lo, hi };
}

// From one grip to the next, finger by finger. stays: down already, on the same string and fret. slides: along its own string, never lifted. moves: up and down again somewhere else. lands and lifts: only in one of the two.
export function change(a, b) {
  const out = { stays: [], slides: [], moves: [], lands: [], lifts: [], shape: null }; for (const k of [1, 2, 3, 4]) { const p = a.fingers.find(x => x.k === k), q = b.fingers.find(x => x.k === k); if (!p && !q) continue; if (!p) { out.lands.push({ k, to: q }); continue; } if (!q) { out.lifts.push({ k, from: p }); continue; }
    const share = p.strings.some(s => q.strings.includes(s)), by = q.f - p.f; (share && !by ? out.stays : share ? out.slides : out.moves).push({ k, from: p, to: q, by }); }
  // Does the whole hand keep its shape? Every finger goes the same number of strings and frets.
  const all = [...out.stays, ...out.slides, ...out.moves]; if (all.length > 1 && !out.lands.length && !out.lifts.length && !out.stays.length) { const ds = all[0].to.strings[0] - all[0].from.strings[0], df = all[0].by; if (all.every(m => m.by === df && m.to.strings.length === m.from.strings.length && m.to.strings.every((s, i) => s - m.from.strings[i] === ds))) out.shape = { strings: ds, frets: df }; }
  out.still = !out.slides.length && !out.moves.length && !out.lands.length && !out.lifts.length; out.travel = (b.lo + b.hi) / 2 - (a.lo + a.hi) / 2; return out;
}
const fingers = l => (l.length > 1 ? 'fingers ' : 'finger ') + list(l.map(m => m.k)), way = by => `${by > 0 ? 'up' : 'back'} ${many(Math.abs(by), 'fret')}`;
// One short line for a card, or null when there is nothing to hold on to. It says finger every time, because a bare 1 on this page is a degree.
export function short(a, b) {
  const c = change(a, b); if (c.still) return 'same grip'; if (c.shape) return c.shape.strings ? 'same shape' : `slide ${way(c.shape.frets)}`; if (c.stays.length) return `${fingers(c.stays)} ${c.stays.length > 1 ? 'stay' : 'stays'}`; if (c.slides.length) { const same = c.slides.every(m => m.by === c.slides[0].by); return same ? `${fingers(c.slides)} ${c.slides.length > 1 ? 'slide' : 'slides'} ${way(c.slides[0].by)}` : `${fingers(c.slides)} ${c.slides.length > 1 ? 'slide' : 'slides'}`; } return null;
}
// The whole change in a sentence or two, in the order a hand does it: what stays, what slides, what moves, and where to strum from.
export function words(a, b) {
  const c = change(a, b), n = b.n, out = []; if (c.still) return 'The same grip.';
  if (c.shape) { const { strings: ds, frets: df } = c.shape, over = ds ? `over ${many(Math.abs(ds), 'string')}, toward string ${ds > 0 ? 1 : n}` : ''; out.push(ds ? `The whole shape moves ${over}${df ? `, and ${way(df)}` : ''}.` : `The whole shape slides ${way(df)}.`); }
  else { if (c.stays.length) out.push(up(fingers(c.stays)) + (c.stays.length > 1 ? ` stay down${c.stays.some(m => m.to.flat && !m.from.flat) ? `, and finger ${c.stays.find(m => m.to.flat && !m.from.flat).k} lies flat` : ''}.` : c.stays[0].to.flat && !c.stays[0].from.flat ? ' stays and lies flat.' : c.stays[0].from.flat && !c.stays[0].to.flat ? ' stays, on its tip now.' : ' stays down.')); const sl = new Map(); for (const m of c.slides) { if (!sl.has(m.by)) sl.set(m.by, []); sl.get(m.by).push(m); } for (const [by, l] of sl) out.push(`${up(fingers(l))} ${l.length > 1 ? 'slide' : 'slides'} ${way(by)}.`);
    const mv = [...c.moves, ...c.lands], where = m => (m.to.flat ? `strings ${n - m.to.strings[0]} to ${n - m.to.strings.at(-1)}` : `string ${n - m.to.strings[0]}`) + ` at fret ${m.to.f}`; if (mv.length === 1) out.push(`Finger ${mv[0].k} ${c.moves.length ? 'moves' : 'comes down'} to ${where(mv[0])}.`); else if (mv.length) out.push(`${up(fingers(mv.sort((x, y) => x.k - y.k)))} land${c.stays.length + c.slides.length ? '' : ' together'}.`); if (c.lifts.length) out.push(`${up(fingers(c.lifts))} ${c.lifts.length > 1 ? 'lift' : 'lifts'} off.`); }
  const first = g => Math.min(...g.notes.map(o => o.s)); if (first(a) !== first(b)) out.push(`Strum from string ${n - first(b)}.`); return out.join(' ');
}
// For a screen reader: string by string, thick to thin.
export function spoken(g) { const n = g.n, one = o => `string ${n - o.s}, ${o.finger ? `fret ${o.f}, finger ${o.finger}` : 'open'}${o.below ? `, ${o.below === 'R' ? 'root' : o.below}` : ''}`; return `${g.name}. ` + [...g.notes].sort((a, b) => a.s - b.s).map(one).join('; ') + (g.silent.length ? `. Leave out string${g.silent.length > 1 ? 's' : ''} ${list(g.silent.map(s => n - s))}` : '') + '.'; }

// Which finger rings which strings on the coming chart: what is down already. For chart.js, `stay`.
export const kept = (a, b) => new Map(change(a, b).stays.map(m => [m.k, m.to.strings.filter(s => m.from.strings.includes(s))]));

// How much a grip asks for by itself. A bass that isn't the chord's own, a note left out and a little finger lying flat all cost more than a short walk along the neck: a near grip nobody would choose is no use.
export function trouble(g) {
  const bass = g.notes.reduce((a, b) => b.s < a.s ? b : a), flat = g.fingers.filter(x => x.flat); return .16 * Math.max(0, g.hi - g.lo - 2) + .05 * Math.max(0, g.lo - 5) + (bass.role === 'root' || g.slash ? 0 : 1.3) + .8 * (g.missing ?? 0) + .15 * Math.max(0, 4 - g.notes.length) + flat.reduce((c, f) => c + (f.k === 1 ? f.strings.at(-1) - f.strings[0] > 2 ? .45 : .2 : f.k === 4 ? 2 : .8), 0) + .1 * g.fingers.length;
}
