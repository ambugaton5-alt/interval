// Answers in the pocket of the chart. Only the entry is swung.
// The spaces *inside* a call already have the player's own swing.
import { clamp, mod12 } from './ir.mjs';
import { clearCall, phraseTail, phraseReference } from './mir-bus.mjs';

// Prefer a small move to a different note, particularly when the call
// already touches a guide tone (C in A–C–A becomes the seventh of D7).
function turnTo(span, end, previous, low, high, short, recent) {
  let best = end, cost = Infinity;
  const guides = span.guideTones.length ? span.guideTones : span.chordPcs;
  // First reach for a guide tone. On a repeated figure the other
  // chord tones offer a different way home in the same register.
  const targets = recent?.length ? span.chordPcs : guides;
  for (const pc of targets) {
    for (let n = low + mod12(pc - low); n <= high; n += 12) {
      const distance = Math.abs(n - end) + 0.6 * Math.abs(n - previous)
        + (n === previous ? 9 : 0) + (!short && n === end ? 5 : 0)
        + (guides.includes(pc) ? 0 : 2) + (recent?.includes(n) ? 14 : 0);
      if (distance < cost) { cost = distance; best = n; }
    }
  }
  return best;
}

// Let the player lean into a beat while keeping the identity of a riff.
function sameFigure(notes, call) {
  if (notes?.length !== call.notes.length) return false;
  const start = notes[0].beat ?? notes[0].startBeat;
  return notes.every((n,i) => n.midi === call.notes[i].midi &&
    Math.abs((n.beat ?? n.startBeat) - start - (call.notes[i].startBeat - call.startBeat)) < 0.14);
}

// A two-note pickup can quote a later idea, even in another key. Only
// finish a phrase if both the interval and its timing match a complete
// exchange. Keep the listener's bounded note history as the sole source.
function quotedTheme(call, history, phrases, turn) {
  if (call.notes.length !== 2 || !phrases?.length) return;
  const [a,b] = call.notes;
  const interval = Math.round(b.midi - a.midi);
  if (!interval) return;
  const used = new Set();
  for (let i=history.length-1; i>=0; i--) {
    const h=history[i], id=h.reference?.id;
    if (h.intent==='recall') used.add(id);
    if (h.intent!=='echo' || h.interrupted || turn-h.turnIdx<2 || used.has(id) ||
        !id || h.notes.length<3 || h.notes.length!==h.reference.notes.length) continue;
    const phrase = phrases.find(p=>p.id===id);
    if (!clearCall(phrase) || phrase.notes.length!==h.notes.length) continue;
    const [first,second]=phrase.notes;
    if (Math.round(second.midi-first.midi)===interval &&
        Math.abs(second.startBeat-first.startBeat-(b.startBeat-a.startBeat))<.12) return phrase;
  }
}

// Prefer space when recent answers are crowding the player. Choose the
// response before voicing it, so discarded ideas cannot become memories.
function response(call, bar, beat, entry, space, variation, history, theme) {
  const last = history.at(-1);
  const active = beat - last?.answerBeat <= 8;
  const busy = call.notes.length >= 5;
  const rapid = active && beat - history.at(-3)?.answerBeat <= 24;
  if (space > 0 && (rapid || (busy && entry >= 1))) return 'listen';
  const repeating = beat - history.at(-2)?.answerBeat <= 32 && sameFigure(last.reference?.notes, call) &&
    sameFigure(history.at(-2)?.reference?.notes, call);
  if (variation > 0 && (busy || repeating)) return 'complement';

  // A new line gets its own answer. A short prompt or the next section
  // invites a callback, unless the player just played the theme again.
  const sectionStart = beat - bar.secBarIdx * bar.beatsPerBar;
  if (theme && !busy && (call.notes.length === 2 || theme.endBeat < sectionStart) &&
      !sameFigure(theme.notes, call)) return 'recall';
  return 'echo';
}

// Separate, short picks can each outlast the silence detector's gap.
// Join nearby fragments only until an actual reply or a longer rest.
// Keep the original detection history intact for Trade and recall.
function gapLine(call, phrases, answered) {
  const pitched = p => p.endedCleanly && p.polyRatio < .5 ? p.notes.filter(n => !n.uncertain) : [];
  const notes = pitched(call);
  if (!notes.length) return null;
  for (let i = phrases.length - 2; i >= 0 && notes.length < 5; --i) {
    const prior = phrases[i];
    if (prior.id <= answered || notes[0].startBeat - prior.endBeat > 1.25) break;
    const previous = pitched(prior);
    if (!previous.length || (notes.length > 1 && previous.length > 1)) break;
    notes.unshift(...previous);
  }
  return { id: call.id, notes, endedCleanly: true, polyRatio: call.polyRatio,
    registerCentroid: notes.reduce((sum,n) => sum + n.midi, 0) / notes.length };
}

