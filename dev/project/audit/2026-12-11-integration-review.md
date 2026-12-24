# Interval · 11 December integration review

Local Windows checkout, Node 26, Chrome 158, disposable browser storage. The starting source was `d3a5f8a` on `integration/dec11`. The snapshot already had history and the frozen branch at `3752f2f`. During testing, `bc21e71` updated the roadmap, decisions and second audit only. These changes are in the working tree. No worktree merge, retune, catalog edit, release relabel or deployment.

[Run the Fable study](../../design/dec11/README.md) · [Marker measurements](dec11-pixels/README.md) · [Current work order](../ROADMAP.md)

## Player task

On a real profile first use **Settings → Your data → Back up to a file**. The tests use fresh origins or profiles and never read the installed profile. A pending preview and a failed snapshot live in the tab. Keep the song, retry the save or export the draft before reloading.

| Question | Before this pass | Run and result |
| --- | --- | --- |
| Can I explore without replacing my song? | Both new Chrome tests caught a write before Undo. The loop changed title and the chorus changed chords. Earlier Undo fixes alone could not protect an interruption. | [Jam](../../tests/jam_handoff.cjs) passed all five cases. Circle C–F–G–C stayed separate from “December verse” C–G–Am–F. Toolbar and receipt dismissed the same preview. The tests compared ID, title, sections, chords, selection, context, tempo, meter, tags, rig, room and players after reload. A lesson form and interrupted deep link also left the song intact. |
| Does keeping it work? | The selected section was the only destination. The chord quality control on F omitted Minor. The token audition passed a parsed object to a second parser, so the Fm sound was missing. | Audition, Stop, reject the band write, retry Keep as new, reload, tap F then Minor. The audio call received pitch classes C/F/A then C/F/A♭. Reload and Undo returned to the multi-section original. A new page in the same storage context reopened the edited copy. No microphone. |
| Can a failed save be recovered? | The checkout already had a retry. A fresh save could replace the pending draft and the quick action left the rolling rule implicit. | Rejecting only `interval.trackBrowser.v1` gave zero stored versions and no success announcement. A changed bass level after failure did not alter the retried draft. Export, clear, stage, reload and restore through IntervalStore recovered the mix. Snapshot 17 displaced snapshot 1 and kept 16. |
| Do the labels move? | The earlier half-size report did not recur. The source already bakes in board coordinates. | Cold High and Standard → High both measured C at 11 × 11 pixels in both themes, 11 × 12 on attack. Flat and sharp signs were 8 px tall. A deliberate half-scale negative control failed at 5 × 6. No renderer changes. This is below Fable’s proposed 12 px seated capital target. |
| What earns credit? | Four non-scoring activities could award eight rights across practice and a linked reading. Lenses could count four more from empty, guided, revealed or self-rated results. | [Evidence](../../tests/lesson_evidence.mjs) and the real B03 disclosure control passed. Two reveals gave zero right answers. A scored tap replayed with the same attempt ID counted once. Hearing or self-reporting may complete an activity without changing verified accuracy. |
| Is sound scheduled correctly? | The old queue dropped held-key releases on edits. The test lost a held C’s release, and 36 of 37 styles had at least one outstanding key in a two-position edit and mute stress test. This differs from the audit’s chord-only scenario. | [Release](../../tests/edit_release.mjs) passed 37 active styles with piano rendering, including a seam, Stop, queued attacks and a same-pitch re-strike. The test checks voice ownership, not speaker output. [Startup and rig](../../tests/brain_start.mjs) passed. All 66 seeded event lists matched after cold, warm and delayed loading. The offline routing spy now receives the same rig ID and tempo as live playback. No listening approval or WAV null test. |
| Does the explanation fit the music? | The first Four Chords fixture exposed 36 analyses for 37 changes. A loop could pick up a deceptive ending every lap. | [Segment test](../../tests/sounding_segments.mjs) matched 1,372 chord marks over 1,352 bars on 66 tracks, including guide pitches, a borrowed iv and finite vs looping endings. The opening I of I–IV–V–I stays tonic. |
| Are samples accounted for? | A simulated concurrent fill could leave zero entries, a query revision could return stale audio, and a failed metadata write left an entry uncounted. | [Worker](../../tests/worker_accounting.mjs) retained 120 of 125 fills, separated v1 and v2, recovered all three records after a failed write and enforced the 80 MiB limit. Tests use an in-memory Cache API. |

