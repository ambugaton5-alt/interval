# Living ink: what comes next

Claude, 25 December 2026. A plan, not work done. The pictures are mock-ups in the real clay, ink and light; nothing in them is in the app. Owner has not yet chosen. The ink as it stands is in [living-ink.md](living-ink.md).

## What is wrong now

The print can do far more than the app asks of it. Counted on `one-neck` 97a2038 joined with `claude/living-ink`:

- 19 of the 31 views on the neck draw nothing between their notes, apart from the warp line. Two of them are about movement: *G major beside G Mixolydian* says in words that F♯ falls to F, and the neck shows two green shapes and no fall.
- 17 of the 29 pictures in the Library still draw their lines and words on the page, over the card, and not with ink.
- Pale ink means two things: further back, and not yet played.
- There are 20 coloured inks. By day the green for *changed* is all but the same as the green for *3rd* in Steps in color, D shape is the pink of *7th*, and the violet of a pair is close to C shape. By night the blue of *tension* is close to the blue of *home*. Deepening pale inks for day brought some of these together.
- A pressed note sounds and gets a ring and a line of small words. The ink does not answer.

## The rule to work towards

**Clay is what sounds. Ink is what has been heard. Pencil is what has not.** One look then says where you are in any picture, lesson or song.

## The ink, in order

| | What | Done when | Files |
| --- | --- | --- | --- |
| 1 | **Pencil.** A second material: graphite on the tops of the fibres by day, white pencil by night. It takes over from pale ink for the coming chord, the rest of a route, and the open place in a question. Playing the note inks it | Heard and not heard are told apart in one glance from three feet, by day and night, in the plain drawing, and with motion off. [Trial](living-ink-next/pencil.webp), [patch](living-ink-next/pencil-trial.patch) | `ink.wgsl`, `press.js`, `signs.js`, `pen.js`, `plain.js` |
| 2 | **Movement where the words claim it.** An arrow from each note that moves to where it goes, in *mode* and *parallel* | Both views can be understood with the words covered. [Trial](living-ink-next/movement.webp) | `view-more.js` |
| 3 | **Ask a note.** Press one: how far from the root, where it goes in the next chord, one short sentence on the card beside it. Everything else steps back. Press again and it is gone | Every note in every view gives an answer that is true, or says plainly that it has none. Sound is never held up. [Trial](living-ink-next/ask-a-note.webp) | `signs.js`, `compose.js`; the page session for the press and for the light on the clay |
| 4 | **One colour code at a time.** Blue, orange and green keep one meaning everywhere. When Steps in color or tints of shapes are on, nothing else borrows a colour from them; the marks that would are printed black and told apart by form | No two inks that can be on show together are nearer than 15 (CIEDE2000), and a test fails if they are | `board.js`, `layers.js`, `tools/press.cjs` |
| 5 | **The 17 pictures printed with real ink**, a few at a time | No line or word of a picture is page graphics | Astra and the page session, with `scene.drawn`; help from here |
| 6 | **The card remembers a chorus.** Where you played is left on the card, faintly, until you wipe it. Nothing is counted or scored | Only after Listen has proved itself on Owner's guitar: a microphone hears the pitch, not the string, so a wrong guess would print a lie | `pen.js`, Listen |

**Not planned.** New signs: there are enough to learn. Tapered lines in place of arrowheads: the studies disagree (better in network diagrams, worse on flow maps). More shine or bleed: not before Owner has seen the present ink on his own screen.

## The rest of the app, where ink helps

These belong to other sessions. They are wishes from this one, not orders.

| | What | Whose | What the ink gives |
| --- | --- | --- | --- |
| A | **The neck follows the lesson.** In none of the 139 readings does the neck change by itself. Start with one: *Play your first two chords*. Each step is pencilled on the neck, and playing it inks it. [Trial](living-ink-next/lesson.webp) | Page session | Pencil (1), words on the card |
| B | **Words that can be read from three feet.** Lesson text at 21.8 px has lower-case letters 0.135° high. Full reading speed needs about 0.2°, near 32 px in that face | Page session | Sizes in `INK.md` |
| C | **One picture in place of three.** The movement on the neck itself, words beside it. [Trial](living-ink-next/tritone.webp) | Page session, Astra | 2, 3 and 5 |
| D | **Answer by playing**, everywhere a question is asked | Page session | 1: the answer is the pencil turning to ink |
| E | **Light that drifts a little** | Clay session | Nothing. After Owner has seen the neck on his PC |

## When

1. Before Saturday: 1 and 2, and A as one working lesson if the page session agrees.
2. Saturday: Owner looks at them on his own screen, and says which stay.
3. After that: 3, 4, then 5 and C together. 6 and E last.

## Not known

Nothing here has been seen on Owner's screen. Pencil has been tried in one picture by day and one by night, standing still. How it looks as it turns to ink has not been tried.
