# Content batches 3–6 · merges, one title per lesson, closings, Stand, terms, references

14 Dec 2026 · Claude · plan items CT4–CT9, CT11 and MU5 ([plan](../../../project/audit/2026-12-14-claude-polish-plan.md)). Every step replays from [content-batches-3to6.mjs](content-batches-3to6.mjs). Each script refuses to write unless the result equals the intended change exactly.

**Status:** rehearsed and tested in a throwaway copy. Not in the app yet: it goes in at the next shared build.

---

## Batch 3 · the merges you approved (K2)

### Two question pages folded into “Tone and looking after the guitar” (E30)

“How often should I change my strings?” and “Why does my guitar sound out of tune higher up the neck?” repeated E30 almost word for word. They are gone as pages, and their two missing points moved into E30:

- **Why strings wear out:**
  > Two things wear them out: sweat and skin packed into the windings of the thick strings, and tiny dents where every string meets the frets. The dents stop a string vibrating evenly, which is why old strings stop playing in tune along their length.
- **Your own hand as a cause:**
  > Rule out your own hand first: squeezing pulls every note sharp, so test again with the lightest touch that sounds clean.

Nothing is lost along the way:
- **Search:** both questions still find E30.
- **The Intonation card:** it now opens E30.
- **Old addresses:** a pin on Home, a bookmark or an old link to either page opens the right section of E30.

### Rhythm and metre (E04) and Groove and rhythmic feel (E16)

Both pages defined syncopation, swing and the backbeat. **E04 keeps the definitions.** E16 keeps its own angle: a note’s length decides whether an off-beat pushes.

- **E16’s syncopation section** is now *Length decides the push*. It sends you back to its two Em grooves.
- **E16’s swing section** is one paragraph that links to E04. Its timing table moved into E04 as a sentence:
  > At 100 BPM a beat lasts 600 ms, so the second eighth moves from 300 ms to 400 ms and the beat still ends at 600.
- **Links run both ways** between the two pages.

### Fretboard organisation (E05) as the index over the neck pages

- **The missing link:** E05 now links *Scale shapes*, the one neck page it didn’t mention.
- **Shelf order:** on the Reference shelf the four neck pages now follow E05 in one run.
- ***One hand position, three musical views* (LX-LENSES):**
  - **Legend:** its marker key is gone. Each mark already has its own term card, and every neck draws its own key.
  - **Closing question:** it no longer repeats E05’s middle C example. It now asks about its own idea, the doorway notes at fret 5 in G major. All six fret-5 notes (A D G C E A) are in the key.

---

## Batch 4 · one lesson, one title on every instrument (K4)

| Lesson | Was | Now |
|---|---|---|
| u00, bs00, bj00, ub00 | Tune up and hold the ukulele / meet the bass / banjo / baritone ukulele | **Tune up and meet the strings** (as guitar) |
| ub01 | Long notes, short notes | **Play and stop a note** |
| u03, ub02 | Play C and Am chords / Your first two chords: G and C | **Play your first two chords** |
| bj03 | G, C and D | **Play your first three chords** |
| u04 | Change between Am and F | **Change chords on the beat** |
| B06 (and u06) | Compare two-note distances | **Measure the distance between notes** (the ukulele’s title, and B06’s old web address) |
| u08 | Hear major and minor chords | **Change a major chord to minor** |
| u09 | Find a note in another place | **Find the same note on another string** |
| B10 (and u10) | Make a two-bar tune | **Make a short tune** (the ukulele’s is one bar) |
| u12, ub05 | Improvise with five notes | **Improvise your first phrase** (as guitar B14) |
| u11, ub04 | Add G and… / The island strum and… | **Play the four-chord loop** |
| bj04 | Your first tune: Oh! Susanna | **Your first song: Oh! Susanna** (as Drunken Sailor) |

- **Summaries:** every summary underneath already names that instrument’s chords or notes, so none changed.
- **Find:** a path lesson now shows its path, for example “Bass, first steps · …”, so five lessons called *Tune up and meet the strings* stay easy to tell apart.
- **How-tos:** the six how-to pages (reading TAB, sheet music, by ear, chord charts, practicing a song, writing a riff) are now labelled *How-to*. *Learning songs* holds only the three Behind the Song studies.
- **Unchanged:** the baritone lessons keep their *ukulele* tag, because in the app the baritone is a ukulele tuning.

---

## Batch 5 · closings, stock phrases, pages with nothing to play

- **“Next time” is down from 93 to 4.** Each lesson still closes on what comes next, in its own words. For example, B05 now reads:
  > Keep the strum you just made up: one more chord and an old sea shanty turn it into a song.
  - No path uses “Next time” more than once: guitar keeps B03’s.
  - The other three are not closings: a numbered tip in a how-to, a listening tip in a study, and u13, which waits for its owner.
