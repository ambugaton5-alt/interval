const PROGRESSIONS = [
  { id: 'axis', name: 'I – V – vi – IV', note: 'The pop workhorse', mode: 'major', bars: bars(C(0), C(7), C(9, 'min'), C(5)) },
  { id: 'doowop', name: 'I – vi – IV – V', note: '50s doo-wop', mode: 'major', bars: bars(C(0), C(9, 'min'), C(5), C(7)) },
  { id: 'punk', name: 'vi – IV – I – V', note: 'Minor-feel pop', mode: 'major', bars: bars(C(9, 'min'), C(5), C(0), C(7)) },
  { id: 'lift', name: 'IV – I – V – vi', note: 'Chorus lift', mode: 'major', bars: bars(C(5), C(0), C(7), C(9, 'min')) },
  { id: 'royal', name: 'IV – V – iii – vi', note: 'Royal road', mode: 'major', bars: bars(C(5), C(7), C(4, 'min'), C(9, 'min')) },
  { id: 'canon', name: 'I – V – vi – iii – IV – I – IV – V', note: 'Pachelbel', mode: 'major', bars: bars(C(0), C(7), C(9, 'min'), C(4, 'min'), C(5), C(0), C(5), C(7)) },
  { id: 'mixo', name: 'I – ♭VII – IV – I', note: 'Classic rock', mode: 'major', bars: bars(C(0), C(10), C(5), C(0)) },
  { id: 'plagal', name: 'I – IV', note: 'Two-chord vamp', mode: 'major', bars: bars(C(0), C(5)) },
  { id: 'jazz', name: 'ii7 – V7 – Imaj7', note: 'Jazz cadence', mode: 'major', bars: bars(C(2, 'm7'), C(7, '7'), C(0, 'maj7'), C(0, 'maj7')) },
  { id: 'blues', name: '12-bar blues', note: 'I7 IV7 V7', mode: 'any', bars: bars(C(0, '7'), C(0, '7'), C(0, '7'), C(0, '7'), C(5, '7'), C(5, '7'), C(0, '7'), C(0, '7'), C(7, '7'), C(5, '7'), C(0, '7'), C(7, '7')) },
  { id: 'aeolian', name: 'i – ♭VI – ♭III – ♭VII', note: 'Epic minor', mode: 'minor', bars: bars(C(0, 'min'), C(8), C(3), C(10)) },
  { id: 'andalusian', name: 'i – ♭VII – ♭VI – V', note: 'Andalusian cadence', mode: 'minor', bars: bars(C(0, 'min'), C(10), C(8), C(7)) },
  { id: 'minorpop', name: 'i – ♭VI – ♭VII – i', note: 'Minor anthem', mode: 'minor', bars: bars(C(0, 'min'), C(8), C(10), C(0, 'min')) },
  { id: 'dorian', name: 'i7 – IV7', note: 'Dorian groove', mode: 'minor', bars: bars(C(0, 'm7'), C(5, '7')) },
  { id: 'minorblues', name: 'i – iv – v', note: 'Minor blues turn', mode: 'minor', bars: bars(C(0, 'min'), C(5, 'min'), C(7, 'min'), C(0, 'min')) },
  { id: 'heavy', name: 'i – ♭VI – ♭VII – ♭VII', note: 'Heavy riff bed', mode: 'minor', bars: bars(C(0, '5'), C(8, '5'), C(10, '5'), C(10, '5')) },
  { id: 'minoriv', name: 'IV – iv – I – I', note: 'Borrowed minor four', mode: 'major', bars: rn('IV iv I I') },
  { id: 'stepdown', name: 'I – V/7 – vi – IV', note: 'Descending bass line', mode: 'major', bars: rn('I V/7 vi IV') },
  { id: 'motown', name: 'I – vi – ii7 – V7', note: 'Soul turnaround', mode: 'major', bars: rn('I vi ii7 V7') },
  { id: 'neosoul', name: 'ii9 – V7sus4 – Imaj9 – vi9', note: 'Neo-soul loop', mode: 'major', bars: rn('ii9 V7sus4 Imaj9 vi9') },
  { id: 'twoofus', name: 'IVmaj7 – III7 – vi7 – v7 I7', note: 'Royal road, jazz-pop', mode: 'major', bars: rn('IVmaj7 III7 vi7 v7,I7') },
  { id: 'bossa', name: 'Imaj7 – II7 – ii7 – V7', note: 'Bossa turnaround', mode: 'major', bars: rn('Imaj7 II7 ii7 V7') },
  { id: 'aeolianrise', name: '♭VI – ♭VII – i – i', note: 'Minor lift', mode: 'minor', bars: rn('bVI bVII i i') },
];

let nextId = 1;
const newId = () => 's' + (Date.now().toString(36) + (nextId++).toString(36)).slice(-7);

/** Fill a section's bars by repeating a progression. */
function fillBars(prog, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(prog.bars[i % prog.bars.length].map((c) => ({ ...c })));
  return out;
}

function section(name, prog, barsCount, energy, extra = {}) {
  const p = typeof prog === 'string' ? PROGRESSIONS.find((x) => x.id === prog) || { bars: rn(prog) } : prog;
  return { id: newId(), name, bars: barsCount, energy, chords: fillBars(p, barsCount), ...extra };
}

// acoustic genres start on the recorded kit; electronic, jazz and vintage genres on the kit that suits them
const KIT_FOR = { ...KIT_MORE };
const BASS_FOR = { rock: 'pick', metal: 'pick', ballad: 'upright', sixeight: 'finger', bossa: 'upright', lofi: 'upright', ...BASS_MORE };

// library commission (28 Nov 2026). Reverb sends by genre: metal and punk stay tight and dry, jazz gets a real room, reggae and
// dance music a plate, gospel and synthwave a hall, lo-fi stays close. Unlisted styles keep the old mix.
const MIX_FOR = {
  // heavy library v1: fast metal stays dry so the kicks stay apart; doom and black metal get the room they are known for
  thrash: { drums: 0.09, gtr: 0.06 }, nwobhm: { drums: 0.12, gtr: 0.08 }, powermetal: { drums: 0.1, gtr: 0.07, keys: 0.22 }, death: { drums: 0.08, gtr: 0.05 },
  djent: { drums: 0.09, gtr: 0.05 }, hardcore: { drums: 0.1, gtr: 0.06 }, stoner: { drums: 0.14, gtr: 0.1 }, doom: { drums: 0.2, gtr: 0.16 },
  blackmetal: { drums: 0.16, gtr: 0.2, keys: 0.26 }, prog70s: { drums: 0.14, gtr: 0.14, keys: 0.2, synth: 0.26 },
  metal: { drums: 0.09, gtr: 0.06, keys: 0.14 }, punk: { drums: 0.1, gtr: 0.06, keys: 0.14 }, rock: { drums: 0.13, gtr: 0.09 }, prog: { drums: 0.13, gtr: 0.09 },
  jazz: { drums: 0.2, gtr: 0.12, keys: 0.16 }, jazzwaltz: { drums: 0.2, gtr: 0.12, keys: 0.16 },
  ballad: { drums: 0.2, gtr: 0.18, keys: 0.26 }, sixeight: { drums: 0.2, keys: 0.24 }, gospel: { drums: 0.2, keys: 0.24 }, slowblues: { drums: 0.34, gtr: 0.11, keys: 0.16 },
  funk: { drums: 0.07, bass: 0, gtr: 0.04, keys: 0.07 },
  reggae: { drums: 0.2, bass: 0, gtr: 0.18, keys: 0.16 }, ska: { drums: 0.16, bass: 0, gtr: 0.16 },
  hiphop: { drums: 0.07, keys: 0.18 }, trap: { drums: 0.06, keys: 0.2 }, dembow: { drums: 0.06, keys: 0.18 }, house: { drums: 0.07, keys: 0.2 }, disco: { drums: 0.12, keys: 0.22 },
  lofi: { drums: 0.08, gtr: 0.12, keys: 0.14 }, synthwave: { drums: 0.24, keys: 0.3, synth: 0.26 }, dreamwave: { drums: 0.22, keys: 0.34, synth: 0.32 }, bluegrass: { drums: 0.0, gtr: 0.12, bass: 0.06 }, math58: { drums: 0.1, gtr: 0.1, keys: 0.14 },
  // the synth styles: machines are dry; the 80s styles and trance want space around the synths
  synthpop: { drums: 0.16, keys: 0.24, synth: 0.24 }, italo: { drums: 0.12, keys: 0.26, synth: 0.22 }, citypop: { drums: 0.14, gtr: 0.12, keys: 0.2, synth: 0.2 },
  gfunk: { drums: 0.06, keys: 0.16, synth: 0.24 }, trance: { drums: 0.08, keys: 0.3, synth: 0.26 }, acid: { drums: 0.06, keys: 0.16, synth: 0.18 },
  chiptune: { drums: 0.02, bass: 0, keys: 0.06, synth: 0.08 }, electropop: { drums: 0.08, keys: 0.22, synth: 0.2 },
  bossa: { drums: 0.14, gtr: 0.12, keys: 0.18 }, samba: { drums: 0.14, gtr: 0.12, keys: 0.18 },
};
const REVERB_FOR = { doom: 'hall', blackmetal: 'hall', prog70s: 'plate', ballad: 'plate', sixeight: 'plate', motown: 'plate', reggae: 'plate', ska: 'plate', hiphop: 'plate', trap: 'plate', dembow: 'plate', house: 'plate', disco: 'plate', gospel: 'hall', synthwave: 'hall', dreamwave: 'hall',
  synthpop: 'plate', italo: 'plate', citypop: 'plate', gfunk: 'plate', trance: 'hall', acid: 'room', chiptune: 'room', electropop: 'plate', bluegrass: 'room', math58: 'room' };

function defaultBand(styleId) {
  const st = STYLES[styleId] || STYLES.pop;
  const mix = (pan, rev) => ({ pan, rev, tone: 0, busy: 0 });
  // groove styles: guitar and keys answer each other from opposite sides
  const split = ['funk', 'neosoul', 'motown', 'reggae', 'lofi', 'jazz', 'jazzwaltz', 'bossa', 'samba', 'afrobeat', 'ska', 'disco', 'math58'].includes(styleId);
  const m = MIX_FOR[styleId] || {};
  const sf = SYNTH_FOR[styleId] || ['p_warm', 'pad'];
  const sy = st.synth ? { voice: st.synth.voice, part: st.synth.part, on: st.synth.on ?? true } : { voice: sf[0], part: sf[1], on: false };
  return {
    drums: { on: st.drumsOn ?? true, kit: KIT_FOR[styleId] || 'drs', vol: 0.8, ...mix(0, m.drums ?? 0.16) },
    bass: { on: true, voice: BASS_FOR[styleId] || 'finger', vol: 0.8, ...mix(0, m.bass ?? 0.03) },
    gtr: { on: st.gtr.on ?? st.gtr.part !== 'none', voice: st.gtr.voice, part: st.gtr.part === 'none' ? 'strum' : st.gtr.part, vol: 0.8, ...mix(split ? -0.35 : 0, m.gtr ?? 0.14) },
    keys: { on: st.keys.on ?? st.keys.part !== 'none', voice: st.keys.voice, part: st.keys.part === 'none' ? 'pad' : st.keys.part, vol: 0.7, ...mix(split ? 0.5 : 0.32, m.keys ?? 0.2) },
    // the synth player sits across from the keys; a style that names its synth plays it, the others keep one ready
    synth: { on: !!sy.on, voice: sy.voice, part: sy.part, vol: 0.6, ...mix(split ? -0.55 : -0.3, m.synth ?? 0.2) },
  };
}

