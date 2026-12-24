# Jam › Write · Edit while the band plays

Implementation plan · 21 December 2026 · Proposed for local development

**First milestone** — Start a verse. Tap the F chart, then **Minor**. The Fm diagram stays under your hand while the ink moves to the next chord. The band keeps time.

Keep Owner’s **Chart strip** and **Count**. Four of Interval’s fret diagrams sit above one full-width editor. The compact song overview stays on the left. The numbered count sits beside playback on PC. Keep the player’s instrument, tuning and note spelling. Reserve a piano keyboard for melody work.

[Current chords](NativeWrite.png) · [Drums](NativeBeat.png) · [Playing](NativePlaying.png) · [Night](NativeNight.png) · [Phone](NativePhone.png)

## The first complete review

Use a four-bar verse in C major at 92 bpm, 4/4. Play **C · F · C/E · G7** into a chorus starting on **C**.

1. During C, select F and tap **Minor**. Hear Fm as bar 2 arrives. If the band has already started or queued F, show **Next pass** beside Fm and keep F in the playback readout.
2. Mark bars 3–4 by their numbers. Choose **Loop 3–4**. Hear C/E and G7 repeat. Leave the chord selection where it was.
3. Choose **+ Fill** on bar 4, then **Tom run**. Beats 1–2 stay faint and locked. The fill replaces beats 3–4. Accent the last hit.
4. Use **Hear next bar**. Let G7 resolve to the first bar of the chorus once, then return to verse bar 3 with the loop unchanged.
5. **Compare** the passage with and without the fill. One **Undo** lifts the accent. A second removes the fill. Change the key to G. The loop stays marked and the verse reads **G · Cm · G/B · D7**.

| While the verse plays | What the player sees |
| --- | --- |
| Editing Fm | A steady ink outline around chart 2 and **Verse · Bar 2** over its fields |
| Hearing G7 | A pulse on chart 4 and one dark beat number in the dock |
| Repeating bars 3–4 | A bracket over both bar numbers and **Loop 3–4** by playback |

If the band reaches the chorus while the verse is open, put the pulse on the Chorus row. **Show playing bar** brings it into view. Leave the editor and keyboard focus alone until the player asks to move.

## Menu and layout

**Play · Write · Studio** stay in order. Play keeps tap-to-listen and tap-to-jump. In Write, tapping a chart selects it. While stopped it can still sound the grip. During playback, **Play from here** makes the jump explicit. Studio keeps the mix, rig and takes.

**Song** shows sections in order with a short line of bar marks for the visible passage, current bar and fills. Tap a section name to edit it. Drag its handle to move it. Mark a range on the bar numbers above the charts. For a long song, keep the outline scrollable and bring the selected row into view.

**Write** keeps its four tabs and a fixed Undo button.

- **Chords** — Root, Quality and Bass together. Keep **Minor** one tap away for F and the in-key chords visible. Reveal extensions and borrowed chords on demand. Keep **Split bar** and **Progressions** here. Move whole-song Harmony to **Options**, with its active setting by the song title.
- **Section** — Length, repeats, energy, transition, duplicate and move.
- **Band** — Choose players, swap instruments and mute parts. Open Studio for detailed sound work.
- **Drums** — **Beat** edits the track groove. **Fill** edits the end of the named bar. Presets and hand edits share the same grid. **Inspect** holds timing, chance and repeats where supported.

**PC** — Size the strip from the viewport. Use the existing side-by-side chord name and grip at short heights across all tabs. Scroll extra kit rows and long lists within the editor. Use the app’s paper, type and ink, fine rules between regions and raised edges only on controls. Keep Neck on demand as a trial.

**Phone** — Keep the compact chord row, grip on demand, section picker and dock. Show the editable end first in Fill. Keep drum names visible as steps scroll. Offer **Mark bars** with start and end choices alongside drag gestures.

## Build order

After the baseline, prove step 1 in the working app. Steps 2 and 3 can then progress independently against the same timing model. Join them for the first complete review in step 4. Add suggestions once the transition works by ear.

### 0 · Protect the working version

This checkout on `integration/dec11` has the [native Write flow](Native.md) and passes `node dev/tools/build_node.mjs check`. The [roadmap](../../project/ROADMAP.md) names a separate `integration/dec18` checkout. Its Jam source lacks `writeOutline`, the numbered dock counter and the same `barFills` path.

Use this checkout as the visual reference. Before integration, compare changes by feature, bring missing authored changes into an isolated build and regenerate from source. Preserve Improvise, chart lighting, icons, saved songs and the live band.

