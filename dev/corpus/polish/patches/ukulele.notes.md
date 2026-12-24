# Ukulele and baritone ukulele paths: polish notes

Patch: `dev/corpus/polish/patches/ukulele.json`. Dry run: `77 ok, 0 refused, 1 with a dropped number to read. 77 edits in 20 readings.`
The one dropped-number note is u06 block 0: the old opening named “the 3-3-2”, and the new opening picks up u11 instead (see “Path order” below).

## What changed, per reading

- **u00** (4 strings): opening now sets a listening question on the first figure (do the four strings climb, or does one break ranks?), block 8 answers it with the high-G fact the text already had; a reason for the light fretting hand; the close loses “we”.
- **u01** (4): opening loses “we” and sets the dare (same tune twice, only the endings differ); a guess before the short version and a reason for easing the finger; E to F is played before “semitone” is named; a reason on the buzz fix.
- **u02** (1): a guess placed before **Without the rest**. Already in voice; most of its other strings cannot be patched (see limits).
- **u03** (3): a guess at how many notes are in C before the count; a reason on the fret-wire fix.
- **u04** (3): “we’ll” removed; a question (when does the index finger set off?) before the paragraph that answers it; F to C now says why it is bigger (no anchor).
- **u05** (5): opening no longer claims what the player will hear; a because and a question before the 3-3-2 is counted; one smile at theory’s naming; “where the rhythm says” reworded; close now points at u11.
- **u11** (5): opening picks up u05 instead of u10; “we’ll” removed and the one smile added (three fingers “counts as a crowd”); a look-at-your-hand question on F to G with its reason; “thirty seconds a day beats an hour a week” replaced by a reason; close now points at u06.
- **u06** (6): opening picks up u11 and loses “we”; an ear question on the two steps; one smile at the two names for each step; the backwards closing quote mark in block 11 fixed; two hype lines (“the most useful trick”, “more than any amount of reading”) replaced with reasons.
- **u07** (4): a question before the gap pattern; the two half steps named as the lopsided part; a reason for crossing strings; one smile (the carol “opens by walking downstairs”).
- **u08** (2): block 1 no longer gives the answer and the terms away before the sound; it asks for a guess. “you hear” becomes “people hear”, plus one dry line.
- **u09** (3): the two-As question is asked before the figure answers it; one dry aside; a warmer close.
- **u10** (7): two claims turned into tests or questions (the rest, the two endings); one smile on “That’s a composition”; a reason on the snag; block 12 and the close re-threaded for the live path order.
- **u12** (4): opening picks up u10; a guess before the G ending; “from last time” removed from the transfer task; the close no longer says the path is over, because u13 follows.
- **u13** (3): a question on the first tool and on the campanella figure; one smile at the word FDCAG. Otherwise left alone, it reads as recently reviewed.
- **ub00** (5): the odd-one-out point and one smile in the opening; an ear question answered by the re-entrant line; a reason for tuning up; “top two strings” becomes “two thinnest strings”.
- **ub01** (4): reasons on fret placement and muting; a guess before the short version; the shark line made conditional; a fuller close.
- **ub02** (4): opening picks up ub01; a guess before the note count; the dull-string snag made conditional with its reason.
- **ub03** (3): an ear question on the verse; “D wants to arrive late” reworded; “half the songs on the radio” softened.
- **ub04** (4): an ear question on the missing downstroke and one smile; reasons for leaving early and for the light strum; a fuller close.
- **ub05** (3): opening picks up ub04; a guess before the A ending; one smile.

## Path order: threads re-pointed (please check this is wanted)

The live path is u00 u01 u02 u03 u04 u05 **u11** u06 u07 u08 u09 u10 u12 u13, but the text was threaded for u05 → u06 and u10 → u11 → u12. I re-pointed these so each close and opening matches the live order:

- u05 block 19 (close) now promises G and the four-chord loop; u11 block 0 picks up C, Am, F and the between-the-beats strum.
- u11 block 27 (close) now promises intervals; u06 block 0 picks up the four chords.
- u10 block 12 said the loop is one “you’ll learn properly soon”; it is now “the four-chord loop you already know”. u10 block 21 (close) now promises improvising.
- u12 block 0 picks up the tune from u10; u12 block 20 no longer says the loop was “from last time”; u12 block 22 says one lesson is left.

If the path order is going to change back, these eight strings should be reverted.

## Could not fix under the limits

- **u02, most strings are shared with guitar B02.** Blocks 0, 1, 5.0, 6, 8, 9, 14.0, 14.1 and 15 appear twice in `corpus.json`, so the checker refuses them. I moved the one question to block 10. To give u02 a reason on block 6 (why listen first) or any other change in those blocks, the patch tool needs to tell the two readings apart, or B02 and u02 need to be edited together.
- **ub02 block 0, a fact looks wrong:** “a three-finger <strong>C</strong>”. The table at block 6 and the frets 2–0–1–0 in block 7 give two fingers (middle and index). I kept the phrase. I would change it to “a two-finger C”.
- **u04 block 11, a count looks loose:** “Three chords and two fingers”. Am uses the middle finger, F adds the index, and C uses the ring finger, so the loop uses three fingers, never more than two at once. I would write “never more than two fingers down”.
- **u13 block 3:** “Each is also an open chord you already know”. The table’s families include open A (2 1 0 0) and open D (2 2 2 0), which this path has not taught (it teaches C, Am, F and G). I would write “Each is also an open chord, moved up the neck until it sounds C”.
- **u08 block 16 and u09 block 7:** both say Twinkle is from “your first lesson”. It is in u01, the second reading on the path after u00. I would say “the Twinkle you started with”.
- **ub00 block 15:** “the open first string” breaks the one-name rule (string 1). The checker refuses “string 1” as a new place, so it stays.
- **ub00 block 0:** “the biggest ukulele” leaves out bass ukuleles. Harmless, but “the biggest of the four usual sizes” would be exact.
- **u00, first sound is late for a phone screen.** The figure is block 1, but the first thing the player is asked to do with a string is block 9. The new opening sends the player to the figure at once; a short `[[tool tuner]]` nearer the top would do the same for tuning.
- **u01 block 1** still tells the point of the lesson (“the end is the half beginners forget”) before the first figure. Blocks cannot be reordered; I would put the figure above it.
- **u06 block 1 and u07 block 1** name the term (interval, major scale) before the first sound. The order is fixed by the block layout; I would move each figure up one block.
- **u06 block 7:** “It’s why there are only twelve note names” is loose (the octave is why names repeat; twelve is a separate matter). I would cut it to “It’s why the note names repeat.”
- **u10 blocks 12 and 13** now say nearly the same thing twice (a figure variant and the band, both on the same loop). One of them could go.
- **u12 block 17.0 and ub05 block 14.0** are the same snag in almost the same words, as are u12 and ub05 as a whole, and u01 and ub01. That is by design for two paths, but a player who does both will notice.
- **ub03:** no figure or tool for the Em to D change itself, and the takeaway (block 13) says to “look for what the next chord shares with this one” when Em and D share no note and no finger. I would change the takeaway to “Leave beat 4 for the change, so the next chord is never rushed.”
- **ub02 block 10 and blocks 14 to 15** ask and answer the same thing (which string keeps its note). I left block 10 telling and the transfer task asking.
- **ub path openings:** ub03 and ub04 do not pick up the previous lesson’s thread in their first line. Both openings are strong as they are, so I left them.
