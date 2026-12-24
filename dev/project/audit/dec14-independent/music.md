# Can a player trust the song, chart and sound?

[Audit summary](README.md) · [First practice](practice.md) · [Remaining work](roadmap.md) · [Checks](verification.md)

The most serious fault is ordinary navigation writing an older song over a newer one. A second risk runs through several apparently separate features. They reconstruct the music from a bar number, a position fraction, a saved reference or current settings after the underlying song has already changed.

## The control case

The normal Circle handoff is worth retaining. The frozen Chrome suite passed keeping and recovering a sketch, a guarded third change, preview cancellation, the selected section and split-bar chord loops. In a separate source exercise, a C–G–Am–F original survived creating a C–F–G–C copy, changing IV to iv, reopening and transposing. The pitch classes went from F–A–C to F–A♭–C, then G–B♭–D in D. That result used the song APIs. Re-saving a prior document in that exercise did not demonstrate persistent UI Undo.

The cases below examine what happens around that path. Reproduce them only with disposable profiles and synthetic music.

## Protect saved work first

### M1 · Opening a Home pin silently replaces a newer edit

**Release blocker, reproduced twice in Chrome.** On the final run the test used the visible Pin button, the normal Jam edit handler and a real Home link. It set up a named song ending on IV, pinned it, changed the title and last chord to iv, waited for storage to settle, opened Home, clicked the pin and reloaded.

| Checkpoint | Stored title | Last chord | Revised copies in Songs | Song Undo depth |
| --- | --- | --- | ---: | ---: |
| Before opening pin | Revised | minor | 1 | 1 |
| After opening pin | Original | major | 0 | 0 |
| After reload | Original | major | 0 | 0 |

[Stand](../../../src/stand/stand.js) 169–176 captures the song. Lines 292–299 and 324–350 exempt an unpinned Jam checkpoint from replay, but an actual pin dispatches its saved snapshot after a delay. [Jam](../../../src/page/module/08-jam-boot.js) 22 and 406–425 saves the clone under the existing ID. Opening that ID clears song Undo at 296. This shows loss in the ordinary library and edit history. A previously exported backup or separate explicit version could still help.

**Fix first.** Distinguish opening a location from replacing music. Resolve a pin by stable ID and revision. When the saved snapshot differs, offer open current, audition pinned, or keep pinned as a separate copy. Make replacing the current document explicit and recoverable. Test an edited, renamed, deleted and independently revised song. Leave Jam again during the delayed restore. No visit should silently alter saved bytes, restart playback or empty Undo for an in-progress edit.

### M2 · Different beats can both report success while one is lost

**Release blocker, reproduced in two Chrome tabs.** With a shared disposable origin, two sequential calls to `saveBeat` retained both IDs. To reproduce a collision, hold the real `interval.band.v1` Web Lock briefly, queue a different new beat from each tab, then release it. Both `settled()` results were true. The fourth ID survived, the third was absent immediately and after reload. The timing is deliberately forced. Ordinary frequency is unknown.

[Persistence](../../../src/page/band/05-transport-io.js) 817–845 checks revisions by song. Other changed top-level properties replace the whole value. [Beat save](../../../src/page/band/06-public-api.js) 908–916 constructs a complete map. A source probe with concurrent bass and guitar gains also lost the first change. Serializing writes alone cannot recover fields computed from an older document.

**Acceptance.** Merge independent beat IDs against the latest data inside the lock. Detect edits to the same ID, deletion versus edit, and conflicting part settings. Preserve a named copy or report a conflict on a true collision. Compare both tabs after restart and with the lock API unavailable. Keep the working same-song conflict and draft tests.

### M3 · Version restore can undo the selection while leaving the wrong song overwritten

**Source reproduction with storage and view substitutes.** Save a version of song B ending on F. Change B to Fm, then open A. From A restore B's older version and press Undo. A returns, but B remains at F after restart. [Track browser](../../../src/band/track-browser.js) 630–640 snapshots the active song before applying the version. [Jam](../../../src/page/module/08-jam-boot.js) 421–425 and 1615–1635 writes the target and restores the former selection. Those are different records.

A second source case held a custom rhythm by `beatId`. Editing or deleting that beat changed what the version recovered. See Jam 375–405 and 437–440. Decide which rhythm and rig dependencies belong to a version. Preserve their exact values or present the missing dependency before playing. Store the previous target revision and former selection separately. Verify both after Undo, restart and version rollover.

### M4 · Undo and current context can rewrite each other

