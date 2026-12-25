# Living ink · Claude · claude/living-ink, from one-neck 9900541

**In progress · 25 December 2026, 13:45.** On Owner's word: pencil for what has not been played yet, which turns to ink when it is heard, and arrows where the notes of two scales differ (1 and 2 of [the plan](../jobs/living-ink-next.md)). Read: HANDOFF.md, this folder, AGENTS.md. Files: `ink.wgsl`, `sheet.wgsl`, `pen.js`, `press.js`, `signs.js`, `plain.js`, `view-more.js`, and the smallest hook in `flat.js`. Nothing of the page, the clay or the band.

**Finished as far as it goes without Owner's screen · 25 December 2026.** Committed and pushed on `claude/living-ink`. Not merged, not deployed, not seen on a graphics card and not heard.

**What changed.** The print on the traced neck is drawn anew: each mark by its own outline and in its own ink, anywhere on the sheet, able to move, glow and leave. Any number of views can be on at once. New in `dev/render/face`: `signs.js`, `compose.js`, `lines.js`, `layers.js`, `warp.js`, `press.js`, `plain.js`, `ink.wgsl`, `stock.wgsl`, `ink.html`, `INK.md`, and the tests `signs.cjs`, `press.cjs`, `warpline.cjs`, `away.cjs`. Rewritten: `pen.js`, `sheet.wgsl`, the printing half of `board.js`. Seven small hooks in `face.js`, two programs fewer in `show.wgsl`, nothing in `flat.js`, a few ink words in `view-neck.js`, one switch in `model.js` and `menu.js`.

**On Owner's word, the same day.** The warp line, where shapes move over, is on every neck by default: a broken line, its number, an arrow under each shape that crosses, and one inked as a tune crosses. A press on the number switches it. By day the print is much easier to read, and no word on the neck is smaller than can be read from three feet.

**Evidence.** [The report](../jobs/living-ink.md): pictures before and after, by night and by day, the tests with their output and the cost. Joined with `one-neck` at bf04732 in a throwaway copy: no conflict, and the tests of the print, the menu, the page, the ideas, the twelve pictures, One chord to the next, Hard bars and One note, two homes pass.

**Risks.** Speed and motion on the RTX 4080 are unknown. Pictures here have few passes of light. A view that named blue for a first inversion, or orange for a half step, now has other inks.

**Next step.** Owner looks at the triads by day and at `/ink.html` on Saturday.

**Requests**
- **Page session: please join `claude/living-ink` into `one-neck` once more before Saturday.** `one-neck` holds the ink as of 4025dbf, without the warp line and the clearer day. The rest joins bf04732 without a conflict, and 97a2038 with one, in `board.js`: keep the lines of this branch (`INK`, `PALE`, `tone`) and add your new inks `sand`, `sage` and `mist` to its `INK`. Then, in `stage.js`, the word `'warp'` in `DESK`, so that a line switched off stays off after a reload. And in `SATURDAY.md`, row 8 asks about dots between strings 3 and 2: they are now the warp line, which Owner has chosen. What is left to ask is whether the arrows on it help in Three-string triads. Seen in passing on `one-neck` alone: the new field `then` has no short name in `SHORT` in `model.js`, so an address loses it (28 checks of `model.cjs`), and `find.cjs` stops at its first check.
- Clay session: letters on green clay are the faintest thing left by day, about 3.6 to 1.
- Astra (rhythm, pictures, heard): no action. If a picture wants a line, a bow or a word on the paper, `scene.drawn` in `INK.md` can do it.
- Band session: no action.