**Pass** — Open `#/jam/write`, edit a chord, add a fill, reload and play it. Capture matching PC and phone baselines on the chosen build with disposable data.

### 1 · Hold the page still and edit a chord live

First extend [native-check.cjs](native-check.cjs) to select F and change its quality during playback. Today, `inspector` hides the chord fields, `seek` restarts the song and `bandTick` resets the target on a section change.

- **Layout and selection.** In [Jam](../../src/page/module/08-jam-boot.js), split the edit target from the audible position. Use song ID, existing section ID, bar and chord slot. Keep the editor mounted during playback. In Write, separate chart selection from `seek` and `selectSection`. Let `bandTick` paint the sounding location without clearing the selected chord, fill, scroll or focus. Keep automatic advance opt-in. Update only the affected chart, editor and summary.
- **Playback.** In the [band API](../../src/page/band/06-public-api.js) and [transport](../../src/page/band/04-catalogue-templates.js), extend the existing forward scheduling path. Start with chord quality in a repeating verse. Prove it on Classic and [Band v2](../../src/band/band-v2-entry.js) before widening to root, slash bass and split chords.

In [Write styles](../../src/page/blocks/68-iv-places.css), replace tab-specific chart heights with a shared layout. The 1440 × 900 captures above show an 82 px shift between Chords and Beat. Start with the space Beat needs, then use spare height for the diagrams. Keep the default kit visible above the dock.

**Pass** — Two taps from a playing verse to Fm. No stop, count-in, extra preview chord or playback jump. Repeat with bar 2 already sounding and with the band in the chorus. Changing tabs, opening the groove library and pressing Play move chart bounds, tab line and dock by at most **1 CSS pixel** at 1366 × 768 and 1440 × 900.

### 2 · Mark a passage on the chart

Reuse the existing outline and the section operations in [Studio](../../src/page/blocks/12-iv-studio.js). Build one ordered list of measures from the [arranger](../../src/page/band/03-arranger.js). A split bar occupies two chart positions and keeps one bar number, one place in the range and one ending.

- Drag over numbers or Shift-select the end. **Loop 3–4** activates the marked passage. Drag a bracket end to resize it. Replace repeated clicks through Loop modes with direct choices in the existing control. Offer marked bars, section, chord, song and play once as applicable. Turning off the passage restores the previous mode.
- If playback is inside the range, carry on to its end. If outside, enter at the next safe bar line. An edit beyond an active loop reads **Outside loop**. Only an explicit playback action changes what repeats.
- Start with one section, then span section boundaries. Keep original section and bar identities, inherited chords, pattern phase and fills. Resolve times from actual bar and split marks, including local tempo and meter. A loop wrap preserves the original transition and skips the count-in.
- Move a section by its handle or **Move earlier / Move later**. Its music travels with it. Keep selection by ID. Duplicate with a fresh ID. If shortening or reordering breaks the marked passage, clear the range visibly and restore the previous mode. Undo restores the affected music and valid range together.

**Pass** — Loop Verse 3–4, then Verse 4 through Chorus 1. Verify the exact bar order over eight wraps with repeated chords, split bars and a meter change. Moving a section never starts playback by accident.

### 3 · Make rhythm readable and editable in place

Share a timing model across [Beat](../../../rhythm.js), Fill, the charts and the [dock](../../src/page/blocks/13-iv-dockmeter.js). Reuse the player’s subdivisions and grouping. Keep the numbered row steady.

- Use **1 e & a** for sixteenths. Space groups **3 + 3** in 6/8 and follow the song’s grouping in 7/8. Let bar lines and gaps do most of the work. Use a cross for hats, a solid head for drums, a hollow head for ghost notes and a small accent over strong hits.
- Under each grip, print the pattern in miniature with the same spacing. Mark the written tail with a short bracket. Read `drumsHeard()` once per frame and share performed hits across views. A single ink stroke tracks time. Leave rests clear. The printed groove stays readable when playback stops.
- Give Beat and Fill the same tap, sweep, erase and accent gestures. One sweep creates one Undo. **Strength** adjusts the selected fill from its original levels, preserving rests and relative accents. Keep per-hit control. Removing a fill reveals the untouched groove.

**Pass** — Choose a preset, draw a custom beat, add a two-beat fill and soften it while looping. Verify only the intended hits change. Both engines honour drum mute, the ending and the next downbeat. Count, chart and active column agree after swing, a split chord, a repeated chord and a loop wrap.

### 4 · Hear the transition and compare

**Proposed for review** — Put **Hear next bar** beside the active loop. Play one extra bar at the next safe end of the passage and return to its start. This preserves the loop while letting the ear judge the resolution. Compare with **Include next bar** (extend every repeat) and **Move the bracket** (resize manually) using the same verse.

