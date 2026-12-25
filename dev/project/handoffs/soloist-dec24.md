# A soloist, longer tunes and freer hands · 24 Dec 2026 · Claude, in the cloud · for `claude/band-dec22`

Owner, 24 Dec: “it's hard to judge without the full suite of instrument samples. Continue to research, advance, and improve the music brain and band overall”. Then: “If you can make it sounds good with existing samples now, it should sound better with the full set”. So only the playing changed. No recording, amp or mix setting did.

Comes in the same patch as `backing-tracks-dec24.md`. Nobody had listened when this was written.

## What is new

- `fluent/fluent.mjs`, `fluent.bin`: a small network that learned from 611 solos by people. `fluent/story.mjs`: what to say with it. Each phrase is tried 18 to 36 times in silence and the best one is played.
- `fluent/theme.mjs`: tunes of 4, 8, 12 or 16 bars. The hook is said, answered, said again higher and brought home. Before, it was the same two bars every four.
- `fluent/support.mjs`: the band follows the soloist. Kick, bass and rhythm guitar keep their notes.
- `soloist` in a song: `null`, `'trade'` or `'whole'`. Off by default. A choice on the practice page.
- `transport.mjs` `ponder`: the soloist thinks while the band plays, 3 ms at a time.

## What changed in the engine

- **Drummer** (`feel.mjs`, `LOOSE`): every hit varies in touch and time, by how much 342 real takes do. Before, 95% of the loudness of the rock hi-hat simply repeated by its place in the bar. People: 59%. Now: 60%.
- **Bass, keys, second guitar** (`HAND`): the same place in the bar was hit within 0.4 dB every time. Six real guitarists vary by 3.5 dB. Now 0.6 to 1.7.
- **The rhythm guitar's touch is untouched.** Through a distorted amp the same freedom could not be seen in the level anyway. `controls.strum` turns it on for a comparison.
- **Sections** (`level`): a breakdown is about 3 dB softer, before anyone leaves.

These four apply to every song, with or without a soloist. The first three don't touch styles marked `exact`.

## Where longer tunes play

In finished tracks, once `speakWith(fluent)` has been called. The live studio loads the soloist and leaves tunes as they were, because a tune is written in one go and would hold up the band. Decide after hearing them.

## Checked

- 79 tests: 7 new for the soloist, one new for the page.
- 59 styles, 3,518 solo notes with the scale kept: none outside it.
- Live: the solo is the one that was worked out, the next time round is another. The longest wait was 35 ms on two slow cloud cores.

## Not good enough yet

- **A judge still tells our solos from real ones 98% of the time.** Before, 99.8%. Each single difference is much smaller. What is left is mostly that ours end phrases on longer, safer notes. That is partly on purpose.
- **Jazz is the weakest.** Our lines sit on the triplets, and people's don't.
- Riffs for heavy styles were not touched.
- The levels of lead and tune were set by hand in the clips Owner got, because the guitars in the cloud are stand-ins. Measure them again on the PC.
- The clips were made just before a last round of tuning (fewer notes on the beat, some notes let go early).
