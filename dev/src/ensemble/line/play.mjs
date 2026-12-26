// Find one melody the band is already playing. Keep the score, onsets and
// instruments. Work on the planner thread.
import { T, mod, guides } from '../theory.mjs';
import { ABOUT } from '../modes.mjs';

// For a bend, m is the destination and fret is the sample it starts on.
const pitched = n => n.m != null && !n.under && n.art !== 'dead' && n.art !== 'ghost';
const foreground = n => n.role === 'solo' || n.role === 'hook';
const clamp = x => Math.max(0, Math.min(1, x));

function first(notes, t) {
  let l = 0, r = notes.length;
  while (l < r) { const i = (l + r) >> 1; if (notes[i].t < t) l = i + 1; else r = i; }
  return l;
}

// Both writers commit two bars at a time, starting afresh at each section.
// Read only those sorted notes. A seek and a render start with the same evidence.
export function readLine(score, bar) {
  const { tl, tracks, bpm } = score, { key } = score.chart;
  const start = bar.i - bar.n % 2, end = Math.min(start + 2, bar.sec.from + bar.sec.n);
  const a = tl.bars[start].at, z = tl.bars[end]?.at ?? tl.len;
  const mode = ABOUT[key.mode], colours = mode?.must || mode?.own || [];
  const notes = [], tune = [];
  for (const [ch, part] of Object.entries(tracks)) {
    if (ch === 'drums' || ch === 'gtrR') continue;
    for (let i = first(part, a); i < part.length && part[i].t < z; i++) {
      const n = part[i];
      if (!pitched(n)) continue;
      const { t, d, m } = n, pc = mod(m);
      // As in chordPart, an early stroke at the very end keeps the last grip.
      const pushed = n.push && tl.next(t);
      const chord = pushed && !pushed.wrap ? pushed : tl.at(t);
      if (chord.c.nc) continue;
      const degree = chord.c.tones.find(q => q.pc === pc)?.deg;
      const colour = degree != null && colours.includes(mod(pc - key.pc));
      const guide = degree != null && guides(chord.c).includes(degree);
      const x = { ch, t, d, m, colour, guide, chord, v: n.v };
      (foreground(n) ? tune : notes).push(x);
    }
  }
  // Never elect a counter-melody over an actual melody, including its breaths.
  const order = (x, y) => x.t - y.t || y.v - x.v || y.m - x.m;
  const path = tune.length ? tune.sort((x, y) => (y.ch === 'lead') - (x.ch === 'lead') || order(x, y))
    .filter(x => x.ch === tune[0].ch).filter((x, i, part) => !i || x.t !== part[i - 1].t)
    : trace(notes.sort(order), a, z, bpm);
  // One destination for the phrase. Prefer a moving voice arriving on a
  // characteristic tone, then a sustained third or seventh.
  let peak, highest = -Infinity;
  for (const [i, x] of path.entries()) {
    const p = path[i - 1], shift = p && p.chord !== x.chord && p.m !== x.m;
    const strength = (x.colour ? 2 : x.guide ? .7 : 0) + (shift ? .8 : 0) + x.v + Math.min(1, x.d / T);
    if (strength > highest) { highest = strength; peak = x; }
  }
  return { a, z, path, peak };
}

