# One neck

24 December 2026. A working interface for Interval around the Face neck. Owner asked for it while Face waits for the RTX 4080. It replaces nothing yet.

Run `node dev/render/face/serve.mjs`, then open http://127.0.0.1:41760/stage.html in Chrome. `?flat` draws the neck plainly, `?day` starts by day, `?mute` is silent, `?song=<id>` opens a song.

## The rules

1. **The neck never leaves.** The top string is on the same line in every view, and a panel hides frets instead of shrinking the neck.
2. **Choices about the neck open under it. Things to read open beside it.** Nothing ever covers it.
3. **Three controls stand by the neck: Show, Where, Labels.** The chords are under them.
4. **Looking something up borrows the neck.** The song keeps its key, tempo and bar. Esc gives the neck back.
5. **One thing is raised at a time.** The rest is a faint dot, or absent. Red, blue and green belong to notes.
6. **Help leaves.** An exercise takes something away each lap, and so do the notes that are coming.
7. **Over a song, the neck shows what fits this chord.** Keep the key and change only what the chord changes. What changed is green, and the sentence says it. `changes.js` decides, and every choice can be read there. Over a scale, a chord that changes nothing leaves green to the note that makes the scale itself, such as B in D Dorian.

## Ideas drawn large

24 December. Owner's order for the page is a theory library, a teacher and a picture of each idea first, playing second. Eighteen ideas now take the whole window, besides the twelve pictures and the rhythms: `ideas.js`, `ideas.css`.

| Idea | Its question | Opens from |
| --- | --- | --- |
| Mode ruler | Which one note turns one mode into the next? | Tools, Library, Find, `#/fretboard/ruler`, `#/fretboard/modes` |
| One chord to the next | Which notes stay, which move, and why does it work? | Practice, **Lines** over a song, lessons, 23 words, Library, Find, `#/fretboard/explain?demo=D06` |
| Two hard bars | Which bars are the work, and what is each hand doing in them? | **Hard bars** over a song, Practice ([BARS.md](bars/BARS.md)) |
| Circle of Fifths | What changes when you go one step round? | Tools, Library, Find, lessons, `#/fretboard/keys` ([CIRCLE.md](circle/CIRCLE.md)). While a song is on over a borrowed scale, or the band plays, it opens in the side column and walks with the song |
| Five boxes | Where does one box meet the next? | Library, Find, and the words pentatonic, CAGED and hand position ([BOXES.md](boxes/BOXES.md)) |
| Out of the box | How do you leave a box and come back another way? | Library, Find, `#/fretboard/explain?demo=D04` and `D05` (Astra) |
| Build it before boxing it | Where do the notes of G major come from? | Library, Find, `demo=D03`, `#/practice/lens.E09` (Astra) |
| A line follows the chords | How can one note tell you the chord has changed? | Library, Find, `demo=D08`, `#/practice/lens.E14` (Astra) |
| One sound, several places | Can you play this pitch on another string? | Library, Find, `demo=D01`, the old find-note addresses (Astra) |
| Theory map | What does this stand on, and where can it take me? | Library, Find (Astra) |
| Modulation, chromatic mediants, quartal harmony, diminished and whole-tone scales, upper structures, counterpoint, metric modulation | One each | Library, Find (Astra, `pictures/far*.js`) |
| One note, two homes | It stops before the end. Where do you want it to go? | Practice › By ear, Library, Find, `#/practice/hear-degree`, `hear-interval` and `hear-chords` ([PAGE.md](homes/PAGE.md)) |
| Why the shape bends | Why does a shape change between strings 3 and 2? | Library, Find, `#/fretboard/explain?demo=D02` |