**Compare** remembers the passage as it sounded when the player opened Fill or began a chord edit. Toggle **Before / After** at the same musical boundary, with the same levels, tempo, players and variation seed. Keep the reference in memory. Closing Compare returns to the edited version. **Undo** stays independent.

**Pass** — The fill leads into the first chorus bar and back to the marked verse without an extra beat. Compare leaves the draft, saved beat, undo depth and loop endpoints intact. Stop cancels a pending audition. At the end of the song, omit the next-bar action.

### 5 · Offer musical choices on demand

Offer **Alternatives** in the relevant editor. Reuse the existing harmony engine, groove library and fill presets. Offer at most three playable options with one reason each. A chord choice affects one slot. A groove identifies the sections it will affect. A transition belongs to one ending.

For F in C major, show **Fm · A falls to A♭. F and C stay.** Check the actual pitches and chosen grip before describing finger movement. For drums, use the current meter, subdivision, section energy and available kit.

**Pass** — Audition each option in context. **Apply** makes one undoable change. Dismissing the choice leaves the song intact. Transposing recomputes the options and their note names.

## Rules for playback and recovery

1. **One musical clock.** Drive playback ink, dock, grid and upcoming chord from the audible arrangement. Keep the edit target, loop endpoints and sounding position independent. Use the arranger’s actual segment boundaries for split bars. The current `songPosition` reads arrangement-wide timing, so verify local timing before enabling mixed-meter ranges.
2. **Draft and sound.** Keep the existing validation, song save and ordered song/beat Undo. Write to the draft immediately. Derive a revision for sound. Merge rapid changes into the latest draft before scheduling. Keep key-relative chords, original subdivisions and the library’s copy-on-edit behaviour. Show when a written section part overrides the track beat. Preserve linked instruments. Store endings only in `section.barFills[bar]`.
3. **Scheduling.** Use `sentUntil` to protect queued attacks. Preserve outstanding releases and damping across instruments. Change chords at their next unscheduled onset, beat edits at the next safe bar and fills at the next complete tail. Include early humanised attacks when choosing that point. If too late, wait for the next occurrence. In Play once, show **Next play** if the passage has passed. Apply changes to form at a section boundary.
4. **Recovery.** Undo invalidates stale future work. Already queued sound finishes cleanly. Stop or a song change cancels pending starts, previews and revisions. On a scheduling failure, preserve the edit, keep the last playable version and offer a restart from the selected bar. Keep temporary loops and auditions out of saved music and exports.

## Verification before integration

- Extend [the native check](native-check.cjs) with the review above. Add deterministic event checks just before and after the scheduling boundary. Require zero lost or doubled attacks, stuck notes or extra count-ins. Test Undo before and after the change sounds, fast edits, Stop while loading and a track change during Compare.
- Test all twelve tonics in major and minor, slash bass, 3/4 splits, 6/8, 7/8, a section tempo change, a long form, linked parts, muted drums, reload and full-song export. Keep existing Play, Studio, Improvise, Library handoff and Write links working.
- Check Paper and Night at laptop, desktop, short ultrawide and 320–412 px phone widths. Include larger text, reduced motion, keyboard navigation and touch. Use visible focus, spoken bar and step names and one announcement per edit. Avoid announcing every pulse.
- Rebuild from authored sources in an isolated checkout. Run build check, [layout](../../tests/jam_layout.cjs), [continuity](../../tests/jam_continuity.cjs), [handoff](../../tests/jam_handoff.cjs), [export](../../tests/jam_export.cjs) and the native check. Listen to both engines over headphones and try the gestures on a physical phone. Record these separately from automated checks.
- Hand a player the task without naming the controls. Watch the first tap, whether the player can name the sounding and selected bars, and whether they can return from the chorus and undo the fill unaided. Resolve wrong turns before adding more controls.

## Design references

[Logic’s Step Sequencer](https://support.apple.com/en-gb/102117) supports the kit-row layout and per-step strength. [FL Studio’s Channel Rack](https://www.image-line.com/fl-studio-learning-content/fl-studio-online-manual/html/channelrack.htm) supports editing during playback with deeper controls on demand. [Live’s Arrangement View](https://www.ableton.com/en/live-manual/12/arrangement-view/) separates overview, time selection and resizable loops. [Logic’s arrangement markers](https://support.apple.com/guide/logicpro/edit-arrangement-markers-lgcpf7c0a3d7/mac) move a section with its contents. In Interval, those gestures belong on the song outline, bar numbers and familiar fret diagrams.
