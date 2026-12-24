# Interval · Whole-app audit and remediation roadmap

**Current work** · [Integrated polish plan](polish.md) · [Compare first views](screen-review/index.html) · [Returns, Find, tracks and Settings](returns.md) · [Design review and remaining acceptance tests](next-phase.md) · [First implementation and baseline](implementation.md). The findings below describe the original candidate.

14 December 2026 · Local integration/dec11 · bc21e71 with uncommitted changes · index SHA-256 prefix 94330361b02c23f4

[Open the interactive report and control explorer](Interval-roadmap.html) · [Existing roadmap](../../ROADMAP.md) · [Pre-repair review](../dec14-review/Interval-audit.html)

Start with recovery and export. Keep the five destinations, physical neck, shared daily set and no-microphone path. Work on B2, C1 and C3 while engineering freezes the build. One owner edits each shared source. Use the existing musical passage across the product.

## Delivery order

**Protect saved music · A1 → A2, A3, A4**  
Freeze the candidate. Prove save, recovery and silent playback before changing the song model. Start the state inventory and offline checks here.

**Make the first task fit · A6 → B1, B3–B6**  
Route twelve starting choices to useful work. Give the player a reliable way back. Put the B03 listening prompt ahead of its answer.

**Fix repeated interactions · C1, C2, C3 → C4–C10**  
Start the independent Terms and arrow fixes alongside A. Test one shared control pattern before applying it to the shell, neck and editor.

**Unify the music · A4 + A6 → D2 → D4**  
Confirm the event model against existing chords before migrating songs. Check time units and teachability alongside the engineering work.

**Prove readiness · E1–E7 → E8**  
Start cold-load and regression checks at the baseline. Rehearse on devices, review the selected release scope and require a rollback demonstration.

P0 gates the affected release path. P1 affects core tasks or proof. P2 refines repeated work. S is a localized change, M crosses one workflow and L requires a subsystem or migration. Leads are proposed from the project roadmap. Measured means observed in a probe or count. Source identifies a code path. Protect extends earlier repairs. Verify names an open test, not a confirmed defect.

## Control observations

| View | Theme | Reached | Below 44 | Below 24 | Icon only |
| --- | --- | --- | --- | --- | --- |
| 320 × 600 | Night | 539 | 167 | 23 | 88 |
| 375 × 667 | Day | 593 | 135 | 23 | 89 |
| 808 × 325 | Night | 538 | 226 | 23 | 62 |
| 1366 × 768 | Day | 864 | 287 | 9 | 75 |

Counts repeat across screens. One enabled, rendered element whose center hit itself or a child counts once per capture. Below 44 and Below 24 use the shorter side in CSS pixels. These are triage thresholds, not a compliance assessment. 69 of the 78 under 24 belong to Terms. The nine desktop cases comprise three chord links, five inline links and one level slider. No horizontal document overflow or uncaught page errors appeared in these captures.

## Startup in raw bytes

| Place | Day | Night | Limit | Night over | MP3 |
| --- | --- | --- | --- | --- | --- |
| Home | 2,138,249 | 2,405,242 | — | — | — |
| Library | 2,116,268 | 2,390,916 | 2,186,000 | 204,916 | — |
| Fretboard | 2,392,082 | 2,668,218 | 2,450,000 | 218,218 | 5,908,907 |
| Practice | 2,266,324 | 2,534,290 | — | — | — |
| Jam | 2,072,770 | 2,348,906 | 2,143,000 | 205,906 | 15,358,067 |

Unique local files requested through 1.8 seconds after the route marker. MP3 totals are separate. A dash means zero or no assigned cap. This sample measures file size, not network throughput.

## Action register

### A1 · Freeze a reproducible candidate

**P0 · Release · Measured · Astra · Size S · Depends on –**

Four root files changed during the first survey. The rerun used a frozen public tree. A branch name alone cannot identify this app.

**Change** Capture the authored diff, generated manifest, content revision, device settings and rollback build together. Give each shared file one editor.

**Acceptance** Build twice from the same inputs. Compare Node and Python products, installed assets and rollback hashes. Fail on unexplained differences.

**Trace** dev/tools/build_node.mjs · dev/project/STATE.md

### A2 · Separate download requests from confirmed saves

**P0 · Data · Source · Astra · Size M · Depends on A1**

