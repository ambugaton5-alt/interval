// How each style is played. Rhythm cells are one bar unless they are twice as long.
// Chord cells: X x long, S s short, m muted stroke, . nothing, _ let go.
// Bass cells: R root, 8 octave, v fifth below, 3 5 6 7 9 chord degrees, a approach, g ghost, - hold, . rest. ^ marks weight.
// Drum cells: X accent, x plain, o soft, g ghost.
import { BLENDS } from './blends.mjs'; import { MORE, ALIAS } from './more.mjs';
const p = (id, cell, o = {}) => ({ id, cell, w: 1, e: [0, 1], ...o });

export const FAMILY = {
  shuffle: {
    name: 'Texas shuffle', grid: 3, swing: 2.05, bpm: 114, palette: 'blues', lag: { bass: 2, gtr: 4, keys: 6, lead: 8 },
    drums: { bucket: 'shuffle', cells: [
      p('hat shuffle', { H: 'X.oX.oX.oX.o', S: '...X.....X..', K: 'X....oX.....' }, { e: [0, .5] }),
      p('double shuffle', { R: 'X.xX.xX.xX.x', S: 'g.gX.gg.gX.g', K: 'X..o..X..o..', P: '...x.....x..' }, { e: [.35, 1], w: 1.6 }),
      p('push shuffle', { R: 'X.xX.xX.xX.x', S: 'g.gX.gg.gX.g', K: 'X....xX..o.x', P: '...x.....x..' }, { e: [.5, 1] })] },
    bass: { bank: 'finger', range: [28, 50], cells: [
      p('box', '^R-.3-.^5-.6-.', { e: [0, .6] }), p('box with skips', '^R-R3-.^5-56-5', { e: [.4, 1], w: 1.3 }), p('up and back', '^R-.3-.^5-.6-. ^8-.6-.^5-.3-a', { e: [.3, 1], w: 1.2 }), p('root and octave', '^R-R8-8^7-75-a', { e: [.5, 1] })] },
    gtr: { type: 'boogie', cells: [p('boogie', '5-55-56-66-6', { e: [0, 1], w: 1.4 }), p('boogie, climbing', '5-56-67-76-6', { e: [.45, 1] }), p('boogie, quarters', '5..5..6..6..', { e: [0, .45] })] },
    keys: { bank: 'piano', type: 'comp', grip: { lo: 57, hi: 77, n: 3 }, cells: [p('upbeats', '..s..s..s..s', { e: [.3, 1], w: 1.2 }), p('two and four', '...S.....S..', { e: [0, .6] }), p('answer', '......s..S..', { e: [0, .8] }), p('Charleston', 'S....s......', { e: [0, .7] })] },
    hook: { by: 'gtr2', touch: 'double', reg: [57, 76], cells: ['x.xX---- ....', '..xX.xX-----', 'X-xx.xX.....', '..x..xX-x...', 'X..x.xX-----'], land: ['3', 'b7', '1'] }, form: 'blues',
  },
  slowblues: {
    name: 'Slow blues', grid: 3, bpm: 58, meter: '12/8', palette: 'blues', lag: { bass: 8, gtr: 6, keys: 8, lead: 14 },
    drums: { bucket: null, cells: [p('brushed twelve', { H: 'XooXooXooXoo', X: '...x.....x..', K: 'X.......o...' }, { e: [0, .4] }), p('twelve', { H: 'XooXooXooXoo', S: '...X.....X..', K: 'X....oX.....' }, { e: [.3, .75], w: 1.4 }), p('ride twelve', { R: 'XooXooXooXoo', S: '...X.g..gX.g', K: 'X....xX....o', P: '...x.....x..' }, { e: [.6, 1] })] },
    bass: { bank: 'finger', range: [28, 48], cells: [p('long roots', '^R-------5--', { e: [0, .5] }), p('roots and fifths', '^R----R5--7-a', { e: [.3, 1], w: 1.3 }), p('climb', '^R--3--^5--6-a', { e: [.4, 1] }), p('up to the octave', '^R-----5--6-7 ^8--7--^5--a-a', { e: [.25, 1], w: 1.4 }), p('triplet lift', '^R----5^R-3-5a', { e: [.35, 1] }), p('sit, then talk', '^R--------.5. ^R--3--^5-6a-a', { e: [.15, .8], w: 1.3 })] },
    gtr: { type: 'chords', grip: 'shell', cells: [p('slide into it', '..kX-----...  ..kX--..kX--', { e: [.25, 1], w: 1.3 }), p('answer on four', '.........x-- ..kx-----...', { e: [0, .8] }), p('late chords', '...x-----x--', { w: 1.3 }), p('ninth slide', 'x-----..sx--', { e: [.3, 1] }), p('one chord', 'x-----------', { e: [0, .5] })] },
    keys: { bank: 'organ', type: 'pad', grip: { lo: 55, hi: 74, n: 3 }, cells: [p('held', 'x-----------', { w: 1.5 }), p('swell', 'x-----x--x--', { e: [.5, 1] })] },
    hook: { by: 'lead', touch: 'line', reg: [60, 80], cells: ['..xX-----x-xX-----......', 'x-xX--------..x..xX-----', '.....xX--x-xX-----......'], land: ['b3', '5', '1'] }, form: 'blues',
  },
  funk: {
    name: 'Funk', grid: 4, swing: 1.12, bpm: 106, palette: 'mode', lag: { bass: 2, gtr: 0, keys: 4, lead: 6 },
    drums: { bucket: 'funk', cells: [
      p('one and the ghost', { H: 'X.o.X.o.X.o.X.o.', S: '....X..g.g..X..g', K: 'X.....x...x..x..' }, { e: [0, .8], w: 1.4 }),
      p('linear', { H: 'X.oxX.o.X.oxX.o.', S: '....X..g.g.gX...', K: 'X..x......x..x..', O: '..............x.' }, { e: [.3, 1] }),
      p('two on the floor', { H: 'XoxoXoxoXoxoXoxo', S: '....X..g....X..g', K: 'X.x....x..x.....' }, { e: [.4, 1] })] },
    bass: { bank: 'finger', range: [28, 52], cells: [
      p('one, then talk', '^R-..g..7^8.g..75.', { e: [0, .8], w: 1.4 }), p('octave snap', '^R-.R..8.g.7.8..g', { e: [.3, 1] }), p('low five', '^R-......v-.7R...', { e: [0, .6] }), p('two bars', '^R-..g..7^8.g..75. ^R-.R..5.7-.5R.a.', { e: [.2, 1], w: 1.7 })] },
    gtr: { type: 'chords', grip: 'stab', target: 76, cells: [
      p('scratch, ninth on the and', 'mmSmm.sm.mSmmmsm', { e: [.3, 1], w: 1.3 }), p('chank', '..mmSm.s..mmS.m.', { e: [0, .8] }), p('two-bar scratch', 'mmSmm.sm.mSm..sm mmSmmsm..m.mS-mm', { e: [.35, 1], w: 1.6 }), p('hold back', '......s...S.....', { e: [0, .4] }), p('slide on the and of four', 'mmSmm.sm.mSmm.kX', { e: [.4, 1] })] },
    gtr2: { type: 'line', touch: 'palm', reg: [52, 67], cells: [p('ticking line', 'x.x..x.x..x.x...', { e: [.4, 1] }), p('three-note tick', '..x..x....x..x..', { e: [.2, 1], w: 1.3 })] },
    keys: { bank: 'ep', type: 'comp', target: 67, grip: { lo: 53, hi: 72, n: 3 }, cells: [p('held wash', 'x---------------', { e: [0, .6] }), p('push', 'X-......s.......', { e: [.2, .9] }), p('late answer', '..........s..S-.', { e: [.4, 1] })] },
    hook: { by: 'gtr2', touch: 'line', reg: [57, 76], cells: ['x..x..x.X---.... ..x..x.xX---....', 'X.x...xX--..x... X.x...xX------..', '..xx.x..X--..... ..xx.x..x.X-....'], land: ['b3', '5', '3', 'b7'] }, form: 'vamp', enter: { bass: .5, keys: .5, gtr2: .5 },
  },
  rock: {
    name: 'Rock', grid: 4, bpm: 126, palette: 'pent', lag: { bass: 1, gtr: 0, keys: 3, lead: 6 },
    drums: { bucket: 'rock', cells: [
      p('eighths', { H: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.....x.X.......' }, { e: [0, .7], w: 1.3 }), p('pushed kick', { H: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.....x...x.....' }, { e: [.2, .8] }),
      p('ride it', { R: 'X.o.X.o.X.o.X.o.', S: '....X.......X..g', K: 'X..x..x.X.x.....' }, { e: [.65, 1], w: 1.4 })] },
    bass: { bank: 'pickbass', range: [28, 50], cells: [p('eighths', '^R-R-R-R-^R-R-R-a-', { e: [.4, 1], w: 1.3 }), p('with the kick', '^R-----R-^R---5-a-', { e: [0, .7], w: 1.5 }), p('driving with fifth', '^R-R-R-5-^8-R-5-a-', { e: [.6, 1] })] },
    gtr: { type: 'chords', grip: 'open', cells: [p('hold and push', 'X-----x-..X-x-..', { e: [.2, 1], w: 1.4 }), p('ring', 'X-------------x-', { e: [0, .6] }), p('strum', 'X---x-x-..x-x-x-', { e: [.45, 1] })], double: true },
    gtr2: { type: 'chords', grip: 'triad', cells: [p('high answer', '........S.s.x---', { e: [.3, 1] }), p('hold high', 'x---------------', { e: [0, .7], w: 1.2 })] },
    keys: { bank: 'organ', type: 'pad', grip: { lo: 57, hi: 76, n: 3 }, cells: [p('held', 'x---------------', { e: [.3, 1] })] },
    hook: { by: 'gtr2', touch: 'line', reg: [57, 76], cells: ['x-x-X---..x-x-X- --------........', 'X--x--X-----x-x- X---------......', '..x-x-x-X-----x- x-X-------......'], land: ['1', '5', '3'] }, form: 'song', enter: { drums: .5, bass: .5, keys: .5 },
  },
  grunge: {
    name: 'Alternative rock', grid: 4, bpm: 116, palette: 'pent', lag: { bass: 2, gtr: 2, keys: 3, lead: 8 },
    drums: { bucket: 'indie', cells: [p('tight hat', { H: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X......xX.......' }, { e: [0, .55], w: 1.4 }), p('open hat', { O: 'X...X...X...X...', S: '....X.......X...', K: 'X..x..x.X.x.....' }, { e: [.5, 1], w: 1.4 }), p('floor tom', { F: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.......X.......' }, { e: [.25, .7] })] },
    bass: { bank: 'pickbass', range: [28, 47], cells: [p('eighths', '^R-R-R-R-R-R-R-a-', { e: [.4, 1], w: 1.3 }), p('long notes', '^R-----------5-a-', { e: [0, .5] }), p('melodic', '^R---5-8---5-3-a-', { e: [.2, .8] }), p('with the drag', '^R--R--R-R-R---a-', { e: [.55, 1], w: 1.7 })] },
    gtr: { type: 'chords', grip: 'power', cells: [p('wall', 'X-xxX-x-X-xxX-x-', { e: [.55, 1], w: 1.4 }), p('drag', 'X--x--x-X-x-..xx', { e: [.55, 1] }), p('ring', 'X---------------', { e: [0, .6] })], double: true },
    gtr2: { type: 'arp', grip: 'triad', cells: [p('clean picking', '1.2.3.2.1.2.3.2.', { e: [0, .6], w: 1.4 }), p('sparse picking', '1...3...2...3...', { e: [0, .5] })] },
    hook: { by: 'gtr2', touch: 'line', reg: [59, 76], cells: ['X---x---x-X----- ----x-x-X-------', 'x-x-x-X-----x--- X-----------....', 'X-----x-X-----x- X-----------....'], land: ['5', '3', '1'] }, form: 'song', enter: { drums: .5, bass: .5, gtr: .5 },
  },
  soul68: {
    name: 'Soul ballad', grid: 3, bpm: 58, meter: '6/8', palette: 'mode', lag: { bass: 6, gtr: 6, keys: 5, lead: 12 },
    drums: { bucket: null, cells: [p('cross-stick six', { H: 'XooXooXooXoo', X: '...X.....X..', K: 'X....oX.....' }, { e: [0, .55], w: 1.3 }), p('full six', { H: 'XooXooXooXoo', S: '...X.....X..', K: 'X....xX...o.' }, { e: [.45, .85] }), p('ride six', { R: 'XooXooXooXoo', S: '...X.g...X.g', K: 'X....xX....x' }, { e: [.75, 1] })] },
    bass: { bank: 'finger', range: [28, 50], cells: [p('root and lift', '^R----5^R----a', { w: 1.3 }), p('walk between', '^R----5^3--5-a', { e: [.4, 1] }), p('hold', '^R-----^R----a', { e: [0, .5] })] },
    gtr: { type: 'arp', grip: 'triad', cells: [p('rolled', '123212123212', { e: [0, .8], w: 1.3 }), p('sparse roll', '1.23..1.23..', { e: [0, .6] }), p('top strokes', '...3.....3..', { e: [.5, 1] })] },
    keys: { bank: 'piano', type: 'triplets', grip: { lo: 57, hi: 76, n: 3 }, cells: [p('steady sixes', 'XooXooXooXoo', { e: [.4, 1], w: 1.3 }), p('held', 'X-----X-----', { e: [0, .6] })] },
    keys2: { bank: 'strings', type: 'pad', grip: { lo: 60, hi: 84, n: 3 }, cells: [p('line', 'x-----------', { e: [.6, 1] })] },
    hook: { by: 'gtr2', touch: 'double', reg: [60, 79], cells: ['..xX--x--X-- ---..x......', 'x-xX-----x-x X-----......', '...x-xX--x-- X-----......'], land: ['3', '5'] }, form: 'song', enter: { drums: .5, bass: .5 },
  },
  neosoul: {
    name: 'Neo-soul', grid: 4, swing: 1.38, bpm: 84, palette: 'mode', shade: true, lag: { bass: 10, gtr: 8, keys: 6, lead: 12, snare: 8 },
    drums: { bucket: 'hiphop', cells: [p('dragged', { H: 'X.o.X.oxX.o.X.o.', X: '....X.......X...', K: 'X......x..x.....' }, { e: [0, .6], w: 1.3 }), p('fuller', { H: 'X.oxX.o.X.oxX.o.', S: '....X..g....X..g', K: 'X..x...x..x....x' }, { e: [.45, 1] })] },
    bass: { bank: 'finger', range: [28, 50], cells: [p('late and low', '^R--.....g.R-5.a.', { w: 1.3 }), p('tenth', '^R---..5-^3--...a.', { e: [.3, 1] }), p('two bars', '^R--.....g.R-5.a. ^R-----8-.7-5.g.a', { e: [.3, 1], w: 1.5 })] },
    gtr: { type: 'chords', grip: 'double', cells: [p('sprinkle', '..........s.x---', { e: [0, .8], w: 1.2 }), p('off the one', '..x---......s.s.', { e: [.3, 1] })] },
    keys: { bank: 'ep', type: 'comp', left: 'shell', grip: { lo: 60, hi: 78, n: 3 }, cells: [p('one and lean', 'X------x--......', { w: 1.3 }), p('late second', 'x--.......x-----', { e: [0, .8] }), p('two bars', 'X------x--...... ..x-----..s.x---', { e: [.2, 1], w: 1.5 })] },
    hook: { by: 'gtr2', touch: 'line', reg: [60, 79], cells: ['..x.x-X---..x.x- X-----......x.x.', 'X--x--x-X-----.. ..x.x.x-X---....', '....x.x-X---x--- ..x-X-------....'], land: ['9', '3', '5', '7'] }, form: 'loop', enter: { drums: .25, bass: .5 },
  },
  swing: {
    name: 'Swing', grid: 3, swing: 'jazz', bpm: 132, palette: 'mode', shade: true, lag: { bass: 1, gtr: 4, keys: 6, lead: 0, foot: -7 },
    drums: { bucket: 'swing', jazz: true, cells: [p('ride', { R: 'x..X.xx..X.x', P: '...x.....x..', K: 'o..o..o..o..' }, { w: 1 }), p('ride, broken', { R: 'x..X.xx..x..', P: '...x.....x..', K: 'o..o..o..o..' }, { e: [.2, 1] }), p('brush two', { R: 'x..X..x..X..', P: '...x.....x..', K: 'o.....o.....' }, { e: [0, .4] })] },
    bass: { bank: 'upright', range: [28, 55], type: 'walk', cells: [p('walk', 'walk', { e: [.3, 1], w: 1.5 }), p('two feel', 'two', { e: [0, .6], roles: ['state', 'break'] })] },
    gtr: { type: 'chords', grip: 'shell', cells: [p('four to the bar', 's..s..s..s..', { e: [.2, .8] }), p('lay out', '............', { e: [0, .5] })] },
    keys: { bank: 'piano', type: 'comp', grip: { lo: 55, hi: 76, n: 4 }, cells: [p('Charleston', 'S....x-.....', { w: 1.2 }), p('and of two, and of four', '.....s.....x', { e: [.2, 1], push: true }), p('Red', '.....s.....s', { e: [.3, 1] }), p('late', '........x--.', { e: [0, .7] }), p('leave it', '............', { e: [0, .5], w: .5 }), p('two bars', 'S....s......  ..s.....S...', { e: [.2, 1], w: 1.4 })] },
    hook: { by: 'lead', touch: 'line', reg: [60, 79], cells: ['..xX.xx.xx.x X-----......', 'X--x.xX-----  ..xx.xX-----', '.....xX.xx.x X--..x......', 'x.xx-----x.x X-----......'], land: ['3', '7', 'b7', '5'] }, form: 'head', enter: { keys: .5 },
  },
  gallop: {
    name: 'Classic metal', grid: 4, bpm: 154, palette: 'mode', lag: { bass: 0, gtr: 0, keys: 0, lead: 2 },
    drums: { bucket: null, cells: [p('gallop', { H: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.xxo.xxX.xxo.xx' }, { e: [0, .75], w: 1.3 }), p('gallop on the ride', { R: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.xxo.xxX.xxo.xx' }, { e: [.55, 1], w: 1.3 }), p('straight', { H: 'X.o.X.o.X.o.X.o.', S: '....X.......X...', K: 'X.x...x.X.x...x.' }, { e: [0, .6] }), p('half time', { C: 'X...x...x...x...', S: '........X.......', K: 'X.xx..x...x...xx' }, { e: [.3, .7] })] },
    bass: { bank: 'pickbass', range: [28, 47], cells: [p('gallop', '^R-RRR-RR^R-RRR-RR', { w: 1.5 }), p('gallop, turning', '^R-RRR-RR^R-RR5-aa', { e: [.4, 1] }), p('eighths', '^R-R-R-R-^R-R-R-a-', { e: [0, .6] }), p('long roots', '^R-------^R---5-a-', { e: [0, .7] }), p('pedal and climb', '^R-R-R-R-^3-3-5-a-', { e: [.35, 1] })] },
    gtr: { type: 'chug', cells: [p('gallop', 'X-ppp-ppX-ppp-pp', { w: 1.5 }), p('gallop with lift', 'X-ppp-ppp-ppX-X-', { e: [.4, 1], w: 1.2 }), p('hold', 'X---------------', { e: [0, .35] }), p('eighths with a push', 'X-p-X-p-X-p-X-pp', { e: [.2, .8] }), p('stabs', 'X---X--pX---X-pp', { e: [.25, 1] }), p('ring, then run', 'X-------X-ppX-pp', { e: [.1, .7] })], double: true },
    hook: { by: 'gtr2', touch: 'line', reg: [59, 79], twin: true, cells: ['X---x-x-X---x-x- X---x-x-X-------', 'X-----x-x-x-X--- X-----x-x-x-X---', 'x-x-X---x-x-X--- x-x-x-x-X-------'], land: ['1', '3', 'b3', '5'] }, form: 'song', enter: { drums: .5, bass: .5 },
  },
  lowriff: {
    name: 'Progressive metal', grid: 4, bpm: 120, palette: 'mode', tune: -5, lag: { bass: 0, gtr: 0, keys: 0, lead: 4 },
    drums: { bucket: null, cells: [p('half time, quarters on top', { C: 'X...x...x...x...', S: '........X.......', K: 'riff' }, { w: 1.4 }), p('hat quarters', { H: 'X...x...x...x...', S: '........X.......', K: 'riff' }, { e: [0, .55], w: 1.3 }), p('backbeat', { C: 'X...x...x...x...', S: '....X.......X...', K: 'riff' }, { e: [.75, 1] })] },
    bass: { bank: 'pickbass', range: [23, 45], type: 'riff', cells: [p('with the guitars', 'riff', {})] },
    gtr: { type: 'riff', cells: [p('seven', { unit: 7, cell: 'X.pp.p.' }, { w: 1.5 }), p('five', { unit: 5, cell: 'X.p.p' }), p('eleven', { unit: 11, cell: 'X.ppX.p.p.p' })], double: true },
    keys: { bank: 'synth', type: 'pad', grip: { lo: 52, hi: 74, n: 2 }, cells: [p('held', 'x---------------', { e: [0, 1] })] },
    hook: { by: 'gtr2', touch: 'line', reg: [59, 79], cells: ['X-------x---x--- X---------------', 'X-----x-----X--- x-----X---------'], land: ['1', '5', 'b9', '3'] }, form: 'song', enter: { drums: .5, bass: .5, keys: .5 },
  },
};
for (const k in FAMILY) FAMILY[k].id ||= k;
Object.assign(FAMILY, MORE, BLENDS);
// Players who answer the moment instead of repeating a figure, and who like their top note to move.
for (const [k, w] of [['swing', 'keys'], ['jazzwaltz', 'keys'], ['gospel', 'keys'], ['neosoul', 'keys'], ['neosoul', 'gtr'], ['lofi', 'keys'], ['slowblues', 'gtr'], ['bossa', 'keys'], ['citypop', 'keys']]) if (FAMILY[k]?.[w]) FAMILY[k][w].free = true;
/** Every catalogue id has a style of its own. An unknown one is an error, not rock. */
export function styleOf(id) { const k = ALIAS[id] || id; if (!FAMILY[k]) throw Error(`No style called “${id}”.`); return FAMILY[k]; }
