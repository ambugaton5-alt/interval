# Implementation plan

16 December 2026 · [Product roadmap](../ROADMAP.md) · [Existing tests](../../tests/) · [Team handoff](../HANDOFF.md) · [Builder and corpus rules](../../../CLAUDE.md)

## What is actually integrated

**Baseline at review.** Local integration/dec11, HEAD bc21e71 with extensive uncommitted work. The fixed-margin page is 74ff51f3f189. Treat the source tree, content layers, extra files and generated hashes as part of the build identity. The commit alone cannot recreate it.

**Available locally.** Five places, silent Home, Tools, grip diagrams, Find, Jam Play and Write, a backing browser, saved versions, a tone rack, sound quality tiers, WAV export and a shared musical engine. Current charts use red roots. Songs by skill have reference placements. Beginners is a separate preview. The connected practice flow is proposed.

**Opt-in.** The newer ensemble paths include memory, conversation and a narrowly supported electric arranger. Crosswalk 19.2 matched 1,064 and 1,304 Jam and Studio input events in the recorded rehearsal. This establishes dispatch parity on that build, not tone parity.

**Separate trials.** Recognition, detailed string gestures, finished listening mixes, the hardware studies and the REAPER benchmark need distinct integration work. Never replace the live engine with the private rendered examples. Studio as a third Jam mode is proposed.

## I0 / Secure a reproducible start

**Owner.** Astra coordinates a single candidate after each lane releases its paths. Read the linked notes again. Record exact source hashes, generated hashes, branch heads, last author and ownership. Keep a local reversible copy of approved inputs including untracked sources. Exclude recordings, personal data, credentials, caches and unrelated archives.

**Separate comparisons.** Retain the Fable kit on fable/surface as a component reference. Reconcile Claude and Fable content by ID and patch. Assess Neon’s four defect fixes at ce6b8e0 independently of preset changes at bc84313 and retuning at 17a6247. No blanket merge. Preserve the December 14 safety snapshot as historical.

**Measure before edits.** In a disposable profile capture Home, a direct Jam link, P1, a saved song, one article, both quality tiers, first note, Stop, route bytes, failed write and offline reopen. Name the device and settings.

**Exit.** Both builders agree on a disposable reconstruction or every discrepancy has an owner and a reproducer. Restore the baseline and play it before accepting any migration. Do not use a public branch for backup.

## I0 / Recover room before adding features

**Measure.** Repeat the day and night cold loads in a fresh profile at 390 × 844. Record a request list, raw and compressed sizes, failures and the first playable note. A prior day Jam used 2,142,051 of 2,143,000 budgeted bytes. A later limited check used 2,095,487 with WebGL and worker blocked. Reproduce under the same conditions before comparing. The route test tracks MP3s separately. Report desktop and instrument startup costs separately too.

**Recover.** Identify the largest eager files. Move avoidable Write editors and Studio panels behind their owners. Fetch photorealistic assets on rig entry and defer inactive packs. Preserve direct links, offline availability, current voices and Stop. Use existing lazy modules before introducing new ones.

**R0 to R1.** Demonstrate a measured saving before adding new Jam modules. Compare the saving with the proposed change. Require both themes to stay within the ceiling with no first-note regression. Trace a late load, a rejected fetch and a mode switch during a held note. Recheck the budget on every integrated change.

## I1 / Give auditions a boundary

**Where.** Under `dev/src/page/module/`, coordinate `02-context-audio.js`, `04-shell-chrome.js`, `04a-library-return.js`, `07-library-stand-practice.js` and `08-jam-boot.js`. Preserve Home at `#/stand`, Tools at `#/practice`, aliases and search vocabulary.

**Break the failure first.** Start a saved C jam. Open a Dorian reference, then a legacy `#/jam?band=lib:heavy&key=E&from=library` link. Some preset and key routes can write to a mounted Jam even offscreen. Capture changes in storage, scheduled events, focus, history and the active draft.

**Implementation.** Parse navigation into return, local example, proposed copy or explicit edit before changing context. Keep local figure state separate from Jam subscriptions. A preview gets a private song, cancellation token, origin and audio lease. Late loads must verify ownership before making sound or saving. Keep the 64-entry tab return map distinct from persistent recovery.

