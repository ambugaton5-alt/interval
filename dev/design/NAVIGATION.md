# Interval · navigation, layers and controls (canon, 30 Nov 2026)

> **16 December 2026 · [Interview decisions](../project/direction/README.md) · [Design guide](GUIDE.md) · [Current roadmap](../project/ROADMAP.md).** Use [Names and feel](../project/direction/NAMES.md) for concise controls and the separate teaching voice. Retain five places. Propose Library › Reference and Practice, direct Practice access from Home and explicit practice links from diagrams and marked bars. Jam owns Play, Write and Studio. Tools keeps existing Practice links. Keep reading independent. Use the new guide where earlier rules differ.

## Home and the four sections · 13 Dec 2026

This update takes precedence over the earlier placement and playback notes below.

- Keep **Fretboard · Library · Home · Practice · Jam** in the same order on the phone bar and desktop rail. Home opens at the top in one tap. The other sections remember the last page. Tapping the selected section opens its index or scrolls it to the top. Browser Back follows history, with an open sheet dismissed first.
- The app opens on Home without a route. Keep `#/stand` for existing bookmarks and accept `#/home`. Unknown sections and malformed links go to Home with a message. Keep Settings reachable in the header on phones and once on the rail on desktop. Find recognizes Home, the former name, pins, courses and course names.
- The Library puts the player's current learning path first. Song studies expand below it. Reference goes straight to topics. A lesson that launches an exercise can pass `from=library/B03` to show a direct Lesson return. Save the reading position on departure.
- Practice opens to **Exercises**. Keep all six skills visible and show only the selected skill’s two to five exercises. Each one goes directly to its suggested level. A new session starts on the last scored exercise’s skill, with Fretboard as the fallback. Changing the selection never changes progress.
- **Courses** at `#/practice?tab=courses` lists all six courses as whole-row links with progress. Open a course to pick a numbered step, then start it. Put optional explanations, related exercises and lessons below the start control. A selected step survives the trip into an exercise and back.
- Search both lists from either tab. Rank names ahead of incidental words. Clearing the search restores the skill. Show a compact resume link for unfinished daily work. The plan, swaps and completion live on [Home](STAND.md).
- On the neck, keep Show, Labels and Listen visible. Distinguish the Boxes section from the Box display and Box system controls. *Superseded for the ⋯ by "Neck tools" below.*

## Neck tools · 13 Dec 2026

Research, inventory and before / after captures: [claude-dec13-neckmenu](../project/audit/claude-dec13-neckmenu/README.md). This takes precedence over rule 3's ⋯ and rule 5's "Layer 3, in ⋯".

