// Low Tide. Two compound beats, with a shared grand and two non-overlapping
// registers. Read the played chart so key, tempo, section loops and edits
// apply to both hands. The top line exists only after a player phrase.
import { clamp, mod12 } from './ir.mjs';
import { clearCall, phraseReference } from './mir-bus.mjs';

const above = (pc, floor) => floor + mod12(pc - floor);
const contour = [
  [0, -.02, .01, -.04, .04, .05, .01, -.06],
  [0, -.02, .01, 0, .03, .05, .07, -.02],
  [.02, 0, .04, .10, .09, .04, -.01, -.06],
  [0, -.025, -.03, -.06, -.065, -.08, -.10, -.13],
];
function touch(bar) {
  const arc = contour[bar.si]?.[bar.secBarIdx] || 0;
  return clamp(.32 + .043 * bar.energy + arc, .24, .64);
}

// Compass of the left hand is based on the slash bass. Pick the other
// notes from this harmony, never carrying a suspended note over its change.
export function tideBacking(chart, emit) {
  for (const bar of chart.bars) {
    if (bar.mute.keys || bar.parts.keys !== 'ballad') continue;
    const swells = bar.energy >= 3.5;
    const index = bar.secBarIdx;
    const close = index === bar.secBarCount - 1;
    const hush = close && bar.si === 3;
    for (const [j, span] of bar.spans.entries()) {
      const { rootPc, bassPc, thirdPc, fifthPc, seventhPc, extensionPcs } = span;
      const bass = above(bassPc, 31);
      const fifth = fifthPc ?? rootPc;
      const bridge = above(bassPc === rootPc ? fifth : rootPc, bass + 5);
      const inner = above(rootPc, 43);
      const third = above(thirdPc ?? rootPc, Math.max(46, inner + 1));
      const colour = above(seventhPc ?? extensionPcs[0] ?? fifth, 50);
      const length = span.tEnd - span.tStart;
      const beat = bar.spb;
      const v = touch(bar);
      const used = new Set();
      function press(n, eighth, strength, lag = 0) {
        if (used.has(n)) return;
        const t = span.tStart + eighth * beat / 3 + lag;
        // Hold the broken chord with the pedal until just before the
        // next bass. Let the soft top notes breathe a little earlier.
        const off = span.tEnd - Math.min(length * .12, n < 45 ? .034 : .072);
        if (t + .08 >= off) return;
        used.add(n);
        const velocity = clamp(v * strength, .18, .68);
        emit({ inst:'keys', k:'on', n, t, v:velocity, lv:velocity });
        emit({ inst:'keys', k:'off', n, t:off, t0:t });
      }
      const split = bar.spans.length > 1;
      // Keep the held bass out of the way of the resolution on beat two.
      if (!j || bassPc !== bar.spans[j-1].bassPc) press(bass, 0, .90);
      if (hush) {
        press(bridge, 0, .69, .016);
        press(inner, 0, .65, .036);
        press(third, 0, .79, .063);
      } else if (split) {
        press(inner, 0, .68, .017);
        press(third, j ? 0 : 1, .87, .036);
        press(colour, j ? 1 : 2, .68, .009);
      } else {
        const float = bar.si === 1 || index % 4 === 3;
        press(bridge, float ? 0 : 1, .73, float ? .019 : -.008);
        press(inner, float ? 1 : 2, .68, .006);
        press(third, float ? 2 : 3, .88, .013);
        press(colour, close ? 3 : float ? 3 : 4, .71, .028);
        if (swells && !close) press(above(fifth, 50), 5, .61, -.013);
      }
    }
  }
}

// Play back the player's exact spacing, including a pickup over a bar line.
// Only the entry sits on the 6/8 grid. The landing follows the chord at
// the final attack, including a second chord inside the same bar.
export function tideReply(chart, call, { origin, earliest, duet, space = 1, variation = 2, history = [] }) {
  if (!clearCall(call) || earliest - call.endBeat > 2) return null;
  const start = Math.max(0, Math.ceil(3 * (Math.max(earliest, call.endBeat + .18 + .08*space) - origin) - 1e-6) / 3);
  if (start >= chart.totalBeats || origin - call.endBeat > 2) return null;
  const phrase = [];
  const limit = [5,4,3][space] || 4;
  for (let i = call.notes.length-1; i >= 0 && phrase.length < limit; --i) {
    const note = call.notes[i];
    if (note.durBeats < .055 || phrase.length && phrase[0].startBeat - note.startBeat < .105) continue;
    if (phrase.length && phrase.at(-1).startBeat - note.startBeat > Math.min(1.58, chart.totalBeats - start - .15)) break;
    phrase.unshift(note);
  }
  if (phrase.length < 2) return null;
  // Move the whole phrase by octaves. Wide gestures yield a shorter
  // quotation rather than folding the player's intervals inside out.
  let lift;
  while (phrase.length > 1) {
    const pitches = phrase.map(n => Math.round(n.midi));
    const bottom = Math.ceil((62 - Math.min(...pitches)) / 12);
    const top = Math.floor((85 - Math.max(...pitches)) / 12);
    if (bottom <= top) {
      lift = 12 * clamp(0, bottom, top);
      break;
    }
    phrase.shift();
  }
  if (lift == null) return null;
  const last = phrase.length - 1;
  const recent = variation ? history.slice(-3).filter(h => !h.interrupted && h.notes.length === phrase.length &&
    h.reference?.notes?.every((n,i) => n.midi === phrase[i]?.midi)).map(h => h.notes.at(-1).midi) : [];
  const notes = [];
  for (const [i,note] of phrase.entries()) {
    const globalBeat = start + note.startBeat - phrase[0].startBeat;
    const bar = chart.bars[Math.floor((globalBeat + 1e-6)/2)];
    if (!bar || (!duet && bar.mute.keys)) return null;
    const span = bar.spans.findLast(s => s.globalBeat <= globalBeat + 1e-6);
    if (!span) return null;
    let midi = Math.round(note.midi) + lift;
    if (i === last) {
      const previous = notes.at(-1).midi, target = midi;
      const penalty = n => Math.abs(n - target) + .65*Math.abs(n - previous) +
        (n === previous ? 9 : 0) + (span.guideTones.includes(n % 12) ? 0 : 2.6) +
        (recent.at(-1) === n ? 17 : recent.includes(n) ? 5 : 0);
      let best = Infinity;
      for (let n=62; n<=85; n++) {
        if (!span.chordPcs.includes(n % 12)) continue;
        const cost = penalty(n);
        if (cost < best) { best = cost; midi = n; }
      }
    }
    const room = i === last ? chart.totalBeats - globalBeat - .025 : phrase[i+1].startBeat - note.startBeat - .015;
    const durBeats = Math.min(room, i === last ? clamp(note.durBeats * 1.35, .35, .67) : clamp(note.durBeats * 1.1, .115, .46));
    const t = bar.tStart + (globalBeat - bar.globalBeat) * bar.spb;
    const vel = clamp(.26 + .50*touch(bar) + .28*note.vel - (i === last ? .056 : 0), .38, .88);
    notes.push({ midi, globalBeat, t, vel, durBeats, durSec:durBeats * bar.spb, bendSemis:0 });
  }
  return { notes, pianoTouch:true, reference:phraseReference(call,phrase), intent:'echo', answerBeat:origin + start,
    heard:{ hasPhrase:true }, reason:'Your rhythm, new ending' };
}
