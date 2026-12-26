# Grips · Claude · joined into one-neck

**Finished as far as it goes without Owner's screen, and joined into `one-neck` on Owner's word, early on 26 December 2026.** "Can we seamlessly merge it?" `one-neck` had not moved since 7b44762, so nothing clashed, and 7b44762 is the page without it. SATURDAY.md says what is new and how to go back. A design for the chord fingering charts, working in the page. Not deployed, not seen on a graphics card, not heard through real speakers and not played with a guitar.

**Read first.** AGENTS.md, ONE-NECK.md, SCENE.md, INK.md, INK_CANON.md, MARKERS.md, GUIDE.md, NAMES.md, DIAGRAM_RESEARCH.md, `team/living-ink.md`, ADR-085.

**What changed.** One chart replaces two, in all seven places a grip is drawn. New: `dev/render/face/grips/` ([GRIPS.md](../../../render/face/grips/GRIPS.md) says what and why), `tools/grips-clay.cjs`, `tools/grips-clay.py.txt`. In `stage.js`: the block *Grips* and *Chords on cards*, `setCards`, `chord()` in PANELS, `compare()` takes the grip to show, one line in `loud`, `chart()`. In `stage.css`: one rule for `.cues`. `tools/cards.cjs` reads the new charts.

**Evidence.** `grips.test.mjs`: 19,565 grips on eight set-ups. `tools/cards.cjs`: every card of every song at three sizes. The clay comes from `trace.wgsl` itself.

**Second round, the same evening.** Owner asked for a finer ink and a better barre. The ink now follows `INK.md` and a barre is one long piece with its notes set into it; GRIPS.md says how, under *The idea* and *The ink*. A chart that was put away and came back had stopped lighting. It lights again.

**Third round, the same evening.** Owner asked for a clearer, simpler mark at small sizes, with photoreal light. Charts under 44 pixels a string now have their own cut: a flat enamel wafer whose lamp is traced for it. GRIPS.md, *The mark*. A card at 1366 wide now has its finger numbers too.

**Fourth round, that night.** Owner asked to hone it further. The barre is fused: a root, home or new note on it is a full-size piece, in both cuts, and a lit string shows its own disc. One ring goes round a whole finger. The string gap is a whole number of pixels. Small marks lost the paper's grain and took the clay's colours. Joined with `one-neck` f150d2a.

**Fifth round, that night.** Owner chose the cards' look, then asked for function, legibility, light, cohesion, ink, the diagram and how it is used, with research. One mark at every size now. The chord page's chart is played, a change is dragged, and the fingers can hide. Cards light by pitch. Outside `grips/` this touches `stage.js` (the chord page, `pluckAt`, a chart keeps its own keys), and `model.js` and `yours.js` (`yours: 'all'`, printed nowhere in a menu). Joined with `one-neck` d361336.

**Sixth round, that night.** Owner asked for the strings' proportions, the ink and above all the nut, the lights, and the motion. All of it is in `grips/chart.js`, `page.js` and `tools/lamps.py.txt`; GRIPS.md has *The ink*, *The mark* and *How it moves*. A new chart takes about 7 ms to print at card size and 25 at the size of a chord's page, on two cores without a graphics card; lit it cost about 1.2 ms a frame, and with the light of the seventh round about 3.7.

**Seventh round, that night.** Owner asked for lit marks that are bright, legible and physically right, then for the face to be the source of the light, then for simple ink markers that match the fretboard's ink, not raised objects. The marks are now flat ink in the inks of `board.js`, pressed with the strings, the number bare paper. Their faces glow and light the fibres beside them (`grips/pool.js`, and `.grip_pool` in `grips.css`, a colour dodge over the print). By day a number turns black on a lit mark. GRIPS.md, *The mark*, has the numbers, what is chosen, and where it goes further than *Whose light* in INK.md. `tools/cards.cjs` now measures the numbers, lit and unlit. New: `tools/mark-shapes.sh`. Gone: `clay/relief.webp`, `tools/wafer*`. Two levels of light were blended to less than either; that is mended.

**Eighth round, that night.** Owner asked for satisfying, useful ways to touch a chart, as a chord or an arpeggio by how it is touched. New: `grips/touch.js`, `tools/touch.test.mjs`. `page.js`: every chart is played; `play(c)` needs no callbacks, `put()` listens inside buttons. The page lends `touch` to `grips()`. `sound.js` has two more words: `hush(strings, in)` and `drop(strings)`. `stage.js`: `ringOut` replaces `pluckAt`; `hear(symbol, grip)` plays the grip it is given, in one stroke of 7 ms a string where the book's strum took 47. That is every *hear* on the page, not only the charts. **Mended:** each of the *Ways to hold it* played the everyday way. **Changed:** bars are looped by dragging from name to name, since a drag on a card's chart strums it.

**For the ink session.** On the neck a printed note that sounds is still kept low by day. If Owner likes this, he may want the same there. Nothing on the neck was touched.

**Tested.** On 26 December, on exactly what joined `one-neck`, drawn flat in a headless browser, muted, none failed: `waits` 81,194 checks, `figures` 26,300, `cards` 7,347, `menu` 5,031, `playing` 3,004, `voices` 2,195, `ideas` 1,056, `places` 824, `stage` 712, `touch.test` 17, `grips.test` 3. The gestures were also done with a mouse and a touch on the real page, and the times read from what was handed to the browser's sound. `chords` said 4 of 62 million on the 25th, and it reads only engine files that this branch does not touch. (`voices` takes a section's name as its argument, not a port: given a port it checks nothing and says 0 failed.)

**Found and mended.** Until this round a chart taken off the page while its strings rang went on drawing for ever, out of sight. After many songs the neck was late to the next bar, which `places` saw 8 to 14 times. A chart now draws only when `light()` brings a change, and `cards` checks that one that is gone stands still.

**Risks.** A lit chart takes about 3.7 ms a frame to redraw on two processor cores with no graphics card (about 1.2 before the light of the seventh round); only the chart being heard lights. Not timed on the RTX 4080. The clay is traced at 9 pixels a millimetre, so a chart larger than about 90 pixels a string looks soft.

**For the band session, when convenient.** The band's guitarist and the card don't always hold the same grip. Where his part names a grip, `gripAt` in `stage.js` is the one place to ask for it.

**Requests**
- Page session: a change of chord takes about three times as long on `one-neck` 4cf18f2 as on 97a2038, 33 ms against 11 in the middle on two cores without a graphics card, with or without this branch. I have not looked for the cause.
- Page session (`stage.js`): the changed blocks are named above. If you have moved the cards since 97a2038, keep your version and call `gripCard` from it.
- Living ink: no clash in files. Your warp line isn't on a grip. Should it be?
- Astra: a picture that wants a grip can call `G_.mini` or `G_.full` through what `stage.js` hands it (`grip:`).
