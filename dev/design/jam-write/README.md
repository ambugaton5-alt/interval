# Jam · Write

**Overhaul plan · 18 December 2026 · Local design review**  
[Try the chord study](review.html) · [See it at 390 px](preview.png) · [Run the baseline](baseline.cjs) · [Research](#research-and-its-limits) · [Delivery](#delivery-order)

**Keep the musician’s place.** The first release should make changing a single chord as comfortable as trying one on an instrument. Keep the chart in view, sound the choice, show what moved, and leave the next decision with the player. Use the same selection to build a verse, change a part and shape a beat.

**Owner’s decision, 18 December.** Stay on the edited chord. Offer **Auto-advance** for a run of chords. The study demonstrates this choice. Current Jam still advances after a palette tap. Other details below are proposals for review. No changes to shipping software, storage or release status.

## The first minute

Imagine a verse that goes **C · F · C · G**. The F sounds a little too bright on the second pass.

1. Open **Write**, tap the F in bar 2, then **Fm**. The chord sounds once. The outline stays on bar 2. On the neck, show the actual sounding notes. In this voicing A falls to A♭ while F and C stay put.
2. Tap **Hear change**. Hear F then Fm at the same level and pace. Tap **Play** to hear the verse. Going back to C lets the A♭ fall to G. Keep the same players and feel so the ear can judge one difference.
3. **Undo** brings back F at the same address. **Redo** restores Fm. To keep both versions, duplicate the verse before editing or use **Save version** for the whole song.
4. With **Auto-advance** on, select bar 1 and tap **C · Am · Dm · G**. Four taps fill four bars. Leave the cursor on the last change. Never wrap over the start.

The [standalone study](review.html) starts at step 1 with F selected. It includes the eight chord buttons, a moving playback mark, comparison, history and Stop. The tones are synthesized. It deliberately omits the neck, editing of song structure, persistence and the actual band. It tests one interaction, not the fit or sound of the entire app.

### What earns its space

| Keep in reach | Show when selected | Open on request |
|---|---|---|
| Current section, chart, neck, Play/Stop, Undo, four Write tabs | Bar and change, common chords, Auto-advance, last edit | Quality, bass, split, Hold previous, full palette, progressions, Circle |
| Section name and length | Duplicate, rename, move, loop | Meter, tempo, transition, overrides, ending, arc |
| Player and part | Mute, Swap, scope | Lock, Lead where supported, engine, link to Studio |
| Groove name and source | Edit beat, follow the band | Pattern, accents, variation, reset and scope |

Keep **Play · Write · Studio** in order. Keep **Chords · Section · Band · Drums** inside Write. Play remains a safe place to follow the chart. Retain the single transport, the uncovered neck and the familiar paper, type, lighting and contact marks. Preserve the [names](../../project/direction/NAMES.md), [music direction](../../project/direction/MUSIC.md) and [recovery requirements](../../project/direction/IMPLEMENTATION.md).

## What happens today

I measured the served checkout on `integration/dec11`, base `bc21e71` with extensive local edits. This is a working-copy observation. The commit alone will give different results. The checks used Chrome 159.0.8154.60, fresh contexts, muted output, no permissions, blocked service workers, local resources and the default four-chord loop **C · G · Am · F**. Counts below are button centres hit by the browser after entering Write and settling for 700 ms, before manual scrolling. They measure reachability, not successful use by a person.

| Viewport | Chord choices reached | Quality buttons reached |
|---|---:|---:|
| 320 × 568 | 0 of 21 | 0 of 5 |
| 390 × 844 | 5 of 21 | 5 of 5 |
| 412 × 749 | 5 of 21 | 5 of 5 |
| 808 × 325 | 4 of 21 | 4 of 5 |
| 1100 × 768 | 21 of 21 | 5 of 5 |
| 1366 × 768 | 21 of 21 | 5 of 5 |

Play and Undo centres were exposed at all six sizes. The local 21-button count is for C major. Other scales have different palettes. The short-screen problem calls for changing which actions come first. Desktop already has room for a bigger palette.

**One intention, two results.** At 390 px I chose bar 2 and tapped Fm. Jam wrote Fm, selected bar 3 and left keyboard focus on the page body. Undo restored G but kept bar 3 selected. Choosing F then Minor instead left F in bar 2. Minor targeted Am in bar 3, an apparent no-op that consumed an Undo. The root and quality paths in [Jam boot](../../src/page/module/08-jam-boot.js#L3549) handle selection and audition differently. The [history path](../../src/page/module/08-jam-boot.js#L269) pushes even an empty field diff.

**Two editors disagree.** In a disposable first bar, C · Cm · Cm7 and then C · Cm · Cm7 · Cmaj7 survived browser reload. Chords gave the final three cells the same “Half bar 1b” position. Section’s expanded chart offered only C and Cm. Its [chart and picker](../../src/page/blocks/12-iv-studio.js#L354) enumerate two halves, with a two-to-one toggle that can replace a longer array. The section summary also drops internal changes. Hide that destructive shortcut on larger bars immediately. Keep access to bass, extended qualities, holds and repeats when retiring the extra picker.

**Count and time are different tests.** The [roadmap](../../project/ROADMAP.md) still describes a third-change guard. The current [bar tests](../../tests/bar_guard.mjs#L126) reject a fifth and pass 14/14. The four-change fixture covers 4/4. In a separate probe I passed synthetic one-bar songs through `buildSong` and `arrange` at 120 bpm. These are returned marks, not a recording.

| Meter | Two starts, seconds | Three starts | Four starts | End |
|---|---|---|---|---:|
| 4/4 | 0, 1 | 0, .5, 1.5 | 0, .5, 1, 1.5 | 2 |
| 3/4 | 0, 1 | 0, .5, 1 | **0, .5, 1, 1** | 1.5 |
| 5/4 | 0, 1.5 | 0, 1, 1.5 | 0, .5, 1.5, 2 | 2.5 |
| 6/8 | 0, .5 | **0, .5, .5** | **0, .5, .5, 1** | 1 |
| 7/8 | 0, 1 | 0, .5, 1.25 | 0, .5, 1, 1.25 | 1.75 |

[The arranger](../../src/page/band/03-arranger.js#L984) rounds boundaries to beats. [6/8 counts two dotted quarters](../../src/page/band/02-styles-grooves.js#L616). Some starts coincide, and the last 6/8 change lands at the end. Three in 4/4 currently means beats **1, 2, 4**. Drawing equal thirds would mislead. Fix this before expanding timing options.

**Other friction.** Chords currently asks the player to stop during playback. Section exposes chord entry again alongside timing, energy, riff and local composition tools. Band contains part choices, mix, room and rig controls. Drums starts with a useful summary and **Edit beat**. Keep that simple path and bring the other tabs closer to it. These are observations from the running inspector and [Studio source](../../src/page/blocks/12-iv-studio.js#L1035). Whether players find an action hard requires a player trial.

## How Write should work

### Chords · one place to make a change

- **Select.** A tap on the chart sets one section, bar and change. A persistent outline marks the edit. A separate short underline marks what is sounding. Give both a text equivalent. A moving playhead never drags an edit target away. Return from another tab, Studio, Circle or a cancelled preview to the same address and scroll position.
- **Choose.** In C major use a stable, two-row group of seven diatonic chords and a useful eighth choice such as Fm. Lead with chord names, put numerals beneath, and offer **All chords** for chromatic roots, quality and slash bass. Keep the layout steady as harmony changes. Use the effective section key, mode and spelling. Do not invent a seven-chord layout for every scale. Use existing verified candidates and keep the full picker available.
- **Refine.** The current symbol opens **Quality** and **Bass**. Show the resulting symbols, including the accidental and bass, before selection. Support the union of today’s two pickers. Change only the requested field. If replacing the whole chord also changes an explicit bass, show the full result. Provide a full symbol entry field for keyboards after parser round-trip tests. Reject unknown text in place with the original unchanged.
- **Advance.** Default off. When on, a complete pad choice or accepted typed symbol advances exactly one existing change, even if the player repeats the same chord. Quality, bass, audition, undo and rejected edits never advance. Advance inside a split bar first. End at the final change of this section. Keep the switch visible. Proposed scope is this Write session only. Never infer it from speed or a long press.
- **Listen.** A tap on an unchanged pad auditions once and creates no history. A changed chord auditions the selected voicing once. **Hear change** compares the last committed pair and names its bar, even if the cursor advanced. Stop or a new audition cancels the earlier one. Use the current instrument, tuning, capo and playable range. When a grip is unavailable, identify any alternate sound and omit impossible string marks.
- **Discover.** Let **Alternatives** offer a small optional set based on the neighbours. For F before C, compare Fm or Fmaj7 and explain the actual changed pitches on demand. Use existing theory first. Keep chromatic choices available without a recommendation. Never silently rewrite the score. Show **As written · Added color · Swapped chords** as whole-song playback choices with written and sounding symbols distinguished.
- **Write time.** Tap **Split bar** to see legal starts for the active meter. Preview the resulting beats and which duration will shrink. Select the new change after insertion. Remove acts on the selected change, with a clear survivor. Never turn the add button into “keep only the first chord” when full. A hold carries the preceding harmony, including its bass. Specify what happens at a section loop boundary and disable an unresolved hold at song start.

**Fast path.** Four bars by touch take one initial selection and four pad taps with Auto-advance enabled. With a hardware keyboard, arrows move within the chart, Enter opens the symbol field, Escape cancels it and Tab leaves the group. Preserve browser and app shortcuts in text inputs. Expose Undo and Redo to touch and conventional platform shortcuts. Keep focus on the activated pad after a redraw. Announce the edited address, result and next selection once.

### Section · build a second idea

Start with a strip of named sections and their lengths. Select Verse, **Duplicate**, rename the copy Chorus, change its last bar, then **Loop section** or **Play song**. Copy gets a new ID, independent editable content and the same initial sound. Keep **Earlier** and **Later** beside optional drag. Expose **Add section** with an explicit choice of blank or copied changes.

Make the compact chart a faithful summary. Tapping a change opens **Chords** there. Preserve the last selection on return. Show **Song** and **This section** beside inherited timing, energy and player overrides. Make **Use song setting** reversible. Keep transition, meter, tempo, groove and ending accessible. Group arc, riff grid and Co-Write behind deliberate actions. Leave local generation disconnected until requested. Generated material enters a preview, with an explicit destination and Cancel.

For shortening, repeat-to-end, pasting over music or applying a progression, show the exact affected bars and offer a short preview. One Apply creates one Undo. A progression chosen from bar 3 must say whether it replaces the section or fills a marked range. Default to a safe new section when the lengths conflict. Never truncate unseen changes or silently retime another part.

### Band · decide who plays what

Give each player a row with instrument, part and state. Start with **Mute** and **Swap**. A guitarist can take the guitar part without losing the written part, voice or rig. A section override says which section it affects. **Lock** only appears where a style recast actually preserves that player. **Lead** requires a supported part. Keep current engine selection under details. Compare a recast before it changes meter, swing or parts.

Move the full level, room, tone and rig surfaces to the shared Studio owner. Link **Band mix** and **Rig** directly to the right player. Leave a short working route back. Preserve legacy Band links. A round trip during playback must retain transport identity, mutes, position, draft, history and held releases.

### Drums · hear the smallest useful change

Keep the existing “Following the band” state, groove name and **Edit beat**. First edit makes a private copy of the groove. Show kick, snare and hats first, with the remaining voices below. Group by the actual meter. Tap to toggle, use an explicit Accent action, and offer keyboard steps. One painted stroke is one Undo. Cancelled touches leave no stray hits. No drag-only actions.

Show **Song** beside a song-wide beat. Expose **This section** only when stored, restored and exported faithfully. Prevent a shared beat ID from changing another song. Audition one bar, compare with the source groove and let **Follow band** restore the original relationship without deleting the custom beat. Style or meter changes preview any remapping first.

## Fit, touch and sound

**Portrait.** Keep the section and selected bar anchored above the uncovered neck. Put the common chord group ahead of less frequent tools. At 390 × 844 and 412 × 749 aim for both rows, Undo and Stop without scrolling. At 320 × 568 start with one reachable row and a labelled expansion. If the neck and dock cannot coexist with it, try a dedicated **Edit chords** view with the selected bar and transport fixed, and a single return to the full neck. Compare with the current scroll first. Never shrink instrument contacts or cover strings to force a fit.

**Landscape and desktop.** At 808 × 325 try a side inspector with a scrolling interior. On PC fit twelve complete frets beyond the open strings in both Play and Write. Use spare width for the full palette or a second line of section context. Reduce secondary prose before reducing hit areas. Test 1100 px around the current toolbar work. At 200% zoom choose the compact layout. No essential action depends on hover, colour, motion or dragging.

**Feel.** A press changes the button surface immediately. Release inside commits. Sliding away or scrolling cancels. Keep the selected outline still. A small sounding mark follows the audio clock and clears on Stop. Let the existing string response show the changed voice. No extra success chime. Respect reduced motion, sound settings and the existing touch preferences. Avoid duplicate browser and pointer activations.

**Measure separately.** Proposed engineering targets for a warm pad are feedback by the next rendered frame and p95 input-to-scheduled-onset under 30 ms. This measures scheduling, not speaker latency. Record actual onset and jitter by output route on hardware, with cold and warm samples separated. Pair the same chords, timbre and level across versions. If a detailed instrument is late, allow cancellation and suppress stale auditions. Do not play a delayed second attack. Compare Day and Night, Standard and High, under simultaneous neck lighting and playback. Keep the first-Play and route budgets intact.

## Delivery order

Sequence by risk and player value. Each row can ship behind its own switch after review. Stop at the first useful slice for a playing session before expanding.

| Priority | Work and dependencies | Proof before proceeding |
|---|---|---|
| **0 · Chart integrity** | Freeze a disposable candidate. Turn the reproduced errors into tests. Derive both displays from one list of changes. Block newly created collisions, including through meter changes. | Every existing change is visible and named. Unsafe edits leave the original intact. Regression fixtures cover the five meters above. |
| **1 · First playable slice** | Stopped editing, Stay, optional Auto-advance, common pads, full quality and bass access, instant audition, Hear change, no-op filtering, Undo and focus. Start with a four-bar verse. | F then Minor and direct Fm give identical bar 2. Another tap leaves history unchanged. Four pads fill four bars. Test on a real phone with an instrument. |
| **2 · One song** | Complete picker parity, redirect Section’s second editor, add repeatable Redo, section copy and reorder, progression preview, saved version and return. | Duplicate a verse, change the ending, reopen both versions, mark two bars for Practice and return. Compare Circle, chart, active notes, saved form and WAV. |
| **3 · One band** | Verify Band and Studio routes before removing duplicate mix surfaces. Make drum copies safe. Scope part and pattern edits explicitly. | Take guitar, change a beat, open Rig, return and Undo in order. No second transport, changed sibling song or missing release. |
| **4 · Flexible timing and live edits** | Prove explicit spans and old-reader handling in isolation. Then compare queued changes on a playing loop. | Exact starts and durations survive every consumer. Cancel, Stop, Undo, loop seams, finite endings and export agree under load. |
| **5 · Optional depth** | Typed sequences, range operations, contextual alternatives and more advanced composition previews, ranked by observed demand. | A frequent task gets faster or a meaningful new musical choice becomes possible. First use stays simple. |

### Implementation boundaries

1. **Selection and timing.** In [Jam boot](../../src/page/module/08-jam-boot.js#L1599) separate the edit address from playback position and start position. Resolve song ID, revision, section ID, bar and change index against the current document. Translate legacy `half` at the boundary. After reordering follow the section ID. After removal choose the nearest valid neighbour. Store the before and after selection with each operation. Use a single ordered list for chart, Section, spoken labels, cursor, beat display and marks. Use “Verse, bar 1, change 3 of 4, C minor seventh”.
2. **Timing guard.** First compute actual boundaries with the arranger’s meter rules. Require increasing starts, positive duration, no overlaps and exact coverage of the bar. Test every supported meter, subdivision, section override and entry point. Until proven, disable only unsupported creation or conversion. Preserve existing data including ambiguous bars. Offer review on a copy and original backup. Never silently quantize a saved song. Later add versioned rational offsets tied to the meter, with deterministic conversion to engine steps and the same event plan for neck, Circle, previews, loops, Practice and export. Keep the existing upper count until all paths support more.
3. **History and saves.** Route palette, quality, bass, Section and keyboard actions through one validated command. Reject invalid changes before moving focus or sounding a false result. Skip identical edits. Keep ordered history across song, harmony, beat and browser operations, with field-specific reversal and a new edit clearing Redo. Use [existing revision and draft checks](../../src/page/band/06-public-api.js#L363). A refused write keeps the recoverable draft and identifies its state. Offer Retry or Save copy where supported. An older tab cannot overwrite a newer version. Keep previews outside the original and undo stack until Apply.
4. **Playback.** Keep chord writes stopped in the first slice with a direct **Stop to edit** action. Do not silently stop a running song on tab entry. Later queue a single revision for an explicit future boundary, initially the next loop pass. Display “Next pass · Verse, bar 2” and Cancel. If the loop has no next pass, offer stopped editing. Before the boundary Cancel discards the proposal. After it, Undo schedules the inverse. Stop invalidates pending starts, audio loads and edits. Inspect [updateLoop](../../src/page/band/06-public-api.js#L13) and [transport scheduling](../../src/page/band/05-transport-io.js) before extending the special handoff behaviour. Never rebuild a sounding voice for a visual change.
5. **Performance.** Keep the first Jam visit light. Lazy-load deeper Write tools on entry, keep offline paths and versioned assets coherent, and update touched nodes in place. Avoid rebuilding the neck, chart and all controls per pad. Profile before changing the renderer. The [roadmap](../../project/ROADMAP.md) reports less than 1 KB of Day Jam headroom at its baseline. Remeasure this checkout before budgeting. Do not rely on a historical number.
6. **Ownership and rollback.** Coordinate Jam boot, [Studio](../../src/page/blocks/12-iv-studio.js), [Jam styles](../../src/page/blocks/58-iv-jam-v2.css), [place layout](../../src/page/blocks/68-iv-places.css), [arranger](../../src/page/band/03-arranger.js) and test changes with Neon and Integration before editing. Retain [store compatibility](../../src/page/blocks/00-iv-store.js). Do not touch the corpus for this work. Keep changes in source and regenerate in an isolated candidate with both builders. Disable new writes first on rollback. Retain a compatible snapshot and an export path for newer music. Revert matching assets, worker and manifest together. Release needs its own decision.

### Checks that decide the design

**Existing baseline.** From the checkout root, with Chrome and Playwright available to Node, run `node dev/design/jam-write/baseline.cjs`. Add `390` for the edit, meter and reload probes alone. It prints observations, checks chart and count equality across reload, and flags page exceptions. It intentionally reports the broken cases so it can run on the current build. It is not a comprehensive regression gate. The other executed check for music was `node --test dev/tests/bar_guard.mjs`.

**Proposed regression work.** Add strict expectations to the [bar](../../tests/bar_guard.mjs), [layout](../../tests/jam_layout.cjs), [continuity](../../tests/jam_continuity.cjs), [handoff](../../tests/jam_handoff.cjs), [transfer](../../tests/jam_transfer.cjs), [recall](../../tests/jam_transfer_recall.cjs) and [export](../../tests/jam_export.cjs) suites. In addition to the six widths above use tablet, 1440 desktop, short landscape, 200% text, both themes, reduced motion, keyboard-only and screen reader. Include guitar, bass, high-G ukulele, banjo, altered tuning, capo, long slash symbols, identical adjacent changes and a held chord at a boundary.

| Exercise | Pass condition |
|---|---|
| C · G · Am · F, bar 2 → F → Minor | Fm in 2. Am untouched. Undo once yields F, twice G. Direct Fm takes one Undo. Cursor and focus remain intentional. |
| Enter four chords, then split a bar | Auto-advance visits every existing slot once, stays at the end, never overwrites bar 1. Both views identify every change uniquely. |
| Add or remove a change, switch meter, transpose or follow Circle | No coincident starts, wrong bass, duplicate positions or silent truncation. Declined conversions leave stored bytes and cursor unchanged. |
| Repeat, shorten, duplicate, move, return from Studio | Exact range preview. One Undo per operation. Reopen to the same music. Independent tempo or mix moves survive a chord Undo. |
| Save refused, two tabs, legacy link, offline reopen, interrupted save | Draft recoverable. Original, pin, instrument and other tab survive. No claim of successful persistence until verified. |
| Playing, Stop during load, late swap, export while editing | Stop remains reachable. No late restart or stuck voice. Export uses a captured revision, specified bars and the same ending. Decode the WAV to verify attacks. |

**Player trial.** Start with eight players, four who mostly play by ear and four who write charts regularly. Alternate which version they see first. Rotate equivalent progressions between versions. Ask them to change one chord, enter a new loop, make a contrasting chorus, take out the guitar and change the groove. Give no tour. Include one-handed phone use with an instrument and a desktop keyboard pass. Ask which bar would change next and what they expect Undo to do. Then leave two minutes for their own idea.

Provisional thresholds for a second round are at least 7 of 8 completing the first edit unaided within 15 seconds of entering Write, no unnoticed wrong-bar writes, all eight able to recover the original, and no slowdown for experienced sequence entry with Auto-advance. Record scrolls, wrong targets, time to first intended sound, recovery steps, and whether each player could compare two ideas without losing the first. Ask which version they would keep using and why. A small study guides the next iteration. It cannot establish a population preference. Keep notes anonymous and local. No recordings required.

## Research and its limits

These sources inform specific decisions. Product manuals describe working patterns. They do not establish a universal best interaction.

- [iReal Pro editor controls](https://technimo.helpshift.com/hc/en/3-ireal-pro/faq/245-editor-controls/?l=en&p=android&s=player) combines measure selection, typed chords and a quality list. Borrow the single point of entry and safe duplication. A dense symbol keyboard would crowd Interval’s neck.
- [Dorico chord input](https://www.steinberg.help/r/dorico/doricofirststeps/6.2/en/dorico_first_steps/topics/first_steps_further_notations/first_steps_chord_symbols_adding_t.html) keeps the input open across a sequence and lets the writer advance intentionally. Carry that speed into the optional sequential path. Owner’s choice sets the default.
- [GarageBand for iPhone song sections](https://support.apple.com/en-ca/guide/garageband-iphone/chs3c3ef5dc/ios) supports duplicating, arranging and hearing a single section or the song. Make a copied verse the shortest path to a contrasting chorus.
- [Ableton Live launch quantization](https://www.ableton.com/en/live-manual/12/launching-clips/) offers a useful distinction between the request and the moment the music changes. Start with one clearly announced boundary. Additional launch settings can wait.
- [Cubase Chord Assistant](https://www.steinberg.help/r/cubase-artist/15.0/en/cubase_nuendo/topics/chord_pads/chord_pads_chord_assistant_c.html) anchors suggestions to a chosen pad. [Huang, Duvenaud and Gajos, ChordRipple](https://www.eecs.harvard.edu/~kgajos/papers/2016/huang16chordripple.pdf) reported more adventurous choices in small studies with music students. Test a few audible alternatives. Adventurousness alone cannot measure musical satisfaction.
- [Jack, Stockman and McPherson, latency and instrument quality](https://andrewmcpherson.org/instrumentslab-data/data/andrew/jack_am2016.pdf) found worse subjective ratings in the 20 ms and jittered 10 ms conditions relative to zero on a percussive instrument. Measure delay and variability separately. Their findings cannot set a universal browser chord-pad threshold.
- [WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) guide touch and keyboard checks. Aim for 44 × 44 CSS px on primary actions. Check the 24 × 24 AA criterion and its exceptions for all remaining targets. Provide tap alternatives to dragging and keep focus clear of the dock.

**Recommended first review.** Use the study to try F → Fm, return to F, then write a run. In the first integrated candidate repeat that exact task with the real neck and band. Judge whether the ear can follow the difference and the hand can find its way back.

