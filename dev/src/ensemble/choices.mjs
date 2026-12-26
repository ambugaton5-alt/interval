// Changes to how the band plays that Owner has not judged by ear yet. Each one can be put back by itself, and the old way is note for note what it was.
// A song says so with `taste`: 'old', 'new', or { tell: true, riffs: false }. Left out, it goes by `now` below, or by what the page asked for (?band=old, ?band=new).
// When Owner has chosen: set `now` to the winner, write the date and his words in `heard`, and take the loser out of the engine.
// `now` can also be a list of styles, when one kind of music went one way and another went the other.
// A style Owner hasn't given to the new band (`people.now`) keeps the band it had, note for note: nothing unheard reaches it by the back door. `rest` is the one exception, because it is about right and wrong and not about taste: a loop that falls into another key isn't in the scale it is offered for. Ask for ?band=new to hear the lot.
/** Metal and prog: everything built on a riff. Rock, grunge and punk have teachers too, and wait for his ears with the old band. */
export const HEAVY = ['gallop', 'metal', 'powermetal', 'thrash', 'lowriff', 'stoner', 'doom', 'prog', 'melodicprog', 'jazzmetal', 'funkmetal'];
export const CHOICES = {
  people: { now: HEAVY, heard: '25 Dec 2026, blind, three rounds. A musician’s arrangement: “definitely sound right”. Live, over his own chords: in prog he chose this over the old band, in an easy groove (city pop) he chose the old band. Rock, jazz, soul and bossa haven’t been put side by side yet.', what: 'where the band has learned a kind of music from people, it plays the way they do: rhythms that people worked out together, and riffs, basses and chords over yours. It needs the band’s book on this computer (dev/ensemble/written/learn.mjs)', was: 'every part was put together by rule' },
  beats: { now: ['prog', 'melodicprog'], heard: '25 Dec 2026, blind. Metal: he would rather practice over the musician’s rhythm. Prog in seven: this one “sounds more like prog” than the old band.', what: 'riffs have rhythms of the band’s own, worked out against a real drummer', was: 'their rhythms are ones that musicians wrote, with notes of the band’s own' },
  guests: { now: false, heard: null, what: 'an easy groove is a band put together from several records: one drummer, somebody else’s bassist, a third record’s chords, chosen because they fit', was: 'everybody comes from one record' },
  gentle: { now: true, heard: null, what: 'an easier loop in metal or prog is played by the band that learned from people too: somebody’s plainest riff, at a walk, over a drummer who keeps it steady', was: 'easier loops were always the old band’s' },
  rest: { now: true, heard: null, what: 'a loop is only offered if its chords don’t fall into another home', was: '886 of 20,139 loops had a cadence into some other key' },
  riffs: { now: false, heard: '25 Dec 2026, blind. D Phrygian metal: he would rather practice over the old one. E Dorian in 7/8: “both bad”.', what: 'heavy and prog riffs are written as a call with two answers, with the kick and the bass written alongside, and every section is a treatment of the one idea', was: 'one short figure repeated and slid to the next chord, with a drum pattern beside it' },
  idiom: { now: true, heard: null, what: 'in bossa nova, reggae, salsa and bluegrass everybody counts at the same speed, the way recordings of real players do', was: 'the bossa guitar and shaker went twice as fast as its bass, reggae went at half speed, and so did the salsa bass and the bluegrass band under its banjo' },
  book: { now: false, heard: '25 Dec 2026, blind. Metal, 7/8 and a real drummer’s bars: “None of those are good enough to even comment on. They don’t sound like their purported genres across all instruments and playing.”', what: 'heavy and prog parts composed by hand: one idea for the whole band, with a phrase to hum and an ending that leads back to the start', was: 'accents and chords filled in by rule' },
  foot: { now: true, heard: null, what: 'a recorded drummer’s kick and hats are as firm as he played them, whatever his kit wrote down', was: 'the numbers were read as they stood, so in 20 styles the kick of a real drummer was 5 to 12 dB too quiet' },
  wink: { now: true, heard: null, what: 'in a practice loop the band does something together you didn’t expect, two or three times in three minutes: a stop, an early arrival, bass and drums alone, one line for everybody', was: 'only the sections changed, always in the same order' },
  tunes: { now: true, heard: null, what: 'the longer tunes, four to sixteen bars, are played live too: they are worked out a few milliseconds at a time and come in where the next section starts', was: 'live, a two-bar figure stood in for them' },
  time: { now: true, heard: null, what: 'a jazz solo keeps time the way people do: nearly even eighths laid behind the beat, double time dead on it, phrases that start between beats', was: 'every offbeat on the third of the triplet and nearly every phrase starting on a beat' },
  talk: { now: true, heard: null, what: 'solos end their sentences the way people do: short more often than long, on a colour as often as a safe note, with real silences, long and short sentences, and an idea that is changed each time it comes back', was: 'phrases of about the same length that ended on a long chord tone' },
  tell: { now: false, heard: '25 Dec 2026, blind. D Dorian funk: the old one made it plainer that it isn’t D minor. Holding the note cost the keys their stabs.', what: 'the note that makes the mode is on top of a chord and held, and the players see to it together', was: 'it could sit in the middle of a chord a fifth of a beat long' },
};
export const NAMES = Object.keys(CHOICES);
const flat = v => Object.fromEntries(NAMES.map(k => [k, v && (Array.isArray(CHOICES[k].now) ? CHOICES[k].now : !(CHOICES[k].heard && !CHOICES[k].now))])); // new is everything that hasn't been heard and turned down
let asked = null, word = null;
const read = t => t == null ? null : t === 'old' ? flat(false) : t === 'new' ? flat(true) : typeof t === 'object' ? t : (() => { throw Error(`I don’t know the taste “${t}”. It is old, new, or a list of ${NAMES.join(', ')}.`); })();
/** What the page asked for, for every song that doesn’t say. */
export const ask = t => { asked = read(t); word = t; };
/** The song on its way to the players, saying what the page asked for. The players may be in another program, which can't see the address bar. */
export const wear = doc => word == null || doc.taste != null ? doc : { ...doc, taste: word };
/** Whether this computer has the band's book. Without it nobody new can play, so nothing else of theirs should turn up alone. */
let taught = false; export const haveBook = v => { taught = !!v; };
/** Does this style belong to the new band on this computer? A song that doesn't say its style is asked about in general. */
const theirs = style => style == null || taught && holds(CHOICES.people.now, style);
/** Everything a song goes by, with nothing left open. `style` is the song's: what nobody has asked for only holds where Owner chose the new band. */
export function tasteOf(t = null, style = null) { const own = read(t), odd = own && Object.keys(own).find(k => !CHOICES[k]); if (odd) throw Error(`There is no choice called “${odd}”. There is ${NAMES.join(', ')}.`); return Object.fromEntries(NAMES.map(k => { const v = own?.[k] ?? asked?.[k] ?? (k === 'rest' || theirs(style) ? CHOICES[k].now : false); return [k, Array.isArray(v) ? v : !!v]; })); }
/** Does a choice hold for this style? */
export const holds = (v, style) => Array.isArray(v) ? v.includes(style) : !!v;
