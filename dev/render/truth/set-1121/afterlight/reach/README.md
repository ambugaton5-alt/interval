# Alternate instruments and screens

[Compact trial results](compact/report.json) from desktop Chrome, 1366 × 768 CSS px, night, High visual quality, reduced motion and a disposable profile. The [probe](../reach.cjs) uses the same candidate switches and opening chord as the Jam comparison. Changing tuning runs through the app context. Each row counts marks over the whole board, including those beyond the viewport.

| Jam instrument | Marks drawn and serialized |
| --- | ---: |
| [Guitar](compact/standard.png) | 16 |
| [Seven-string guitar](compact/sevenString.png) | 56 |
| [Eight-string guitar](compact/eightString.png) | 63 |
| [Four-string bass](compact/bassStandard.png) | 32 |
| [Five-string bass](compact/bass5.png) | 40 |
| [Six-string bass](compact/bass6.png) | 48 |
| [High-G ukulele](compact/ukuleleHighG.png) | 8 |
| [Open-G banjo](compact/banjoOpenG.png) | 37 |

For each raw `board.toSVG()` diagram, the test parses the XML, compares note IDs and label text against the live board in order and counts the vector shapes. It checks that no canvas or embedded image is required. All three generated positions below the banjo drone's fifth-fret start are excluded from both outputs. This covers the diagram data. The download interface, print styling and PDF output still need separate checks.

The [Shapes view](compact/shapes.png) uses red square homes and warm pale scale circles. Its legend reads “C, home” and “Scale note”. Jam has a different vocabulary with jade diamond roots, ivory chord tones and smoked scale notes. This distinction warrants player review. The [Library lesson](compact/lesson.png) shows all six open strings. [Note Finder](compact/finder.png) opens with the answer concealed. [Stand](compact/stand.png) is the opening screen from this profile and date, so the evidence applies to that card only.

Run `node dev/render/truth/set-1121/afterlight/reach.cjs BUILD NEW_DIRECTORY` from the checkout root with a disposable trial build and a fresh output path. The report includes source and screenshot hashes. The probe uses a new query value per host to avoid retaining the previous route's boards. An earlier blank-page transition triggered the profile initializer on a page without storage access.