The browser returns saved immediately after clicking a link. The Android bridge queues the blob and waits for later native messages. A handoff can precede cancellation.

**Change** Use requested, writing, confirmed, cancelled and failed states with an operation ID. Report “Download started” on web. Verify backups by reopening them before marking them verified.

**Acceptance** Cancel the picker, fill storage, interrupt a write, queue two files, then restore the good one into a clean profile. No cancellation shows success or changes the verified date.

**Trace** dev/src/page/blocks/00-iv-store.js 312–340 · dev/android/export.js · dev/android/src/ExportChannel.java

### A3 · Keep the last recoverable edit

**P0 · Data · Source · Astra · Size L · Depends on A1**

Song IDs and Undo are now scoped. The draft map is in memory. The disk compare and write remain separate operations. A tab or process can disappear.

**Change** Store a revisioned recovery journal outside the live library when possible. Make the commit conditional on the last accepted revision in one transaction. Preserve download and save-as-copy if storage fails.

**Acceptance** Write competing revisions in two tabs, terminate after a refused write, delete remotely, reload and retry. Each version is recoverable or clearly identified as memory-only. Never overwrite the newer song.

**Trace** dev/src/page/band/05-transport-io.js · 06-public-api.js · dev/tests/bar_guard.mjs

### A4 · Keep listening level out of the exported song

**P0 · Audio · Source · Astra · Size L · Depends on A1**

Silent startup is fixed. buildSong still multiplies master by the listening level and renderSong calls buildSong. The same arrangement can be rendered at a different drive, including zero.

**Change** Separate fixed song mix, click level and final monitor gain. Reuse the isolated monitor experiment. Keep startup and fallback quiet. Tell the player if exporting an intentionally silent mix.

**Acceptance** Render one seeded passage at mute, 40%, 80% and 100%. Music samples match across monitor settings within the agreed render tolerance. The muted device stays silent, with no click leak, through refresh and engine replacement.

**Trace** dev/src/page/band/06-public-api.js 144–165, 306, setVolume · dev/tools/monitor_trial.cjs

### A5 · Show what is actually available offline

**P1 · Offline · Source · Astra · Size M · Depends on A1**

Only index, Folio CSS and the manifest are critical for installation. Songs and recordings have separate cache lifetimes. A shell can start without the selected exercise or voice.

**Change** Build a readiness check for a chosen set, lesson and track. List required files, missing recordings, size and fallback. Keep the last complete set usable until replacement succeeds.

**Acceptance** Install with a failed optional request, go offline, evict a pack, upgrade with an old tab open and reconnect. Every item marked ready opens and plays, or offers an explicit substitute.

**Trace** dev/src/pwa/sw.js 11, 136–180 · dev/src/page/module/08-jam-boot.js

### A6 · Define who owns each value

**P1 · Architecture · Source · Astra · Size M · Depends on A1**

Context, Pulse, Jam, the practice plan, review scheduling and the active audio owner have different lifetimes. The same tempo appears in several views.

**Change** Publish the owner, scope, precedence, persisted key, fallback and change event for each value. Keep song tempo temporary during playback. Give consumers read-only snapshots.

**Acceptance** Trace fresh, saved, playing, paused, edited and restored states. Home, Pulse and Practice agree outside a song. Stopping a song restores the previous practice clock. Only one transport owns sound.

**Trace** dev/src/page/module/02-context-audio.js · dev/src/page/blocks/67-iv-rhythm-hook.js · dev/tests/tempo.cjs

### B1 · Honor the player’s first choice

**P1 · Onboarding · Measured · Opus · Size M · Depends on A6**

Four instruments and three intents led to instrument-specific lessons, the neck or Jam. Returning Home produced the same three level-one exercises in all twelve profiles on this date.

**Change** Pass instrument, tuning and intent into the first plan. Offer a reference tone and open-string match to a beginner. Let an experienced player resume the selected neck or groove. Preserve later review history.

**Acceptance** Run all twelve paths again without a microphone. The next action fits the stated intent, first lesson and instrument. Changing instruments preserves earlier progress and avoids unsupported tasks.

**Trace** dev/src/tour/tour.js · dev/src/page/module/07-library-stand-practice.js 636–695

### B2 · Protect the discovery in B03

**P1 · Teaching · Measured · Opus · Size S · Depends on –**

