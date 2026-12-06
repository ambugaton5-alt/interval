# Interval · navigation, layers and controls (canon, 30 Nov 2026)

Source: the full app audit of 30 Nov 2026 ("Interval — Full App Audit" doc), Chris's go-ahead for all ten work sets,
and the research below. This file supersedes any older note about tabs, sub-tabs or where a setting lives.

## The rules

1. **Four places, never more**: Fretboard · Library · Practice · Jam. The header holds the key chip, the tuner, Find
   and Settings. Nothing else earns a permanent slot. The Stand (STAND.md, 1 Dec 2026: pins and a fact card) is not a
   place: it opens at the top of Find, and Practice and the Library show their own pins as a strip.
   *Amended in preview (stand home v1, 5 Dec 2026, STAND.md):* with Settings › Home at Stand, the Stand is a fifth
   place, first, and the app opens on it. The four keep their order after it.
2. **One row of tabs per screen.** Fretboard has five tabs: **Neck · Boxes · Chords · Intervals · Keys** (Boxes
   since the Fretboard Explorer audit, 1 Dec 2026: the box sheet, `NECK.md` v5). A view that used to be
   a sub-tab is reached from the neck toolbar (below) or from a link, and keeps its tab highlighted. Keys is the one
   tab with two views (Circle of fifths | Modes), shown as a two-segment control, never a scrolling strip.
   **2a. Index tabs** (index tabs v1, 1 Dec 2026; STAND.md). The Library's tabs and Practice's (Exercises · Paths)
   are index tabs standing on the top edge of the page, one control (`IVHost.indexTabs`), not pills in the header:
   Chris could not see the pills were there. The Fretboard's row is unchanged for now.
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
https://claude.ai/artifact/YUMd1gQTbEWQ9ZAuF7EAz6), Chris's notes on it ("pare it down or further consolidate what you
would predict to be the bottom 25% repeated use items… some might benefit from different levels of challenge: for
example, scale building could have single string, full, and starting on a random string") and "fully and seamlessly
implement and integrate, including throughout course and library content". This section supersedes the
practice-home v2 notes about With your guitar, Connected practice and Quick checks.

### The shape

**Practice is Today, fourteen exercises in five sections, and the guided paths.** Since index tabs v1 (1 Dec 2026)
the home has two tabs: Exercises (Today, the Stand's strip, the five sections) and Paths (`#/practice?tab=paths`).

| Section | Exercises (levels) |
| --- | --- |
| Neck | Find the note (6) · Build it (6) · Shape memory (6) |
| Hands | Chord changes (6) · From memory (5) |
| Time | Strumming (6) · Keep the time (6) · Hear the rhythm (6) |
| Ears | Hear the degree (5) · Hear an interval (5) · Hear the chords (5) · Play it back (5) |
| Language | Land on the chord (4) · Call and answer (4) |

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
- Tapping what the screen already shows measures reading, not playing: those drills were retired (Chris, 1 Dec 2026).

### Tests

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
