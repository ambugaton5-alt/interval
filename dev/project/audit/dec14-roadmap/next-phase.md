# Interval · From a lesson to playing and back

14 December 2026 · Milestone 1 · Local web work · **Release on hold**

Use the [integrated polish plan](polish.md) for current priorities and [compare the initial views](screen-review/index.html). The [local results for B6, B7, C9 and C10](returns.md) cover the A minor song regression, track comparison and remaining device checks.

[Open the visual comparison](ux/index.html) · [Original 39 actions](actions.psv) · [First implementation](implementation.md) · [Product roadmap](../../ROADMAP.md) · [Delivery order](#delivery-order) · [Lesson decisions](#lesson-decisions) · [Verification](#verification)

**Next decision.** Take a single phrase through Library, Practice, Fretboard and Jam. Ask a player to find the changed note, play it, return to the same place, then try it in a new key tomorrow. Protect the original song, the player’s place and the meaning of the score at every step. Keep recovery and silent playback as release conditions throughout.

## What changed for players

| Task | What the review found | What to try locally |
|---|---|---|
| Return to the exercise prompt | The route could reopen the reading at a different spot. Even the temporary Practice header offered a different way back. | In B03, open chord changes, change level and choose Lesson. The same link receives focus at its previous height. Try browser Back again. |
| Turn a reference into practice | The major-key table in E33 ended at a chord name. A floating Contents button could cover the final columns. | Choose D♯m in F♯ major. Open Chord Ear, then return through Chord and Reference. The table keeps its spelling, row, horizontal position and focus. A single Tab stop enters the chart. Use arrows, Home, End and Enter. |
| Hear the lesson’s progression | A temporary notice occupied 207 px of the 375 × 667 preview. The player saw the saved song’s C–G–Am–F under a request to play Em–Am. | Open B04 in Jam. Read E minor, 72 bpm and the four actual bars. Play or stop at the dock. Back to lesson stays available. Keep as new is the explicit choice to save a song. |
| Find a sound or a setting | At 375 px, Close was under the title. Choosing Input left microphone and MIDI choices below the screen. | Open Settings, choose Input and check both choices without scrolling. Try search, Escape and a theme change with a synthetic restore file in progress. The title, search, categories and close control stay together. |
| Find and keep a track | The initial sheet had 432 candidate controls. Search began at y844. Clipped genre names and an unexplained Clear action made filters hard to discover. | Search for “two chords”, check the match count, hear one track, stop it, then clear the query. Try all eleven genres, switch to one part, cancel and return to the list. A refused draft save keeps the draft available. |

At 375 × 667 the revised track browser has **72 candidates** including eight controls inside the closed current-song menu. Search ends at y430. The first Hear it button is visible at y556–600 and at y551–595 on a 320 × 600 phone. New, edit & export adds a deliberate step. Measure that cost with a player. At 808 × 325 the [later two-column layout](returns.md) brings the first Hear it button up to y116–160.

These returns use a bounded, tab-local record of the last 64 link origins. A copied URL has its usual destination. Reload, opening a new tab and evicting an older origin can lose the exact viewport. There is no new stored reading history. The term → neck → Jam chain passed in Chrome. Device Back remains open.

## Design decisions

Keep Home, Library, Fretboard, Practice and Jam, the Folio type and paper, the physical neck and its existing musical marks. Use the same controls when the job stays the same. Keep space for the music by moving longer explanations next to the relevant choice.

| When | Rule to carry across the app | What would fail review |
|---|---|---|
| Arriving | Start with the current piece, the question or the chosen task. Use one display title, a short line of musical context and one leading action. Keep editing and browsing secondary to playing. | The saved song looks like the preview, a guess is answered in its heading, or the only useful control begins below introductory copy. |
| Acting | Use the same text and symbol for the same job. Pair symbols with words for ambiguous actions. Play becomes Stop in place. Distinguish a choice that is selected from a control being pressed. | Color is the only cue, a repeated press starts a second voice, or a silent control gives no reason or recovery. [W3C on consistent identification](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html) |
| Exploring | Keep familiar tasks in sight. Give less frequent choices a named control and show active filters with the results. Treat one extra step as a cost to measure. | A clipped option is the only clue to more choices, an empty result has no way out, or the keyboard has to traverse the whole catalog. [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) |
| Leaving | Escape dismisses a layer. Closing restores its trigger. Choosing a destination moves focus there. A return retraces a known visit. Test the next Back too. | A duplicate step, jump to the top, stale response or focus behind the dock. [Dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [browser history](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) |
| Waiting or recovering | Acknowledge loading, offer cancellation, retain the source and report the result once. Keep recovery controls visible until resolved. A download request says “Download started”. | Focus is stolen to read a status, cancellation looks successful, or an unsaved edit depends on a disappearing message. [W3C on status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) |
| Holding an instrument | Aim for 44 × 44 CSS px on frequent actions, full focus visibility and no controls over strings. Check the center and four inset points, then try one-handed use. | Reaching Stop needs a scroll, an adjacent note sounds, or zoom clips the only way back. These local goals go beyond the [minimum focus criterion](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). [44 px is the enhanced target with exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html). |

### Three journeys to keep testing

1. **Protect the return journey.** Repeat the [tested web path](returns.md) through a term, two selected notes and a Jam preview. Extend it to interrupted loading, repeated taps and native Back. Preserve private links and direct-entry fallbacks.
2. **Make Play, Stop, Save and Undo predictable everywhere.** Compare the same action across Home, Practice, examples, the neck and Jam. Start with a single specimen in the shared control kit. Use real disabled, busy, unavailable, unsaved and failed states. Adopt it one place at a time after hit testing, contrast and keyboard checks. Keep one editor on shared shell sources.
3. **Test the musical transfer.** Follow the [roadmap passage](../../ROADMAP.md#one-idea-through-the-whole-app) from C–G–Am–F to a Circle sketch, cancel, keep a new version and change F to Fm. Hear A fall to A♭, locate it and try without hints. Reopen both versions tomorrow. Repeat with a different tonic. A reveal or an assisted retry must never earn independent credit.

## Delivery order

The original action IDs, owners, dependencies and acceptance criteria stay in the [register](actions.psv). The order below prioritizes the remaining work. A web result can justify another local iteration while native and human checks stay open. Resolve prerequisites before accepting a dependent item.

| Order | Actions | Decision and remaining proof |
|---|---|---|
| Always | **A1 · A2 · A3 · A4** | Freeze each candidate and rollback. Verify backup contents on a clean install, including cancelled and interrupted native writes. Simulate conflicting revisions, a killed process and remote deletion. Exercise memory-only recovery without Web Locks. Compare identical music at four listening levels and check mute through restart, fallback and interruption. Lost work, a false save or unexpected sound stops that path. |
| Always | **A6 · E5** | Use the [state ownership table](implementation.md) to trace context, practice tempo, song overrides and input across interruptions. Repeat focused browser, corpus and failure tests with each change. Save build IDs and failing traces. Keep full runs, deliberate broken fixtures and timing regressions visible. |
| Recheck | **B6 · B7 · C9 · C10** | [31 browser checks passed](returns.md). Repeat with Android Back, keyboard, an interrupted preview and a player comparing versions. Test simultaneous preference writes separately. |
| Now | **A3 · E1 · E5 · PC1 · UI4** | Diagnose the [cold Circle stall](returns.md#circle-recovery-still-needs-a-timing-fix) at the existing time limit. Use the first-view baseline for Jam and reading mockups. Treat graphics timing and control reach as separate checks. |
| Now | **C1 · C2 · C3 · C4 · C5** | Carry forward the Terms picker, target checks and directional neck labels. Verify letter groups with a screen reader and arrows across the octave. Review symbol, name and visible state together. Exercise the same input sequence twice in each renderer. One activation, one outcome and one announcement. |
| Now | **C7 · C8 · C6** | Take a first-view screenshot before any automated scrolling. Test the phone, short landscape, desktop and software keyboard. Verify contrast, guides, string labels, reduced motion, forced colors, 200% browser zoom and 150% text separately. Repeat on physical screens with graphics fallback. Keep root and chord roles distinguishable without color. |
| Alongside | **B1 · B2 · B3 · B4 · B5** | Retain 12 first-choice routes and B03’s question before reveal. Compare Start, Resume and Again across Home and Practice after a swap, interruption, two tabs and midnight. Check replays, hints and mixed input against tomorrow’s queue. Deny, grant late and disconnect input. Complete the task without a microphone. |
| Alongside | **A5 · E1 · E2 · E4** | Verify a selected lesson, track and voice offline through upgrade, eviction and reconnect. Keep the last complete set. Repeat five cold starts per theme, place and graphics tier. Measure first useful view, first sound, longest task, bytes and cancelled requests independently. Compare backup fields, permission lifetimes and deletion with synthetic profiles. |
| Before expanding the editor | **D1 · D2 · D4** | Separate Jam lifecycle from editing behind characterization tests. Compare listeners, timers, retained nodes and audio after 50 cycles. Prove one timed chord event in all keys across score, MIDI, WAV and held versus restruck changes. Then migrate a versioned song, preserving all split events, beat, selection and mix through reopen and Undo. Reject unsupported bars before mutation. |
| Before changing content | **D8 · D3 · D5** | Keep the live and staged corpora separate. Resolve u13 and the four staged advisories by ID. Check the 25 ambiguous timing variants at two tempi. Pilot the first three teaching changes below with explicit units. Require an exact sibling diff and a repeatable corpus build before promotion. |
| With players | **D6 · D7 · E3** | Check difficulty, tuning exceptions and alternatives on actual instruments. Repeat the E33 pattern across lookup families, including offline and disabled embeds. After the event and loading checks, play eight loops at slow, written and fast tempi with the player’s part muted. Compare count-in, space, articulation, masking and ending at matched loudness. |
| Before release | **E6 · E7 · E8** | Rehearse a populated upgrade, interruption, recovery and rollback on supported installations. Run the [four player tasks](README.md#field-protocol) on the named build. Log raw outcomes and unresolved P1 issues. Require the gate record, a working fallback and Owner’s explicit approval before publishing. |

## Lesson decisions

The review covered all 27 D5 leads. Twenty-three have a later tool and four lack the counted block. A lookup, physical check or prediction can already be a useful first action. Moving a tool earlier only helps when it lets the player try the thing being asked.

**Change or pilot · 12**. Start with E03, E11 and HLS-TAB. They reuse concrete material and test three different skills.

| Reading | Proposed experience or current result |
|---|---|
| E03 | After the open-C puzzle, compare the first two e03-voicings variants. Ask what stayed the same. |
| E11 | Hear ear-comparison A and B before the names appear. Ask which note moved. |
| HLS-TAB | Play hls-ode before disclosing both pitches. Have the learner find the second one. |
| E05 | Offer octave-routes unisons beside the three C4 locations. Move to another string. |
| E09 | Play all voices before the answer table, then replay voice-0 alone. |
| E13 | Hear the mini16 melody and predict its return before opening the section map. |
| E15 | Contrast sustained and clipped comping. Distinguish the fourth split-bass variation from the first three compact examples. |
| E17 | Play the mini16 melody before the landmarks. Label the backing tool as chords so the player knows what to supply. |
| E18 | Put e18-fade-carry after the opening memory question and offer a retry tomorrow without the chart. |
| E33 | Implemented in the renderer. All 84 cells lead to 40 distinct Chord book headings. Check whether a player can find the same degree in a new key without the chart. |
| BTS-MIAB | The live stacked-fifths lesson and staged blind comparison differ. Review the chorus and checkpoint separately from other staged material before promotion. |
| LX-CAGED.use.1 | Give one specific shape comparison linked to LX-CAGED or the appropriate exercise. Ask the player to move it. |

**Keep · 9**. Preserve the preparation that makes each action meaningful.

| Reading | Why the sequence works |
|---|---|
| E04 | Gap Click follows the pulse versus subdivision contrast. |
| E08 | The C progression sets up transposition in Jam. |
| E10 | The written routes invite prediction of the same melody in another position. |
| E16 | The Em band at 80 bpm and the figure isolate sustain. |
| E23 | The riff precedes the restart question. |
| HLS-CHORDS | Counting and recalling the changes prepares the tune. |
| E12.scale-sound.1 | A deliberate gap leads to Call & Answer. |
| LX-PENTA.boxes.1 | Adjacent shapes prepare the level-two task. |
| HX-RIFF | Muting and clapping establish the rhythm for the riff lab. |

**Intentional exceptions · 6**. E30 already offers picking position at block two. E32 is a lookup with early Interval Ear links and chord names. HX-STYLES already has ten playable Jam links. E07.sharps.1 teaches counting through a C-to-G fingertip move. E28.pressure.1 requires feeling the buzz threshold. E30.strings.1 is a physical condition checklist.

### How to judge progress

Use the [original four tasks](README.md#field-protocol) with a mix of beginning players, experienced players, teachers and assistive technology users. Give a musical goal with no control names. Observe first, then ask what they expected, what changed and where they would go next. Counterbalance the earlier and revised designs with equivalent songs. Retest fixes with fresh participants.

- Record device, input, first useful action, time to first sound, wrong turns, prompts, successful return, stop latency and whether the original song survived. Keep anonymous counts only. No player audio or personal data.
- For the teaching task, separate hearing, first independent answer, assisted retry and next-day transfer to a new key. A [study of advanced clarinet practice](https://pmc.ncbi.nlm.nih.gov/articles/PMC4989027/) found mixed results across ratings. Treat varied practice as a hypothesis to test with Interval players before changing scheduling.
- Pilot target from E7 is four of five unaided completions per task, with zero lost edits, false mastery, false save reports or unexpected sound. Report each numerator, denominator and individual blocker. No human results are claimed here.

## Verification

**Local candidate** `b89624ce45f44d393e520a4c46733b002fa94eb32e753efa9a6f82e0bf3b4fec` is the SHA-256 of index.html on the dirty integration/dec11 checkout at bc21e71. [Compare the captures](ux/index.html) or open the [earlier Jam preview](ux/before.png), [revised Jam preview](ux/preview-375-light.png), [track browser](ux/tracks-light.png), [input choices](ux/input-dark.png) and [chord chart](ux/chart-light.png). Capture dimensions are CSS pixels in disposable Chrome. The comparison uses screenshots of this checkout, including concurrent work. No installation or deployment.

- The full browser run passed 13/13 suites on `eae52a73cc9351e5`. The subsequent current-song disclosure changed the track sheet. All 19 tests in audit_repairs, track_flow and jam_handoff passed on the final build. The initial first-view check still finds vertical scrolling in short landscape.
- The final screen review checks both themes at 375 × 667, plus Jam preview at 320 × 600, 808 × 325 and 1366 × 768. It measures actual button centers and sizes before scrolling. The [return tests](../../../tests/return_flow.cjs) cover a Practice level change, chart return, Contents, Find and leaving a playing Jam preview after rotation.
- Node passed 106 tests and all six suites. The live library check passed with 183 readings, 209 examples and 11 advisories. Corpus preservation passed five checks. Twelve staged files passed dry run, with existing length warnings on B08S, B09S and u11S, plus emphasis on u05S. This phase made no corpus edits.
- All 12 starting choices passed. Ten cold visits requested zero MP3 bytes before interaction and stayed within the applicable limits. These are single local visits with fallback graphics and a disabled worker. Compare the [first build](implementation.md#evidence-for-the-web-build) before adding to the initial download.

| Raw non-MP3 bytes | Day | Night | Existing ceiling |
|---|---:|---:|---:|
| Home | 2,162,702 | 2,059,867 | — |
| Library | 2,143,662 | 2,048,482 | 2,186,000 |
| Fretboard | 2,408,987 | 2,315,295 | 2,450,000 |
| Practice | 2,290,235 | 2,188,373 | — |
| Jam | 2,072,732 | 1,979,040 | 2,143,000 |

### Reproduce from the checkout root

Use Node, Python, esbuild, Chrome and Playwright. Set `NODE_PATH`, `PYTHON` and `ESBUILD` where needed. The visual and cold probes use temporary output by default. Preserve the earlier screenshots for comparison.

```text
node dev/tools/build_node.mjs check
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node dev/project/audit/dec14-roadmap/ux-check.cjs
node dev/project/audit/dec14-roadmap/check-cold.mjs
node dev/tools/candidate.mjs
```
