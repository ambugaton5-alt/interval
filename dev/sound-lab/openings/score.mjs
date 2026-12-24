// Sessions 01, first section. Portable data stays independent of the app,
// audio hardware and Node. Beat means the arranger's pulse (two per 6/8 bar).
export const version = 1;
export const selections = [
  ['motown-soul', 'Soul in C', 'A short guitar answer follows each bass pickup.'],
  ['funk-pocket', 'Funk in E', 'Leave the guitar part open. Follow the bass between the kicks.'],
  ['modern-pop', 'Pop in A', 'Play the top note of each chord over the strum.'],
  ['soul-68', 'Slow soul in G', 'Let the bass ring under the two guitar notes in each bar.']
];

// Keep fractional samples across tempo boundaries. Quantize the absolute
// position only when placing a mark or event, never the length of a beat.
export function frameClock(tempo, rate) {
  if (!Array.isArray(tempo) || tempo[0]?.beat !== 0 || !Number.isSafeInteger(rate) || rate <= 0)
    throw new RangeError('Expected a positive sample rate and tempo at beat zero');
  const segments = [];
  for (const {beat, bpm} of tempo) {
    const prior = segments.at(-1);
    if (!Number.isFinite(bpm) || bpm <= 0 || !Number.isFinite(beat) || prior && beat <= prior.beat)
      throw new RangeError('Invalid or unordered tempo change');
    const start = prior ? prior.start + (beat - prior.beat) * prior.period : 0;
    segments.push({beat, start, period: rate * 60 / bpm});
  }
  return beat => {
    const segment = segments.findLast(s => s.beat <= beat);
    if (!segment || !Number.isFinite(beat)) throw new RangeError('Invalid beat');
    return Math.round(segment.start + (beat - segment.beat) * segment.period);
  };
}

export function schedule(score, rate, tempo = score.tempo) {
  if (score.version !== version) throw Error('Unknown opening score version');
  for (const [i, cell] of score.section.chords.entries()) {
    if (!Array.isArray(cell) || cell.length < 1 || cell.length > 2) {
      throw Object.assign(new RangeError('Expected one or two chords in opening bar ' + (i + 1)),
        {code: 'unsupported-bar'});
    }
  }
  const frameAt = frameClock(tempo, rate);
  const frames = frameAt(score.beats);
  function place(rows) {
    let last = -1;
    return rows.map(row => {
      const frame = frameAt(row.beat);
      if (!Number.isSafeInteger(frame) || frame < last || frame >= frames)
        throw new RangeError('Event outside ordered opening');
      last = frame;
      return {...row, frame};
    });
  }
  return {...score, rate, tempo, frames, events: place(score.events), marks: place(score.marks)};
}

// IDs belong to the written lane and gesture, independent of sample rate,
// transport tempo, muting another role, and the app's transient section IDs.
export function opening({id, title, hint, song, tuning, roles, arranged, config, sourceHash, pass, rate}) {
  const section = song.sections[0];
  const beats = section.bars * arranged.beatsPerBar;
  if (arranged.bars !== section.bars || Math.abs(arranged.length / arranged.secPerBeat - beats) > 1e-8)
    throw Error('Opening length and chart differ');
  if (!Number.isSafeInteger(pass) || pass < 1) throw new RangeError('Invalid pass');
  const prefix = song.trackV2Id + '/0/' + pass + '/';
  const turns = new Map(), bass = new Map(), strings = new Map();
  const events = arranged.events.filter(e => roles.includes(e.inst)).map(data => {
    const {inst: role, k, s, n} = data;
    const lane = role === 'drums' ? 'drums/' + data.p : role === 'gtr' ? 'gtr/' + s : 'bass';
    let noteId;
    if (k === 'hit' || k === 'on' || k === 'pluck') {
      const turn = turns.get(lane) ?? 0;
      turns.set(lane, turn + 1);
      noteId = prefix + lane + '/' + turn;
      if (k === 'pluck') strings.set(s, noteId);
      if (k === 'on') {
        if (!bass.has(n)) bass.set(n, []);
        bass.get(n).push(noteId);
      }
    } else if (k === 'off') {
      // A later strike may be sounding by the time the earlier key comes up.
      noteId = bass.get(n)?.shift();
    } else if (k === 'damp') {
      noteId = strings.get(s);
      strings.delete(s);
    }
    if (!noteId) throw Error('Unknown event or unowned release in ' + lane);
    return {eventId: noteId + '/' + k, noteId, role, beat: data.t / arranged.secPerBeat, data};
  });
  const marks = arranged.marks.map(({t, name, bi, seg}) => ({
    eventId: prefix + 'chord/' + bi + '/' + seg, beat: t / arranged.secPerBeat, name, bar: bi, segment: seg
  }));
  return schedule({
    version, id, title, hint, song: song.trackV2Id, section: {index: 0, name: section.name, chords: section.chords},
    pass, key: song.key, tuning, meter: song.meter, beatsPerBar: arranged.beatsPerBar, beats,
    tempo: [{beat: 0, bpm: song.tempo}], roles, seed: song.seed, sourceHash, config, events, marks
  }, rate);
}

// All portable consumers share the placed rows. data.t is the original
// arranger time for legacy playback. After a tempo edit use frame instead.
export function routes(score) {
  if (score.version !== version) throw Error('Unknown opening score version');
  return {
    audio: score.events,
    cues: [...score.marks, ...score.events].sort((a, b) => a.frame - b.frame),
    export: score
  };
}
