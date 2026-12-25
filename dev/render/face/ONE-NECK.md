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
| One note, Jam's Stand sizes, printing, chord partners, the loop drag | One note in Practice. Desk, Music stand and Across the room in Settings. *Take the neck with you* in Tools. *Change it to* on a chord's page. Drag across the bars |

`tools/menu.cjs` walks every state the old tabs could reach and checks that each of their 333 control values is still in reach.

## The menu

| Place | What is in it |
| --- | --- |
| **Play** | The neck, the song under it, and nothing beside it |
| **Practice** | One change taken from the open song. Then the exercises in three ways through: The whole neck, Solos, Rhythm |
| **Library** | Lessons, Chords, Words |
| **The song's name** | Songs, Progressions, Write your own, and tracks made over a scale. The open song can be kept, favored or saved as sound and MIDI |
| **The key** | Turns the neck, and offers to play over it. A song moves only when told to; a track over a scale moves with the neck ([OVER.md](OVER.md)) |
| **Tools** | Tuner, Metronome, Circle of Fifths, Mode ruler |
| **Find** | Everything by name. Empty, it holds the pins, which is what Home was for |
| **Settings** | Your guitar, the neck, sound, your work, keys |

**Everything that is not the song borrows the neck.** An exercise, a figure and a chord page each say what to show, and End, Back or Esc returns the song exactly as it was, on the same instrument. A loop from a lesson takes the song's place the same way. `tools/places.cjs` opens every one of them and compares.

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
| `tools/addresses.cjs`, `write.cjs`, `menu.cjs`, `stage.cjs` | Links, edits, the old control values, three window sizes |

`node dev/render/face/serve.mjs --open` opens the page at Interval's own address, in the window profile Interval uses, so that Owner's songs are on the shelf. Close Interval first. `One neck.cmd` does it with a double-click, and [SATURDAY.md](SATURDAY.md) is the first evening on the PC.

## What is rough

Owner asked on 24 December for one running list of what needs a session of its own. It is the **Rough edges** tab of his plan document. Add to that list, not to a second one here.

## To join it to the app

The [roadmap](../../project/ROADMAP.md#the-order-since-24-december) has the order. The slow work is in [jobs](../../project/handoffs/jobs/README.md). The band and the music brain are still being worked on, so the page asks them for as little as it can: what `band.js` exports is all it knows. The new band (`dev/src/ensemble`) answers the same calls in `ensemble.js`.
