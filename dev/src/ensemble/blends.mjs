// Styles with two parents. A blend is not one band with another band's soloist on top: every player takes something from both, and what they write together exists in neither.
//
// In Jazz metal the riff is played on the low string, but its chords are a jazz guitarist's shells, the root with its third and seventh, which stay clear through a loud amp where a fifth would only add weight.
// The second guitar answers in the riff's own silences with ninths. When the riff lets go, the same four people are a jazz trio with a guitarist: the bass walks and the ride keeps time.
//
// Each player's cells say in which kind of section they belong (`roles`). A player who has a `riff` cell is written by riffs.mjs with the others.
const p = (id, cell, o = {}) => ({ id, cell, w: 1, e: [0, 1], ...o }), TRIO = ['open', 'open2'], RIFF = ['state', 'return', 'peak', 'break', 'stop'], LIFT = ['lift'];
const hook = (by, reg, cells, land, o = {}) => ({ by, touch: 'line', reg, cells, land, ...o });

export const BLENDS = {
  jazzmetal: {
    name: 'Jazz metal', of: ['djent', 'swing'], bpm: 126, grid: 4, palette: 'mode', shade: true, heavy: true, tune: -5, form: 'song', lag: { bass: 2, gtr: 0, gtr2: 4, keys: 6, lead: 6 }, mix: { kit: 'tight', bass: 'finger', gtr: 'LOWB', gtr2: 'GLASS', keys: 'ep', lead: 'SOLO', wet: -8 },
    drums: { bucket: null, cells: [p('ride and hat, trio', { R: 'X...X.x.X...X.x.', P: '....X.......X...', S: '......g..g.....g', K: 'o.......o.....o.' }, { roles: TRIO }), p('ride and hat, busier', { R: 'X...X.x.X...X.xx', P: '....X.......X...', S: '...g..g..s....g.', K: 'x.....o...x.....' }, { roles: TRIO, e: [.3, 1] })] },
    bass: { bank: 'finger', range: [23, 48], cells: [p('walking', 'walk', { roles: TRIO })] },
    gtr: { type: 'chug', double: true, cells: [p('shells', 'X..p..X...p.X.X.')] },
    gtr2: { type: 'chords', grip: 'shell', always: true, target: 75, cells: [p('above the riff', 'gaps', { roles: RIFF }), p('trio comping', '..x...x-....x-..  ....x-....x-..x.', { roles: TRIO }), p('let it ring', 'x-------x-------', { roles: LIFT })] },
    keys: { bank: 'ep', type: 'comp', grip: { lo: 50, hi: 69, n: 3 }, target: 63, cells: [p('held under', 'x---------------', { roles: [...RIFF, ...LIFT] }), p('late and light', '......s.....x-..  ..s.......s.....', { roles: TRIO }), p('and of two, four', '......x-......s.', { roles: TRIO })] },
    hook: hook('gtr2', [62, 83], ['..x-x-X-----x-x- X-----x-x-------', 'x-x-X-..x-x-X--- ..x-x-x-X-------'], ['9', '7', 'b7', '5']), enter: { drums: .5, bass: .5 },
  },
  melodicprog: {
    name: 'Melodic prog', of: ['djent', 'citypop'], bpm: 116, grid: 4, palette: 'mode', shade: true, heavy: true, tune: -2, form: 'song', lag: { bass: 1, gtr: 0, gtr2: 3, keys: 5, lead: 8 }, mix: { kit: 'tight', bass: 'pickbass', gtr: 'LOWB', gtr2: 'GLASS', keys: 'ep', keys2: 'strings', lead: 'SOLO', wet: -5.5 },
    drums: { bucket: null, cells: [p('cross-stick and hat', { H: 'X.x.X.x.X.x.X.xx', X: '....X.......X...', K: 'X.....x...x.....' }, { roles: TRIO }), p('ride and air', { R: 'X.x.X.x.X.x.X.x.', X: '........X.......', K: 'X.....x.........' }, { roles: TRIO, e: [0, .6] })] },
    bass: { bank: 'pickbass', range: [26, 50], cells: [p('singing under', '^R-----5-8---7-5-  ^R-----3-5-----a-', { roles: TRIO })] },
    gtr: { type: 'chug', double: true, cells: [p('low and open', 'X..p..X...p.X.X.')] },
    gtr2: { type: 'arp', grip: 'triad', always: true, cells: [p('picked, rolling', '1.3.2.3.4.3.2.3.', { roles: TRIO }), p('picked over the riff', '3...2...3.1.2...', { roles: RIFF }), p('wide', '1.2.3.4.3.2.3.4.', { roles: LIFT })] },
    keys: { bank: 'ep', type: 'comp', grip: { lo: 55, hi: 76, n: 4 }, cells: [p('held', 'x---------------')] }, keys2: { bank: 'strings', type: 'pad', grip: { lo: 57, hi: 79, n: 3 }, cells: [p('held', 'x---------------')] },
    hook: hook('gtr2', [64, 85], ['X-----x-x-X----- x-x-X-------....', '....x-x-X---x--- X-----x-X-------'], ['9', '3', '5', '7'], { twin: true }), enter: { drums: .5, bass: .5 },
  },
  funkmetal: {
    name: 'Funk metal', of: ['funk', 'metal'], bpm: 100, grid: 4, swing: 1.08, palette: 'pent', heavy: true, tune: -2, form: 'song', lag: { bass: 2, gtr: 0, gtr2: 1, keys: 4, lead: 5 }, mix: { kit: 'tight', bass: 'finger', gtr: 'CRUNCH', gtr2: 'EDGE', lead: 'SOLO', wet: -11 },
    drums: { bucket: null, cells: [p('one and the ghost, tight', { H: 'X.x.X.x.X.x.X.xx', S: '....X..g.g..X..g', K: 'X..x..x...x..x..' }, { roles: TRIO }), p('half open', { H: 'X.x.X.x.X.x.X...', O: '..............x.', S: '....X..g.g..X...', K: 'X.x....x..x.....' }, { roles: TRIO, e: [.3, 1] })] },
    bass: { bank: 'finger', range: [26, 50], cells: [p('thumb and snap', '^R..R..8.R.7.8.R.  ^R..R..8..5.7.8.a', { roles: TRIO })] },
    gtr: { type: 'chug', double: true, cells: [p('stop and shove', 'X..p..X...p.X.X.')] },
    gtr2: { type: 'chords', grip: 'stab', always: true, target: 74, cells: [p('scratch and pop', 'mms.mmsmmms.m.sm', { roles: TRIO }), p('above the riff', 'gaps', { roles: RIFF }), p('let it ring', 'X-------X-----x-', { roles: LIFT })] },
    hook: hook('gtr2', [60, 81], ['x-x-..X-x-..x-X- ..x-x-X-........', 'X-..x-x-..X-x-.. X---------......'], ['1', 'b7', '5']), enter: { drums: .5, bass: .5 },
  },
  heavyblues: {
    name: 'Heavy blues', of: ['doom', 'slowblues'], bpm: 60, grid: 3, swing: 2, meter: '12/8', palette: 'blues', heavy: true, tune: -2, form: 'song', lag: { bass: 5, gtr: 5, gtr2: 8, keys: 8, lead: 14, snare: 6 }, mix: { kit: 'vintage', bass: 'finger', gtr: 'CRUNCH', keys: 'organ', lead: 'SOLO', wet: -5 },
    drums: { bucket: null, cells: [p('slow hats', { H: 'x.xx.xx.xx.x', S: '...X.....X..', K: 'X.....x.x...' }, { roles: TRIO }), p('ride, room to breathe', { R: 'X.xX.xX.xX.x', S: '...X.....X..', K: 'X.....X.x...' }, { roles: TRIO, e: [.35, 1] })] },
    bass: { bank: 'finger', range: [26, 48], cells: [p('slow walk', '^R--3--5--6--', { roles: TRIO }), p('climb', '^R--5--6--7--', { roles: TRIO, e: [.3, 1] })] },
    gtr: { type: 'chug', double: true, cells: [p('lean on it', 'X-----X--X--')] },
    keys: { type: 'comp', bank: 'organ', grip: { lo: 52, hi: 71, n: 3 }, cells: [p('held', 'x-----------'), p('swelling answers', '......x-----', { roles: TRIO })] },
    hook: hook('lead', [60, 79], ['..xX-.xx-... X--.........', 'x.xX--x.x... X-----......'], ['1', '5', 'b7']), enter: { drums: .5, bass: .5 },
  },
};
for (const [id, s] of Object.entries(BLENDS)) s.id = id;

/** How each of these writes a riff (see riffs.mjs). voice: what a struck chord is made of. rest: in these sections the riff lets go and the others play their own cells. */
export const BLEND_BOOK = {
  jazzmetal: { kinds: { groove: 1.3, cycle: 1 }, busy: .42, feel: 'back', cycles: [7, 9, 11, 13], cut: 4, foot: .25, voice: 'shell', rest: TRIO, ride: true, ghosts: true },
  melodicprog: { kinds: { groove: 1.2, cycle: 1 }, busy: .4, feel: 'half', cycles: [7, 9, 11, 13, 15], cut: 4, foot: .3, voice: 'wide', rest: TRIO, ghosts: true },
  funkmetal: { kinds: { groove: 1.5, swagger: .6 }, busy: .55, feel: 'back', foot: .3, pent: true, rest: TRIO, ghosts: true, scratch: true },
  heavyblues: { kinds: { ring: 1, swagger: .8 }, busy: .25, feel: 'back', foot: .1, pent: true, rest: TRIO },
};
