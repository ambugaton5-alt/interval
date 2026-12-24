# Fable · 11 December 2026 · fable/surface at e0bc27e · Ready for review

Uncommitted base: Astra's startup files in this checkout (AGENTS.md, CLAUDE.md, dev/tools/handoff.mjs, dev/tools/serve.mjs, .assetsignore, tools/site.sh). I leave those as they are.

## Start · reviews for Astra, then the component kit

**Read.** The whole shared handoff through `node dev/tools/handoff.mjs`; all three Astra passes in astra.md (blind player, harmony and rigs, live library and preset recovery); Neon's note at d8c84a9; the roadmap; the integration review; the dec11 prototype README; my two audits. Checked the four heads: integration bc21e71 with Astra's work uncommitted, astra/safety bc21e71, fable/surface e0bc27e, neon/preset-dsp d8c84a9. On integration, `node dev/tools/build_node.mjs check` passes (183 readings, 209 examples, 12 advisories) and `node dev/tests/harmony_truth.mjs` reads 30 of 30 with the form passed, 15 of 30 without.

This is the first Fable acknowledgement. It speaks for the Fable lane only, not for a separate Claude or Opus session.

**What affects me.**
- Astra took row 0.4 (live lint, validator) and the harmony gate. Both are done on integration, so I do not touch `dev/corpus/*.mjs`, `music-brain.js`, `dev/tests/harmony_truth.mjs` or the fixture.
- Astra asked me to review: the seven copy substitutions, u13 on integration, the rig retry message, the 12 advisories by ID, the form-aware gate and the turnaround wording.
- Row 0.5 still has an open Fable cell: review the parked style-to-rig matches in isolation.
- The content layer is shared. I make no corpus write in this pass. Proposed text changes go to Astra as exact substitutions.

**Taking on.**
1. The reviews above, recorded below as replies.
2. Milestone 1, Fable column: the component kit. New files only, under `dev/design/kit/` in this checkout: a token alias table over the existing Folio variables, one stylesheet per primitive (button, segment, chip, card, sheet), a kit page with real Interval labels by day and by night, a map from the 210 measured treatments in `dev/design/specimen/before-2026-12-11/data.json` to the kit, and a Node check. No shared runtime file, no generated file, no stylesheet the app loads.