**Exit.** Reading, Cancel, Back, Escape, interrupted audio and a late response restore the passage with the jam unchanged. Confirm the active loop keeps playing until an explicit handover. Cover 25 legacy progression references across 15 readings in this baseline.

## I1 / Use one vocabulary

**Inventory.** Start with the tool directory in `07-library-stand-practice.js`, the shell in `04-shell-chrome.js` and the existing Find index. Map every visible tool, section, menu action and accessibility label to a stable key before changing text. Include the same actions inside Jam, references, the phone menu and print views.

**Separate copy by purpose.** A control has a precise name, a state and an action. A teaching passage has an author, a musical example and a reason to follow it. A panel reads its button from the control register and its explanation from the reference. Do not derive labels from article titles.

**Example.** Keep the comparison key and old route. Use Compare chords in Tools and Find, Compare where both chords are on screen, and Hear change for playback. Declare the short form explicitly. The spoken name starts with the visible word.

**Exit.** Fail on duplicate unqualified actions in one panel, unresolved links, missing spoken names or clipping under translation and zoom. Confirm names with Owner in context. Changing a label must never rewrite saved music or a route.

## I1 / Give practice a real address

**Routes.** Add a Practice view to Library. Proposed addresses include `#/library/practice` and `#/library/practice/minor-iv?step=answer`. Keep `#/practice` as the Tools compatibility route. Register practice, practise and routine in Find. A cold shared link opens the public template silently. It carries no personal version, device, recording or local bookmark.

**One owner.** Library resolves the goal and steps. Fretboard and Tools render their existing diagrams. Jam owns the chart, scheduler and sound. Home references stable identities. Add a small shared return control and lazy-load the routine editor on entry. Never boot a second arranger for a routine.

**First failing test.** Pin a custom C loop. From an Fm lookup open Practise. Inspect the proposed four bars. Cancel at the audio switch. Assert that the original revision, playback, audio owner, focus and pin are intact. Reopen, accept, stop and return. Resume the exact original only on request.

**History.** Back unwinds the current sheet, tool, routine and origin in that order when present. Restore scroll and keyboard focus. A missing step opens its routine with a plain explanation. Never redirect to a different song.

## I2 / Protect the musical document

**Where.** Use the page band sources `04-catalogue-templates.js`, `05-transport-io.js`, `06-public-api.js`, the store in `blocks/00-iv-store.js` and `dev/src/band/track-browser.js`. Extend validation before exposing new edits.

**Proposed record.** Song ID and revision, optional parent and immutable master revision, schema and engine versions, source tuning and capo, concert key and displayed shapes, explicit form, stable sections and bars, metric groups, timed chord spans, slash bass and authored roles. Keep arrangement seed, realized decisions, rig versions, room, mixer, locks, tempo and playback range distinct from the written chart.

**Migration.** Decode existing records into a copy. Preserve unknown fields. Validate every duration, reference and range before normalization. Do not let a whitelist discard new data or a 32-bar clamp truncate an import. Persist a checked candidate, read it back, compare source revision, then activate. Retain the last readable version.

**Exit.** Keep the third-change refusal until three changes survive edit, playback, Save, Circle, Undo, backup, restore and export. Legacy readers must refuse unsupported versions safely. Keep the first proof within supported spans.

## I2 / Connect skills to music

**One definition per skill.** Give each skill a permanent ID, plain title, musical outcome, aliases, source explanation and instrument limits. A relationship points to the specific reading passage, comparison, tool selection or arrangement revision and bar span. Let many skills reference the same four bars.

**One routine template.** Version the goal, level, time options and ordered steps. A step carries its own stable ID, action, cue, target, supported setup, preset, available parts, fallback and suggested minutes. A custom routine keeps its own revision and ordered references. Store the selected musical result separately from the teaching sequence.

**Example.** The proposed skill `borrowed-iv` joins the F/Fm comparison, S1 bars 3–4 plus the return to bar 1, and a P1 variation. Name the turnaround explicitly so the player hears G over C. Store exact bar IDs, never a screen position. A P1 variation keeps P1 as its parent.

**Validate on build.** Reject dangling references, cycles in automatic transitions, mismatched instrument ranges, missing return cues and role conflicts. Report the broken step. A missing optional performance cannot hide the reference.

## I3 / Recovery belongs in every flow