The summary tells the student there are three note names. The first line then asks them to guess. At 375 × 667 Play sits below the opening view.

**Change** Try “Strum Em and listen for notes that repeat.” Put the playable example beside the question, offer a guess or hint, then reveal the three names. Explain how to start without a prior lesson.

**Acceptance** From the direct link, a student can hear the example before seeing the answer. Play and question fit together at 375. A reveal adds no correct answer. Repeat with a new chord.

**Trace** content.json → B03 summary · content-text.json → B03 blocks · edit via dev/corpus/src/readings/

### B3 · Unify Start, Resume and Again

**P1 · Practice · Verify · Astra · Size M · Depends on A6**

Home and Practice use the same plan. The displayed time is a rounded share of eight minutes. Interruptions, backgrounding and a change of day still need joint checks.

**Change** Use one state model for not started, in progress, complete, paused and temporarily unsaved. Preserve the question, support level and input. Label time as an estimate and refine it from actual tasks.

**Acceptance** Swap one round, answer, rotate, close, reopen in a second tab and cross midnight. No duplicate credit or lost completed round. Again only restarts a completed set on request.

**Trace** dev/src/page/module/07-library-stand-practice.js · dev/tests/today.cjs

### B4 · Keep assistance separate from recall

**P1 · Assessment · Protect · Astra · Size M · Depends on A6**

Reveals no longer score as correct and Wait now reports first attempts. A scheduled review still needs to distinguish listening, tapping, MIDI and independent playing.

**Change** Carry attempt ID, mode, assistance, first response, retries and completion into the record. Give a student one specific retry cue. Report what was demonstrated, without inferring performance from taps.

**Acceptance** Replay, two hints, a revealed answer, a correct retry, a self-rating, an early stop and an unassisted answer. Only the qualifying attempt changes mastery once. Check the next day’s queue.

**Trace** readtools.js · dev/src/lenses/src/practice.js · dev/tests/lesson_evidence.mjs

### B5 · Make listening voluntary and reversible

**P1 · Input · Verify · Astra · Size M · Depends on A6**

Wait now starts without opening the microphone. The tuner has reference tones. Real permission delays, MIDI disconnects and devices changing during input remain untested here.

**Change** Show the input in use, offer Tap, MIDI and reference pitch where supported, and add a visible Stop listening action. Cancel pending permission requests on route exit and discard late callbacks.

**Acceptance** Deny permission, allow it late, unplug MIDI, background and return. No input starts without intent or stays live after exit. A no-mic path completes and its score names the input.

**Trace** dev/src/lenses/src/practice.js · dev/src/page/module/04-shell-chrome.js · tuner.js

### B6 · Give every detour a precise return

**P1 · Navigation · Measured · Opus · Size M · Depends on A6**

All four Find runs moved focus to the main region then the exercise Back control. A term, chord, Circle sketch or Jam preview can involve more than one detour.

**Change** Carry origin, section, selected note, lesson anchor, scroll, focus and preview state through links. Back dismisses the top layer before leaving a place. Preserve the five destinations and the visible Home name.

**Acceptance** Run Library → term → neck → Jam → cancel and the reverse path with browser Back, Escape, Android Back and in-app controls. Return to the same sentence or bar with no duplicate history entry.

**Trace** dev/src/page/module/08-jam-boot.js 4860–4906 · dev/tests/navigation.cjs

### B7 · Make Find useful across musical vocabularies

**P2 · Search · Verify · Opus · Size S · Depends on B6**

Find reaches Note Finder. Lesson, practice, term and track filters use local vocabularies. New players may search for what they hear rather than the exercise name.

**Change** Add tested aliases and scoped results for note names, flat and sharp spellings, common symptoms and tasks. Keep the query on return. Offer a useful recovery for zero results.

**Acceptance** Use a fixed query set including Am, A minor, C♯, Db, buzzing, tune and change chords. Show destination type, support arrow keys and Enter, and provide one safe next action when empty.

**Trace** dev/src/page/module/04-shell-chrome.js · dev/src/library/lib2.js · dev/src/band/track-browser.js

### C1 · Replace the compressed A–Z rail on short screens

**P1 · Buttons · Measured · Opus · Size S · Depends on –**

Terms presents 23 letter buttons. Each is 26 px wide and only 14.6, 17.5 or 8.7 px tall on the three smaller layouts. The rail sits beside scrolling content.

