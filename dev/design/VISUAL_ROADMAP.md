# Interval · Visual experience roadmap

**15 December 2026 · Proposed sequence for the local app**

[Product roadmap](../project/ROADMAP.md) · [Rendering experiments](INTERVAL_RENDERING_PLAN.md) · [Player decisions](../project/PLAYING-CHECK.md) · [Latest timings](one-print/movement/press.md)

**The player should be able to look up from their instrument, see what changed, and get back into the music.** Use one passage to judge the whole experience. Play F **133211** in standard guitar tuning. Move the third string from fret 2 to fret 1, lowering A to A♭ for F minor **133111**. In the connected version one finger changes and five strings keep ringing. Strum the same F minor again. Now all six attacks should be obvious. The chart, neck, sound and printed explanation should tell the same story.

[See the one-finger change](one-print/continuity/high-play-dark-Fm.png) · [See the full strum](one-print/continuity/high-play-dark-strum.png) · [Compare the two takes](one-print/continuity/README.md)

## Order of work

Start **1 and 2 together**. Run the print repair in 5 alongside them. Prepare the screen studies in 4 while the renderer is being profiled. A slow High renderer should never hold up a phone usability fix. Require the performance evidence before making a more expensive image the default.

| Order | Outcome the player can see | What unlocks it | Evidence for the next decision |
| --- | --- | --- | --- |
| [1](#playback) | The first note and every change arrive together | Current build and repeatable passage | Paired timings, actual audio output and recovery |
| [2](#movement) | The player stays in control of the neck, light and ink | Existing Fine nib and study lamp | Real-time motion comparison and physical touch |
| [3](#reading) | A dense chart still has one clear first reading | Stable contact and camera rules | Trace the right notes in both themes, without relying on colour |
| [4](#places) | All five places feel like one instrument at every size | Screen-specific mockups and shared state contracts | Complete a round trip without losing the song, cursor or focus |
| [5](#print) | An explanation, saved picture and printed page agree | Correct active view and musical identity | Reopen the actual files and inspect print preview |
| [6](#materials) | Paper, ink and markers react convincingly to light | Matched references and measured headroom | One material change at a time, seen from playing distance |
| [7](#studio) | Optional PC hardware is useful while playing | Separate prototype and verified control mappings | A complete musical edit with the session still running |
| [8](#acceptance) | The experience holds up through a rehearsal | Named candidate, earlier checks and rollback | Sustained hardware, accessibility and recovery report |

### Phone review · Shorter stroke · 15 December

Owner found the swing distracting and wanted clearer stop motion. The [new take](../render/ink/response/Low-G-Quiet.mp4) holds three progressively smaller shapes, then lets the light carry the sustain. [Compare the same notes](../render/ink/response/Low-G-Compare.mp4) and see [the measured change](FINE_NIB.md). This local candidate supersedes the first pass for string motion. Keep the previous take for comparison. Physical review of the change is open.

### First implementation pass · 15 December

[Watch the ten-second Low G preview](../render/ink/response/Low-G-Catch.mp4) · [Previous take](../render/ink/response/Low-G-Finish.mp4) · [Passage and timings](../render/ink/response/passage.json)

Watch the quieter pick at 1.875 seconds and the second pick at 2.25 seconds. The new stroke catches the displayed wave even when the continuous vibration has already turned. After a skipped drawing it catches up to elapsed time. Watch the two slides from 3 seconds and the strum at 6.375 seconds. The preview uses 600 controlled High frames and a separately rendered acoustic track on the same timeline. The hammer uses a rounded soft sample. Judge real-time performance from the live runs below.

| Change in the local build | Evidence | Still open |
| --- | --- | --- |
| Repeated pick and study light | [String controls](../tests/string_pressure.cjs) and [return controls](../tests/study_return.cjs) passed. Full travel stays at 144 ms. A quarter or less of a lane to retrace takes 72 ms under normal rendering. [High response](../tests/fretboard_response.cjs) retained 12 drawings under 60 light levels. | Compare at playing distance with a real instrument. Check fast repeated strokes and both directions of the vertical neck. |
| Shapes position recovery | A fresh wheel or End input previously left 0 of 17 notes visible. [Browser check](../tests/shapes_recovery.cjs) now follows the nearest shape and restores the original box with a tap. Both axes passed at 390 × 820. The existing bar is sufficient in these checks. | Repeat the emulated swipe, wheel and keyboard checks on actual devices. |
| Print a study sheet | [Native window test](../tests/folio_export.cjs) now opens one detached child with the active 84-note neck. It closes on print completion or cancellation. Blocked windows offer Save as a picture. The same document made one PDF page in each of A4 and Letter. | Inspect a physical sheet, cancellation in a native dialog, other browsers and the remaining export combinations in section 5. |

The working page is now `bccf9f4f9cfd` with unchanged optics `705aa6f6a658`. [Jam playback](../tests/jam_playback.cjs) matched 436 live and WAV commands and projected 309/309 attacks on each tier. The [movement test](../tests/neck_motion.cjs) passed on both tiers before the separate Shapes change. All measurements below are muted Chrome runs with Standard audio. Each row is a single ultrawide observation. Keep diagnostic runs separate from comparisons.

| Page | Graphics | Run | Frame p95 | Longest gap | Reported underrun | Attacks |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| c15559aa7294 | Standard dark | Cold | 16.1 ms | 48.6 ms | 50 ms | 309/309 |
| c15559aa7294 | High daylight | Cold with diagnostics | 32.1 ms | 139.5 ms | 30 ms | 309/309 |
| bccf9f4f9cfd | High dark | Cold with diagnostics | 45.0 ms | 123.7 ms | 30 ms | 309/309 |
| bccf9f4f9cfd | High dark | Cold | 46.1 ms | 123.3 ms | 20 ms | 309/309 |
| bccf9f4f9cfd | High dark | Warm replay | 32.1 ms | 61.1 ms | 0 ms | 309/309 |

**Possible High regression.** The latest cold p95 is worse than the 32 ms starting point. Repeat alternating runs with the previous build before attributing the difference to a change. Keep the same display scale, refresh rate and background load. Do not increase sampling.

Run `node dev/performance/pc/jam_frames.cjs --wide --detail` to separate worklet messages, first illuminated submission and a nonblocking GPU fence. In the final diagnostic the two model requests left at 37.9 ms after Play. Reply event timestamps were 76.9 and 105.1 ms. The second listener ran at 145 ms, after the first song queue at 115.9 ms. First light was submitted at 344.9 ms after Play, 57.74 ms after its scheduled attack. The fence was still busy at 496.4 ms and signalled by 506.4 ms. This bounds queued GPU work. It cannot isolate one draw or establish when the display lit up. The cumulative underrun counter gave no affected note.

### Starting point before this pass

The starting page was `9199995e35dc`, optics `705aa6f6a658`. The local ultrawide measurements used muted Chrome 158 on an RTX 4080 at 3440 × 1440, 1720 × 720 CSS at 2× and Standard audio at 48 kHz. Earlier studies below keep their own build identities. Recheck them when the relevant sources change.

| Preserve | Remaining proof |
| --- | --- |
| [Ink under the pick](one-print/movement/press.md) showed all 309 attacks in every ultrawide capture. Standard reached 16.1 ms frame p95 in both themes. | Standard still had 48–61 ms gaps. High dark took 32.0–32.1 ms p95 with a 138–140 ms worst gap. Repeat High in daylight. Cold browser underrun was 20–40 ms. |
| High, Standard and reduced-motion Standard matched 436 live and WAV commands in the reference passage. The controlled low G showed 12 drawings under 60 light levels in one second. | The muted captures used Standard audio. Verify audible alignment, Studio audio under load, monitor presentation, real touch and long sessions. |
| [Movement](one-print/movement/README.md) already supports nearby lamp travel, distant cuts, reversal, manual takeover, immediate slide pins and known upstrokes. [First movement](one-print/movement/first-draw.md) began in 27–34 ms in two High trials. | Stress changing geometry, missed frames, quick repeated taps and interruptions. A fast single-string selection does not establish smooth band playback. |
| [Tools and Home](../project/handoffs/direction-dec14/implementation.md) already provide direct lookup, comparisons, pins and old-link handling. [High-G tails](one-print/continuity/README.md#when-the-neck-turns) and the [shared octave arc](../tests/shapes_crossing.cjs) have targeted checks. | Verify the whole journey on one candidate. Keep the older failure images for comparison. Expand combinations, instruments and physical review. |

**Keep the visual language stable.** Pitch comes first, role second, explanation third. Use the [Folio type and paper](FOLIO.md#type), the [ink canon](INK_CANON.md) and [current colours](one-print/colours/README.md). The lapis square marks the key centre (home). The vermilion diamond marks the chord root and wins when the two coincide in a chord view (with a small blue home corner cue). The jade hexagon marks a genuine colour or changed tone. A standalone grip has no invented key. Shape, text and ring count must carry the meaning in greyscale. Every neck cue belongs to the paper, a marker or its light. Keep controls outside the drawing.

<a id="playback"></a>
## 1 · Make the opening and the changes reliable

**First engineering pass.** Freeze the current image and note list. Use [Jam frame measurements](../performance/pc/jam_frames.cjs) and [study measurements](../performance/pc/study_frames.cjs) to record Play, first batch, first audio sample scheduled, first output heard or measured, first corresponding draw and first presented frame where measurable. Keep unavailable timestamps blank. A callback cannot establish when the monitor lit up. A cumulative underrun cannot locate a dropout in a song.

1. Alternate cold and warm runs, at least five pairs per theme for the disputed path. Repeat the same chart, seed, rig, quality, viewport, scale and display rate. Run one GPU workload at a time. Separate diagnostic traces, clean timing runs and screen recordings.
2. Separate attachment and the two amp model loads from the first High raster. Compare audio alone, visuals driven by the same events, then both. Check Standard around each bar change, especially the returning C at sample 287291. Earlier asset requests did not consistently improve first light.
3. Measure how often a small ink change causes a whole-sheet redraw. Compare the cost of preparing the still print, uploading changed strips, tracing, replaying light and developing the image. Try reusing a temporary print surface during simultaneous guide and string changes, then test narrower redraws independently. Keep only changes that beat run-to-run variation and restore the dry frame.
4. Hold a note while switching Standard → High, resizing, losing and restoring graphics, going offline and returning. Interrupt loading with Stop and Back. Keep a readable vector drawing until its replacement is ready. No second flash, blank board, restart of a held note or stranded controls.

**Pass when** the measured 60 Hz target is at most 16.7 ms p95, with zero dropouts, stable warm memory and no repeatable regression in first sound, first light or input. Report p99, worst stalls, missed frames, attacks and late cues alongside the average. Keep 309/309 and 436/436 for the unchanged control. If High misses, retain Standard and the user's quality choices. Keep audio quality independent. Test a reduction in secondary reflections or extra sampling before sacrificing contact, type, timing or the ink cadence.

<a id="movement"></a>
## 2 · Polish stop motion, spotlight travel and manual control

Use [Fine nib](FINE_NIB.md) and [the current lamp](../src/folio/folio-lit.js) as controls. Judge at normal speed and ordinary size first. Slow motion is for diagnosing a bad frame.

**Keep three kinds of motion distinct.** Let the ink hold each drawing for 1/12 second while light follows the sounding note between drawings. Keep camera travel and direct manipulation responsive to the hand. Sample the intended ink pose from elapsed musical time. At 60 Hz a sustained pose normally spans five refreshes. At other display rates check elapsed time, without forcing five frames per pose. A fresh contact or moved pin must be visible immediately.

| Gesture | Treatment to test | Failure to catch |
| --- | --- | --- |
| Pick, reverse, restrike, mute | Keep the 12 Hz holds. Give a loaded pick a darker shoulder and the return a fine edge. Compare only one alternative against today's pressure. Pin the fine grain to each pick and keep the stock still. | A second line, shimmer at rest, ghost motion after damping, an upstroke drawn down or a missing soft pick |
| Write or erase a guide | Preserve immediate one-eighth contact, four steps to dry weight and three steps out. Keep dashes, arrow direction, letters and accidentals intact. Reverse at the visible tip. | A blank first hold, detached arrow, missing flat, doubled arc or partial answer left behind |
| Slide, hammer, bend and release | Move the anchor at the actual stop. Let an existing voice carry through a slide. Check the handoff between vibrating ink and bend geometry through cancellation and spring return. | A false pluck, movement behind the wire, two owners drawing the same string or a changed requested pitch |
| Select string, grip or hand | Test the existing 144 ms nearby move, reversal and distant cut. Fit the pool to a printed subject. Keep the page legible with Auto and Off. Jam uses sounding markers, with no study beam. | Light chasing old targets, following a note outside the study, implying sound, or dimming the lettering |
| Play a run, pan or zoom | Leave a comfortably visible passage still. Follow a genuine position shift. A drag, key or pen takes control immediately. Preserve zoom and show how to return to the selected position. | Hunting at the edge, a late camera jump after release, lost focus or an automatic return during manual inspection |

**Phone recovery case.** In the initial 390 × 820 emulation, programmatic scrolling could put all 17 highlighted stops outside the opening, or 18 with three notes per string. [Atlas](../src/lenses/src/atlas.js) distinguishes hand input from automatic scrolling. Check the existing map and box controls on physical devices before adding any controls. Repeat with drag, wheel, keyboard, three notes per string and rotation. If recovery is unclear, prototype one labelled return action in the toolbar. The [lens edge helper](../src/lenses/src/core.js) currently counts left and right. A vertical solution needs above and below, the correct scroll axis and both motion settings.

**Pass when** two equal pitches on different strings are distinguishable, the changed finger and five ties are clear, and changing the clock or missing a frame never replays old drawings. In reduced motion keep readable sounding states and jump directly to the finished guide and requested position. Check both the OS and app preferences, including a switch during travel.

**Review samples.** Deliver three short pairs at phone and desk scale. Show a soft then firm low G through a mute, the connected Fm followed by the full strum, and a guide reversal while the study light changes subject. Match the event times, crop, lighting and volume across versions. Include the whole board so a reviewer can see an unwanted camera shift. For the low G, add a strip of the 12 successive drawings with the stop and resting string aligned.

<a id="reading"></a>
## 3 · Make the densest diagrams readable

Start with [Shapes and guide geometry](ONE_PRINT.md), [diagram principles](DIAGRAM_RESEARCH.md) and [small grips](one-print/charts/ink/jam-left-compact.png). Compare the current print, geometry changes alone, then one quieter secondary wash only where a collision remains. Keep the present wash in the already repaired octave case.

- **Shapes.** Follow both octave arcs through the diamond with triads and Calliper enabled. Add unisons, a sharp or flat, a tuning seam coinciding with a position shift, Rectangle and Stack, and three-note chunks. Check every position in both hands. Reserve the inscription, root, rings and stop first. Move endpoints, routing or dash phase before adding weight.
- **Jam and Chords.** Compare open G, mirrored F barre, high positions, C♯, D♭, double digits and degrees. Keep the chart grid stationary. Repeat the [22 versus 29 px Write study](../render/truth/controls-dec12/spacing.html) on every editor tab. Compare [visible bend distance](../render/truth/controls-dec12/pan-bend.html) separately at identical pitch.
- **Instrument differences.** Check high and low G, baritone ukulele, Campanella, bass, a short banjo fifth, capo and the last visible fret. Require tails to point away from the nut on the right string. Label sounding pitch and shape explicitly wherever they differ. Show tones if there is no verified grip.

**Pass when** the same stops and guides stay within one device pixel on a fixed camera after clearing, reordering and restoring. No line appears to join the wrong note. Keep the existing [role contrast checks](../tests/marker_exposure.cjs) and examine thin strokes in addition to centre values. Record which string, letter and destination the player actually identifies, including with light off and colour removed.

<a id="places"></a>
## 4 · Finish the five places and their controls

Start with [the local implementation](../project/handoffs/direction-dec14/implementation.md) and the [responsive comparisons](../project/audit/dec14-roadmap/responsive/README.md). Reconcile the older [navigation study](NAVIGATION.md) with [ADR-094 through ADR-096](../project/DECISIONS.md) before reusing it. Keep Stand as Home, Tools at `#/practice`, familiar links and the accepted phone designs. Prepare an annotated mockup per screen type before layout code. Use Fable’s kit as a comparison. Keep a single Folio design across the app.

| Place | First task | Evidence it works |
| --- | --- | --- |
| Home · `#/stand` | Resume a song, pin a comparison, remove the pin and undo. Repeat from a new profile, a returning profile and a direct Jam link with slow Home loading. | Recent music and pins stay recognisable. Late data never steals focus or moves an action under a finger. The saved song opens at the intended place. |
| Fretboard | Switch Map → Shapes → Modes → Circle and return. Compare two rows, the mode ruler and the playable neck. Try Zen, the fret scrubber, X-Ray, Ribbon and Calliper. | Key, spelling, hand and selected position survive where applicable. One keyboard entry reaches the board. The player can inspect a note, hear it on request and leave without tabbing through every fret. |
| Library | Find Em and Am in B03 and the high-G explanation in u13. Follow a term to a figure, then a tool. Try A–Z lookup and return through Reference, Guides, Chords and Terms. | Spelling and useful diagrams appear immediately. Sound is optional. Each tab keeps its place. Back restores the exact passage and focus, including after a change of instrument. |
| Tools | Find, swap and pin two chords. Launch Tuner and Pulse, change a setting and stop. Try a legacy practice link and an unavailable input. | Compare tones when a grip is unavailable. Explain input state, permission denial and recovery in words. Ask for a microphone or audio interface only on request. Every tool has an obvious way out. |
| Jam | Play and Write the same eight-bar song. Open every editor tab. Try a long title, odd metre, a split bar, a fifth bar outside the opening four, a cue and “Why these notes”. | **All 12 complete frets beyond the open strings** fit on PC in Play and Write. The dock covers no targets. Four opening bars fit at 320 × 600 and 808 × 325. Selection, playhead and queued edit differ visibly. Announce each change once. Stop stays reachable. |

**Common controls.** Prepare one sheet of fields, sliders, two-row selectors, switches, links, sheets, transport and example players. Include idle, selected, pressed, keyboard focus, loading, disabled, failed, retry and undo. Use Newsreader for reading and titles, Instrument Sans for labels and tabular figures for beats and changing values. Check the actual hit area against a 44 CSS px target for common touch actions. Offer a larger view for dense diagrams and a single-tap alternative to dragging. Check safe areas, system bars, software keyboard, 200% text, forced colours, focus return, Escape and native Back. Keep inactive panels out of the reading order.

**Library expansion.** [Beginners](beginners/README.md) is a design study distinct from the [current Library](../src/library/lib2.js). Prototype a goal, a practice routine, a review and a song for one skill first. Show duration, tuning, diagrams and a clear way back. The proposed default lets the player choose the routine inside Beginners and leaves Home free of assignments and scoring. Confirm that interpretation with Owner. Carry [song recommendations by skill](reference-songs/README.md) into relevant topics across the app. Check existing placements first. Keep the explanation available with media off, offline or unavailable. Load an external player only on request.

**End-to-end check.** Save C–G–Am–F. Preview C–F–G–C in Circle, cancel, repeat and keep a version. Change F to Fm there. Stop during loading, fail a save, retry, undo, restart and open both versions from Home. Verify title, section, cursor, voicing, rhythm, mix, key, metre, tempo and rig. Repeat with an old backup and two tabs. Preserve the [third-change guard](../tests/bar_guard.mjs) while that edit is unsupported. Any lost edit, surprise sound or unreachable Stop blocks the change.

<a id="print"></a>
## 5 · Fix study printing first, then check every saved view

**Regression case.** In disposable Chrome 158 at 1366 × 768 with reduced motion and WebGL off, open `#/fretboard/shapes?box=all` → Tools → Print a study sheet. The former helper opened a blank child and called print on the app. [The updated test](../tests/folio_export.cjs) exercises native window creation and intercepts print dispatch. [The export helper](../src/fretboard/fb-export.js) now detaches the blank child before populating it and waits for fonts. No job was sent.

1. Require exactly one populated study preview, correct subject and no empty tab or full-app print. Keep opener isolation. If preview is unavailable, offer a clear recovery such as Save SVG. Test blocked windows, slow fonts, cancellation and focus return.
2. Verify active selection with a previously mounted hidden neck, a panned close-up, mirror, vertical, capo, different tuning and two diagrams. Define whether each command exports the complete study or the framing on screen. Label that choice. The tested Modes view had a ruler and no visible neck SVG. Check the actual control before promising export of a selected row.
3. Reopen the SVG outside the app. Check title, instrument, pitch or labelled shape, spelling, guides, legend and type with external assets unavailable. Remove transient pick motion, glows, selection handles and cursors. Compare the same saved version with its Jam chart and WAV. Check page breaks and legibility in A4 and Letter previews, then greyscale on uncoated paper.

**Pass when** the right study remains understandable without the app, colour or live light. A cancelled or failed action leaves the original view and music intact.

<a id="materials"></a>
## 6 · Refine physical light after the timing pass

Use the [rendering plan](INTERVAL_RENDERING_PLAN.md) for detailed trials. Keep resolution, camera, exposure, chord and lamp position fixed. Capture identical crops and the whole playing view. Test ambient alone, study light alone, marker emission alone and both together. Keep a silent neighbouring marker in frame.

**Marker design remains open.** Keep the paused constructions for comparison. Use the [Folio realism study](FOLIO_REALISM.md) to review the six photographic directions with Owner before changing the production profile. Bring at most two finalists into motion beside the current set. Review the integrated Jam scene before applying a choice elsewhere.

1. Match neutral paper, grain scale, grazing ink and the thickness of a printed edge to a physical reference. Then match a grey blocker at two heights, penumbra width, contact darkening and reflected light.
2. Change one marker property per comparison. Inspect rim depth, glaze, transmitted colour and letter edges at attack, sustain and release. Separate the question “Which looks more like a real object?” from “Which note did you see first?” Keep an unused angle and grip for the final comparison.
3. Check D04 and D05 again as regression cases. Add a dense chart and every marker role separately. Preserve a minimum 4.5 to 1 letter contrast and check thin edges, attack peaks, dark adaptation and daylight. A study beam never starts a voice. Only sounding contacts emit playing cues.
4. Compare the full render with [cached light](../tests/opal_hold.cjs) and [silent neighbours](../tests/physical_light.cjs) on supported grids. Keep the existing peak difference of at most one display step, RMS below 0.04 and exact settled return. Verify scaled and larger grids independently. Repeat section 1 under load.

Defer full-size extra caches, 4× sampling, new material families and extra settings until a repeatable improvement is visible at playing distance within the frame and memory budgets. Keep the last readable material if the comparison is inconclusive.

<a id="studio"></a>
## 7 · Keep the optional PC studio separate

The [Alder, Regent and Strata studies](hardware/README.md) use rendered heads, recorded loops and relative trims. They can answer questions about size, reflection, meter visibility and reach. Live behaviour needs separate proof.

- Try a 4 × 4 drum surface first. Show the sounding step, selected pad, queued change and mute with distinct states. Compare with the current rhythm view during a count-in and a fill.
- Add the mixer when independent stems exist. Show level, mute, solo and reset accurately. Confirm arrangement changes at the intended musical boundary. Keep the chart, neck and transport usable at all times.
- Bind a head only when [the live rig](../src/band/rig-ui.js) can supply verified units, range, taper, state, bypass and reset. Offer labelled sliders, keyboard access and recall of older songs. Changing graphics, closing the panel or switching representations must preserve sound.

**Pass when** a player can make, hear, undo and recall a change while the band continues. Compare the current compact controls side by side. Keep the study optional within Jam. No additional destination or mandatory download.

<a id="acceptance"></a>
## 8 · Prove the experience through a rehearsal

Run a small version of this check with each change. Run the full matrix on a named candidate. Save the source revision and local changes, generated page and optics hashes, browser, device, display rate, scale, active renderer, audio device and settings. Use disposable profiles and synthetic music. Leave untried combinations open.

| Surface | Stress case | Reject if |
| --- | --- | --- |
| Phone upright · 320 × 600, 360 × 640, 390 × 820, 412 × 749 | Touch the outer strings, read a grip, pan past a box, recover and open the keyboard | The selection disappears without a way back, text clips or a target is masked |
| Phone sideways · 707 × 284, 808 × 325 | Rotate during playback and while editing, then cancel, go Back and stop | An offscreen button is the only exit or a stale panel intercepts taps |
| Tablet · portrait, split view, either side of 900 and 1100 CSS px | Resize an open sheet with a focused field. Return to a saved passage. | The wrong pane gains focus, controls duplicate or a draft resets |
| Laptop · 1366 × 768 on battery | Repeat the passage, switch quality, open every Write tab and inspect fret 12 | Scaling costs a complete fret or the computer cannot sustain the chosen path |
| Desktop · 1920 × 1080, 3440 × 1440, 4K | Compare native and scaled views including ultrawide at 1720 × 720 CSS at 2×. Try a long song with dock and alternate desk layout. | A long reach, spread-out text, drifting artwork or unnecessary redraw makes the larger view harder to play |

Cover day and night, Flat, Standard and High where supported, unavailable WebGL, graphics loss, reduced motion in the app and OS, increased contrast, browser zoom and Windows scaling. Verify a keyboard-only trip and a real TalkBack trip. On physical phone and laptop record temperature-related slowing, power mode, accidental touches and time to recover. Check the actual Android build separately from browser emulation.

**Thirty minutes on the target PC.** The [short trial](../performance/pc/motion/trial.cjs) cannot establish sustained behaviour. Run clean audio and graphics controls separately, then a combined High and Studio run at 48 kHz. Repeat the same music on Standard. Keep measurement overhead out of the listening pass.

| Minutes | Action | Evidence |
| --- | --- | --- |
| 0–5 | Cold launch, count in, play, stop and restart warm | First usable control, sound, light, underruns and warm memory |
| 5–12 | Dense loop, tied F → Fm, strums, soft notes and mutes | Attack count, held strings, playhead, worst transition and audible tails |
| 12–18 | Bend, slide, pan, zoom, take over and switch views | Input delay, retained contact, missed frames and recovery |
| 18–24 | Edit, swap, cancel, save a version, open a tool and return | Timing continuity, cursor, Undo, focus, retained allocations |
| 24–30 | Interrupt, background, resume, stop, restart and compare export | No duplicate attack, stuck indicator, lost work or continued memory growth |

**Release rehearsal.** Regenerate from source, compare the Node and Python builds and cache fingerprints, then run [the suites](../tests/run.mjs), the targeted checks linked above, route budgets and preservation checks. Record first usable view, long tasks and optional downloads separately. Test offline restart with cached music, an uncached sound, reconnect, update and rollback. Exercise reload during graphics loading. Keep the known working renderer and layout available to restore. Record musical accuracy, readability, physical appearance, input, performance and access separately. A pass in one category cannot close another.

## First two handoffs

| Handoff | Astra | Opus / Claude | Ready to review when |
| --- | --- | --- | --- |
| 1 · Reproduce and compare | Add the native print regression, isolate High startup and audio, repeat the phone recovery case on hardware. Preserve today’s comparison images and event log. | Prepare the low G, connected change and full strum, guide reversal and fast lamp selection in both themes. Mock the shortest Write view and the long desktop song. | One timing table, one print result, one phone observation and paired stills or real-time clips are labelled by build. List unavailable device checks explicitly. |
| 2 · Land the smallest proved changes | Fix preview routing, keep the independently measured rendering win if there is one, and expose any needed state and focus behaviour. Run the shared passage again. | Apply the reviewed layout and control changes to one complete journey. Check wording, legibility and the return path in the integrated build. | The same song survives the round trip, rehearsal failures have owners and the comparison shows the cost as well as the improvement. |

Use [the team handoff](../project/HANDOFF.md) to agree on one editor per shared file. Astra hands over state and fixtures, Opus returns layout and wording, Astra regenerates once and verifies. These are proposed assignments. Owner decides visual direction, physical approval and release.

### Decisions to bring back to Owner

Present the smallest useful comparison at normal size, alternate the order and allow “neither”. Start with the task, then ask for a preference. Keep [the decision list](../project/PLAYING-CHECK.md) as the record.

- **P1, P3, P7, P8.** Which string just sounded? Where did the guide end? Can you reach the last wire and get back to the selected shape? Compare spacing, bend travel and pressure separately. Keep the current values until the result is clear.
- **D8, D9, P5, P6, P9.** Compare the dock and side-by-side editor, capo labels and rhythm view. Check a term, tool, version and return. Confirm where a beginner chooses a routine. Keep the familiar five destinations.
- **P10–P14.** Try voluntary input, instrument differences, combined sound and graphics, repertoire swaps and offline recovery on the named build. Identify where a glance away costs the beat or leaves the player unsure what changed.

**This plan authorises no visual selection or publication.** Keep the existing treatments where a comparison is inconclusive. Close the work with evidence from the device and the person using it.
