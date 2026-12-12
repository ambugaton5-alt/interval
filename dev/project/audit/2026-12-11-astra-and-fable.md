# Interval · Tonight’s handoff

11 December 2026 · Read alongside [the local build audit](2026-12-11-interval-audit.md). This is a proposed work order for review against the existing roadmap.

**Before trying song imports, back up any valued work via Settings → Your data → Back up to a file.** The Circle confirmation’s Undo left the replacement in place after reload in an isolated profile. Use disposable test profiles for the following work. The current folder is a snapshot without Git history. Preserve it and establish one known baseline before editing in parallel.

## One shared demonstration

Start with a named C–G–Am–F loop in Jam. In Harmony → Circle sketch C–F–G–C. Audition, keep as new, compare F with Fm, listen to A moving to A♭ and play the change without a hint. Save, reload, restore the original and revisit the new version in a different session. Also run it with no microphone, a failed write and a pending preview.

## Give Astra this brief

You own runtime correctness, data integrity, Music Brain integration, graphics implementation and automated checks. Start with two failing tests and one smallest safe fix.

1. Open the original loop, follow the Circle → Jam handoff, press the receipt Undo and reload. Compare the song ID, title, sections, chord order, meter, tempo, key, current selection, rig, mix and tags. Both the toolbar and receipt must restore one coherent state. Inspect `dev/src/page/module/08-jam-boot.js:295–355,437–544`. Protect multi-section songs. Treat a handoff as a preview until the writer chooses to commit it.
2. In a test profile, reject only `interval.trackBrowser.v1` writes. No success message on failure. Preserve the draft and support recovery. Inspect `dev/src/band/track-browser.js:93–98,182–195,398–407`. Rehearse successful version save, reload and backup restore. Make version retention clear.
3. Capture the cold High-quality label at 1366 × 768, DPR 1. Compare the same High frame after switching Standard → High. B-string C at fret 1 was about 6 versus 12 pixels tall. Trace `dev/src/page/blocks/19-fw-script.js:2105–2190,2520–2526` before touching lighting. Stabilize the label transform and verify actual pixels, including accidentals and night mode.
4. Next protect lesson evidence, correct worker cache accounting and normalize harmony by sounding segment. A reveal contributes zero right answers, and a fifth relationship alone cannot displace the opening tonic of C–F–G–C. See A03, E02 and B02 in the audit.

Use the proper source tree and make one independently testable change at a time. Keep Fable’s files separate. Return a minimal diff, failing-before/passing-after evidence, migration impact and remaining failures. Own integration, generation and the final check. No deployment.

## Give Fable this brief

You own the playing experience, visual identity, tactile reference states, learner feedback and lesson design. Build the following in an isolated prototype or design handoff using actual Interval content and assets.

1. Compose the same Neck and Jam task at 1366 × 768 and 1440 × 900. Dock the chart, instrument, transport and inspector without covering the music. Show how the layout changes on a 390 px phone and an ultrawide PC. Specify separate workspace scale, live render detail and high-resolution still export. Show the compact and seated views.
2. Make one real-size marker board comparing square home, diamond root, ebony/bone tone, cobalt change, available note, unison, octave and coming-next. Show rest, press, armed, carry, attack and release in both themes with accidentals. Keep the glyph upright and stable. Protect role recognition in monochrome. Reuse `dev/design/MARKERS.md` and Folio lighting. Annotate the reference frame and the pass condition.
3. Redesign the first screen of B03. Put the audible pair first, then a question, a response, a hint, a reveal and a creative variation. Show the difference between “heard it”, “tried it” and “played it unaided”. Give the player a no-mic path. Write the next-day recall prompt and the exact save/retry/undo copy.
4. Define the shared hierarchy for navigation, controls, cards, selected states and empty states. Keep the five places. Let Jam expose Play and Write, Stand offer one meaningful next action and Practice lead quickly to a selected skill. Show the changes with real text at actual size.

Use the existing corpus workflow for content changes. Keep the first pass away from shared runtime and generated files. Return the reference states, component changes, reason for each choice and a short five-minute player test. No expansion of the lesson catalog yet.

## At the first integration review

| Check | Evidence to bring |
| --- | --- |
| No idea is lost | Original and imported song round-trip. Failed save gives a working recovery action. |
| The fretboard reads from a chair | Paired cold and warm captures, minimum glyph size and one live transition in both themes. |
| The player can reach the controls | Phone and short-PC screenshots, pointer hit test and keyboard path. |
| The coach can be trusted | Two reveals earn zero correct attempts. A genuine unaided answer counts once. |
| The sound and explanation agree | One chord event per segment, correct sounding pitches, no residual note after stop. |

Run `node dev/tools/build_node.mjs check` and `node dev/tests/music_brain_v2.js.txt`. Use `python tools/release.py check` to track release readiness. Reproduce the token, browser and rhythm findings separately. A green build cannot replace the player task. Pick up the next unfinished row before beginning general polish.
