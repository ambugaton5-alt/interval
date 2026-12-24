// The caller loads the catalogue first. In a source VM use
// band.hydrateTracksV2({ tracks }). In Jam await IntervalBand.ensureTracksV2().
export function makeChart(B = window.IntervalBand) {
  const preset = B.resolveTrack('v2:neo-soul')?.track;
  if (!preset) throw Error('Load the Jam v2 catalogue before preparing Half Light');
  const s = B.buildTrackV2Song(preset);
  delete s.trackV2Id;
  delete s.trackVersion;
  delete s.preset;
  delete s.invitation;
  Object.assign(s, {
    title: 'Half Light', key: { tonic: 'F', mode: 'major' },
    tempo: 86, meter: '4/4', seed: 86, room: .27, patterns: {}
  });
  s.mixChain.room = s.room;
  s.rigId = s.mixChain.rigId = 'clean_studio_funk';
  Object.assign(s.band.drums, { vol: .17, pan: 0 });
  Object.assign(s.band.bass, { vol: .49, pan: 0 });
  Object.assign(s.band.keys, { voice: 'piano', part: 'comp', vol: .94, pan: .04, rev: .17 });
  Object.assign(s.band.gtr, { part: 'arp', vol: .105, pan: -.24 });
  s.band.synth.on = false;

  const section = (id, name, energy, bars, keys, mute) => ({
    id, name, energy, bars: bars.length, fill: false, mute, parts: { keys },
    chords: bars.map(bar => bar.split(' ').map(symbol => {
      const chord = B.mods.theory.parseChord(symbol, s.key);
      if (!chord) throw Error('Unreadable chord ' + symbol);
      return chord;
    }))
  });
  // D falls to Db against the held Bb. Postpone the first arrival on F
  // until the coda, then let the minor subdominant open into F6/9.
  const hook = ['Bbmaj9', 'Bbm6'];
  const refrain = [...hook, 'Am7 D7b9', 'Gm9 C13'];
  s.sections = [
    section('a1', 'Refrain', 2, refrain, 'comp', { gtr: true }),
    section('a2', 'Refrain', 3, [...hook, 'Am7', 'Em7b5 A7b9'], 'comp', {}),
    section('b', 'Bridge', 2, ['Dm9', 'G13', 'Cm9', 'F13'], 'ballad', { gtr: true, drums: true }),
    section('a3', 'Refrain', 4, refrain, 'comp', { gtr: true }),
    section('c', 'Coda', 2, ['Fmaj9', ...hook, 'F6/9'], 'ballad', { gtr: true, bass: true, drums: true })
  ];
  return s;
}