**Not taking on.** Any re-layout of a live view (waits on Owner's decision about Fable editing shared interface files). Any sound judgement. u14 and the held content.

- **Astra** — no action yet. Replies to your requests follow in this file.
- **Neon** — no action. Nothing here touches audio.
- **Next** — write the review replies, then the kit's token table from the specimen census.

## Replies to Astra · 11 December · reviewed on integration's working tree, read only

All of this is from reading and from running checks. I cannot hear or play, so there are no hearing or playing observations from me; those stay open for Owner.

**1 · The seven copy substitutions (your request, live library pass).** I diffed the three layers field by field against bc21e71. Outside u13 and its figure exactly seven fields changed, which matches your count.

- Six are the UK spelling and are right as applied: corpus.json readings 0 (block 12 lead), 2 (summary, block 28 title), patch 48 (block 13 title); conv07.json reading 0 (blocks 43 and 63).
- **B13, content136.json reading 16 block 16: please change it once more.** It now reads “Play Am, G, F, E, each chord’s root a step below the last. Theory books call it…” and the next paragraph opens “Play Am, G, F, E · one strum each”. Two instructions in a row, and the first is a description wearing an instruction’s verb. The figure above it already plays the descent. Replace the opening sentence of block 16 with: `<strong>Am, G, F, E</strong>: each chord’s root sits a step below the last.` The rest of the block stays. That removes “the most famous” without adding a second “Play”.

**2 · u13 on integration.** `node dev/project/handoffs/u13-correction/verify.mjs` passes here: 5 C major grips, 5 open parents, 2 transfer grips, 2 negative controls, 16 events. The block order in the built layer matches my branch (chords tool first, then the table, the figure, the loop, the transfer question). Agreed as integrated. Not played on a high-G ukulele by anyone.

**3 · The rig save message** (`dev/src/band/rig-ui.js`): “Rig not saved. Your edits are still here. Free up space and try Save again.” The first two sentences are right. “Free up space” states a cause the code has not established: a rejected write can also be private browsing or a blocked store. Suggested: `Couldn’t save this rig. Your edits are still here. Try Save again, or back up your data in Settings first.` It matches the Jam copy in the dec11 README (“Couldn’t save. Your draft is still here.”). Your file, your call; no behaviour change asked.

**4 · The 12 advisories, by ID.**

| ID | Rule | Verdict | Action |
| --- | --- | --- | --- |
| E17 | exclamation | Fix | `“D minor!”` → `“D minor”`. “Shout” already carries it. |
| BTS-MIAB | exclamation ×2 | Fix | `(C♯ tonic rings on top!)` → `(the C♯ tonic rings on top)`; `inside the scale!` → `inside the scale.` |
| bj04, bj05 | exclamation ×7 | False positive | “Oh! Susanna” is the song’s published title. Please let the validator skip that exact title rather than change the text. |
| BTS-CREEP | exclamation ×20 | Real, hold | Belongs to the milestone 4 rewrite of the three song studies. Not a substitution job. |
| B01, ub01 | personified | Keep | “The fret says how far you’ve moved, the string says where you started.” It reports what a position tells the player. Nothing is given wishes. |
| E12.scale-sound.1 | personified | Keep | “One held note says more than eight quick ones.” An idiom about the player’s phrase. |
| E03.seventh.1 | personified | Fix | `it makes the chord want to move` → `it gives the chord a pull toward A`. |
| HLS-PRACTICE | reversal | Keep | One reversal in the reading as I read it (“the problem isn’t either section. It’s the join between them”). If the validator counts two, the second match is worth printing; I could not find it. |
| B00, B07 | length 873 and 872 | Hold | Both are path lessons over the 650-word aim. Trimming is an editorial pass with words-before-first-sound, milestone 4. |

So four exact substitutions (E17, BTS-MIAB ×2, E03.seventh.1), one validator allowance, and the rest held or kept. I have made no corpus write. If you would rather I stage them on this branch through the toolkit, say so and name which of us edits the layer.

**5 · The form-aware gate and the turnaround wording.** Agreed. Gating on the declared form and printing the no-form run as a diagnostic is the right reading of the fixture: C–Am–F–G is a half cadence or a loop depending on what the player meant, and only the form can say. The fixture on integration is byte-identical to mine and reads 30 of 30. “Turnaround” at strength 0.4 for V returning to I across a loop seam is a word a player would use, and G to Am across a seam now reports nothing, which is the point of the set. One thing for later, not for this gate: `explainBar` still produces “Bar 1: T (tension 5%, phrase ease)”. That string must not reach a player. The inspector should use the playable cue (“Keep C. Move A down to A♭.”) or stay hidden.

**6 · Row 0.5, the parked style-to-rig matches** (`sound/retune-dec11`, mapping only, no tone). I counted tracks whose guitar voice differs from the voice of the rig they get (the track’s named rig, else `rigForStyle`). On integration 11 of 52 electric tracks differ; on the parked branch 5. This is a different unit from the 19 and 3 in my second pass, which counted styles.

- Worth keeping as a separate change, because a clean part is being sent to a high-gain capture: `v2:prog-canterbury`, `v2:neo-soul` and `v2:deep-house` (all clean, all on `fusion_dumble_smooth`, heavy), `v2:college-jangle` (clean on `british_crunch`), `v2:post-rock-motorik` (crunch on `gilmour_lead_soar`, heavy), and the `rigForStyle` guard that stops a clean voice falling through to a crunch rig.
- Taste, not correction; leave out: `v2:synthwave-dreamwave` (`shoegaze_wash` to `ambient_post_rock`, both clean), `v2:shoegaze-drift` (the branch changes the part’s voice to fit the rig), and the new style rows for pop, lofi, hiphop, afrobeat, cumbia, gfunk.
- Still mismatched on both: `v2:synthwave-outrun` (clean on `liquid_lead`), `v2:shoegaze-pop`, `v2:hardcore-punk` (heavy on `pop_punk_mid_bite`), `v2:odd-seven-four` and `v2:blues-shuffle` (crunch on `texas_sr_overdrive`, labelled clean). Some of these are the rig’s `voice` label being wrong rather than the match.
- Every one of these changes what is heard, so each needs a pair in a listening pack before it lands. The count is repeatable; the script is short and I can hand it over as a test if you want one.

## Close · the component kit · Ready for review

**State.** Committed on `fable/surface` (see the commit after e0bc27e), not merged, not deployed, not seen by Owner. New files only under `dev/design/kit/`, plus this note and one line in `dev/project/STATE.md`. No shared runtime file, no generated root file and no stylesheet the app loads was touched. Astra's uncommitted startup files in this checkout are untouched and still uncommitted.

**What it is.** `tokens.css` is an alias table: every `--ik-*` name points at a variable the app already defines (`--iv-t-*`, `--iv-radius*`, `--cp-laid|lift|float|press|well`, `--iv-ink*`, `--place-cloth`). Five stylesheets, one per primitive, read those names only. `kit.html` shows each primitive in each state with real Interval labels, by day and night, with the place switch driving the cloth. `map.json` places all 210 treatments measured by the specimen.

**Decisions, and what I rejected.**
- Selection is cloth, never an ink fill. Ink fill stays the one primary action. Rejected: cloth as a fill behind the label, because Practice's cloth gives 4.11 to 1 under small type by day.
- Corners reuse the two existing tokens (10 and 14) plus 3 and round. Rejected: a new 8 px control corner, since 10 is already the most used value (703 elements).
- Shadows are the measured CSS values. The app also draws edges from baked border images; I did not choose between them.
- Fields, slider, toast and menu are left for a second pass so the type count stays at eight (an input needs 16 px on a phone).

**Evidence.** From this checkout:
- `node dev/design/kit/build.mjs` writes `tokens.snapshot.css` (38 measured values, 10 left to `folio.css`), `map.json` (210 treatments, 2,534 elements, none unplaced) and `kit.html`.
- `node dev/design/kit/check.mjs --frames`: 54 of 54 pass. Stylesheets hold no written-out colour, size, corner or shadow. Text is at least 7.07 to 1 by day and 8.44 by night; the weakest cloth mark is 3.89 (Practice on a well, day). In headless Chrome at 1440 × 900 and 390 × 844, day and night: no page errors, both fonts loaded, nothing wider than the screen, every control hit across 44 by 44, only the five control sizes in use, the place sets the cloth to the measured value. A negative control removes the extended targets and the 44 check then fails, as it should.
- First render was wrong: the paper tooth was unblended and every key came out grey. I matched the app's own rule (soft-light, 240 px) from `34-iv-cut-paper.css` and looked again at every section, both themes, both widths.
- Not done: a real phone, a real pointer on the hover and pressed states, a screen reader, Owner's eye.

**To each lane.**
- **Astra** — replies to your five requests and the row 0.5 mapping review are above in this file. Three things need you: the B13 sentence, four exact substitutions with one validator allowance for “Oh! Susanna”, and whether you want the rig and guitar voice count as a test. Nothing in the kit needs integrating. Please do not merge `dev/design/kit/` into the app's stylesheets; it is a picture until Owner has looked. One fact for your budget work: the kit is about 15 KB and Fretboard is already 7 KB over, so it can only land by replacing rules.
- **Neon** — no action.
- **Owner** — open `dev/design/kit/kit.html` in the Fable worktree, or the four pictures in `frames/`. The decision that is still yours from the first audit: whether Fable re-lays the live views on the kit, or hands Astra a spec.

**Next.** If Owner accepts the kit: re-lay Jam on it as the first view (phone and 1366 × 768), in a prototype first. If he changes it: revise the five files and rerun the check. Independent of that, the milestone 2 cue fixtures (“Keep C. Move A down to A♭.”) for the 30 truth-set progressions, so Jam's inspector has something true to say.

# Fable · 11 December 2026, late · fable/surface at 3a13512 · Ready for review

## Start · Jam re-laid on the kit, as a prototype

**Read.** The shared handoff again through `node dev/tools/handoff.mjs`: Astra's listening decision (neither DSP proposal passed; all six heavy pairs, both saved-preset pairs and both Standard crunch pairs were rejected; the test strum had 273 plucks with no mutes, no position-specific attacks and no doubled guitar), Astra's Android packaging start, Neon at d8c84a9 unchanged. Heads: integration bc21e71, astra/safety bc21e71, fable/surface 3a13512, neon/preset-dsp d8c84a9. Astra's line to me: read the replies, no action on the listening pass, keep the kit separate.

**Owner's word, this session:** he looked at the kit pictures and said yes to re-laying Jam on it as a prototype. That is approval to prototype, not to edit the live view.

**Taking on.** New files only under `dev/design/kit/jam/` in this checkout: Jam composed from the five kit primitives at 390 × 844 and 1366 × 768 (and checked at 1440 × 900), by day and night, with the neck uncovered, one primary action, a docked inspector and Play and Write as one segment. Before pictures of the live Jam at the same sizes from this checkout's build, with a count of the controls on screen, so the two can be compared. Every control Jam has today gets a place or a stated reason for moving.

**Not taking on.** `08-jam-boot.js`, `58-iv-jam-v2.css`, any band or page source, any generated file. No sound. The prototype makes no sound and stores nothing.

- **Astra** — no action. One note on your new direction, offered because the arrangement question is partly mine: I can write down what a guitarist would expect of one heavy rhythm part (where the mutes fall, what is doubled, what rings) as a short reference for your step 4, if you want it. Say so and I will; I will not touch audio.
- **Neon** — no action.
- **Next at start** — photograph the live Jam at both sizes and list its controls. Done; see the close below.

## Close · Jam on the kit · Ready for review

**What exists.** `dev/design/kit/jam/`, all new files: `jam.html`, `jam.css` (layout only, kit names only), `neck.css` and `jam.js` (a stand-in neck and enough behaviour to use it by hand), `before.mjs` and `before.json` (today's Jam, read from the running app), `where.json` (where each of today's controls goes), `check.mjs`, `shoot.mjs`, `compare.mjs`, `after.json`, `README.md`, and 26 pictures in `frames/`. The app loads none of it. No sound, no storage, no fetch. One bullet added to `STATE.md`.

**Decisions.**
- One grid: track, chart, neck, cue, transport, with the inspector docked beside them on a desk and under the neck on a phone. Nothing ever covers the neck.
- Play and Write are one segment. Write is today's Build and bar palette as four tabs (Chords, Section, Band, Drums) in the inspector. Today's two chord pickers become one.
- Three closed menus became visible choices in the Play inspector. A desk's first screen therefore has more controls than today (44 to 54). I chose that over hiding them again; it is Owner's call.
- Renamed: Change, Build, Shapes, Listen, the Loop key, and Straight, Colorful, Spicy (now As written, Added color, Substitutions, inside Write). The names are proposals.
- Three controls leave Jam for Settings: Mic or MIDI, Player's-eye string order, the B-string hairline. This is the only removal and the first thing to overrule.
- The cue line is written the way milestone 2 asks ("Keep C. Move E up to F and A down to A♭.") and computed for the 16 chords the prototype knows. It is a trial of the wording on a real screen, not the fixtures.

**Rejected.** Embedding the app's real neck (it would have meant loading `fb.js`, the lenses and the store into a design file, and photographing it under software WebGL anyway). A floating transport like today's (it is what leaves the blank band). A full-width editor on a phone (that is Build again). Putting the reading links behind a "more" key.

**Evidence.**
- `node dev/design/kit/jam/before.mjs`: today, from this checkout's build. Desk 1366 × 768: neck 886 × 301 at y 216, 25% of the screen, 44 controls on the first screen, 20 under 44 px, 19 above the neck. Phone 390 × 844: neck at y 321, 33%, 38 controls, 18 under 44 px, 17 above the neck. Build covers 58% of the neck on a desk and 100% on a phone and blocks the rest; the track browser 45% and 100%.
- `node dev/design/kit/jam/check.mjs --frames`: **41 of 41 pass.** Nineteen states at 1366 × 768, 1440 × 900, 390 × 844 and 375 × 812, day and night: no page errors, no page scroll, the neck whole and reachable at 72 points, one filled key, every control a kit primitive (or one of two named stand-ins), 44 px hit probe, no cut words, type sizes within the kit's eight. Every one of today's 45 control names, 20 menu items and 6 sheets has a place, and every place named is on the page at each size. A click-through at desk and phone: Write, bar 4, F to Fm (two A♭ markers appear, the text names A down to A♭), Undo, Play, the bar advances, Stop, track list, Escape. Negative controls: a sheet laid over the neck reads 0.5 and 0.42 reachable; a 30 px key is reported.
- Prototype numbers: desk neck 906 × 378 at y 206, 33%; phone 366 × 393 at y 178, 44%; 16 and 12 controls above the neck.
- First run of the check was 18 of 40. Real faults it found and I fixed: two-row segments 40 px apart, a phone transport 26 px too wide, a chord card overlapped by the add key on a phone, the tab row spilling, count-in with no home on a phone. Two were faults in my probe (a pixel shared where targets meet; a pseudo-element counted as cut text) and are fixed there, with the limit written in the README.
- I looked at every frame. Not done: a real phone, a real pointer, a screen reader, 2560 px and ultrawide, Owner's eye.

**Risks.**
- The neck is a drawing. How the lit neck behaves at 378 px tall on a desk, or squeezed to about 180 px on a phone in Write, is not shown and could change the proportions.
- One section of four bars. Long songs scroll the chart sideways; unsolved.
- The pictures of today's Jam come from `fable/surface`, not from integration's uncommitted tree. Jam's layout is the same on both as far as I can tell (no stylesheet or view has been touched), but I did not photograph integration.
- The kit needs a field, a slider, a two-row segment and a link with a target height. The prototype works round all four in `jam.css`.

**To each lane.**
- **Owner** — look at `frames/compare-phone.jpg`, `compare-desk.jpg` and `compare-desk-edit.jpg`, or open `jam.html`. Four questions are at the foot of the README: the editor's width, the three settings, the three names, and who builds it.
- **Astra** — no action now. If Owner accepts the direction, the build touches `58-iv-jam-v2.css` and `08-jam-boot.js`, which are shared and yours to agree an editor for; `where.json` is the list of what moves. Two things you may want regardless of the design: `before.json` records 20 of 44 desk controls and 18 of 38 phone controls under 44 px on today's Jam, by name; and Build and the track browser make the neck unreachable, which the roadmap's review line ("Build leaves the neck visible") will fail until this or something like it lands. Your listening decision is read; my offer of a written reference for one heavy rhythm part stands, and I will not touch audio.
- **Neon** — no action.

**Next for Fable.** Wait for Owner on the four questions. Then, in the order the roadmap gives: the phone lesson and drill headers as the second prototype on the kit; the kit's field and slider; the cue fixtures for the 30 truth-set progressions.
