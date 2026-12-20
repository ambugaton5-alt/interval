# Interval · The tool in the lesson (canon, reading tools v1, 1 Dec 2026)

Chris, 1 Dec 2026: "I just noticed the first lesson, guitar tuning, doesn't mention the app's guitar tuner, much less
allow the user to use it within the lesson. Can you do another content pass and make sure the app's tools are fully
integrated into lessons, articles, and demonstrations?"

B00 did mention the tuner, once, as a link buried in its third section ("or open it here"). A reader skimming for the
next step walked past it, and nothing on the page could actually tune a string. The same was true across the Library:
lessons named the right tool, at the right level, and then sent you away to use it.

## The rule

**When a reading asks you to do something an Interval tool does, the tool is on the page at that moment, set up for
the lesson, and you use it without leaving.** A link is for going further, never for doing the step.

- **At the moment of use, not at the end.** The tool sits right after the sentence that asks for it. The handoff strip
  (See · Read · Practice · Jam) still ends the reading; it is where to go next, not where to do this.
- **The real tool, not a copy.** The tuner is the tuner (its body moves between the lesson and its sheet). Chord
  charts are the Chord book's grips for the instrument in hand. The play-along is the band Jam uses, started the way
  Jam starts it. The practice card is the exercise's own row, with the player's own record. Chord changes' stages are
  the drill itself (`play.js`), drawn on the lesson's chords.
