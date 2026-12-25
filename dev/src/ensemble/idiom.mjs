// Genres where somebody in the band was counting at another speed than the rest. The parts keep their names, so one you locked is still the one you locked.
//
// bossa      The bass and the clave were right, and the guitar and the shaker went twice as fast. Two of GuitarSet's six guitarists play one and the same figure in nearly every one of their
//            twelve takes: one, two, and of three, and of four, then and of one, three, four. In Groove, the drummer rides in eighths, with the foot on one, and of two, three, and of four.
// reggae     All of it was at half speed. At 64 and 78 beats a minute the drummer's drop is on two and four (Groove, drummer 1), and the guitar is between the beats, not on every other one.
//            On three is where it falls when the same music is counted twice as fast (drummer 5, at 141).
// salsa      The percussion had two bars of clave in a bar and the bass only one bar of tumbao. The bass now has both, and plays the next chord on the four before it arrives.
// bluegrass  A banjo at full speed over a band at half speed. The bass is on every beat and the guitar and mandolin are between them.
// country, two-step   The guitar parts are called boom chick and bass and chop, and strummed the whole chord on both. The boom is the thumb, on one string.
// jazz guitar   It played its chords in the pianist's right hand, with F above middle C at the bottom of them. In GuitarSet's 1,332 jazz chords the lowest note is around the E flat below
//            middle C and the highest around the F above it, and three quarters are on the four inside strings or lower. It is the same in the bossa.
export const IDIOM = {
  country: { gtr: { 'boom chick': 'B...S.s.B...S.s.' } }, twostep: { gtr: { 'bass and chop': 'B...S...B...S.s.' } },
  bossa: {
    drums: { 'cross-stick clave': { H: 'x.o.x.o.x.o.x.o.', P: '....x.......x...', X: 'x.....x.....x...', K: 'X.....o.X.....o.' }, 'two-bar clave': { H: 'x.o.x.o.x.o.x.o. x.o.x.o.x.o.x.o.', P: '....x.......x... ....x.......x...', X: 'x.....x.....x... ....x.....x.....', K: 'X.....o.X.....o. X.....o.X.....o.' } },
    gtr: { 'syncopated thumb and fingers': 'x-..x---..x-..x- ..x---..x-..x-..', sparse: 'x-----x---x-----' },
  },
  reggae: {
    drums: { 'one drop': { H: 'x.xox.xox.xox.xo', X: '....X.......X...', K: '....X.......X...' }, steppers: { H: 'x.xox.xox.xox.xo', X: '....X.......X...', K: 'X.X.X.X.X.X.X.X.' }, rockers: { H: 'x.xox.xox.xox.xo', S: '....X.......X...', K: 'X..xX...X..xX...' } },
    gtr: { skank: '..S...S...S...S.', 'double skank': '..Ss..Ss..Ss..Ss' }, keys: { bubble: '.sSs.sSs.sSs.sSs' }, keys2: { chop: '..S...S...S...S.' },
  },
  salsa: { bass: { tumbao: '...5--N----5--N-', 'tumbao, turning': '...5--N----3--N-' } },
  bluegrass: {
    bass: { 'one and three': '^R--.5--.^R--.5--.', 'with a run': '^R--.5--.^R--.6-a-' }, gtr: { 'boom chuck': 'B.x.B.x.B.x.B.xx', 'G-run strum': 'B.xxB.x.B.xxB.xx' }, keys: { chop: '..S...S...S...S.' },
  },
};
/** What the faders have to give back, in decibels, measured against the parts they were set with. A skank that is struck twice as often is louder. */
const NUDGE = { bossa: { drums: 1.4 }, reggae: { drums: -2.6, keys: 1.2, gtr: -.6 }, bluegrass: { bass: -1.5, gtr: 2.7 }, country: { gtr: 1.4 }, twostep: { gtr: 1.9 } };
/** What changes about a player besides the parts. */
const LOW = { grip: 'comp', target: 64 }, HOLD = { swing: { gtr: LOW }, jazzwaltz: { gtr: LOW }, bossa: { gtr: LOW }, samba: { gtr: LOW } };
/** The style with everybody at one speed. */
export function native(style) { const I = IDIOM[style.id] || {}, H = HOLD[style.id]; if (!IDIOM[style.id] && !H) return style; const out = { ...style, ...(NUDGE[style.id] ? { nudge: NUDGE[style.id] } : {}) }; for (const [w, by] of Object.entries(I)) out[w] = { ...style[w], cells: style[w].cells.map(c => by[c.id] ? { ...c, cell: by[c.id] } : c) }; for (const [w, x] of Object.entries(H || {})) out[w] = { ...out[w], ...x }; return out; }
