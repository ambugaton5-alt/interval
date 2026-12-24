// Isolated encounter with the app arranger. Seed 21, first section only.
// data.t stays in local seconds as in openings/. Use frame for playback.
import {session} from '../../tools/sound_audit.mjs';
import {arrangeOpening} from '../session.mjs';
import {frameClock, selections} from '../openings/score.mjs';

const selection = selections.find(([id]) => id === 'funk-pocket');

function turnaround(app, written) {
  const track = structuredClone(app.tracks.find(t => t.id === written.song));
  if (track.sections[0].roman !== 'i7 IV7 i7 IV7 i7 IV7 i7 IV7')
    throw Error('Unexpected funk chart');
  track.sections[0].roman = 'i7 IV7 i7 IV7 i7 IV7 i7 V7';
  const {rate,pass} = written;
  const changed = arrangeOpening({...app, tracks: [track]}, selection, {rate,pass});
  const last = changed.marks.at(-1);
  if (last.name !== 'B7' || changed.events.length !== written.events.length)
    throw Error('Unexpected turnaround structure');
  // A wholesale re-arrangement also moves earlier bass octaves and changes
  // drum velocities. Keep the pocket, taking pitches from just the approach
  // to the new chord and its bar, including the matching releases.
  const pickup = written.events.findLast(e => e.beat < last.beat && e.data.k === 'on');
  const events = written.events.map((e,i) => {
    const alt = changed.events[i];
    if (alt.eventId !== e.eventId || alt.frame !== e.frame)
      throw Error('Edit changed the attack or release pattern');
    if (e.role !== 'bass' || e.beat < pickup.beat) return e;
    return {...e, data: {...e.data, n: alt.data.n}};
  });
  return {...written, events, marks: changed.marks};
}

export async function jam({rate = 48000, passes = 8, editPass = null} = {}) {
  if (![44100,48000].includes(rate) || !Number.isSafeInteger(passes) || passes < 1 ||
      editPass !== null && (!Number.isSafeInteger(editPass) || editPass < 1 || editPass > passes))
    throw new RangeError('Invalid Jam test rate or pass');
  const app = await session();
  const first = arrangeOpening(app, selection, {rate});
  const {song, key, sourceHash, meter, beatsPerBar, beats: passBeats} = first;
  const clock = frameClock(first.tempo, rate);
  const events = [], marks = [];
  for (let pass = 1; pass <= passes; pass++) {
    const written = pass === 1 ? first : arrangeOpening(app, selection, {rate,pass});
    const section = editPass !== null && pass >= editPass ? turnaround(app, written) : written;
    const offset = (pass-1)*passBeats;
    function place(e) {
      const beat = offset+e.beat;
      return {...e, pass, beat, bar: Math.floor(beat/beatsPerBar)+1, frame: clock(beat)};
    }
    events.push(...section.events.map(place));
    marks.push(...section.marks.map(place));
  }
  const beats = passBeats*passes;
  return {song, key, sourceHash, meter, tempo: first.tempo[0].bpm, beatsPerBar, passBeats,
    passes, editPass, beats, rate, frames: clock(beats), marks, events};
}

// State immediately before the seek frame. Replay the suffix inclusively
// once. Active note ages describe logical ownership, not a restored DSP tail.
export function seek(score, beat) {
  if (!Number.isFinite(beat) || beat < 0 || beat > score.beats)
    throw new RangeError('Seek outside score');
  const frame = frameClock([{beat: 0, bpm: score.tempo}],score.rate)(beat);
  const held = new Map();
  let i = 0;
  while (i < score.events.length && score.events[i].frame < frame) {
    const e = score.events[i++];
    if (e.data.k === 'on') held.set(e.noteId, e);
    if (e.data.k === 'off') held.delete(e.noteId);
  }
  return {beat, frame, chord: score.marks.findLast(m => m.frame <= frame),
    active: Array.from(held.values(), e => ({...e, age: frame-e.frame})),
    events: score.events.slice(i), marks: score.marks.filter(m => m.frame >= frame)};
}