**Change** Keep scrubbing as a shortcut. When the rail cannot fit, offer Jump to letter with a large grid, current group and search. Leave room for adjacent filters.

**Acceptance** On 320, 375 and 808, reach A, a middle letter, the last letter and symbols with touch, keyboard and a screen reader. Each grid target measures at least 44 × 44 and returns to the group heading.

**Trace** dev/src/library/library.css 177–181 · dev/src/library/lib2.js 740–743

### C2 · Prioritize actions used while holding a guitar

**P1 · Buttons · Measured · Astra · Size M · Depends on –**

At 375 the Jam tempo arrows measure 32 × 44, the repeat control 40 × 44 and the neck audition 36 × 36. The older tempo minimum rule alone does not deliver its stated size.

**Change** Set a shared minimum hit area for primary transport, confirm, dismiss and audition. Keep the icon small inside that area. Move secondary options into a labeled menu before squeezing Play or Stop.

**Acceptance** Center and inset-corner taps hit the intended action at all four sizes. Primary touch actions reach 44 × 44 without overlaps, missing strings, jumps or a hidden stop control. Document exceptions for inline text.

**Trace** dev/src/page/blocks/26-iv-fixes.css 6 · 58-iv-jam-v2.css · dev/src/lenses/src/atlas.js

### C3 · Make the two neck arrows mean different things

**P1 · Icons · Measured · Opus · Size S · Depends on –**

With All selected, previous and next expose identical names on all four layouts. Source assigns both the nearest shape. The user sees two directions.

**Change** Offer one Focus nearest action in All, or make each arrow name a distinct position. Preserve stable box order. Once focused, speak direction, shape and range. Disable only the missing direction.

**Acceptance** From All, open a shape, move in both directions and cross an octave. Accessible names predict the actual destination, keyboard and pointer agree, and changing zoom does not rename a stationary target incorrectly.

**Trace** dev/src/lenses/src/atlas.js 1668–1683 · Board control records

### C4 · Give each symbol a stable meaning

**P1 · Icons · Source · Opus · Size M · Depends on C3**

The icon bank has 79 keys and 77 distinct drawings. App gear is Settings, app settings denotes sliders and UDF gear denotes sliders. Reused shapes can be deliberate but the internal names invite mistakes.

**Change** Map semantic actions to artwork and spoken names. Reserve gear for global Settings and sliders for the current view. Define Back, Previous, Close, Undo, Play, Hear, Repeat, Hold, Pin, Listen and More. Keep legacy aliases during migration.

**Acceptance** Render every action in normal, pressed, disabled, focus, high contrast and dark states. Flag unknown names and empty spans. Ask users to predict the action and next state before revealing the label.

**Trace** dev/src/page/blocks/15-fw-icons.js 130–132 · dev/src/page/module/01-core-dom-theory.js 46–96

### C5 · Make control state consistent across renderers

**P1 · Components · Source · Astra · Size M · Depends on C2,C4**

The shared button helper supports pressed and disabled states. Segments, transport, search, native controls and custom charts also build controls separately. A label scan cannot prove operation.

**Change** Define one contract per action, link, toggle, radio group, menu, slider and busy button. Prevent double activation across pointer and click. Keep focus when the view repaints. Expose errors beside the action.

**Acceptance** Test Tab, Shift+Tab, arrows, Space, Enter, Escape, repeated taps and a late async response. Each gesture has one effect, each toggle reports its state, and disabled actions explain how to proceed.

**Trace** dev/src/page/module/01-core-dom-theory.js · 04-shell-chrome.js · 08-jam-boot.js

### C6 · Test the neck without relying on color or sight

**P1 · Accessibility · Verify · Astra · Size M · Depends on B6,C5**

The neck exposes an application region with a descriptive label. Hit tests cover the region as one control. They say little about finding a single string, note or target with assistive technology.

**Change** Provide an equivalent linear note and position view. Announce string, fret, note, function and selection on demand. Give dots, squares, diamonds and guides a text key. Avoid announcing every beat.

**Acceptance** Navigate to one target, hear it, compare two positions and leave the neck with a keyboard and a screen reader. Validate high contrast, forced colors, reduced motion, 200% zoom and 150% in-app text independently.

