// The line of plain words that tells the model who is playing.
// Its shape follows the authors' own examples: genre, feel, the instruments as a real band, then how it moves.
// Tempo and key stay out of it. The score already sets both, and two answers to one question make worse music.

const GENRE = {
  pop: 'pop rock', bluegrass: 'bluegrass string band, no drums', math58: 'math rock', djent: 'djent, progressive metal', indie: 'indie rock',
  synthwave: 'synthwave', dreamwave: 'dreamwave, slow synthwave', ballad: 'slow ballad', citypop: 'Japanese city pop, 1982', prog: 'progressive rock',
  sixeight: 'soul ballad in six-eight', rock: 'hard rock', punk: 'punk rock', hardcore: 'hardcore punk', prog70s: '1970s symphonic progressive rock',
  jazz: 'small-group jazz, swinging', doom: 'doom metal', slowblues: 'slow blues, late night', stoner: 'stoner rock', thrash: '1980s thrash metal',
  nwobhm: 'classic British heavy metal', death: 'death metal', folk: 'acoustic folk', twostep: 'country two-step', shuffle: 'electric blues shuffle',
  jazzwaltz: 'jazz waltz', neosoul: 'neo-soul, laid-back pocket', funk: 'funk, tight sixteenth pocket', motown: '1960s Motown soul', gospel: 'gospel, church band',
  trance: 'uplifting trance', italo: 'Italo disco', house: 'house', lofi: 'lo-fi hip-hop', reggae: 'roots reggae, one-drop', afrobeat: 'afrobeat',
  bossa: 'bossa nova', salsa: 'salsa', rumba: 'rumba flamenca', celtic: 'Celtic folk jig', thall: 'extreme down-tuned progressive metal', disco: 'disco',
};
const GTR = { acoustic: 'steel-string acoustic guitar', nylon: 'nylon-string guitar', uke: 'ukulele', baritone: 'baritone ukulele', clean: 'clean electric guitar', crunch: 'crunchy electric guitar', heavy: 'two high-gain rhythm guitars, panned wide' };
const BASS = { finger: 'fingered electric bass', pick: 'picked electric bass', upright: 'upright bass', b_808: '808 bass', b_fm: 'slap bass' };
const KEYS = { piano: 'grand piano', moonlight: 'soft grand piano', meta: 'upright piano', ep: 'Rhodes electric piano', strings: 'string section' };
const DRUMS = { jazz: 'brushed drums', e808: '808 drum machine', e909: '909 drum machine', e80s: 'gated 1980s drum machine', rbox: 'vintage rhythm box', lofi: 'dusty sampled drums' };

// These are made in a room with computers, and asking for a live band would fight the genre.
const MADE = new Set(['trance', 'italo', 'house', 'synthwave', 'dreamwave', 'lofi']);

const synthName = v => v?.startsWith('o_') ? 'Hammond organ' : v?.startsWith('p_') ? 'warm synth pads' : v?.startsWith('a_') ? 'arpeggiated synth' : v?.startsWith('b_') ? 'synth bass' : v ? 'synthesizer' : '';
const on = part => !!part && part.on !== false;

export function styleLine(chart, { guitar = true, power = 0, colour = 0 } = {}) {
  const p = chart.parts;
  const band = [
    on(p.drums) && (DRUMS[p.drums.voice] ?? 'live drum kit'),
    on(p.bass) && (BASS[p.bass.voice] ?? synthName(p.bass.voice)),
    guitar && on(p.gtr) && GTR[p.gtr.voice],
    on(p.keys) && (KEYS[p.keys.voice] ?? synthName(p.keys.voice)),
    on(p.synth) && synthName(p.synth.voice),
  ].filter(Boolean);
  const harmony = guitar && power > .5 ? 'root-fifth power chords' : colour > .25 ? 'rich ninth and thirteenth voicings' : '';
  return ['Instrumental', GENRE[chart.style] ?? chart.styleName.toLowerCase(), ...new Set(band), guitar ? '' : 'no guitar', harmony, MADE.has(chart.style) ? 'polished studio production' : 'live band recording, natural dynamics', 'no vocals']
    .filter(Boolean).join(', ');
}

export const unknownStyles = charts => [...new Set(charts.map(c => c.style))].filter(s => !GENRE[s]);
