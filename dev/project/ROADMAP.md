# Interval roadmap

17 December 2026 · [Phone edition](briefs/output/pdf/Interval-roadmap.pdf) · [Gemini Neon brief](briefs/neon-dec17.md) · [Evidence](STATE.md) · [Review with Owner](PLAYING-CHECK.md) · [Handoff](HANDOFF.md)

**Start here.** [Next three days](#the-next-three-days) · [Unfinished work by owner](#unfinished-work-by-owner) · [Deferred work](#when-to-reopen-deferred-work). This is the work order for the local integration copy. [ADR-095–104](DECISIONS.md) and [Owner’s choices](direction/README.md) govern the product. Keep the [implementation plan](direction/IMPLEMENTATION.md), [audio studies](AUDIO_REBUILD.md) and [visual roadmap](../design/VISUAL_ROADMAP.md) for detail. Use the [17 December measurements](STATE.md#local-evidence) for current status. Release stays held.

## The order of work

<!-- plate:road -->

**Protect saved music first.** [Preview 10](STATE.md#saved-song-reproduction) keeps the original C song when a Library link suggests an E loop. Two different songs at the same Jam address can now be pinned separately. Earlier previews still carry both risks. Check with disposable music on a physical device before inviting wider use.

**Prove one complete session.** A player finds F minor, hears A fall to A♭, takes a turn with the band and returns to the same place. The main path works locally. Test the exits and the music before expanding it.

**Divide the work.** Astra owns recovery and integration. Give Gemini Neon the first-Play audio investigation. Opus keeps the reading drafts. Ensemble continues its private listening study. Owner judges the playing experience and any release separately.

## The next three days

**18 December · Reproduce.** Astra freezes the working copy, restores the missing test inputs and pins down the song and Home failures in regression tests. Neon repeats the first Play and replay on the same build. Opus checks the first readings against what the tools actually play.

**19 December · Isolate.** Astra separates preview from edits and gives distinct saved setups independent identities. Neon compares startup with and without a model load. Opus records instrument exceptions. Keep Ensemble renders out of timing runs.

**20 December · Decide.** Astra rebuilds one candidate and repeats the failure cases, both themes and the full passage. Neon returns a diagnosis or the smallest remaining uncertainty. Review the passage with Owner only if the original song survives.

**If time runs short.** Finish the song repair first. Keep a failing test and an owner for every unresolved case. These are proposed working days. No release date is implied.

## Gemini Neon

**First choice · Audio startup.** One first Play showed 10 ms on the underrun counter. Replay showed zero. Neon knows the amp path and can measure it independently while Astra works on saving. Keep the audio and drawing timelines separate until the evidence connects them.

**If the PC is busy.** Reproduce the compressor, DC offset and stereo filter failures in isolation. The existing peak meter already passes. Check older saved sounds before proposing any audible change. Keep the old sound branches separate.

**If neither setup is available.** With a runnable app, reproduce the four-instrument reading reports for Opus. Start with guitar-only prompts and incorrect string intervals. Return examples and failing checks. Keep drafts and live code untouched.

**Handback.** Return the exact build, commands, comparison counts, failures and one recommended next action. The [working brief](briefs/neon-dec17.md) specifies paths and tests. This is a proposed assignment.

## R0–R1 / Protect the player

**R0 · Restore the baseline.** Both isolated builds and the [local rollback check](STATE.md#reconstruction-and-delivery) passed. The local preview still depends on uncommitted sources. Day Jam has less than 1 KB to spare. Defer unused work before adding more.

**R1 · Protect the original.** A Library suggestion needs its own preview. Keep the playing C loop intact until an explicit handover. Cancel, Back, Stop and late loads must leave the song, key, mix, focus and position unchanged.

**R1 · Recover two setups.** Preview 10 distinguishes saved song IDs at the same Jam address. The [regressions](../tests/jam_handoff.cjs) cover rejected writes, two tabs and restoring different instruments and mixes from a backup. Confirm native restart, imported older backups and interrupted saves on the device. Retain the guard against unsupported third changes.

**Exit.** Both songs and setups reopen independently. Both themes fit. Keep R0 open until first sound, sustained load and chord changes pass on real hardware.

## R1 / Connect the playing views

**Library and Practice.** Find Fm, compare matched grips and follow the moving third. In Major to minor, skip a step, hide the guide and return to the same line. Check high-G ukulele separately, then try the five-minute Am to F session.

**Jam Play.** Check Now and Next on a phone and guide tones on desktop. Compare Follow shapes with Stay in position. Keep Stop reachable, preserve twelve full frets in PC Play and Write, and carry two marked bars into Practice and back.

**Jam Studio.** Play, Write and Studio are already present locally. Change a mix and rig on the copy. Check a simulated take and the return through the same transport. No input permission is needed for that proof.

**Exit.** At 390 × 844 and 1366 × 768, then narrow and landscape sizes, enter from any view without a tour. Check the source, audible notes, labels and way back.

## R2 / Make one session sing

**Play eight loops.** Try Major to minor at 76 in C. Remove the guide, take the answer and try Trade. Carry the idea to a copy of Clear Morning at 92. Compare F with Fm, undo the change and reopen both versions.

**Listen with the screen down.** Can the player hear the entrance, leave a rest and land without a competing fill? Keep Steady, Responsive and Trade available on compatible charts. Use Crosswalk for a separate groove check.

**Verify the performance.** Check the chart, exact sounding strings, releases, role mutes, queued tempo, loop seam, ending and WAV against one event plan. Distinguish a repeatable first-pass export from a later improvised chorus.

**Exit.** Start cold, play, stop, export, reopen and return to the article. Owner can hear where to enter and wants another chorus. Fix a missed entrance or a masked note before adding more music.

## R3 / Studio and the first collection

**R3a · Play guitar.** The desktop desk receives a rendered arrangement. Check a real pickup, match level, round trip, mute, reconnect and sustained use with the MiniFuse. Measure browser monitoring separately. Keep Jam usable without input.

**R3b · Choose music.** The local catalogue has 86 arrangements. Five modal pieces and fifteen Exchange arrangements joined the 66 marked for replacement. Review whole pieces in Jam. Preserve old links, edits and offline access before retiring each original.

**Practice.** Build from the borrowed chord and Side Street toward five loops, two open jams and three studies. Test editable 5, 10 and 20 minute routines. Try a ii–V–I in a second key. Keep direct Play available.

**Exit independently.** A rig holds its settings and stays responsive. A piece earns its place through listening, playing and safe migration. A routine keeps the marked passage and its return.

## R4 / Make the songs teach

**Writing.** Finish the versioned song document. Support variable durations, additional changes, section metres, a cued return from an open solo, protected masters and named exports. Add a recoverable take only after input and recovery pass.

**Repertoire.** Prepare The Last Ferry and Two Stops West first. Give Fault Lines a separate decision for mixed metre, convincing mutes, native low strings and independent rhythm takes. The first two songs can advance on their own.

**Transfer.** Use a 40-minute session to move from Crosswalk into Two Stops West. Bring a blues phrase into The Last Ferry. Check bookmarks, instrument-specific cues and the route back from a complete song.

**Exit.** A player can extend the solo, hear a changed arrangement, keep it, restore the master and follow a related study. One-thumb use, screen-reader navigation and a session without input must all work.

## R5 / Play without instructions

**Three starts.** Give a first-time player a chord question. Invite a returning player to fill ten minutes. Let an experienced improviser choose a groove. A quick answer is a good result even if the musician leaves.

**Three crossings.** Turn an explanation into a phrase. Turn a loop into a saved routine. Take an idea from that routine into another song. Check whether players can predict what will change. Keep personal audio out of the test record.

**Take away the screen.** Hear a count, play the answer and catch the return. Then try with sound disabled, a keyboard and large text. The same idea should be identifiable and every exit reachable.

**Exit.** A player can say what changed, play or locate it elsewhere and return safely. Free play works with every prompt ignored. Send failed tasks back to their owning milestone. Never score the musician.

## A small review in every build

**Carry decisions forward.** Keep controls precise and let the teaching carry the personality. Preserve independent study, optional practice and free improvisation. No assignments, quizzes or grades.

**Show the difference.** Compare two or three treatments of one real task on a phone. Include the current version when useful. Give a reason for the recommendation. Invite Owner to combine, keep or replace the options. Use matched sound for audible choices.

**Group the questions.** First try the safe practice return. Then judge the band entrance and the F or Fm ending. Review the rig separately from the shelf. Test names in the actual task, including keyboard and spoken labels.

**Close the loop.** Record the choice and where it can be tried. Keep unanswered trials provisional. Record internal changes with no perceptible effect as such. See [Names and feel](direction/NAMES.md).

## Review and release

**Rehearse.** Repeat the five-minute demonstration unaided. Run the 30-minute combined trial on the named build. Check phone, PC and battery laptop, accessibility, interrupted loads, offline upgrades, populated restores and rollback.

**Stop for failures.** Block rollout for lost or changed music, unexpected sound, wrong musical claims, unreachable controls or broken returns. Clear the style checks, audit the files to be delivered and reconcile release hashes against the approved candidate.

**Separate decisions.** A passing test, a listening preference and a decision to publish answer different questions. Owner decides each destination separately. Keep a recoverable copy. No push, upload, installation or deployment follows from this plan.

**Later.** Reopen additional instruments, cleared song studies and wider repertoire after the relevant playing reviews. Keep the five places and a focused Studio.

<!-- end current roadmap -->

## Unfinished work by owner

Use the rows in order for shared integration. Independent studies can continue in their own files. The [evidence log](STATE.md) separates working code, observed failures, earlier checks and untested hardware. Record the build and the next failing example in the [lane notes](HANDOFF.md) at handback.

### First three days · one shared candidate

| Priority | Owner and starting point | Work that closes the item |
| --- | --- | --- |
| **1 · Preserve the source** | Astra · [candidate builder](../tools/candidate.mjs), [test entry point](../tests/run.mjs) | Freeze the dirty baseline before edits, including untracked inputs. Supply the [three missing test inputs](STATE.md#reconstruction-and-delivery). Prove both builders and the six suites from the isolated copy. Keep its manifest and a playable rollback. |
| **2 · Stop key changes on lookup** | Astra · [Jam routing](../src/page/module/08-jam-boot.js), [handoff tests](../tests/jam_handoff.cjs) | Make the [C to E failure](STATE.md#saved-song-reproduction) a failing test first. Treat Library suggestions as proposals before setting context or loading a preset. Check both `lib:` and `tpl:`, bars, forms and an intentionally opened song. Compare stored source and queued events after Cancel, deliberate Keep as new, failed load, navigation and reload. |
| **3 · Keep both setups** | Astra · [Home](../src/stand/stand.js), [returns](../tests/return_flow.cjs), [recovery](../tests/session_recovery.cjs) | Separate setup identity from the address. Preserve old pin IDs, deliberate updates and recent links. Reopen two same-address setups with their own bar, tempo, instrument and mix after quota failure, retry, stale tab, backup and restore. Check silent startup. |
| **Parallel · Audio** | Gemini Neon proposed · [three-day brief](briefs/neon-dec17.md) | Bring back first/repeat evidence or the fallback component tests, one recommendation and a reproducible command. Astra keeps live sources. Coordinate quiet measurement windows with Playing frames and Ensemble. |
| **Parallel · Reading** | Opus / Claude · [drafts](../design/corpus-pass/BRIEF.md), [16 app reports](handoffs/team/claude.md) | Finish the independent draft pass and offline review. Give Astra the smallest failing reading, tuning, expected notes and actual result for each tool defect. Draft around confirmed limitations. Wait to stage until the ID comparison is safe. |
| **Parallel · Music** | Ensemble Astra · [composition controls](../sound-lab/composition/README.md), [Phase 23 listening guide](../sound-lab/composer/README.md) | Half Past and On the Button are ready for private listening. The Trade study also covers four existing songs. Ensemble is also developing genre and scale loops with restrained variation. Check the handoff, space to play and return of an idea over repeated passes. Only after listening, try an opt-in version with edit, mute, seek, device and export checks. Leave the factory shelf unchanged. |
| **Then · Integrate once** | Astra · [build rules](../../CLAUDE.md), [current measurements](STATE.md#local-evidence) | Compare released source edits, regenerate once, rerun the focused regressions and both themes, then the supported passage. If recovery still fails, retain the baseline and report the failing test. Hold new Jam payload and audible changes independently. |

### Next after the repair

| Area | What is already local | Next proof and dependency |
| --- | --- | --- |
| **R0 · Performance** | [Preview 11](../performance/pc/change-cost/README.md) reduced layout cost. Two Night High pairs each missed 1/6 changes at G. Worst gap still 31.2 ms. | Separate ink measurement from lookahead and cold audio. Repeat Day and Night on High and Standard. Record worst stalls, note onset, first light, missed attacks, reload during graphics linking, memory and battery use. Preserve Fine nib, reflections, twelve frets and the phone grouping captions. |
| **R1 · Navigation and access** | Five places, Home, [All tools](../tests/tools_directory.cjs), [live tour](../tests/tour_flow.cjs), Find, Circle, Jam layout and a first [polish pass](audit/2026-12-16-polish-implementation/README.md). | Astra and Opus check direct use without hints, Back, Escape and focus over late sheets, aliases, duplicate names, old routes, interrupted saves and accessible labels. Keep Tools at `#/practice` distinct from Library Practice. Recheck the [visual review](audit/2026-12-16-visual/Interval-visual-audit.html) against the current build before any restyling. Preserve lapis home, vermilion root, jade colour notes and distinct shapes across charts, neck, legends and exports. |
| **R1 · Content and tools** | [First wording pass](audit/2026-12-16-words-implementation/first.png) applied corrections. [Copy proposals](audit/2026-12-16-copy/index.html) predate those edits. Opus’s new drafts are separate. | Opus finishes fundamentals, uke, guitar, neck, other paths, reference, terms, cards and Jam text. Astra verifies instruments, seam maths, bass voicings, phone fret range, figure buttons, variant grips, count-ins, gaps and links before prose promises them. Reconcile u13 and u13-bells first. Keep the [protected IDs and corpus process](STATE.md#reading-and-sound-checks). |
| **R1–R2 · Learning** | [Major to minor](../src/library/practice-session.js), [Next note](../design/next-note/README.md), [Five frets](../design/five-frets/README.md), [parallel modes](../design/parallel-modes/), Circle Practice and song references run locally. [Beginners](../design/beginners/README.md) is separate. | Play without prompts before adding routes. Verify cue timing, exact strings and shapes, spelling, tuning changes, C♯ versus C in Green Line and Long Shadows, high and low G, capo and short banjo fifth. Follow [the learning plan](direction/FRETBOARD-LEARNING.md) for moving pentatonics only after transfer works. Keep optional song suggestions and a usable offline alternative. |
| **R2 · Jam** | [Trade and response](../tests/jam_response.cjs), [ending change](../tests/jam_transfer.cjs), [recall](../tests/jam_transfer_recall.cjs) and [export](../tests/jam_export.cjs) have local checks. | Astra verifies all together on the repaired copy. Include late Stop, failed fetch, held notes across redraw, muted keys, unsupported styles, transposition, edited form, swing, finite endings, both Undo paths and export during edits. No microphone is required. Check physical playing with Owner. |
| **R2–R3 · Sound** | Recorded guitar restored in 20.14. Moonlight and Meta, Full band and Short replies carry forward. [Exchange 22.1](../sound-lab/musicians/README.md) is provisionally usable. 22.2 and 23/24 remain studies. | Sound Astra protects saved rigs first, then checks exposed releases, low-string takes, acoustic placement, rhythm-section contrast, monitor versus mix, click, mono, headroom and decoded WAV. Recheck actual rig choices across the current bank. Compare the Djent and thrash parts with a real performance before expanding. [Sound plan](SOUND_ROADMAP.md) owns the detailed checks. |
| **R3 · Live guitar** | [Take guitar](../sound-lab/live-guitar/README.md) hands off a rendered part to a local desktop host. No synchronized browser monitoring proof. | Cabinet Astra and Owner test the actual pickup and level at 64 and 128 frames, disconnect, reconnect, dropout and round-trip delay. Keep Connect, Monitor, replies and Record independent. Retain a no-input path and explicit consent. |
| **R3–R4 · Repertoire** | [Modal group](../sound-lab/strings-modes/README.md) and 15 Exchange pieces are additions. All 66 predecessors remain in scope. | Use [the migration process](library/README.md) per ID. Check all 66, including the twelve early rewrites. Genre pieces need a recognizable feel without the title. Progression pieces should reveal the harmony through the parts. Audit preview, full form, entry, part takeover, three tempos, eight repeats, old links, short or offline lists, saved versions and rollback. Then progress from Clear Morning and Second Window through blues, jazz, funk and neo-soul into [full songs](direction/REPERTOIRE.md) and [editable routines](direction/ROUTINES.md). |
| **R4–R5 · Delivery** | [Bar guard](../tests/bar_guard.mjs) and extracted package upgrades cover part of the risk. | Astra proves arbitrary spans across Circle, edit, save, restore, Undo, playback and WAV before lifting the refusal. Opus checks the [five-place visual and print work](../design/VISUAL_ROADMAP.md), zoom, touch, screen reader, motion and export. Complete the [delivery checks](STATE.md#reconstruction-and-delivery) on the exact candidate. |

### Evidence to require at each handback

- **State and access.** For the [I0–I3 recovery work](direction/IMPLEMENTATION.md) record exact before and after snapshots. Keep reading, audition, explicit save and restore separate. Preserve existing URLs, queued events, user titles and storage compatibility. Test keyboard, spoken names, zoom, touch, thumb reach, artwork at playing distance, reduced motion and print.
- **Performance.** Use [the PC and device targets](#maximum-pc-fidelity). At 60 Hz aim for p95 at or below 16.7 ms and report every missed change separately. Require zero sound interruptions, no lost attacks, stable memory after warm-up and no repeatable regression in first note or input delay. Repeat a full 30 minutes with audio alone, graphics alone and both together. Report untested devices.
- **Sound and recall.** For [I4–I6](direction/MUSIC.md) log clock, tempo, seed, pass, arrangement and actual rig. Compare 44.1 and 48 kHz, mono and stereo, two monitor levels and export including tails. Target decoded peaks below −1 dBTP and investigate jumps over 3 LU. Protect older settings and the old sound before a new choice. Measure, listen and play as separate checks.
- **Adoption.** For I7–I8, map each legacy ID to a working destination, keep originals restorable and check one useful musical result per skill. [Owner’s P5–P13 checks](PLAYING-CHECK.md#playtests-to-bring-back-with-the-right-build) cover hardware and playing. A passing test does not retire a song or authorize a release.

## When to reopen deferred work

- **After controlled listening and safe recall** revisit separate preset or mastering proposals. Require a clear benefit over the current accepted direction. Keep the Neon preset branch, retune, older competition entries and abandoned instrument simulations isolated.
- **After useful playing on unseen material** consider [music phases 25 and 26](SOUND_ROADMAP.md#phases-21-to-26). Start with a simple preference baseline. Live conversation requires explicit input, reliable timing, a safe fallback and a useful result without a microphone.
- **After instrument and editorial review** revisit u14, the other Conversation 10 candidates, the 17 held song-study slots and further pack or genre coverage. Keep original arrangements, attribution and per-work review. The [earlier scope](#expansion) retains the inventory.
- **After the sustained trial** consider additional PC graphics, larger caches, hardware studies and new instrument experiments. Keep speculative 8K export, new destinations, hosting or domain moves and paid sourcing parked. Confirm an off-machine backup destination separately. The [archive](ROADMAP-archive.md) retains the issue register and earlier alternatives.

---

<details>
<summary>Earlier roadmap and technical evidence through 15 December, before the interview</summary>

The original milestone numbers and links below remain available for traceability. Use the current R0–R5 sequence above for work order. ADR-097–102 take precedence over earlier limits on routines, navigation, equipment and repertoire. The blue-root Toolbox captures are historical.

**15 December · [Remaining visual experience](../design/VISUAL_ROADMAP.md).** The proposed sequence starts from the [current Tools and Home implementation](handoffs/direction-dec14/implementation.md) and [latest ink measurements](../design/one-print/movement/press.md). It connects playback, lighting and diagrams to the five places, study printing and a full rehearsal. Check those results before reopening earlier work below.

**14 December 2026 · Astra and Opus** · [Integrated audit priorities](audit/dec14-roadmap/polish.md) · [Compare screens](audit/dec14-roadmap/screen-review/index.html) · [Owner’s choices and playtests](PLAYING-CHECK.md) · [Evidence and blockers](STATE.md) · [Working agreements](HANDOFF.md) · [Archive](ROADMAP-archive.md)

**Interval is a resource and toolbox for musicians.** The player brings the question or the music. Give them a direct answer, an accurate diagram or a working control. Remove quizzes, prescribed note sequences, daily assignments, answer reveals and grading. Keep the musical substance and let the player choose what to hear or change. [ADR-095](DECISIONS.md) and the [removal plan](handoffs/direction-dec14/README.md) supersede earlier teaching requirements.

**Protect the music alongside it.** The [bar checks](../tests/bar_guard.mjs) now require unsupported third changes to be refused before any loss. Keep that guard until the whole edit cycle supports them. [Circle recovery](audit/dec14-roadmap/session.md) passed in 5.22 seconds. Reload during an active graphics link still needs work. Release stays on hold.

**Make the PC version sound like a live ensemble and look like a photographed instrument.** [Maximum PC fidelity](#maximum-pc-fidelity) is a standing product goal. Prove it first in a playable Jam scene, then carry it across the five places. Keep phone performance and direct access to tools on their own schedule.

**First rendering priority · [Paper and markers only](../design/FRETBOARD_INK.md).** Every fretboard cue must be part of a marker, light emitted by a marker, or ordinary, coloured or luminous ink printed on the sheet. Zero overlays on any tier. [Fine nib](../design/FINE_NIB.md) shows which string is being played and helps the eye find its note. Use confirmed string and fret contacts. A pitch alone cannot identify the string. Apply this rule to C3 and the graphics work below.

## Next two handoffs

Use the [removal plan](handoffs/direction-dec14/README.md) for order. The [polish work](audit/dec14-roadmap/polish.md) and [39-action register](audit/dec14-roadmap/actions.psv) retain their diagnostic value. Reuse [returns, Find, tracks and Settings](audit/dec14-roadmap/returns.md) tests. Native Back, interruption and physical use remain open.

| Order | Astra | Opus | What closes the handoff |
| --- | --- | --- | --- |
| **1 · Direct access** | Trace Home, onboarding, Practice, tool links and Find. Retire scheduling, question flows and new score writes. Preserve songs, bookmarks, setup, old backups, Stop, Undo and recovery. | Lead with the resource or control. Replace B03’s question and reveal with the chord spelling and optional sound. Convert ukulele examples in their own tuning. | A new player can open a tool immediately. Returning players can retrieve their music. Old links lead to relevant resources. No quiz or assigned sequence is offered. |
| **2 · Make the same action work at every size** | [Local results](audit/dec14-roadmap/responsive/README.md) cover 90 first views and 12 new control checks. All four opening bars fit at 320 × 600 and 808 × 325. Stop works across a beat change and a discarded sketch stays discarded while saving waits. | Owner requires **at least 12 complete frets on screen in PC Jam**, including Write. Count frets 1–12 beyond the open strings. The local [menu and full-width neck](../design/navigation-octave/README.md) now use a larger music stand inside the centre Home key. Use [the earlier B03 layout](audit/dec14-roadmap/responsive/index.html#laptop/read/study) as a layout reference only. Review [Folio controls](audit/dec14-roadmap/responsive/index.html#controls). | Local placeholder on c9a489ef passed 132 browser views including 76 PC Jam checks. [Compare Home sizes](../design/navigation-octave/home/01-Home.png). Use `?menu=classic#/stand` for the earlier layout. Verify the last wire, note targets, spoken feedback and F → Fm on devices. |

Work can proceed independently on fixtures, screen comparisons and content. Coordinate shared generation through the [team notes](HANDOFF.md). The active content work stays with Claude. Keep sound and light experiments in their own copies.

## Ownership

| Responsibility | Accountable | Contribution from the other lane |
| --- | --- | --- |
| Shared state, storage, timing, theory, legacy data compatibility, accessibility behaviour, platform support, tests and releases | **Astra** | Opus supplies the expected task, examples, wording and a review of the resulting flow. |
| Player experience, layout, controls, Tess, reference structure, authored library, musical examples, repertoire and reviews | **Opus** | Astra supplies the data and event contracts, verifies outcomes and integrates. Live interface editing follows D3. |
| Audio and physical rendering | **Astra** owns the full technical path, including DSP, playback and export. | Opus owns arrangements, role descriptions, visual references, materials and blind review sheets. |
| Taste, hardware observations, release scope and publication | **Owner** | Astra names the candidate and tests. Opus prepares the smallest meaningful comparison. [Review queue](PLAYING-CHECK.md) |

**One editor per file.** Astra starts in [rhythm sync](../src/page/blocks/67-iv-rhythm-hook.js), [arrangement](../src/page/band/03-arranger.js) and [tests](../tests/). Opus starts in [the corpus](../corpus/README.md), [design studies](../design/tokens/README.md) and the Practice layout. For [Stand](../src/stand/stand.js), [Practice](../src/lenses/src/practice.js), [the shell, figures and Jam](../src/page/module/) and their shared sources, Astra lands the state contract first, then explicitly yields the file for the view. Opus returns the reviewed source and fixtures. Astra regenerates once and reruns the combined task. Keep authoring and integration builds separate while a batch is open.

**Existing work carries forward.** Opus takes the design and editorial backlog after the current Claude and Fable batches close. Astra evaluates Neon’s isolated fixes. No third active owner or unrecorded handover is assumed. Recheck the [team notes](HANDOFF.md) before editing. Owner’s decisions supersede defaults. Preserve prior work and record accepted changes in [DECISIONS.md](DECISIONS.md).

## One idea through the whole app

**Internal integration example.** A named C–G–Am–F loop stays intact while Circle previews C–F–G–C. Cancel leaves it unchanged. Keeping the preview creates a version. Changing F to Fm there lowers A to A♭. The chart, sounding strings, note names and saved version agree. This is a reproducible engineering fixture. A player can use any one of these tools independently.

Use that passage for engineering, reference examples, sound and design. Exercise no microphone, a late preview, an interrupted save, retry, both Undo paths and a reload. Preserve the original title, voicing, rhythm, selection, tags, mix, key, metre, tempo, rig and room. A simulated click or a correct pitch list proves only its own part of the check.

## Milestone 0 · Keep the safeguards

These are regression checks on the working copy. Repeat them when the owning code changes. [Integration review](audit/2026-12-11-integration-review.md) · [December checkpoint](audit/2026-12-12-app-review.md)

| ID | Evidence to retain | Remaining proof |
| --- | --- | --- |
| 0.1 · Held notes | 37 keyboard styles exercised across edits and boundaries. Preserve queued releases while cancelling future attacks. | Try organ, piano and pads through rapid edits, loop, Stop, a delayed amp and a natural tail on hardware. |
| 0.2 · Repeatability | 66 fixed-seed arrangements matched across loading conditions. The 30 harmony cases pass with form supplied. | Keep cold, delayed, warm and unavailable brain cases. Without form the checkpoint matched only 15 of 30. Carry intent or withhold the explanation. |
| 0.3 · Legacy profiles | Preserve existing saved history through opening, backup and restore. | Loading a resource, auditioning music or moving between tools never creates a grade, a due review or a new assignment. Old exercise links remain safe. |
| 0.4 · Live library | Live lint runs in the build even with empty staging. u13 and its figure have preservation and voicing checks. | Review warnings by ID, confirm the two corrected collection orders and play high-G u13. Do not reintegrate an older generated library. |
| 0.5 · Songs and rigs | Rejected writes preserve drafts. Delayed preview cancellation, Undo, restore and selected rig rendering have focused coverage. | Test cold and old saves, two tabs, a failed delete, version rollover, non-4/4, section changes and more voices. Preserve the exact legacy rig bank. Older builds can reject a backup containing that key. Never diagnose a quota problem from a generic failed write. |

## Milestone 1 · Make room to play

Use the [design review](audit/dec14-roadmap/next-phase.md) for layout evidence and ADR-095 for the player experience. Compare the [90 initial views](audit/dec14-roadmap/screen-review/index.html) before changing layouts. ADR-094 applies to each screen class. Keep scaling and monitor calibration separate from page composition.

Use the [paired screen review](audit/2026-12-12-app-review.html) and [independent review](audit/2026-12-12-claude-review.md) together. The codes below refer to that review. Earlier Trust work used some of the same letters.

| Place | Change and acceptance test |
| --- | --- |
| Stand and Practice · C1, C2, M1 | Put pinned resources, recent music and direct controls within reach. Replace assigned sets, course steps, coaching and grading with player-selected utilities. Keep the shared tempo, free exploration, loop controls and optional input. Reuse the existing slot and route while evaluating the proposed Tools label. |
| Library · T1–T3 | Lead with search and browsable resources by subject and instrument. Show the relevant facts before any interaction. Keep substantial articles, figures, audio, terms and contextual links. A tool opens directly and Back returns to the same passage. |
| Fretboard and examples · C3 | Apply [the marker table](audit/2026-12-12-marker-review.md) through IntervalMarks, figure intent, chord book, legends, linked terms and tour. Check [physical placement and guide visibility](../design/FRETBOARD_INK.md#acceptance-before-rollout) on every neck. Test chord root versus tonic, ring counts and colour-independent roles. Keep map, labels and listening predictable. Fit two Modes rows and Play together. |
| Jam · M2, M3, T3 | Keep Play and Write, the three moved settings and As written / Added color / Swapped chords. Add navigable headings and usable legend targets. Show the cue once, speak it once, put modes and explanation under “Why these notes”. Test long chords, extensions, repeated changes, long songs, Shapes, odd metre and every Write tab. |
| Across all five · C4 | Reconcile the [navigation guide](../design/NAVIGATION.md), names, route aliases, headings and icon states. Preserve the five places, Stand as Home, Folio and the shared clock. Verify tool return, search, pin, Back, Escape and restored focus. Compare desk docking before changing the accepted layout. |

**Controls.** Opus carries forward the isolated kit on `fable/surface` and the [December specimen](../design/dec11/README.md). Reuse Folio type, paper, ink and spacing. Finish the field, slider, two-row selector, link target, menu, status, sheet and example player. Distinguish primary, selected, pressed, focused, loading, disabled, retry and error states. Replace duplicated rules as views adopt the kit. Test actual hit areas with a 44 CSS px target for common actions.

**Performance.** Astra measures request bytes, time to usable view, first note, longest task, background packs and offline install separately. Defer the next unnecessary band, studio or reading payload. Keep Chords and tour generated from source. Move remaining authored root scripts in small, tested batches with both builders and cache fingerprints. Verify teardown, repeated navigation, scale override, workspace density and quality independently. Protect current caps before tightening towards 1,500 KB.

## Maximum PC fidelity

**14 December · Rendering order.** Use the [Interval rendering plan](../design/INTERVAL_RENDERING_PLAN.md) for the visual work in steps 1, 3 and 4. Start each change inside the playable application. Keep the room dimmer, add a restrained lift from the study lamp and reserve the whitest part of a sounding marker for the pitch. Preserve the audio sequence and independent controls below.

**Target experience.** On Owner’s 34-inch 3440 × 1440 display at playing distance, change F to Fm. Hear A fall to A♭ while the other strings ring. See the moving piece lift, the shadow soften and the light catch the paper and the neighbouring edge. The letter stays readable throughout. Playback, motion and the exported phrase agree.

**Offer independent audio and graphics choices.** Extend [IntervalQuality](../src/page/blocks/07-iv-quality.js) with an optional maximum setting for each. Keep Auto, existing tiers and manual choices. Select the most convincing combination the machine can sustain while playing. Give the player a way back if it struggles. Keep one song, one clock and the same musical meaning across all devices.

### Build and compare

| Step | Astra | Opus | Evidence to advance |
| --- | --- | --- | --- |
| 1 · Establish the reference | Capture current High and Studio on the same build, chart, seed, room, camera and clock. Record device, GPU, scaling, refresh rate and audio output. | Set the visual direction with Owner and choose a real performance for comparison. Mark the attacks, held notes, turn and loop seam. | Repeated baseline captures agree. Use the [simulated desktop measurements](STATE.md#desktop-and-phone-comparison) for sizing and measure the real PC separately. |
| 2 · Maximize audio | Follow the [sound studies](SOUND_ROADMAP.md#study-order). Compare original and compressed attacks, multiple real takes, per-string releases, dynamics, independent doubles, full amp captures, cabinets and room tails. Test selective oversampling on nonlinear stages only where it removes audible artifacts. | Judge each change in a complete phrase, first exposed and then in the band. Prepare blind, level-matched comparisons on speakers and headphones. | Owner prefers the performance and can play along. Check repeated notes, sustained chords, stereo and mono, edited rigs, live playback and WAV export. Keep rejected takes isolated. |
| 3 · Render a photorealistic scene | Match real references and offline path traces with the live renderer. Model edge geometry, grain, ink, reflection, transmission, blocked light and soft contact shadows. Compare material improvements at fixed resolution before trying extra pixels. | Specify stock, finish, lettering, depth and lighting for the entire scene, including chart, controls, strings and markers. Compare rest, attack, sustain, bend and release by day and night. | At normal size the object looks physically present and stays identifiable in motion. No sliding grain, lost accidental, false ring or second apparent attack. |
| 4 · Play both together | Run a 30-minute trial including a dense band, live input where available, scrolling, bends, edits, switches and a loop. Compare audio alone, graphics alone and both enabled. | Ask Owner to repeat the passage from his seat, then test Jam Write, Fretboard, Practice, Library and Stand. | Log playback interruptions, frame times, input delay, memory and Owner’s verdict. Approve each improvement separately and the combined experience before rollout. |

### Device budgets

| Budget | Phone and constrained devices | Capable PC trial |
| --- | --- | --- |
| Startup | Retain the existing per-route ceilings. Measure Practice and Stand before assigning limits. | Keep the same shared core. Measure desktop-only code separately. Trial up to 100 KB extra raw per route for demonstrated desktop features only. Defer larger modules until needed. |
| Recordings and storage | Keep on-demand packs and the current 80 MiB / 120-entry audio cache. Measure first sound separately. | Try an optional 320 MiB cache for selected Studio packs if storage permits. Review entry count, version churn, deletion and eviction. Decode only the active instruments. Keep downloads explicit and reversible. |
| Live sound | Preserve musical timing, pitches and controls with lighter processing. | Test better source takes, articulation, independent doubles, amp and cabinet paths and recorded rooms at 48 kHz. Compare the same passage blind before increasing processor cost. |
| Graphics | Keep legible marks, reliable input and the adaptive shadow fallback. | First fix lighting stability and refine materials. Compare the present 3× render scale with a 4× trial on the measured neck, within the existing High pixel ceiling where possible. Prioritize the moving instrument over static decoration. |

**Acceptance on hardware.** At 60 Hz target a 95th-percentile frame time within 16.7 ms, zero audio dropouts, stable memory after warm-up and no repeatable regression in first sound or input delay. Record missed frames and worst stalls as well. On a slower machine reduce extra sampling and secondary reflections first. Protect sound timing, note visibility and touch response. Check a laptop on battery and the same passage on a phone. The numbers above are experiments. The goal is the best sustained result Owner can see and hear.

### Folio and marker review

Keep the [spacing study](../render/truth/controls-dec12/spacing.html) as a checkpoint. On one Write view the move from 22 to 29 px between strings changed a 3.63 px overlap into 3.37 px clearance. Repeat on short screens and every tab. Evaluate reduced visual bend independently with the same requested pitch.

1. Owner paused Stage 3. Preserve the four earlier studies as controls. Astra’s six photographic concepts reopen construction, profile, inscription, proportions and spacing. Opus turns the chosen direction into a production specification after Owner’s review. Keep musical roles, legibility and light only while sounding.
2. Astra repeats [production controls](../render/truth/controls-dec12/README.md) across fresh sessions. Check final CSS, projection, mask, ink and light order, pan return, bend and release, cold High and Standard → High. Resolve control variation before judging small differences.
3. After a direction is selected, follow the [Folio comparison plan](../design/FOLIO_REALISM.md). Compare matched stills, then up to two finalists in motion against the current set on PC and phone. Include the original 22 px Write case, greyscale rings, accidentals and degrees. Owner can choose neither. Review the integrated Jam scene separately before spreading it across the app.

## Milestone 2 · One musical event

**Astra** unifies spelling, parsing, pitch, tuning, capo, duration, attack, release and loop intent by sounding segment. One plan drives the clock, chart, neck, explanation, lesson, Partner, preview and export. Reuse the isolated [performance work](../performance/README.md) after proving parity with the real transport. Check C–F–G–C, C7–F, borrowed iv, F♯m7/C♯, split bars, slash bass, odd groups, finite endings and ambiguous loops. A recurring G–Am cannot establish an ending by itself.

**Opus** extends the [cue fixtures](../tests/fixtures/harmony-cues.json) beyond the 112 changes. A cue about pitch classes cannot promise a particular grip. Test actual voicings, transposition, register, legibility, sound and timing. Keep or hide a cue according to available evidence. Stop and navigation must leave no late note or stale label.

**Before milestone 3** confirm that each instrument and tuning opens a useful reference and its matching tools without prerequisites. Check high and low G, bass, short-string banjo, capo and standard guitar. Preserve local settings and history across upgrades. Offer a clear fallback when an instrument or input is unavailable.

## Milestone 3 · Write and recover one song

Until arbitrary spans round-trip, reject an unsupported third change before a destructive save or play, identify the affected bar and keep the original recoverable. Test editing, imported and restored songs, Circle, deep links, presets and lesson handoffs. The injected failure alone says nothing about normal UI frequency.

Astra then introduces one versioned song document for Jam, Circle, lessons, Partner and export. Support sections, arbitrary durations, non-destructive audition, persistent Undo and migration. Opus tests one eight-bar motif, phrase, melody and variation. Distinguish Keep as new from Replace section. Close when three changes survive every stage, both songs reopen and Owner can repeat the task unaided. Use that evidence to scope a songwriting path.

<a id="milestone-4--teach-for-recall-and-transfer"></a>

## Milestone 4 · Reference and player-controlled examples

**Start this work during milestone 1.** Present the useful explanation immediately. Keep a warm, knowledgeable voice and freely playable demonstrations. Remove “guess, play, check, try again” sequences, including ungraded prompts. A detailed article can stand on its own. Opus owns accuracy, clarity and examples. Astra verifies direct links, pitch, timing, contact identity, mute, Stop and return. Check B03 and high-G u13 in their own instrumental contexts.

| Editorial pass | Carry forward and verify |
| --- | --- |
| Paths and accuracy | Keep the recorded guitar and ukulele ordering fixes. B02 and u02 have independent replacement bodies with repeated text. Edit by reading ID, block and prior text. Prove the other body did not change. Check B05C/B05A contradictions, u04 fingers, u08/u09 sequence, u13 prerequisites and ub03 takeaway. |
| Musical claims | Verify B11R reach, B12 open note, B15 context, B13 wording, B13B/B14/BC3 tempo, B06/BC2 exercise and BC2 backing. Check bs06 and HV04 counts, HV08 sequence, N07 strings, N15 direction and N02 heading. Resolve against the figure, tuning and audio before changing claims. |
| Tools in context | Use the [tool audit](audit/2026-12-12-lesson-tools.md) to locate drill handoffs. Replace them with relevant tuners, maps, comparisons, chord or audio controls where useful. A concise reference can end with the answer. Inspect prose, captions, course links, standalone tools and hidden checks together. |
| Reference and structure | Fable reports restored E09, E21 and HLS figure targets. Check every variation against the visible score and sound. Audit conflicting layer IDs before changing builder precedence. Check E07 six/seven, LX-LENSES/E26 rings, E31 caption, E01 level, E12 leaps, E24 ordering, BTS-MIAB check text and HLS-TAB count. Preserve HLS membership. Test inserts and moves on a disposable layer before applying them. |
| Remaining surfaces | The three reported batches cover the reading review. Check the nine patches in the app. Then finish terms, Stand cards, progression explanations and licks. Review warnings by ID including song titles, idioms, length and repeated exclamations. Keep useful examples available beside the explanation. Verify variation names, tempo, style, accessibility and return position. |

Follow [source and corpus rules](../../CLAUDE.md) and the compatible accuracy and preservation guidance in the [editor’s brief](../corpus/polish/BRIEF.md). Before writing, check preservation and dry-run the batch. Verify voicings before fret edits, including re-entrant strings and the banjo fifth. Preserve patches, IDs, links, instruments and unaffected path order. Use scoped edits where a whole-reading round trip changes unrelated fields. Build, compare each changed field, verify staged and live outputs separately and rerun the tool audit. A clean validator does not resolve a musical contradiction.

## Sound phase · a band worth an hour

**[Audio rebuild](AUDIO_REBUILD.md)** sets the implementation order from the recorded rhythm section through live Jam and the repertoire. Use the [sound studies](SOUND_ROADMAP.md) for engineering evidence and parked changes. Keep direct access and song recovery first in production. Use free recordings and no spending or recording from Owner.

**Next in audio.** Start [Phases 13.5–21](AUDIO_REBUILD.md#the-band-and-the-instruments) on two parallel tracks. Keep human feel under review while the band learns harmony, interaction and individual musicianship. Develop the instruments alongside those decisions. The first [Phase 14 rehearsal](../sound-lab/harmony/README.md) returns to [Room to Breathe](../sound-lab/anticipation/README.md) and [The Human Ensemble](../sound-lab/human/README.md). Hear the original line with a gentler build, then the same connected take over silence, a bass inversion and a change of harmony. Next check an ambiguous third, a late release and a change of key with an independent player. Compare automatic, cued and supporting entrances on a dry interface. Check quiet re-entry, false starts and timing under device load.

**Listening and integration.** Test whether listeners can identify the earlier guest independently of how much they like the result. See [research and controlled comparisons](../sound-lab/returns/RESEARCH.md). Check [instrument mechanics](../sound-lab/conversation/IMPROVISATION.md) and [cross-genre phrasing](../sound-lab/living/LINEAGE.md) through local changes of key. Retest [voice ownership](audit/mastering-dec13/ensemble.md) and the [monitor](audit/mastering-dec13/monitor.md), including live edits and timing under device load. Keep established playback as the default pending a playing review. Then revisit [Can the band listen?](../sound-lab/dialogue/README.md), [Tidal Lock](../sound-lab/tidal/README.md) and [the trio](../sound-lab/trio/README.md). [Dead Stop](../sound-lab/groove/README.md) and [Signal Chain](../sound-lab/voices/README.md) still need convincing extended-range attacks and releases, continuous playing and both amps under load. Review the [native low-string proposal](../sound-lab/human/EXTENDED.md) at D10 before any transfer. Production catalogue writing stays paused.

Owner rejected the old sounds. Skip old-versus-new listening rounds. Use complete new performances with the actual technique, including independent takes for heavy guitar. A missing second take need not delay other work.

**Before integration**, prove the [shared event plan](#milestone-2--one-musical-event), protect [saved music](#milestone-3--write-and-recover-one-song) and compare live playback with export. Aim for [maximum PC fidelity](#maximum-pc-fidelity) while preserving timing, notes, cues and settings on Standard and phone. Check timing and release fixes separately. Owner decides audible changes by listening and playing. Publication remains a separate decision.

### Library commitments

The [whole-library brief](briefs/preset-library-2026-12-06.md) covers tracks, grooves, bands, rigs, strums and progressions. S7 starts with the Pilot Six. These are seven catalogue IDs because the synthwave comparison uses two tracks. The five new sound studies have their own scores.

- **L0–L1** · Refresh [inventory](../content/library/inventory.json) and [coverage](../content/library/coverage.md). Record hook, emotional start, turn, ending, role, register and actual sound. A key, seed or mix variant cannot fill a missing style.
- **L2–L3** · Check [the six pilots](../content/library/gate11-listening-notes.md) and all five journeys in the brief. Preserve one-action Em–C–G–D, mood and two-chord search, whole-track and contrasting previews, part swaps in the current section, Stop during loading, visible length changes, Apply, Undo and return to results. Measure taps, mistakes and time to first sound with one thumb and a keyboard.
- **L4–L10** · Give each family contrasting pieces, reusable progressions, playable roles, steady and evolving loops, and presets mixed in context. Exercise eight repeats at slow, written and fast tempos. No doubled pickup, cut sustain, drift, unwanted ending or masked cue. Include the nine priority families and regional traditions. Reconcile every remaining entry against the inventory and record heard, played and approved separately.

## Expansion

Keep the existing U1 and U2 code under test. Verify high-G versus low-G, baritone, D tuning, adaptation, stroke vocabulary, ties and fingering on real instruments. The [PC and ukulele brief](briefs/pc-ukulele-2026-12-06.md) still governs seated use and musical parity.

**Conversation 10** · Keep [u14](handoffs/conv10-pilot/readings/u14.md) isolated. Its two endings can demonstrate voicing choices side by side, with the high-G and low-G differences already explained. Retire the assigned practice formats. The other nineteen proposals stay held for review as reference material.

**Behind the Song** · Preserve the three current studies. The [archived Conversation 10 table](ROADMAP-archive.md#conversation-10-candidates) lists candidates for five more guitar, five ukulele, four bass and three banjo studies. Alternatives share a slot. Keep all 17 held for the existing repertoire and rights review per work, arrangement, recording and reference. Use original musical studies meanwhile. No automatic cross-tuning rollout.

**Experiments and deferrals** · Before starting, name a pass threshold and cost limit. Validate recorded-input accuracy before wider following (EXP-006), then the low register (EXP-008/004) and banjo sources and recording quality (EXP-005). EXP-003 now belongs to the photorealistic PC comparison above. Keep technique expansion tied to a credible instrument. Hold unreviewed instrument, rig, preset and track batches, new destinations, 8K export and domain moves. Reopen external asset hosting only when the archive’s size or delivery conditions apply.

## Milestone 5 · Rehearse release

Start repairs now. The [verification list](STATE.md) owns current results. Astra reconciles source changes into a recoverable candidate, proves both builders match, and checks storage, offline upgrades, long sessions, budgets and hashes. Opus walks each task by touch, keyboard and screen reader, reviews text and music and supplies the remaining [player tests](PLAYING-CHECK.md). Record unsupported cases, known failures and rollback before requesting a release decision. Keep site upload, Android package, release metadata and listening approval separate.

## Scope and history

[ADR-093](DECISIONS.md) supersedes the conversation sequence. Preserve the [original roadmap](ROADMAP-archive.md), including its constraints, F-001–084, opportunities, work packages, experiments, Trust, rhythm, realism and library specifications. The [initial audit](audit/2026-12-11-interval-audit.md), [first editorial audit](audit/2026-12-11-fable-audit-and-roadmap.md) and [second pass](audit/2026-12-11-fable-second-pass.md) explain the starting point. Reproduce historical findings before assigning repairs.

Interval stays free, private and usable in the browser without installation. Guitar, bass, ukulele and banjo share one state and one vocabulary while keeping their own playing techniques. Keep personal data local, use physical light and reserve synthesis for synths, keys and electronic drums. Preserve the existing five places and the [design canon](../design/FOLIO.md).

</details>
