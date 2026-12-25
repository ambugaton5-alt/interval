# Claude's review of the lesson checks

24 December 2026. The reports are on `codex/lesson-check-1` and `codex/lesson-check-2`. I read every passage in its lesson before deciding. I found none of the 41 wrong, though I didn't rework the fretboard sums behind the ten I left alone.

**Changed, 29.** Report 1: B01, B01T (both), B05S, B05W, B07, B08, B08S, B11R, B13B, B14, B14B, B14L, B15. Report 2: 1, 3, 4, 6, 9, 10, 13, 16, 17, 18, 19, 20, 22, 23, 25.

Three were in what a player hears, not in the words:

- **B15.** Joined calls now last 16 beats each. The new page had it worse than the old one: it dropped the drums in six lessons and cut the last answer bar short. Both are fixed, and `figures.cjs` holds them.
- **E04.** The 6/8 bar played faster than the 3/4 bar it is compared with. Both now play at the same speed.
- **E34.** The low F sits on string 6 in the Canon and the descending four, so the bass walks as the lesson says.

**Left alone, 10.** True exceptions that would cost the reader more than they teach: B06 (an octave is not a new key), B12 (strings 1 and 2 alone keep E5 a power chord), and report 2's 7, 8, 11, 12, 14, 15, 21, 24.

**About the old app's cards, 2.** Report 2's 2 and 5 are drawn by `readtools.js`. The new page draws them its own way. Check them there on bass, ukulele and banjo.

# Parts 3 and 4

From `codex/lesson-check-3` and `codex/lesson-check-4`. I read each passage and its figure before deciding. None of the findings was wrong.

**Changed.** Part 3: all 22 findings. Part 4: bj00 (the last note), bs00, bs01 (the snare), bs03, bs04 (the held version), bs05 (all three), u05, u08, u10, u11, u11S (both), u13.

Four were in what a player does or hears:

- **N01.** Am to G is not one fixed hand. The middle finger comes down on string 3, and lifts again for Am.
- **N12.** The lesson said to find the G♯ by waiting for Am, which sounds twice in a row. It now says to listen for Dm.
- **N16.** The target notes were one a bar over chords that last two.
- **u05.** The strum on the “and” of 2 is written as an upstroke and was played as a downstroke. It now runs from string 1 to string 4, in all three tunings.

**Names on the neck.** Part 3 found figures that print A♭ where the lesson says G♯. The new page already had most of them right. It now spells an outside note the way the lesson's own sentence does, or as the chord needs it, and `figures.cjs` holds it. Eleven views changed.

**Left alone.** Part 4's six-string bass as a counterexample to “six strings means guitar” (bj00, u00), the 3-3-2 played as an endless roll (bj02), fifths on the outer strings (bs02), and lengths of 0.45 called half a beat (bs01, bs04, u01).

**Not done: ukulele in D or baritone.** Part 4 lists 20 places where a lesson keeps its C tuning names after the tuning is switched. All true. They matter only to someone who plays a ukulele in those tunings, so they wait until Owner says he does.
