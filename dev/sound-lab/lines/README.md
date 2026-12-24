# Sessions 08B · Same band, new leads

Play the minute-long comparison on the private Drive. The original comes first in each pair. All six cuts use the same four bars within each song and measure −20.8 LUFS before MP3 encoding.

| Song | Original | Revision | Listen for |
| --- | --- | --- | --- |
| Late Checkout | 0:00 | 0:12 | The guitar stops on F♯. The electric piano takes it up to G and falls to F. The guitar comes back on E. |
| Out of Frame | 0:25 | 0:34 | A repeated A kicks off the hook. G hangs over the change to C/E. The piano waits a sixteenth and comes in below the previous answer. |
| Parallax | 0:43 | 0:52 | A recorded bend leads up to G. Listen for the keyboard E becoming E♭ on guitar when C major turns minor. |

The full revision of each song is in the same folder. The [earlier study](../dialogue/README.md) and its phone charts still use the previous parts. These are offline listening tracks.

## Writing the lines

The old reply search favoured a fixed keyboard register. All 32 answers opened on beat one. In 21 of the 64 handoffs between instruments, the line jumped at least ten semitones. The old guitar had three slides across 253 attacks, and every note stopped inside its bar.

[The new melodies](songs.mjs) are written for these three songs. The guitar can carry a phrase through the old reply bar, hold over a change, rest, or hand a line across to the keyboard. The [guitar player](guitar.mjs) chooses one playable string for each connected group. It uses one strike per slur with short pitch transitions, longer slides into held notes, palm damping, finger attacks and three existing recorded bends. A bend's original string is unknown. Fast slurs approximate hammer-ons and pull-offs using movement within one recorded note.

[The keyboard](answer.mjs) has 20 written opportunities to answer, five starting on the downbeat. Each has a written rhythm, interval shape and a register to aim for. Given the notes heard by the entrance, the search chooses pitches using the last attack, direction of approach, current chord and the planned landing. It can pass between chord tones by step. A sustained note vetoes a turn and a new attack drops queued notes. The score input represents bends by their target pitches. There is no live pitch tracking.

In these renders the largest step across a handoff is five semitones. This is a check on these arrangements, never a rule against dramatic leaps. The new parts also change attack, sustain, delay and lead tone. The comparison cannot isolate the effect of any one change or establish a listener preference.

## Recreate and verify

Use the existing local instrument banks and FFmpeg environment from [Sessions 08](../dialogue/README.md). The reference needs its original band.json and Band.wav for each song. The 08B print refuses a changed reference. Run from the checkout root.

```text
node --test dev/sound-lab/lines/lines.test.mjs
node dev/sound-lab/lines/print.mjs prog soul pop
node dev/sound-lab/lines/compare.mjs
```

The [mix](mix.mjs) verifies each original 24-bit WAV checksum by rebuilding it before replacing the foreground. It checks the drum, bass, rhythm guitar where present, and accompanying keyboard samples again after mixing. Their faders, room level and master gain stay fixed. The shared room receives the new leads and peak processing still sees the full mix. The [comparison](compare.mjs) applies whole-excerpt loudness matching and identical fades within each pair. Ignored outputs live under `dev/sound-lab/out/08/lines/`. Retain the [source credits](../tidal/credits.mjs).

Next, try the same approach on an unfamiliar progression with no hand-written answer shapes. Compare the result with a composed lead, checking motif recognition and phrase endings by ear along with register, space and timing.
