# Beginner section and songs by skill

14 December 2026 · Opus · Draft for Owner · [ADR-096](../../DECISIONS.md) · [Toolbox direction](../direction-dec14/README.md)

**Owner’s direction.** “There should definitely be a beginner section in the library, with prescribed practice and review routines for different goals, recommendations for songs to learn for each major beginner concept or skill, etc. The song recommendations YouTube embed based on skill/concept should be a feature generally.”

Everything below is a proposal built on that. Nothing here is implemented.

## The rule that keeps both directions true

The player asks for a routine by opening one. Inside it, Interval may say exactly what to play, for how long and what to go back over. Outside it, nothing is assigned. There are no scores, hidden answers, streaks or overdue notices anywhere. A player can pin a routine to Home.

## The beginner section

One entry in the Library, beside Reference, for the instrument in hand. Three parts:

1. **Pick a goal.** Each goal opens a routine.
2. **All the first lessons,** in the existing path order, open to browse.
3. **Songs by skill,** from the shared song list below.

### Goals and the lessons they draw on

| Goal | Lessons |
| --- | --- |
| Play my first songs (guitar) | B00, B03, B04, B05, B05S, B05C, B05A |
| Change chords without stopping | B03, B04, B05C, B05A, then B13 |
| Strum and keep time | B02, B05, B05F, B05W |
| Riffs and power chords | B01, B11R, B12, B14L, HV02 |
| Blues and a first solo | B13S, B13B, B14, B14B, B15 |
| Fingerpicking | B09F, B08S, B09S |
| Ukulele: first songs | u00, u03, u04, u05, u05S, u11, u11S |
| Bass: hold down a song | bs00 to bs06 |
| Banjo: rolls and a first song | bj00 to bj04 |

Ukulele is written first (ADR-094). Baritone ukulele follows from ub00 to ub05.

### Shape of a routine

Fifteen minutes in four parts: **tune** (1), **go back** to something earlier (4), **new or current** skill (5), **a song** that uses it (5). Each line opens the right tool already set up. The player can skip, swap or stop at any line.

Review follows a fixed plan that anyone can read in advance, so it needs no grading: each session goes back to the previous session’s skill, and every fifth session is review only.

**Example · Change chords without stopping (guitar)**

| Session | Go back · 4 min | Today · 5 min | Song · 5 min |
| --- | --- | --- | --- |
| 1 | Open strings, one at a time | Em to Am, as slowly as it takes to ring | Em and Am, a slow ballad (in B03) |
| 2 | Em to Am | Em to Am on the beat, 60 | A Horse with No Name |
| 3 | Em to Am on the beat | C and G | Knockin’ on Heaven’s Door, the G and C first |
| 4 | C and G | G to D | Knockin’ on Heaven’s Door, all of it |
| 5 | Review only: all the changes so far, then whichever song was most fun | | |

## Songs by skill, across the app

One song list, tagged by skill, chords and instrument. The same card can appear under a Library article, on a chord’s page, in Find, in the Tools and in the beginner section. A card holds the title and artist, the skill it shows, one line on what to listen for, the chords, and the video.

**Video.** Reuse the player already in `readtools.js` (privacy-enhanced YouTube, stops when Interval plays). Change one thing for these cards: show a still card drawn by Interval and contact YouTube only when the player presses Play. The current player can contact YouTube as soon as the article is opened, and several on one page would be slow. Offline, the card keeps its text and link.

**Rights.** Official artist or label uploads only. Chord names and an original explanation, never full tablature, a transcription or lyrics.

### First list

Checked 14 December against YouTube’s embed service: each ID returned embed details and the uploader shown. Not yet checked: playback in other countries, and timestamps. Chords are the usual beginner versions from general knowledge and need a check against the recordings before they are published.

| Skill | Song | Why it fits | Video · uploader |
| --- | --- | --- | --- |
| Two chords | A Horse with No Name, America | Em and one easy D-type shape for the whole song | `na47wMFfQCo` · Rhino (label) |
| Three chords in a key | Three Little Birds, Bob Marley | A, D and E, unhurried | `HNBCVM4KbUM` · BobMarleyVEVO |
| Changing G, D, C and Am | Knockin’ on Heaven’s Door, Bob Dylan | The same start each time, then Am or C | `rm9coqlk8fY` · BobDylanVEVO |
| Four-chord loop, Em C G D | Zombie, The Cranberries | One loop, quiet then loud | `6Ejga4kJUts` · TheCranberriesVEVO |
| Strumming in six | House of the Rising Sun, The Animals | Follows B09S | `MJkr0DWbhTk` · The Animals, Topic (label audio) |
| Major to minor | Creep, Radiohead | C to C minor. Full study exists (BTS-CREEP) | `XFkzRNyygfk` · Radiohead |
| Riff on one string | Seven Nation Army, The White Stripes | A whole riff without changing string | `0J2QdDbelmY` · The White Stripes |
| Power chords | Blitzkrieg Bop, Ramones | A, D and E as power chords, fast and steady | `268C3N2dDYk` · Ramones |
| Drop D | Everlong, Foo Fighters | Full study exists (BTS-EVERLONG) | `eBG7P-K-r1Y` · foofightersVEVO |
| Twelve-bar blues, to hear | Pride and Joy, Stevie Ray Vaughan | The form is clear. The playing is not for beginners | `I3MTGhRC82s` · stevierayvaughnVEVO |
| Fingerpicking | Dust in the Wind, Kansas | A steady thumb under C and Am shapes. A step up from B09F | `tH2w6Oxx0kQ` · kansasVEVO |
| Ukulele, three chords | Riptide, Vance Joy | Am, G and C. Capo 1 to match the record | `uJ_1HMAGb4k` · Mushroom (label) |
| Ukulele, four-chord loop | I’m Yours, Jason Mraz | C, G, Am, F, as in u11. The record sounds a semitone lower | `EkHTsc9PU2A` · Jason Mraz |
| Ukulele, next step | Over the Rainbow, Israel Kamakawiwoʻole | More chords, gentle island strum | `V1bFr2SWP1I` · Mountain Apple (label) |
| Bass, roots in time | With or Without You, U2 | Four notes, steady eighths, all song | `ujNeHIo7oTE` · U2VEVO |
| Banjo rolls, to hear | Foggy Mountain Breakdown, Flatt & Scruggs | What the forward roll becomes at speed | `L-obJtiv0LE` · Lester Flatt, Topic (label audio) |

**Still needed:** first barre chord, bends and vibrato, playing a melody, seventh chords, and baritone ukulele. Aim for two or three songs per skill, in different styles.

**Keeping it working.** Videos disappear. Add a script that rechecks every ID before a release and lists any that fail.

## Order of work

1. Local snapshot, so retired course code can be recovered.
2. Song list as one checked data file, plus the recheck script.
3. Two routines as a mock at phone and desktop sizes: ukulele first songs, guitar chord changes.
4. After Owner’s review: the beginner entry and routine view, then song cards in articles, then the chord page and Find.

Steps 2 and 3 do not touch files other lanes hold. Step 4 needs `lib2.js`, module 07 and `readtools.js`, which belong to the Toolbox lane until it releases them.

## What can be reused

`practice.js` still holds six courses with 55 steps, but they are mostly recall and graded rounds, so they are a source of ideas and tool setups more than ready routines. The lessons, public-domain song lessons, Jam, chord changes, pulse and tuner already do most of what a routine needs.
