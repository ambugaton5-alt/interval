# High detail on the B string

Chrome 158.0.8127.109, headless with software rendering, 1366 × 768 at DPR 1. Each row starts in a separate disposable context at `#/fretboard/shapes?box=all`. The quality switch waits for the actual backing layer to go from 2334 to 1167 and back to 2334 px. C at fret 1 is centred at (237, 232). D♭ and C♯ at fret 2 are at (303, 232). The C pairs are full frames. Accidentals and the tap are unscaled 130 × 110 crops.

| Theme | Marker | Cold High | Standard → High | Live tap |
| --- | --- | --- | --- | --- |
| Day | C | [11 × 11](light-C-cold.png) | [11 × 11](light-C-warm.png) | [11 × 12](light-C-attack.png) |
| Night | C | [11 × 11](dark-C-cold.png) | [11 × 11](dark-C-warm.png) | [11 × 12](dark-C-attack.png) |
| Day | D♭ | [13 × 10](light-Db-cold.png) | [13 × 10](light-Db-warm.png) | |
| Night | D♭ | [13 × 9](dark-Db-cold.png) | [13 × 9](dark-Db-warm.png) | |
| Day | C♯ | [15 × 10](light-Cs-cold.png) | [15 × 10](light-Cs-warm.png) | |
| Night | C♯ | [15 × 10](dark-Cs-cold.png) | [15 × 10](dark-Cs-warm.png) | |

The test counts the bounds of pale pixels inside the 27 px red face. It checks both dimensions of each label and its accidental for drift over 1 px. Minimum test heights are 10 px for C, 8 px for a compound label and 6 px for the accidental alone. Both accidentals measured 8 px high. These thresholds guard against shrinkage. Chair-distance readability still needs a player check.

The baseline already applies the board-local matrix in `19-fw-script.js`. [The recorded masks](pixels.json) used a scale of 2 with fonts loaded throughout. A separate sensitivity check halved the canvas text transform just before drawing in a disposable page. It failed at 5 × 6 px despite reporting a full-size face. The historical fault did not recur on the unchanged renderer.

Run `node --test dev/tests/marker_pixels.cjs` with Playwright, pngjs and installed Chrome. To retain new measurements and PNGs, set `MARKER_EVIDENCE` to an empty output directory.
