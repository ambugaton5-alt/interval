# Interval Exposure · Windows trial

[Open Exposure](../../../../../../../prototypes/Interval%20Exposure/) with High graphics. The earlier Studio and Live packages are independent. Sessions are temporary. Keep the executable, Open Jam shortcut and app folder together.

## Visual checks

- On Neck, press E at fret 9 on the G string. Compare [day](evidence/neutral/light-held.png) and [night](evidence/neutral/dark-held.png). A neutral insert illuminates the inscription and casts near-white light. Night retains the ambient warmth of the paper.
- In Intervals choose Show → Everywhere. Compare the blue E and red C [at rest](evidence/print/diagonal.png) and [during a press](evidence/print/sounding.png). Both the [diagonal and horizontal lines](evidence/print/print.json) passed the continuity check.
- On a single position or the lesson “A chord grows into a scale”, compare [Auto](evidence/source/source-auto.png) and [Off](evidence/source/source-off.png) under Look & display. The high right source gives a second reflection and projects the shadow down and left. Alt+L reverses only the room window. Alt+G switches between gloss and satin.
- [Playing Jam](evidence/spot/jam-playing.png) keeps its room light. Colour reaches neighbouring pieces without triggering them. The [press check](evidence/light/lights.json) isolates one source at a time.

## Optical path

[The field bake](overhead.cjs) uses perpendicular primary rays, 256 samples per view, the full ceramic profile, cleaner pigment and a separate clear coat. It stores coverage separately from the encoded radiance and leaves additional headroom at night. The projection remains perpendicular as pieces lift. The board retains the Studio fibre texture and print pass.

[The runtime model](optics.cjs) keeps the studio window and study light separate. The latter has a finite aperture and four visibility samples. Its light is added after the ambient shadow pass. The same source reflects from normals reconstructed from the traced crown and bevel. Note light uses diffused transmission, a refracted foot response and a multiscale lens response in linear light. It has no luminous perimeter stroke. The optical fields are precomputed approximations. Playback does not restart a path tracer on movement.

## Verification

[Neutral check](evidence/neutral/neutral.json) measures the paper between 1.13 and 1.5 marker radii. The held daytime E produced average RGB 244, 243, 242 and the night E produced 127, 124, 121. [Study check](evidence/source/source.json) measured a brighter shoulder facing the source on both test notes and a cast shadow on the opposite side. [Settings check](evidence/spot/spot.json) exercised five cues, contrast, hidden questions, reveal and real Calliper selections. The first run of that test expected the old upper-left source. It now checks the correct side for each renderer.

[The main check](evidence/report.json) found zero horizontal and vertical drift on hover and press, zero repeat or release difference and no missing boards in Jam. [The ultrawide check](evidence/wide.json) verified F and F minor note events. [The material check](evidence/marker/markers.json) covers ten app views.

On one [cold run](evidence/cold.json) in standalone muted headless Chrome on the RTX 4080 at 3440 × 1440 the finished board appeared at 991 ms. The first press registered light at 79 ms. The sweep recorded 22 of 23 targets. Sustained Jam callback intervals were 10.3 ms at p95 and 15.8 ms maximum. First use can still stall. These checks measure browser state and screenshots. They do not measure monitor latency or assess sound.

## Rebuild and test

Use the Studio and Live prerequisites. From this directory, run the following with the Node dependencies on the module path.

```text
node overhead.cjs
node build.cjs --scratch
node ../../../check.cjs --exposure --record
node ../../../check.cjs --exposure --wide --record
node source-check.cjs evidence/source
node neutral-check.cjs evidence/neutral
```

The Exposure checks default to the installed prototype. Set INTERVAL_STUDIO_DIR to the absolute Exposure package directory for scratch builds and for the shared Studio checks and benchmark.

```text
node ../spot-check.cjs evidence/spot
node ../marker-check.cjs evidence/marker
node ../light-check.cjs evidence/light
node ../print-check.cjs evidence/print
node ../../bench.cjs --studio evidence/cold.json
```

A normal rebuild uses the current app sources. The delivered package froze the Studio music baseline in the disposable build tree while separate track edits were underway. Both embedded playback scripts were verified byte-for-byte against Studio. All 277 packaged app hashes and the launcher were verified. No live player data, production page or music sources were modified.
