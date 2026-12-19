# Jam on one sheet

15 December 2026 · [Open the live layout study](index.html) · [Phone comparison](output/pdf/Jam.pdf) · [Design guide](../GUIDE.md) · [Current roadmap](../../project/ROADMAP.md)

**Review outcome · 15 December.** Chris selected lapis home, vermilion root and jade colour note. The [current design guide](../GUIDE.md) supersedes the palette choice and four-across mobile layout shown in these archived comparisons. The next phone view retains all chord names and enlarges Now and Next. The study remains a reference for the paper and token finish.

**A focused Play view.** Keep the book open across the screen. The heading, chord diagrams, key, fretboard and transport share one piece of stock. A thin barline separates measures. A heavier rule locates the current chord. The paper continues behind the grip and through the neck. Only the fretted notes and selected tones sit above it. One stroke weight family describes the strings in both orientations.

## Try the progression

Start with F in C major. Pick Lapis or Jade to compare home inks. Try the moon for night. Choose G, Am and C. The key stays C, the red root moves with the harmony and the fingers change in the printed charts. The open diamonds above G and Am mark open strings. In the diagrams a number is a finger, the line beneath gives the degree, and repeated 1 in F is the index finger across two strings. On the neck each letter is the sounding pitch at that location.

- **Local HTML.** The four bars, previous and next, silent beat preview, speed, scale outlines, room and palette work independently of Interval. No microphone, audio, saved preference or application route is involved. The palette button is a review control. Short landscape dedicates its left side to the grips and transport. Pick the palette and room in portrait before rotating.
- **Phone PDF.** Pages 1–4 show the same F with lapis and jade, day then night. Pages 5–16 repeat the test for C, G and Am. Pages 17–20 show desktop F. In a link-aware reader tap the swatch, moon, sun or chord. The wordmark moves between the phone and desktop F views. On the phone the arrows and play symbol step between stills. Speed and the scale switch are illustrated. Scrolling works independently of link support.

## What the eye should follow

| Role | Lapis proof | Jade proof | When the colour is hard to distinguish |
|---|---|---|---|
| Current chord root | Vermilion | Vermilion | Diamond, letter and named root |
| Key home | Lapis | Jade | Square, hollow when outside the chord |
| Ordinary chord member | Graphite or ivory | Same | Filled circle |
| Available scale member | Printed ink | Same | Open circle |
| Distinguishing note in a separate comparison | Jade | Lapis | Hexagon, omitted in this triad exercise |

When root and home coincide, use one diamond with a short home-colour stroke. On the first C, name both roles in the key. A chord without a declared key gets no invented home. Preserve the distinction between outside the current chord and open above the nut. The first is a scale relationship. The second is a fingering.

Lapis is the selected home colour. It makes the stable key easy to follow beside the moving warm root. The alternate keeps the earlier cobalt for the hexagon. Use the same ink names for the two scales of diagram. Aim for a fine lit edge, short contact shadow, even centre and solid lettering. The phone figure uses up to 32 CSS px on the neck, limited to 66% of the string step. Grip faces size to their grid. Make the whole chord the control. Keep the existing large-chart option in the application.

## Migration after review

1. Preserve the real grip, chord and timing logic in `08-jam-boot.js`. Replace the raised bar backplates in `58-iv-jam-v2.css` for the approved view. Keep whole-bar targets, active beat, explicit keyboard focus and the scroll owner. Do not copy the four-bar fixture into the player.
2. Separate home and root variables in `dev/src/folio/folio.css`, including open contours, degree letters, miniature charts, legends and exports. Give `56-iv-marks.js` and each renderer the same semantic roles. Keep existing two-set comparison rules explicit.
3. Reconcile the fixed paints in Opal profile and crown. Bind the diagram and neck to the same paper and light coordinates. Remove individual plate cutouts. Preserve tone, mute, inversion and open-string identities. Verify centre contrast at rest and at peak attack on both quality levels and on the fallback path.
4. Revise the equal-paint assumptions in `dev/tests/marker_palette.cjs` alongside the actual migration. Check the square and diamond separately across the application. Test motion, holds, lamp exposure, octave marks, open roots, a full barre, accidentals, large diagrams, 200% zoom, orientation, instrument changes, left-handed reading, offline export and the active Jam route budget. Retire the former paint only after all consumers agree.

## Evidence and reproduction

The CLI verified standard guitar shapes x32010, 320003, x02210 and xx3211. The check uses independent expected pitch and degree sequences, tests the combined role, looks for overlap and runs the controls. Chrome passed four chords × two palettes × two rooms × ten viewport sizes, including 320 × 600, 808 × 325 and a twelve-fret desktop. The flat swatch minima across the project's normal and three colour-vision simulations were 4.54 for letters and 3.62 for outlines. These are design checks against nominal flat stock. The actual lit renderer, physical phone and playing-distance legibility still need review.

Run from the checkout root with Node, Playwright, Chrome, Python, reportlab and pypdf. Pass an existing disposable folder for the captures. Without a folder the first command checks only. The last command also needs the fonts listed in its source.

```text
node dev/design/jam-paper/check.cjs <temporary-folder>
python dev/design/jam-paper/proof.py.txt <temporary-folder>
python dev/project/direction/print.py.txt
```

The [earlier capture](../one-print/charts/light/refined/jam-night.png) documents the previous layout. This study is independent of application builds and publication.
