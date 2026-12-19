# Signal Chain

14 December 2026 · [Sessions 06](../../project/AUDIO_REBUILD.md) · [Copper Line, Take 2](../heavy/README.md)

**Play the same hands through two chains.** Download `Interval-Signal-Chain.html` or open the local copy in `dev/sound-lab/out/06/voices/` in desktop Chrome. Press Play, then Lock phrase. Switch between Velvet and Skylight during the sustained D. Select Below Zero and compare the first three low strokes on Ironwood and Fault Line. Dry takes you back to the direct performance at matched level. Unlock to follow each setting’s own part.

Drive changes the level into the amp or pedal, with partial compensation on the return. Tone tilts the treble. Space sets the room. Mix changes modulation or repeats. Level is a shared listening control and starts at 78%. Drag a dial or use the sliders. Each chain remembers its settings until you close the file. Restore preset keeps the listening level.

## The 24-bit reel and phone copy

The same four-bar part repeats at each setting in a group. The reel leaves two seconds after each phrase for the room and repeats. Cue times are rounded to a tenth of a second.

| Start | Setting | Part | Listen for |
| --- | --- | --- | --- |
| 0:00.0 | Velvet | Last Table | Soft pick, rolled-off treble and a top line over the inner voices |
| 0:13.7 | Skylight | Last Table | Two slowly moving chorus taps opening out the same chords |
| 0:27.4 | Cut Glass | Cut Loose | Low palm notes and short, bright replies |
| 0:38.0 | Copper | Cut Loose | The stronger of two E9 upstrokes breaking up |
| 0:48.6 | Low Sun | Cut Loose | Soft drive and a tremolo moving in eighths |
| 0:59.1 | Breaker | Cut Loose | A harder asymmetric drive with a fast release |
| 1:09.7 | Afterglow | Long Way Up | F bending up to G, dotted echoes and a long hall |
| 1:22.6 | Long Burn | Long Way Up | Two gain stages and a darker return under the vibrato |
| 1:35.5 | Ironwood | Below Zero | A wide double, rounded low mids and lingering palm resonance |
| 1:46.1 | Fault Line | Below Zero | A tight pick, short rests and a parallel path for the low F♯ |

**Listen in the band.** `Interval-Fault-Line.mp3` isolates the guitars. `Interval-Below-Zero.mp3` plays the same take with 27 fingered bass notes and 69 kit hits. The bass holds through some of the guitar stops. The kick follows the low accents, the snare opens into half time in the third bar and a tom fill leads to the last three punches. Listen for the last F♯ under the ringing guitars. The [rhythm parts](backing.mjs) use local Black And Blue finger bass recordings at each root and DRSKit close mics. Both send into the same studio room. The band mix is separate from the guitar player.

## What is recorded

[Three parts](music.mjs) use 120 contacts from the local Guitar-TECHS Player 1 Ibanez PF300 bridge pickup. Ringing notes, palm notes and two vibratos have recorded string and fret positions. The recorded F4 bend rises 1.92 semitones. Its B-string fingering is a suggestion because the source labels pitch only. The jazz setting softens the bridge attack and shapes its bandwidth. A neck pickup would need separate recordings.

[Below Zero](range.mjs) uses standard eight-string tuning at 112 bpm. Two picking plans have 51 string contacts apiece with different timing and emphasis. The source is the local FreePats FSBS Electric bridge recording. The two parts have disjoint takes, including four takes per side at C2. F♯1 is six semitones below the lowest recording. Retuning, a moving filter, damping and hand releases simulate the low string and palm. Pick variation, string tension, fret noise and the decay under a real palm still need a native eight-string reference.

The [compiler](compile.mjs) assembles 48 kHz dry parts and a separate control signal for each picking hand. The player contains the performances, shaped room responses, captures, processor and credits. The raw banks, source hashes and note ledger stay local. Neither the new player nor the reel uses the EG-IPT trial.

## What runs live

