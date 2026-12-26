# Living ink · Claude · claude/living-ink, from one-neck 9900541

**One colour scheme for chords and neck · 26 December 2026, on Owner's word.** Home blue, away violet, tension pink, the whole card softly dyed. Why: `INK.md`, *What a chord does*. Pictures: [cards](../jobs/living-ink/cards.webp), [circle](../jobs/living-ink/cards-circle.webp). `sand`, `sage` and `mist` are gone from the new page: `for_home`, `for_away`, `for_tension` and `--p-…` take their place.

**Hooks in files that are not mine.** Page session: `ideas.css` (the three papers, `--do-*`, a block at the end, the pressed key), `ideas.js` (the ruler's three chords: *has the 6* is plain now), `circle/page.js` (`INKS`), `voices/page.js` (cards without a tint). Astra: `heard/paper.css`, `heard/preview.js`. `CUT_PAPER.md` still has the old three papers, for the app that is installed now. Nothing was changed there.

**Joined with `one-neck` · 26 December 2026, on Owner's word.** The light, the colours and the neck stand beside the study lamp. The eight clashes were two additions side by side each time. The last `one-neck` without this is 7b44762. The lamp was looked at over lit pieces, by night and by day: the pool, the pieces' own light and lit ink add up, and none washes the others out.

**And with the grips (e17210d)**, which landed while the first join was being tested. One clash, in `model.js`, two additions. After it: `cards` 7347, `grips.test` and `touch.test`, `press`, `model`, `menu`, `stage`, `ideas`, `voices`, `signs` and `inks` pass, and the whole page was looked at in the plain drawing. For the grips session: `GRIPS.md` says the large neck draws its strings about 2.1 to 1. It is 3.3 to 1 now (`gauge()` in board.js).

**Evidence on the joined tree, before the grips.** `press` 33, `pens` 33, `inks` 256, `signs` nothing covered, `warpline` 1970, `waits` 81194, `model` 7639383, `menu` 5031, `more` 163373222, `stage` 712, `ideas` 1056, `away` 5, `voices` 2195, `pictures` no issues, `point` 5307, `clay` 8, none failed. `lamp` 18, none wrong, with 8 paths a pixel, not its usual 512, which did not end here in 25 minutes. Its clay by night is off by 48% on the whole at that few paths, and by the same on 7b44762 without this work. Not run: `bars`, `homes`, `places`, `over`.

**Added and pushed · 25 December 2026, late evening.** On Owner's word: the light, the colours and the neck itself. What and why: [the report](../jobs/living-ink.md), `INK.md` under *What the marks mean*, *The neck itself* and *Whose light*.

**Hooks in files that are not mine, for the clay and spotlight session.** Owner asked for the light directly, so these are small edits in your files. Keep them when you join `claude/spotlight`:
- `trace.wgsl`: `FOOT` 0 to 4, `FOOTD` .06 to .09, `GLIM` 11 to 4, `PANE` .5 to .35, `NIGHT` 1.22 to 1.8, new `GLINTN` 2.6 and `HOLEN` .16.
- `show.wgsl`: `lampOn` (`GRAZE`, `RISE`); in `fsGlow` new `FACE` 1.5 and `FACED` 1: how much more a lamp throws than its own face shows; new `fsSeed`, `fsWide`, `fsCast`, `inkThrows` and `lumi`, and a term for them in `fsRoom` with `castT` at binding 12.
- `face.js`: `LOOK.lamp`, `V.cast`, `V.cs`, `casting()` called before the room is drawn, `PROUD`, `THROW`; pipelines `seed`, `wide`, `cast` with the blend `share`; the names of the new settings an address can set.
- `board.js`: the glazes of steps 2 to 7 (`CLAY`), so clay and ink agree.

**For the page session.** `model.js` has a new setting `marks` (`dots`, `blocks`; `mk` in an address, kept like `spacing`), and `menu.js` lists it under The neck. Colour notes have the role `degree` with a hue, no longer `colour`: green is only what changed. **The chord cards still print tension in blue and away in green, against the neck.** Owner is asked.

**Evidence.** `press` 33, `pens` 33, `inks` 256 (new), `signs` nothing covered, `arcs` clean, `warpline` 1970, `waits` 81194, `model` 7639383, `menu` 5031, `more` 163373222, `stage` 712, `ideas` 1056, `away` 5, `voices` 2195, `pictures` no issues. Not run: `bars`, `homes`, `places`, `over`. `pictures` ran before the neck was changed, the rest after.

**When you join it.** `one-neck` at 7b44762 has the study lamp, so this clashes with it in eight places: `README.md` 1, `trace.wgsl` 2, `show.wgsl` 1, `face.js` 4. All are two additions side by side, none a disagreement. Run `python3 join-one-neck.py.txt` ([it](../jobs/living-ink/join-one-neck.py.txt)) in `dev/render/face` after `git merge` stops, and they are settled; `castT` then stands at binding 14. Tried in a throwaway copy: the picture is the same by night and by day, and `press` 33, `model` 7639383, `menu` 5031, `stage` 712, `ideas` 1056, `inks` 256 and `signs` pass there. The lamp over the desk has not been looked at together with lit pieces.

**Risks.** Never seen on Owner's screen or timed on the RTX. Lit ink adds sixteen small passes a frame while it is lit. The foot was there before, so it should cost what it did.

**Added and pushed · 25 December 2026, 16:50.** On Owner's word: **the gap**. Two scales with the same home play the same five notes, and the one that differs is left out for the player. It is what *Your turn* does on the Compare tab. [Picture](../jobs/living-ink-next/gap.webp), [the plan](../jobs/living-ink-next.md), and `INK.md` under *Your turn*. Changed: `view-more.js`, `yours.js`, `waits.js`, `pen.js`, `flat.js`, `model.js`. New fields `which` and `side`, in addresses `gp` and `gd`. Nothing of the page or of `hands.js`.

**Two things of mine put right on the way.** A line printed in black lit up blue or green from the notes at its ends; now ink gives off its own colour only. By day a played note was harder to read than one still waiting; now it is not. On the plain neck, ink no longer runs over the pieces, and a voice that starts over waits again.

**Evidence.** On this branch: `waits` 81194 (1680 gaps, six instruments, ten pairs of scales), `pens` 33, `press` 33, `model` 7564480, `menu` 5031, `stage` 712, `ideas` 1056, `away` 5, `warpline` 1970, `arcs` 3635, `signs` nothing covered. Joined with `one-neck` at 97a2038 in a throwaway copy: `waits`, `pens`, `menu`, `stage`, `ideas`, `pictures` 3049, `voices` 2195, none failed. Not run on it this time: `bars`, `homes`, `places`, `over`. Never heard, never seen on Owner's screen, and no guitar has filled a gap.

**When you join it:** still one clash, the ink table in `board.js`. Keep `INK`, `PALE` and `tone` from this branch and add `sand`, `sage` and `mist` to `INK`.

**Added and pushed · 25 December 2026, 15:20.** On Owner's word: ink that waits for its note, *Your turn*, arrows between two scales, and no more light from the paper. What it is and what the original app still has over the new page: [the plan](../jobs/living-ink-next.md). `INK.md` has the rules (*What waits*, *Whose light*). **Owner has turned down a sketched pencil look, and any glow of the paper. Please keep both out of your pages too.**

**Evidence.** `waits.cjs` 45377 right (new; three planted faults are caught), `press.cjs` 33 (it now measures whose light it is; a glowing paper is caught), `pens.cjs` 28, `signs.cjs` nothing covered, `warpline.cjs` 1970, `arcs.cjs` 3635, `model.cjs` 7560446, `menu.cjs` 5031. Joined with `one-neck` at 97a2038 in a throwaway copy: `stage` 712, `ideas` 1056, `pictures` 3049, `voices` 2195, `bars` 1663, none failed. `homes`, `places` and `over` were not run on it. The cost of a frame was not measured again.

**Finished as far as it goes without Owner's screen · 25 December 2026.** Committed and pushed on `claude/living-ink`. Not merged, not deployed, not seen on a graphics card and not heard.

**What changed.** The print on the traced neck is drawn anew: each mark by its own outline and in its own ink, anywhere on the sheet, able to move, glow and leave. Any number of views can be on at once. New in `dev/render/face`: `signs.js`, `compose.js`, `lines.js`, `layers.js`, `warp.js`, `press.js`, `plain.js`, `ink.wgsl`, `stock.wgsl`, `ink.html`, `INK.md`, and the tests `signs.cjs`, `press.cjs`, `warpline.cjs`, `away.cjs`. Rewritten: `pen.js`, `sheet.wgsl`, the printing half of `board.js`. Seven small hooks in `face.js`, two programs fewer in `show.wgsl`, nothing in `flat.js`, a few ink words in `view-neck.js`, one switch in `model.js` and `menu.js`.

**On Owner's word, the same day.** The warp line, where shapes move over, is on every neck by default: a broken line, its number, an arrow under each shape that crosses, and one inked as a tune crosses. A press on the number switches it. By day the print is much easier to read, and no word on the neck is smaller than can be read from three feet.

**Evidence.** [The report](../jobs/living-ink.md): pictures before and after, by night and by day, the tests with their output and the cost. Joined with `one-neck` at bf04732 in a throwaway copy: no conflict, and the tests of the print, the menu, the page, the ideas, the twelve pictures, One chord to the next, Hard bars and One note, two homes pass.

**Risks.** Speed and motion on the RTX 4080 are unknown. Pictures here have few passes of light. A view that named blue for a first inversion, or orange for a half step, now has other inks.

**Next step.** Owner looks at the triads by day and at `/ink.html` on Saturday.

**Requests**
- **Page session, new:** in the line under the neck, *coming next* is drawn as a broken ring. On the neck it is now a whole ring, pale. `'yours'` need not go in `DESK`: Your turn is better off after a reload. A question on a page of yours can set `waits: true` on a note or a line, or `blank: true` as well to hide it, and it is inked when it is played.
- **Clay session, new:** `show.wgsl` no longer has `vsInk` and `fsInk`, and `face.js` places no lamps under printed notes. The light your pieces throw on the paper is as it was.
- **Page session: please join `claude/living-ink` into `one-neck` once more before Saturday.** `one-neck` holds the ink as of 4025dbf, without the warp line and the clearer day. The rest joins bf04732 without a conflict, and 97a2038 with one, in `board.js`: keep the lines of this branch (`INK`, `PALE`, `tone`) and add your new inks `sand`, `sage` and `mist` to its `INK`. Then, in `stage.js`, the word `'warp'` in `DESK`, so that a line switched off stays off after a reload. And in `SATURDAY.md`, row 8 asks about dots between strings 3 and 2: they are now the warp line, which Owner has chosen. What is left to ask is whether the arrows on it help in Three-string triads. Seen in passing on `one-neck` alone: the new field `then` has no short name in `SHORT` in `model.js`, so an address loses it (28 checks of `model.cjs`), and `find.cjs` stops at its first check.
- Clay session: letters on green clay are the faintest thing left by day, about 3.6 to 1.
- Astra (rhythm, pictures, heard): no action. If a picture wants a line, a bow or a word on the paper, `scene.drawn` in `INK.md` can do it.
- Band session: no action.
