// Written variations on the acoustic turns in Out of Frame and Parallax.
// The old performance supplies the pitches and the identity of the call.
import assert from 'node:assert/strict';
import {kit} from '../dialogue/kit.mjs';
import {tune} from '../lines/guitar.mjs';

// Each turn has sixteenth positions, accents in MIDI velocity steps, and
// finger lifts in ms before the next attack. Negative lifts connect a pair.
// An echo takes the first N slots of the guitar figure in the previous bar.
const parts = {
  pop: {
    3:  [[0,4,6],      [3,8,-4],       [35,-9]],
    7:  [[2,4,6],      [-4,-12,5],     [-6,-11]],
    15: ['echo',       [2,9,-4],       [24,-6]],
    19: [[0,4,6,8,12], [3,10,-11,5,-6],[42,-7,-10,61]],
    27: [[0,6,8],      [3,-10,-2],     [50,-7]],
    35: [[0,4,6,8],    [2,7,-12,1],    [31,-6,-9]]
  },
  prog: {
    3:  [[2,6,8],      [-5,8,0],       [39,-6]],
    // In 7/8 the three heads at 0, 6, 10 carry the weight of 3 + 2 + 2.
    7:  [[0,3,6,8,10], [7,-9,1,-7,3],  [-5,54,-6,30]],
    15: ['echo',       [5,8,-7,0],     [50,-5,-9]],
    19: [[2,6,8,10],   [-5,9,-7,2],    [30,-8,26]],
    27: ['echo',       [6,-8,7,-11,1], [-7,42,-4,34]],
    35: [[0,6,8,12],   [7,2,-6,-4],    [62,-8,39]],
    43: [[0,3,6],      [5,7,-3],       [19,-7]]
  }
};

export function rephrase(style, chart, original) {
  const {bars, clock, rate, tempo} = chart;
  assert.ok(chart.style === style && Object.hasOwn(parts, style), 'Expected an acoustic chart');
  const guitar = tune(chart);
  const backbeat = kit(bars, clock, rate).filter(e => e.lane === 'K' || e.lane === 'S');
  const frames = ms => Math.round(ms * rate / 1000);
  let cursor = 0;
  const events = [];
  for (const b of bars) {
    const turn = parts[style][b.bar];
    if (!turn) continue;
    const [rhythm, accents, lifts] = turn;
    const slots = rhythm === 'echo'
      ? guitar.filter(g => g.bar === b.bar - 1).slice(0, accents.length).map(g => g.slot)
      : rhythm;
    assert.equal(slots.length, accents.length);
    const notes = slots.map((slot, i) => {
      const source = original.events[cursor++];
      assert.ok(source?.bar === b.bar && source.role === 'piano', 'Unexpected turn in bar ' + b.bar);
      const beat = b.beat + slot / 4, grid = clock(beat);
      const drum = backbeat.find(e => e.bar === b.bar && e.slot === slot);
      // Sit just behind shared attacks. Keep the interior of a slur moving.
      const frame = (drum?.frame ?? grid) + frames(lifts[i] < 0 ? 2 : style === 'pop' ? 7 : 4);
      const v = .47 + .22 * b.energy + accents[i] / 127;
      return {...source, id:'answer/' + b.bar + '/' + slot, slot, beat, v, frame, ms:(frame-grid)*1000/rate};
    });

    const boundary = clock(b.beat + b.width / 4);
    const next = guitar.find(g => g.frame > notes.at(-1).frame);
    const rest = b.width === 14 || slots.at(-1) === 12 ? 1.5 : 2;
    const release = Math.min(boundary, next?.frame ?? boundary) - Math.round(rest * rate * 15 / tempo);
    for (const [i, note] of notes.entries()) {
      const endFrame = notes[i+1] ? notes[i+1].frame - frames(lifts[i]) : release;
      assert.ok(endFrame > note.frame + frames(52), note.id);
      assert.ok(!guitar.some(g => g.frame < endFrame && g.endFrame > note.frame), note.id);
      // The answer score measures d from the written grid, with ms stored separately.
      events.push({...note, endFrame, d:(endFrame - clock(note.beat)) * tempo / (rate * 15)});
    }
  }
  assert.equal(cursor, original.events.length, 'Extra piano events');
  return events;
}