**Audit nested saves.** Check `interval.band.v1`, `interval.jam.v1` including keptFrom, `interval.stand.v1` pins and checkpoints, `interval.trackBrowser.v1` versions and `iv.userRigs.v1`. Keep `iv.songDraft.v1.*` recovery separate from whole-library backups. Verify the single-draft export and import path.

**Identity.** Two captured setups can share `#/jam`. Give them durable IDs distinct from the normalized address. Keep a live return separate. Preserve eight pins, eight browser recents, 32 favourites and 16 rolling versions at migration. Warn about rollover before saving. An imported draft cannot evict an existing version.

**Failure cases.** Simulate two tabs, a stale revision arriving mid-preview, rejected storage, interrupted delete, unavailable pack and full history. Retry against the correct parent or keep a new version. Preserve the unsaved change and offer export. Report quota only when known.

**Exit.** Reopen the original and edited song separately with identical chord spelling, rhythm, role, seed, rig, room and selection. Restore an older backup, then roll the candidate back on a disposable profile. No new grades, due dates or lost bookmarks.

## I3 / Keep the player’s place

**Separate records.** The routine holds its template revision, edits, active step ID, bar range, cue visibility, hand position, tempo, part and working copy ID. The suspended jam keeps its own document revision, transport position, mix and undo history. No inferred level, playing history or audio capture is required.

**Handover.** Reading takes no audio focus. Hear or Start asks to pause an active owner. Cancel leaves it playing. On acceptance capture the return point, silence the outgoing voices and grant one playback owner. Stop cancels queued transitions. On Finish restore the prior view paused. After reload both views open silent.

**Saving.** Pin stores a named setup. Resume follows the last chosen line. Keep as new saves a separate arrangement. Update a saved version only through an explicit edit. Verify writes before replacing a pointer. On failure keep the in-memory work and offer retry or export.

**Adversarial test.** Reorder a routine while another tab holds the old revision. Interrupt a pack download, rotate, close and reopen offline. Restore both originals or show the missing dependency. A deleted step never advances silently to the next one.

## I4 / Take the brain into Jam

**Today.** Ordinary harmony and phrasing already use `music-brain.js`. The public band API passes rehearsal options on a cloned song with a Symbol. Do not serialize that private Symbol. Add a validated versioned player preference record and translate it to runtime options at the arranger boundary.

**Sequence.** In `03-arranger.js` freeze form, segment times, seed and harmony. Then plan bass, kit, grips and keys. Resolve foreground windows, memory and responses. Use the same clock for Partner turns and the transport. Log why a role rested or a fallback was chosen in developer diagnostics. Show only actionable state to the player.

**Eligibility.** Start the Crosswalk electric trial with supported clean, undoubled standard guitar, bass and 4/4 neo-soul or funk. Preserve the existing guards for strum, special figures and silence. A missing brain, unsupported part or failed load retains a compatible arrangement. Never switch interpretation halfway through a phrase.

**Tests.** Compare cold, warm, delayed and absent modules. Cover C7–F, borrowed iv, F♯m7/C♯, split bars, odd metre, false starts, stop, holds, late re-entry and an ambiguous loop. Preserve the existing guards.

## I4 / Schedule a musical task

**Translate the step.** Resolve the chosen arrangement, voice, bar IDs, guide events, role windows and return point before scheduling. Apply mode defaults only when no choice is stored. A change to guide visibility touches the drawing alone. A muted guide removes its own voice.

**Guard the boundary.** Derive “Player”, the count-in and the playhead from the same event times. For S1, start the answer at bar three, leave the upper part open and reserve the next downbeat for G. Test at several tempos, including a late switch request. Never restart a loop because a step panel opened.

**Fallback.** With no input, schedule the written call. With uncertain input protect time and rest. A missing voice falls back to the reviewed reduced arrangement with a visible explanation. If none exists keep the passage readable and offer a count or compatible loop.

**Evidence.** Render the demonstration, the same bars without a guide, and an exchanged chorus from a fixed seed. Check cue times, release tails, chord identity, role collisions, cancellation and one return. Have a musician play the gap before adding styles.

## I4 / Test the musical form

**Keep the passing engine.** Retain music-brain.js, the existing arranger and fx-worklet.js. Test arrangement and audio processing separately. A harmony fixture cannot establish amp quality or audio stability. Make targeted repairs where a failure is reproduced.