// Start from the confirmed gap even when the last string rang over a
// change. Near the downbeat, let the new chord take the whole answer.
export function phraseEntry(chart, earliest) {
  const {beatsPerBar:beats,funk,slow} = chart.bars[0];
  if (funk || slow) {
    // Enter on a sixteenth or a triplet. A late funk answer would
    // occupy beat four, so leave the pickup to the player instead.
    const sub = funk ? 4 : 3;
    const beat = Math.ceil(earliest*sub)/sub;
    const down = beats*Math.ceil(beat/beats);
    return down-beat <= (funk ? 2 : 1) ? down : beat;
  }
  const upbeat = chart.rawStyle === 'shuffle' || chart.style === 'jazz' ? 2/3 : .5;
  const whole = Math.floor(earliest);
  const beat = whole + [0, upbeat, 1].find(offset => whole + offset >= earliest);
  const down = beats * Math.ceil(beat / beats);
  return down - beat <= Math.min(1, beats / 4) ? down : beat;
}

export function planGapReply(chart, call, { origin, start, inst, space, variation, history, phrases, duet }) {
  const beats = chart.bars[0].beatsPerBar;
  if (start - call.endBeat > beats) return null;
  const source = gapLine(call, phrases, history.at(-1)?.reference?.id ?? 0);
  if (!clearCall(source)) return null;
  const index = Math.floor((start - origin) / beats);
  const bar = chart.bars[index], next = chart.bars[index + 1];
  const muted = b => !duet && b.mute[inst === 'gtr2' ? 'gtr' : inst];
  if (!bar || muted(bar)) return null;
  const barBeat = origin + index * beats;
  return shapeReply(source, bar, {
    barBeat, entry: start - barBeat, intent: 'echo', inst, space, variation, history,
    next: next && !muted(next) ? next : null,
  });
}

// All transport beats are monotonic. The score and its event times are
// local to this pass. A call in the last bar can answer in the next pass.
export function planBluesReply(chart, call, { origin, earliest, inst, space = 1, variation = 1, motif, turn, history = [], phrases, duet = false }) {
  const beats = chart.bars[0].beatsPerBar;
  if (!clearCall(call) || earliest - call.endBeat > beats) return null;
  const barBeat = beats * (Math.floor(call.notes.at(-1).startBeat / beats) + 1);
  const bar = chart.bars[(barBeat - origin) / beats];
  if (call.endBeat >= barBeat || !bar || (!duet && bar.mute[inst === 'gtr2' ? 'gtr' : inst])) return null;
  const upbeat = chart.rawStyle === 'shuffle' || chart.style === 'jazz' ? 2/3 : .5;
  let entry = [0, upbeat, 1].find(b => barBeat + b >= earliest);
  if (entry == null) return null;
  const quote = variation > 0 && chart.rawStyle === 'shuffle' && quotedTheme(call,history,phrases,turn);
  const theme = quote || (motif && turn - motif.turn >= 2 && motif.phrase.id !== call.id &&
    clearCall(motif.phrase) ? motif.phrase : null);
  const intent = chart.rawStyle === 'shuffle'
    ? response(call, bar, barBeat, entry, space, variation, history, theme)
    : 'echo';
  if (intent === 'listen') return null;
  if (intent === 'complement') entry = Math.max(upbeat, entry);
  return shapeReply(intent === 'recall' ? theme : call, bar, {
    barBeat, entry, intent, inst, space, variation, history, shuffle: chart.rawStyle === 'shuffle',
  });
}

// A phrase played early in a four-bar turn is still the player's most
// recent idea. Quote it once when the band comes back in, even across a loop.
export function planTradeReply(bar, call, { barBeat, span, inst, space, variation, history }) {
  if (!clearCall(call) || call.endBeat > barBeat ||
      call.notes.at(-1).startBeat < barBeat - span * bar.beatsPerBar) return null;
  return shapeReply(call, bar, { barBeat, entry: 0, intent: 'echo', inst, space, variation, history });
}