**Trace** dev/src/page/module/03-neck-board.js · dev/src/lenses/src/atlas.js · dev/design/FRETBOARD_INK.md

### C7 · Protect the first usable view in each mode

**P1 · Layout · Measured · Opus · Size M · Depends on C2**

Write has 38 reachable control observations at 375 versus 24 in Jam Play. The editor and dock share a small vertical area. Terms, Settings and Circle also stack toolbars above the task.

**Change** Reserve space in order for exit or Stop, current instruction, playable object and primary action. Collapse secondary metadata before reducing targets. Keep the current Play and Write distinction and the short-screen Note Finder fix.

**Acceptance** At 320 × 600, 375 × 667, 808 × 325 and desktop, rotate and reopen each view with larger text and the software keyboard. Confirm and Stop stay reachable. Scroll to every secondary control and back.

**Trace** dev/src/page/blocks/30-iv-shell.css · 58-iv-jam-v2.css · 59-iv-practice-v2.css · 60-iv-nav.css

### C8 · Keep paper and ink legible in every rendering tier

**P2 · Visual design · Verify · Opus · Size M · Depends on C7**

The current screenshots show a strong typographic hierarchy and distinct markers. They use fallback lighting. Separate rendering work is changing captions, spans and shared-tone demonstrations.

**Change** Compare the same neck, chord chart, dense prose and selection in day, night, flat and lit modes. Use a small type, spacing, border and focus palette. Keep light and shadow subordinate to note identity.

**Acceptance** No label, guide, fret number or focus ring overlaps at supported sizes. The same note and root remain identifiable from a music stand, without color and after context loss. Check actual device captures.

**Trace** dev/design/DIAGRAM_RESEARCH.md · dev/design/INTERVAL_RENDERING_PLAN.md · dev/src/folio/opal/

### C9 · Shorten the trip from track choice to playing

**P2 · Navigation · Measured · Opus · Size M · Depends on B6**

The track sheet renders 432 candidate elements at 375. Fourteen enabled centers are exposed initially. Rename and export are now near the top. Quick start, versions and deep browsing compete for space.

**Change** Keep current-track actions reachable. Start with the requested job, recent choices and a short result list. Retain filters, selected row and origin when comparing. Give long lists a keyboard shortcut to the next group.

**Acceptance** Time first play and return to a saved version against this baseline. Find a two-chord loop, preview, cancel, rename and export without losing the current track. Limit initial keyboard traversal to the active group.

**Trace** dev/src/band/track-browser.js · track-browser.css · dev/tests/jam_handoff.cjs

### C10 · Clarify global versus local changes

**P2 · Settings · Measured · Opus · Size S · Depends on C5**

On the 375 view Settings puts Close on a second row and clips the next category at the edge. The key, tempo and input controls also appear in several places.

**Change** Keep Close on a predictable edge. Label scope and preview consequences for tuning, capo, handedness, display, input, sound and quality. Show the active category and a visible route to the next one.

**Acceptance** Find input source, text size, backup and reduced effects by search and category. Cancel without mutation, reopen after reload and reset one setting without disturbing instrument or progress.

**Trace** dev/src/page/module/04-shell-chrome.js · Settings screen

### D1 · Separate Jam editing from boot and navigation

**P1 · Architecture · Source · Astra · Size L · Depends on A6**

The 5,065-line Jam and boot module also loads reading text, handles dialog history and registers global listeners. The 6,105-line UDF studio module includes harmonic analysis and presentation.

**Change** Extract one boundary at a time. Start with lazy loading and route lifetime, then song commands and musical analysis. Keep ordered assembly and public APIs stable. Give every subscription an explicit disposal path.

**Acceptance** Each extraction has a characterization test and reversible diff. Run 50 enter, preview, cancel and exit cycles. Listener, timer, active audio and detached-node counts return to their starting range.

**Trace** dev/src/page/module/ORDER.txt · 08-jam-boot.js · 05-udf-studio.js

### D2 · Share one timed chord event across views

**P1 · Music engine · Protect · Astra · Size L · Depends on A4,A6**

The repair pass compared 2,148 changes across 66 tracks and 108 key cases. That checks pitch membership. A pitch class alone cannot specify inversion, string, articulation, onset or release.

**Change** Make the resolved event carry written chord, spelling, bass, voices, instrument contacts, duration, attack and release intent. Use it for the chart, neck, audition, teaching cue, Partner and exports.