// Starting points written the way session players would chart them: real cadences, inversions for
// smooth bass lines, borrowed colours, and forms that build. Every chord stays editable.
const S = section;
const TEMPLATES = [
  {
    id: 'folk', name: 'Indie Folk', desc: 'D major, 96 bpm. Fingerpicked verses open into a strummed chorus',
    make: () => song('Untitled', 'D', 'major', 'folk', '4/4', [
      S('Intro', 'Iadd9 IVmaj7 Iadd9 IVmaj7', 4, 1, { mute: { drums: true, bass: true } }),
      S('Verse', 'I V/7 vi7 IVmaj7 I V/7 IV IV', 8, 2),
      S('Pre-chorus', 'ii7 IV vi7 Vsus4,V', 4, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 4, { parts: { gtr: 'strum' } }),
      S('Verse', 'I V/7 vi7 IVmaj7 I V/7 IV IV', 8, 2),
      S('Pre-chorus', 'ii7 IV vi7 Vsus4,V', 4, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 4, { parts: { gtr: 'strum' } }),
      S('Bridge', 'vi IV I V/7 vi IV ii7 Vsus4,V', 8, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 5, { parts: { gtr: 'strum' } }),
      S('Outro', 'IVmaj7 Iadd9 IVmaj7 Iadd9', 4, 1, { mute: { drums: true } }),
    ], { tempo: 96 }),
  },
  {
    id: 'pop', name: 'Modern Pop', desc: 'B♭ major, 100 bpm. Stepwise verse, borrowed minor four in the chorus',
    make: () => song('Untitled', 'B♭', 'major', 'pop', '4/4', [
      S('Intro', 'I I/3 IV IV', 4, 2, { mute: { bass: true } }),
      S('Verse', 'I I/3 IV IV I I/3 ii7 IVmaj7', 8, 3),
      S('Pre-chorus', 'vi V/7 IV Vsus4', 4, 3),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 4),
      S('Verse', 'I I/3 IV IV I I/3 ii7 IVmaj7', 8, 3),
      S('Pre-chorus', 'vi V/7 IV Vsus4', 4, 3),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 4),
      S('Bridge', 'ii7 iii7 IVmaj7 IVmaj7 ii7 iii7 IV Vsus4', 8, 2),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 5),
      S('Outro', 'IV iv I I', 4, 2),
    ], { tempo: 100, keysVoice: 'piano', keysPart: 'pulse' }),
  },
  {
    id: 'ballad', name: 'Piano Ballad', desc: 'C major, 70 bpm. Walking-down bass and a lifting chorus',
    make: () => song('Untitled', 'C', 'major', 'ballad', '4/4', [
      S('Intro', 'I V/7 vi V', 4, 1, { mute: { drums: true, bass: true } }),
      S('Verse', 'I V/7 vi V IV I/3 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 4),
      S('Verse', 'I V/7 vi V IV I/3 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 4),
      S('Bridge', 'vi iii IV I/3 ii7 I/3 IV V', 8, 3),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 5),
      S('Outro', 'IV I/3 IV I', 4, 1, { mute: { drums: true } }),
    ], { tempo: 70, mix: { keys: 1.0, drums: 0.62, bass: 0.72 } }),
  },
  {
    id: 'soul68', name: '6/8 Soul', desc: 'E♭ major, 58 bpm. Gospel-tinged changes in a slow triplet roll',
    make: () => song('Untitled', 'E♭', 'major', 'sixeight', '6/8', [
      S('Verse', 'I iii7 vi7 IVmaj7,V I iii7 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 I I', 8, 4),
      S('Verse', 'I iii7 vi7 IVmaj7,V I iii7 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 I I', 8, 5),
      S('Tag', 'IVmaj7 iv6 I I', 4, 2),
    ], { tempo: 58, keysVoice: 'o_gospel' }),
  },
  {
    id: 'neosoul', name: 'Neo-Soul', desc: 'E♭ major, 84 bpm. Rhodes over ninth chords, swung sixteenths',
    make: () => song('Untitled', 'E♭', 'major', 'neosoul', '4/4', [
      S('Intro', 'Imaj9 vi9 ii9 V7sus4', 4, 2, { mute: { drums: true } }),
      S('Verse', 'Imaj9 vi9 ii9 V7sus4 Imaj9 vi9 ii9 V7sus4,V7', 8, 3),
      S('Chorus', 'IVmaj7 iii7 vi9 vi9 IVmaj7 III7 vi9 V7sus4', 8, 4),
      S('Verse', 'Imaj9 vi9 ii9 V7sus4 Imaj9 vi9 ii9 V7sus4,V7', 8, 3),
      S('Chorus', 'IVmaj7 iii7 vi9 vi9 IVmaj7 III7 vi9 V7sus4', 8, 4),
      S('Outro', 'IVmaj7 iv6 Imaj9 Imaj9', 4, 2),
    ], { tempo: 84 }),
  },
  {
    id: 'americana', name: 'Americana', desc: 'G major, 112 bpm. Train beat, ♭VII turnaround',
    make: () => song('Untitled', 'G', 'major', 'country', '4/4', [
      S('Intro', 'I bVII IV I', 4, 2),
      S('Verse', 'I I IV I I I V V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 4),
      S('Verse', 'I I IV I I I V V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 4),
      S('Bridge', 'vi V IV I/3 ii V/7 IV V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 5),
      S('Outro', 'I bVII IV I', 4, 2),
    ], { tempo: 112 }),
  },
  {
    id: 'motown', name: 'Motown Soul', desc: 'C major, 118 bpm. Four on the snare, melodic bass, tambourine',
    make: () => song('Untitled', 'C', 'major', 'motown', '4/4', [
      S('Intro', 'I vi ii7 V7', 4, 3),
      S('Verse', 'I vi ii7 V7 I vi ii7 V7', 8, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 4),
      S('Verse', 'I vi ii7 V7 I vi ii7 V7', 8, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 4),
      S('Bridge', 'ii7 iii7 IVmaj7 V7sus4,V7', 4, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 5),
    ], { tempo: 118 }),
  },
  {
    id: 'altrock', name: 'Alt Rock', desc: 'E minor, 132 bpm. Brooding verse, big major-side chorus',
    make: () => song('Untitled', 'E', 'minor', 'rock', '4/4', [
      S('Intro', 'i i bVI bVII', 4, 3, { mute: { bass: true } }),
      S('Verse', 'i i bVI bVI i i bVI bVII', 8, 3),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Verse', 'i i bVI bVI i i bVI bVII', 8, 3),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Bridge', 'bVI bVII bVI bVII bVI bVII V V', 8, 4),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Outro', 'i bVI bVII i', 4, 3),
    ], { tempo: 132 }),
  },
  {
    id: 'blues', name: '12-Bar Blues', desc: 'A, 96 bpm shuffle. Quick change and a real turnaround',
    make: () => song('Untitled', 'A', 'major', 'shuffle', '4/4', [
      S('Intro', 'V7 IV7 I7,IV7 I7,V7', 4, 3),
      S('Chorus 1', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 3),
      S('Chorus 2', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 4),
      S('Chorus 3', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 5),
    ], { tempo: 96 }),
  },
  {
    id: 'funk', name: 'Funk', desc: 'E dorian, 100 bpm. Two-chord vamp with a lifting B section',
    make: () => song('Untitled', 'E', 'dorian', 'funk', '4/4', [
      S('Groove', 'i7 i7 IV9 IV9 i7 i7 IV9 IV9', 8, 3),
      S('B section', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 IV9 IV9', 8, 4),
      S('Groove', 'i7 i7 IV9 IV9 i7 i7 IV9 IV9', 8, 4),
      S('Break', 'i7 i7 i7 i7', 4, 2),
    ], { tempo: 100 }),
  },
  {
    id: 'reggae', name: 'Reggae', desc: 'G major, 76 bpm. One-drop with an offbeat skank',
    make: () => song('Untitled', 'G', 'major', 'reggae', '4/4', [
      S('Intro', 'I IV I V', 4, 2),
      S('Verse', 'I IV I V I IV I V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
      S('Verse', 'I IV I V I IV I V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
    ], { tempo: 76 }),
  },
  {
    id: 'bossa', name: 'Bossa Nova', desc: 'F major, 132 bpm. Nylon guitar over jazz changes',
    make: () => song('Untitled', 'F', 'major', 'bossa', '4/4', [
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 V7', 8, 3),
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 Imaj7', 8, 3),
      S('B', 'IVmaj7 IVmaj7 iv7 bVII7 iii7 VI7 ii7 V7', 8, 4),
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 Imaj7', 8, 3),
    ], { tempo: 132 }),
  },
  {
    id: 'lofi', name: 'Lo-fi Hip-Hop', desc: 'A♭ major, 78 bpm. Royal-road loop on electric piano',
    make: () => song('Untitled', 'A♭', 'major', 'lofi', '4/4', [
      S('Intro', 'IVmaj7 III7 vi7 v7,I7', 4, 2, { mute: { drums: true, bass: true } }),
      S('Loop A', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 v7,I7', 8, 3),
      S('Loop B', 'ii9 V7sus4 Imaj9 vi9 ii9 V7sus4 Imaj9 Imaj9', 8, 4),
      S('Loop A', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 v7,I7', 8, 3),
    ], { tempo: 78 }),
  },
  {
    id: 'metal', name: 'Metal', desc: 'E minor, 150 bpm. Phrygian riffing and a half-time breakdown',
    make: () => song('Untitled', 'E', 'minor', 'metal', '4/4', [
      S('Riff', 'i5 i5 bII5 i5 i5 i5 bVII5 bVI5', 8, 3),
      S('Verse', 'i5 bVI5 bVII5 i5 i5 bVI5 bII5 bII5', 8, 4),
      S('Chorus', 'bVI bIII bVII i bVI bIII bVII V', 8, 5),
      S('Breakdown', 'i5 i5 i5 bII5', 4, 2),
      S('Chorus', 'bVI bIII bVII i bVI bIII bVII V', 8, 5),
    ], { tempo: 150 }),
  },
];

function song(title, tonic, mode, style, meter, sections, opts = {}) {
  const band = defaultBand(style);
  if (opts.keysVoice) { band.keys.voice = VOICE_ALIAS[opts.keysVoice] || opts.keysVoice; band.keys.on = true; }
  if (opts.keysPart) band.keys.part = opts.keysPart;
  if (opts.synth) Object.assign(band.synth, { on: true }, opts.synth);
  if (opts.mix) for (const k in opts.mix) band[k].vol = opts.mix[k];
  return {
    v: 1,
    title,
    key: { tonic, mode },
    tempo: opts.tempo || (STYLES[style] || STYLES.pop).tempo,
    meter,
    style,
    swing: null,
    feel: null, // slice 3 (ADR-063): unset until the player picks a timing; it plays its style's ear default (groove.js feelOf)
    click: false,
    seed: 1 + Math.floor(Math.random() * 1e6),
    room: 0.35,
    sections,
    reverb: REVERB_FOR[style] || 'room',
    band,
  };
}

function blankSong() {
  return TEMPLATES[0].make();
}

function normalizeRiff(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.steps) || !r.steps.length) return null;
  const len = Math.max(2, Math.min(16, (r.len | 0) || r.steps.length));
  const steps = r.steps.slice(0, 16).map((st) => {
    const f = st && Number.isFinite(Number(st.f)) ? Math.max(-1, Math.min(18, Number(st.f) | 0)) : -1;
    const out = { f, m: st && st.m ? 1 : 0, power: !!(st && st.power) };
    if (st && Number.isFinite(Number(st.v))) out.v = Math.max(0.2, Math.min(1, Number(st.v)));
    return out;
  });
  return { ...(r.name ? { name: String(r.name).slice(0, 40) } : {}), len, steps };
}

function normalizeNeural(n) {
  if (!n || typeof n !== 'object' || !Array.isArray(n.notes) || !n.notes.length) return null;
  const validParts = ['drums', 'bass', 'gtr', 'keys', 'synth'];
  const parts = Array.isArray(n.parts) ? n.parts.filter((p) => validParts.includes(p)) : ['keys'];
  const notes = [];
  for (const x of n.notes.slice(0, 900)) {
    if (!x || !Number.isFinite(Number(x.start_beat)) || !Number.isFinite(Number(x.midi))) continue;
    const tr = x.is_drum ? 'drums' : (validParts.includes(x.track) ? x.track : 'keys');
    notes.push({
      track: tr,
      is_drum: !!(x.is_drum || tr === 'drums'),
      midi: Math.max(0, Math.min(127, Number(x.midi) | 0)),
      start_beat: Math.max(0, Number(x.start_beat)),
      dur_beats: Math.max(0.06, Math.min(32, Number(x.dur_beats) || 0.25)),
      vel: Math.max(0.2, Math.min(1, Number(x.vel) || 0.78)),
    });
  }
  if (!notes.length) return null;
  return {
    mode: ['accompany', 'infill', 'continue'].includes(n.mode) ? n.mode : 'accompany',
    seed: Number.isFinite(Number(n.seed)) ? (Number(n.seed) | 0) : 11,
    guard: Number.isFinite(Number(n.guard)) ? Math.max(0, Math.min(1, Number(n.guard))) : 0.9,
    parts: parts.length ? parts : ['keys'],
    notes,
  };
}

/** Validate/repair a loaded song (old or hand-edited files). Never throws. */
function normalizeSong(s) {
  checkBars(s);
  const base = blankSong();
  if (!s || typeof s !== 'object') return base;
  const out = { ...base, ...s };
  out.key = { ...base.key, ...(s.key || {}) };
  out.band = { ...defaultBand(out.style), ...(s.band || {}) };
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) out.band[k] = { ...defaultBand(out.style)[k], ...((s.band || {})[k] || {}) };
  if (KIT_ALIAS[out.band.drums.kit]) out.band.drums.kit = KIT_ALIAS[out.band.drums.kit]; // retired kits: the studio kit's recorded twin, the electronic kit's 808
  // the old synthesized voices: organ, pad and synth bass are synth presets now
  for (const k of ['bass', 'keys', 'synth']) if (VOICE_ALIAS[out.band[k].voice]) out.band[k].voice = VOICE_ALIAS[out.band[k].voice];
  const validTrans = { fill: 1, push: 1, break: 1, none: 1 };
  out.sections = Array.isArray(s.sections) && s.sections.length ? s.sections.map((x) => {
    const riff = normalizeRiff(x.riff);
    const neural = normalizeNeural(x.neural);
    // The Stage writer can supply more than 32 explicit bars. Keep the
    // legacy limit on implicit repeats without cutting off written chords.
    const limit = Array.isArray(x.chords) ? Math.max(32, x.chords.length) : 32;
    return {
      id: x.id || newId(), name: x.name || 'Section', bars: Math.max(1, Math.min(limit, x.bars | 0 || 4)), energy: Math.max(1, Math.min(5, x.energy | 0 || 3)), chords: Array.isArray(x.chords) ? x.chords : [], mute: x.mute || {}, fill: x.fill,
      ...(x.parts ? { parts: x.parts } : {}),
      ...(x.beat ? { beat: x.beat } : {}),
      ...(Number.isInteger(x.origin?.si) && x.origin.si >= 0 && Number.isInteger(x.origin.bi) &&
        x.origin.bi >= 0 && x.origin.bi < x.origin.bars && Number.isInteger(x.origin.bars) &&
        (x.origin.nextEnergy == null || Number.isFinite(x.origin.nextEnergy)) ? { origin: x.origin } : {}),
      ...(x.prog ? { prog: x.prog } : {}),
      ...(Number.isFinite(x.tempo) ? { tempo: Math.max(40, Math.min(240, x.tempo)) } : {}),
      ...(x.meter && METERS[x.meter] ? { meter: x.meter } : {}),
      ...(x.key && (x.key.tonic != null || MODES[x.key.mode]) ? { key: x.key } : {}),
      ...(x.transition && validTrans[x.transition] ? { transition: x.transition } : {}),
      ...(riff ? { riff } : {}),
      ...(neural ? { neural } : {}),
    };
  }) : base.sections;
  if (out.endingStyle != null && !['hold', 'tag', 'button'].includes(out.endingStyle)) delete out.endingStyle;
  if (!STYLES[out.style]) out.style = 'pop';
  if (!MODES[out.key.mode]) out.key.mode = 'major';
  if (!out.patterns || typeof out.patterns !== 'object') out.patterns = {};
  for (const sec of out.sections) if (sec.beat && !out.patterns[sec.beat]) delete sec.beat;
  out.tempo = Math.max(40, Math.min(240, Number(out.tempo) || 100));
  return out;
}

// ── more presets: every genre the band can play, odd metres included ──
TEMPLATES.push(
  { id: 'jazzstd', name: 'Jazz Standard', desc: 'B♭ major, 150 bpm. Walking bass and ride under ii–V–I changes',
    make: () => song('Untitled', 'B♭', 'major', 'jazz', '4/4', [
      S('Head A', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 3),
      S('Head B', 'viiø7 III7 vi7 vi7 ii7 V7 Imaj7 Imaj7', 8, 3),
      S('Solos A', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 4),
      S('Solos B', 'viiø7 III7 vi7 vi7 ii7 V7 Imaj7 Imaj7', 8, 4),
      S('Head out', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 3),
    ], { tempo: 150 }) },
  { id: 'jazzwaltz', name: 'Jazz Waltz', desc: 'F major, 132 bpm. Swung three, cycling ii–Vs',
    make: () => song('Untitled', 'F', 'major', 'jazzwaltz', '3/4', [
      S('A', 'Imaj7 vi7 ii7 V7 Imaj7 vi7 ii7 V7', 8, 2),
      S('B', 'iii7 VI7 ii7 V7 iii7 VI7 ii7 V7', 8, 3),
      S('A', 'Imaj7 vi7 ii7 V7 Imaj7 vi7 ii7 V7', 8, 3),
      S('Solos', 'iii7 VI7 ii7 V7 iii7 VI7 ii7 V7', 8, 4),
    ], { tempo: 132 }) },
  { id: 'gospel', name: 'Gospel 12/8', desc: 'A♭ major, 66 bpm. Church triplets, organ swells and a rising vamp',
    make: () => song('Untitled', 'A♭', 'major', 'gospel', '12/8', [
      S('Verse', 'I I/3 IV IV I V/7 vi V', 8, 2),
      S('Chorus', 'IV V iii7 vi7 ii7 V7 I I', 8, 4),
      S('Verse', 'I I/3 IV IV I V/7 vi V', 8, 3),
      S('Vamp', 'IV I/3 ii7 I', 4, 5),
    ], { tempo: 66 }) },
  { id: 'slowblues', name: 'Slow Blues', desc: 'A, 60 bpm in 12/8. Three choruses that build',
    make: () => song('Untitled', 'A', 'major', 'slowblues', '12/8', [
      S('Chorus 1', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 2),
      S('Chorus 2', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 3),
      S('Chorus 3', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 4),
    ], { tempo: 60 }) },
  { id: 'twostep', name: 'Country Two-Step', desc: 'G major, 116 bpm. Boom-chick bass and a singalong chorus',
    make: () => song('Untitled', 'G', 'major', 'twostep', '4/4', [
      S('Intro', 'I I V V', 4, 2),
      S('Verse', 'I I IV IV I I V V', 8, 3),
      S('Chorus', 'IV IV I I V V I I', 8, 4),
      S('Verse', 'I I IV IV I I V V', 8, 3),
      S('Chorus', 'IV IV I I V V I I', 8, 5),
      S('Outro', 'IV V I I', 4, 3),
    ], { tempo: 116 }) },
  { id: 'poppunk', name: 'Pop Punk', desc: 'D major, 172 bpm. Fast eighths, a breakdown, one last chorus',
    make: () => song('Untitled', 'D', 'major', 'punk', '4/4', [
      S('Intro', 'I V vi IV', 4, 4),
      S('Verse', 'I V vi IV I V vi IV', 8, 3),
      S('Pre-chorus', 'ii IV V V', 4, 4),
      S('Chorus', 'IV I V vi IV I V V', 8, 5),
      S('Breakdown', 'vi IV vi V', 4, 2),
      S('Chorus', 'IV I V vi IV I V I', 8, 5),
    ], { tempo: 172 }) },
  { id: 'disco', name: 'Disco', desc: 'A dorian, 118 bpm. Octave bass, string pads, a filtered break',
    make: () => song('Untitled', 'A', 'dorian', 'disco', '4/4', [
      S('Intro', 'i7 IV7 i7 IV7', 4, 2),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVIImaj7 bVIImaj7', 8, 3),
      S('Chorus', 'bIIImaj7 IV7 i7 i7 bIIImaj7 IV7 i7 i7', 8, 4),
      S('Break', 'i7 i7 IV7 IV7', 4, 1),
      S('Chorus', 'bIIImaj7 IV7 i7 i7 bIIImaj7 IV7 i7 i7', 8, 5),
    ], { tempo: 118 }) },
  { id: 'house', name: 'Deep House', desc: 'F minor, 122 bpm. Minor ninths, offbeat bass, a long drop',
    make: () => song('Untitled', 'F', 'minor', 'house', '4/4', [
      S('Intro', 'i9 i9 iv9 iv9', 4, 2),
      S('Groove', 'i9 iv9 i9 iv9 bVImaj7 bVII7 i9 i9', 8, 3),
      S('Break', 'bVImaj7 bVImaj7 bVII7 bVII7', 4, 1),
      S('Drop', 'i9 iv9 i9 iv9 bVImaj7 bVII7 i9 i9', 8, 5),
    ], { tempo: 122 }) },
  { id: 'afrobeat', name: 'Afrobeat', desc: 'E dorian, 108 bpm. Two-chord vamp, horn-section B, organ',
    make: () => song('Untitled', 'E', 'dorian', 'afrobeat', '4/4', [
      S('Vamp', 'i7 IV7 i7 IV7', 4, 2),
      S('A', 'i7 IV7 i7 IV7 i7 IV7 i7 IV7', 8, 3),
      S('B', 'bVII bVII IV IV bVII bVII IV7 IV7', 8, 4),
      S('Break', 'i7 i7 i7 i7', 4, 2),
      S('A', 'i7 IV7 i7 IV7 i7 IV7 i7 IV7', 8, 5),
    ], { tempo: 108 }) },
  { id: 'samba', name: 'Samba', desc: 'D major, 100 bpm. Nylon comping over a surdo pulse',
    make: () => song('Untitled', 'D', 'major', 'samba', '4/4', [
      S('A', 'Imaj7 VI7 ii7 V7 Imaj7 VI7 ii7 V7', 8, 3),
      S('B', 'IVmaj7 iv7 iii7 VI7 ii7 V7 Imaj7 Imaj7', 8, 4),
      S('A', 'Imaj7 VI7 ii7 V7 Imaj7 VI7 ii7 V7', 8, 4),
      S('B', 'IVmaj7 iv7 iii7 VI7 ii7 V7 Imaj7 Imaj7', 8, 5),
    ], { tempo: 100 }) },
  { id: 'salsa', name: 'Salsa', desc: 'C major, 96 bpm (two-feel). Clave, tumbao and a piano montuno',
    make: () => song('Untitled', 'C', 'major', 'salsa', '4/4', [
      S('Intro', 'I IV V IV', 4, 2),
      S('Montuno', 'I IV V IV I IV V IV', 8, 3),
      S('Coro', 'ii7 V7 I I ii7 V7 I I', 8, 4),
      S('Mambo', 'I IV V IV I IV V IV', 8, 5),
    ], { tempo: 96 }) },
  { id: 'cumbia', name: 'Cumbia', desc: 'A minor, 92 bpm. Güiro, organ and a rolling bass',
    make: () => song('Untitled', 'A', 'minor', 'cumbia', '4/4', [
      S('Intro', 'i i V V', 4, 2),
      S('Verse', 'i iv V i i iv V i', 8, 3),
      S('Chorus', 'bVII bIII V i bVII bIII V i', 8, 4),
      S('Verse', 'i iv V i i iv V i', 8, 4),
    ], { tempo: 92 }) },
  { id: 'rumba', name: 'Rumba Flamenca', desc: 'A minor, 112 bpm. Andalusian cadence, palmas, nylon',
    make: () => song('Untitled', 'A', 'minor', 'rumba', '4/4', [
      S('Verse', 'i bVII bVI V i bVII bVI V', 8, 3),
      S('Chorus', 'iv i V i iv i bVI V', 8, 4),
      S('Falseta', 'i bVII bVI V', 4, 2),
      S('Chorus', 'iv i V i iv i bVI V', 8, 5),
    ], { tempo: 112 }) },
  { id: 'synthwave', name: 'Synthwave', desc: 'A minor, 100 bpm. Night-drive pads, an eighth-note bass and a pulse arpeggio',
    make: () => song('Untitled', 'A', 'minor', 'synthwave', '4/4', [
      S('Intro', 'i bVI bIII bVII', 4, 2),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII bIII V', 8, 4),
      S('Outro', 'i bVI bIII bVII', 4, 2),
    ], { tempo: 100 }) },
  { id: 'boombap', name: 'Boom Bap', desc: 'C minor, 88 bpm. Swung drums, Rhodes, a hook that lifts',
    make: () => song('Untitled', 'C', 'minor', 'hiphop', '4/4', [
      S('Intro', 'i7 bVImaj7 iv7 V7', 4, 2),
      S('Verse', 'i7 bVImaj7 iv7 V7 i7 bVImaj7 iv7 V7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 iv7 V7', 8, 4),
      S('Verse', 'i7 bVImaj7 iv7 V7 i7 bVImaj7 iv7 V7', 8, 3),
    ], { tempo: 88 }) },
  { id: 'trap', name: 'Trap', desc: 'F♯ minor, 140 bpm. Half-time snare, 808s, dark pads',
    make: () => song('Untitled', 'F♯', 'minor', 'trap', '4/4', [
      S('Intro', 'i i bVI bVI', 4, 2),
      S('Verse', 'i i bVI V i i bVI V', 8, 3),
      S('Hook', 'bVI bVII i i bVI bVII i i', 8, 4),
      S('Verse', 'i i bVI V i i bVI V', 8, 3),
      S('Hook', 'bVI bVII i i bVI bVII i i', 8, 5),
    ], { tempo: 140 }) },
  { id: 'ska', name: 'Ska', desc: 'B♭ major, 160 bpm. Offbeat skank and walking bass',
    make: () => song('Untitled', 'B♭', 'major', 'ska', '4/4', [
      S('Verse', 'I vi ii V I vi ii V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
      S('Verse', 'I vi ii V I vi ii V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 5),
    ], { tempo: 160 }) },
  { id: 'reggaeton', name: 'Reggaeton', desc: 'B minor, 95 bpm. Dembow riddim under a minor loop',
    make: () => song('Untitled', 'B', 'minor', 'dembow', '4/4', [
      S('Intro', 'i bVI bIII bVII', 4, 2),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Coro', 'bVI bVII i i bVI bVII i i', 8, 4),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 4),
    ], { tempo: 95 }) },
  { id: 'celtic', name: 'Celtic Jig', desc: 'D mixolydian, 112 bpm in 6/8. A and B parts, twice round',
    make: () => song('Untitled', 'D', 'mixolydian', 'celtic', '6/8', [
      S('A', 'I I bVII bVII I I bVII I', 8, 3),
      S('B', 'I IV I bVII I IV bVII I', 8, 4),
      S('A', 'I I bVII bVII I I bVII I', 8, 4),
      S('B', 'I IV I bVII I IV bVII I', 8, 5),
    ], { tempo: 112 }) },
  { id: 'prog78', name: 'Seven-Eight Prog', desc: 'E minor, 7/8 at 120. Short-short-long riffing and a big chorus',
    make: () => song('Untitled', 'E', 'minor', 'prog', '7/8', [
      S('Riff', 'i i bVI bVII', 4, 3),
      S('Verse', 'i bVI bIII bVII i bVI bIII V', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII V V', 8, 4),
      S('Riff', 'i i bVI bVII', 4, 5),
    ], { tempo: 120 }) },
  { id: 'fivefour', name: 'Five-Four Groove', desc: 'D dorian, 5/4 at 116. A three-plus-two vamp to solo over',
    make: () => song('Untitled', 'D', 'dorian', 'funk', '5/4', [
      S('A', 'i7 IV7 i7 IV7', 4, 3),
      S('B', 'bIIImaj7 IV7 v7 i7', 4, 4),
      S('Solos', 'i7 IV7 i7 IV7 bIIImaj7 IV7 v7 i7', 8, 4),
      S('A', 'i7 IV7 i7 IV7', 4, 3),
    ], { tempo: 116 }) },
  { id: 'sevenfour', name: 'Seven-Four Blues', desc: 'A minor, 7/4 at 112. A minor blues that never quite lands',
    make: () => song('Untitled', 'A', 'minor', 'rock', '7/4', [
      S('Head', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 3),
      S('Solos', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 4),
      S('Head', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 3),
    ], { tempo: 112 }) },
  { id: 'nineeight', name: 'Nine-Eight Dance', desc: 'D phrygian dominant, 9/8 at 110. A Turkish nine, two-two-two-three',
    make: () => song('Untitled', 'D', 'phrygianDominant', 'rumba', '9/8', [
      S('A', 'I bII I bII iv bII I I', 8, 3),
      S('B', 'iv iv I I bVII bII I I', 8, 4),
      S('A', 'I bII I bII iv bII I I', 8, 5),
    ], { tempo: 110 }) },
  { id: 'math58', name: 'Math Rock 5/8', desc: 'A major, 5/8 at 140. Bright sevenths in a three-plus-two',
    make: () => song('Untitled', 'A', 'major', 'indie', '5/8', [
      S('A', 'Imaj7 IVmaj7 vi7 V', 4, 3),
      S('B', 'IVmaj7 V iii7 vi7', 4, 4),
      S('A', 'Imaj7 IVmaj7 vi7 V', 4, 4),
      S('Outro', 'IVmaj7 V Imaj7 Imaj7', 4, 3),
    ], { tempo: 140 }) },
  { id: 'eleven8', name: 'Eleven-Eight', desc: 'E minor, 11/8 at 132. Three threes and a two',
    make: () => song('Untitled', 'E', 'minor', 'prog', '11/8', [
      S('A', 'i bVII bVI bVII', 4, 3),
      S('B', 'iv bVI bVII i', 4, 4),
      S('A', 'i bVII bVI V', 4, 5),
    ], { tempo: 132 }) },
  { id: 'folkwaltz', name: 'Folk Waltz', desc: 'G major, 96 bpm in 3/4. Fingerpicked and gentle',
    make: () => song('Untitled', 'G', 'major', 'folk', '3/4', [
      S('Verse', 'I IV I V I IV V I', 8, 2),
      S('Chorus', 'IV I V I IV I V I', 8, 3),
      S('Verse', 'I IV I V I IV V I', 8, 3),
      S('Chorus', 'IV I V I IV I V I', 8, 4),
    ], { tempo: 96 }) },
);
// the family each preset belongs to, for the preset shelf
const TEMPLATE_GENRE = {
  folk: 'Folk & Country', pop: 'Pop & Indie', ballad: 'Pop & Indie', soul68: 'Soul, Funk & Gospel', neosoul: 'Soul, Funk & Gospel', americana: 'Folk & Country',
  motown: 'Soul, Funk & Gospel', altrock: 'Rock, Punk & Prog', blues: 'Jazz & Blues', funk: 'Soul, Funk & Gospel', reggae: 'Reggae & Caribbean', bossa: 'Latin & Brazilian',
  lofi: 'Electronic & Dance', metal: 'Metal', jazzstd: 'Jazz & Blues', jazzwaltz: 'Jazz & Blues', gospel: 'Soul, Funk & Gospel', slowblues: 'Jazz & Blues',
  twostep: 'Folk & Country', poppunk: 'Rock, Punk & Prog', disco: 'Electronic & Dance', house: 'Electronic & Dance', afrobeat: 'World', samba: 'Latin & Brazilian',
  salsa: 'Latin & Brazilian', cumbia: 'Latin & Brazilian', rumba: 'Latin & Brazilian', synthwave: 'Electronic & Dance', boombap: 'Electronic & Dance',
  trap: 'Electronic & Dance', ska: 'Reggae & Caribbean', reggaeton: 'Reggae & Caribbean', celtic: 'World', prog78: 'Odd time', fivefour: 'Odd time',
  sevenfour: 'Odd time', nineeight: 'Odd time', math58: 'Odd time', eleven8: 'Odd time', folkwaltz: 'Folk & Country',
};
// ── heavy library v1 (1 Dec 2026): ten heavy and progressive tracks ──
Object.assign(TEMPLATE_GENRE, { thrash: 'Metal', nwobhm: 'Metal', powermetal: 'Metal', doom: 'Metal', stoner: 'Rock, Punk & Prog',
  deathmetal: 'Metal', blackmetal: 'Metal', djent: 'Metal', hardcore: 'Rock, Punk & Prog', symphprog: 'Rock, Punk & Prog' });
TEMPLATES.push(
  { id: 'thrash', name: 'Thrash Metal', desc: 'E minor, 184 bpm. A downpicked riff, a skank-beat verse and a half-time mosh part',
    make: () => song('Untitled', 'E', 'minor', 'thrash', '4/4', [
      S('Intro', 'i5 i5 i5 i5,bII5', 4, 2),
      S('Riff', 'i5,bII5 i5 i5,bII5 bV5 i5,bII5 i5 bIII5,bII5 i5', 8, 4),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bV5', 8, 3),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 bII5 bII5', 8, 5),
      S('Mosh', 'i5 i5,bIII5 i5 bII5', 4, 2),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
    ], { tempo: 184 }) },
  { id: 'nwobhm', name: 'Classic Metal Gallop', desc: 'E minor, 160 bpm. Galloping verses and a chorus that lifts to the relative major',
    make: () => song('Untitled', 'E', 'minor', 'nwobhm', '4/4', [
      S('Intro', 'i5 bVI5 bVII5 i5', 4, 3),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Pre-chorus', 'iv iv V V', 4, 4),
      S('Chorus', 'bIII bVII i bVI bIII bVII i i', 8, 5),
      S('Solo', 'i5 bVII5 bVI5 bVII5 i5 bVII5 bVI5 V', 8, 4),
      S('Chorus', 'bIII bVII i bVI bVI bVII i i', 8, 5),
    ], { tempo: 160 }) },
  { id: 'powermetal', name: 'Power Metal', desc: 'D minor, 168 bpm. Double kick throughout and a circle-of-fifths solo',
    make: () => song('Untitled', 'D', 'minor', 'powermetal', '4/4', [
      S('Intro', 'i bVI bVII i', 4, 3),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Pre-chorus', 'iv iv V V', 4, 4),
      S('Chorus', 'bIII bVII i bVI bIII bVII V V', 8, 5),
      S('Solo', 'i iv bVII bIII bVI ii° V V', 8, 4),
      S('Chorus', 'bIII bVII i bVI bVI bVII i i', 8, 5),
    ], { tempo: 168 }) },
  { id: 'doom', name: 'Doom', desc: 'D Phrygian, 66 bpm. One riff, played slowly enough to hear every string',
    make: () => song('Untitled', 'D', 'phrygian', 'doom', '4/4', [
      S('Dirge', 'i5 i5 bIII5 bII5', 4, 2),
      S('Riff', 'i5 bIII5 bII5 i5 i5 bIII5 bV5 bV5', 8, 3),
      S('Lift', 'bVI5 bVI5 bVII5 bVII5 i5 i5 i5 bII5', 8, 5),
      S('Riff', 'i5 bIII5 bII5 i5 i5 bIII5 bII5 i5', 8, 3),
      S('Dirge', 'i5 i5 bIII5 bII5', 4, 1),
    ], { tempo: 66 }) },
  { id: 'stoner', name: 'Stoner Rock', desc: 'E Dorian, 104 bpm. A blues-scale riff, a swung verse and room to jam',
    make: () => song('Untitled', 'E', 'dorian', 'stoner', '4/4', [
      S('Riff', 'i5 bIII5,IV5 i5 bIII5,bV5', 4, 3),
      S('Verse', 'i5 i5 bVII5 IV5 i5 i5 bVII5 IV5', 8, 3),
      S('Chorus', 'bVII5 IV5 i5 i5 bVII5 IV5 bIII5 bIII5', 8, 5),
      S('Jam', 'i7 IV7 i7 IV7 i7 IV7 bVII bVII', 8, 4),
      S('Riff', 'i5 bIII5,IV5 i5 bIII5,bV5', 4, 3),
    ], { tempo: 104 }) },
  { id: 'deathmetal', name: 'Death Metal', desc: 'E Phrygian, 190 bpm. Blast beats, a tremolo-picked verse and a half-time groove',
    make: () => song('Untitled', 'E', 'phrygian', 'death', '4/4', [
      S('Blast', 'i5,bII5 i5,bV5 i5,bII5 bIII5,III5', 4, 5),
      S('Verse', 'i5 i5 bII5 bII5 i5 i5 bV5 IV5', 8, 4),
      S('Groove', 'i5 i5,bIII5 i5 bII5', 4, 2),
      S('Blast', 'i5,bII5 i5,bV5 i5,bII5 bIII5,III5', 4, 5),
      S('Verse', 'i5 i5 bII5 bII5 i5 i5 bV5 bII5', 8, 4),
    ], { tempo: 190 }) },
  { id: 'blackmetal', name: 'Black Metal', desc: 'A minor, 150 bpm. Tremolo-strummed minor chords over blast beats, then a march',
    make: () => song('Untitled', 'A', 'minor', 'blackmetal', '4/4', [
      S('Intro', 'i bvi i bvi', 4, 2, { mute: { drums: true } }),
      S('Blast', 'i bVI bIII v i bVI bIII v', 8, 5),
      S('March', 'i i bvi bvi iv iv i i', 8, 3),
      S('Blast', 'i bVI bIII v i bVI bvi bvi', 8, 5),
      S('Outro', 'i bvi i bvi', 4, 1),
    ], { tempo: 150 }) },
  { id: 'djent', name: 'Djent', desc: 'E Phrygian, 120 bpm. Low syncopated chugs, a wide chorus and a breakdown',
    make: () => song('Untitled', 'E', 'phrygian', 'djent', '4/4', [
      S('Riff', 'i5 i5 i5,bII5 bVII5,bII5', 4, 3),
      S('Verse', 'i5 i5 i5 bII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII bIII bIII', 8, 5),
      S('Breakdown', 'i5 i5 i5 bII5,bV5', 4, 2),
      S('Chorus', 'bVI bVII i i bVI bVII i i', 8, 5),
    ], { tempo: 120 }) },
  { id: 'hardcore', name: 'Hardcore Punk', desc: 'E minor, 188 bpm. D-beat verses and a half-time part for the pit',
    make: () => song('Untitled', 'E', 'minor', 'hardcore', '4/4', [
      S('Intro', 'i5 bIII5 i5 bVII5', 4, 3),
      S('Verse', 'i5 bIII5 i5 bVII5 i5 bIII5 bVI5 bVII5', 8, 4),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
      S('Half-time', 'i5 i5 bII5 bII5', 4, 2),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
    ], { tempo: 188 }) },
  { id: 'symphprog', name: 'Symphonic Prog', desc: 'D Mixolydian, 104 bpm. Organ and strings, a pedal-point overture, borrowed chords in the bridge',
    make: () => song('Untitled', 'D', 'mixolydian', 'prog70s', '4/4', [
      S('Overture', 'I bVII/1 IV/1 I', 4, 2, { mute: { drums: true } }),
      S('Verse', 'I bVII IV I I bVII bVI bVII', 8, 3),
      S('Bridge', 'bIII bVII IV I bIII bVII bVI V', 8, 4),
      S('Theme', 'IV V I I IV V vi vi', 8, 5),
      S('Coda', 'I bVI bVII I', 4, 3),
    ], { tempo: 104 }) },
);
// ── library commission (28 Nov 2026): three idioms the shelf was missing ──
TEMPLATES.push(
  { id: 'mbaqanga', name: 'Mbaqanga', desc: 'C major, 120 bpm. The marabi cycle that never stops turning, interlocking guitar and organ',
    make: () => song('Untitled', 'C', 'major', 'afrobeat', '4/4', [
      S('Intro', 'I IV I/5 V', 4, 2, { mute: { drums: true } }),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 3),
      S('Lift', 'IV IV I/5 I/5 V V I I', 8, 4),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 4),
      S('Break', 'I IV I/5 V', 4, 2),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 5),
    ], { tempo: 120 }) },
  { id: 'ground', name: 'Divisions on a Ground', desc: 'D minor, 96 bpm. The passamezzo antico four times over, each round busier: improvise your own divisions on it',
    make: () => song('Untitled', 'D', 'minor', 'folk', '4/4', [
      S('Ground', 'i bVII i V bIII bVII i,V i', 8, 1, { mute: { drums: true } }),
      S('Division 1', 'i bVII i V bIII bVII i,V i', 8, 2, { mute: { drums: true } }),
      S('Division 2', 'i bVII i V bIII bVII i,V i', 8, 3, { mute: { drums: true } }),
      S('Division 3', 'i bVII i V bIII bVII i,V i', 8, 4, { mute: { drums: true } }),
    ], { tempo: 96, keysVoice: 'strings', keysPart: 'pad' }) },
  { id: 'birdblues', name: 'Bebop Blues', desc: 'F major, 160 bpm. The Bird blues: head, two solo choruses, head',
    make: () => song('Untitled', 'F', 'major', 'jazz', '4/4', [
      S('Head', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
      S('Solo 1', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
      S('Solo 2', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 4),
      S('Head', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
    ], { tempo: 160 }) },
);
Object.assign(TEMPLATE_GENRE, { mbaqanga: 'World', ground: 'Folk & Country', birdblues: 'Jazz & Blues' });
// ── synth engine v1 (29 Nov 2026): a starting point for each synth style, written the way those records were ──
TEMPLATES.push(
  { id: 'synthpop', name: 'Synth-pop', desc: 'D major, 118 bpm. Verses on vi–IV–I–V, a chorus that lifts, a square lead answering every line',
    make: () => song('Untitled', 'D', 'major', 'synthpop', '4/4', [
      S('Intro', 'vi IV I V', 4, 2),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Pre-chorus', 'ii7 IV Vsus4 V', 4, 3),
      S('Chorus', 'I V vi IV I V IV V', 8, 4),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Chorus', 'I V vi IV I V IV V', 8, 5),
      S('Outro', 'vi IV I I', 4, 2),
    ], { tempo: 118 }) },
  { id: 'italo', name: 'Italo Disco', desc: 'A minor, 120 bpm. An octave bass under a loop that never resolves, then the circle of fifths',
    make: () => song('Untitled', 'A', 'minor', 'italo', '4/4', [
      S('Intro', 'i bVI bVII i', 4, 2, { mute: { synth: true } }),
      S('Verse', 'i bVI bVII i i bVI bVII V', 8, 3),
      S('Chorus', 'i iv bVII bIII bVI iiø7 V7 i', 8, 4),
      S('Verse', 'i bVI bVII i i bVI bVII V', 8, 3),
      S('Chorus', 'i iv bVII bIII bVI iiø7 V7 i', 8, 5),
    ], { tempo: 120 }) },
  { id: 'citypop', name: 'City Pop', desc: 'E major, 104 bpm. The royal road in major sevenths: slap bass, FM keys, a mallet line between the phrases',
    make: () => song('Untitled', 'E', 'major', 'citypop', '4/4', [
      S('Intro', 'IVmaj7 III7 vi7 v7,I7', 4, 2),
      S('Verse', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 vi7', 8, 3),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 Imaj7 Imaj7', 8, 4),
      S('Verse', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 vi7', 8, 3),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 Imaj7 Imaj7', 8, 5),
    ], { tempo: 104 }) },
  { id: 'gfunk', name: 'G-funk', desc: 'E dorian, 92 bpm. A minor-seventh bounce, a bass that slides, a high sine lead that answers',
    make: () => song('Untitled', 'E', 'dorian', 'gfunk', '4/4', [
      S('Intro', 'i7 i7 IV7 IV7', 4, 2),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVII7 bVII7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 i7 IV7', 8, 4),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVII7 bVII7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 i7 IV7', 8, 4),
    ], { tempo: 92 }) },
  { id: 'trance', name: 'Trance', desc: 'A minor, 138 bpm. The breakdown is the point: pads alone, then the arp, then the kick comes back',
    make: () => song('Untitled', 'A', 'minor', 'trance', '4/4', [
      S('Intro', 'i i bVI bVI i i bVI bVI', 8, 2, { mute: { synth: true } }),
      S('Build', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Breakdown', 'bVI bVII i i bVI bVII bIII bIII', 8, 1, { mute: { drums: true, bass: true } }),
      S('Rise', 'bVI bVII i i', 4, 3, { mute: { bass: true } }),
      S('Drop', 'i bVI bIII bVII i bVI bIII bVII', 8, 5),
    ], { tempo: 138 }) },
  { id: 'acidhouse', name: 'Acid House', desc: 'C minor, 124 bpm. Mostly one chord: the bass line does everything, slides and all',
    make: () => song('Untitled', 'C', 'minor', 'acid', '4/4', [
      S('Intro', 'i i i i', 4, 2, { mute: { synth: true } }),
      S('Jack', 'i i i i i i i i', 8, 3),
      S('Squelch', 'i i iv iv i i bVII bVII', 8, 4),
      S('Break', 'i i i i', 4, 1, { mute: { drums: true } }),
      S('Jack', 'i i i i i i iv iv', 8, 5),
    ], { tempo: 124 }) },
  { id: 'chiptune', name: 'Chiptune', desc: 'C major, 150 bpm. A stage theme: a square-wave tune over a pulse arpeggio and a triangle bass',
    make: () => song('Untitled', 'C', 'major', 'chiptune', '4/4', [
      S('Intro', 'I V vi IV', 4, 2),
      S('A', 'I V vi IV I V IV V', 8, 3),
      S('B', 'vi IV I V vi IV bVII V', 8, 4),
      S('A', 'I V vi IV I V IV V', 8, 4),
      S('Ending', 'IV V I I', 4, 5),
    ], { tempo: 150 }) },
  { id: 'electropop', name: 'Electropop', desc: 'G major, 120 bpm. A sub bass, chords that pump with the kick, a drop that goes four on the floor',
    make: () => song('Untitled', 'G', 'major', 'electropop', '4/4', [
      S('Intro', 'IV V vi vi', 4, 2),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Pre-chorus', 'IV IV V V', 4, 3),
      S('Drop', 'vi IV I V vi IV I V', 8, 5),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Drop', 'vi IV I V vi IV I V', 8, 5),
    ], { tempo: 120 }) },
);
Object.assign(TEMPLATE_GENRE, { synthpop: 'Pop & Indie', italo: 'Electronic & Dance', citypop: 'Pop & Indie', gfunk: 'Electronic & Dance', trance: 'Electronic & Dance', acidhouse: 'Electronic & Dance', chiptune: 'Electronic & Dance', electropop: 'Pop & Indie' });

for (const t of TEMPLATES) t.genre = TEMPLATE_GENRE[t.id] || 'Pop & Indie';

return { rn, PROGRESSIONS, newId, fillBars, section, defaultBand, TEMPLATES, song, blankSong, normalizeSong, TEMPLATE_GENRE };
})();
__mods["progressions"] = (() => {
// The progression library: what bands actually play, from the four-chord workhorses to the
// genuinely strange. Written in Roman numerals (see rn() in songs.js), so every entry works in any key.
//   rarity  common: the backbone of a genre · interesting: a known move with a twist · exotic: rare colours
//   mode    the key it lives in (sets the song's key mode when you use it)
//   scale   optional: the scale players reach for over the whole thing (the jam view's "Key" lens)
//   style   the band style that suits it; tempo in bpm
//   name    catalogue title. The compact startup list falls back to numerals until hydration.
//   aka     optional: other names and well-known places it is heard, for search
// Edition 2 (library commission, 28 Nov 2026): duplicates merged (old ids still resolve through ALIASES),
// styles matched to the band's newer genre styles, forms corrected, and the historic grounds, marabi
// cycle, Bird blues and Lady Bird turnaround added. Every entry is a harmonic idiom, not a copy of a song;
// titles in `aka` are there so people can find a sound they already know.
const { rn } = __mods["songs"];
const GENRES = ['Pop', 'Rock', 'Metal', 'Prog', 'Punk & Indie', 'Blues', 'Jazz', 'Soul & R&B', 'Funk', 'Gospel', 'Folk & Country', 'Latin', 'Flamenco', 'Reggae & Caribbean', 'African', 'Balkan & Middle East', 'Electronic', 'Lo-fi & Hip-hop', 'Film & Game', 'Classical & Early', 'J-pop & Anime'];
const RARITY = { common: 'Common', interesting: 'Interesting', exotic: 'Exotic' };

const P = (id, roman, mode, rarity, genres, mood, why, style, tempo, extra = {}) => ({ id, roman, mode, rarity, genres, mood, why, style, tempo, ...extra });

// L0b-L2 (Conv 06): full 169-progression catalogue lives in dev/src/band/progressions.json -> band-catalogue.json
// (lazy-loaded on first tap / Jam library open). This compact 33-row seed preserves synchronous pilot, loop,
// Call & Answer, and non-4/4 parity while cutting ~26 KB from first-load index.html.
const LIB = [
  P('axis', 'I V vi IV', 'major', 'common', ["Pop","Rock","Punk & Indie","Electronic"], 'Uplifting', '', 'pop', 112, {"aka":["four chords","pop punk","let it be"]}),
  P('blues12', 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 'major', 'common', ["Blues","Rock","Jazz"], 'Gritty', '', 'shuffle', 96, {"scale":"blues","name":"Twelve-bar blues","aka":["12 bar","shuffle"]}),
  P('mixorock', 'I bVII IV I', 'major', 'common', ["Rock","Folk & Country","Pop"], 'Swagger', '', 'rock', 126, {"scale":"mixolydian","aka":["double plagal","hey jude coda","mixolydian"]}),
  P('epic', 'i bVI bIII bVII', 'minor', 'common', ["Rock","Film & Game","Electronic","Pop","Latin"], 'Epic', '', 'rock', 120, {"aka":["aeolian","reggaeton","synthwave","night drive"]}),
  P('andalusian', 'i bVII bVI V', 'minor', 'common', ["Flamenco","Rock","Latin","Classical & Early"], 'Dramatic', '', 'rumba', 112, {"scale":"harmonicMinor","aka":["hit the road jack","flamenco","phrygian cadence"]}),
  P('dorianvamp', 'i7 IV7', 'dorian', 'common', ["Funk","Rock","Soul & R&B","Latin","African"], 'Cool groove', '', 'funk', 100, {"scale":"dorian","aka":["oye como va","afrobeat vamp","dorian"]}),
  P('iiVI', 'ii7 V7 Imaj7 Imaj7', 'major', 'common', ["Jazz","Soul & R&B","Latin"], 'Sophisticated', '', 'jazz', 132, {"aka":["two five one","ii v i","guide tones"]}),
  P('doowop', 'I vi IV V', 'major', 'common', ["Pop","Soul & R&B"], 'Nostalgic', '', 'motown', 118, {"aka":["50s progression","stand by me","ice cream changes"]}),
  P('lushpair', 'Imaj7 IVmaj7', 'major', 'common', ["Lo-fi & Hip-hop","Soul & R&B","Pop"], 'Dreamy', '', 'lofi', 78),
  P('royal', 'IVmaj7 V7 iii7 vi7', 'major', 'common', ["J-pop & Anime","Pop","Soul & R&B"], 'Yearning', '', 'pop', 104, {"aka":["royal road","odo shinko","anime"]}),
  P('minorblues', 'i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7', 'minor', 'common', ["Blues","Jazz","Rock"], 'Brooding', '', 'shuffle', 84, {"scale":"minPent","name":"Minor twelve-bar blues"}),
  P('sensitive', 'vi IV I V', 'major', 'common', ["Pop","Rock","Punk & Indie","Electronic"], 'Bittersweet', '', 'pop', 104, {"aka":["sensitive female","kpop","edm"]}),
  P('pachelbel', 'I V vi iii IV I IV V', 'major', 'common', ["Classical & Early","Pop"], 'Graceful', '', 'ballad', 70, {"name":"Pachelbel's Canon","aka":["canon in d","pachelbel"]}),
  P('cadence', 'I IV V I', 'major', 'common', ["Folk & Country","Gospel","Classical & Early"], 'Resolved', '', 'folk', 100),
  P('slow128', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 'major', 'common', ["Blues"], 'Aching', '', 'slowblues', 60, {"meter":"12/8","scale":"blues","name":"Slow twelve-bar in 12/8"}),
  P('aeolianvamp', 'i bVII bVI bVII', 'minor', 'common', ["Rock","Electronic","Film & Game"], 'Brooding drive', '', 'indie', 118, {"aka":["all along the watchtower","synthwave"]}),
  P('heavy', 'i5 bVI5 bVII5 i5', 'minor', 'common', ["Metal","Rock"], 'Heavy', '', 'metal', 150, {"scale":"minPent"}),
  P('onechord', 'I9 I9 I9 I9', 'mixolydian', 'common', ["Funk","Soul & R&B"], 'Hypnotic', '', 'funk', 104, {"scale":"mixolydian","aka":["e9 vamp","one chord","james brown"]}),
  P('autumn', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 'major', 'common', ["Jazz","Latin"], 'Melancholy, flowing', '', 'jazz', 126, {"name":"Major and minor ii–V–Is","aka":["autumn leaves","circle"]}),
  P('bossa', 'Imaj7 II7 ii7 V7', 'major', 'common', ["Latin","Jazz"], 'Breezy', '', 'bossa', 132, {"aka":["bossa nova"]}),
  P('reggae', 'I IV V IV', 'major', 'common', ["Reggae & Caribbean"], 'Laid back', '', 'reggae', 76, {"name":"I – IV – V – IV, one drop"}),
  P('jazzwaltzlib', 'Imaj7 vi7 ii7 V7', 'major', 'common', ["Jazz"], 'Lilting', '', 'jazzwaltz', 132, {"meter":"3/4","name":"I – vi – ii – V in 3/4"}),
  P('creep', 'I III IV iv', 'major', 'interesting', ["Rock","Punk & Indie","Pop"], 'Haunted', '', 'indie', 92, {"aka":["creep"]}),
  P('lydian', 'I II', 'lydian', 'interesting', ["Film & Game","Pop","Rock","Prog"], 'Wonder', '', 'indie', 100, {"scale":"lydian"}),
  P('tritonesub', 'ii7 bII7 Imaj7 Imaj7', 'major', 'interesting', ["Jazz","Latin","Soul & R&B"], 'Slinky', '', 'jazz', 132, {"aka":["tritone substitution"]}),
  P('backdoor', 'iv7 bVII7 Imaj7 Imaj7', 'major', 'interesting', ["Jazz","Soul & R&B","Pop"], 'Warm surprise', '', 'motown', 104, {"aka":["backdoor two five"]}),
  P('folia', 'i V i bVII bIII bVII i V', 'harmonicMinor', 'interesting', ["Classical & Early","Flamenco"], 'Courtly', '', 'ballad', 96, {"meter":"3/4","name":"La Folia","aka":["folia","sarabande","baroque"]}),
  P('romanesca', 'bIII bVII i V bIII bVII i,V i', 'harmonicMinor', 'interesting', ["Classical & Early","Folk & Country"], 'Wistful, ancient', '', 'folk', 96, {"meter":"3/4","name":"Romanesca","aka":["greensleeves","renaissance","ground"]}),
  P('sevenrock', 'i bVI bIII bVII', 'minor', 'interesting', ["Rock","Metal"], 'Lopsided, driving', '', 'prog', 120, {"meter":"7/8","name":"i – ♭VI – ♭III – ♭VII in 7/8"}),
  P('fivedorian', 'i7 IV7 i7 IV7', 'dorian', 'interesting', ["Jazz","Funk","Prog"], 'Loping', '', 'funk', 116, {"meter":"5/4","scale":"dorian","name":"Dorian vamp in 5/4"}),
  P('karsilama', 'I bII I bII', 'phrygianDominant', 'exotic', ["Balkan & Middle East"], 'Spiralling', '', 'folk', 110, {"meter":"9/8","scale":"phrygianDom","name":"I – ♭II in 9/8, karşılama","aka":["karsilama","turkish","hijaz"]}),
  P('balkan', 'i iv V i', 'harmonicMinor', 'exotic', ["Balkan & Middle East","Folk & Country"], 'Wild, dancing', '', 'folk', 140, {"meter":"7/8","name":"i – iv – V – i in 7/8","aka":["ruchenitsa","bulgarian","balkan"]}),
  P('sevenriff', 'i5 i5 bVII5 bVI5', 'minor', 'interesting', ["Prog","Metal","Rock"], 'Lopsided', '', 'prog', 132, {"meter":"7/8","scale":"aeolian","name":"Seven-eight minor riff"}),
];

// Earlier editions had the same chords filed more than once. Their ids still open the entry that replaced them,
// so saved jams, the Jam shelf and Call and answer keep working.
const ALIASES = {
  punk: 'axis', kpop: 'sensitive', anime: 'royal', ivi: 'lift',
  mixovamp: 'mixorock', celtic: 'celticmix', dorianjam: 'dorianvamp', afrovamp: 'dorianvamp',
  punkfast: 'threechord', montuno: 'salsamontuno', bolero: 'minorcadence', countrybasic: 'twostep',
  synthmin: 'epic', reggaetonloop: 'epic', synthwave: 'aeolianvamp', houseninths: 'house',
  minoriiVi: 'minoriiv', phrygianvamp: 'phrygianmetal', rhythmA: 'rhythm', chromaticmed: 'mediantshift',
};

const toEntry = (p) => ({ ...p, bars: rn(p.roman), name: p.name || p.roman.replace(/,/g, ' ').split(/\s+/).join(' – ').replace(/b/g, '♭').replace(/#/g, '♯') });
const PROGRESSIONS_LIB = LIB.filter((p) => !p.hidden).map(toEntry);
// Desktop discovery and legacy lookup are separate. Old lib: links, saved
// songs and the full catalogue can still resolve after the picker changes.
const desktop = window.location?.hostname === '127.0.0.1' &&
  new URLSearchParams(window.location.search).get('desktop') === '1' &&
  !new URLSearchParams(window.location.search).has('phone');
const sessions = desktop ? [
  { id:'quickchange', name:'Texas Shuffle', track:'v2:blues-shuffle', aka:['quick change','12 bar'],
    roman:'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', mood:'Restless', tempo:114,
    why:'Move to IV7 in bar two. Its third sits a half step below the seventh of I7.' },
  { id:'longv', name:'Long V Blues', track:'v2:long-v-blues', aka:['slow change','12 bar'],
    roman:'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 V7 I7 V7', mood:'Laid back', tempo:96,
    why:'Stay on I7 for four bars. Hold V7 through bars nine and ten, then land on I7.' },
].map(p=>toEntry({mode:'major', rarity:'common', genres:['Blues'], style:'shuffle', ...p})) : null;
const byId = new Map(PROGRESSIONS_LIB.map((p) => [p.id, p]));
const progById = (id) => sessions?.find(p => p.id === id) || byId.get(id) || byId.get(ALIASES[id]) || null;

/** Hydrate full catalogue JSON (band-catalogue.json) in-place, preserving canonical order and existing references. */
function hydrateCatalogue(cat) {
  if (!cat || !Array.isArray(cat.progressions)) return PROGRESSIONS_LIB.length;
  if (cat.aliases) Object.assign(ALIASES, cat.aliases);
  if (Array.isArray(cat.genres) && cat.genres.length && !GENRES.length) GENRES.push(...cat.genres);
  const ordered = [];
  for (const raw of cat.progressions) {
    if (!raw || raw.hidden) continue;
    let entry = byId.get(raw.id);
    if (!entry) {
      entry = toEntry(raw);
      byId.set(entry.id, entry);
    } else {
      // The initial rows are already referenced by Jam before the full catalogue arrives.
      entry.name = raw.name || entry.name;
      entry.countVariant = raw.countVariant;
      if (!entry.why && raw.why) entry.why = raw.why;
    }
    ordered.push(entry);
  }
  PROGRESSIONS_LIB.length = 0;
  for (const e of ordered) PROGRESSIONS_LIB.push(e);
  return PROGRESSIONS_LIB.length;
}

/** Search and filter the library. */
function searchProgressions({ q = '', genre = null, rarity = null } = {}, rows = PROGRESSIONS_LIB) {
  const t = q.trim().toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').replace(/\s+[–—-]\s+/g, ' ');
  return rows.filter((p) => (!genre || p.genres.includes(genre)) && (!rarity || p.rarity === rarity)
    && (!t || [p.name, p.roman, p.mood, p.why, p.genres.join(' '), p.mode, (p.aka || []).join(' ')].join(' ').toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').includes(t)));
}

return { GENRES, RARITY, PROGRESSIONS_LIB, progById, searchProgressions, ALIASES, hydrateCatalogue, sessions };
})();
__mods["transport"] = (() => {
// Transport: the single clock owner on the main thread.
// Converts arranged seconds into engine frames, feeds the worklet a rolling horizon,
// handles loops, live edits, tempo changes, stop, audition and the playhead.
const { arrange } = __mods["arranger"];
const { bassRigs, STYLES } = __mods["styles"];
const { chordPcs, guitarGrip, powerGrip, STANDARD_TUNING, activeGuitarTuning, keysVoicing, mod12, tonicPc, bassNote } = __mods["theory"];
const HORIZON = 0.6; // seconds of events queued ahead
const LEAD = 0.08; // first downbeat delay after pressing play
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Engine settings for a song (shared by live playback and export). */
// Parts differ hugely in loudness (a fingerpicked line vs a full strum); an engineer would ride
// the fader. Measured offsets so switching parts keeps the instrument's place in the mix.
const PART_GAIN_DB = {
  gtr: { strum: 0, arp: 6.5, travis: 6.5, power: -2.5, chug: -2.5, funk: 1, boogie: -2.5 },
  keys: { pad: 0, block: -1.5, ballad: 0.5, pulse: -3.5, comp: -1.5, arp: 2.5 },
  // the synth player: a line that answers stands out a little; pads sit back (measured against the keys' pad)
  synth: { pad: -1, stabs: -2, arp: 0, chip: -1, riff: 0.5, answer: 1.5, lead: 1 },
};
// Level trims by style, measured offline (dev/tools/render.mjs --styles): the loud outliers come down to about
// -13.5 LUFS and the quiet ones come up by at most 1 dB, so switching styles does not jump the level.
const STYLE_TRIM_DB = { ballad: 1, bossa: 0.5, folk: 1, lofi: 1, reggae: 1, shuffle: 0.9, celtic: -1.3, cumbia: -0.9, indie: -2.3, sixeight: -2.1, slowblues: -2,
  house: -0.5, trap: -0.5, dembow: -0.5, trance: -0.6, acid: -0.5, chiptune: -1.3, electropop: -0.3 };
// quality v3: what studio sound changes in the mix itself (a denser room, sympathetic strings), and the open strings of
// the instrument in the player's hands for the second. Standard sends studio: false and the engine does what it did.
function studioConfig() {
  let studio = false, open = null;
  try { studio = !!(window.IntervalQuality && window.IntervalQuality.is('audio', 'studio')); } catch {}
  try { const c = studio && window.IntervalInstruments && window.IntervalInstruments.current(); if (c && c.open && c.open.length) open = c.open.slice(0, 8); } catch {}
  return open ? { studio, open } : { studio };
}
// bass rigs v1: which rig the bass guitar plays through: the style's, from bassrigs.json (fetched with the turns;
// until it arrives, the one chain every style shared). A song or a lesson can name one (band.bass.rig; 'none' keeps
// that chain). A synth bass has none. The rig goes to the engine whole, its level and the bass's place in the mix in it.
function bassRigFor(song) {
  const J = bassRigs(), b = (song.band && song.band.bass) || {};
  const id = !J ? null : b.rig ? (b.rig === 'none' ? null : b.rig) : !b.pack && !['finger', 'pick', 'upright'].includes(b.voice) ? null : J.for[song.style] || J.for['*'];
  const R = id && J.rigs[id];
  return R ? { ...R, id, trim: (R.trim || 0) + (J.mix || 0) } : null;
}
function guitarRigFor(msg) {
  return msg.rigId || window.IntervalBand?.prefs?.rig ||
    window.IntervalBrain?.rigForStyle?.(msg.style, msg.voices.gtr, 'gtr');
}
function configMessage(song) {
  const b = song.band;
  // Printed at authoring time. Mutes, user faders and rests cannot
  // trigger automatic gain changes. The click bypasses this master.
  const offset = song.mixChain?.performanceDb;
  const level = Number.isFinite(offset) ? Math.max(-2, Math.min(3.5, offset)) : 0;
  // Chords sum at the input of a shared amp. Use the same headroom for a
  // progression, a saved chart and a catalogue tune with that stock rig.
  const clean = b.gtr?.voice === 'clean' && !b.gtr.pack;
  const cd = clean && STYLES[song.style]?.cleanDrive;
  const rig = clean && guitarRigFor({rigId:song.rigId, style:song.style, voices:{gtr:b.gtr.voice}});
  const clipped = rig === 'clean_studio_funk';
  const pair = clipped || rig === 'edge_breakup_blues';
  const pg = (k) => Math.pow(10, (((PART_GAIN_DB[k] || {})[(b[k] || {}).part] || 0)) / 20);
  const sy = b.synth || { on: false, voice: null, vol: 0 };
  const ch = (k) => { const x = k === 'synth' ? sy : b[k]; return { vol: x.on ? x.vol * pg(k) : 0, pan: x.pan ?? 0, rev: x.rev ?? 0.15, tone: x.tone ?? 0 }; };
  return {
    type: 'config',
    ...studioConfig(),
    voices: { gtr: b.gtr.voice, bass: b.bass.voice, keys: b.keys.voice, kit: b.drums.kit, synth: sy.on ? sy.voice : null, gtrSample: !!b.gtr.pack, bassSample: !!b.bass.pack, keysSample: !!b.keys.pack, drumsSample: !!b.drums.pack },
    gtrOn: !!(b.gtr && b.gtr.on), rigId: song.rigId || null,
    style: song.style, tempo: song.tempo, bassRig: bassRigFor(song),
    ampDrive: pair ? (clipped ? .054 : .034) : cd || 1,
    replyDrive: pair ? (clipped ? .075 : .12) : 0,
    harmony: !!(b.gtr.on && b.gtr.duet && b.gtr.voice === 'heavy'),
    room: song.room, reverb: song.reverb || 'room',
    bleed: typeof prefs !== 'undefined' && prefs && typeof prefs.bleed === 'number' ? prefs.bleed : 0.075,
    mix: {
      drums: ch('drums'), bass: ch('bass'), gtr: ch('gtr'), gtr2: ch('gtr'), keys: ch('keys'), synth: ch('synth'), click: { vol: song.clickVol ?? 0.6 },
      master: (song.master ?? 1.6) * Math.pow(10, ((STYLE_TRIM_DB[song.style] || 0) + level) / 20), room: song.room, phoneBass: !!song.phoneBass, glue: song.glue ?? 1, tone: song.tone ?? 0,
    },
  };
}

/** rhythm engine v1: the click's recorded voice (W woodblock, V claves, or a kit lane such as X), when the rhythm engine
 *  is switched on (blocks/67-iv-rhythm-hook.js); null keeps the synthesized tick, exactly as before. */
function clickVoice() { try { const R = window.IntervalRhythm; return R && R.on && R.clickVoice ? R.clickVoice() : null; } catch (e) { return null; } }

// Live improvisation keeps the chart and clock, even with no backing.
function liveDuet(state) {
  const mode = state?.choice?.mode;
  // The backing is a playing choice. A slow or lost input must never
  // start the accompaniment. Chart-only rehearsals retain their mix.
  return (mode === 'responsive' || mode === 'trade') &&
    (state.fullBand === false || (state.fullBand == null && !!window.IntervalListen?.getDiagnostics?.().active));
}

// Use the same voice for sample loading and playback without writing
// the temporary solo sound into the saved mix or the backing score.
function playbackBand(song) {
  const { band } = song;
  const keys = band.keys;
  const jam = song[__mods.arranger.rehearsal]?.jam;
  const duet = liveDuet(jam);
  if (keys?.on && keys.voice === 'p_warm' && !keys.pack && duet) {
    return { ...band, keys: { ...keys, voice: 'piano', pan: 0 } };
  }
  // Plain backing and a keyboard turn do not need the solo recordings.
  if (!duet && !jam?.voice && ['trade','responsive'].includes(jam?.choice?.mode)) {
    const study = __mods.arranger.guitarStudy(song);
    if (study?.slow && study.lead) return {...band, gtr:{...band.gtr, singing:true}};
  }
  return band;
}

class Transport {
  constructor(workletUrl, source) {
    this.workletUrl = workletUrl;
    this.source = source;
    this.ctx = null;
    this.node = null;
    this.gen = 0;
    this.playing = false;
    this.listeners = new Set();
    this.frame = 0;
    // quality v5: a change of sound quality puts the recorded rooms in or takes them out (roomHook)
    try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && this.node) this.roomHook(); }); } catch (e) {}
    this.lastPosAt = 0;
    this.limiting = 1;
  }

  /**
   * Must run synchronously inside a user gesture (pointerdown/click/keydown).
   * Creates and resumes the context in the gesture, which is what Safari/iOS and
   * WebViews require; later awaits would lose the activation.
   */
  unlock() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { this.setStatus('error', 'This browser has no Web Audio.'); return; }
      try { this.ctx = window.IntervalQuality ? window.IntervalQuality.newContext(AC) : new AC({ latencyHint: 'interactive' }); } catch { this.ctx = new AC(); }
      this.ctx.onstatechange = () => {
        if (this.ctx.state !== 'running' && this.playing) this.stop();
        this.refreshStatus();
      };
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.playing) this.stop(); if (document.hidden && this.ctx && this.ctx.state === 'running') { try { this.ctx.suspend(); } catch {} } }); // audio-lean v1: nothing plays hidden
      this.setStatus('starting');
    }
    if (this.ctx.state === 'running' && this.unlocked) return;
    if (this.ctx.state !== 'running') { try { this.ctx.resume(); } catch {} }
    this.unlocked = this.ctx.state === 'running';
    // a one-sample buffer started inside the gesture is the classic WebKit unlock
    try {
      const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    } catch {}
  }

  /** iOS before 17 sends Web Audio to the ringer channel, so the silent switch mutes it.
   *  A looping silent <audio> element moves the page onto the media channel. */
  iosMediaChannel(on) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return;
    if (!this.silentEl) {
      const sr = 8000, n = sr / 2, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      const el = document.createElement('audio');
      el.setAttribute('x-webkit-airplay', 'deny'); el.preload = 'auto'; el.loop = true; el.playsInline = true;
      el.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      this.silentEl = el;
    }
    try { if (on) { const p = this.silentEl.play(); if (p && p.catch) p.catch(() => {}); } else this.silentEl.pause(); } catch {}
  }

  ensure() {
    if (!this.ctx) this.unlock(); // not in a gesture: may stay suspended, status will say so
    if (!this.ready) this.ready = this.init().catch((err) => { this.ready = null; this.setStatus('error', err.message || String(err)); throw err; });
    return this.ready.then(async () => {
      if (this.ctx.state !== 'running') {
        try { await Promise.race([this.ctx.resume(), wait(1500)]); } catch {}
      }
      this.refreshStatus();
      if (this.ctx.state !== 'running') throw new Error('The browser is holding audio. Tap Play again.');
    });
  }

  async init() {
    let node = null, why = '';
    try {
      await Promise.race([this.loadWorklet(), wait(3500).then(() => { throw new Error('worklet load timed out'); })]);
      node = new AudioWorkletNode(this.ctx, 'band-engine', { numberOfInputs: 3, numberOfOutputs: 3, outputChannelCount: [2, 2, 2] });
      node.onprocessorerror = () => this.toFallback('engine error in audio thread');
    } catch (err) {
      why = String(err.message || err).replace(/(blob|data):\S+/g, '$1 URL').slice(0, 140);
    }
    if (!node) {
      if (!window.__makeBandProcessor) throw new Error('Audio engine could not load: ' + why);
      node = this.scriptNode();
      this.fallbackWhy = why;
    }
    this.attach(node);
    this.watchdog();
  }

  attach(node) {
    if (this.node && this.node.disconnect) try { this.node.disconnect(); } catch {}
    this.node = node;
    this.fallback = !!node._sp;
    node.port.postMessage({ type: 'monitor', volume: this.volume ?? 0.8, initial: true });
    // A silent master still has a smoothing tail. Gate the final live output,
    // including a replacement engine after compatibility fallback.
    if (!this.outputGate || this.outputGate.context !== this.ctx) {
      this.outputGate = this.ctx.createGain();
      this.outputGate.gain.value = this.muted ? 0 : 1;
      this.outputGate.connect(this.ctx.destination);
    }
    node.connect(this.outputGate);
    // the captured amp (fw-amp) wires itself between the engine's second output and its input
    try { if (window.IntervalAmp) { if (node._sp) window.IntervalAmp.detach(); else window.IntervalAmp.attach(this, node); } } catch (e) {}
    this.roomHook();
    node.port.onmessage = (e) => {
      const d = e.data;
      if (d.type === 'pos') { this.frame = d.frame; this.lastPosAt = performance.now(); this.limiting = d.gr; this.peak = d.peak || 0; if (this.status !== 'ready' && this.status !== 'compat') this.refreshStatus(); }
    };
    // replay state the engine needs, then anything sent while it was loading
    if (this.pendingConfig) node.port.postMessage(this.pendingConfig);
    for (const z of this.zoneLog || []) node.port.postMessage(z.msg);
    // trust 2 A2: a recording still loading when the engine starts is sent when it arrives; if it fails, its own caller
    // hears (postInst); this copy must not surface as an unhandled error
    for (const it of this.instLog || []) this.sendInst(it, node).catch(() => {});
    const q = this.queue || []; this.queue = [];
    for (const m of q) this.send(m.msg, m.transfer, m.contact);
    this.refreshStatus();
  }

  /** quality v5: in Studio sound the room and hall are recorded places (studio-room.js, loaded only then), wired
   *  between the engine's third output and its second input. Standard, or the main-thread engine: the engine's room. */
  roomHook() {
    const node = this.node, on = !!node && !node._sp && studioConfig().studio;
    if (!on) { if (this.room) { try { this.room.detach(); } catch (e) {} } this.room = null; this.roomNode = null; return; }
    if (this.roomNode === node) return; // attached, or on its way
    const at = node; this.roomNode = node;
    import(new URL('studio-room.js', document.baseURI).href).then((m) => {
      if (this.node !== at || !studioConfig().studio) { if (this.roomNode === at) this.roomNode = null; return; }
      this.room = m;
      const c = this.pendingConfig || {};
      m.config({ reverb: c.reverb || 'room', room: c.room ?? 0.35 }); // what the song asks for, before it is wired
      m.attach(this, at);
    }).catch((e) => { this.roomNode = null; try { console.warn('[interval] recorded rooms did not load:', e && e.message); } catch {} });
  }

  toFallback(why) {
    if (this.fallback || !window.__makeBandProcessor) { this.setStatus('error', why); return; }
    this.fallbackWhy = why;
    const wasPlaying = this.playing;
    this.attach(this.scriptNode());
    if (wasPlaying && this.song) this.play(this.song, this.opts);
  }

  /** If the worklet never reports a position while the context runs, swap to the main-thread engine. */
  watchdog() {
    clearTimeout(this.dogTimer);
    let since = 0;
    const check = () => {
      if (!this.ctx || this.fallback) return;
      if (this.ctx.state !== 'running') { since = 0; this.dogTimer = setTimeout(check, 400); return; }
      if (!since) since = performance.now();
      if (this.lastPosAt >= since) return; // the audio thread is alive
      if (performance.now() - since > 1500) { this.toFallback('audio thread silent'); return; }
      this.dogTimer = setTimeout(check, 250);
    };
    this.dogTimer = setTimeout(check, 250);
  }

  setStatus(status, detail) {
    this.status = status; this.statusDetail = detail || '';
    for (const fn of this.statusListeners || []) fn(this);
  }

  refreshStatus() {
    if (!this.ctx) return this.setStatus('idle');
    if (this.status === 'error') return;
    if (!this.node) return this.setStatus('starting');
    if (this.ctx.state !== 'running') return this.setStatus('blocked', this.ctx.state);
    this.setStatus(this.fallback ? 'compat' : 'ready', this.fallback ? this.fallbackWhy : '');
  }

  onStatus(fn) { (this.statusListeners = this.statusListeners || new Set()).add(fn); return () => this.statusListeners.delete(fn); }

  /** Diagnostic: a plain oscillator straight to the speakers, bypassing the engine. */
  testTone() {
    this.unlock();
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + 0.02;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(440, t); o.frequency.setValueAtTime(660, t + 0.18);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.setValueAtTime(0.25, t + 0.32); g.gain.linearRampToValueAtTime(0, t + 0.4);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.42);
  }

  diagnostics() {
    const c = this.ctx;
    return {
      status: this.status || 'idle', detail: this.statusDetail || '',
      state: c ? c.state : 'none', engine: this.node ? (this.fallback ? 'main thread' : 'audio worklet') : 'not loaded',
      sampleRate: c ? c.sampleRate : 0, latencyMs: c ? Math.round(((c.baseLatency || 0) + (c.outputLatency || 0)) * 1000) : 0,
      reporting: this.lastPosAt && performance.now() - this.lastPosAt < 600, peak: this.peak || 0,
      audioSession: navigator.audioSession ? navigator.audioSession.type : 'n/a',
    };
  }

  async loadWorklet() {
    if (!this.ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') throw new Error('AudioWorklet unavailable');
    try {
      await this.ctx.audioWorklet.addModule(this.workletUrl);
    } catch (err) {
      // opaque origins (file://, some sandboxes) refuse blob: worklets; a data: URL sometimes works
      if (!this.source) throw err;
      const b64 = btoa(unescape(encodeURIComponent(this.source)));
      await this.ctx.audioWorklet.addModule('data:text/javascript;base64,' + b64);
    }
  }

  /** Another module into the engine's audio thread (the synth engine, synth.js), from its text as the engine loads. */
  async addModuleText(text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    try { await this.ctx.audioWorklet.addModule(url); } catch (err) {
      const b64 = btoa(unescape(encodeURIComponent(text)));
      await this.ctx.audioWorklet.addModule('data:text/javascript;base64,' + b64);
    } finally { URL.revokeObjectURL(url); }
  }

  scriptNode() {
    const P = window.__makeBandProcessor(this.ctx.sampleRate);
    const eng = new P();
    // one input channel: some WebKit builds never fire onaudioprocess on a 0-input node
    const sp = this.ctx.createScriptProcessor(2048, 1, 2);
    const port = { onmessage: null, postMessage: (m) => eng.port.onmessage({ data: m }) };
    eng.port.postMessage = (m) => port.onmessage && port.onmessage({ data: m });
    const bl = new Float32Array(128), br = new Float32Array(128);
    const sr = this.ctx.sampleRate;
    let clock = -1;
    sp.onaudioprocess = (e) => {
      const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.numberOfChannels > 1 ? e.outputBuffer.getChannelData(1) : L;
      // playbackTime is missing in some engines; keep our own clock and resync if it drifts
      const pt = typeof e.playbackTime === 'number' && isFinite(e.playbackTime) && e.playbackTime > 0 ? e.playbackTime : this.ctx.currentTime;
      const want = Math.round(pt * sr);
      if (clock < 0 || Math.abs(clock - want) > L.length * 2) clock = want;
      eng.frame = clock;
      for (let i = 0; i < L.length; i += 128) {
        eng.process([], [[bl, br]]);
        L.set(bl, i); if (R !== L) R.set(br, i);
      }
      clock += L.length;
    };
    const keep = this.ctx.createGain(); keep.gain.value = 0; // silent input keeps the node pulled on every engine
    try { const src = this.ctx.createConstantSource ? this.ctx.createConstantSource() : null; if (src) { src.connect(keep); src.start(); } } catch {}
    keep.connect(sp);
    return { port, connect: (d) => sp.connect(d), disconnect: () => { try { sp.disconnect(); keep.disconnect(); } catch {} }, _sp: sp };
  }

  get sr() { return this.ctx ? this.ctx.sampleRate : 48000; }

  post(msg, transfer, contact) {
    if (msg.type === 'config' && msg.voices && msg.voices.gtr && window.IntervalAmp) {
      try {
        const gtrActive = msg.gtrOn !== false && (!msg.mix || !msg.mix.gtr || msg.mix.gtr.vol > 0);
        const _bpm = msg.tempo || msg.bpm;
        if (_bpm && window.IntervalAmp.setBpm) window.IntervalAmp.setBpm(_bpm);
        if (gtrActive && window.IntervalAmp.setRig) {
          const _rig = guitarRigFor(msg);
          if (_rig) window.IntervalAmp.setRig(_rig);
        }
        window.IntervalAmp.voice(gtrActive ? msg.voices.gtr : 'none');
      } catch (e) {}
    }
    if (msg.type === 'config' && this.room && (msg.reverb || msg.room != null)) { try { this.room.config(msg); } catch (e) {} } // quality v5
    if (msg.type === 'events' && window.IntervalAmp && window.IntervalAmp.activity) window.IntervalAmp.activity(msg.list, this); // audio-lean v1
    if (msg.type === 'events') { const cv = clickVoice(); if (cv) for (const e of msg.list) if (e.inst === 'click' && !e.voice) e.voice = cv; window.IntervalMoments?.heard?.(this, msg.list); } // rhythm engine v1; jam light v2 (moments.js)
    // config and zones are state: keep the latest so a replacement engine can be rebuilt
    if (msg.type === 'config') this.pendingConfig = { ...(this.pendingConfig || {}), ...msg, mix: { ...((this.pendingConfig || {}).mix || {}), ...(msg.mix || {}) } };
    if (msg.type === 'zones') { this.zoneLog = (this.zoneLog || []).filter((z) => z.msg.inst !== msg.inst); this.zoneLog.push({ msg }); transfer = []; }
    if (msg.type === 'kit') { this.zoneLog = (this.zoneLog || []).filter((z) => !(z.msg.type === 'kit' && z.msg.id === msg.id)); this.zoneLog.push({ msg }); transfer = []; }
    if (!this.node) {
      if (msg.type !== 'config' && msg.type !== 'zones' && msg.type !== 'kit') (this.queue = this.queue || []).push({ msg, transfer, contact });
      return;
    }
    this.send(msg, transfer, contact);
  }

  // Board references stay on the main thread, including during cold starts.
  // Observe the actual frames and velocities, independent of grouped chord lamps.
  send(msg, transfer, contact) {
    this.node.port.postMessage(msg, transfer || []);
    try {
      if (msg.type === 'events' && msg.gen === this.gen) window.IntervalNib?.events?.(this, msg.list, contact);
      else if (msg.type === 'retire' || msg.type === 'drop') window.IntervalNib?.stop?.(this);
    } catch {} // An unavailable renderer must never interrupt the audio queue.
  }

  /** A recorded instrument: `make` decodes a fresh engine message (its PCM is transferred, not copied,
   *  so a rebuilt engine decodes again from the cached bytes). Resolves when the engine has it. */
  postInst(id, make, remake) {
    this.instLog = (this.instLog || []).filter((x) => x.id !== id);
    const it = { id, make: remake || make, pending: make() };
    this.instLog.push(it);
    it.pending.catch(() => { this.instLog = this.instLog.filter((x) => x !== it); });
    return this.node ? this.sendInst(it, this.node) : it.pending.then(() => {});
  }
  /** kit-bytes v1: forget a logged sound (a dropped kit): a rebuilt engine is not sent it, nor is a decode in flight. */
  dropInst(id) { for (const x of this.instLog || []) if (x.id === id) x.dropped = true; this.instLog = (this.instLog || []).filter((x) => x.id !== id); }
  async sendInst(it, node) {
    const m = await (it.pending || it.make());
    it.pending = null;
    if (this.node !== node || it.dropped) return;
    node.port.postMessage(m, node._sp ? [] : [m.pcm.buffer]);
  }

  /** Engine frame currently leaving the speaker (best estimate). */
  nowFrame() {
    if (!this.ctx) return 0;
    const ts = this.ctx.getOutputTimestamp ? this.ctx.getOutputTimestamp() : null;
    const est = this.ctx.currentTime - (this.ctx.outputLatency || this.ctx.baseLatency || 0);
    // pulse fix (6 Dec 2026): some phones report an output timestamp that stands still or sits far from the audio
    // context's own time while sound plays (Owner: the click played, the metronome's bead never moved). The timestamp
    // is used only while it agrees with the context's time within half a second.
    if (ts && ts.contextTime > 0 && ts.performanceTime) {
      const t = ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
      if (Math.abs(t - est) < 0.5) return Math.max(0, t * this.sr);
    }
    return Math.max(0, est * this.sr);
  }

  /** Engine frame at which new events can still be scheduled safely. */
  scheduleFrame() {
    return Math.ceil((this.ctx.currentTime + 0.03) * this.sr);
  }

  configure(song) {
    const band = playbackBand(song);
    // Arming the input after Play skipped the normal sample preparation.
    if (this.playing && band !== song.band && !window.IntervalBand?.instState?.piano) {
      window.IntervalBand?.ensureSounds?.(band, 9000, song.rigId);
    }
    this.post(configMessage(band === song.band ? song : { ...song, band }));
  }

  /**
   * Play. opts: { from: sectionIndex, loop: bool, countIn: bars }
   * Looping plays only `from`; otherwise plays from `from` to the end with an ending.
   */
  async play(song, opts = {}) {
    checkBars(song);
    this.iosMediaChannel(true); // still inside the gesture here
    this.tempoBoost = 0;
    await this.ensure();
    if (!opts.plan && !window.IntervalBrain) await __mods.styles.ensureTurns();
    // trust 2 A2 (F-062): Stop pressed while the audio was waking wins; it started anyway when the context was ready
    if (opts.alive && !opts.alive()) return false;
    if (!opts.plan && !window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try Play again.');
    this.stopInternal(25);
    this.session = opts.openSession?.() || null;
    if (opts.openSession) opts = { ...opts, openSession: null };
    this.song = song;
    this.opts = opts;
    this.configure(song);
    this.gen++;
    this.playing = true;
    this.cycle = 0;
    this.prevArr = null;
    try { window.IntervalBandV2?.onTransportStart?.(song); } catch (_) {}
    this.build(song);
    const startSec = this.countIn?.[0]?.t ?? this.offsetSec;
    this.startFrame = this.scheduleFrame() + Math.round(LEAD * this.sr) - Math.round(startSec * this.sr);
    this.sentUntil = startSec - 1e-9;
    this.tick();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 90);
    this.emit();
  }

  build(song) {
    const o = this.opts;
    // Repeat the same excerpt until an edit (including tempo or players)
    // supplies another performance. Drop the first pass's jump or count.
    if (this.cycle && this.arr?.[scoreSource] === song && !this.arr.countIn && !song.practice) {
      this.offsetSec = 0; this.countIn = []; this.events = this.arr.events; this.ei = 0;
      return;
    }
    // rhythm engine v1 (one clock): a plan is a loop the rhythm engine wrote (groove.js `plan`): the metronome, a
    // practice drill's bars, any rhythm document. Asked for again at every pass, so a change lands at the next loop.
    if (o.plan) {
      let a = null; try { a = o.plan(this.cycle, this); } catch (e) { a = null; }
      if (!a || !(a.length > 0)) a = { events: [], marks: [{ t: 0, si: 0, bi: 0 }], length: 2, barSec: 2, beatsPerBar: 4, secPerBeat: 0.5, countIn: 0 };
      this.arr = a; this.offsetSec = 0; this.countIn = []; this.events = a.events; this.ei = 0;
      return;
    }
    // Lookahead can build the next pass before it is heard. Latch at
    // scheduling time, including rebuilds for live tempo/mix changes.
    const state = song[__mods.arranger.rehearsal]?.jam;
    const duet = liveDuet(state);
    const newPass = o.response?.cycle !== this.cycle;
    if (!state) o.response = undefined;
    else if (newPass || o.response.duet !== duet) {
      // Entering Trade always begins with the call, even if the previous
      // mode ran for an odd number of passes. A mix edit keeps the turn.
      const prior = o.response?.jam.choice, choice = state.choice;
      const resume = prior && prior.mode === choice?.mode && (prior.turn || 2) === (choice.turn || 2);
      o.response = {jam:{choice,voice:state.voice},cycle:this.cycle,duet,pass:resume ? o.response.pass + Number(newPass) : 0};
    }
    const ensemble = o.response;
    // A duet uses the listening arranger for this performance only.
    // Classic stays selected for ordinary Jam and exported arrangements.
    const engine = duet || song.trackV2Id === 'v2:low-tide' ? 'v2' : undefined;
    // The selected response owns its whole scheduled pass. An optional
    // Jam moment must not take the player's turn. Written directs still run.
    const directed = typeof song.direct === 'function' &&
      !(song.direct.autoJam && ensemble?.jam?.choice);
    const entry = this.cycle === 0 && (o.jump || (!o.loop && o.from))
      ? { si: o.from || 0, bi: o.jump?.bar ?? 0, seg: o.jump?.half ?? 0 } : null;
    if (o.loop) {
      // practice: gaps where the band drops out, and a tempo that climbs every few loops
      const pr = song.practice || {};
      const sec = song.sections[o.from || 0];
      const tempo = Math.min(240, song.tempo + (this.tempoBoost || 0));
      // band director v1: a loop can be directed pass by pass (Call and answer); the plan for this pass is asked for here
      let direct = null;
      if (directed) { try { direct = song.direct(this.cycle, { only: o.from || 0 }); } catch (e) { direct = null; } }
      this.arr = arrange(tempo === song.tempo ? song : { ...song, tempo }, { realtime: true, engine, ensemble, chorus: this.cycle, only: o.from || 0, countIn: this.cycle === 0 ? o.countIn || 0 : 0, gap: o.gap || (pr.gaps ? pr.gapSpec : null), barOffset: this.cycle * (sec ? sec.bars : 0), direct, entry });
      this.offsetSec = 0;
      this.countIn = [];
    } else {
      // band moments v1: a looping song may be directed pass by pass too (Jam's director; the first pass is as written)
      let direct = null;
      if (o.loopSong && directed) { try { direct = song.direct(this.cycle, {}); } catch (e) { direct = null; } }
      this.arr = arrange(song, { realtime: true, engine, ensemble, chorus: o.loopSong ? this.cycle : 0, countIn: 0, ending: !o.loopSong, direct, entry });
      const first = this.arr.marks.find((m) => m.si === (o.from || 0));
      this.offsetSec = first ? first.t : 0;
      this.countIn = [];
    }
    if (this.cycle === 0 && o.jump) {
      const target = this.arr.marks.find((mark) => mark.si === (o.from || 0) &&
        mark.bi === o.jump.bar && mark.seg === o.jump.half);
      if (target) this.offsetSec = target.t;
    }
    // Place the count after resolving the actual start, even when that
    // start is the second harmony of a bar. Ordinary section loops
    // already carry their clicks and any written drum pickup in the score.
    if (this.cycle === 0 && o.countIn) {
      if (!o.loop) {
        // A jump may begin after a change of speed or metre.
        const mark = this.arr.marks.find(m => Math.abs(m.t - this.offsetSec) < 1e-6);
        const beats = mark?.beatsPerBar ?? this.arr.beatsPerBar, spb = mark?.secPerBeat ?? this.arr.secPerBeat;
        for (let b = 0; b < o.countIn; b++) for (let i = 0; i < beats; i++) {
          this.countIn.push({ t: this.offsetSec - ((o.countIn - b) * beats - i) * spb,
            inst: 'click', k: 'tick', accent: i === 0, v: .9 });
        }
      } else if (this.offsetSec > this.arr.countIn) {
        this.countIn = this.arr.events.filter(e => e.inst === 'click' && e.t < this.arr.countIn)
          .map(e => ({ ...e, t: e.t + this.offsetSec - this.arr.countIn }));
      } else if (this.offsetSec === this.arr.countIn) this.offsetSec = 0;
    }
    // The scheduler looks back one count-in from the requested mark.
    // Previous sections are not part of that count-in.
    this.events = this.countIn.length && this.offsetSec > 0
      ? this.arr.events.filter(e => e.t >= this.offsetSec) : this.arr.events;
    this.ei = 0;
    // Prepared backing (Texas Shuffle) bypasses the event queue.
    if (this.session && (duet || !this.session.accepts(this.arr, song, o))) this.stopSession(25);
    this.session?.setMix(song);
  }

  /** Re-arrange after an edit while playing; tempo changes keep the same bar position. */
  update(song) {
    checkBars(song);
    if (this.playing && this.session?.defer(song)) return;
    this.configure(song);
    if (!this.playing) { this.song = song; return; }
    const oldBar = this.arr.barSec;
    const oldPos = (this.scheduleFrame() - this.startFrame) / this.sr;
    // A held chord can outlast the queue horizon. Send its outstanding
    // releases before invalidating this arrangement's pending attacks.
    const releases = [];
    for (let i = this.ei; i < this.events.length; i++) {
      const e = this.events[i];
      if (e.inst === 'keys' && e.k === 'off' && e.t0 <= this.sentUntil && e.t > this.sentUntil)
        releases.push({ ...e, f: this.startFrame + Math.round(e.t * this.sr) });
    }
    if (releases.length) this.post({ type: 'events', gen: this.gen, list: releases });
    // Keep the heard prefix of a reply, never the cancelled lookahead.
    window.IntervalBandV2?.observeTransport?.([], this.nowFrame(), true);
    this.song = song;
    this.build(song);
    this.post({ type: 'drop', gen: ++this.gen });
    if (Math.abs(this.arr.barSec - oldBar) > 1e-9) {
      const bars = oldPos / oldBar;
      this.startFrame = this.scheduleFrame() - Math.round(bars * this.arr.barSec * this.sr);
      this.sentUntil = bars * this.arr.barSec;
    } else {
      this.sentUntil = Math.max(oldPos, 0);
    }
    this.ei = 0;
  }

  stopSession(ms) {
    this.session?.stop(ms);
    this.session = null;
  }

  // Keep the native click, keys and partner on the original clock. The
  // three session voices replace only their respective accompaniment lanes.
  scheduleSession(until, list) {
    // Trade is scored here. Short replies join after this filter on
    // their own input-driven queue. Never play a written pickup over it.
    const response = this.opts?.response;
    if (response?.duet) {
      const start = Math.max(this.offsetSec || 0, this.arr.countIn || 0);
      const trade = response.jam.choice.mode === 'trade';
      return list.filter(e => (trade && e.partner) || (e.inst === 'click' && e.t < start));
    }
    if (!this.session) return list;
    try {
      this.session.schedule(until, window.IntervalBandV2);
      return list.filter(e => e.partner || !['drums', 'bass', 'gtr', 'gtr2'].includes(e.inst));
    } catch (e) {
      this.stopSession(10);
      console.warn('Returning to Band v2.', e);
      return list;
    }
  }

  tick() {
    if (!this.playing || !this.ctx) return;
    const nowSec = (this.scheduleFrame() - this.startFrame) / this.sr;
    const until = nowSec + HORIZON;
    // Glitch-free forward horizon splice when live audio input notes arrive during an active pass:
    // keep already-scheduled attacks <= this.sentUntil untouched (no `drop`, no rewind),
    // preserve every pending release across keys/bass/gtr/gtr2, and stream future bars from `refreshed`.
    const v2 = typeof window !== 'undefined' ? window.IntervalBandV2 : null;
    // Arming input or changing the accompaniment during Play must also
    // retire the backing already queued beyond the current audio frame.
    if (this.opts?.response && this.opts.response.duet !== liveDuet(this.song[__mods.arranger.rehearsal]?.jam)) {
      v2?.observeTransport?.([], this.nowFrame(), true);
      this.post({ type: 'retire', gen: ++this.gen, fade: 25 });
      this.configure(this.song);
      this.build(this.song);
      this.sentUntil = nowSec - 1e-9;
    }
    let spliced = false;
    if (v2 && typeof v2.maybeRefreshLiveTurn === 'function' && this.arr && !this.arr[scoreSource] && this.song) {
      const refreshed = v2.maybeRefreshLiveTurn(this.song, { arr: this.arr, nowSec, cycle: this.cycle, prepared: !!this.session });
      if (refreshed && Array.isArray(refreshed.events)) {
        const releases = [];
        for (let j = this.ei; j < this.events.length; j++) {
          const e = this.events[j];
          if ((e.k === 'off' || e.k === 'damp') && (e.inst === 'keys' || e.inst === 'bass' || e.inst === 'gtr' || e.inst === 'gtr2' || e.inst === 'synth')
            && e.t0 != null && e.t0 <= this.sentUntil && e.t > this.sentUntil) {
            releases.push({ ...e, f: this.startFrame + Math.round(e.t * this.sr) });
          }
        }
        if (releases.length) this.post({ type: 'events', gen: this.gen, list: this.scheduleSession(until, releases) });
        this.arr = refreshed;
        this.events = this.countIn.length && this.offsetSec > 0
          ? refreshed.events.filter((e) => e.t >= this.offsetSec) : refreshed.events;
        this.ei = 0;
        spliced = true;
      }
    }
    const list = [];
    const sr = this.sr;
    const pushAll = (evs) => {
      for (const e of evs) {
        if (e.t <= this.sentUntil || e.t > until) continue;
        list.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
      }
    };
    if (this.countIn && this.countIn.length && this.cycle === 0) pushAll(this.countIn);
    // events are sorted: advance a cursor
    while (this.ei < this.events.length && this.events[this.ei].t <= this.sentUntil) this.ei++;
    let i = this.ei;
    while (i < this.events.length && this.events[i].t <= until) {
      const e = this.events[i++];
      // After a live splice, never emit orphaned off/damp events whose attack came from the skipped window
      if (spliced && (e.k === 'off' || e.k === 'damp') && e.t0 != null && e.t0 <= this.sentUntil) continue;
      list.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
    }
    this.ei = i;
    let scheduled = this.scheduleSession(until, list);
    if (v2?.scheduleReplies) scheduled = v2.scheduleReplies(this, scheduled);
    this.sentUntil = until;
    v2?.observeTransport?.(scheduled, this.nowFrame());
    if (scheduled.length) this.post({ type: 'events', gen: this.gen, list: scheduled });

    if (until >= this.arr.length) {
      if (this.opts.loop || this.opts.loopSong) {
        // next cycle starts exactly where this one ends; edits made meanwhile are picked up here
        const len = this.arr.length;
        // the finishing pass's events past its end (note-offs of the last chord) still belong to it
        const tail = [];
        for (let j = this.ei; j < this.events.length; j++) { const e = this.events[j]; tail.push({ ...e, f: this.startFrame + Math.round(e.t * sr) }); }
        if (tail.length) this.post({ type: 'events', gen: this.gen, list: this.scheduleSession(until, tail) });
        // keep the finishing cycle so position() still reads it until its audio has played
        this.prevArr = this.arr; this.prevStart = this.startFrame;
        this.startFrame += Math.round(len * sr);
        this.sentUntil -= len;
        this.cycle++;
        const sp = this.song.practice && this.song.practice.speed ? this.song.practice : null;
        if (sp && this.cycle % (sp.speedEvery || 2) === 0) this.tempoBoost = Math.min((sp.speedMax || 240) - this.song.tempo, (this.tempoBoost || 0) + (sp.speedStep || 4));
        this.build(this.song);
        // loop seam: carry the new pass's first events (already inside the horizon, so the cursor would skip them)
        const carry = [];
        while (this.ei < this.events.length && this.events[this.ei].t <= this.sentUntil) {
          const e = this.events[this.ei++];
          carry.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
        }
        const next = this.scheduleSession(this.sentUntil, carry);
        v2?.observeTransport?.(next, this.nowFrame());
        if (next.length) this.post({ type: 'events', gen: this.gen, list: next });
      } else if (nowSec > this.arr.length + 0.3) {
        this.stopSession(10);
        this.playing = false;
        clearInterval(this.timer);
        this.emit();
      }
    }
  }

  stopInternal(fade) {
    if (this.playing) window.IntervalBandV2?.observeTransport?.([], this.nowFrame(), true);
    this.stopSession(fade);
    clearInterval(this.timer);
    if (this.node) {
      this.gen++;
      this.post({ type: 'retire', gen: this.gen, fade });
    }
  }

  stop(fade = 40) {
    this.stopInternal(fade);
    this.playing = false;
    clearTimeout(this.mediaTimer);
    this.mediaTimer = setTimeout(() => { if (!this.playing) this.iosMediaChannel(false); }, 4000);
    this.emit();
  }

  /** Where the music is right now, for the UI. */
  position() {
    if (!this.playing || !this.arr) return null;
    let sec = (this.nowFrame() - this.startFrame) / this.sr;
    let arr = this.arr;
    // the scheduler runs ahead: at a loop seam the audio is still in the previous cycle
    if (sec < 0 && this.prevArr && (this.opts.loop || this.opts.loopSong)) { arr = this.prevArr; sec = (this.nowFrame() - this.prevStart) / this.sr; }
    if (arr === this.arr && this.cycle === 0 && this.countIn?.length && sec < this.offsetSec - 1e-6) {
      return { sec, mark: null, arr, inCountIn: true, countInElapsed: sec - this.countIn[0].t, frac: 0 };
    }
    const marks = arr.marks;
    let m = null;
    for (let i = 0; i < marks.length; i++) { if (marks[i].t <= sec + 1e-6) m = marks[i]; else break; }
    const loopLen = arr.length;
    return { sec, mark: m, arr, inCountIn: m == null || sec < (this.opts.loop ? arr.countIn : 0), frac: loopLen ? sec / loopLen : 0 };
  }

  /** Play a chord or note immediately (audition). */
  /** Play one drum hit now (auditioning a row in the beat editor). */
  async drumHit(song, lane, v = 0.85) {
    if (!this.playing) this.iosMediaChannel(true);
    await this.ensure();
    this.configure(song);
    this.post({ type: 'events', gen: this.gen, list: [{ inst: 'drums', k: 'hit', p: lane, v, f: this.scheduleFrame() }] });
  }

  async audition(song, chord) {
    if (!this.playing) this.iosMediaChannel(true);
    await this.ensure();
    this.configure(song);
    const key = song.key;
    const pcs = chordPcs(chord, key);
    const list = [];
    const b = song.band;
    const bassPc = mod12(tonicPc(key) + (chord.bass ?? chord.root));
    if (b.gtr.on || (!b.keys.on)) {
      const gtrTun = activeGuitarTuning();
      const frets = guitarGrip(pcs, bassPc, 0, gtrTun) || powerGrip(pcs[0], gtrTun);
      for (let s = 0; s < gtrTun.length; s++) list.push({ inst: 'gtr', k: 'damp', s, fast: true, t: 0 });
      frets.forEach((fr, s) => { if (fr >= 0) list.push({ inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.75, mute: 0, delay: s * 0.014 }); });
    } else {
      const v = keysVoicing(pcs, null);
      v.forEach((n) => list.push({ inst: 'keys', k: 'on', n, v: 0.6 }));
      this.auditionOff = v;
    }
    if (b.bass.on) list.push({ inst: 'bass', k: 'on', n: bassNote(bassPc, 36), v: 0.7, art: 'pluck' });
    const f0 = this.scheduleFrame();
    const evs = list.map((e) => ({ ...e, f: f0 + Math.round((e.delay || 0) * this.sr) }));
    this.post({ type: 'events', gen: this.gen, list: evs });
    clearTimeout(this.offTimer);
    this.offTimer = setTimeout(() => {
      const off = [];
      if (this.auditionOff) { this.auditionOff.forEach((n) => off.push({ inst: 'keys', k: 'off', n })); this.auditionOff = null; }
      off.push({ inst: 'gtr', k: 'damp', s: -1 });
      if (!this.playing) this.post({ type: 'events', gen: this.gen, list: off.map((e) => ({ ...e, f: this.scheduleFrame() })) });
    }, 1600);
  }

  sendZones(inst, zones) {
    const transfer = [];
    const plain = zones.map((z) => { const pcm = z.pcm.slice(); transfer.push(pcm.buffer); return { ...z, pcm }; });
    this.post({ type: 'zones', inst, zones: plain }, transfer);
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) fn(this); }
}

