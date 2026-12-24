# Jam · Room for the player

16 December 2026 · 20.6f · Local trial

Tap the current Jam title and choose **Whole tracks**. **Lead** leaves the rhythm guitar and bass in the arrangement. The player supplies the melody, from the first entrance through the final return. **Rhythm guitar** and **Bass** each remove the corresponding instrument, including the second rhythm guitar when present. Switching roles during an audition starts the new part selection at the beginning of the preview.

## Two long entrances

| Piece | First idea | Longer solo |
| --- | --- | --- |
| ’80s Bay Area Thrash · E minor · 176 bpm | Hold E through the gallop. At 0:16 the snare drops to beat three. Keep the same slow phrase across that change. | At 0:49, play across 16 bars of open eighths. Emphasise E, G and B, then try A over D. The second long pass starts near 1:33. |
| Heavy Riff Metal (Djent Pocket) · B Phrygian · 120 bpm | Count the four cymbal beats over the guitar accents. Let B ring. At 0:20 the rhythm thins. Slide from B to C as the bass moves up, then return. | At 1:10, start another phrase above a 16-bar pedal section. Leave a note hanging across the band stop at 1:42. |

The [gallop and reverse gallop lesson](https://www.guitarworld.com/lessons/techniques/gallop-guitar) informed the order of long and short strokes. The [Djent brief](../../project/library/research/djent.md) informed the contrast between the regular cymbal and displaced kicks. Each score has its own bass rhythm and rhythm guitar part. Thrash keeps the pick moving over a sparser kick. Djent follows the actual kick lane under beat edits. The B chart retains the 20.6e main riff. The C natural stays available to the lead across the chorus and the quieter passages. The previous keyboard C sharp and the automated power chord variation are gone from that passage.

## Five beginner pieces

[The scores](../strings-modes/modes.mjs) and their original [mode study](../strings-modes/README.md) share two home notes. [Learn Jazz Standards on accompanying a soloist](https://www.learnjazzstandards.com/blog/learning-jazz/jazz-advice/4-tips-great-jazz-accompanist/) informed the use of space. The voicings, limits, rhythms and example melodies here are design choices for these songs.

* **Porch Light.** In D major, dip to C♯ over A and slide back to D. The refrain now has eight piano attacks in eight bars. Fingerpicking continues through the gaps.
* **County Line.** Move down from D to C. The electric piano comes in between the strums on the climb. The guitar sits out the open verse.
* **Kite String.** Try A, G♯, A over D, E/D, D. The second lift has twelve soft strums across eight bars.
* **Long Shadows.** Try the open B string and fret one over Em and Am. The snare plays softly on beat three of the answer.
* **Green Line.** This time, try fret two over A. The electric piano and clipped guitar leave one another space on both replies.

The keyboard in these written accompaniments sits from D3 to F4. Other arrangements retain the previous register choice. Written comping uses D for a longer chord, U for a light chord and C for a short stab. Heavy rhythm grids use P for a muted pick and A for an open chord. Unsupported grids fall back to the style. No new lead instrument, microphone access or playback dependency is required. The existing 64 other records and all seven prior saved chart copies produced identical complete event lists to the control at the same seed.

## Listening and checks

The first four test files have the previous backing with a test melody at 0:00, the new backing with that identical melody at 0:11 and the new backing by itself at 0:22. Each 10.5-second excerpt was level matched to −22 LUFS after decoding. The temporary test player uses the app’s [Guitar-TECHS](https://zenodo.org/records/14963133) single notes and vibrato, retuned and amplified. See [listen.mjs](listen.mjs). The files include author and licence credits. The compositions and exposed lead examples are original. The thrash comparison changes the underlying harmony and drum part. It illustrates a rewrite, so it cannot establish a difference in tone alone. The two complete heavy exports carry no lead and have a common 2 dB trim for encoding headroom.

Run from the checkout root with the local Node, Playwright, Chrome, esbuild and FFmpeg setup. Only run the two score writers when refreshing the source records. Use the normal shared build procedure afterwards.

```text
node dev/sound-lab/strings-modes/modes.mjs
node dev/sound-lab/lead-space/heavy.mjs
node dev/sound-lab/lead-space/check.mjs
node --test dev/tests/lead_space.mjs dev/tests/modal_jams.mjs dev/tests/heavy_playing.mjs
node --test dev/sound-lab/lead-space/roles.cjs dev/sound-lab/lead-space/narrow.cjs
node --test dev/tests/track_flow.cjs
node dev/project/library/check.mjs heavy-riff-pocket thrash-80s porch-light county-line kite-string long-shadows green-line
```

Use `node dev/sound-lab/heavy-jam/capture.cjs ROOT LABEL ID band,live "" studio SECTION` for excerpts. With 20.6e and label priorF use porch-light 2, green-line 3, thrash 1 and djent 8. With 20.6f and label leadF use the same except thrash 2. Add county-line 2, kite-string 4 and long-shadows 2. Run listen.mjs. For complete performances use label playF, band, studio and comma-separated sections 0 through 9 for thrash and 0 through 12 for djent. Run full.mjs. Output stays under the ignored sound-lab out/heavy-jam folder.

Automated checks cover the 84 song and tonic combinations, both tempo limits for the half-time change, instrument takeovers and keyboard placement. Browser checks cover 320, 390 and 1366 widths, and the seven audition event lists match their printed scores. Timing, tone and room for a real player still need musician review on physical equipment.