[Ten settings](chains.mjs) use two [RiffSmith amp and cabinet captures](../amplified/CAPTURES.md) at size 0.49. Each side has its own processor. All strings on one guitar drive it together. [The graph](signal.mjs) runs the pedal curves with 4× oversampling. Fault Line splits off the lows before its boost and blends back a filtered, saturated low band around the capture. Both bands follow the same hand. The studio and hall are shaped four-channel OpenAIR responses. The same network runs in the listening file and offline matches.

The [player](desk.mjs) switches chains at the current phrase position, fading the new return in and the old one out. Switching starts a fresh amp and effects history. A 25 ms taper closes only the looped direct signal. Room, amp and echo state continue across the repeat. Loop off plays the full release. The five controls run live over fixed music. There is no microphone input, editable score or saved preset store.

## Evidence and open work

- [Calibration](render.mjs) measures each setting on every phrase. All 40 outputs landed within 0.049 LU of −22 LUFS at unity monitoring. The largest loss in dual mono was 1.55 LU. Matching applies to the initial settings. User edits can change level.
- [Checks](audit.mjs) cover the source ledger, take separation, loop ends, all ten 24-bit prints and sixteen additional browser renders. On one chain per part, dry and default stayed within 0.12 LU of −22. With all four sound controls high or low, the highest true peak was −4.14 dBTP at unity Level.
- In Cut Loose, compare beats 9.5 and 10 from zero. The first 90 ms of the stronger E9 upstroke gained 1.21–1.53 dB across the four rhythm sounds. At beat 13.7 every setting fell below −65 dBFS RMS over 90 ms.
- In Below Zero, compare beats 1.25 and 1.5. The second pick rose 2.18 dB on Ironwood and 2.27 dB on Fault Line over 40 ms. At 90 ms the changes were −0.95 and +2.64 dB. Recheck Ironwood’s resonant tail against a recorded mute.
- The stereo reel runs 116.661 s at −22.03 LUFS, −7.49 dBTP and −0.58 LU in dual mono. [Offline Chrome 158](check.mjs) passed all ten settings on one locked phrase, all four parts, controls, zero, stop, cancellation, restart, repeat and natural end across 320 touch and 1366 desktop tests. Layout checked at eight widths. The browser was muted.
- The band mix measures −21.00 LUFS, −5.31 dBTP and −0.69 LU in dual mono. All four 256 kbps phone copies decoded to exact lengths with per-channel correlation above 0.9994. The guitar-only reel, the two isolated endpoints and Below Zero with the band are in Chris’s private folder along with the 24-bit reel and standalone player.
- Reviewed downmixed listening excerpts of all four inputs, ten settings, reel transitions, isolated bass and drums, and the band with and without a 190 Hz low cut. Physical stereo, headphones, phone playback, sustained load, playing response, comparison with Neural DSP and Chris’s assessment remain open.

## Reproduce

Use the existing local instruments, rooms, rig, Chrome and Playwright. The band print also needs the local [06 kit bank](../amplified/README.md#reproduce) at `dev/sound-lab/out/06/bank.json`. Make FFmpeg 7.1 available on PATH or set FFMPEG to its executable. Run from the checkout root. No recording transfer is needed. All generated files go under ignored `dev/sound-lab/out/06/voices/`.

```sh
node --test dev/sound-lab/voices/*.test.mjs
node dev/sound-lab/voices/compile.mjs
node dev/sound-lab/voices/render.mjs --calibrate
node dev/sound-lab/voices/audit.mjs
node dev/sound-lab/voices/check.mjs
node dev/sound-lab/voices/mix.mjs
node dev/sound-lab/voices/phone.mjs
```

Use `--solo` on the last two commands to make just the guitar reel and individual endpoints. The [phone encoder](phone.mjs) keeps the credits, checks both channels against the 24-bit WAV after decoding, and measures level, true peak and mono compatibility. See [credits](package.mjs) and the licence text inside the player.
