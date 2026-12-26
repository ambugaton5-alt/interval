import '../../../../groove.js';
import { meter as chartMeter } from '../../../src/ensemble/chart.mjs';
const G = globalThis.IntervalGroove;
const order = 'CBRYZQOHPLTMFXSK';

// One pass of the first band's score. A played beat can be a few
// milliseconds early. Use the same boundary as the passage player.
export function drumSections(arr) {
  const result = [], bars = [];
  for (const m of arr.marks) {
    if (m.seg && bars.length) continue;
    const section = result[m.si] ??= [];
    const hits = section[m.bi] ? null : (section[m.bi] = []);
    bars.push({ hits, start:m.barStart ?? m.t, spb:m.secPerBeat ?? arr.secPerBeat });
  }
  let i = 0;
  for (const e of arr.events) {
    if (e.inst !== 'drums' || !e.p) continue;
    while (i + 1 < bars.length && bars[i+1].start <= e.t + .03) i++;
    const b = bars[i];
    if (!b?.hits || e.t < b.start - .03) continue;
    b.hits.push({ lane:e.p, beat:(e.t-b.start)/b.spb, v:e.v, performed:true });
  }
  return result;
}

// Groove applies swing to written positions when playing the exercise.
// Find the nearest written position through the same feel layer, so a
// swung eighth does not get swung a second time. Keep triplets and rolls.
function gridFor(doc, div) {
  const spb = G.secPerBeat(doc.meter,doc.tempo);
  const grid = d => G.timeHits(doc, Array.from({length:d}, (_,i) =>
    ({beat:i/d,voice:'drums.K',v:1})),{bpm:doc.tempo}).map(x=>({at:x.beat,time:x.t/spb}));
  const main = grid(div), fine = grid(24);
  return beat => {
    const whole = Math.floor(Math.max(0,beat)+.03/spb), part = beat - whole;
    const near = list => list.reduce((a,b)=>Math.abs(a.time-part)<=Math.abs(b.time-part) ? a : b);
    const p = near(main);
    return whole + (Math.abs(p.time-part)*spb <= .03 ? p : near(fine)).at;
  };
}

// Both bands supply an array of bars. The second band's notes already
// have a written beat. Never fill a quiet bar with a style's default.
export function withDrums(doc, bars, first, count, ensemble) {
  const n = doc.meter.beats, rows = new Map();
  // Ensemble writes positions in quarters (dotted quarters in compound
  // time). Keep the player's own counts, e.g. seven eighths in 7/8.
  if (ensemble) {
    const m = chartMeter(doc.meter.name, ensemble.group);
    const groups = m.comp && n !== m.beats ? Array(m.beats).fill(n/m.beats) : doc.meter.groups;
    doc = { ...doc, feel:null, meter:{ ...doc.meter, groups, scale:m.beats/n } };
  }
  const div = doc.src?.steps/n || (G.meterOf(doc.meter.name).sub || 4);
  const written = gridFor(doc, div);
  for (let b = 0; b < count; b++) for (const h of bars[first+b] ?? []) {
    const beat = h.performed ? written(h.beat) : h.beat/doc.meter.scale;
    if (beat < 0 || beat >= n) continue;
    const p = G.F(Math.round((b*n + beat)*1680),1680);
    const at = G.formatAt(p,n);
    if (!rows.has(h.lane)) rows.set(h.lane, {voice:'drums.'+h.lane,div,hits:[]});
    rows.get(h.lane).hits.push({at,v:h.v});
  }
  const lanes = doc.lanes.filter(l=>l.voice==='strum').map(l=>({...l,len:String(n)}));
  for (const letter of [...rows.keys()].sort((a,b)=>order.indexOf(a)-order.indexOf(b))) lanes.push(rows.get(letter));
  return { ...doc, bars:count, lanes };
}