- An idea is an `ex` of kind `idea`: `scene` for the neck, `loose` for the pieces in the picture, `draw` for the rest of it, `words` for the column. The neck and the song come back as they were.
- `scene.loose` holds pieces with a place `p` in millimetres. They are traced, glow and lift like any other. In the Mode ruler they stand over their own frets.
- `drawn(g)` prints an idea's lines and words in the paper itself, in millimetres (`g.back(x)`, `g.up(y)`). Two hard bars and One note, two homes use it and draw no SVG. The older ideas still draw theirs on top.
- An address after the page's own opens there: `stage.html#/practice/hear-chords?level=3`.
- **The study light** is a real lamp now, with its own shadows, and one language for every page: [LIGHT.md](LIGHT.md). A page says what it means (`{ look }`, `{ compare }`, `{ ask: true }`), `point.js` finds the place, `spot.js` moves the lamp there. Both necks take `board.spot(pool, { open, then })`. `lamp.js` is the page's one call, and the key at the top right.
- **No quizzes.** Owner's rule, 26 December 2026. A page opens on the music with everything printed. A quiz, in Owner's words, is an explicit question with a hidden answer. So no guessing, no answer choices, no Show me, and no question that comes back another day. Cards say what a picture shows. **Playing from memory is welcome:** Your turn, Hide the fingers, Take it out, Bars to try again, Hand, Strokes, Memory and Alone all stay. `node tools/no-quiz.cjs` holds every picture and word to this.
- The page is the original's cut paper now (`paper/*.png`): the neck lies in a window, controls are keys, lessons are set in Newsreader. `ideas.css` holds all of it.
- The picture's lines and words are still SVG over the paper. They wait for the ink to take a place in millimetres.

`keep.js` writes only what changed onto what is on disk, so two windows cannot undo each other, and the page says so when a save fails. `tools/safe.cjs` checks it. `tools/traced.cjs` draws the traced light on a machine with no graphics card.

## One page for each idea

25 December. A picture, its word, its lessons, where to hear it, what to practice and where to go next are one page. `atlas/index.js` joins them from what the app already has, with one small table of lessons and one of exercises. `atlas/next.js` chooses three next steps from the Theory map, a picture you have not opened first. `atlas/view.js` remembers which page you were on and how it stood, and nothing that plays. The app opens there, with the song a press away.

Every page has the same actions in the same order: **Hear it**, then **Key**, **Try it on my song**, **On the neck**. A page gives its buttons the usual names in `data-k` (`iplay`, `itake`) and `moves` in `ideas.js` puts them in place. `tools/same-moves.cjs` checks it on every page. (Astra)

A new page needs an entry in `LIST`, a factory in `MAKE`, a drawing in `thumb`, and, where it shares a word with another page, a line in `home` in `find.js`. The rest follows.

## Chords on cards

25 December. The chords under the neck stand on cards again, as Owner settled them on 6 December: the same plain card for all, the chord large, its numeral, and what it does in a word (home, away, tension) over a short rule of that colour. Four dyed cards in a row pulled the eye off the neck. The chord that sounds is lifted and lit. `doing(numeral, scale)` in `circle/ring.js` decides the word: a dominant seventh on II, III, VI or VII pulls, whatever its step.

A grip stands on the card with what each string is of the chord under it, whenever there is room. **Grips** puts them away, or asks for them where the page left them out. A section too crowded for cards goes back to plain rows, so that every bar stays in view. `tools/cards.cjs` reads every card of every song at three sizes. The charts are redrawn since 26 December, and every one of them can be played: press, hold, or run across the strings. [GRIPS.md](grips/GRIPS.md) has all of it.

## Small things that came back

