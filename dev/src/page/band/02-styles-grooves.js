const METERS_MORE = {
  '12/8': { beats: 4, label: '12/8', unit: 'dotted quarter', qpm: 1.5 },
  '5/4': { beats: 5, label: '5/4', unit: 'quarter', groups: [3, 2] },
  '7/4': { beats: 7, label: '7/4', unit: 'quarter', groups: [4, 3] },
  '5/8': { beats: 5, label: '5/8', unit: 'eighth', scale: 0.5, groups: [3, 2] },
  '7/8': { beats: 7, label: '7/8', unit: 'eighth', scale: 0.5, groups: [2, 2, 3] },
  '9/8': { beats: 9, label: '9/8', unit: 'eighth', scale: 0.5, groups: [2, 2, 2, 3] },
  '11/8': { beats: 11, label: '11/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2] },
  // added with the drum machine; their grooves are written from the grouping (meterGroove)
  '2/4': { beats: 2, label: '2/4', unit: 'quarter' },
  '6/4': { beats: 6, label: '6/4', unit: 'quarter', groups: [3, 3] },
  '8/8': { beats: 8, label: '8/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 2] },
  '10/8': { beats: 10, label: '10/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 2, 2] },
  '13/8': { beats: 13, label: '13/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2, 2] },
  '15/8': { beats: 15, label: '15/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2, 2, 2] },
};

// One groove per metre, for any style that has no pattern of its own in it.
const METER_GROOVES_MORE = {
  '12/8': {
    sub: 3,
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', H: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo' },
      high: { K: 'x....xx..x..', S: '...X.....X.g', R: 'XooxooXooxoo' },
    },
    bass: { low: 'R.....5.....', mid: 'R..5..8..5.A', high: 'R.35.5R.35.A' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.uD.uD.uD.u' },
  },
  '5/4': {
    sub: 4,
    drums: {
      low: { K: 'x...........x.......', X: '........o.......o...', H: 'o.o.o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.....x.......', S: '........x.......x...', H: 'x.o.x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x...x.x.....', S: '........X.......X..g', H: 'x.x.x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........5.......', mid: 'R.......5...R...5...', high: 'R...R.5.R...R.5.8.5A' },
    strum: { low: 'D...........D.......', mid: 'D...D.U.D...D...D.U.', high: 'D.D.D.U.D.U.D.D.D.U.' },
  },
  '7/4': {
    sub: 4,
    drums: {
      low: { K: 'x...............x...........', X: '........o...........o.......', H: 'o.o.o.o.o.o.o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.........x.......x...', S: '........x...........x.......', H: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x.......x...x...x...', S: '........X...........X.....g.', H: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R...............5...........', mid: 'R.......5.......R.......5...', high: 'R...R.5.R...5.8.R...R.5.R..A' },
    strum: { low: 'D...............D...........', mid: 'D...D.U.D...D.U.D...D.U.D.U.', high: 'D.D.D.U.D.D.D.U.D.D.D.U.D.U.' },
  },
  '5/8': {
    sub: 2,
    drums: {
      low: { K: 'x.........', X: '......o...', H: 'X.o.o.X.o.' },
      mid: { K: 'x.........', S: '......x...', H: 'X.o.o.X.o.' },
      high: { K: 'x...o.....', S: '......X..g', H: 'X.x.o.X.x.' },
    },
    bass: { low: 'R.........', mid: 'R.....5...', high: 'R.3...5.8.' },
    strum: { low: 'D.........', mid: 'D.....D...', high: 'D.U.u.D.U.' },
  },
  '7/8': {
    sub: 2,
    drums: {
      low: { K: 'x.......x.....', X: '....o.......o.', H: 'x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x.x...', S: '....X.......X.', H: 'X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R.......5.....', mid: 'R...5...R.....', high: 'R.R.5...R.R.5A' },
    strum: { low: 'D.......D.....', mid: 'D...D...D...U.', high: 'D.U.D.U.D.U.U.' },
  },
  '9/8': {
    sub: 2,
    drums: {
      low: { K: 'x...........x.....', X: '....o.......o.....', H: 'x.x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x...x.....', S: '....x...........x.', H: 'x.x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x...x.x...', S: '....X.......X...X.', H: 'X.x.X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R...........5.....', mid: 'R.......5...R.....', high: 'R...R...5...R.5.A.' },
    strum: { low: 'D...........D.....', mid: 'D...D...D...D.....', high: 'D.U.D.U.D.U.D.U.U.' },
  },
  '11/8': {
    sub: 2,
    drums: {
      low: { K: 'x...........x.........', X: '......o...........o...', H: 'x.x.x.x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...........x.........', S: '......x...........x...', H: 'x.x.x.x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.........x.x.......', S: '......X...........X..g', H: 'X.x.x.X.x.x.X.x.x.X.x.' },
    },
    bass: { low: 'R...........5.........', mid: 'R.....R.....5.....R...', high: 'R...R.R...5.5...R.R.A.' },
    strum: { low: 'D...........D.........', mid: 'D.....D.....D.....D...', high: 'D.U.U.D.U.U.D.U.U.D.U.' },
  },
};

// Genres. Each names the sounds a player of that genre would reach for; presets inherit them.
const STYLES_MORE = {
  jazz: {
    name: 'Jazz Swing', desc: 'Ride and walking bass, comping piano', tempo: 150, meters: ['4/4'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { R: 'x..x.xx..x.x', P: '...x.....x..', K: 'o.....o.....' },
      mid: { R: 'x..x.xx..x.x', P: '...x.....x..', K: 'o..o..o..o..', S: '.....g.....g' },
      high: { R: 'X..x.xX..x.x', P: '...x.....x..', K: 'o..o..o..o.x', S: '..g..x..g.gX' },
    },
    bass: { low: 'R.....5.....', mid: 'R..3..5..A..', high: 'R..3..5..A..' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D....D......', mid: 'D....D...D..', high: '..D..D..D.D.' },
  },
  jazzwaltz: {
    name: 'Jazz Waltz', desc: 'Three in a bar, swung', tempo: 132, meters: ['3/4'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { R: 'x..x.xx..', P: '...x.....', K: 'o........' },
      mid: { R: 'x..x.xx..', P: '...x..x..', K: 'o........', S: '.....g...' },
      high: { R: 'X..x.xx..', P: '...x..x..', K: 'o.....o..', S: '..g..x..g' },
    },
    bass: { low: 'R........', mid: 'R..5..A..', high: 'R..3..5.A' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D........', mid: 'D.....D..', high: '...D..D..' },
  },
  gospel: {
    name: 'Gospel 12/8', desc: 'Church triplets, organ and piano', tempo: 66, meters: ['12/8'], sub: 3, swing: 0, genre: 'Soul, Funk & Gospel',
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', H: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo', Q: '...x.....x..' },
      high: { K: 'x....xx..x.x', S: '...X.....X.g', R: 'XooxooXooxoo', Q: '...x.....x..' },
    },
    bass: { low: 'R.....5.....', mid: 'R..5..8..5.A', high: 'R.35.5R.35.A' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'block', voice: 'o_gospel' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.dD.dD.dD.d' },
  },
  slowblues: {
    name: 'Slow Blues 12/8', desc: 'Late-night triplet blues', tempo: 60, meters: ['12/8'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', R: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo' },
      high: { K: 'x....xx..x..', S: '...X.....X.g', R: 'XooxooXooxoo' },
    },
    bass: { low: 'R.....5.....', mid: 'R..3..5..6.A', high: 'R.35.6b.65.A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_jazz' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.uD.uD.uD.u' },
  },
  twostep: {
    name: 'Country Two-Step', desc: 'Boom-chick bass, snare on two and four', tempo: 116, meters: ['4/4', '3/4'], sub: 4, swing: 0.06, genre: 'Folk & Country',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.......x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.......x.x.....', S: '....X.......X...', H: 'x.xxx.xxx.xxx.xx' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...R...5...', high: 'R...5...R...5..A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D...D.U.D...D.U.', high: 'D.U.D.U.D.U.D.U.' },
  },
  punk: {
    name: 'Punk', desc: 'Fast eighths, power chords', tempo: 176, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.x...x.x.x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '..X...X...X...X.', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'none', voice: 'o_combo', on: false },
    strum: { low: 'D.......D.......', mid: 'D.D.D.D.D.D.D.D.', high: 'D.D.D.D.D.D.D.D.' },
  },
  disco: {
    name: 'Disco', desc: 'Four on the floor, octave bass, strings', tempo: 118, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', H: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', S: '....x.......x...', O: '..x...x...x...x.', H: 'x...x...x...x...' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', O: '..x...x...x...x.', H: 'xx.xxx.xxx.xxx.x', Q: '....x.......x...' },
    },
    bass: { low: 'R.......R.......', mid: 'R.8.R.8.R.8.R.8.', high: 'R.8.R.8.R.8.R.8A' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'pad', voice: 'strings' },
    strum: { low: '....C.......C...', mid: 'm.m.C.m.m.m.C.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  house: {
    name: 'House', desc: 'Kick on every beat, offbeat bass, piano stabs', tempo: 124, meters: ['4/4'], sub: 4, swing: 0.04, swingUnit: 16, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', Y: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: '..R...R...R...R.', mid: '..R...R...R.8.R.', high: '..R.8.R...R.8.RA' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D...............', mid: '..D...D.....D...', high: '..D..DD...D..D..' },
  },
  afrobeat: {
    name: 'Afrobeat', desc: 'Interlocking guitar, open hats, organ', tempo: 108, meters: ['4/4'], sub: 4, swing: 0.06, swingUnit: 16, genre: 'World',
    drums: {
      low: { K: 'x.....x...x.....', X: '....x.......x...', H: 'x.xx.xx.x.xx.xx.' },
      mid: { K: 'x.....x...x...x.', S: '....x..g.g..x...', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x' },
      high: { K: 'x.x...x...x...x.', S: '....X..g.g..X..g', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x', Y: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.....5...R.....', mid: 'R..5..R...R.5.A.', high: 'R.g5..Rg.8R.5.A.' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..m.C...m...C...', mid: 'm.mmC.m.m.mmC.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  samba: {
    name: 'Samba', desc: 'Surdo pulse, nylon comping', tempo: 100, meters: ['4/4'], sub: 4, swing: 0.04, swingUnit: 16, genre: 'Latin & Brazilian',
    drums: {
      low: { K: 'x.......x.......', Y: 'xoxoxoxoxoxoxoxo' },
      mid: { K: 'x..xx...x..xx...', X: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x..xx..xx..xx..x', S: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo', Q: '..x...x...x...x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5R...5..5R...', high: 'R..5R..55..5R..A' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D.UD.U.UD.UD.U.U', high: 'D.UD.U.UD.UD.U.U' },
  },
  salsa: {
    name: 'Salsa', desc: 'Clave, tumbao bass, piano montuno', tempo: 96, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { X: '..x.x...x..x..x.', B: 'x.x.x.x.x.x.x.x.' },
      mid: { X: '..x.x...x..x..x.', B: 'x.xxx.x.x.xxx.x.', K: '...x.......x....', M: '......x.......x.' },
      high: { X: '..x.x...x..x..x.', B: 'x.xxx.x.x.xxx.x.', K: '...x.......x....', M: '......xx......xx', T: '....x.......x...' },
    },
    bass: { low: '......R.....5...', mid: '......R.....5...', high: '......R...R.5..A' },
    gtr: { part: 'none', voice: 'nylon', on: false }, keys: { part: 'arp', voice: 'piano' },
    strum: { low: 'D.......D.......', mid: 'D.D..D.DD..D.D..', high: 'D.D..D.DD..D.D..' },
  },
  cumbia: {
    name: 'Cumbia', desc: 'Güiro, offbeat bell, rolling bass', tempo: 92, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx' },
      mid: { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.', X: '....x.......x...' },
      high: { K: 'x.....x.x.....x.', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.', S: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.....5.R.....5.', high: 'R...5.5.R...5.5A' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..D...D...D...D.', mid: '..D...D...D...D.', high: '..DU..DU..DU..DU' },
  },
  rumba: {
    name: 'Rumba Flamenca', desc: 'Palmas and nylon rumba strum', tempo: 112, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { L: '....x.......x...', Y: 'x.x.x.x.x.x.x.x.' },
      mid: { L: '..x.x...x.x.x...', K: 'x.....x...x.....', X: '....x.......x...' },
      high: { L: '..x.x...x.x.x...', K: 'x.....x...x.....', S: '....x.......x...', Y: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5.R...R.5...', high: 'R...5.R...R.5..A' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D.DU.UD.D.DU.UD.', high: 'DUDU.UDUDUDU.UDU' },
  },
  synthwave: {
    name: 'Synthwave Outrun', desc: 'Driving 16th outrun bass, gated snare, pulse arpeggio over warm pads', tempo: 108, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.......x.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', H: 'xxxxxxxxxxxxxxxx', L: '....x.......x...' },
    },
    bass: { low: 'R.R.R.R.R.R.R.R.', mid: 'RRRRRRRRRRRRRRRR', high: 'R8R8R8R8R8R8R8R8' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_warm' }, synth: { part: 'arp', voice: 'a_pulse' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  dreamwave: {
    name: 'Synthwave Dreamwave', desc: 'Spacious half-feel pads, warm round bass and shimmering glass arps', tempo: 94, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...............', X: '........o.......', H: 'x...o...x...o...' },
      mid: { K: 'x.........x.....', S: '........X.......', H: 'x...o...x...o...' },
      high: { K: 'x.......x.x.....', S: '........X.......', H: 'x.o.x.o.x.o.x.o.' },
    },
    bass: { low: 'R...............', mid: 'R.........5.....', high: 'R.......5...8...' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_glass' }, synth: { part: 'arp', voice: 'a_glass' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D.......D...U...' },
  },
  bluegrass: {
    name: 'Bluegrass String Band', desc: 'Drumless cut-time boom-chuck acoustic guitar and two-feel upright bass', tempo: 114, meters: ['4/4'], sub: 4, swing: 0, drumsOn: false, genre: 'Folk & Country',
    drums: {
      low: { X: '....o.......o...' },
      mid: { X: '....o.......o...' },
      high: { X: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.......5.....A.', high: 'R...3...5...6..A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D...u...D...u...', mid: 'D...D.u.D...D.u.', high: 'D.u.D.u.D.u.D.u.' },
  },
  math58: {
    name: 'Math Rock 5/8', desc: 'Crisp 3+2 interlocking clean arpeggios and accented tight kit', tempo: 138, meters: ['5/8'], sub: 2, swing: 0, genre: 'Odd time',
    drums: {
      low: { K: 'x.........', X: '......o...', H: 'X.o.o.X.o.' },
      mid: { K: 'x.........', S: '......x...', H: 'X.o.o.X.o.' },
      high: { K: 'x...o.....', S: '......X..g', H: 'X.x.o.X.x.' },
    },
    bass: { low: 'R.........', mid: 'R.....5...', high: 'R.3...5.8.' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D.........', mid: 'D.....D...', high: 'D.U.u.D.U.' },
  },
  hiphop: {
    name: 'Boom Bap', desc: 'Swung kick and snare, dusty keys', tempo: 88, meters: ['4/4'], sub: 4, swing: 0.36, swingUnit: 16, laidBack: 5, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x......x..x.....', S: '....x.......x...', H: 'x...x...x...x...' },
      mid: { K: 'x......x..x.....', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x......x.xx...x.', S: '....X.......X..g', H: 'x.x.x.x.x.x.x.xo' },
    },
    bass: { low: 'R.........R.....', mid: 'R......R..R.....', high: 'R......R.gR...5.' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D...............', mid: 'D.....D.........', high: 'D.....D...D.....' },
  },
  trap: {
    name: 'Trap', desc: 'Half-time snare, rolling hats, 808 bass', tempo: 140, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x......x..x.....', S: '........X.......', H: 'x.x.x.xxx.x.x.xx' },
      high: { K: 'x......x..x..x..', S: '........X.......', L: '........x.......', H: 'xxx.x.xxxxx.x.xx' },
    },
    bass: { low: 'R.........R.....', mid: 'R......R..R.....', high: 'R......R..R..R..' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_dark' }, synth: { part: 'riff', voice: 'k_bell' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  ska: {
    name: 'Ska', desc: 'Offbeat skank, walking bass', tempo: 160, meters: ['4/4'], sub: 4, swing: 0, genre: 'Reggae & Caribbean',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: '..x...x...x...x.' },
      mid: { K: 'x.......x.......', S: '....x.......x...', H: '..x...x...x...x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.', O: '..x...x...x...x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...3...5...6...', high: 'R.3.5.6.8.6.5.3.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..D.......D.....', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  dembow: {
    name: 'Reggaeton', desc: 'Dembow riddim, synth bass', tempo: 95, meters: ['4/4'], sub: 4, swing: 0, genre: 'Reggae & Caribbean',
    drums: {
      low: { K: 'x...x...x...x...', S: '...x......x.....' },
      mid: { K: 'x...x...x...x...', S: '...x..x....x..x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '...x..x....x..x.', H: 'xxxxxxxxxxxxxxxx', L: '...x..x....x..x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R..R....R..R....', high: 'R..R..R.R..R..RA' },
    gtr: { part: 'none', voice: 'nylon', on: false }, keys: { part: 'pad', voice: 'p_air' }, synth: { part: 'riff', voice: 'k_pluck' },
    strum: { low: 'D...............', mid: 'D..D....D..D....', high: 'D..D..D.D..D..D.' },
  },
  celtic: {
    name: 'Celtic 6/8', desc: 'Jig lilt, bodhrán and strummed acoustic', tempo: 112, meters: ['6/8'], sub: 6, swing: 0, genre: 'World',
    drums: {
      low: { K: 'x.....x.....', Y: 'x.x.x.x.x.x.' },
      mid: { K: 'x.....x.....', M: 'x.ox.ox.ox.o', Y: 'x.x.x.x.x.x.' },
      high: { K: 'x...x.x.....', M: 'X.ox.oX.ox.o', T: '....x.....x.', Y: 'x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........', mid: 'R.....5.....', high: 'R...5.R...5A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'D.....D.....', mid: 'D.uD.uD.uD.u', high: 'D.uD.uD.uD.u' },
  },
  prog: {
    name: 'Odd-time Rock', desc: 'Prog and math rock in sevens, fives and nines', tempo: 120, meters: ['7/8'], sub: 2, swing: 0, genre: 'Odd time',
    drums: {
      low: { K: 'x.......x.....', X: '....o.......o.', H: 'x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x.x...', S: '....X.......X.', R: 'X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R.......5.....', mid: 'R...5...R.R...', high: 'R.R.5...R.R.5A' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'pad', voice: 'o_rock' },
    strum: { low: 'D.......D.....', mid: 'D...D...D...U.', high: 'D.U.D.U.D.U.U.' },
  },

  // ── heavy library v1 (1 Dec 2026): ten heavy and progressive bands. Guitar strum letters on the power and chug
  // parts: P is a palm-muted stroke, anything else rings. The bass's K follows the kick. ──
  thrash: {
    name: 'Thrash Metal', desc: 'Downpicked eighths, the skank beat, double kick when it lifts', tempo: 184, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '..X...X...X...X.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '..X...X...X...X.', C: 'x...x...x...x...' },
    },
    bass: { low: 'K', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.....P.A.P.....', mid: 'A.P.P.P.A.P.P.P.', high: 'A.PPA.PPA.PPA.PP' },
  },
  nwobhm: {
    name: 'Classic Metal Gallop', desc: 'Galloping bass and guitars, a straight beat on top', tempo: 160, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.....x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.xxx.xxx.xxx.xx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.RRR.RRR.RRR.RR', high: 'R.RRR.RRR.RRR.RR' },
    gtr: { part: 'chug', voice: 'crunch' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.......A.......', mid: 'A.PPP.PPP.PPP.PP', high: 'A.PPA.PPA.PPA.PP' },
  },
  powermetal: {
    name: 'Power Metal', desc: 'Racing double kick, sixteenth-note guitars, strings behind', tempo: 168, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', C: 'X...x...X...x...' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'pad', voice: 'strings' },
    strum: { low: 'A.......A.......', mid: 'APPPPPPPAPPPPPPP', high: 'APPPAPPPAPPPAPPP' },
  },
  doom: {
    name: 'Doom', desc: 'Slow and enormous: ringing power chords, half-time drums', tempo: 66, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x...............', S: '........X.......', R: 'x.......x.......' },
      mid: { K: 'x.......x.x.....', S: '........X.......', R: 'x...x...x...x...' },
      high: { K: 'x.....x.x.x.....', S: '........X.......', C: 'X...x...x...x...' },
    },
    bass: { low: 'R...............', mid: 'K', high: 'K' },
    gtr: { part: 'power', voice: 'heavy' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A...............', mid: 'A.......A.......', high: 'A.....A.A.......' },
  },
  stoner: {
    name: 'Stoner Rock', desc: 'Fuzz riffs with the sixteenths leaning back', tempo: 104, meters: ['4/4'], sub: 4, swing: 0.1, swingUnit: 16, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x..x..x...x.x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x..x..x...x.x..x', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'power', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A.........A.....', mid: 'A..A..A...A.A...', high: 'A..A..A...A.A..A' },
  },
  death: {
    name: 'Death Metal', desc: 'Tremolo-picked riffs over double kick and blast beats', tempo: 190, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.xx....x.xx....', S: '........X.......', C: 'x...x...x...x...' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.PP....A.PP....', mid: 'APPPPPPPAPPPPPPP', high: 'APPPAPPPAPPPAPPP' },
  },
  blackmetal: {
    name: 'Black Metal', desc: 'Tremolo-strummed minor chords, blast beats, a cold hall', tempo: 150, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', R: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x...x...x...x...' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'strum', voice: 'heavy' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'D...D...D...D...', mid: 'DUDUDUDUDUDUDUDU', high: 'DUDUDUDUDUDUDUDU' },
  },
  djent: {
    name: 'Djent', desc: 'Syncopated low chugs locked to the kick, the hands in half-time', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x..x..x.........', S: '........X.......', H: 'x...x...x...x...' },
      mid: { K: 'x.xx..x..x.x..x.', S: '........X.......', C: 'x...x...x...x...' },
      high: { K: 'xx.x.xx.x.xx.x.x', S: '........X.......', C: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'A..P..P.........', mid: 'P.PP..A..P.P..A.', high: 'PP.P.PA.P.PP.A.P' },
  },
  thall: {
    name: 'Thall', desc: 'Subterranean B0 downtuned chugs, dissonant pitch-bends, cavernous half-time collapse', tempo: 76, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    downtune: -12, bassLo: 23, thall: true,
    drums: {
      low: { K: 'X.........x.....', S: '........X.......', C: 'X...............' },
      mid: { K: 'X..x..X.x...x.X.', S: '........X.......', H: 'X...x...X...x...', C: 'X...............' },
      high: { K: 'X.xx..X..x.X..xx', S: '........X.......', C: 'X...x...X...x...', R: '..x...x...x...x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'p_dark', on: true },
    strum: { low: 'A.........P.....', mid: 'A..P..P.A...P.A.', high: 'A.PP..A..P.A..PP' },
  },
  hardcore: {
    name: 'Hardcore Punk', desc: 'The D-beat: kick on one, the and of two, the and of three', tempo: 188, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....X.......X...', O: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.....x...x.....', S: '....X.......X...', C: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'none', voice: 'o_combo', on: false },
    strum: { low: 'A.......A.......', mid: 'A.A.A.A.A.A.A.A.', high: 'A.A.A.A.A.A.A.A.' },
  },
  prog70s: {
    name: 'Symphonic Prog', desc: 'Organ, string pads and a bass that plays tunes', tempo: 104, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', X: '....o.......o...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.x.....', S: '....x.......x..g', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x...x.', S: '....X.......X.gg', R: 'X.x.x.x.X.x.x.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...8...5.3.', high: 'R.8.5.8.R.8.5.3A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_rock' }, synth: { voice: 'p_strings', part: 'pad' },
    strum: { low: 'D.......D.......', mid: 'D...D.U...U.D...', high: 'D.DUD.U.D.DUD.U.' },
  },

  // ── synth styles (synth engine v1, 29 Nov 2026): each played on the machines that made it ──
  synthpop: {
    name: 'Synth-pop', desc: 'Drum machine, pulsing bass, poly synth chords and a square lead that answers', tempo: 118, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.....x.x.x.....', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo', O: '..............x.' },
    },
    drumsB: { mid: { K: 'x.....x.x.....x.' }, high: { K: 'x.....x.x.x...x.', S: '....X.......X.x.' } },
    bass: { low: 'R...R...R...R...', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R8R.R.R.R8R.5.' },
    gtr: { part: 'funk', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_poly' }, synth: { part: 'answer', voice: 'l_square' },
    strum: { low: 'D.......D.......', mid: '....C.......C...', high: '..C...C...C...C.' },
  },
  italo: {
    name: 'Italo Disco', desc: 'Octave bass, four on the floor, a pulse arpeggio and a string machine', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '....x.......x...', O: '..x...x...x...x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.xxx.xxx.xxx.xx', B: '...x......x..x..' },
    },
    bass: { low: 'R.8.R.8.R.8.R.8.', mid: 'R.8.R.8.R.8.R.8.', high: 'R8R8R8R8R8R8R858' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_strings' }, synth: { part: 'arp', voice: 'a_pulse' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  citypop: {
    name: 'City Pop', desc: 'Tokyo, 1982: slap bass, FM keys, cutting guitar, a mallet line that answers', tempo: 104, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.....x...x.....', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....x..g....x...', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g..X...', H: 'xoxoxoxoxoxoxo..', O: '..............x.', Q: '....x.......x...' },
    },
    bass: { low: 'R.......R.....5.', mid: 'R..8..R.R.5..8.A', high: 'R.8g.8R.gR.58.6A' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'k_fmep' }, synth: { part: 'answer', voice: 'k_mallet' },
    strum: { low: 'D.......D.......', mid: 'm.m.C.m.m.m.C.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  gfunk: {
    name: 'G-funk', desc: 'West Coast, 1993: a slow bounce, a sliding mono bass, a high sine lead that answers', tempo: 92, meters: ['4/4'], sub: 4, swing: 0.32, swingUnit: 16, laidBack: 4, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.........x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', L: '....x.......x...', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x.x...x...x..x..', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo', O: '..............x.' },
    },
    bass: { low: 'R.........R.....', mid: 'R.....R..8R..5.A', high: 'R..8..R.8R..5.bA' },
    gtr: { part: 'funk', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' }, synth: { part: 'answer', voice: 'l_sine' },
    strum: { low: 'D.........D.....', mid: 'D.....D...D.....', high: 'D..U..D...D..U..' },
  },
  trance: {
    name: 'Trance', desc: 'Four on the floor, a rolling offbeat bass, supersaw chords and a gated arp', tempo: 138, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', Q: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: '..R...R...R...R.', mid: '.RRR.RRR.RRR.RRR', high: '.RRR.RR8.RRR.R8R' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_super' }, synth: { part: 'arp', voice: 'a_trance' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  acid: {
    name: 'Acid House', desc: 'Chicago, 1987: a squelching bass line that slides, a drum machine and organ stabs', tempo: 124, meters: ['4/4'], sub: 4, swing: 0.06, swingUnit: 16, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.R.R8R.R.R.R8R.', mid: 'R.R8.RbR.R8.R5bR', high: 'RR8R.bR8RRbR8.5R' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'k_stab', on: false }, synth: { part: 'stabs', voice: 'k_stab' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D..DD...D..D..' },
  },
  chiptune: {
    name: 'Chiptune', desc: 'An 8-bit console: a square-wave lead, a pulse arpeggio, a triangle bass and noise drums', tempo: 150, meters: ['4/4', '3/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x.....', S: '....x.......x.x.', H: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.8.R.R.R.8.R.', high: 'R8R8R8R8R8R8R858' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'arp', voice: 'c_square' }, synth: { part: 'lead', voice: 'l_chip' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  electropop: {
    name: 'Electropop', desc: 'Modern synth pop: a sub bass, chords that pump with the kick, plucks', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.......x.......', L: '....x.......x...', H: '..x...x...x...x.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '....x.......x...', L: '....X.......X...', H: 'xxxxxxxxxxxxxxxx', O: '..x...x...x...x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.....R...R.....', high: 'R..R..R...R..R..' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_future' }, synth: { part: 'arp', voice: 'k_pluck' },
    strum: { low: 'D...............', mid: 'D.....D...D.....', high: 'D..D..D...D..D..' },
  },
};

// Sounds each genre reaches for. The recorded kit suits acoustic genres; electronic genres get a drum machine.
// every acoustic style plays a recorded kit; only machine genres keep the drum machine
const KIT_MORE = {
  rock: 'rock', punk: 'rock', prog: 'rock', indie: 'rock', shuffle: 'rock',
  metal: 'punch', funk: 'tight', disco: 'tight', ska: 'tight', reggae: 'tight', afrobeat: 'tight', salsa: 'tight', cumbia: 'tight',
  motown: 'vintage', neosoul: 'vintage', hiphop: 'vintage', slowblues: 'virtuosity',
  jazz: 'jazz', jazzwaltz: 'jazz', bossa: 'jazz', folk: 'jazz',
  // band polish v1: the two kits added in quality v5. Lo-fi hip-hop on the kit recorded through one old microphone;
  // the songs that leave the drums bare (ballads, 6/8 soul, gospel, country) on Virtuosity, whose every stroke is its own
  lofi: 'lofi', ballad: 'virtuosity', sixeight: 'virtuosity', gospel: 'virtuosity', country: 'virtuosity', twostep: 'virtuosity',
  // the drum machines (synth engine v1): each machine genre on the machine that made it
  house: 'e909', synthwave: 'e80s', dreamwave: 'e80s', trap: 'e808', dembow: 'e808', synthpop: 'e80s', italo: 'e808', gfunk: 'e808', trance: 'e909', acid: 'e909',
  chiptune: 'chip', electropop: 'e909', citypop: 'tight', math58: 'tight', bluegrass: 'vintage',
  // Punch is the heavy default. Metal remains available for older saves.
  thrash: 'punch', nwobhm: 'punch', powermetal: 'punch', doom: 'punch', death: 'punch', blackmetal: 'punch', djent: 'punch', thall: 'punch',
  stoner: 'rock', hardcore: 'rock', prog70s: 'rock',
};
const BASS_MORE = { thrash: 'pick', nwobhm: 'pick', powermetal: 'pick', doom: 'pick', stoner: 'pick', death: 'pick', blackmetal: 'pick', djent: 'pick', thall: 'pick', hardcore: 'pick', prog70s: 'pick', math58: 'pick', bluegrass: 'upright', dreamwave: 'b_round', jazz: 'upright', jazzwaltz: 'upright', slowblues: 'finger', samba: 'upright', salsa: 'upright', rumba: 'upright', house: 'b_house', synthwave: 'b_outrun', trap: 'b_808', dembow: 'b_808', hiphop: 'b_sub', synthpop: 'b_pulse', italo: 'b_outrun', citypop: 'b_fm', gfunk: 'b_round', trance: 'b_round', acid: 'b_acid', chiptune: 'b_chip', electropop: 'b_sub', punk: 'pick', prog: 'pick', disco: 'finger', celtic: 'upright', cumbia: 'finger', gospel: 'finger', ska: 'finger', afrobeat: 'finger', twostep: 'finger' };

// The synth player: what each style would reach for (styles that play it by default name it themselves). [sound, part]
const SYNTH_FOR = {
  pop: ['p_air', 'pad'], ballad: ['p_strings', 'pad'], funk: ['l_saw', 'answer'], shuffle: ['l_saw', 'answer'], folk: ['p_air', 'pad'],
  rock: ['p_strings', 'pad'], metal: ['p_dark', 'pad'], indie: ['a_glass', 'arp'], sixeight: ['p_strings', 'pad'], neosoul: ['l_sine', 'answer'],
  country: ['p_air', 'pad'], motown: ['p_strings', 'pad'], reggae: ['l_square', 'answer'], bossa: ['p_air', 'pad'], lofi: ['a_bell', 'arp'],
  jazz: ['p_air', 'pad'], jazzwaltz: ['p_air', 'pad'], gospel: ['p_strings', 'pad'], slowblues: ['l_saw', 'answer'], twostep: ['p_air', 'pad'],
  punk: ['l_square', 'riff'], disco: ['k_brass', 'stabs'], house: ['k_stab', 'stabs'], afrobeat: ['k_brass', 'answer'], samba: ['p_air', 'pad'],
  salsa: ['k_brass', 'stabs'], cumbia: ['l_square', 'answer'], rumba: ['p_air', 'pad'], hiphop: ['l_sine', 'answer'], ska: ['k_brass', 'answer'],
  celtic: ['p_air', 'pad'], prog: ['l_saw', 'answer'],
  thrash: ['p_dark', 'pad'], nwobhm: ['l_saw', 'answer'], powermetal: ['p_strings', 'pad'], doom: ['p_dark', 'pad'], stoner: ['l_saw', 'answer'],
  death: ['p_dark', 'pad'], blackmetal: ['p_dark', 'pad'], djent: ['p_air', 'pad'], thall: ['p_dark', 'pad'], hardcore: ['l_square', 'riff'],
};

// Every style's family, for the preset shelf and the style picker.
const STYLE_GENRE = {
  pop: 'Pop & Indie', ballad: 'Pop & Indie', indie: 'Pop & Indie', funk: 'Soul, Funk & Gospel', shuffle: 'Jazz & Blues', folk: 'Folk & Country',
  rock: 'Rock, Punk & Prog', metal: 'Metal', sixeight: 'Soul, Funk & Gospel', neosoul: 'Soul, Funk & Gospel', country: 'Folk & Country',
  motown: 'Soul, Funk & Gospel', reggae: 'Reggae & Caribbean', bossa: 'Latin & Brazilian', lofi: 'Electronic & Dance',
};

return { METERS_MORE, METER_GROOVES_MORE, STYLES_MORE, KIT_MORE, BASS_MORE, SYNTH_FOR, STYLE_GENRE };
})();
__mods["styles"] = (() => {
const { METERS_MORE, METER_GROOVES_MORE, STYLES_MORE } = __mods["genres"];
// Style library: grooves, bass roles, guitar and keys parts.
// Patterns are strings over the bar's step grid. Velocity symbols:
//   X accent  x normal  o soft  g ghost  . rest
// Grid: `sub` steps per beat (4 = sixteenths, 3 = triplets / 6/8 eighths... see METERS).

const METERS = {
  '4/4': { beats: 4, label: '4/4', unit: 'quarter' },
  '3/4': { beats: 3, label: '3/4', unit: 'quarter' },
  '6/8': { beats: 2, label: '6/8', unit: 'dotted quarter' },
};

const VEL = { X: 118, x: 96, o: 70, g: 38 };

// Drum lanes: K kick, S snare, X side-stick, H closed hat, O open hat, P pedal hat,
// R ride, B ride bell, C crash, T tom hi, M tom mid, F floor tom, L clap, Z brush swirl.
// Each style: low / mid / high groove (selected from section energy 1–2 / 3 / 4–5).

const STYLES = {
  pop: {
    name: 'Pop Rock', desc: 'Driving eighths, big chorus', tempo: 112, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.o.....', X: '....x.......x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x.x.....', S: '....X..g....X...', O: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...' },
    },
    drumsB: {
      low: { K: 'x.......x.o...o.' },
      mid: { K: 'x.....x.x.....x.', H: 'x.o.x.o.x.o.x...', O: '..............x.' },
      high: { K: 'x.....x.x.x...x.', S: '....X..g....X.g.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.RA', high: 'R.R.R.R.R.R.8.RA' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'pad', voice: 'p_warm' },
    strum: { low: 'D.......D...D.U.', mid: 'D...D.U..UD.D.U.', high: 'D.D.D.U.D.DUD.U.' },
  },
  ballad: {
    name: 'Ballad', desc: 'Slow, open, lots of room', tempo: 72, meters: ['4/4', '3/4', '6/8'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x...............', X: '........o.......', H: 'o...o...o...o...' },
      mid: { K: 'x.........x.....', X: '........x.......', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.........x.....', S: '........X.......', R: 'x...x...x...x...' },
    },
    bass: { low: 'R...............', mid: 'R.......5.......', high: 'R.......R...5...' },
    gtr: { part: 'arp', voice: 'nylon', on: false }, keys: { part: 'ballad', voice: 'piano' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D.U.D...' },
  },
  funk: {
    name: 'Funk', desc: 'Sixteenth pocket, ghost notes', tempo: 100, meters: ['4/4'], sub: 4, swing: 0.08,
    drums: {
      low: { K: 'x.....x...x.....', S: '....x..g.g..x..g', H: 'xoxoxoxoxoxoxoxo' },
      mid: { K: 'x.x...x...x..x..', S: '....X..g.g..X..g', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g.gX..g', H: 'xoxoxoxXxoxoxoxo' },
    },
    bass: { low: 'R.....R...R.....', mid: 'R..g8.R...R.g.5A', high: 'R.g8..Rg8.R.g5RA' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: '....C.......C...', mid: 'm.m.C.m.m.mmC.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  shuffle: {
    name: 'Blues Shuffle', desc: 'Triplet swing, boogie bass', tempo: 96, meters: ['4/4'], sub: 3, swing: 0,
    drums: {
      low: { K: 'x.....x.....', X: '...x.....x..', R: 'x.xx.xx.xx.x' },
      mid: { K: 'x.....x.....', S: '...x.....x..', H: 'x.xx.xx.xx.x' },
      high: { K: 'x..x..x..x..', S: '...X.....X..', R: 'X.xX.xX.xX.x' },
    },
    bass: { low: 'R.....5.....', mid: 'R.35.6b.65.3', high: 'R.35.6b.65.3' },
    gtr: { part: 'boogie', voice: 'crunch' }, keys: { part: 'comp', voice: 'o_jazz' },
    strum: { low: 'D.....D.....', mid: 'D..d.uD..d.u', high: 'D.uD.uD.uD.u' },
  },
  folk: {
    name: 'Folk', desc: 'Boom-chick, fingerpicked', tempo: 104, meters: ['4/4', '3/4'], sub: 4, swing: 0,
    drums: {
      low: { K: '................', Z: 'x...x...x...x...' },
      mid: { K: 'x.......x.......', X: '....x.......x...', Y: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.......x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.', Q: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.......5.......', high: 'R...5...R...5..A' },
    gtr: { part: 'travis', voice: 'acoustic' }, keys: { part: 'block', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D...D.U.D...D.U.', high: 'D.D.D.U.D.DUD.U.' },
  },
  rock: {
    name: 'Hard Rock', desc: 'Power chords, wide guitars', tempo: 132, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.x.....x.x.....', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x...x.', S: '....X.......X...', R: 'X.x.X.x.X.x.X.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A...............', mid: 'PPPPAPPPPPPPAPPP', high: 'APAPAPAPAPAPAPAP' },
  },
  metal: {
    name: 'Metal', desc: 'Tight chugs, double kick', tempo: 150, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.....x.x.......', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x...x...x...x...' },
      high: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', C: 'X...x...X...x...' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'A.....P.P.......', mid: 'PPPPAPPPPPPPAPPP', high: 'PPPPPPPPPPPPPPPP' },
  },
  indie: {
    name: 'Indie Drive', desc: 'Motorik pulse, chiming arpeggios', tempo: 124, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x...x...x...x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.x.x...x.x.x...', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', O: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.R.R.R.R.R.R.R.', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.8.' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'p_air' },
    strum: { low: 'D.......D.......', mid: 'D...D.U..UD.D.U.', high: 'D.DUD.DUD.DUD.DU' },
  },
  sixeight: {
    name: '6/8 Soul', desc: 'Rolling triplet ballad', tempo: 58, meters: ['6/8'], sub: 6, swing: 0,
    drums: {
      low: { K: 'x...........', X: '......o.....', H: 'o.o.o.o.o.o.' },
      mid: { K: 'x.....x.....', S: '......x.....', H: 'x.o.o.x.o.o.' },
      high: { K: 'x...x.x.....', S: '......X.....', R: 'x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........', mid: 'R.....5.....', high: 'R...5.R...3A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_soft' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: 'D...........', mid: 'D.....D.....', high: 'D.u.d.D.u.d.' },
  },
  neosoul: {
    name: 'Neo-Soul', desc: 'Lazy pocket, Rhodes, extended chords', tempo: 84, meters: ['4/4'], sub: 4, swing: 0.36, swingUnit: 16, laidBack: 9,
    drums: {
      low: { K: 'x.......x.x.....', X: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.....x...x..x..', S: '....x..g....x.g.', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g..X.g.', H: 'xoxoxoxXxoxoxoxo' },
    },
    drumsB: { mid: { K: 'x.....x...x...x.', S: '....x..g....x.gg' } },
    bass: { low: 'R.........R.....', mid: 'R.....R..gR.5..A', high: 'R..8..R.gR..5.6A' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: 'D.........D.....', mid: 'D.....D.U.....D.', high: 'D..U..D.U..D..U.' },
  },
  country: {
    name: 'Americana', desc: 'Train beat, boom-chick bass', tempo: 112, meters: ['4/4', '3/4'], sub: 4, swing: 0.1,
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', Y: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.......x.......', S: 'ggggxgggggggxggg', H: 'x...x...x...x...' },
      high: { K: 'x.......x.......', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.', Q: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...R...5...', high: 'R...5...R...5.3A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.......D...D.U.', mid: 'D...D.U.D...D.U.', high: 'D.U.D.U.D.U.D.UU' },
  },
  motown: {
    name: 'Motown Soul', desc: 'Snare on every beat, melodic bass', tempo: 118, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: 'x...x...x...x...', H: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...' },
      high: { K: 'x.x...x.x.x.....', S: 'X...X...X...X...', H: 'x.x.x.x.x.x.x.x.', Q: 'x.x.X.x.x.x.X.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5R.8.R..6.5A.', high: 'R.58R.8.R..63.A.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'pulse', voice: 'piano' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: '....C.......C...', mid: '....C.......C...', high: '..C.C...C.C.C...' },
  },
  reggae: {
    name: 'Reggae', desc: 'One-drop, offbeat skank', tempo: 76, meters: ['4/4'], sub: 4, swing: 0.15,
    drums: {
      low: { K: '........x.......', X: '........x.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: '........x.......', X: '........x.......', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x...x...x...x...', S: '........x.......', H: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R...5...', mid: '..R.R...R.5.6...', high: 'R.R...R.5.5.6.A.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'bubble', voice: 'o_bubble' },
    strum: { low: '....C.......C...', mid: '....C.......C...', high: '..C...C...C...C.' },
  },
  bossa: {
    name: 'Bossa Nova', desc: 'Nylon comping, cross-stick clave', tempo: 132, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'o..o....o..o....', X: 'x..x..x...x..x..', Y: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'o..oo..oo..oo..o', X: 'x..x..x...x..x..', H: 'oooooooooooooooo' },
      high: { K: 'x..ox..ox..ox..o', X: 'x..x..x...x..x..', R: 'x.oxx.oxx.oxx.ox' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5....R..5....', high: 'R..5R..5R..5R..5' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.....U.....U...', mid: 'D..U..U...U..U..', high: 'D..U..U.D.U..U..' },
  },
  lofi: {
    name: 'Lo-fi Hip-Hop', desc: 'Dusty swung beat, jazzy keys', tempo: 78, meters: ['4/4'], sub: 4, swing: 0.42, swingUnit: 16, laidBack: 6,
    drums: {
      low: { K: 'x.........x.....', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x.....x.x.x.....', S: '....X.......X..g', H: 'xoxoxoxoxoxoxoxo' },
    },
    drumsB: { mid: { K: 'x.....x...x..x..' }, high: { K: 'x.....x.x.x..x..' } },
    bass: { low: 'R.........R.....', mid: 'R.....R...R..5..', high: 'R.....R.R.R..5.A' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D...........D...', mid: 'D.....D...D.....', high: 'D..U..D...D..U..' },
  },
};

// Grooves for meters a style doesn't define natively (3/4 and 6/8 fallbacks).
const METER_GROOVES = {
  '3/4': {
    sub: 4,
    drums: {
      low: { K: 'x...........', X: '....o...o...', H: 'o.o.o.o.o.o.' },
      mid: { K: 'x...........', S: '....x...x...', H: 'x.o.x.o.x.o.' },
      high: { K: 'x.....x.....', S: '....X...X...', R: 'x...x...x...' },
    },
    bass: { low: 'R...........', mid: 'R.......5...', high: 'R...5...R...' },
    strum: { low: 'D...........', mid: 'D...D.U.D.U.', high: 'D.D.D.U.D.U.' },
  },
  '6/8': {
    sub: 6,
    drums: STYLES.sixeight.drums, bass: STYLES.sixeight.bass, strum: STYLES.sixeight.strum,
  },
};

// Picking patterns for arpeggios: entries are string-role indices
// b = bass (lowest chord string), 1.. = strings above the bass in grip order, '.' rest.
const ARP = {
  16: { low: 'b...2...3...4...', mid: 'b.2.3.4.5.4.3.2.', high: 'b.3.2.4.3.5.4.3.' },
  12: { low: 'b.....3.....', mid: 'b.3.4.5.4.3.', high: 'b34534b34534' },
};

// Travis picking: thumb alternates bass strings, fingers pinch the top.
const TRAVIS = { 16: 'b.5.a.4.b.5.a.4.', 12: 'b.5.a.4.b.5.' };

// Builds: crescendo into a bigger section (velocities are scaled up across the bar by the arranger).
const BUILD_FILLS = {
  16: [
    { K: 'x.......x.......', S: '........x.x.xxxx' },
    { K: 'x...x...x...x...', S: 'x.x.x.x.xxxxxxxx' },
    { K: 'x.......x.......', S: '........xxxx', T: '............xx..', F: '..............xx' },
  ],
  12: [{ K: 'x.....x.....', S: '......xxxxxx' }],
};
// Drop-downs into a quieter section: a light, short figure.
const SOFT_FILLS = {
  16: [{ K: 'x...............', S: '............o.o.' }, { K: 'x.......x.......', X: '....x.......x.x.' }],
  12: [{ K: 'x...........', S: '.........o.o' }],
};

const DRUM_FILLS = {
  16: [
    { K: 'x...............', S: '........o.x.x.X.' },
    { K: 'x.......x.......', S: '....x...X.x.....', T: '............x...', M: '.............x..', F: '..............xx' },
    { K: 'x...............', S: '........xoxo....', T: '............x.x.', F: '..............xx' },
    { K: 'x...x...x...x...', S: '....x.......xxxX' },
  ],
  12: [
    { K: 'x...........', S: '......x.x.X.' },
    { K: 'x...........', S: '......x..x..', T: '.........x..', F: '..........xx' },
  ],
};

// ── band director v1: genre fills ──
// A fill is written as steps separated by spaces, each step "." or lane+velocity pairs ("SxKx" = snare and kick).
// They are written on a sixteenth grid (g16) or a triplet grid (g12) and placed at the end of a bar; `fillPattern`
// fits one to any grid. Sizes are in beats: .5 is a pickup into the next bar, 1 a beat, 2 half a bar, 4 a whole bar.
// Sources: stock fills per style (Drummer's Bible; train beat: the snare roll's last two strokes on the floor tom with
// the kick going on; one drop: toms and laid-back hats, crashes barely used; jazz: the ride keeps time through a fill
// and a kick "bomb" sets up the one; salsa: the abanico, a short roll into a rimshot, before a new section).
const FILL_FAMILY = {
  pop: 'rock', rock: 'rock', indie: 'rock', punk: 'rock', ska: 'rock', citypop: 'rock', motown: 'rock', prog: 'rock', nwobhm: 'rock', stoner: 'rock', hardcore: 'rock', prog70s: 'rock',
  shuffle: 'shuffle', slowblues: 'shuffle', gospel: 'shuffle', sixeight: 'shuffle',
  jazz: 'jazz', jazzwaltz: 'jazz',
  funk: 'funk', neosoul: 'funk', afrobeat: 'funk', gfunk: 'funk', disco: 'funk',
  bossa: 'latin', samba: 'latin', salsa: 'latin', cumbia: 'latin', rumba: 'latin',
  reggae: 'reggae',
  country: 'country', twostep: 'country',
  metal: 'metal', thrash: 'metal', powermetal: 'metal', doom: 'metal', death: 'metal', blackmetal: 'metal', djent: 'metal', thall: 'metal',
  house: 'electronic', trance: 'electronic', acid: 'electronic', synthwave: 'electronic', synthpop: 'electronic', electropop: 'electronic', italo: 'electronic', chiptune: 'electronic', trap: 'electronic', dembow: 'electronic',
  hiphop: 'hiphop', lofi: 'hiphop',
  ballad: 'soft', folk: 'soft', celtic: 'soft',
};
/** How each family fills: its grid, which lanes keep time through a fill, whether it crashes into the one, how loud. */
const FILL_TRAITS = {
  rock: { grid: 16, keep: '', crash: true, vel: 1, kickUnder: true },
  shuffle: { grid: 12, keep: '', crash: true, vel: 0.95, kickUnder: false },
  jazz: { grid: 12, keep: 'RBP', crash: true, vel: 0.82, kickUnder: false },
  funk: { grid: 16, keep: '', crash: true, vel: 0.95, kickUnder: false },
  latin: { grid: 16, keep: 'BY', crash: true, vel: 0.85, kickUnder: false },
  reggae: { grid: 16, keep: '', crash: false, vel: 0.9, kickUnder: false },
  country: { grid: 16, keep: '', crash: true, vel: 0.92, kickUnder: true },
  metal: { grid: 16, keep: '', crash: true, vel: 1, kickUnder: false },
  electronic: { grid: 16, keep: 'K', crash: true, vel: 0.95, kickUnder: false },
  hiphop: { grid: 16, keep: '', crash: false, vel: 0.9, kickUnder: false },
  soft: { grid: 16, keep: '', crash: false, vel: 0.75, kickUnder: false },
};
const GENRE_FILLS = {
  rock: {
    16: {
      0.5: ['Sx SX', 'So Sx'],
      1: ['Sx Sx Sx SX', 'Sx Sx Tx Fx', 'Tx Tx Fx FX', 'SX . Sx Sx'],
      2: ['Sx . Sx Sx Sx Sx Sx SX', 'Sx Sx Tx Tx Mx Mx Fx FX', 'SX . Tx . Mx . FX Fx', 'So Sx Sx Sx Tx Tx Fx FX'],
      4: ['Sx . Sx . Sx Sx Sx Sx Tx Tx Tx Tx Fx Fx Fx FX', 'Sx . Sx Sx Sx . Sx Sx Tx . Tx Tx Fx Fx Fx FX'],
    },
  },
  shuffle: {
    12: {
      0.5: ['. SX', 'Sx SX'],
      1: ['Sx Sx SX', 'Sx Tx FX', 'So Sx SX', 'Sx . SX'],
      2: ['Sx . Sx Sx . SX', 'Sx Sx Sx Tx Tx FX', 'So Sx Sx Sx Sx SX', 'Sx . Tx Mx . FX'],
      4: ['Sx . Sx Sx . Sx Tx . Tx Fx . FX', 'So So So Sx Sx Sx Sx Sx Sx SX SX SX'],
    },
  },
  jazz: {
    12: {
      0.5: ['. KX', 'So Sx'],
      1: ['So Sx SX', 'Sx . KX', 'Sg So Sx'],
      2: ['Sx . Sx Sx Tx FX', 'So . Sx Kx Sx KX', 'Sx Sx Tx . Fx KX'],
      4: ['Sx . Sx . Sx Sx Tx . Tx Fx . KX', 'So Sx So Sx So Sx Sx Sx Sx Tx Fx FX'],
    },
  },
  funk: {
    16: {
      0.5: ['Sg SX', 'Ox .'],
      1: ['Sg Sx Sg SX', 'SX Kx Sg Sx', 'Sx Sg Kx SX'],
      2: ['Sg Sx Sg Sx Kx Sx Sg SX', 'SX . Sg Sx Tx Sg Fx FX', 'Sx Kx Sx Kx Sx Sx Kx SX'],
      4: ['Sg Sx Sg Sx Sg Sx Sg Sx Sx Sx Kx Sx Sx Kx Sx SX'],
    },
  },
  latin: {
    16: {
      0.5: ['So SX', 'Xo Xx'],
      1: ['So So Sx SX', 'Tx Tx Fx Fx', 'Xo Xo Xx Xx'],
      2: ['Sx . Sx Sx Tx . Fx FX', 'So So So So Sx Sx Sx SX', 'Tx Tx Mx Mx Fx Fx FX .'],
      4: ['Sx . Sx . Tx . Tx . Mx . Mx . Fx Fx Fx FX'],
    },
  },
  reggae: {
    16: {
      0.5: ['Ho Hx', 'Tx .'],
      1: ['Tx . Mx Fx', 'Ho Hx Ho Hx', 'Tx Tx Fx .'],
      2: ['. . Tx Tx Mx Mx Fx .', 'Xx . Xx . Tx Tx Fx Fx'],
      4: ['Xo . . . Xx . . . Tx . Tx . Fx . Fx .'],
    },
  },
  country: {
    16: {
      0.5: ['Sx Sx'],
      1: ['Sx Sx Fx Fx', 'Sx So Sx Sx'],
      2: ['Sx So Sx So Sx So FX FX', 'Sx Sx Sx Sx Tx Tx Fx Fx'],
      4: ['Sx So Sx So Sx So Sx So Sx Sx Sx Sx Tx Tx FX FX'],
    },
  },
  metal: {
    16: {
      0.5: ['KxSx KxSX'],
      1: ['KxSx KxSx KxTx KxFX', 'KxTx KxTx KxFx KxFX'],
      2: ['KxSx KxSx KxSx KxSx KxTx KxTx KxFx KxFX', 'KxTx KxTx KxMx KxMx KxFx KxFx KxFx KxFX'],
      4: ['KxSx KxSx KxSx KxSx KxTx KxTx KxTx KxTx KxMx KxMx KxMx KxMx KxFx KxFx KxFx KxFX'],
    },
  },
  electronic: {
    16: {
      0.5: ['Sx SX', 'Lx LX'],
      1: ['Sx Sx Sx SX', 'Lx Lx Lx LX'],
      2: ['Sx . Sx . Sx Sx Sx SX', 'Lx . Lx . Lx Lx Lx LX'],
      4: ['Sx . . . Sx . . . Sx . Sx . Sx Sx Sx SX'],
    },
  },
  hiphop: {
    16: {
      0.5: ['. SX', 'Sx .'],
      1: ['Sx . . SX', '. . Sx .'],
      2: ['. . . . Sx . . SX', 'Kx . . . . . Sx .'],
      4: ['Kx . . . . . . . Sx . . . . . Sx SX'],
    },
  },
  soft: {
    16: {
      0.5: ['Xo Xo', 'To To'],
      1: ['To To Fo Fx', 'Xo . Xo Xx'],
      2: ['Xo . Xo . To To Fo Fx', 'So So So So So Sx Sx Sx'],
      4: ['Xo . . . Xo . Xo . To . To . Fo Fo Fx Fx'],
    },
  },
};
const FILL_SIZES = [0.5, 1, 2, 4];
/** The fill family of a style (its drummer's habits). */
const fillFamily = (styleId) => FILL_FAMILY[styleId] || 'rock';
/** Parse a fill and fit it to `n` steps (`sub` steps per beat), as lanes of pattern characters. */
function fillPattern(fam, sub, beats, pick = 0) {
  const tr = FILL_TRAITS[fam] || FILL_TRAITS.rock;
  const bank = (GENRE_FILLS[fam] || GENRE_FILLS.rock)[tr.grid];
  // the largest written size that fits (a 3/4 bar takes the half-bar fill, then the groove keeps the first beat)
  const want = FILL_SIZES.filter((x) => x <= beats + 1e-9);
  const size = want.length ? want[want.length - 1] : 0.5;
  const list = bank[size] || bank[1];
  const src = list[Math.abs(pick | 0) % list.length].trim().split(/\s+/);
  const gsub = tr.grid === 12 ? 3 : 4;
  const n = Math.max(1, Math.round(size * sub));
  const lanes = {};
  src.forEach((tok, i) => {
    if (tok === '.') return;
    // time inside the fill (0..1) to the target grid; a step that lands where another already is moves on
    const at = Math.min(n - 1, Math.round((i / (size * gsub)) * n));
    for (let j = 0; j + 1 < tok.length + 1; j += 2) {
      const lane = tok[j], v = tok[j + 1];
      if (!lane || !v) continue;
      const row = (lanes[lane] = lanes[lane] || Array(n).fill('.'));
      let k = at; while (k < n - 1 && row[k] !== '.') k++;
      row[k] = v;
    }
  });
  // a rock or country drummer keeps the kick on the beats under a fill
  if (tr.kickUnder && size >= 1) { const K = (lanes.K = lanes.K || Array(n).fill('.')); for (let b = 0; b < size; b++) { const k = Math.round(b * sub); if (k < n && K[k] === '.') K[k] = 'x'; } }
  return { size, len: n, lanes: Object.fromEntries(Object.entries(lanes).map(([k, v]) => [k, v.join('')])), traits: tr };
}

const GTR_VOICES = { acoustic: 'Steel acoustic', nylon: 'Nylon', uke: 'Ukulele', baritone: 'Baritone ukulele', clean: 'Clean electric', crunch: 'Crunch electric', heavy: 'High-gain electric' };
const GTR_PARTS = { strum: 'Strum', uke_chunk: 'Ukulele chunk', uke_split: 'Formby split stroke', uke_fan: 'Triplet / fan stroke', uke_tima: 'T-I-M-A fingerpick', arp: 'Arpeggio', travis: 'Fingerpicked', finger: 'Fingerpicked (pattern)', power: 'Power chords', chug: 'Palm-muted chugs', funk: 'Funk scratch', boogie: 'Boogie riff', none: 'Off' };
const STRUM_PRESETS = {
  oldfaithful: { label: 'Old Faithful (D, D-U, U-D-U)', pat16: 'D...D.U...U.D.U.', pat12: 'D..D.U..UD.U' },
  tresillo: { label: 'Tresillo (3-3-2)', pat16: 'D.....D.....D...', pat12: 'D...D...D...' },
  quarters: { label: 'Quarter strums', pat16: 'D...D...D...D...', pat12: 'D..D..D..D..' },
  straight8: { label: 'Straight eighths', pat16: 'D.U.D.U.D.U.D.U.', pat12: 'D.UD.UD.UD.U' },
};
const STRUM_ALIAS = { island: 'oldfaithful', 'old-faithful': 'oldfaithful', old_faithful: 'oldfaithful', '3-3-2': 'tresillo', '332': 'tresillo' };
function resolveStrum(id, steps) {
  if (!id || typeof id !== 'string') return null;
  const key = id.trim().toLowerCase();
  const preset = STRUM_PRESETS[key] || STRUM_PRESETS[STRUM_ALIAS[key]];
  if (preset) return steps === 12 ? preset.pat12 : preset.pat16;
  return /^[DUduACmPX.]{4,}$/.test(id.trim()) ? id.trim() : null;
}
// ── synth catalogue (written by dev/tools/synth_catalogue.mjs.txt from the engine's presets: do not edit by hand) ──
/** Every synth preset: [name, role, 1 when it is played with two hands like a piano]. */
const SYNTHS = {
  b_round: ['Round mono bass', 'bass'],
  b_acid: ['Acid line', 'bass'],
  b_808: ['808 sub', 'bass'],
  b_fm: ['FM slap bass', 'bass'],
  b_pulse: ['Pulse bass', 'bass'],
  b_outrun: ['Outrun bass', 'bass'],
  b_reese: ['Reese bass', 'bass'],
  b_house: ['Deep house bass', 'bass'],
  b_organ: ['Organ bass', 'bass'],
  b_sub: ['Deep sub', 'bass'],
  b_chip: ['Chip bass', 'bass'],
  o_jazz: ['Tonewheel organ', 'organ'],
  o_gospel: ['Gospel organ', 'organ'],
  o_rock: ['Rock organ', 'organ'],
  o_soft: ['Soft organ', 'organ'],
  o_bubble: ['Reggae organ', 'organ'],
  o_combo: ['Combo organ', 'organ'],
  p_warm: ['Warm pad', 'pad'],
  p_strings: ['String machine', 'pad'],
  p_phase: ['Phased strings', 'pad'],
  p_air: ['Air pad', 'pad'],
  p_dark: ['Dark pad', 'pad'],
  p_glass: ['Glass pad', 'pad'],
  p_choir: ['Vocal pad', 'pad'],
  k_fmep: ['FM electric piano', 'keys', 1],
  k_bell: ['FM bell', 'keys', 1],
  k_mallet: ['FM mallets', 'keys', 1],
  k_poly: ['Poly synth', 'keys'],
  k_brass: ['Poly brass', 'brass'],
  k_stab: ['House organ stab', 'keys'],
  k_super: ['Supersaw chords', 'keys'],
  k_future: ['Future chords', 'keys'],
  k_pluck: ['Synth pluck', 'arp'],
  k_dusty: ['Dusty keys', 'keys', 1],
  l_saw: ['Saw lead', 'lead'],
  l_square: ['Square lead', 'lead'],
  l_sine: ['Sine lead', 'lead'],
  l_hoover: ['Rave hoover', 'lead'],
  l_super: ['Supersaw lead', 'lead'],
  l_chip: ['Chip lead', 'chip'],
  l_chip12: ['Chip thin lead', 'chip'],
  c_wave: ['Chip wave', 'chip'],
  c_square: ['Chip square', 'chip'],
  a_pulse: ['Pulse arp', 'arp'],
  a_trance: ['Trance pluck', 'arp'],
  a_bell: ['Bell arp', 'arp'],
  a_glass: ['Glass arp', 'arp'],
  k_clav: ['FM clavinet', 'keys', 1],
  k_rave: ['Rave stab', 'keys'],
  k_hits: ['Brass hits', 'brass'],
  p_sweep: ['Sweep pad', 'pad'],
  p_tape: ['Tape pad', 'pad'],
  l_fat: ['Fat mono lead', 'lead'],
  l_soft: ['Soft square lead', 'lead'],
  a_seq: ['Berlin sequence', 'arp'],
  c_tri: ['Chip triangle', 'chip'],
};
/** The drum machines. */
const MACHINES = {
  e808: '808 drum machine',
  e909: '909 drum machine',
  e80s: '80s drum machine',
  rbox: 'Rhythm box',
  chip: '8-bit console',
};
/** How each player's sounds are grouped in a menu. */
const VOICE_GROUPS = {
  drums: [['Recorded kits', ['drs', 'rock', 'tight', 'punch', 'metal', 'virtuosity', 'vintage', 'lofi', 'jazz']], ['Drum machines', ['e808', 'e909', 'e80s', 'rbox', 'chip']]],
  bass: [['Recorded', ['finger', 'pick', 'upright']], ['Synth bass', ['b_round', 'b_acid', 'b_808', 'b_fm', 'b_pulse', 'b_outrun', 'b_reese', 'b_house', 'b_organ', 'b_sub', 'b_chip']]],
  keys: [['Recorded', ['piano', 'moonlight', 'meta', 'ep', 'strings']], ['Organs', ['o_jazz', 'o_gospel', 'o_rock', 'o_soft', 'o_bubble', 'o_combo']], ['Synth keys', ['k_fmep', 'k_bell', 'k_mallet', 'k_dusty', 'k_clav', 'k_poly', 'k_stab', 'k_super', 'k_future', 'k_rave', 'k_brass', 'k_hits']], ['Pads', ['p_warm', 'p_strings', 'p_phase', 'p_air', 'p_dark', 'p_glass', 'p_choir', 'p_sweep', 'p_tape']], ['8-bit', ['c_wave', 'c_square']]],
  synth: [['Recorded', ['strings']], ['Leads', ['l_saw', 'l_square', 'l_sine', 'l_hoover', 'l_super', 'l_fat', 'l_soft']], ['Arps and plucks', ['k_pluck', 'a_pulse', 'a_trance', 'a_bell', 'a_glass', 'a_seq']], ['Chords and brass', ['k_fmep', 'k_bell', 'k_mallet', 'k_poly', 'k_stab', 'k_super', 'k_future', 'k_dusty', 'k_clav', 'k_rave', 'k_brass', 'k_hits']], ['Pads', ['p_warm', 'p_strings', 'p_phase', 'p_air', 'p_dark', 'p_glass', 'p_choir', 'p_sweep', 'p_tape']], ['8-bit', ['l_chip', 'l_chip12', 'c_wave', 'c_square', 'c_tri']], ['Organs', ['o_jazz', 'o_gospel', 'o_rock', 'o_soft', 'o_bubble', 'o_combo']]],
};
// ── end of synth catalogue ──
// band v2 (6 Dec 2026): synths standing in for acoustic instruments are off the menus until a recorded one passes
// Owner's ear (research/instruments.md); a song or a style that already plays one keeps it
const VOICE_HIDDEN = new Set(['k_clav', 'k_mallet', 'k_brass', 'k_hits']);
const synthsFor = (player) => Object.fromEntries(VOICE_GROUPS[player].flatMap(([, ids]) => ids).filter((id) => SYNTHS[id]).map((id) => [id, SYNTHS[id][0]]));
// recorded bass, guitar and keyboards (audio-rule v1), and the synth engine's presets (synth engine v1, 29 Nov 2026)
const BASS_VOICES = { finger: 'Finger bass', pick: 'Pick bass', upright: 'Upright', ...synthsFor('bass') };
const KEYS_VOICES = { piano: 'Grand piano', moonlight: 'Moonlight grand', meta: 'Upright piano', ep: 'Electric piano', strings: 'String section', ...synthsFor('keys') };
/** The synth player: a fifth band member for leads, answers, riffs, arpeggios, stabs and pads. */
const SYNTH_VOICES = { strings: 'String section', ...synthsFor('synth') }; // the recorded section can be the fifth player (strings v2)
const SYNTH_PARTS = { lead: 'Lead line (calls and answers)', answer: 'Answers the band', riff: 'Riff', arp: 'Arpeggio', chip: 'Fast arpeggio (8-bit)', stabs: 'Offbeat stabs', pad: 'Sustained', none: 'Off' };
/** Sounds older saves name by the old synth voices, and the presets that play them now. */
const VOICE_ALIAS = { organ: 'o_jazz', pad: 'p_warm', synth: 'b_round' };
/** A synth preset's role (bass, organ, pad, keys, brass, arp, lead, chip), or null for a recorded sound. */
const synthRole = (id) => (SYNTHS[id] ? SYNTHS[id][1] : null);
const KEYS_PARTS = { pad: 'Sustained', block: 'Block chords', ballad: 'Ballad (broken left hand)', pulse: 'Eighth-note pulse', comp: 'Rhythmic comp', arp: 'Arpeggio', bubble: 'Organ bubble (reggae)', none: 'Off' };
const KITS = { drs: 'Studio kit', rock: 'Rock room kit', tight: 'Tight kit', punch: 'Punch kit', metal: 'Metal kit', virtuosity: 'Virtuosity kit', vintage: 'Vintage kit', lofi: 'Lo-fi kit', jazz: 'Brush kit', ...MACHINES };
/** Kit ids from older saves (the electronic kit is the 808 now). */
const KIT_ALIAS = { studio: 'drs', electronic: 'e808' };
const BUSY = { '-1': 'Simpler', '0': 'As written', '1': 'Busier' };

// the wider world: odd and compound metres, and more genres (genres.js)
Object.assign(METERS, METERS_MORE);
Object.assign(METER_GROOVES, METER_GROOVES_MORE);
Object.assign(STYLES, STYLES_MORE);
