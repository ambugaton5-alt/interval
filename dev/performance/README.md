# Guitar performance studies

The app does not load these drafts. The same plan supplies the transport’s existing plan callback and an offline event list. The clock rounds each boundary from the start of the piece, including at 44.1 kHz. A seed controls small timing and strength differences. Whole strokes share a velocity layer. Each string has its own release time.

## Play the acoustic draft

[Study 1](../project/research/study-1-acoustic.md) lasts twelve bars at 76 bpm. Listen for the shift from picking to strumming at 12.63 seconds. At 28.42 seconds the inner A falls to A♭. The three other strings are left alone to decay. The bass walks up A–B–C on the return.

From the checkout root, run `node dev/tests/performance.mjs` for the score and queue checks. Run `node dev/tools/build_node.mjs check` and then `node dev/performance/render.mjs` with Chrome and Playwright available to reproduce the audio. It uses the local Studio acoustic HD bank and recorded room in a disposable profile. Each render creates a fresh ignored directory under dev/project/audit/rig-listening.

- **study.wav** plays one pass with a closing C and six seconds for the tail.
- **loop.wav** is a complete middle pass with the previous chord and room already sounding. Use a gapless player to repeat the file.
- **evidence.json** records the plans, source zone assignments and output measurements. The WAVs use the same gain for headroom.

The HD map has one take per dynamic at these positions. Strength, timing, pick contact and string releases can change while the underlying recording repeats. Exact position coverage is separate from take variety. The Standard map does not have the same coverage.

### Revision after the first listening pass

Chris heard digital artifacts while picking and described the strumming as muddy and robotic. The initial local render is preserved in acoustic-i1ZfoR. The new score keeps the opening melody, A to A♭ turn, 44 picked notes and 27 strums. The middle phrase uses 5, 6, 7 and 5 brushes with different syncopations, accents and string groups. Short bass notes clear space for the replies. The four bars break earlier at the end to let the F settle.

The repeated inner notes alternate through two recorded dynamics at the same position. Separate contact and release events let the hand touch the strings before a new stroke. A temporary copy of the B and high E recordings softens upper harmonics during the attack and returns to the original signal by 150 ms. The isolated worklet removes the hidden solo pan. The channel EQ, room and master are unchanged. Playback gain is capped at the first study’s gain so lighter strums do not boost the entire file.

## Limits and next steps

The test runs the real transport scheduling methods against a simulated clock. The render uses the Studio exporter directly. This checks event agreement, not device latency or audible realism. The extra eight-bar sketch tests a written answer over the same chart.

[Study 5](../project/research/study-5-heavy-riff.md) has an independent score lane for each guitar. Only one source bank is present. The planner reports the missing second performance and rejects a copy of the first. Do not feed the heavy score straight to the current worklet, whose chug selector still substitutes adjacent frets. A second bank and an explicit source selector in the dry voice are needed before the full heavy render.
