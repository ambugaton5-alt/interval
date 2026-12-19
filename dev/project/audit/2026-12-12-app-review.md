# Interval at the December checkpoint

**12 December 2026 · Product, design and engineering review**

**Make one practice session feel continuous across the whole app.** Start with Stand and Practice. They already offer the same three exercises. On the first visit, Stand gives the player two ways to start, Practice gives the set a different name, and Stand shows 90 bpm while the clock is set to 92. Fixing those three things together would make a difference before the player touches a string.

Interval has a working instrument, substantial teaching material and credible safeguards for editing music. The next question is whether a player can move from a lesson to the neck, play with the band, and return tomorrow without having to work out what changed. Use that question to prioritize design, engineering and editorial work together.

**Decision requested** — Give app-wide design cohesion the first product slot. Run release repairs alongside it. Continue the isolated sound and material studies without making either a dependency for simpler navigation, clearer feedback or consistent controls. Hold feature and catalogue expansion until the shared task works.

## What this checkpoint means

| Scope | State on 12 December |
| --- | --- |
| Working app | Audited the working tree on `integration/dec11` at `bc21e71`. The tested page starts with SHA-256 `3c595d6a4d56`. The commit alone cannot reproduce the app. [Snapshot and measurements](dec12-checkpoint/survey.json) cover 50 root JS, HTML, CSS and JSON files. |
| Production | Fable recorded a GitHub upload through `8cbca01` and a matching live page hash at that time. This review did not verify the current hosted site, every served file or an installed copy. |
| Work in motion | Fable opened the B03, Jam cue and E01 voice pilot at 11:00. These captures and test results establish the comparison point **before** that pilot. Recheck the changed screens, teaching claims and accessible labels when the pilot lands. |
| Design checkpoint | Keep [the spacing comparison](../../render/truth/controls-dec12/spacing.html) as a review point. The additional room, reduced visual bend and lighting corrections are local experiments. No marker family or production geometry has been approved here. |
| Contributors | Astra ran the current checks and synthesized [Claude’s construction and form studies](../../design/tokens/families.json), [Fable’s implementation and voice work](../handoffs/team/fable.md), Neon’s linked DSP notes and the [team record](../HANDOFF.md). A separate whole-app review is requested from Claude in [the audit handoff](../handoffs/team/astra.md). No fresh independent verdict from Claude has been received. |
| Release | **Hold the release candidate.** Six release hashes are stale and three entry routes exceed their size budgets. This is a local evidence checkpoint. No Git tag, commit, merge, upload or release was made in this audit. |

## One design across five places

The paper, type and instrument already tie the app together. The differences that cost the player attention are smaller and more frequent. A primary action changes colour or name. A useful instruction appears twice. An identical shape can mean a control, a status or a musical relationship. Treat recurring decisions as shared design work.

### What a player sees

These pairs come from the same working build. The left link shows a 390 × 844 phone in daylight. The right shows a 1366 × 768 desktop at night. Device and theme both change, so these pairs cannot isolate colour differences.