**Source reproduction with the real band and simulated context notifications.** A keeps a new sketch from C at 95 bpm. B changes the original to D at 137. A receives that newer library revision. A then presses handoff Undo. Both writes succeed, but the original reopens at C and 95. The selection-only branch in [Jam](../../../src/page/module/08-jam-boot.js) 1626–1631 fetches the latest song while 454–462 still applies the old context. A silent update can notify the Jam writer. Inspect [context](../../../src/page/module/02-context-audio.js) 17–22 and Jam 39–89. In another source case, editing F to Fm, transposing, then pressing song Undo left displayed and persisted keys different. A metre change produced the same class of discrepancy.

**Acceptance.** Navigation and Undo need explicit intent. Reopen the latest original without replaying obsolete settings into it. Apply a music edit and its context as one operation. A separate-tab transpose must survive a selection-only Undo byte for byte. Assert the key, tempo and metre in the displayed chart, stored song, scheduler and reopened copy together.

### M5 · Restore validates fewer song shapes than playback

**Chrome comparison and in-memory restore.** A format-1 backup with three array entries in section 1 bar 2 is refused. The equivalent section using `roman: "I V/7,vi,IV"` passed `IntervalStore.read`. The band rejected both with the same section and bar. A source test also staged and applied the Roman backup before that refusal. Undo restored the old bytes. An unsupported chart nested in a saved track version bypassed the top-level validation as well.

[Store](../../../src/page/blocks/00-iv-store.js) 104–139, 183–192 and 222–240 checks array cells under the main song map. [Arranger](../../../src/page/band/03-arranger.js) 51–64 recognizes Roman strings too. These are deliberately constructed imports. There is no evidence here of normal editing silently truncating every third change.

**Acceptance.** Normalize every accepted representation before any replacement. Inspect songs, versions, pins, drafts and handoff payloads with one side-effect-free validator available at boot. Return the record, section and bar. Verify all prior keys are unchanged on failure and old unsupported originals can still be exported or recovered. Include incomplete `practice.v3` level records. A source probe accepted `x["find-note"]={lv:1}` and later dereferenced a missing level map in [Practice](../../../../practice.js) 377 and 786.

### M6 · A downloaded shelf draft lacks a restore route

**Source reproduction.** Refuse a version-shelf save and use Export draft. Passing that file to Settings returns `no-format`. Compare [track browser](../../../src/band/track-browser.js) 153–158 and 569–602 with [Jam](../../../src/page/module/08-jam-boot.js) 1829–1838 and [backup parsing](../../../src/page/blocks/00-iv-store.js) 142–156. The main draft path produces a backup. The shelf path produces a different object. Existing retry coverage is valuable, but saving a file alone does not prove future recovery.

Supply a validated import-as-copy action for a single draft or emit a supported file with unambiguous recovery instructions. Close the original tab, use only the downloaded file in a clean profile, compare title, section, changes, rhythm, mix and rig. A single draft should never require overwriting the entire library.

## Use the music that actually sounds

### M7 · A split bar shifts the Circle target labels

**Reproduced in Chrome.** In a four-bar song `I | IV,iv | V | I`, open the Jam Fifths Compass. The bar buttons read `1 · I`, `2 · IV`, `3 · iv`, `4 · V`. Selecting the third button and applying iv yielded `I | IV,iv | iv | I`. The G was replaced although the button said iv. The second change of bar two had displaced every later label. Applying to a split bar can also replace that whole cell.

[Jam](../../../src/page/module/08-jam-boot.js) 2210–2219, 2242–2257, 2280–2289 and 2334–2338 uses a flattened change index as a bar label, then writes the actual bar. Expose a section, bar and segment target. Spell out when the action replaces the entire bar. Exercise a slash bass, a split before the target, both halves of the target, a repeated section, bars beyond eight, audition, Cancel, Apply and Undo.

### M8 · The chord indicator can lead the actual change

**Source reproduction.** At 60 bpm in 3/4, a split F/Fm bar changed at 2.00 s in the arranged marks. At 1.65 s the public position already reported the second change while the mark was still F. The source tests also disagreed in 5/4 and 7/8. The 4/4 and 6/8 controls agreed.

[Arranger](../../../src/page/band/03-arranger.js) 647–657 aligns a half-bar to a beat. [Position](../../../src/page/band/06-public-api.js) 193–205 divides elapsed time by equal fractions. [Jam](../../../src/page/module/08-jam-boot.js) 1136–1173 consumes the computed index. Resolve position, seek, chord name, highlight and cue from the same timed marks. Sample one frame before, at and after every split and loop boundary. Include count-in, tempo change, muted sections and seek into a held note.

### M9 · Written and sounding chords diverge after substitution