function shapeReply(source, bar, { barBeat, entry, intent, inst, space, variation, history, shuffle, next }) {
  const recall = intent === 'recall', short = intent === 'complement';
  // Keep the echoed contour above a moving low pedal, then let a
  // sustained landing bloom. Short calls keep their clipped releases.
  const guitar = inst === 'gtr2';
  const funk = guitar && bar.funk, slow = guitar && bar.slow;
  const gallop = guitar && bar.gallop;
  const solo = gallop || funk || slow;
  const low = solo ? 57 : 50;
  const high = solo || inst === 'gtr' ? 79 : 83;
  const limit = short ? 2 : space === 2 ? 3 : space === 0 ? 5 : 4;
  // Answer the end of a long line. Drop tracker flutters, never compress
  // its rhythm to fill the bar. In an open gap the answer can cross a
  // change. In a fixed turn leave a breath before the next downbeat.
  const release = funk ? 3 : bar.beatsPerBar + (next ? entry : 0) - .6;
  const fragment = phraseTail(source, limit, release - .3 - entry);
  if (fragment.length < 2) return null;
  // Move the whole figure into reach. Folding individual notes across
  // the edge of the neck can turn an ascending third into a falling sixth.
  const pitches = fragment.map(n => Math.round(n.midi));
  const lowest = Math.ceil((low - Math.min(...pitches)) / 12);
  const highest = Math.floor((high - Math.max(...pitches)) / 12);
  if (lowest > highest) return null;
  const lift = variation === 2 && bar.energy >= 4 && source.registerCentroid < 65;
  const shift = 12 * clamp(lift ? 1 : 0, lowest, highest);
  // Keep the player's timing. On a callback, prefer a different landing
  // if the same phrase already sounded against this chord. Compare pitch
  // classes so lifting the chorus an octave alone isn't a new ending.
  const first = recall && shuffle && variation > 0 && history.find(h =>
    h.intent === 'echo' && !h.interrupted && h.reference?.id === source.id &&
    h.notes.length === fragment.length);
  const recent = !shuffle && variation > 0 ? history.slice(-3)
    .filter(h => h.reference?.notes.length === pitches.length && h.notes.length >= pitches.length &&
      pitches.slice(0,-1).every((m,i) => h.notes[i].midi === m + shift))
    .map(h => h.notes[pitches.length-1].midi) : null;
  const notes = fragment.map((note, i) => {
    const beat = entry + (note.startBeat - fragment[0].startBeat);
    const last = i === fragment.length - 1;
    const room = last ? release - beat : fragment[i+1].startBeat - note.startBeat - 0.055;
    const sing = slow && last && note.durBeats >= .42;
    const sustain = sing || gallop && last && note.durBeats>=.7;
    const max = funk ? (last ? .38 : .24) : sustain ? 1.8 : last ? .85 : .68;
    const durBeats = Math.min(room, clamp(note.durBeats * (sing ? 1.65 : last ? 1.2 : .9), .12, max));
    let slide = 0;
    let midi = pitches[i] + shift;
    if (last) {
      const landing = beat + 1e-5 >= bar.beatsPerBar ? next : bar;
      const local = landing === bar ? beat : beat - bar.beatsPerBar;
      const span = landing.spans.findLast(s => s.beatInBar <= local + 1e-5);
      const previous = pitches[i-1] + shift;
      // Answer a run in contrary motion, but land on the actual chord.
      const target = short ? previous + clamp(previous - midi, -4, 4) : midi;
      // On the IV7, the Dorian sixth becomes the major third.
      // In minor blues hear the thirds of the two descending dominants.
      const degree = mod12(span.rootPc - landing.key.tonicPc);
      const third = span.quality === '7' && (funk && degree===5 || slow && (degree===8 || degree===7));
      // If the last answer just bent to that third, resolve a new
      // line by step to the seventh when it lies closer.
      const held = slow && history.at(-1)?.notes.at(-1)?.midi;
      const repeat = held && mod12(held)===span.thirdPc;
      const aim = third && !repeat && !recent?.length ? {...span,guideTones:[span.thirdPc]} : span;
      midi = turnTo(aim, target, previous, low, high, short, recent);
      if (first && mod12(midi) === mod12(first.notes.at(-1).midi)) {
        const alternatives = span.chordPcs.filter(pc =>
          pc !== mod12(midi) && pc !== mod12(previous) && pc !== mod12(target));
        if (alternatives.length) {
          const alt = turnTo({...span,guideTones:alternatives},target,previous,low,high,false);
          if (Math.abs(alt - previous) <= 7) midi = alt;
        }
      }
      if (sing && third && durBeats*bar.spb >= .42 && mod12(midi)===span.thirdPc)
        slide = degree===7 ? -1 : -2;
    }
    const bendSemis = !last && inst === 'gtr' && durBeats * bar.spb > 0.15 ? clamp(note.bendSemis || 0, 0, 0.5) : 0;
    const vel = clamp(0.18 + 0.74 * note.vel - (last ? 0.04 : 0), 0.35, 0.98);
    return { midi, vel, ...(slide && {slide}), ...(funk && {chop:true}), globalBeat: bar.globalBeat + beat, t: bar.tStart + beat * bar.spb,
      durBeats, durSec: durBeats * bar.spb, bendSemis };
  });
  // If the same answer just sounded, trade registers. Keep the interval
  // shape intact and only move when all the notes fit.
  const previous = history.at(-1)?.notes;
  if (variation > 0 && !recall && previous?.length === notes.length && notes.every((n,i) => n.midi === previous[i].midi)) {
    const octave = lift || notes[0].midi >= 65 ? -12 : 12;
    if (notes.every(n => n.midi + octave >= low && n.midi + octave <= high)) {
      for (const note of notes) note.midi += octave;
    }
  }
  // Keep the played fragment in its original register and rhythm for the
  // visual comparison. A recalled line can be several answers old.
  const reference = phraseReference(source, fragment);
  return { notes, reference, intent, answerBeat: barBeat, recalledDeferred: recall, heard: { hasPhrase: true },
    reason: recall ? 'Earlier rhythm, new ending' : short ? 'Answering the last two notes' : 'Your rhythm, new ending' };
}