**Acceptance** Compare sus, added tone, power, slash and altered chord fixtures in every key, split and odd bars. Mark intentional omissions. Test held F → Fm versus a fresh strum, MIDI timing and WAV alignment.

**Trace** dev/src/page/band/01-harmony-voicings.js · 03-arranger.js · dev/tests/audit_repairs.cjs · common_tones.cjs

### D3 · Make score time units explicit

**P1 · Content · Source · Astra · Size M · Depends on A6**

872 variants include 729 with a duration and a local tempo, 118 parent-tempo variants and 25 with neither signature. Current playback accepts an explicit unit or infers it. Missing metadata is an audit queue.

**Change** Add a required beats or seconds field to new authoring. Reconstruct historical units from the generator, flag ambiguous IDs for musical review and normalize exactly once at the player boundary.

**Acceptance** Verify onset, sustain, strum offsets and highlight end at two speeds. Check B13B, BS01, B02, B11 and all 25 ambiguous variants. No timing changes to approved figures without an explained before and after.

**Trace** dev/corpus/markdown.mjs · dev/content/tools/ex.py.txt · dev/src/page/module/06-fretboard-place.js lessonScore

### D4 · Keep every authored change through the whole edit cycle

**P1 · Editing · Protect · Astra · Size L · Depends on A3,D2**

The current guard blocks unsupported third changes. Half-bar labels and jump targets were repaired. Arbitrary spans, persistent history and migration remain a separate design decision.

**Change** Keep the guard until editor, preview, playback, serialization and export support the same spans. Introduce a versioned song schema, migrations and reversible commands behind a read-only comparison.

**Acceptance** Round-trip a legacy song, split bar and unsupported three-change input. Preserve every event or reject with section and bar before mutation. Undo after reopening restores the song, selection, beat and mix.

**Trace** dev/src/page/band/06-public-api.js · dev/src/page/module/08-jam-boot.js · dev/tests/bar_guard.mjs

### D5 · Move a musical action closer to the question

**P1 · Teaching · Measured · Opus · Size M · Depends on B2,D3**

Of 183 readings, 23 put the first figure, tool, lens or lab after six or more blocks. None of those 23 is typed lesson. Four short question entries lack these block types. Prose and inline links may already do the job.

**Change** Review E32, E30, E18 and the other flagged references by intent. Add a small playable comparison where it resolves confusion. Leave concise answers concise. Teach hear, predict, try, explain and vary.

**Acceptance** Classify all 27 leads as keep, change or intentional exception with a reason. A teacher can assign one independent variation and see whether a student can transfer it to another key.

**Trace** source.json late and none · dev/design/VOICE_CANON.md · dev/corpus/polish/

### D6 · Check playable technique beyond correct pitches

**P1 · Instruments · Verify · Opus · Size L · Depends on B1,D2**

All 15,611 contacted events match the declared tuning arithmetic. Reach, muted strings, re-entrant order and convincing technique require hands and ears. Fourteen events have no contact.

**Change** Review guitar, bass, high and low G ukulele, baritone, alternate tunings, left-handed display, capo and the banjo drone. Validate string order across charts, diagrams, TAB, MIDI and text. Classify contactless events.

**Acceptance** A player can reproduce each sampled phrase at its advertised level. Check every collection entry point and each tuning exception. Provide a playable substitute or explain unavailability before starting.

**Trace** dev/corpus/cli.mjs voicing · dev/src/page/module/03-neck-board.js · source.json contacts

### D7 · Connect every lookup to a musical action

**P2 · Reference · Verify · Opus · Size M · Depends on B6,D2**

The library has 320 terms, 136 Stand cards, 169 progressions and 147 lick entries. A grip diagram and its name perform different actions. Each collection needs its own review.

**Change** For terms test aliases, sound and a return link. For cards check claims and attribution. For progressions check function and voice leading. For licks compare explanation with played degrees. Distinguish Hear from View shapes.

**Acceptance** Run automated reference checks for every ID and manual reviews by family. A learner can hear, try and return to the exact context. Check external embeds disabled and offline, with local alternatives.

**Trace** dev/src/terms/terms.js · dev/src/fretboard/chords.js · dev/src/band/progressions.json · partner.js

### D8 · Keep editorial changes safe across layers