// Best connected subsequence. Each possible last note remembers its best
// predecessor. Spend the accent on an arrival only once per change. A rest
// costs less than jumping between distant parts just to fill all the time.
function trace(notes, a, z, bpm) {
  const space = T * Math.max(.5, bpm / 180); // a sung syllable needs about a third of a second
  let last = null, best = -Infinity;
  for (let i = 0; i < notes.length; i++) {
    const x = notes[i], held = Math.min(1, x.d / T);
    const weight = .28 * x.v + .32 * held - (x.ch === 'bass' ? .42 : 0);
    const arrival = x.colour ? 1.8 : x.guide ? .52 : .1;
    x.value = weight + arrival - .36 * (x.t - a) / T;
    for (let j = i - 1; j >= 0; j--) {
      const p = notes[j], dt = x.t - p.t;
      if (dt < space) continue;
      const gap = Math.max(0, dt - p.d) / T, leap = Math.abs(x.m - p.m);
      const move = leap === 0 ? -.63 : leap <= 2 ? .48 : .28 - .18 * (leap - 3);
      const join = move - (p.ch === x.ch ? 0 : .65) - .38 * gap;
      const newChord = p.chord !== x.chord;
      const aim = newChord ? arrival : 0;
      // Don't manufacture a trill by alternating two fingers on a static grip.
      const back = !newChord && p.prev?.m === x.m ? .84 : 0;
      const value = p.value + weight + aim + join - .58 * space / dt - back;
      if (value > x.value) { x.value = value; x.prev = p; }
    }
    const total = x.value - .38 * Math.max(0, z - x.t - x.d) / T;
    if (total > best) { last = x; best = total; }
  }
  const path = [];
  for (; last; last = last.prev) path.push(last);
  return path.reverse();
}

// When the melody moves into someone else's register, that hand lets go
// earlier. Exact unisons belong to the line together. The bass and backbeat
// mark the arrival without following every syllable of a solo.
export class Line {
  constructor(score) { this.score = score; this.plans = new Map(); }
  at(t) {
    const { tl } = this.score, b = tl.barAt(t), key = b.i - b.n % 2;
    if (!this.plans.has(key)) this.plans.set(key, readLine(this.score, b));
    return this.plans.get(key);
  }
  play(e, n, player = null, reply = null) {
    const { t, m } = n, { ch } = e, { path, peak } = this.at(t);
    let i = first(path, t);
    if (path[i]?.t === t) i++;
    const p = path[i - 1], next = path[i];
    // A confirmed pitch from the ear always gets first call, then a live
    // reply. Neither changes a note already handed to the stage.
    const heard = player?.kind === 'note' && player.m != null;
    let answer;
    if (reply) for (const q of reply.notes) {
      if (pitched(q) && q.t <= t && t < q.t + q.d && (!answer || q.t > answer.t)) answer = q;
    }
    const voice = heard ? player : answer || p;
    const lead = !heard && voice && t === voice.t && m === voice.m && pitched(n);
    const age = voice ? t - voice.t : Infinity;
    const overlap = heard ? 1 : voice ? clamp(1 - Math.max(0, age - voice.d) / (.45 * T)) : 0;
    // Gather weight on the way in, then leave a little air after the arrival.
    // Use score time so a seek, a live pass and an export agree.
    const distance = peak && !heard && !answer ? (t - peak.t) / T : Infinity;
    const arc = distance <= 0 ? clamp(1 + distance / 2) : -.8 * clamp(1 - distance / 1.5);
    let db = arc * .6, gate = 1;
    if (lead) {
      // A finger brings out one voice within a grip. A written solo already
      // has its dynamics, so lean only on its destinations.
      const landing = voice.colour || voice.guide || voice.d >= T;
      db += foreground(n) || answer ? (landing ? .85 : -.55) : ch === 'bass' ? .8 : landing ? 2.8 : 1.6;
    } else if (ch === 'drums' || ch === 'bass') {
      if (!heard && !answer && p?.t === t && p === peak) db += .55;
    } else if (pitched(n)) {
      const close = voice ? clamp((17 - Math.abs(m - voice.m)) / 9) * overlap : 0;
      db -= (heard ? 4.5 : 3.2) * close;
      gate -= .27 * close;
      if (!heard && !answer && next && t + n.d >= next.t - .1 * T && Math.abs(m - next.m) <= 12) {
        const room = (next.t - t - .12 * T) / n.d;
        gate = Math.min(gate, Math.max(.66, room));
      }
    }
    if (db) e.v = Math.max(.05, Math.min(1, e.v * 10 ** (db / 20)));
    if (gate < 1 && !n.leg && !n.bend && n.from == null && !n.swell) e.d = Math.max(480, Math.round(e.d * gate));
    return e;
  }
}