- The bar reads **View · Show · Labels · Box display · Listen · Tools**, then the Explore keys. **Tools** is a named menu with an icon; there is no unlabelled ⋯ on any neck. Jam's equivalent holds the band's settings and is named **Options**.
- **One home per control.** Overlays (formula ribbon, matching notes, triads, octaves, the B-string seam, campanella, the scale behind a chord) live in **Show**. Box systems and their study outlines (rectangles and stacks, colour notes, three-chunk outlines, the fold lab) live in **Box display**. a microphone or audio interface stays in Settings; the Listen key stays on the bar. Nothing appears in two menus.
- **Tools holds four groups that never mix kinds:** Explore (Measure two notes, Compare with the parallel scale: ticks), This view (the page's own options, zoom, Describe, Focus mode, Upright neck on a phone), Take this view (Practice it, Jam over it, Read about it: links), Share (Copy a link, Save as a picture, Print a study sheet: actions). A neck shows only the groups it can use: Intervals and the hosted lenses carry their own options and Focus only.
- **Explore is on the bar where there is room.** At 900 px and wider, Measure and Compare are keys after Tools. Narrower, they are the first group in Tools, and a key appears on the bar while either is on, so a mode that changes what a tap does is never on out of sight. Keys come after Tools so Tools never moves.
- **On/off items carry a tick** (`checked`, `menuitemcheckbox`), never a "✓ " typed into the words. Item words are sentence case and say what happens ("Compare with C minor"), never the feature's internal name.
- A running Jam band can continue while the player browses or taps a note. Keep **Stop**, the live musical cue and **Back to Jam** together until playback ends. A pending load or preview stays local. A competing audio example, tuner or exercise can take over. Returning to a section never starts the band automatically.

See `dev/tests/navigation.cjs`, `today.cjs` and `tempo.cjs` for the browser checks. The [audit](../project/audit/home-dec13/index.html) shows the earlier interface and alternatives.

## Historical guidance

Source: the full app audit of 30 Nov 2026 ("Interval — Full App Audit" doc), Owner's go-ahead for all ten work sets,
and the research below. This file supersedes any older note about tabs, sub-tabs or where a setting lives.

## The rules

1. **Four places, never more**: Fretboard · Library · Practice · Jam. The header holds the key chip, the tuner, Find
   and Settings. Nothing else earns a permanent slot. *Amended (stand home v1, 5 Dec 2026; the only home since
   integrate-1, 6 Dec 2026, ADR-084):* the Stand (STAND.md) is a fifth place, first, and the app opens on it; the four
   keep their order after it. Find no longer holds the Stand; Practice and the Library show their own pins as a strip,
   whose Stand key opens the Stand.
2. **One row of tabs per screen.** Fretboard has five tabs: **Neck · Boxes · Chords · Intervals · Keys** (Boxes
   since the Fretboard Explorer audit, 1 Dec 2026: the box sheet, `NECK.md` v5). A view that used to be
   a sub-tab is reached from the neck toolbar (below) or from a link, and keeps its tab highlighted. Keys is the one
   tab with two views (Circle of fifths | Modes), shown as a two-segment control, never a scrolling strip.
   **2a. Index tabs** (index tabs v1, 1 Dec 2026; STAND.md). The Library's tabs and Practice's (Exercises · Paths)
   are index tabs standing on the top edge of the page, one control (`IVHost.indexTabs`), not pills in the header:
   Owner could not see the pills were there. Since menus v1 (6 Dec 2026) the Fretboard's five are index tabs too: one
   look for "the parts of this place" everywhere. A place without tabs (the Stand, Jam) keeps the same bar, so the
   title and the tools stand at the same height in every place. The five Practice studies stand between Back and Pin
   in the same tabs (22 Dec 2026), in the order of `ivStudies`.
3. **Every neck wears the same toolbar**, in this order and with these words:
   **View** (what the neck answers), **Show** (which notes), **Labels** (what the cards say), **Boxes** (how the boxes
   meet; the Neck only), **Chord** (which chord of the key), then **⋯** (system, other views, compare, zoom,
   describe). A tool may hide a button it has no use for; it never renames or reorders one. Each button prints its
   current value ("Show: Scale ⌄"). **Position** is the bar directly above the neck (All, a step back, each box, a
   step on), on every neck that has positions, named one way everywhere. Since neck first v1 (`NECK.md`) the Neck
   hides View (its other views are a group in ⋯) and Chord (a chord row appears while chord tones are marked), and on
   a phone held upright the neck comes first on every Fretboard view: the toolbar sits under it.
   (neck first v2: every Neck view carries **View** with the one list in `IV_VIEWS.neck`; on the Neck, Hear
   sits beside the scale map, so the row under the neck is menus only. v5: that list is Scale and boxes · One
   string; Chords › Voice leading carries a three-way switch, Every voice · What stays · Guide tones, in place of a
   View list.)
   (app audit v2: Intervals wears it too: **Show** is From this note · Everywhere, **⋯** holds Compound and Hear the
   inversion, and the direction (Up, Down) is the interval's own, so it sits with Hear it under the neck.)
4. **One owner per setting.** Key, scale, instrument and tuning: the key chip. Tempo and metre: the transport of
   whatever is playing (and Jam's song). Labels: the neck toolbar (one shared preference). Volume: Settings
   (0 is silent; there is no separate sound switch). Groove, swing and the pattern: Jam › Build › Drums. Kit and
   who plays: Jam › Build › Band. Every other screen may show a value; it opens the owner to change it.
5. **Three layers.** Layer 1, on entry: what you need to play (the neck or the figure, one primary control, play).
   Layer 2, one tap: the toolbar menus and the session's own options. Layer 3, in ⋯ or Settings: systems, seams,
   compare, per-section overrides, amp model, lighting.
6. **One handoff strip.** A tool ends with **See · Read · Practice · Jam** in that order, each a named destination;
   a verb with no destination is hidden, never greyed. Back links read "← Place" and nothing else.
7. **Controls by job.** 2–4 exclusive choices: a segmented control. 5 or more: a menu button that prints its value.
   On/off in a tool: a pressed key; in a settings sheet: a switch. No checkboxes dressed as pills, no native selects.
8. **Headers are one line.** A tool's title is its question ("Where does the scale live?"). The paragraph and the
   reading link sit behind a small "?" beside it. No eyebrow repeating the tab name or the key. On a Fretboard view
   the question sits under the neck and its toolbar (`NECK.md`): the instrument answers before the page asks.
9. **The Library is four tabs, and its readings are hubs and spokes** (shelf v3, 1 Dec 2026; `dev/design/LIBRARY.md`).
   The header holds **Lessons · Reference · Chords · Terms**, the Fretboard's grammar: one row, lit for the tab a page
   belongs to (a reading, a chord's page, a term). Each tab keeps its own place, and no screen is deeper than about one
   screenful: Reference is six topic cards, then a topic; Terms is A to Z with a letter strip, or fourteen topics. A hub
   article summarises a sub-topic in two lines and links the spoke that covers it; it never repeats the spoke.
10. **First run asks two questions** (what you play, where you start) and then gets out of the way. Tips appear in
    context, one line each, once.
11. **Practice is exercises with ladders** (practice v3, 1 Dec 2026; see Practice, below): Today, then
    Neck · Hands · Time · Ears · Language, then Guided paths. An exercise is one page whose levels are a row of
    numbered keys; the row is a ladder, not tabs (each key is a harder version of the same exercise, the current one
    is scrolled to the middle, and a passed round offers the next as its primary key), so rule 2 still holds: the
    page has no tabs of its own, and a drill it hosts loses its tabs.

## Why (research)

- Progressive disclosure keeps the few features that serve most tasks on the first screen and defers the rest to a
  clearly labelled second level; it works only when the split is right and the way to the second level has clear
  scent (Nielsen, NN/g "Progressive Disclosure"; Nielsen, "Progressive Disclosure: From Training Wheels to Week-Long
  AI Agents", 2026). Rule 5 is that split; rule 3's printed values are the scent.
- Apple's HIG limits a segmented control to about five segments on iPhone, and uses a pop-up button for a menu of
  mutually exclusive options and a pull-down button for related commands (HIG: Segmented controls; Pull-down
  buttons). Rule 7.
- Tab guidance converges on one row of 3–7 visible tabs; tabs hidden in an overflow scroll are rarely discovered, and
  a second row of tabs reads as navigation, not as views (NN/g "Tabs, Used Right"; Chrome's modern web guidance on
  tabs). The old Fretboard had up to four rows and cut labels; rules 2 and 3.
- NN/g advises skipping onboarding tutorials where possible and teaching with contextual tips instead; personalisation
  questions are worth asking only when the answer visibly changes what the app does (NN/g "Mobile-App Onboarding",
  "Mobile Tutorials"). Fender Play asks exactly two: instrument, then style, and builds the path from them. Rule 10.
- Hub-and-spoke content keeps one broad overview page that links narrower pages, each answering one sub-question;
  overlapping pages that repeat each other are merged or retired. Rule 9.

## Where things moved (old address → new home; every old address still lands)

| Old | New |
| --- | --- |
| Fretboard › Map (All notes) | Neck, whole neck (`#/fretboard/map` → `shapes?box=all`, keeping `s`, `f`, `key`, `scale`) |
| Map › One string | Neck › View: One string |
| Shapes › Scale shapes | Neck |
| Shapes › Other fingerings (v2 to v4: Neck › View) | Boxes › Joins (`#/fretboard/fingerings` → `boxes?mode=join`) |
| Shapes › How it's built | Linked from the Library reading "Scale shapes" and from Boxes on 3 per string; opens under Boxes |
| Shapes › Compare (v2 to v4: Neck › View: Compare boxes) | Boxes › Joins; `compare?kind=modes` → Keys › Modes |
| Neck › View: Box sheet (`shapes?sheet=1`) | The Boxes tab (`#/fretboard/boxes`) |
| Neck › View: Same note elsewhere | Tap a note on the whole neck (`shapes?s=&f=`) |
| Intervals › The G–B shift | Intervals (its string-by-string table) and the reading "Why the B string moves your shapes" |
| Intervals › Repeating patterns (v2 to v4: Neck › View) | Intervals (`#/fretboard/patterns` lands there) |
| Chords › Common tones, Guide tones | Chords › Voice leading › What stays, Guide tones |
| Chords › Follow the changes | Jam with Follow chords on |
| Settings › Quality, Lighting switch, Guitar amp | Settings › Lighting (Auto · Off · Standard · High) and Settings › Sound quality (Auto · Light · Standard · Studio), app audit v2 |
| Keys › Build a progression | Keys › "Open in Jam" |
| Practice › With your guitar, Quick checks (`#/practice/name`, `all`, `ps.*`, `play.*`) | An exercise and its level (Practice, "What went", below) |
| Practice › Connected practice | Practice › Guided paths; Shape memory is an exercise (`#/practice/shapes`) |

## Practice (practice v3, 1 Dec 2026)

Source: the exercise audit and proposal of 1 Dec 2026 ("Interval Practice: a proposed exercise menu",
https://claude.ai/artifact/YUMd1gQTbEWQ9ZAuF7EAz6), Owner's notes on it ("pare it down or further consolidate what you
would predict to be the bottom 25% repeated use items… some might benefit from different levels of challenge: for
example, scale building could have single string, full, and starting on a random string") and "fully and seamlessly
implement and integrate, including throughout course and library content". This section supersedes the
practice-home v2 notes about With your guitar, Connected practice and Quick checks.

### The shape

**Practice is Today, fourteen exercises in six sections, and the guided paths.** Since index tabs v1 (1 Dec 2026)
the home has two tabs: Exercises (Today, the Stand's strip, a find field, the six sections) and Paths
(`#/practice?tab=paths`).

Practice next v1 (6 Dec 2026; Owner's review "What should I practise on the guitar today?" and its design doc,
https://claude.ai/artifact/EYMNkH62wddnsMJM4fFqWM) renamed the sections the way a player says what they want to work on,
in order from knowing the neck to playing with the band. Scales and chords got homes of their own; Hear the rhythm
joined the listening exercises; From memory retired into Scale shapes (its address lands on level 2); Shape memory is
called Scale shapes; Arpeggios is new. The section ids stayed (`neck`, `time`, `ears`, `lang`; new `scales`, `chords`).

| Section | Exercises (levels) |
| --- | --- |
| Fretboard | Find the note (6) · Build it (6) |
| Scales & arpeggios | Scale shapes (7) · Arpeggios (6) |
| Chords | Chord changes (6) · Triads (6) |
| Rhythm & picking | Strumming (6) · Keep the time (6) |
| Ears | Hear the degree (5) · Hear an interval (5) · Hear the chords (5) · Hear the rhythm (6) · Play it back (5) |
| Improvise | Land on the chord (4) · Call and answer (4) |

Planned in the design doc and not built yet: Clean picking (Rhythm & picking), Strumming's Accents and Keep the time's
The band changes, and CAGED connections (its own plan: https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ).

**The find field** ("What do you want to work on?") folds the rows to those whose title, section, purpose, levels or
`kw` hold every word typed (small words dropped; a trailing s forgiven). `kw` carries a teacher's names for the skill and
the words a player uses for the problem ("I rush", "I can't tell major from minor"). On a phone the rows show the
title and the status line; the purpose is on the exercise's page.

The registry is `PX3` in `blocks/16-module.js` (ids, titles, icons, the reading each exercise pairs with, what to
See and Jam, the level names). What each level asks and which engine draws it is `LV` in `practice.js` (its own source).

### The rules

1. **An exercise is one page with a ladder.** Head (← Practice, "Section · level N of M", the title), the ladder of
   levels, one line saying what this level asks, then the stage. Every level is open; the one you're on is ink, the
   ones you've passed (85% or better last time) carry a filled number. No level is locked: the ladder suggests, the
   player chooses. A level changes the address in place (`?level=N`, `history.replaceState`), so Back leaves the
   exercise rather than walking the ladder.
2. **One engine per round, one page around it.** A level names its engine: `qc` (a round drawn by practice.js: eight
   questions, or a minute against the clock), `px` (play.js: chord changes, strumming, keep the time, hear the rhythm, call and answer) or
   `lens` (lenses.js: shape memory, land on the chord). A hosted engine's own head, tabs and level picker are hidden
   (`.iv-x3-stage .px-head, .px-tabs, .px-levels`); the page's head and ladder stand in for them. Engines report a
   round with one event, `iv-practice-result` `{ engine, id, got, of, best }`, and the open level takes the credit.
3. **Suggested, then chosen.** An exercise opens on the level after the last one passed (85%+), or on the one you were
   on; a link that names a level (`?level=`) or a set (`?only=`, `?set=`, `?target=`) opens that instead. A summary
   that passes offers the next level as its primary key.
4. **Today is three rounds, mixed.** One for the neck or hands, one for the ears or time, one that ends on music (Land
   on the chord or Call and answer, alternating by date). Each is the exercise most due (longest since, weakest last
   time) at its suggested level. Start opens the first; a finished round ticks off and the bar points to the next.
   Today is rebuilt each day and never nags.
5. **Personal bests only where the clock is the point**: Find the note level 6 (a minute), Chord changes level 3 (a
   minute), Strumming (the fastest clean tempo, per pattern), Keep the time with the microphone (share of beats held).
   Everything else says "last time n of m".
6. **The microphone is the player's choice and stays off until chosen.** An exercise that can hear you (`ear: true`)
   shows Tap | Play. Play turns on Listen (practice.js: pitch from the tuner core, onsets from a 128-sample energy
   detector) and is remembered. Inside Claude's frame the browser refuses the microphone; the page says so once and
   stays on Tap. Rhythm drills hear attacks, learn how loud the click is through the microphone during the count-in,
   and grade with the measured delay (`mem.calibMic`); headphones make it reliable.
   **Rhythm is played on the guitar, never tapped on the glass** (practice fixes v1, 1 Dec 2026). Strumming plays its
   pattern with the band for four bars, then hands four bars over with the drums only; the player says how they went
   (Locked in raises the tempo 4 bpm and keeps a best; Again; Slower). Keep the time without the microphone ("You
   judge") asks when the click comes back where the player was (with it, ahead, behind; four returns are a round), or,
   on the levels with no silence, whether the click vanished under the strums. Hear the rhythm is pure listening: a bar
   strummed after a bar of clicks, three lanes that differ by one beat, eight to a round. Triplets count 1 & a.
7. **Old addresses still land.** `name`, `all`, `ps.*`, `play.*` and `lens.atlas(.go)` redirect to their exercise and
   level (`PX3_OLD`, `ivPx3Old`), keeping `set`, `only` and `from`. Written links were rewritten at the source
   (readings and their lesson sources, terms, the chord book, the tools; CHANGELOG, practice v3), and
   `tests/practice_home.py` fails if any shipped file still has one.
8. **Every reading that has an exercise hands off to it** at the level that fits (`PX3_READ`, `IVHost.practiceFor`),
   named with the level: "Practice · Strumming · Sixteenths".
9. **Levels take help away; settings choose the material** (practice next v1). New exercises climb hear it → with the
   route → landmarks → from memory → somewhere new, and what is played (chord, pair, tempo) is a setting, remembered and
   carried in the address so a Stand pin opens it exactly. Contrast pairs (Gmaj7 and G7) teach more than a menu.
10. **A miss is answered with sound** (practice next v1). In Hear an interval, Hear the chords and Hear the degree a
   wrong answer offers *Yours* and *The answer*, played from the same note, and *Play it*: the neck shows the start and
   the player finds the deciding note (tap, or play with Listen). *Choose your own set* (`only=`; for degrees, semitones
   above the tonic) runs eight rounds from the answers you mix up, on the first level of that kind; a summary where the
   same two were confused twice offers *Practise this pair*. A round of your own set is kept beside the ladder
   (`mem.custom`), never on it.

### Scale shapes, level 1: Play along (practice next v1, phase 1, 6 Dec 2026)

One of the Neck's own boxes at your tempo (design doc: https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ). The boxes,
their up and down routes and the key's roles come from the lenses (`along` on the lens instance, `atAlongData` in
`atlas.js`); the page and the sound are `Along` in `practice.js`, so the Fretboard's first load doesn't carry them.
Orders: up and back, down and up, in threes, in fours, in thirds, chord tones, chord tones with passing notes (the step
between the third and the fifth). Quarters to sixteenths, 40 to 200 bpm; This box (four passes) or Up the neck and back
(a box a pass); the guide plays the notes (softly after the first pass) or only the click; fingers, degrees or notes;
CAGED or 3 per string (shared with Shape memory). The due note is ringed; a card lights only when it sounds. Ungraded:
a round counts as played. The levels after it moved up one; records (`mem.v` 2, read the same way by the home),
`PX3_OLD`, `PX3_READ`, the readings' links and cards, the terms and the Neck's links moved with them.

### CAGED connections (practice next v1, phase 2, 6 Dec 2026)

Its own exercise under Scales & arpeggios (Owner, 6 Dec: "It should be its own Exercise"); plan
https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ. One chord in five places, then the scale hung on each, then the doors
between them. Six levels: **Five places** (the key's chord in all five shapes up the neck, strummed then picked low to
high; Listen can hear it), **Roots** (only the roots lit: name the shape), **Grow the scale** (one shape: the grip, its
chord tones, the pentatonic, the whole scale, each with the click), **The join** (two neighbours: tap a note they share),
**Name it anywhere** (any chord, any key: name the grip's shape), **One area** (a four-chord loop inside four frets:
name each shape, then play the loop, once with the grips and once with only the click). A minor key plays the minor
chord's own five forms on the minor tonic, as the Neck's boxes do; its loop is i–VI–III–VII.

The drawings are the Neck's: the five shapes as tiles in their colours (`--bx-C` ... `--bx-D`) with their letters
above the neck, the root a red square, the shape's notes in its colour, root to root dashed (the octave shape), the
neighbours' roots ringed; under the neck the grip as an upright chord chart (`atChart`, one drawing for every grip in
the app; the house rule lets only chord charts stand) and a key in the Neck's marks (`atLegend`). A join, answered,
shows both grips with the door ringed on each. The Neck's Grips show the same charts in a row under the neck (tap to
hear) and join each grip's roots the same way.

### Triads (practice next v1, 6 Dec 2026)

A loop of four chords on one string set, each a three-note grip, picked low to high one bar a chord with the root in the
bass under it. It opens on Em–C–G–D on strings 3-2-1: Em 4-5-3, C 5-5-3, G 4-3-3, D 2-3-2.

| Level | Shown | Graded by |
| --- | --- | --- |
| 1 Hear it | The last chord, faint, and a question: which strings move? Then the change, heard and lit | Your answer, four changes |
| 2 With the grips | Every grip; the due note ringed; one pass played, two yours | Listen: three notes in order per chord. Without: the player says |
| 3 Held notes | Only the notes that stay from the last chord | Listen, or taps (the grip low to high) |
| 4 From memory | Chord names | Listen, or taps |
| 5 A new loop | The next loop on the same strings, names only | Listen, or taps |
| 6 New strings | The first loop on the next strings down, names only | Listen, or taps |

- **The chain is computed** (`chain` in practice.js `Tri`): every grip with root, third and fifth once each inside
  four frets on the string set (from the tuning model, starting at the capo, so F-044 cannot apply); then one grip per
  chord so the loop's voice motion in semitones, the way home included, is least, near the chosen fret.
- **Settings** (Change): five loops, four string sets, where to start, note names or degrees; in `interval.practice.v3`
  `tri` and the address (`loop=`, `strings=`, `bpm=`). Ukulele and banjo are told "not yet".

### Arpeggios (practice next v1, 6 Dec 2026)

One chord in one position, up and back so every bar starts on its root: R 3 5 7 | 8 7 5 3 (triads climb to the tenth:
R 3 5 8 | 10 8 5 3). It opens on Gmaj7 against G7, which differ by one note (F♯ or F), at 60 bpm in quarters.

| Level | Shown | Graded by |
| --- | --- | --- |
| 1 Hear it | Everything; two passes played, two to play along with | Nothing (recorded when it ends) |
| 2 With the route | Everything; the due note ringed on its beat; one pass played, four yours | Listen: pitch in order, a stray note spoils its pass. Without: the player says (all clean, a slip or two, fell apart) |
| 3 Landmarks | Roots; after you name it, the deciding note | The note you name before each pass (and the pass, with Listen) |
| 4 From memory | The top note; each pass comes down first; the chord changes between passes | Listen, or taps in order on the neck |
| 5 By ear | Roots; the chord sounds unnamed | Listen: the deciding note you play. Without: two keys, and a miss plays yours and the answer |
| 6 Carry it | The root; the pair in the A-shape position, then a fourth higher | Listen, or taps in order |

- **The route is computed, never written down** (`route` in practice.js `Arp`): one note a pitch from root to octave,
  strings never going back down, the hand inside four frets (five if it must), nearest the root; open strings only when
  the root is at fret 2 or below. It reads the tuning model (`at`, `lo`, `byPitch`), so Drop D finds its G at fret 5
  and a capo keeps every note above it. A re-entrant neck (ukulele, banjo) is told "not yet" rather than shown a route.
- **Settings** (Change): root, chord (major, minor, maj7, 7, m7), the pair (a chord a note away), quarters or eighths,
  note names, degrees or fingers. Kept in `interval.practice.v3` `arp` and in the address (`chord=`, `pair=`, `bpm=`).
- **Taps count only where tapping is an answer**: from memory and somewhere new. Where the route is shown, tapping it
  tests nothing (the rule of practice fixes v1), so without a microphone the player judges.
- **Sound**: one `playScore` per run of passes on the shared clock: a bar of count-in with the chord on its first beat,
  clicks, the model's notes on their strings where the level plays them, and the chord again as the loop lands. A note
  heard outside an octave of the route (the click, a ringing string) is ignored.

### What went, and where it went

| Old | Now |
| --- | --- |
| Name the note, Find every note | Find the note, levels 1 and 3 |
| Find a scale degree | Build it, level 5 |
| Build a triad | Build it, level 1 with Build: Triad |
| Hear chord quality, Name the changes | Hear the chords, levels 1 to 4 and 5 |
| Rhythm echo, then Echo (tap back a rhythm) | Strumming (the patterns, played) and Hear the rhythm (the same rhythms, heard and picked); old `echo` addresses open Strumming at the nearest level |
| Chord changes (Prepare, Strum along, One minute) | Chord changes, levels 2, 4 and 3; level 1 is new (Grip check) |
| Shape memory (Connected practice card) | Shape memory, level 1 |
| Connected practice | Guided paths |
| From memory (a lit phrase played back) | Retired by practice next v1 (6 Dec 2026): its recall is Scale shapes level 2 and Arpeggios level 4, on music you'll use; `#/practice/from-memory` lands on Scale shapes level 2 |
| Tapping a rhythm where the notes are drawn, tapping note orders the neck already shows | Retired: what they measured is now heard or played (Hear the rhythm, Strumming, Keep the time) or recalled with nothing shown (From memory, Play it back) |

### Why (research, in the proposal)

- Retrieval and spacing beat re-reading and massed repetition (Roediger and Karpicke 2006; Cepeda et al. 2006): Today
  mixes and spaces; a missed question comes back in "Go over the misses".
- Interleaving helps discrimination: the ear levels widen the set (two qualities, four, then eight) rather than drill
  one at a time (Rohrer and Taylor 2007; Kornell and Bjork 2008).
- Desirable difficulty must be reachable: every level is open and the next is suggested, not forced (Bjork 1994).
- Keeping time is the skill that survives silence: the click drops out for longer at each level (the "gap click" that
  drum teachers use). Tappers correct their timing from the error they hear, so each round shows where every beat
  landed (Repp 2005 reviews the tapping literature on error correction).
- Tapping what the screen already shows measures reading, not playing: those drills were retired (Owner, 1 Dec 2026).

### Tests

`tests/practice_next.py` (practice next v1): the six sections, the find field, From memory's address, Arpeggios'
routes against the design doc's tables, Drop D, a capo and a ukulele, the address keeping chord, pair and tempo, every
level run with taps and with a (fake) microphone, Hear both, Play it and Practise this pair.
`tests/practice_home.py`: part one, the menu is whole however the late scripts arrive; part two, every level of every
exercise opens with its ladder, line and stage, the ladder moves the address in place, old addresses land, Today, a
recorded round and the next-level offer, Keep the time grading, the Library handoff, no old address shipped. `tests/practice_chords.py`
(chord changes hosted on its page, including the grip check), `tests/terms.py` (every Practice link a card shows is an
exercise and a level it has).

## Links that open a band (heavy library v1, 1 Dec 2026)

`#/jam?band=lib:<progression id>&key=E` and `#/jam?band=tpl:<track id>&key=D` do what a tap on a Jam preset does
(`loadPreset`): a new track, in the key the link names, played by the band that belongs to that progression or track.
The player's own tracks are kept (an untouched preset is swapped in place; an edited one stays in Songs). Use it when a
reading says "hear this style". `#/jam/lib:<id>?key=…&from=library` is the other form: it brings only the chords to
the band the player already has, with an Undo. A reading's footer and tables choose one or the other by what they
promise; the in-lesson `[[tool play ...]]` plays the progression's own band in place either way.

**Planned (stand home v2, 5 Dec 2026):** with the Stand as home, the bar's order becomes Fretboard · Library · Stand ·
Practice · Jam, the Stand in the middle slot, and the selected place becomes a paper tab. STAND.md, "The bar".
