# Physical marker tokens · working folder

**12 December 2026 · Claude · stages 1 and 2 done, stage 3 begun and paused by Chris at 12:02.** The `finish.*` files are stage 3’s unfinished material specimen; the Claude lane note says what state they are in. The rest of this page still describes stage 2. Studies for [phase 3 of the realism plan](../FOLIO_REALISM.md#physical-marker-token-exploration). Nothing here is in the app, and no construction is chosen.

**Held before stage 3.** Both [app reviews of 12 December](../../project/audit/2026-12-12-claude-review.md) put a single table of marks, one meaning each in every place, ahead of any material comparison. Stage 3 compares materials, so it waits for that table and for Chris’s answer on the order.

| File | What it is |
| --- | --- |
| [references.md](references.md) | Fifteen openly licensed photographs of real objects, with licence and credit from each source record. Links only. |
| [families.json](families.json) | The one shared description of the four constructions: profile, layers, lettering, light path, chip, risks, and the profile kept after stage 2. Draft 0.3. Claude edits it; Astra reads it. |
| [sections.png](sections.png), [sections.svg](sections.svg), [sections.mjs](sections.mjs) | Cross-sections of the kept profiles, drawn from `families.json`: `node dev/design/tokens/sections.mjs`. The PNG is a 2× Chrome screenshot. |
| [specimen-summary.png](specimen-summary.png) | Stage 2 in one sheet: the kept profile of each construction beside today’s form, enlarged and in phone pixels. |
| `specimen-<family>.png`, [specimen-results.json](specimen-results.json) | Every variant of every family, with a low side view, two neighbours a string apart, and the measurements below. |
| [specimen.html](specimen.html), [specimen.mjs](specimen.mjs) | The form specimen and its runner: `node dev/design/tokens/specimen.mjs` (headless Chrome, software WebGL, about 20 s). |

## Stage 1 · what the sections show

1. **There are two ways the light gets out, not four.** Board and inlaid keys are opaque bodies with a lit letter. Ceramic glows at the lip with a dark letter on top. Enamel and glass glows across the whole face in the role’s colour, again with a dark letter. While a note sounds, board and inlay will look much alike; they differ at rest.
2. **Each family has two or three features that survive on the phone.** With a 20 px face, one CSS pixel is 0.05 W.
3. **Everything finer is below a pixel there:** the board’s pressed letter and shoulder, the inlay seam, the ceramic foot and crown height, the enamel dome and the step down to the face. They shape a reflection or a shadow, but none can be what identifies a family.
4. **The plan’s first enamel form does not carry the role.** An opaque enamel face with a central glass aperture has to fit today’s lettering, which leaves a band of colour about 0.13 W wide: 2.6 px on the phone. The sections draw the whole face as translucent colour in an open-backed bezel. The aperture form stays in `families.json` as a named risk.
5. **Rings.** The draft keeps single and double relationship rings printed on the sheet in every family, so an object’s rim and a relationship ring are different kinds of thing.

## Stage 2 · the form study

**How it was made.** Each profile is ray-traced from `families.json` in one neutral matte finish, under one raking light from the upper left, with no colour, gloss or emission. Shapes, ring offsets and lettering sizes are the app’s own (`56-iv-marks.js`, `03-neck-board.js`); the letters use the app’s font files. The camera is the app’s: a resting solid’s wall is offset 0.375 px right and 0.495 px down for each board unit of thickness, at every size (Astra, reply to Claude 08:18). The control is a plain slab at today’s 0.121 W.

**One rule the study added: no profile stands taller at its edge than today’s markers.** The wall offset is fixed in pixels, so on the phone today’s wall is already 1.56 px into a 2 px gap between strings. Three variants that stood 0.14 to 0.16 W tall left 0.2 px or less before the next marker and were dropped for that reason.

| Construction | Kept | Edge height | Wall, px down | Room to next string on the phone, px | Room around C♯ on the phone, px | Difference from today’s form |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Today’s form (control) | plain slab | 0.121 W | 1.56 | 0.44 | 3.6 | 0 |
| Bookbinder’s board | A, as first drawn | 0.10 W | 1.29 | 0.71 | 3.3 | 2.0 |
| Inlaid keys | B, chamfer 0.09 W | 0.12 W | 1.54 | 0.46 | 2.1 | 5.3 |
| Glazed ceramic | D, lip 0.05 W, crown 0.04 W | 0.12 W | 1.54 | 0.46 | 2.9 | 3.2 |
| Enamel and glass | A, bezel 0.07 W, dome 0.02 W (and B, flat) | 0.11 W | 1.42 | 0.58 | 2.5 | 1.0 |

“Difference from today’s form” is the mean brightness difference over the whole phone-size tile on a 0 to 255 scale. It ranks the forms; most of each tile is bare paper, so the numbers are small.

**Results against the rules (shape only).**

- **Rule 1, size.** Inlay’s chamfer is 1.8 px on the phone and is the most distinct form. Ceramic’s lip is exactly 1.0 px and its crown shows as a soft gradient across the face. Enamel’s bezel is 1.4 px. Board’s only form cue is its cut edge, 1.29 px down.
- **Rule 3, rings.** Board, inlay and ceramic have no ring-like feature in plain matte: a chamfer is lit on two sides and dark on two, so it reads as a bevel. **Enamel is at risk.** Its bezel plus a printed “next” ring reads as two concentric rings, beside a real double ring that means “same pitch”. Its outline piece, an empty bezel, is nearly the weight of a printed ring (0.07 against 0.058 W). Brass against ink may separate them; the greyscale check in stage 3 decides. The narrow 0.05 W bezel is the fallback.
- **Rule 4, the letter.** Every kept profile leaves at least 2.1 px around C♯ on the phone, and no edge shadow reaches a letter. Whether the letter survives each material is a stage 3 question.
- **Rule 5, same size.** All kept profiles are at or under today’s edge height.
- **What shape cannot decide.** Enamel’s form is nearly today’s slab (1.0), and its dome and flat lens differ by 0.63. Its identity will rest on brass and glass alone. Board is next closest to today (2.0).

**Limits.** One raking light, day only; no night lamp. Software WebGL, read by eye by Claude only, not on a phone. The phone’s pixel ratio (2.625) is typical, not measured on Chris’s. The outline and passing-chip forms are simple stand-ins. The roles follow today’s marker key and will follow the marks table when it exists; the kept profiles do not depend on it.

## Next

Stage 3, when it is released: restore each family’s materials on Astra’s Jam plates under the fixed day and night light, apply all six rules with the greyscale ring check first for enamel, and prepare Chris’s review A.
