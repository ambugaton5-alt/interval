# Interval · Follow the note that moves

Private audit for Owner · 16 December 2026 · Review only

Open [the listening review](index.html) in a browser. Tap **F to Fm**, then **A – A♭ – G**. The [Circle study](circle.html) is also inside the report. Either HTML file can play on its own offline. A file preview that blocks scripts will need a browser. Only the source links need a connection. Nothing connects to an existing song or microphone.

## What to decide

1. **Keep the guitar passage.** The quiet entrance and that one falling note are the strongest reasons to take another chorus. Should a high-G player copy the phrase on their own strings or listen for a different part in the band? I recommend giving them the phrase they can play. The high-G Am to F guide is already a good example.
2. **Try the Circle twice.** Step from C to G. Switch from Current to Hear change and try tapping G from C. Then try F♯ to D♭ in both directions. I would try the closer notes and a nearby fret position. The alternative keeps chord taps and reserves the change for the arrows. Keep, mix or replace either idea.
3. **Review the order.** I would address the playable register, obstructed controls and misleading directions first. Keep the roadmap order. No broad redesign, new tool, lighting change, implementation or release is proposed here.

## Reading the report

| Section | What you can check |
| --- | --- |
| [Circle](index.html#circle) | The same wheel and captured app sound, two responses, 12 keys, four-bar scratch space and original phone views |
| [Tools](index.html#tools) | 43 short reviews with real screens, tasks, strengths, friction, comparison methods, judgment and a test |
| [Screens](index.html#views) | Five matched phone captures, plus four routes at five sizes in day and night |
| [Order](index.html#work) | Eight priorities with risk, scope, dependencies, roadmap, evidence and acceptance checks |
| [History](index.html#history) | 141 earlier records with search and status filter. [Sources and scope](history/README.md) |
| [Evidence](index.html#proof) | Notes played, inputs, marker roles, route sizes, timing, recovery and open checks |

The [ledger](history/ledger.json) has 24 reproduced, 29 resolved, 14 superseded, 22 duplicate and 52 unverified entries. An entry concerns one specific observation. Unverified includes partial reruns, unanswered design choices and checks that require people or devices. The two [draft tool lessons](../../../design/tool-lessons-dec16/) were read separately.

## Evidence map

| Question | Evidence |
| --- | --- |
| Can a player copy what they hear? | [Guitar and digital audio](played.json) · [High-G Practice](library/ukulele.json) · [Am to F in u04](links.json) · [Positions](positions.txt) · [Actual practice view](library/uke-practice.jpg) |
| Does the band come back intact? | [Jam notes and runs](jam/README.md) · [Song, mix and play position](jam/session.json) · [Obstructed targets over time](jam/touch.json) · [Undo](jam/undo.jpg) |
| Do the words lead to a task? | [Library notes and runs](library/README.md) · [Practice and buzzing](library/search.json) · [Start instruction](library/start.jpg) · [Settings and restore](library/verify.json) |
| Do the note roles agree? | [F, G and C in day and night](marks.json) · [C selected](plates/root-home-light.jpg) · [Print view](plates/sheet.jpg) · [Guide](../../../design/GUIDE.md) · [Role selection](../../../src/lenses/src/atlas.js) |
| Which gestures produce which notes? | [24 steps, tapping, dragging and instruments](circle.json) · [All twelve neck links and Jam cancel](links.json) · [Wheel captures and four chords](poses.json) · [Recorded examples](plates/) |
| What happened on the other tools? | [Reference](reference/cards.json) · [Follow-up interactions](follow.json) · [Measure, Compare and Tuner](small.json) · [Jam](jam/cards.json) · [Library](library/cards.json) · [Circle, print and offline](other.json) |
| Where did timing and coverage come from? | [110 route observations](coverage.json) · [Default graphics route sizes and focus](extra.json) · [Offline with a worker](offline.json) · [Cold](first.json) · [Repeat](first.warm.json) · [Chord windows](changes.json) · [Interrupted reload](recovery.txt) |

### Boundaries

- **Scope.** Windows, Node 26.15.0 and Chrome 158.0.8127.109. Fresh disposable profiles and invented music. Screen sizes and touch were emulated. Eleven routes × five sizes × two themes with reduced motion and the existing WebGL fallback. Separate runs used normal graphics and High desktop graphics. Instrument tests sampled guitar, bass, banjo and high-G and low-G ukulele. This was not a full cross-product of tasks, tunings, inputs and renderers.
- **Sound.** I reviewed short digital excerpts from the app. Browser output was captured before the muted system output, trimmed at onset and converted to 24 kHz mono. Note events establish which pitches the app requested. The study uses captured outer-ring images and responds on release. It compares one step, a nearby tap and a one-place drag. The close B–C pair uses the same player, timing and velocity with C raised one octave. C–F–G–C uses the captured sketch. Other rows sequence captured chords. Real Jam transfer, recovery and the guide were checked in the app separately. The study has no persistent storage or live transfer.
- **Comparisons.** Access methods and links appear beside each judgment. The most closely matched hands-on comparison was the Circle. Some other tools were tested through their public controls, others through help pages, diagrams or lessons. A loaded page, an audio request and a working performance are different observations. Forum comments are anecdotes. No competitor speed, sound-quality or player-preference ranking.
- **Still open.** Real phone reach, physical instruments, speaker and microphone checks, MIDI hardware, a screen reader session, newcomer discovery within a minute, sustained playing, full offline playback and packaged upgrades. The route survey cannot establish all of these. The reported frame and reload delays have no assigned cause.

## Version and reruns

The [frozen manifest](build.json) identifies 1,128 matched files from the dirty local integration/dec11 checkout at `bc21e71`. The tested page starts `ff167e785f0d`. Rechecking the frozen files at close found zero differences from that manifest. [Working copy differences](drift.json) records the 11 files that changed during the review. The sound lane’s separate 20.12 [entry](../../handoffs/team/astra.md) reports 486 bytes of light Jam headroom on page `2ace117ff321`. The measured 1,022-byte margin and all recordings in this review belong to the frozen build.

- [First check run](checks.txt) passed 60 of 63. The missing Jam build helper affected Common tones and Folio export. Supplying it in the disposable copy let both pass within the [59 of 59 follow-up](more.txt). The legacy marker privacy test still waits for the retired Note Finder button. The [route probe](links.json) reached Shapes and found no such button. The old test does not settle present accessibility.
- [Library checks](library/suites.log) passed 31 of 31. [Jam checks](jam/README.md) passed 13 of 13. The [interrupted recovery check](recovery.txt) passed with a long startup outlier. These runs overlap. Do not sum their counts.
- [Initial probes](actions.json) include selector and timeout failures. Use the follow-up and small-screen runs above for those tasks. The default loopback server did not activate a worker. The explicit `?sw=1` run did. Its audio cache began empty.
- The report is built from local evidence. From the checkout root, `node dev/project/audit/2026-12-16-polish/assemble.cjs` writes only the two audit HTML files. With Playwright and Chrome available, `node dev/project/audit/2026-12-16-polish/probe/verify-report.cjs` checks them offline. [Report checks](report-check.json) cover the five layouts, all 43 tool pages on mobile and desktop, filters, image enlargement, the sketch, both directions at the boundary, touch, drag and keyboard. All 40 standalone clips decoded with signal.
- To repeat app checks, run `node dev/tools/candidate.mjs` from the checkout root. Use the returned disposable directory and a duplicate of this evidence folder. A fresh candidate will represent the latest working copy. Compare hashes before treating results as equivalent. The first Python check needed ESBUILD set to the cached 0.25.12 binary. The Node and Python generation checks were confined to the disposable copy. The export and desktop measurements also used `dev/render/truth/set-1121/jam/build.cjs` and the Jam scripts under `dev/performance/pc/` copied into that tree.
- From the disposable root, run the duplicate's [local probes](probe/) with Node and Playwright. Start with `coverage.cjs`, `extra.cjs`, `marks.cjs`, `circle.cjs`, `links.cjs` and `offline.cjs`. The scripts write results beside themselves. Public comparison probes are separate and require network access. No external service is needed to read or listen to the report.
