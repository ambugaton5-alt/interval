// A branch goes forward, sideways or back, just as it does on the Theory map.
// A few pictures are examples with no word of their own. Start at the words
// they demonstrate, in the order of the experiment on the page.
const starts = {
  map: ['pitch', 'perfect-fifth', 'beat'],
  metric: ['subdivision', 'tempo', 'polyrhythm'],
  counterpoint: ['voice-leading', 'melody', 'guide-tones'],
  'r:mine': ['strumming-pattern', 'subdivision', 'syncopation'],
  'r:ear': ['beat', 'offbeat', 'rest'],
  'r:country-strum': ['eighth-note', 'strumming-pattern', 'beat'],
  'r:funk-strum': ['sixteenth-note', 'syncopation', 'rest']
};

// Short listening cues for links without a prerequisite sentence, and for
// the map's longer explanations. Keep the full argument on the map.
const cue = {
  'circle-of-fifths': 'Move one step and listen for the changed note.',
  modulation: 'Hear a new key take hold.',
  'secondary-dominant': 'Give another chord its own V.',
  tonicisation: 'Hear a chord act as home for a moment.',
  'relative-key': 'Keep the notes and change home.',
  'parallel-key': 'Keep home and change the notes.',
  'perfect-fifth': 'Listen to two notes seven frets apart.',
  'circle-progression': 'Follow the roots round the key.',
  'voice-leading': 'Follow one note through a chord change.',
  'guide-tones': 'Listen to the thirds and sevenths.',
  'line-cliche': 'Hold a chord while one voice moves.',
  mode: 'Hear the same notes settle somewhere else.',
  pitch: 'Find one sound on two strings.',
  tonic: 'Listen for the note that feels like home.',
  'b-string-shift': 'See where a shape needs one extra fret.',
  'strumming-pattern': 'Keep the hand moving through the gaps.',
  'minor-pentatonic': 'Find the five notes inside minor.',
  'major-pentatonic': 'Leave the fourth and seventh out of major.',
  'minor-chord': 'Lower the third by one fret.',
  'dominant-seventh': 'Hear two notes pull towards home.',
  'common-tone': 'Hold the note both chords share.',
  'key-signature': 'Find the sharps or flats for a key.',
  'ii-v-i': 'Follow the thirds and sevenths into the last chord.',
  'seventh-chord': 'Add a fourth note to the triad.',
  'altered-chord': 'Change a fifth or ninth by one fret.',
  'four-chord-loop': 'Try the same four chords in a new order.',
  'diminished-seventh': 'Stack three minor thirds.',
  'diminished-scale': 'Alternate half steps and whole steps.',
  'whole-tone-scale': 'Play a scale in two-fret steps.',
  'half-diminished': 'Add a minor seventh to a diminished triad.',
  'chord-quality': 'Keep the root and change one note.',
  'chord-progression': 'Listen for the order of the chords.',
  'perfect-fourth': 'Stack the fourths five frets apart.',
  'tritone-substitution': 'Keep two guide tones and change the bass.',
  'perfect-cadence': 'Hear the V chord resolve to I.',
  'plagal-cadence': 'Hear IV lead back home.',
  'diminished-chord': 'Hear the tritone inside a triad.',
  'augmented-chord': 'Raise the fifth of a major chord.',
  octave: 'Find the same note an octave higher.',
  caged: 'Find the same chord in five shapes.',
  overtone: 'Hear several pitches inside one note.',
  groove: 'Listen for how the parts share the beat.',
  fill: 'Hear the drummer depart from the groove.',
  'half-time': 'Keep the click and slow the backbeat.',
  'backbeat': 'Mark beats two and four.',
  'shuffle': 'Play the first and last of each triplet.',
  'borrowed-chord': 'Try a chord from the parallel key.',
  cadence: 'Listen for the end of the phrase.',
  beat: 'Tap a steady pulse.',
  tempo: 'Change the speed of the beat.',
  'eighth-note': 'Fit two strokes into a quarter note.',
  'sixteenth-note': 'Fit four strokes into a quarter note.',
  subdivision: 'Split the beat into equal parts.',
  offbeat: 'Aim between the beats.',
  syncopation: 'Move the accent off the beat.',
  rest: 'Keep time through a silence.',
  polyrhythm: 'Fit two pulses against three.',
  polymetre: 'Keep the pulse and change the size of the bar.',
  'three-four': 'Listen for a strong beat every three counts.',
  'four-four': 'Listen for a strong beat every four counts.',
  'compound-metre': 'Split each beat into three.',
  'dotted-note': 'Add half the note’s length again.',
  tie: 'Let a note ring across the beat.',
  pickup: 'Listen for notes before the first downbeat.',
  'blast-beat': 'Follow the snare between the kicks.',
  'double-kick': 'Share one line of kicks between both feet.',
  'harmonic-rhythm': 'Count the beats between chord changes.',
  swing: 'Let the second eighth note arrive a little late.',
  'missed-strum': 'Swing past the strings on a silent beat.',
  'note-value': 'Listen to how long each note lasts.',
  'note-name': 'Find the seven letters on one string.',
  'pitch-class': 'Find every octave of the same note.',
  fret: 'Move one fret and hear a half step.',
  fretboard: 'Follow the notes along a string.',
  nut: 'Find the starting point of each open string.',
  'open-string': 'Listen to a string without fretting it.',
  'string-numbers': 'Match each number to a string.',
  'string-gauge': 'Compare how two string sizes feel.',
  reentrant: 'Listen for a high note among the low strings.',
  campanella: 'Let the notes ring across different strings.',
  pinch: 'Pluck two strings together.',
  'three-finger-picking': 'Share the pattern between thumb and fingers.',
  'fretting-hand': 'Check where each finger meets the fret.',
  pick: 'Try the same note with a lighter grip.',
  'economy-picking': 'Carry one stroke across the string change.',
  downstroke: 'Brush the strings from thick to thin.',
  fingerstyle: 'Give the thumb a bass line of its own.',
  'pull-off': 'Sound the lower note with your fretting hand.',
  legato: 'Join two notes with one pick stroke.',
  articulation: 'Change how a note begins or ends.',
  bend: 'Reach the next pitch without changing frets.',
  muting: 'Stop one string while the others ring.',
  'ghost-note': 'Keep the stroke and soften the sound.',
  'one-finger-per-fret': 'Try four neighbouring frets with four fingers.',
  calluses: 'Notice where each string meets the fingertip.',
  dynamics: 'Play the same line at two volumes.',
  'melodic-interval': 'Hear the two notes one after another.',
  'melodic-minor': 'Try minor with a raised sixth and seventh.',
  chord: 'Hear the notes as one sound.',
  dyad: 'Listen to just two notes together.',
  resolution: 'Listen for the moment the tension lifts.',
  drone: 'Hold one pitch under a changing line.',
  ostinato: 'Listen for the figure that keeps returning.',
  'passing-chord': 'Slip an extra chord between two familiar ones.',
  melody: 'Follow the tune through the chord changes.',
  motif: 'Follow a small idea as it changes.',
  improvisation: 'Make up a line over a repeating pattern.',
  hook: 'Find the phrase that sticks in your ear.',
  'song-form': 'Listen for a whole section coming back.',
  bridge: 'Find the section that breaks the pattern.',
  arrangement: 'Try giving the line to another instrument.',
  texture: 'Listen for how the parts fit together.',
  'road-map': 'Follow the order of the sections.',
  'inner-hearing': 'Hear the next note before playing it.',
  transcription: 'Pick out a short line by ear.',
  chunking: 'Group several notes into one gesture.',
  retrieval: 'Try the phrase from memory.',
  'spaced-practice': 'Try the phrase again after a break.',
  interleaving: 'Switch between two phrases.'
};
// At these junctions an especially useful contrast is several links down the
// map's list. Give it the first place among equally fresh pictures.
const contrasts = {
  places: 'overtones', moves: 'guides', secondary: 'modulation',
  'moves:sus-chord': 'cadences', 'moves:dominant-seventh': 'cadences'
};
const order = ['after', 'beside', 'before'];
export function suggestions(from, visited, graph, byWord) {
  const seen = new Set([from]), pool = [];
  function offer(id, kind, sentence) {
    const row = byWord.get(id);
    if (!row || seen.has(row)) return;
    seen.add(row);
    const reason = cue[id] || [sentence, ...Object.values(graph[id].reasons)].find(text => text?.length <= 68);
    const rank = (visited.has(row.id) ? 4 : 0) + (row.picture ? 0 : 2)
      + (row.id === contrasts[from.id] ? 0 : 1);
    pool.push({ row, reason, kind, rank });
  }
  for (const [i, id] of (starts[from.id] || []).entries()) offer(id, order[i]);
  for (const term of from.terms) {
    for (const kind of order) {
      for (const id of graph[term][kind]) offer(id, kind, graph[term].reasons[id] || graph[id].reasons[term]);
    }
  }
  // Some neighbouring words share a page. Only when that leaves fewer than
  // three places, follow a neighbour one step further on the same map.
  if (pool.length < 3) {
    for (const { row } of [...pool]) for (const term of row.terms) {
      for (const id of graph[term].beside) offer(id, 'beside');
    }
  }
  // Take one of each kind before offering a second example of the same kind.
  pool.sort((a, b) => a.rank - b.rank);
  const kinds = new Set(), first = [], extra = [];
  for (const item of pool) {
    (kinds.has(item.kind) ? extra : first).push(item);
    kinds.add(item.kind);
  }
  return [...first, ...extra].slice(0, 3).map(({ row, reason }) => ({ row, reason }));
}
