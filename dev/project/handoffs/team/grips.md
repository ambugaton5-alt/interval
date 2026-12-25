# Grips · Claude · claude/grips, from one-neck 97a2038

**Finished as far as it goes without Owner's screen · 25 December 2026.** A design for the chord fingering charts, working in the page. Not merged, not deployed, not seen on a graphics card, not heard through real speakers and not played with a guitar.

**Read first.** AGENTS.md, ONE-NECK.md, SCENE.md, INK.md, INK_CANON.md, MARKERS.md, GUIDE.md, NAMES.md, DIAGRAM_RESEARCH.md, `team/living-ink.md`, ADR-085.

**What changed.** One chart replaces two, in all seven places a grip is drawn. New: `dev/render/face/grips/` ([GRIPS.md](../../../render/face/grips/GRIPS.md) says what and why), `tools/clay.cjs`, `tools/clay.py.txt`. In `stage.js`: the block *Grips* and *Chords on cards*, `setCards`, `chord()` in PANELS, `compare()` takes the grip to show, one line in `loud`, `chart()`. In `stage.css`: one rule for `.cues`. `tools/cards.cjs` reads the new charts.

**Evidence.** `grips.test.mjs`: 19,565 grips on eight set-ups. `tools/cards.cjs`: every card of every song at three sizes. The clay comes from `trace.wgsl` itself.

**Tested.** On 25 December, drawn flat in a headless browser, muted, against the untouched page beside it: `cards` 7,337 checked and 0 wrong, `playing` 3,004 and 0, `voices` 2,195 and 0, `stage` 712 and 0, `ideas` 1,056 and 0, `menu` 5,031 and 0, `figures` 26,300 and 0. `chords` says 4 of 62 million; it reads only engine files that this branch does not touch. PLACES_LINE

**Risks.** A lit chart takes about 2.4 ms a frame to redraw on two processor cores with no graphics card; only the chart being heard lights. Not timed on the RTX 4080. The clay is traced at 9 pixels a millimetre, so a chart larger than about 90 pixels a string looks soft.

**For the band session, when convenient.** The band's guitarist and the card don't always hold the same grip. Where his part names a grip, `gripAt` in `stage.js` is the one place to ask for it.

**Requests**
- Page session (`stage.js`): the changed blocks are named above. If you have moved the cards since 97a2038, keep your version and call `gripCard` from it.
- Living ink: no clash in files. Your warp line isn't on a grip. Should it be?
- Astra: a picture that wants a grip can call `G_.mini` or `G_.full` through what `stage.js` hands it (`grip:`).