The [short PC](../../design/dec11/frames/jam-1366.jpg), [phone](../../design/dec11/frames/jam-390.jpg), [B03](../../design/dec11/frames/B03-phone.jpg) and [marker board](../../design/dec11/frames/board.jpg) are prototype references. The 44 px center hit tests, Write via keyboard, Escape, no-mic interaction and retry simulation were run there. The prototype plays local recorded samples. It stores nothing. A seated player still needs to identify the marks, hear A move, play the change without a cue and revisit it the next day.

## Compatibility and boundaries

- Backup format 1 and existing storage keys stay in use. Jam adds selection and a pointer to the preceding song for the latest kept handoff. Snapshots add the current mix and selection. Existing snapshots cannot reconstruct mix details they never saved. The original stays in Songs. Undo after keeping switches back without deleting the copy.
- Preview covers incoming bars and named progression links. The separate preset picker and groove-only links retain their existing behavior. There is no Replace section command. A rolling snapshot is distinct from a song. The exported draft JSON is a rescue file, separate from a full Settings backup.
- Existing review scores are preserved without retroactive regrading. Adjacent practice levels now read their own evidence. This does not consolidate all independent review writers or partition every history by tuning.
- Audio metadata reconciles on demand. A revision must be present in the URL for the worker to distinguish it. An unavailable Music Brain now prevents a new arrangement from silently taking a different pitch path. The player can retry.
- Root `music-brain.js`, `practice.js` and `play.js` are authored sources here. Other runtime edits are under `dev/src`. Generated files were produced with the Node builder.

## Checks

Commands from the project root. The browser cases use installed Chrome. The two CJS tests require Playwright on the Node module path and the pixel test also uses pngjs. Run smoke separately. The sandbox’s GPU process failed and Page.enable timed out. With standard desktop permissions, the same smoke test passed all 16 routes including Call & Answer and the reload check.

```sh
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node dev/tests/music_brain_v2.js.txt
node --test dev/tests/brain_start.mjs dev/tests/edit_release.mjs dev/tests/lesson_evidence.mjs dev/tests/sounding_segments.mjs dev/tests/worker_accounting.mjs dev/tests/runtime_safety.mjs dev/tests/corpus_preservation.mjs
node --test dev/tests/jam_handoff.cjs
node --test dev/tests/marker_pixels.cjs
node --test dev/tests/smoke.mjs
node dev/corpus/cli.mjs build --dry-run
python tools/release.py check
```

The source check, 32 Music Brain checks and 22 focused Node tests passed. Empty corpus staging passed the dry run. This gives no live-corpus verdict. The next unverified roadmap work includes live library lint and a physical listening and playing pass.

## Release and separate reproductions

- Release remains blocked. `python tools/release.py check` reports stale hashes for index.html, lenses.js, practice.js, partner.js, play.js and content.json. The label remains `2026-12-06.pc-uke-6`.
- `python dev/tests/tokens_gate.py.txt .` passed with 328/328 distinct hex colors and 19/20 pixel font sizes. The reported 331 did not reproduce. The separate feel map and band moments scripts passed with the current 57 styles.
- Python 3.12 and Playwright 1.56 ran the original browser scripts with a temporary harness pointing to Windows Chrome. The rhythm check expected 90 bpm. The chip showed 92 and the first 48 kHz interval was 31,304 frames, within one sample of 48,000 × 60 / 92. Both assertions failed. The prefetch check passed.
- The Fretboard byte check failed, with 2,469 raw KB against 2,464 allowed on the final build. This is about 5 KB more than the first measurement. No ceilings or assertions were changed.
- Press failed in day and night. The final frames sampled scales of 0.948 and 0.958 against the fixture’s 0.955 ± 0.002. After 400 ms both states were armed while the fixture expected down. The gesture check stopped 12.3 px from a fret line. These interactions still need review.
- The older intercepted Python smoke run reported an unknown script fetch error and printed “call and answer: None”. The separate loopback Node smoke verified the mounted exercise. The final six pixel cases and five Jam cases also passed.

## Build identity

| SHA-256 | Starting tree | Regenerated |
| --- | --- | --- |
| index.html | `4cfb52f0f6e95e57c306ee931bf4e86e9150aaece0d3b5d6d493322bbbbabdd7` | `e61d65e8cf8b992e6d3bf35d3a534566af8dbbb39d75203d76351212f2a9a2b9` |
| sw.js | `21762c731ff4ca3af0fa82d887ab0b5ad3f5526def7cc45df614e892f050723b` | `f07571aaf275c5c928a5930af59661395927c3046ee020560a71091ef0df702d` |