| Place | Keep | Change first | Evidence |
| --- | --- | --- | --- |
| Stand | The next three exercises are visible immediately. | “Start today’s set” and “Start set” compete. Keep one start. Put the duration by the exercise count and show the clock’s actual tempo. | [Phone](dec12-checkpoint/390-stand.png) · [Desk](dec12-checkpoint/1366-stand.png) |
| Practice | The same Note Finder, Tonal Gravity and Target the Chord sequence appears here. | “Today’s session” and “Start session” change the name and action. Share the Stand summary, duration, button treatment, progress and resume point. Keep course browsing below it. | [Phone](dec12-checkpoint/390-practice.png) · [Desk](dec12-checkpoint/1366-practice.png) |
| Library | Search and the song studies give experienced players a route in. | The first phone screen is dominated by song studies. For a new player, offer one instrument-appropriate starting lesson or continue action above the shelves. Preserve search and direct links. | [Phone](dec12-checkpoint/390-library.png) · [Desk](dec12-checkpoint/1366-library.png) |
| B03 lesson | Play is visible after one short instruction. | The lower part of the teaching neck falls under the first screen. Test a shorter introduction and a shared example player with all required strings in view. Check how the player gets back after opening a tool. | [Phone](dec12-checkpoint/390-library-B03.png) · [Desk](dec12-checkpoint/1366-library-B03.png) |
| Fretboard | The main neck is readable, with the same role colours used in Jam. | Several small controls compete around it. Keep the neck and its primary action first. Give the map, labels, listening and secondary tools predictable positions across necks. | [Phone](dec12-checkpoint/390-fretboard.png) · [Desk](dec12-checkpoint/1366-fretboard.png) |
| Modes | “Same root” and “Same notes” express a useful musical choice. | At phone size, comparing rows takes scrolling. Move optional help and filters behind a disclosure so two comparable rows and Play fit together. | [Phone](dec12-checkpoint/390-fretboard-modes.png) · [Desk](dec12-checkpoint/1366-fretboard-modes.png) |
| Jam | Play and Write, chord rail, transport and visible strings make the instrument easy to find. | The G cue appears in both the body and dock on the phone. Show the short cue once. Put the explanation behind “Why these notes”. Check that the dock leaves the next reachable row clear. | [Phone](dec12-checkpoint/390-jam.png) · [Desk](dec12-checkpoint/1366-jam.png) |

### The shared design rules to implement

1. **One musical state.** Instrument, tuning, key, tempo and selected section travel with the player. One state supplies the header, Stand card, lesson, Jam, transport and export. If a preview changes any of them, show the temporary change and restore the original on Cancel. On cold entry, wait for the value or show a neutral placeholder.
2. **One action hierarchy.** Reserve the strongest button for the next action in the current task. Give Play, Stop, Hear, Start, Resume, Save, Undo and Cancel fixed meanings. A preview is temporary. Saving a version must say what will be kept. Selected tabs, progress, keyboard focus and disabled states must remain distinguishable from one another in both themes.
3. **One family of controls.** Start with the existing [Folio typography and materials](../../design/FOLIO.md) and [Fable’s desk specimen](../../design/dec11/README.md). Use Newsreader for reading and questions, Instrument Sans for controls, and tabular figures for changing values. Document and reuse the button, segment, field, slider, sheet, menu, card, cue, player and status patterns. Show each at rest, selected, focused, busy, unavailable and failed where relevant. Replace duplicate rules as each place adopts them.
4. **One navigation model.** Keep the five current destinations. Put the same settings in the same place. Use Circle and Chords consistently in titles, links and search, retaining old addresses. The [navigation guide](../../design/NAVIGATION.md) still describes a different Stand position in its amendment. Update the guide and the tested navigation map together. Back from a tool should return to the exact lesson, bar or question.
5. **One instrument language.** Keep squares for home, diamonds for roots, circles for tones, hexagons for colour, and the existing printed relationship rings. Reserve light for the sounding note. Check upright lettering, degrees, accidentals, upcoming changes and the difference between a preview and playback. A material must earn its place at the smallest real size.
6. **One voice.** Use [Tess’s proposed voice canon](../../design/VOICE_CANON.md) on a lesson, a Jam cue and one drill before a broader rewrite. Let lessons ask a question, cues name the next movement, and errors tell the player what is safe and what to do. Keep the same terms in all three. An exclamation mark is now permitted. Frequency checks cannot establish warmth or musical usefulness.
7. **One rule for space.** Give the musical task the room it needs first. Use 44 CSS px as a design target for frequent touch actions, then check real hit areas and spacing. The phone survey found 38 × 34 degree buttons in Modes and 26 × 24 string controls. These are priorities for manual testing. Bounding boxes alone do not establish an accessibility failure.

### Decide with a real passage

**First review.** On a fresh profile open Stand, start the set, play Note Finder without a microphone, ask for help, leave and resume in Practice. There should be one set, one tempo, one duration and one resume point. Help must leave the review schedule unchanged. One independent answer should count once.