**Evidence.** The strict harmony check passed all 14 loops and 16 phrases, all 132 chord functions and all 33 expected cadences. The diagnostic that forces every example to repeat finds 18 cadences and passes 15 progressions. That score measures the cost of losing the form.

**Verify the callers.** The arranger already sends a loop flag. Trace it from Play, Write, previews, saved versions and export. Compare a phrase ending, a real loop and a section loop with different neighbours. Extend a solo, then cue the return. Check pickups, releases, bass approaches and cadence labels at both boundaries. Keep the diagnostic as a control. Require strict form-aware agreement and matching audible events.

## I5 / One transport, three Jam views

**Route contract.** Replace the binary mode switch in `08-jam-boot.js` with Play, Write and Studio. Preserve existing Write links for band, rhythm, drums, song, chords and progressions. Add an explicit Studio destination and nested part selection. Keep a single mounting point for the transport and a single inspector owner. Do not infer mode from loaded CSS.

**Move gradually.** The existing `12-iv-studio.js` includes arrangement work. Keep form editing in Write. Extract one reusable part and mix view using the current lazy `rig-ui.js`. Old Band links retain access to tone settings through the same owner. Preview any style recast, especially changes to swing, metre and pinned players.

**Test the transition.** Play through three mode changes with a held chord and one queued swap. Check the audio instance, voice releases, current bar, pan, Undo, keyboard focus and Back. Repeat on short landscape, under load and during canceled pack fetch.

**Exit.** No second mixer, duplicate room, extra clock or stuck voice. A failed new module leaves Play and Stop usable. Preserve both the Studio sound-quality preference and existing saved rig IDs.

## I6 / Prove the real sound path

**Chain.** Coordinate `14-fw-amp.js`, `dev/src/audio/band-engine.js`, `room-dsp.js`, `rig/fx-worklet.js` and `studio-export.js`. Map each control to a real parameter, range, default, bypass and saved value. Hide unmapped knobs. Prevent double cabinet processing in the combined RiffSmith captures.

**Sources.** Preserve the kit. Validate bass, single strings and attacks individually. Revisit Slipstream, After Hours, Borrowed Light, Silver Thread and Crosswalk. Close the soft reattack versus true connected-note gap. Verify keyboard pedal releases, acoustic body response, high/low G, bass register and the banjo fifth. Require independent doubles and native low-string evidence before heavy release.

**Packs.** Record licence, permitted uses, tuning, articulation, take IDs, hashes, size and decoded peak. Pin active voices. Install atomically and allow removal. Test a corrupt pack, offline launch, storage pressure and reconnection. Keep closed transfer allowances closed. New sources, training and redistribution require their own review.

**Live.** Use the private benchmark before a native port. Profile first. Test disconnect, monitoring mute, no feedback path, no substituted device and zero saved input unless explicitly armed. Keep a complete input-free path.

## I6 / Measure before monitoring

**One-day investigation before R3a.** On the MiniFuse, measure actual round-trip delay through the proposed browser path on Windows, first bypassed, then with a clean rig and band under load. Send a known test signal through an isolated physical loopback and compare its recorded arrival with the reference. Prevent recirculation. Use synthetic signals only.

**Report.** Log browser, host path, device, rates, buffers, median and worst delay, jitter and dropouts. Separate interface direct monitoring from processed playback. Repeat on a supported phone before claiming mobile monitoring. The reported 6.3 ms driver figure remains a standalone reference.

**Decision.** Treat roughly 15 ms as a review point. If playing feels late or unreliable, compare a dry direct monitor with band playback and evaluate a thin native path for processed tones. Keep one audible input return. Preserve the independent band experience whatever the result.

## I7 / Replace the shelves safely

**Freeze the index.** Inventory 66 v2 tracks, 169 progressions, templates, aliases, favourites, pins, preset IDs and lesson references. Record the exact previous resolver result before sorting. In this checkout, shoegaze resolves to post-rock-build, whalecore to heavy-riff-pocket and darksynth to synthwave-outrun, all with the v2 prefix. Preserve these old targets. Give new rows unambiguous identifiers.

**Correct two assumptions.** Replace the browser’s 20-entry threshold with explicit ready, empty, cached, unavailable and incompatible states. A curated three-item collection must not revive legacy templates. Separate array-valued feel tags from the scalar timing setting. Only 12 of 66 rows specify a seed. Freeze released masters independently of randomized template creation.