**P1 · Corpus · Measured · Opus · Size M · Depends on A1**

All 172 direct figure blocks resolve. Live validation reported 11 advisories. A dry run of 11 staged files reported four warnings. These are separate populations.

**Change** Review by reading ID and exact prior block. Reconcile staged and live u13 before promotion. Review B08S, B09S and u11S for length and u05S for emphasis. Recheck source notes and tool links.

**Acceptance** Prove preservation and idempotence in a temporary copy. Publish an old-to-new ID and path diff, including unchanged siblings. Record each warning disposition and verify before editing generated layers.

**Trace** dev/tests/corpus_preservation.mjs · dev/corpus/cli.mjs · dev/project/ROADMAP.md milestone 4

### E1 · Bring night startup inside the existing limits

**P1 · Performance · Measured · Astra · Size M · Depends on A1**

Night exceeded the raw non-MP3 caps by 218,218 bytes on Fretboard, 204,916 on Library and 205,906 on Jam. Day passed in this probe. This run used fallback lighting.

**Change** Compare the night sheet, fonts and eager code against day. Reduce the largest avoidable difference first. Defer unused studio or reading code, retain tactile contrast, and keep the existing limits.

**Acceptance** Run five cold visits per place, theme and graphics tier. Each budgeted entry remains below its cap. Record transfer bytes, usable view, first note and longest task separately on a real phone.

**Trace** cold.json sizes · dev/tests/budget_bytes.py.txt · dev/src/folio/

### E2 · Load recordings in proportion to intent

**P1 · Performance · Measured · Astra · Size M · Depends on A4,E1**

Before any tap Jam requested 15,358,067 bytes of MP3 files and Fretboard 5,908,907. These figures sit outside the page limits. A cold read and immediate Play have different needs.

**Change** Prime only what the visible task requires. Fetch larger voices on explicit intent or user-selected preload. Offer a clear low-data path and a cancelable loading state.

**Acceptance** Compare first sound and transferred bytes under constrained and warm connections. Starting then leaving never causes late playback. A user who declines pack loading gets a usable fallback or an honest unavailable state.

**Trace** dev/src/page/band/05-transport-io.js · 06-public-api.js · cold.json

### E3 · Judge accompaniment with a player in the mix

**P2 · Audio · Verify · Astra · Size L · Depends on D2,E2**

Seeded arrangement and rig tests help isolate defects. They cannot judge feel, space for the player or whether a sound suits the technique. The sound lab is a separate development path.

**Change** Use the existing pilot repertoire. Compare complete new performances at matched loudness. Review entry, groove, contrast, part removal, articulation, low-end masking, fills, ending and time to first usable note.

**Acceptance** Try eight loops at slow, written and fast tempos with the player’s part muted. Log missed cues, dropouts and preference by instrument and output. Preserve the chart and monitor controls through live and export tests.

**Trace** dev/project/AUDIO_REBUILD.md · dev/project/SOUND_ROADMAP.md · dev/tests/rig_audio.cjs

### E4 · Make permission and backup scope inspectable

**P1 · Privacy · Verify · Astra · Size M · Depends on A2,B5**

The store export includes device settings. Listening and third-party lesson media involve separate consent choices. The local probes blocked outside traffic and cannot establish actual deployed behavior.

**Change** Inventory persisted fields, microphone and MIDI lifetimes, downloads, remote media requests and deletion paths. Make export inclusions visible, offer device exclusions and explain reset versus clearing a profile.

**Acceptance** Review an empty and a populated synthetic profile. Verify contents before and after export, import and delete. Denial, idle use and leaving a listening screen release resources. No raw player recordings enter the audit.

**Trace** dev/src/page/blocks/00-iv-store.js · dev/android/ · readtools.js · dev/tests/runtime_safety.mjs

### E5 · Turn the audit into repeatable regression checks

**P1 · Engineering · Verify · Astra · Size M · Depends on A1,C5**

A source check passed after an in-progress mismatch. The browser inventory collects states while the existing suite tests named actions. Each answers a different question.

**Change** Run source and corpus checks on each change. Run changed journeys in muted disposable profiles. Nightly, run full browser, failure, keyboard, theme and visual comparisons. Keep the fixture hash and failing trace.

**Acceptance** Deliberately break one named control, score unit and cancel path in a temporary copy. Each fails its intended test. Keep flaky timings visible with a reason and owner. Revert the injected changes.