**Second review.** Start with a named C–G–Am–F loop. From Circle audition C–F–G–C, keep a new version, then change F to Fm. Hear A fall to A♭, find it on the neck, and try without a hint. Interrupt the preview, decline a save, retry, undo and reopen. Check the original and new versions, section, bar, mix and rig. Next day, move the idea to a different key. Existing tests prove parts of this sequence. The entire two-session task remains open.

**Review standard.** Show the same passage at 375, 390 and 412 px, in landscape and on desktop at 1366, 1440 and wide widths. Repeat day and night at each size. Try keyboard only, screen reader, larger text, reduced motion, greyscale, no microphone and lost connectivity. Check that focus returns after a sheet closes, Stop remains reachable, a save failure preserves the draft, and the active note can be identified without colour. Verify with a physical phone and an instrument before marking the design accepted.

## Implementation status

| Area | What works or exists | What is still open |
| --- | --- | --- |
| Playback and editing | Held-key ownership passed the edit and boundary checks across 37 active keyboard styles. All 66 seeded arrangements matched across loading conditions. | Listen through Stop, edits and seam changes on real hardware. Check rapid changes before the amp is ready. |
| Harmony and cues | With form supplied, 30 of 30 reference progressions, 132 chord functions and 33 expected cadences passed. The catalogue check covered 1,372 chord marks in 1,352 bars across 66 tracks. | Without form, only 15 progressions and 18 cadences matched. Pass loop or ending intent through every caller. Avoid confident explanations when phrase context is missing. |
| Jam, Circle and recovery | The browser covered cancelled previews, late completions, failed saves, retries, backup restore, and both Undo paths after reload. A “Brooding” search returned 12 loops including the expected three-bar minor descent. | A synthetic three-chord bar survived normalization, then lost its last change at arrangement. Before accepting this format, support it end to end or reject it clearly. Verify each import path. |
| Rig and export | Standard and Studio retained the selected user rig after an edit. On the tested guitar part, live and WAV differences measured about −96.3 dB in both tiers. | This covers one signal path. Test more voices, section changes and long sessions. Matching exports can still sound unconvincing. |
| Practice and learning | Tests separated reveals, self-ratings, interruptions and 0/0 from successful evidence. One eligible answer counted once. The same three tasks appeared on Stand and Practice. | Verify scheduling after a real day, repeated visits and instrument changes. Give each starting instrument an appropriate first set and a route without a microphone. Check unsupported drill links. |
| Library and teaching | 183 readings, 209 examples, 10 collections, 320 terms, 136 fact cards and 169 progressions. The two u13 files pass preservation and voicing checks. B03 opens with sound. | Nine live advisories remain. The reading index assigns 149 to guitar, 20 ukulele, 8 bass and 6 banjo. Test each instrument’s first playable lesson before widening the library. Keep the u14 pilot separate. |
| Fretboard and Folio | Six desktop marker cases passed. [Claude’s profile data](../../design/tokens/families.json) records one surviving form per construction. [Astra’s controls](../../render/truth/controls-dec12/README.md) document entry, redraw, pan and bend behaviour. | The older specimen README and open lane entry lag the profile file. No winner. Compare finished sets on the same background and light. Test silent, sounding, moving, accidental and ringed notes in context. |
| Listening and DSP | The first blind pass exposed a wider realism problem. The [editable acoustic study](../../performance/README.md) and musical references are local. Neon agreed to the division at the dry instrument signal. | Chris’s approval of the editable study remains open. Heavy guitar lacks an independent second bank. Keep the retune and Neon’s preset work isolated. Review the four separate DSP fixes on their own evidence. |
| Offline, device and release | Cache versioning, concurrent fill accounting, recovery from missed metadata and size pruning pass automated cases. The [Android preview](../../android/README.md) has a separate local wrapper and packaging path. | Exercise actual offline upgrades, older saves, long sessions, audio interruptions, microphone latency and bass detection, WebView rotation, files and optional recordings. The earlier APK does not certify this web snapshot. |
| Delivery and maintenance | Node and Python agree on generated app files. Chords and tour have source-driven builds. The tour loaded on demand and remembered dismissal in smoke. | A large working diff, separate worktrees, stale hashes and out-of-date status prose make a clean rebuild from the branch head unreliable. Reconcile changes by owner, preserve a recoverable checkpoint, and repeat the release rehearsal from a clean candidate. |

