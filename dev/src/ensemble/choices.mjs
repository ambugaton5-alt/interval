// Changes to how the band plays that Owner has not judged by ear yet. Each one can be put back by itself, and the old way is note for note what it was.
// A song says so with `taste`: 'old', 'new', or { tell: true, riffs: false }. Left out, it goes by `now` below, or by what the page asked for (?band=old, ?band=new).
// When Owner has chosen: set `now` to the winner, write the date and his words in `heard`, and take the loser out of the engine.
export const CHOICES = {
  rest: { now: true, heard: null, what: 'a loop is only offered if its chords don’t fall into another home', was: '886 of 20,139 loops had a cadence into some other key' },
  riffs: { now: true, heard: null, what: 'heavy and prog riffs are written as a call with two answers, with the kick and the bass written alongside, and every section is a treatment of the one idea', was: 'one short figure repeated and slid to the next chord, with a drum pattern beside it' },
  idiom: { now: true, heard: null, what: 'in bossa nova, reggae, salsa and bluegrass everybody counts at the same speed, the way recordings of real players do', was: 'the bossa guitar and shaker went twice as fast as its bass, reggae went at half speed, and so did the salsa bass and the bluegrass band under its banjo' },
  wink: { now: true, heard: null, what: 'in a practice loop the band does something together you didn’t expect, two or three times in three minutes: a stop, an early arrival, bass and drums alone, one line for everybody', was: 'only the sections changed, always in the same order' },
  tunes: { now: true, heard: null, what: 'the longer tunes, four to sixteen bars, are played live too: they are worked out a few milliseconds at a time and come in where the next section starts', was: 'live, a two-bar figure stood in for them' },
  time: { now: true, heard: null, what: 'a jazz solo keeps time the way people do: nearly even eighths laid behind the beat, double time dead on it, phrases that start between beats', was: 'every offbeat on the third of the triplet and nearly every phrase starting on a beat' },
  talk: { now: true, heard: null, what: 'solos end their sentences the way people do: short more often than long, on a colour as often as a safe note, with real silences, long and short sentences, and an idea that is changed each time it comes back', was: 'phrases of about the same length that ended on a long chord tone' },
  tell: { now: true, heard: null, what: 'the note that makes the mode is on top of a chord and held, and the players see to it together', was: 'it could sit in the middle of a chord a fifth of a beat long' },
};
export const NAMES = Object.keys(CHOICES);
const flat = v => Object.fromEntries(NAMES.map(k => [k, v])); let asked = null, word = null;
const read = t => t == null ? null : t === 'old' ? flat(false) : t === 'new' ? flat(true) : typeof t === 'object' ? t : (() => { throw Error(`I don’t know the taste “${t}”. It is old, new, or a list of ${NAMES.join(', ')}.`); })();
/** What the page asked for, for every song that doesn’t say. */
export const ask = t => { asked = read(t); word = t; };
/** The song on its way to the players, saying what the page asked for. The players may be in another program, which can't see the address bar. */
export const wear = doc => word == null || doc.taste != null ? doc : { ...doc, taste: word };
/** Everything a song goes by, with nothing left open. */
export function tasteOf(t = null) { const own = read(t), odd = own && Object.keys(own).find(k => !CHOICES[k]); if (odd) throw Error(`There is no choice called “${odd}”. There is ${NAMES.join(', ')}.`); return Object.fromEntries(NAMES.map(k => [k, !!(own?.[k] ?? asked?.[k] ?? CHOICES[k].now)])); }
