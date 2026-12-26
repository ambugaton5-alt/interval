import '../../../../groove.js';
const G = globalThis.IntervalGroove;

// The chart has already been trimmed to whole bars. An optional pair
// of beats still belongs to the original count, even across a bar line.
export function selection(doc, bars, win) {
  const n = doc.meter.beats, period = n * doc.bars;
  const score = { ...doc, bars, lanes: doc.lanes.map(l => ({ ...l, len: l.len ?? String(period) })) };
  const a = win?.a ?? 0, z = win?.z ?? bars * n, length = z - a;
  const cut = a !== 0 || z !== bars * n;
  const lanes = score.lanes.map(l => ({ voice:l.voice, div:l.div, hits:[] }));
  // Materialise the repeats. Editing a stroke in bar two must leave bar one alone.
  for (const h of G.expand(G.serialize(score))) {
    if (h.beat < a || h.beat >= z) continue;
    const pos = G.fsub(h.exact ?? G.parseAt(h.beat, n), G.F(a));
    const { ch, dir, miss, marks, v } = h;
    lanes[h.lane].hits.push({ at:G.formatAt(pos, cut ? length : n), ch, dir, miss, marks, v });
  }
  const result = { ...score, src:null, lanes, rules:[] };
  if (!cut) return result;
  const groups = [], pattern = G.groupsOf(doc.meter);
  for (let bar = a - a % n; bar < z; bar += n) {
    let start = bar;
    for (const g of pattern) {
      const size = Math.min(start + g, z) - Math.max(start, a);
      if (size > 0) groups.push(size);
      start += g;
    }
  }
  const meter = { ...doc.meter, beats:length, groups, barBeats:n, countFrom:a % n };
  return { ...result, bars:1, meter };
}

export function songParts(source, sections, tempo, passage) {
  const parts = [];
  return i => {
    if (parts[i]) return parts[i];
    const d = source(i), silent = !d.lanes.length;
    const hits = () => Array.from({ length:d.meter.beats }, (_, b) =>
      ({ at:`1.${b + 1}`, v:b ? .7 : .95, marks:b ? [] : ['accent'] }));
    const score = silent ? { ...d, bars:1, tempo, lanes:[{ voice:'click', div:1, hits:hits() }] }
      : { ...d, tempo };
    const doc = passage ? selection(score, sections[i].bars.length, passage.win) : score;
    return parts[i] = { doc, note:silent ? 'Only the beat is shown here.' : null };
  };
}