return { configMessage, guitarRigFor, studioConfig, Transport, clickVoice, liveDuet, playbackBand };
})();
__mods["kits"] = (() => {
// Recorded drum kits: a stereo recording of every hit plus a JSON map, served beside the page.
// Decoded once (no audio context or user gesture needed) and kept as interleaved 16-bit PCM.

const cache = new Map();
// main-lean v1: decoded audio is turned into 16-bit PCM 2^18 frames at a time, with a turn of the event loop between
// slices (a MessageChannel message: not throttled when the page is hidden) so taps are answered while it unpacks
const PCM_SLICE = 1 << 18;
const breathe = (() => {
  let mc = null; const q = [];
  return () => new Promise((res) => {
    if (!mc) { mc = new MessageChannel(); mc.port1.onmessage = () => { const f = q.shift(); if (f) f(); }; }
    q.push(res); mc.port2.postMessage(0);
  });
})();
// pcm-turns v1: one decode-and-convert at a time across kits and instrument parts (side by side they held each
// other's decoded audio, and a Jam cold start peaked about 45 MB higher)
const pcmTurn = (() => { let tail = Promise.resolve(); return (fn) => { const run = tail.then(fn, fn); tail = run.then(() => {}, () => {}); return run; }; })();

const RECORDED_KITS = {
  drs: { file: 'kits/drs', name: 'Studio kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0' },
  punch: { file: 'kits/punch', name: 'Punch kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (Interval mix)' },
  rock: { file: 'kits/rock', name: 'Rock room kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (room mix)' },
  tight: { file: 'kits/tight', name: 'Tight kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (close-mic mix)' },
  // heavy library v1: MuldjordKit (a Tama Superstar with two kick drums), from dev/tools/make_kit_muldjord.py.txt
  metal: { file: 'kits/metal', name: 'Metal kit', note: 'MuldjordKit by Lars Muldjord and the DrumGizmo team, CC-BY-4.0 (close-mic mix)' },
  jazz: { file: 'kits/jazz', name: 'Brush kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (brushes)' },
  vintage: { file: 'kits/vintage', name: 'Vintage kit', note: 'Gogodze Phu Vol II by Karoryfer Lecolds, CC0; cymbals from DRSKit, CC-BY-4.0' },
  // quality v4: Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0), from dev/tools/make_kit.py.txt
  virtuosity: { file: 'kits/virtuosity', name: 'Virtuosity kit', note: 'Virtuosity Drums by Versilian Studios and Karoryfer Samples, CC0' },
  lofi: { file: 'kits/lofi', name: 'Lo-fi kit', note: 'Virtuosity Drums through its vintage microphone, by Versilian Studios and Karoryfer Samples, CC0' },
  // tambourine, shaker and brush taps for any recorded kit that has none of its own
  perc: { file: 'kits/perc', name: 'Percussion', shared: true, note: 'VSCO-2 CE / VCSL by Versilian Studios, CC0; brush taps from DRSKit, CC-BY-4.0' },
  // rhythm engine v1: the metronome's recorded woodblock and claves (dev/tools/make_click.py.txt), loaded when a click wants them
  click: { file: 'kits/click', name: 'Metronome clicks', shared: true, note: 'Woodblock and claves: VCSL by Versilian Studios, CC0' },
};
// Player and offline inventory must agree on both the map and the audio.
// Twin Gallop uses frets 8–15. Keep the bend reel and skip the four unused positions.
function recordingFiles(pack, meta) {
  const rev = pack === 'kits/punch' || pack === 'inst/strokes' ? '?v=2' : '';
  const audio = pack.startsWith('kits/') ? [pack + '.mp3' + rev] : (meta?.parts || []).map(pt => {
    if (pack === 'inst/lead-takes' && !pt.bends && !(pt.frets?.[0] >= 8 && pt.frets[1] <= 15)) return null;
    return 'inst/' + pt.file + rev;
  });
  return { map: pack + '.json' + rev, audio };
}

/** Forget a kit's cached bytes (the engine is told separately). */
function dropKit(id) { cache.delete(id); }

// kit-bytes v1: the compressed bytes stay cached here; every load decodes afresh, and the decoded PCM goes to the
// engine (transferred) or to an export, not into a page-side cache (it was about 30 MB a kit)
function fetchKit(id) {
  if (cache.has(id)) return cache.get(id);
  const def = RECORDED_KITS[id];
  const p = (async () => {
    if (!def) throw new Error('Unknown kit ' + id);
    const { map, audio } = recordingFiles(def.file);
    const [meta, bytes] = await Promise.all([
      fetch(map).then((r) => { if (!r.ok) throw new Error('kit map ' + r.status); return r.json(); }),
      fetch(audio[0]).then((r) => { if (!r.ok) throw new Error('kit audio ' + r.status); return r.arrayBuffer(); }),
    ]);
    return { meta, bytes };
  })();
  cache.set(id, p);
  p.catch(() => cache.delete(id));
  return p;
}

/** Load and decode a recorded kit. Resolves to { id, sr, zones, pcm, meta } or rejects if unavailable. */
function loadKit(id) {
  return (async () => {
    const { meta, bytes } = await fetchKit(id);
    const flac = bytes.slice(0); // decodeAudioData detaches its input
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const { sr, shift, pcm } = await pcmTurn(async () => { // pcm-turns v1
      const ctx = new OAC(2, 128, meta.sr);
      const buf = await new Promise((res, rej) => { const q = ctx.decodeAudioData(flac, res, rej); if (q && q.then) q.then(res, rej); });
      const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
      const shift = markShift(L, meta.mark || 0);
      const pcm = new Int16Array(L.length * 2);
      for (let i0 = 0; i0 < L.length; i0 += PCM_SLICE) { // main-lean v1
        if (i0) await breathe();
        for (let i = i0, i1 = Math.min(L.length, i0 + PCM_SLICE); i < i1; i++) {
          pcm[2 * i] = Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767)));
          pcm[2 * i + 1] = Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767)));
        }
      }
      return { sr: buf.sampleRate, shift, pcm };
    });
    return { id, sr, zones: meta.zones.map((z) => ({ ...z, start: z.start + shift })), pcm, meta };
  })();
}

/** Codecs add a few hundred samples of delay (and decoders differ in trimming it): find the alignment mark. */
function markShift(L, mark) {
  if (!mark) return 0;
  let best = 0, at = mark;
  for (let i = Math.max(0, mark - 3000); i < Math.min(L.length, mark + 3000); i++) { const a = Math.abs(L[i]); if (a > best) { best = a; at = i; } }
  return at - mark;
}

/** The engine message for a loaded kit. */
const kitMessage = (k) => ({ type: 'kit', id: k.id, sr: k.sr, zones: k.zones, pcm: k.pcm, rev: k.meta && k.meta.rev, sref: k.meta && k.meta.sref });