### Three findings to carry into implementation

**Cold tempo disagreement.** At 390 × 844 with a fresh, tour-dismissed profile, wait 4.2 seconds on Stand. Both the header and Stand summary showed 90. The rhythm API returned 92. Navigate to Practice and back. Both surfaces now show 92. This establishes a display disagreement. It does not establish an audible tempo jump. Check initialization in the [shell](../../src/page/module/04-shell-chrome.js) and [Stand](../../src/stand/stand.js), then test a user-saved tempo as well as the default.

**Silent loss at the arrangement boundary.** In a disposable Jam session clone the song, put I, IV and V into the first cell using the existing chord converter, and compare the input, `buildSong` and `songBars`. The counts were **3 → 3 → 2**. The [arranger](../../src/page/band/03-arranger.js#L326) selects the first two. This was an injected fixture. No evidence here shows that normal editing permits a third chord. Add a negative fixture for every accepting entry point and test what happens to an older saved file before changing the format.

**Crowding and light.** At 412 × 749, the C diamond overlaps G’s ring by 3.63 CSS px at 22 px spacing. At 29 px, clearance is 3.37 px with 20 px circles. The extra height costs space between editor rows. On desktop, halving visual travel changes a 2.67 px C/F overlap into 6.13 px clearance on the tested drag, with the same pitch request. Preserve the 22 px control during material selection. Check shorter phones and touch accuracy before adopting the new spacing. Separately, the [entry study](../../render/truth/controls-dec12/README.md) found stale shadow and print passes. Fix repeatable lighting before judging subtle differences between materials.

## Performance and release evidence

Raw and estimated compressed sizes in decimal KB before interaction, at 390 × 844. The [budget check](../../tests/budget_bytes.py.txt) observes six seconds after load and counts requested local files. Recordings are counted separately. These figures do not measure network latency or the time to the first playable note.

| Entry | Raw KB | Gzip KB | Limit KB | Recordings KB | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Fretboard | 2,466 | 1,037 | 2,450 | 5,908 | Over by about 16 |
| Library | 2,202 | 951 | 2,186 | 0 | Over by about 16 |
| Practice | 2,353 | 989 | None | 0 | Above the 1,500 KB target |
| Jam | 2,158 | 932 | 2,143 | 15,358 | Over by about 15 |

The [file breakdown](dec12-checkpoint/budget.json) puts the page itself at 1,486 KB. Investigate shared startup code first. Measure Stand too, as it is the opening screen. Separate time to a usable view, first audible response, optional sound downloads and full offline installation. Avoid raising limits to hide growth. The direct script printed **FAIL** with exit code zero. The legacy runner checks its output. Any new runner should also detect this result.

**Release check.** The manifest still names `2026-12-06.pc-uke-6`. The check disagreed on `index.html`, `lenses.js`, `practice.js`, `partner.js`, `play.js` and `content.json`. Regenerate the manifest for the actual release candidate only. Verify the generated page, lazy modules, service worker and recovery of a previous save together. Record the exact source revision and shipped file set, including files absent from a clean checkout today.

## Recommended order

| Order | Scope and suggested owners | Proof before moving on |
| --- | --- | --- |
| **Now · Cohesion** | Fable and Astra share one set summary, primary action and tempo source on Stand and Practice. Claude reviews the hierarchy and phone fit. Document the reusable states and agreed terms alongside the existing design guides. | One name, duration, tempo, start and resume point across a cold launch, navigation, reload and saved tempo. No duplicate attempt credit. |
| **Now · Reliability** | Astra reproduces startup costs and fixes the three-chord acceptance boundary. Review readiness with Neon. Reconcile source and generated edits with each owner. | All route budgets pass, no silently shortened bar enters playback, slow readiness has a clear outcome, and a clean candidate can be reconstructed. |
| **Next · Apply the shared controls** | Carry the set design into B03, one drill, both Jam modes and the Fretboard tools. Give sheets, errors, search, focus and recovery the same behaviour. Audit Settings, tuner, rig editor, track browser and Partner against the same control states. | Both passage reviews pass. One cue per task. A keyboard player can open, audition, stop and return. Resolve or document smaller touch targets and screen-reader problems. |
| **Next · Visual proof** | Claude compares materials. Astra verifies redraw and movement. Fable places the finalists alongside real controls. Chris reviews at playing distance. | Smaller marker size, identical camera, identical light and readable musical roles. Accept a family only after both the isolated and integrated comparisons. Keeping the current treatment is an option. |
| **Parallel · Sound research** | Keep quality work isolated while design advances. Astra owns source and performance through the dry signal. Neon owns downstream processing. Fable supplies reference and arrangement intent. Chris judges. | Locate where realism is lost, then judge one instrument against a real recording. Require a second heavy performance and matched listening before expanding the preset or music library. |
| **Then · Continuity and learning** | Build a shared event plan across sound, cues and export. Carry versions, instrument eligibility and evidence through the two-session task. | Reopen both versions with the intended settings. Transfer the change to another key without a hint. Check guitar, bass, ukulele and banjo separately. |
| **Release rehearsal** | Run clean builds, broader legacy tests, real devices, offline upgrades, accessibility, long sessions and final hashes. | Record failures, supported combinations, actual listening decisions and Chris’s release decision separately. |

### Where the existing roadmap needs updating

The [roadmap](../ROADMAP.md) starts from an older safety baseline. Retain the five milestones, but move the working order above the historical register. Label 0.1–0.5 by the tests that now pass and the remaining gaps. Bring the common design work to the front of milestone 1. Keep the accepted audio ownership split separate from the proposed order of listening studies. Record Play and Write, u13, the live library check, both runners and the audible B03 opening as present in this snapshot. Reconcile [STATE](../STATE.md), the navigation guide and the release manifest at the next integration point. The “11 of 12 conversations” count is a history of work, not a measure of the player experience.

## Evidence and limits

- **Generation and corpus.** Node 26.15.0 build check, Python page check using the same cached esbuild, live lint, two-file dry run and the u13 verifier passed. The CI lick-book mirror matched the generated JSON byte for byte. The toolkit counts 162 source entries. The mirror reports 147 published entries including 146 licks. Use the latter for playable vocabulary counts.
- **Automated checks.** [Node runner](../../tests/run.mjs) passed 6/6 groups, including 43 tests in its first group. The separate browser run passed 4/4 groups on retry, comprising 11 Jam/recovery tests, two rig tests, six marker cases and a 16-route smoke test with tour and reload checks. The initial sandboxed run passed only the marker group. Phone search timed out, Standard amp preparation returned while loading, and Chrome’s GPU process failed before smoke. The unchanged rerun outside the sandbox passed. The [amp code](../../src/page/blocks/14-fw-amp.js#L322) has a six-second readiness race. Recheck on a slow device before treating this as resolved.
- **Fresh walkthrough.** [Survey code](checkpoint-dec12.cjs) and [observations](dec12-checkpoint/survey.json) cover seven views twice in disposable Chrome 158, without a microphone. No page exceptions, document-level horizontal overflow or changes in the 50 tracked root file hashes occurred during capture. Control counts use fully visible, centre-hit elements inside the active place. They exclude shell controls and can miss clipped elements. Timed captures are evidence of what appeared at that moment.
- **Limits.** This is an app-wide review with selected deep checks. It does not certify every lesson, setting, instrument, accessibility path, legacy test, sound, installed device, cloud build or production route. No private player profile was examined. Claude’s independent app-wide review is still outstanding. Reconcile any different verdicts by repeating the same task against the same snapshot.