- **No picture of what a tool can draw.** A chord box, a chord change or a grip drawn as a static figure becomes the
  tool that draws it (Chris, 1 Dec 2026: B02R's printed Em box "should utilize the chord database, and the user could
  check their answer partly by tapping it to hear"; B04's demonstration, both chords piled on one fretboard, "could
  introduce the chord change exercise, also based on the chord database").
- **Set up for this lesson.** Key, chords, tempo, groove, level and set come from the reading. Changing them is one
  tap away in the full tool (Open in Jam, the exercise's ladder, the tuner's tuning key).
- **Quiet until touched.** Nothing sounds or moves on arrival. The tuner never starts the microphone by itself on a
  page: Listen waits for Start listening, and the microphone stops when the tuner scrolls away or the lesson closes.
- **The instrument in hand decides.** Tools follow the key chip, like every other tool. A ukulele lesson read with a
  guitar in the key chip says so on its tuner and its charts, with one key that switches.
- **One of each, where it earns it.** One tuner per reading. A play-along where the reading has a progression to
  play, chord cards where it introduces grips, a practice card where it hands over to an exercise. A reading that
  only explains gets no tool: an empty card is worse than a link.

## The block

A reading block `{ t: "tool", tool, ... }`, written in `dev/content/readings.md` as one line:

```
[[tool tuner lead="Tap **Start listening** and pluck."]]
[[tool chords chords=Em,Am practice=1]]
[[tool chords chords=Am@5,G@3,F@1]]
[[tool chords chords=Am under=strings name=no title="Read this box"]]
[[tool play key=E scale=dorian bars="i i bVII bVII i i bVII i" tempo=84 name="Drunken Sailor" groove=IL-RH-COUNTRY-TRAIN-01]]
[[tool play lib=blues12 key=A mode=major tempo=96 grips=no]]
[[tool play key=C mode=major tempo=80 style=ballad vars="Authentic: I IV V7 I | Half: I IV I V | Deceptive: I IV V7 vi | Plagal: I V IV I"]]
[[tool play bars="ii V7 I I" keys=C,G tempo=84 style=ballad]]
[[tool chords chords="Em:xx200x,C:xx201x,G:xx000x,D:xx023x" title="The compact grips"]]
[[tool changes set=Em,Am mode=prep]]
[[tool changes set=Em,Am every=4 tempo=60]]
```

`title="…"` and `lead="…"` (inline markdown) work on every kind. `build.py` parses the line (`tool()`), and
`readtools.js` draws it. The Library's renderer (`block`, case `"tool"`, `blocks/16-module.js`) loads `readtools.js` on
the first reading that has a tool, through `ivLate`, and holds a quiet "Opening the tool…" line until it arrives.

| Kind | Draws | Parameters |
| --- | --- | --- |
| `tuner` | The tuner itself (`IntervalTuner.embed`) | `tuning=` (the lesson's tuning, for the instrument line) |
| `chords` | The Chord book's charts, press to hear, "Every X grip" under each | `chords=` symbols, or `Sym@N` for the book's grip whose barre (or lowest fret) is at fret N, or `Sym:frets` (`C:xx201x`, `C:x.x.10.9.8.x` past fret 9, `G5:355xxx/134xxx` with fingers) for a grip the lesson names exactly, such as E14's compact three-string kit, drawn and played by the same chart; one "Every X grip" link per chord, under its first chart; `practice=N` adds Chord changes at level N with these chords; `under=strings` prints the string names under the box instead of the tones (a lesson about reading boxes), and draws it large; `name=no` hides the name wherever it would print (a box to read, or two to compare by ear, before you know what they are): each caption reads First, Second and so on (a lone chart has none), the spoken label gives the frets and no name, and the book link is left out. Give the card a `title=` that does not name the chord; the linter asks for one, and refuses any other value of `name=`; `size=l` draws it large |
| `play` | Bars on function paper, the Chord book's grips, Play along, tempo, Open in Jam | `key=`, `mode=` or `scale=`, `bars=` (Roman, as Jam links take them) or `lib=` (a band library id), `tempo=`, `meter=`, `groove=` (an `IL-RH-…` id: picks the band style and metre), `style=` (a band style id), `name=`, `grips=no` or `grips=Am@5,G@3` (or exact `Sym:frets` grips), `practice=N` with `set=`; `vars="Authentic: I IV V7 I \| Half: I IV I V"` (other bars, same key) or `keys=C,G` (the same bars in other keys) puts a choice above the bars, as a figure has, and the band follows it mid-loop |
| `changes` | Chord changes' own stage on the lesson's chords: What stays (`mode=prep`) or Strum along (the default), and Keep going in Practice at that level | `set=` two to four chords, `mode=prep`, `every=` 4, 2 or 1 beats a chord, `tempo=`, `strum=` a Strum along preset (`change`, the default: one strum as each chord lands) |

## What each one does

**Tuner.** One tuner, two homes (`dev/src/tuner/sheet.js`, `embed`). The body sits in the lesson; the fork in the bar,
`T`, Find and Full screen move it into the sheet, and closing the sheet moves it back. On the page it is live only while
on screen (an IntersectionObserver). Where the browser refuses the microphone (inside Claude), it opens straight on By
ear and says why, without asking for permission. Tests: `tuner_ui.py` (the sheet), `reading_tools.py` (the lesson).

**Chords.** `FWChart.element` for a plain symbol (the book's first grip, once `chords.js` has loaded through
`IVChordsLoad`); for `Sym@N`, the book's own grip at that fret, drawn with `FWChart.svg` in the same markup, so the lit
paper prints, lights and plays it. A chord the book draws differently from the lesson is a reason not to put a card
there (B12's movable G5 is not the book's first G5).

**Play along.** `IntervalBand.playLoop` with the lesson's key, bars, tempo, metre and style (the user's band players in
that style's lineup, as a library preview uses them), with a count-in. It registers with the app's audio dock
(`audio.adopt`), so the dock shows "Lesson · title" with Stop and the beat, and leaving the place releases it. The bar
playing wears the ink strip (one light: "the chord playing has an ink strip"); the chord's chart lights as the band
plays it. Tempo keys step four BPM and update the loop in place. Open in Jam carries the same progression, key, tempo
and groove into Jam, where the key chip, the band, the drums and the aim notes are.

**Chord changes.** The drill itself, not a picture of it: `play.js`'s `pxLesson(view, q)` draws its What stays or
Strum along stage in the card, on the lesson's chords, with the Chord book's grips (the grip choice a player made in
Practice carries over). One instance serves Practice and every lesson (`ivPX` in `blocks/16-module.js`, reached from a
lesson as `window.IVPlay`), so there is one record and one drill sounding at a time. In a lesson it has no chooser,
options, grips row or verdict, and nothing it does changes the set, tempo or strum the player practises with: the
drill's own settings go back the moment Practice routes to it. Strum along counts in, registers with the dock as
"Lesson · title" (Stop leads back to the lesson), and stops when the lesson closes. A second card that comes into view
while one is sounding waits until it stops.

**Practice (removed).** The graded exercises went on 18 December 2026 (ADR-105), and `[[tool practice …]]` draws nothing.
The last cards were taken out of the lessons on 19 December 2026 and the linter now rejects the tool, along with any
unknown figure or lab play mode (`loadDrawable` in `dev/corpus/theory.mjs`, which reads the lists from the app’s source).
Use `changes` for a chord change, Pulse (`#/pulse?bpm=72&meter=4/4`) for time, `#/practice/compare` for chord sounds,
and Jam’s **Improvise › Trade twos** for call and answer. Nothing keeps score, so do not promise a record or a review.

## Demonstrations

Figures already carry their tools (See it on the neck, Every grip in the Chord book, Practice hearing these), lens
blocks open on the Fretboard and their exercise, and labs carry to the Fretboard or Jam. Where a figure only pictured
what a tool draws, the tool replaced it: B02R's chord boxes are the Chord book's (string names under them, press to
hear), and B04's demonstration is Chord changes itself (What stays in Plan the trip, Strum along in Change on beat 1).

The content sweep (2 Dec 2026) applied the same rules across the Library:

- **A progression drawn on one fretboard becomes the band.** A figure whose variant plays several chords puts every
  chord's dots on the neck at once, which reads as a pile. Where the point is the progression (E07's ii–V–I in two keys,
  E08's four cadences, E13's twelve bars), a `play` card with `keys=` or `vars=` replaced it: bars on function paper,
  the numerals under them, the book's grips lighting as they sound, and a band that follows the switch. Where the point
  is the line one note takes (E08's borrowed chord, E09's voice leading, E22's pedal), the figure stays.
- **The grips a lesson names are drawn.** Tables of frets (E14 and MINI16's compact kit, N18's chord-melody shapes, B12's
  power chord, HLS-TAB's C) sit beside the chart that plays them.
- **The Fretboard is in the lesson too.** A lens block, `[[json {"t": "lens", "lens": "seam", ...}]]`, is the Fretboard's
  own lens on the reader's instrument: the G–B shift in B01T and LX-BSTRING, CAGED in N05, Dorian beside minor in N17,
  a major third in E01, the same pitch on a ukulele in u09. Its lead is plain text: no markdown.
- **A route in the prose becomes the tool at that sentence.** "Open the tuner", "Jam has a Dorian vamp", "play over a
  ii–V–I in Jam", "Hear the chords will test you" now have the tuner, the band or the exercise's card where they're said.
  Links stay where they point onwards (a checkpoint's list, an "if something's shaky" table).

## Writing for it (Tess's voice)

Say what to do with the tool in the sentence before it, in the lesson's own terms, then put the tool. Don't describe
the tool's buttons in detail: it has its own words. Name an exercise by its title in bold, not as a link, when the card
follows. Keep the old link where it means "go further" (Open in Jam to change the key; the whole neck in Fretboard).
