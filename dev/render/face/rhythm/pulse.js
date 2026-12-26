// One lesson state becomes one IntervalGroove document. As in Groove.fromBeat,
// src keeps the author's text and options intact. Playback reads only the lanes.
import '../../../../groove.js';
const G = globalThis.IntervalGroove;

export function pulseFigures(content) {
  return Object.values(content.bodies).flatMap(body =>
    (body.blocks || []).filter(block => block.kind === 'pulse'));
}

// The lesson's bpm measures cells per minute. Groove counts beats (a dotted
// quarter in 6/8), with quarter-note tempo in odd eighth metres. The two-bar
// knock and three-bar polymetre both repeat the written count from 1.
function measure(block, state, count) {
  const n = count.length;
  if (state.groups && (n === 5 || n === 7))
    return { ...G.meterOf(n + '/8'), groups: state.groups.slice() };
  if (state.id === 'six-eight') return G.meterOf('6/8');
  if (block.id === 'poly-vs' && state.id !== 'pm')
    return G.meterOf(n === 6 ? '2/4' : '3/4');
  if (state.groups) return G.meterOf(n === 6 ? '3/4' : '4/4');
  return G.meterOf(Math.max(...count.filter(x => /^\d+$/.test(x))) + '/4');
}

const voices = {
  kick: 'drums.K', rim: 'drums.X', snare: 'drums.S', hat: 'drums.H',
  open: 'drums.O', ride: 'drums.R', click: 'click', accent: 'click'
};

// A few lanes change drum on an accent. Apply after Groove.expand/timeHits
// so moving the accent in the editor also moves its sound.
export function pulseVoice(doc, hit) {
  if (doc.src?.kind !== 'pulse' || !hit.marks?.includes('accent')) return hit.voice;
  const raw = doc.lanes[hit.lane].raw;
  return (hit.beat === 0 && raw?.firstVoice) || raw?.accentVoice || hit.voice;
}

export function fromPulse(block, index = 0) {
  const state = block.states[index];
  const counts = state.count.trim().split(/\s+/);
  const n = state.pulses || block.pulses;
  const meter = measure(block, state, counts);
  const bars = state.groups ? 1 : counts.filter(x => x === '1').length;
  const div = n / (bars * meter.beats);
  if (n !== counts.length || !Number.isInteger(div) || div < 1)
    throw new RangeError('Unsupported pulse count in ' + block.id + '/' + state.id);

  const at = i => G.formatAt(G.F(i, div), meter.beats);
  function hit(i, accent, v) {
    return accent ? { at: at(i), v, ch: 'X', marks: ['accent'] }
                  : { at: at(i), v, ch: 'o' };
  }
  function layer(row, l) {
    // In the drum lessons some rows have *only* accents. Deduplicate a
    // position written in both lists, but never discard an accent-only hit.
    const hits = [];
    for (let i = 0; i < n; ++i) {
      const accent = row.accents?.includes(i);
      if (accent || row.hits.includes(i)) {
        const h = hit(i, accent, accent ? .95 : .38);
        if (block.id === 'n13-grid' || block.id === 'u05-swing' ||
            (block.id === 'b05f-misses' && l === 1)) h.dir = i % 2 ? 'up' : 'down';
        hits.push(h);
      } else if (block.id === 'e04-push' && l === 1 &&
          ((state.id === 'tied' && i === 4) || (state.id === 'pushed' && i === 0))) {
        hits.push({ at: at(i), miss: true, marks: ['tie'], v: 0 });
      }
    }
    const lane = { name: row.name, voice: voices[row.sound], div, hits };
    if (row.accentSound) lane.raw = { accentVoice: voices[row.accentSound] };
    return lane;
  }
  function grouped() {
    // lab.js plays every pulse. Each group start adds a click, the first
    // against a kick, the others against a rim. Keep the two sounds editable.
    const hits = [], clicks = [];
    for (const size of state.groups) {
      const start = hits.length;
      clicks.push(hit(start, true, start === 0 ? .8 : .55));
      for (let i = 0; i < size; ++i) {
        const h = hit(start + i, !i, i ? .4 : .95);
        if (i && block.id === 'hv-chug-accents') h.marks = ['palm'];
        hits.push(h);
      }
    }
    if (hits.length !== n) throw new RangeError('Invalid grouping in ' + block.id);
    return [
      { name: 'Pulse', voice: voices.hat, div, hits,
        raw: { firstVoice: voices.kick, accentVoice: voices.rim } },
      { name: 'Click', voice: 'click', div, hits: clicks }
    ];
  }
  return G.make({
    name: block.title, meter, bars, tempo: block.bpm * meter.scale / div,
    lanes: state.layers ? state.layers.map(layer) : grouped(),
    src: { kind: 'pulse', block: structuredClone(block), index, counts,
      groups: state.groups?.slice() || null }
  });
}
