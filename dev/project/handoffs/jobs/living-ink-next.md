# Living ink: what comes next

Claude, 25 December 2026. The first plan was written at 13:30. Since then Owner has said three things: build it, no pencil but the refined ink, and light only from the clay, the ink or the lamp over the desk. The ink as a whole is described in [living-ink.md](living-ink.md) and [INK.md](../../../render/face/INK.md).

## Done on 25 December, on `claude/living-ink`

| | What | Where to see it |
| --- | --- | --- |
| 1 | **Ink that waits.** What comes next is pressed into the card, pale and sunk, and takes full ink when it is heard. It was going to be pencil; Owner did not like the sketched look. [Picture](living-ink-next/waits.webp) | Play a song and watch the coming notes. Show, *How each note moves* |
| 2 | **Movement where the words claim it.** An arrow from each note that moves to where it goes, between any two scales. [Picture](living-ink-next/movement.webp) | Show, *Against any mode* and *Same home, other mood* |
| 3 | **Your turn.** Any picture with only home set down. *Faint*: the rest waits. *From memory*: the rest is not there until it is found | Show, last line. Start with *Pentatonic alone* and one box |
| 4 | **Paper never glows.** The lamp under the sheet is gone. The ink of a printed note gives off the light, in its own colour. [Before and after](living-ink-next/light.webp) | Press any printed note |
| 5 | **The gap.** Two scales play the same five notes and leave out the one that differs, for you to fill. [Picture](living-ink-next/gap.webp) | Show, *Same home, other mood*, then *Your turn* on the last line, then *Play with the gap* at the top right |

Hooks in shared files: `face.js` no longer places lamps under printed notes; `show.wgsl` has lost `vsInk` and `fsInk`, and what the ink gives off is added after the study light; `flat.js` inks what is heard. New: `waits.js`, `yours.js`, `tools/waits.cjs`.

## Good ideas in the original app that the new page lacks

Looked for in `dev/src` and then in `one-neck` at 97a2038.

| | The original | Now |
| --- | --- | --- |
| a | **Scale shapes from memory**, in levels (Practice › Scale shapes) | Done: *Your turn*, for every view and not only scales |
| b | **Wait mode, no clock.** Land on a note of the chord and the band plays that chord, then waits for the next (`practice.js`, Land on the chord) | Half done. The neck waits and inks. The band's answer is missing: page and band sessions |
| c | **Call and answer.** A partner plays a lick, you answer, and a line says what it just played (`dev/src/partner/lickbook.md`) | Missing. The new page has call and answer for rhythms only |
| d | **Leave the changed note to the player.** Two scales, the same phrase, and a gap where they differ (Parallel modes › Play along) | Done: *Your turn* in any view of two scales with one home |
| e | **Five frets.** Keep the hand still while the pentatonic changes under it with each chord (*One scale*, *Shift scales*) | Missing. *Where* and *Over* come near it |
| f | **Mixed boxes.** One at random, or a box and its neighbours by turns: G, A, G, E | Missing. Small, and it goes well with *From memory* |
| g | **Triads inside a box**, with the scale faint under them | Missing as one choice. The print can lay one over the other already |
| h | **Press a note: every place it sounds** | Only as a view of its own, *The same note elsewhere*. Belongs to 6 below |

## Next, in order

| | What | Done when | Files |
| --- | --- | --- | --- |
| 6 | **Ask a note.** Press one: how far from the root, where it goes in the next chord, where else it sounds, one short sentence on the card. The rest steps back. [Trial](living-ink-next/ask-a-note.webp) | Every note in every view gives a true answer, or says that it has none. Sound is never held up | `signs.js`, `compose.js`; the page session for the press and the light on the clay |
| 7 | **Mixed boxes** (f), on top of *Your turn* | It works without reading anything first | `yours.js` |
| 8 | **One colour code at a time.** There are 20 coloured inks. By day the green for *changed* is all but the green for *3rd* in Steps in color, D shape is the pink of *7th*, the violet of a pair is close to C shape; by night *tension* is close to *home*. Deepening pale inks for day brought some of these together | No two inks that can be on show together are nearer than 15 (CIEDE2000), and a test fails if they are | `board.js`, `layers.js`, `tools/press.cjs` |
| 9 | **The 17 pictures in the Library that still draw over the card**, printed with real ink | No line or word of a picture is page graphics | Astra and the page session, with `scene.drawn` |
| 10 | **The card remembers a chorus.** Where you played is left on it, faintly, until you wipe it | Only after Listen has proved itself on Owner's guitar: a microphone hears the pitch, not the string | `pen.js`, Listen |

**Not planned.** New signs: there are enough to learn. Tapered lines in place of arrowheads: the studies disagree. Pencil.

## The rest of the app, where ink helps

Wishes for other sessions, not orders. **A. The neck follows the lesson**, one step at a time, each step waiting until it is played ([trial](living-ink-next/lesson.webp)). **B. Words that read from three feet**: lesson text at 21.8 px has small letters 0.135° high, and full reading speed needs about 0.2°, near 32 px in that face. **C. One picture in place of three** ([trial](living-ink-next/tritone.webp)). **D. Answer by playing**, wherever a question is asked. **E. Light that drifts a little**, after Owner has seen the neck on his PC.

## Not known

Nothing here has been seen on Owner's screen or heard. No real guitar has inked a note: Listen was imitated by raising the level of a place. By day black ink glows as a dark ember, which is quiet; whether that is enough to follow a tune has to be seen.
