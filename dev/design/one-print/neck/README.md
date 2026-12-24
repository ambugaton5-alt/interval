# The whole neck at playing size

[Earlier night view after playing E](before.png) · [Current night view](dark-scale.png) · [Play E at night](dark-press.png) · [Daylight](light-scale.png) · [Play E in daylight](light-press.png)

The old **Show → Scale** label could conceal a saved triad exercise. On a six-string guitar in C major, that exercise replaced 49 scale pieces with outlines and drew 46 ties across the neck. Playing E added more rings and another key.

## Playing and studying

- **Scale** shows all 84 scale positions on frets 0–22. Twelve red squares locate C. Each tap sounds and lights one position without changing the diagram.
- **Show → Find matching notes** turns on the tap comparison. The double rule marks the same pitch. The dashed rules locate the same note name in other octaves.
- **Show → Triads** brings up the chord exercise. **Show → Octaves** adds the octave connections. These two guides are temporary. A deliberate pin can still carry them. Switching between a position and All clears them.
- Choose **Scale** to clear the note guides, or **Reset** to return to the plain neck.

## Motion and light

A mouse hover lifts the piece by 1.875 CSS pixels on screen. A press seats it 0.75 pixels below rest. The face, engraving, reflected window, light source and cast follow the same stop. A transposition moves matching pieces along their strings in 140–195 ms. Reduced motion still lands immediately.

The sheet uses elapsed time at display cadence. The first stroke advances on the next frame and settles by 128 ms. Withdrawal takes 96 ms. The grid stays still. Reversing a guide uses its visible density. One scratch canvas serves a changing sheet until it settles.

## Reproduce

The local desktop captures use a disposable 1440 × 810 Chrome window in High. The earlier build used a synthetic saved triad preference. The current test seeds both triads and octaves. The two presses are real input events with different capture times, so compare the diagram and the selected note rather than peak brightness.

- `node dev/tests/one_print_neck.cjs --save` checks the base diagram, actual hover and press, unchanged scene on audition, guide selection, All and Reset.
- `node dev/tests/marker_touch.cjs` and `--flat` check phone taps, matching pitches and the Jam view.
- `node dev/tests/marker_motion.cjs` checks the projected movement, touch and reduced motion.
- `node dev/tests/ink_motion.cjs` checks timed drawing, reversal, export and hidden answers in both print paths.
- `node dev/tests/one_print_jade.cjs --check-labels --check-edges` checks the selected box separately. The original uploaded mask remains at rest. The screenshot samples follow the moving face.

These are muted browser checks. They do not measure end-to-end instrument latency or frame pacing on a physical display.