- **u05’s closing was stale.** It still pointed to measuring distances, but Oh! Susanna comes next now:
  > Your first whole song is waiting, with one new chord that leans so hard toward home you can hear it land.
- **“A great deal” is gone (4 uses).** For example: *A film about a shark got a whole summer of dread out of that one fret.*
- **Two question pages now have something to play.**
  - **How many sharps:** the circle of fifths steps C → G after you predict the one note that changes.
  - **How hard to press:** a tuner. Fret lightly, then squeeze, and watch the pointer drift sharp.
  - **Pressing statistic:** its “about twice as hard” had no source and is gone.

---

## Batch 6 · Stand cards, term cards, long references

### Stand cards (CT9, MU5)

- **Every card leads somewhere.** The 40 cards that led nowhere now open a term, a reading, a drill or the tuner. Two examples:
  - Iz’s card opens strumming patterns.
  - The card on King Kalākaua and the ukulele opens Aloha ʻOe, the song his sister wrote.
- **Every dated or named claim has a source on file**, in [dev/content/facts/SOURCES.md](../../../content/facts/SOURCES.md). A web check of 85 cards confirmed 49, found 10 details to fix and 1 disputed year. All 11 are now fixed. For example:
  - *Frying Pan*: “first commercially successful”, with Paul Barth as co-designer.
  - *Precision Bass*: the first fretted electric bass “to sell in numbers”. An earlier one, around 1936, sold poorly.
  - *Lucille*: “by his own account”.
  - *Eno*: dates the 1978 sleeve notes, since the release year is disputed.
- **Five flat history cards now have a turn**, the part you’d repeat to a friend:
  > Gene Parsons built the B-bender for Clarence White in the late 1960s: a lever inside a Telecaster, worked by the strap. Push the neck down and the B string rises a whole step, the way a pedal steel bends.
  - The other four: Mayfield’s tuning is an open chord, Jaco’s fretless neck, Iz’s 3 a.m. single take, and cents on the tuner here.

### Term cards (CT8)

- **No term is one sentence any more.** The 16 that were each gain the odd thing or the reason:
  > *Count-in:* The tempo lives in the gaps between the counts, so a rushed count-in makes a rushed song.
- **32 terms gain a sound.** Rhythm and harmony now have a sound on every card. Some examples:
  - *Metre* plays six clicks as 3/4 and then as 6/8.
  - *Ground* plays the folia.
  - *Open string* plays each instrument’s own open strings.
  - *Comping* plays offbeat jazz stabs.
- **Coverage by group:**
  - complete: rhythm 43/43, harmony 37/37, intervals 15/15;
  - one short: chords 34/35, pitch 17/18;
  - keys 7/8, melody 18/22.
- **Left silent on purpose:**
  - bends, slides, vibrato, muting, ghost notes and picking techniques, because the band’s voice can’t bend, slide or change touch, and a wrong sound would teach the wrong thing;
  - parts of the neck, notation and practice methods, which have no single sound.

### Long references: something to play at least every 300 words (CT4)

- **The gap now.** The longest stretch with nothing to play, hear or answer is under 300 words on all six pages (E01, E02, E03, E04, E06, E08). On E06 it was 776.
- **New questions, each with its answer one tap away:**
  - **E01 (Intervals):** the fret-counting trap, two spellings of one distance, and turning a fourth upside down.
  - **E02 (Scales and keys):** stopping on G against stopping on C, E minor’s leading tone, and G major’s relative and parallel minors.
  - **E04 (Rhythm and metre):** a dot against a tie.
  - **E06 (Articulation and muting):** an accent against a short note, a downstroke against an upstroke, and where palm muting keeps its pitch.
- **The band plays it:**
  - **E04:** the same chords changing once a bar, then twice.
  - **E08 (Chord progressions):** A minor’s two fifth chords (E minor against E major), and D minor against D7 before G, the secondary dominant. I checked in the app that the band reads these as Em/E and Dm/D7.

## Checks (throwaway copy of the current tree, replayed from scratch)

- **Build and tests.** Build check passes: 185 readings, 213 examples. Preservation 5/5. All six test suites pass. Every edit is confirmed live after the build. The replay of batches 3–6 matches the step-by-step rehearsal byte for byte.
- **Change scope.** The field diff shows only the changes listed here.
- **The four Fable song pages.** A corpus build reproduces the edited corpus file byte for byte, so the next corpus build won’t revert them.
- **Voice.** No voice errors in any new sentence. No new 3-word phrase repeats inside a path, except topic words like “a bass line”.

## Not checked yet

- How it reads aloud, and how the 32 new term sounds actually sound: they are written to the band’s note syntax and checked for timing, but nobody has listened yet.
- The redirect and the Find labels in the running app; I check both in the browser after the shared build.