**Trace** dev/tests/run.mjs · inspect.cjs · cold.cjs · source.cjs

### E6 · Rehearse upgrades and recovery on actual devices

**P1 · Platforms · Verify · Astra · Size L · Depends on A2,A3,A5,B5**

A Chrome viewport cannot exercise native file pickers, audio interruptions, physical reach, mobile browser chrome, background limits or device-specific storage.

**Change** Test Android WebView, installed web app, browser and Windows package where supported. Include a slow phone, iOS Safari, desktop keyboard, touch, wired and Bluetooth audio. Verify supported capabilities before claiming parity.

**Acceptance** Upgrade a populated installation, disconnect during practice, rotate, background, recover a backup and roll back. Record build, device, OS, input, failures and fallback. Unsupported features explain the alternative.

**Trace** dev/android/smoke.cjs · dev/android/README.md · dev/project/STATE.md

### E7 · Validate the changes in a lesson and a rehearsal

**P1 · Research · Verify · Opus · Size M · Depends on B1,B2,C1,C3**

Expert walkthroughs predict friction. There were no participant sessions in this audit. The main uncertainty is whether the next action and its musical meaning are understood.

**Change** Run the four task scripts below with a small mix of new and experienced players, teachers and people who use assistive technology. Observe silently before asking what they expected.

**Acceptance** Proposed pilot goal is four of five unaided completions per core task, zero lost work and no false mastery. Report raw counts, prompts, wrong taps and time. Retest failures with fresh participants.

**Trace** Field protocol in this report · dev/project/PLAYING-CHECK.md

### E8 · Make a release decision from evidence

**P0 · Release · Verify · Astra · Size M · Depends on A2,A3,A4,D8,E4,E5,E6,E7**

Earlier fixes passed focused tests. This audit neither certifies every feature nor authorizes publication. In particular the current build has no new native or human listening verdict here.

**Change** For the chosen scope, identify each gate, evidence owner, build hash, pass result and fallback. Review unclosed P1 issues with Owner. Keep experimental work isolated until its own gate passes.

**Acceptance** Block the affected release path on lost work, false save, unexpected sound, misleading scores or corrupted music. Require a tested rollback and explicit approval from Owner before publishing.

**Trace** dev/project/STATE.md · dev/project/PLAYING-CHECK.md · dev/project/ROADMAP.md milestone 5

## Field protocol

**Beginner** Choose a first lesson and make a recognizable sound without enabling a microphone. Come back tomorrow. Watch for hesitation at the first action. Record time to first sound, requests for help and whether the player can resume.

**Seasoned player** Find a two-chord track, audition it, change key, loop a half-bar change, mute the guitar and recover the original. Record accidental edits, steps to loop, stop latency and whether the player can hear the entry. Check the exported part.

**Guitar teacher** Use B03 without its preceding lesson. Ask for a prediction, allow a hint and transfer the idea to another chord. Can the teacher distinguish hearing, hints, independent recall and performance? Ask the student to demonstrate the change without labels.

**Accessibility and QA** Use keyboard and a screen reader for Find → Note Finder → Back. Then repeat one-handed on a phone in large type, offline. Record focus loss, unspoken state, unreachable actions, ambiguous icon names and recovery after denied input. Repeat light and dark.

## How to reproduce

From a fixed working tree, run node dev/tools/build_node.mjs check, node dev/tests/corpus_preservation.mjs and node dev/corpus/cli.mjs build --dry-run. Keep staged content separate. With Playwright on NODE_PATH run node dev/project/audit/dec14-roadmap/inspect.cjs <temporary-directory> and node dev/project/audit/dec14-roadmap/cold.cjs <temporary-json>. The inspector writes raw controls and screenshots. The checked-in controls.json retains the enabled, hit-tested subset. source.cjs measures the live library and source tree. publish.cjs assembles the report from reviewed measurements. Pass the temporary directory to refresh screenshots only after reviewing observations, counts and action text. Keep evidence for distinct builds separate.

Chrome 158 in muted, disposable profiles. WebGL and service workers disabled. Outside traffic blocked. CSS viewport tests cannot certify actual reach, full visual quality, ease of playing, native saves, offline upgrade, privacy or assistive technology. No participant study was conducted. No production files changed.