- The original's icons stand beside their words (`icons.js`). They take the ink of the word: a colour on this page always means something about the music.
- Day and night follow the PC until one is chosen in Settings.
- A lesson's figures play every note as long as it is written. `trim` in the examples is a level, and it had been read as a length, which cut 15,000 notes to two thirds and lost the accents and 200 clicks. Astra's `lesson-beats` measured it.
- The broken line between strings 3 and 2 is back, with the newest ink. A press on its **+1** switches it.
- In the plain picture, the one shown without a graphics card, an idea's lines and pieces walk to their new places as they do in the lit one.
- **Your turn**, at the end of Show: any picture with only home set down. The rest waits, pale, and takes ink as it is heard. When two scales with one home are compared it leaves **a gap**: both play the same five notes, and the one that differs is yours to find. (The ink's session)
- What comes next is pressed pale into the paper and inked when it sounds. The paper itself never glows.
- Two windows can edit one song and both edits are kept. A loop of part of a song has that part's own drums, tempo and time signature. (Astra)
- A shelf that can't be read is never written over. The page says so and gives a file of what is there.

## Where things went

| Before | Now |
| --- | --- |
| Neck, Boxes, Chords, Intervals, Compare: five tabs, three of them with their own control called Show | One **Show** list of 31 choices in five groups: one scale, one chord, from chord to chord, between two notes, between two scales |
| Box, Grip, Voicing and Shape steppers | **Where**, and the left and right arrows |
| Chord row, progressions | The song's chords or the key's seven, under the neck. *How notes move* follows the song from this chord to the next |
| Box display, Guides, Chord size, Inversion and the rest | On the last line of Show, only when the picture has them. Never more than five |
| The key of marks | One quiet line at the right of Show, naming only the marks that are on the neck now. The sentence above the neck says the rest |
| Reset | Gone. Ctrl Z takes back any change |
| Tools: ten or more | Tuner, Metronome, Circle of Fifths, Mode ruler. Compare and Measure are choices in Show |
| Library and Practice as pages | Beside the neck. Any chord, figure or loop in a lesson borrows it |
| Home and the Stand | Pins and recents in Find, favorites in Songs. One fact a day, at the foot of Find while it is empty |
| One note, Jam's Stand sizes, printing, chord partners, the loop drag | One note in Practice. Desk, Music stand and Across the room in Settings. *Take the neck with you* in Tools. *Change it to* on a chord's page. Drag across the bars, from chord name to chord name: a drag over a chart strums it |

`tools/menu.cjs` walks every state the old tabs could reach and checks that each of their 333 control values is still in reach.

## The first thirty seconds

The twenty illustrated examples, Five boxes, One chord to the next and the named rhythms open silently with something to follow.

The words beside the twenty illustrations come from their scores in `pictures/opening.js`. The cards take their line in the opening key from `pictures/shelf-question.js`, which also keeps the old questions for Find. See the [cold walk](../../project/handoffs/jobs/astra-first-thirty-seconds.md) for the comparisons and checks.

**Hear it** follows the line the page asks you to hear. In Modulation in G, watch C fall to B, then C♯ rise to D. Press a note of your own first. Stop or finish the example and that note comes back. The single-string suggestions use the instrument, tuning, capo and available frets. [Follow the note](../../project/handoffs/jobs/astra-follow-the-note.md) shows the changes on the paper and neck.

## Twelve pictures and every rhythm

25 December. Astra's three branches are on the page. Library opens on **Pictures**, by subject. A word's page starts with its picture, and ends with **Where to hear it**.

- `idea-pictures.js` lays Astra's twelve pictures (`pictures/`) on the idea page. The clay, the study light and the neck are the page's own. The question is answered by pressing a piece. The neck shows the chord that is sounding, or the whole phrase when notes come one at a time.
- `heard/heard.json` is fetched when it is first wanted. `hearIn(e, home)` cuts the passage out with `write.passage`, plays it round, and `home.go` is the way back to the word or the picture. Nineteen words have no passage and show none.

## A rhythm is an arm

Owner chose Astra's rail. It is drawn as the arm that plays it: the strings run along the paper with time, and the picking hand swings through them without stopping. Clay lies where the pick touches. Where it doesn't, the hand passes over the strings. `rhythm/` holds all of it, and [RHYTHM.md](rhythm/RHYTHM.md) says why it is the way it is.

| Where | What it shows |
| --- | --- |
| Library, a word, Find | All 43 rhythm words, and three strums every guitarist meets |
| **Practice**, The picking hand | Six to start with, *Catch it by ear* and *Your own rhythm* among them |
| A lesson | The same picture, small, for its 24 rhythms. *See it large* opens the page |
| A song, **Rhythm** above its bars | What the band's chart has the drummer and the strummer play in each section |
| **Metronome** | The click as a score. *Write a strum over it* starts a rhythm of your own |

Groove's document is the only score. `band.round(plan, bpm)` plays it on the band's own transport, and `band.turning()` says where it is, as heard.

## The menu

| Place | What is in it |
| --- | --- |
| **Play** | The neck, the song under it, and nothing beside it |
| **Practice** | One change taken from the open song. The picking hand. Then the exercises in three ways through: The whole neck, Solos, Rhythm |
| **Library** | Pictures, Lessons, Words, Chords |
| **The song's name** | Songs, Progressions, Write your own, and tracks made over a scale. The open song can be kept, favored or saved as sound and MIDI |
| **The key** | Turns the neck, and offers to play over it. A song moves only when told to; a track over a scale moves with the neck ([OVER.md](OVER.md)) |
| **Tools** | Tuner, Metronome, Circle of Fifths, Mode ruler |
| **Find** | Everything by name. Empty, it holds the pins, which is what Home was for |
| **Settings** | Your guitar, the neck, sound, your work, keys |

**Everything that is not the song borrows the neck.** An exercise, a figure and a chord page each say what to show, and End, Back or Esc returns the song exactly as it was, on the same instrument. A loop from a lesson takes the song's place the same way. `tools/places.cjs` opens every one of them and compares.

## Three strings, three lines

25 December. *How notes move* and the two exercises beside it are one tool, **One chord to the next**. `voices/` holds it and [VOICES.md](voices/VOICES.md) says why. It keeps the chart's own chords. `stage.js` lends it `chordAt` (any symbol, read once), `linesOf` (a section as chords with lengths) and `loopOf` (chords as a song the band can play). In the menu's state, `symbol` with `then` is a pair that didn't come from the open song.

## Files

`stage.html`, `stage.css`, `stage.js` the page. `menu.js` the list in Show, pure. `songs.js` songs as chords, pure. `write.js` every edit to a song, and reading typed chords, pure. `loops.js` the 169 progressions and the lessons' play cards, pure. `band.js` the one door to the app's band. `drills.js` the fourteen exercises, over `shape/` (One Shape's own files, unchanged). `follow.js` Follow the light. `figures.js` every lesson figure as something the neck can show, pure. `reader.js` a lesson as this page prints it. `routines.js` the six routines in lessons, with their cues in this page's words. `addresses.js` where each address of the old app opens here, pure. `flat.js` the plain neck. `changes.js` what fits each chord, what changed and what is coming, pure. `bench.js` the tools. `find.js` what a search meant, pure. `listen.js` the guitar. `over.js`, `track.js`, `forms.js` playing over a scale; `ensemble.js` the new band behind the same door; `bands.js` which of the two is playing.

| Check | What it holds |
| --- | --- |
| `tools/places.cjs` | 139 lessons, 414 links, 56 exercise turns, loops, writing a song, pins. The neck comes back after each |
| `tools/band.cjs` | 96 songs in every key, chord by chord. The app's saves keep every byte |
| `tools/figures.cjs` | 270 figures, 956 views. The places raised are the places the lesson wrote |
| `tools/changes.cjs` | Every chord of every song, and the textbook cases: what fits, what changed, what is coming |
| `tools/bench.cjs` | The tools, Find, grips, bars and styles, without a page |
| `tools/playing.cjs` | Every song on the page: the neck prints what fits, bars stand clear of each other, coming notes come on time and leave |
| `tools/scale.cjs` | Every scale in every style, and a track beside everything else on the page |
| `tools/rhythm.cjs` | Every rhythm at every step and three window sizes, played on the band's clock with a pretend player, against the band's own score for 96 songs, and 268 passages opened and left |
| `tools/bars.cjs`, `bars/bars.test.mjs` | Two hard bars: every song's part against the band's own score, the page at three sizes, a pretend player, the sound |
| `tools/homes.cjs`, `homes/sources.test.mjs` | One note, two homes: every question on five instruments, that nothing gives the answer away, every song's chords, the endings with the players |
| `tools/voices.cjs`, `voices/voices.test.mjs` | One chord to the next: the voices against every way of planting a mistake, the page against every song |
| `tools/pictures.cjs` | The twelve pictures in every key and three window sizes, and every press |
| `rhythm/hand.test.mjs`, `strokes.test.mjs` | The swing under each strum, what is said about your strokes, and strokes heard from strings whose timing is known |
| `tools/addresses.cjs`, `write.cjs`, `menu.cjs`, `stage.cjs` | Links, edits, the old control values, three window sizes |

`node dev/render/face/serve.mjs --open` opens the page at Interval's own address, in the window profile Interval uses, so that Owner's songs are on the shelf. Close Interval first. `One neck.cmd` does it with a double-click, and [SATURDAY.md](SATURDAY.md) is the first evening on the PC.

## What is rough

Owner asked on 24 December for one running list of what needs a session of its own. It is the **Rough edges** tab of his plan document. Add to that list, not to a second one here.

## To join it to the app

The [roadmap](../../project/ROADMAP.md#the-order-since-24-december) has the order. The slow work is in [jobs](../../project/handoffs/jobs/README.md). The band and the music brain are still being worked on, so the page asks them for as little as it can: what `band.js` exports is all it knows. The new band (`dev/src/ensemble`) answers the same calls in `ensemble.js`.