**Source reproduction.** In Swapped chords, C–F–G–C produced Cmaj7–Fmaj7–D♭7–Cmaj7 marks. Jam's names still gave the written C–F–G–C. Showing a written chart is useful. A next-note instruction or Partner response needs to be explicit about which music it means. [Arranger](../../../src/page/band/03-arranger.js) 498–502, [Jam](../../../src/page/module/08-jam-boot.js) 493–557, 1254–1261 and 4386–4428, and [Partner](../../../../partner.js) 4021–4043 use different inputs. Section-local next-change logic also needs through-play coverage.

The F → Fm lesson compares a chord before and after an edit. A next-chord cue compares Fm to G. They answer different questions. Preserve the prior voicing long enough to show A falling to A♭ when those tones are actually present. Otherwise use pitch-class language without promising a specific finger. Test Written, Added color and Swapped with an explicit section boundary, then transpose and compare the sounding pitches, printed notes, spoken cue and Partner answer.

### M10 · The paired WAV and MIDI can describe different arrangements

**Source reproduction with intercepted rendering.** Start a paired C–Fm–G–C export at 95 bpm, seed 1. Switch to Swapped chords at 50% progress. The event list sent to the WAV worker matched the original plan. The MIDI bytes matched a separately generated Cmaj7–Fm–D♭7–Cmaj7 plan. With settings unchanged, both agreed. The probe intercepted worker input and MIDI bytes. It did not render or hear a WAV, or establish that every UI permits a concurrent edit.

[Export](../../../src/page/band/06-public-api.js) 344–349 awaits rendering before constructing MIDI. [Transport](../../../src/page/band/05-transport-io.js) 109–115 and 186–187 arranges again and the arranger reads current preferences. Freeze the resolved events, seed, form, tempo, harmony, mix and rig once. Render both representations from that immutable plan. Continue allowing the player to edit independently. Test note times, pitch, final releases and metadata during a concurrent change. The player's monitor volume should remain independent of the rendered music.

### M11 · A recycled voice can receive an old guitar release

**Reproduced by the existing test at 44.1 and 48 kHz.** The [ensemble study](../../../tests/ensemble_study.cjs) 64–69 explicitly expects the baseline fault and verifies the two trial protections. Its green status means the defect is reproducible. It does not certify a production fix. An ended guitar sample frees an object still referenced by its string. A later damp can reach the new occupant. Compare [allocation and note starts](../../../src/audio/band-engine.js) 1695, 1796, 1855–1885, 1940–1950 and 1982–1992 with the [recorded study](../mastering-dec13/ensemble.md).

Associate each release, bend, restrike and stop with the current voice owner and allocation generation. Invalidate old references on reuse. Require a failing-before, passing-after test on the actual engine at both rates with short samples, full polyphony and rapid edits. Retain the existing 37-style release tests. A held keyboard note crossing an arrangement edit and a sample voice reassigned across instruments are different hazards.

### M12 · Some requested pitches and lights cannot agree with playback

**Source probes.** The [instrument list](../../../src/page/blocks/05-iv-instruments.js) 50–51 and 76 exposes high-C bass strings. On the six-string bass, frets 19, 20 and 21 requested MIDI 67, 68 and 69. The [single-note bass branch](../../../src/page/band/06-public-api.js) 419–423 emitted 67 three times. Test real emitted events through the neck, lessons and ear training. Transpose a whole prompt into range where appropriate or render the requested pitch. Do not silently collapse distinct answers to one pitch. Lines 428–432 also document the six-slot guitar path and damped acoustic stand-in for banjo. Check independent strings on seven- and eight-string tunings before claiming full parity.

[Score grouping](../../../src/page/module/02-context-audio.js) 430–497 can deliberately omit a strummed contact where a melody already occupies a string, while still publishing the original callbacks. The independent reviewer found 42 such candidate attacks in 14 of 922 variations under the successful-strum assumption, including the last B in the B03 ballad. [Figure light timing](../../../src/page/module/06-fretboard-place.js) 1933–1948 also scales and bounds display time. These are checks of event policy, not counts of audible mistakes. Distinguish a finger that remains placed from a new attack. Inspect simultaneous strings, repeats, stops, overlapping tails and restart on the same contact with an audio-clock trace. Preserve silent placement ink without inventing a second sounding light.

## The end-to-end acceptance case

Use a named C–G–Am–F song with a custom beat and rig. Pin it. Preview C–F–G–C from Circle and cancel once while loading. Keep the second preview as a new song. Change F to Fm, hear and locate A → A♭, hide the help and play it. Try both Undo paths. Edit the original in a second tab, then open the old pin. Reject a save, retry, download a copy, and restore it to an empty profile. Reopen both songs the next day and transpose the copy. Compare the two stored revisions, selection, tags, key, metre, tempo, room, rig, rhythm, voicing, cue times and exports after each boundary. Perform one uninterrupted run without a microphone and one interrupted run on a real device before considering this journey complete.