**Migration ledger.** For every old ID record owner, keep, rework, replace or retire, successor, dependencies, reference count, listening status, rollback path and evidence. Keep originals available to old links and saves. Hide superseded rows in discovery only when their replacements work. A favourite opens the piece it named.

**Exit.** Resolve every old address online and offline where cached. Give explicit recovery for missing material. Test counts as compatibility checks, never as a minimum size for the new shelf.

## I8 / Build the practice shelf early

**Start at R1.** Ship the template only with its playable example. Use S1 as the fixture and check a beginner path in parallel. Reconcile the 185-reading baseline with live IDs. Keep skill recommendations, original song studies and backing tracks distinct. The reference work reports 42 placements. The separate beginner preview has 16 picks and two five-session routines. Review overlaps and media availability. Retain useful non-video alternatives and the separate review of proposed song studies.

**Priority content.** Pair ukulele with intermediate guitar and confirm high-G, low-G and baritone differences. Recheck B03 and u13 by sounding contact, then outstanding reading, term, caption, progression and lick issues from the earlier roadmap. Keep old quizzes inaccessible. Reuse accurate explanations, examples and intentional review content inside chosen routines.

**Consolidate.** Share fields, selectors, menus, sheets, note legends and transport states across all five places. Retire a duplicate only after the shared control covers keyboard, touch, speech, error, recovery and both light modes. Keep Circle, Chords, tuner, Pulse and search routes stable.

**Retirement order.** Remove the old invitation first, migrate callers and tests, measure remaining references, isolate compatibility readers, then remove unused engines, stale styles and generated payloads. Preserve backup decoders, source history, credits and the ability to roll back.

## Verification and delivery

**Source.** Follow AGENTS.md and CLAUDE.md. Before corpus writing run `node dev/tests/corpus_preservation.mjs` and `node dev/corpus/cli.mjs build --dry-run`. Verify voicings, IDs, instrument order and staged differences. Regenerate from source under one owner. Preserve `dev/src/page/grooves.js.txt`. No edits to derived bundles.

**Build.** In a disposable candidate run `node dev/tools/build_node.mjs build` then its `check`. Run both Python page and lenses checks against those outputs. Compare hashes, include worker fingerprints and inspect skipped tests. Run `node dev/tests/run.mjs` and separately `node dev/tests/run.mjs --browser`.

**Targeted checks.** Add routine handover, role windows, missing steps, paper_margins and return after reload. Extend bar_guard, jam_handoff, session_recovery, track_flow, harmony_truth, brain_electric, partner_output, jam_playback, grip_rendering and marker_palette. Add tests for article isolation, two same-route pins, mode changes and a three-entry catalogue. Rerun Crosswalk’s full route probe. Compare the recorded queue, WAV input and audible result separately.

**Rollback.** Disable new readers’ write path first. Reopen the last compatible snapshot or export newer work. Restore matching source, manifest, cache and worker together. Exercise the older reader before approving the candidate. No automatic publish.

## Performance is part of the design

**Cold routes.** Current local ceilings in bytes are 2,450,000 for Fretboard, 2,186,000 for Library and 2,143,000 for Jam. Check direct Practice links and plain Library separately. Replace stale Home and tour selectors in the audit harness before treating it as a full run. Defer new payloads and recover bytes first. Establish Home and Tools baselines too.

**Sound.** Automate 12-key range and voicing checks, flag incompatible string or voice assignments, require decoded peaks below −1 dBTP and review unexpected jumps over 3 LU. Test mono, stereo, 44.1 and 48 kHz. Trial callback p99 under half a buffer. Listen for groove, touch, balance, masking, cues and musical space.

**Light.** Target p95 within 16.7 ms at 60 Hz on the intended capable PC. Earlier High trials reported 46.1 ms cold and 32.1 ms warm. Repeat paired captures on the current candidate. Preserve the light of the sounding note, reduce secondary reflections first and keep audio and graphics settings independent.

**Combined.** Run 30 minutes with changes, scrolling, studies, live input where supported and a loop. Require zero audible dropouts and stable memory after warm-up. Repeat on battery and a physical phone. Keep desktop, phone web and Android evidence separate.
