# Interval · Local state · 22 December 2026

**The Windows shortcut opens `C:\dev\Interval`.** The installed folder is on `integration/dec18` at `147148f` with local changes. The [release manifest](../../release.json) identifies `2026-12-22.study`. Recreating the commit alone omits Club answers, the second content removal, the heavy-band repair, the Jam link fix, the music corrections and the Practice, Fretboard and search work. The version before this one is in `C:\dev\backups\interval-2026-12-22-before-study`.

Use the [roadmap](ROADMAP.md) for Claude’s brief and musical goals, [Owner’s playing check](PLAYING-CHECK.md) for the next observation and [ADR-112–118](DECISIONS.md) for standing choices. The OneDrive copy holds historical material and separate experiments. Keep its built files out of the desktop app.

## Reconstruction and delivery

| Reference | What it establishes |
|---|---|
| `checkpoint/dec19-pre-content-merge` · `c23c249` | Pre-lesson fallback. The earlier three-tree backup is in `C:\dev\backups\interval-2026-12-19`. The [21 Dec audit](audit/2026-12-21-full-audit.md) records a separate backup made before subsequent changes. |
| `checkpoint/dec21-m0` · `6965fc4` | Warm guitars, Fretboard continuity, Club pocket, launcher and [prepared-bank manifests](../sound-lab/stage1a/manifests/README.md). The local audio packs are separate. |
| `f8b164f` → `d8f4055` → `147148f` | Texas Practice, FS03–06 corrections, lesson disclosure tests, synthetic recall pairs and checkpoint close. The team reports 38 browser suites passing across the run and four retries on the Texas work. |
| `2026-12-21.club-answers` · local | Dry funk with alternating guitar and electric piano, slower blues organ releases and revised timing around the bass. The exposed slow guitar still needs listening. |
| `2026-12-22.expunge` · local | Includes Club answers. [ADR-115 removal record](EXPUNGEMENT_RECONCILIATION.md#second-removal-22-december-2026) covers 24 more readings and 12 Home facts. Retains the formula tables, selected studies, term cards and old destinations through redirects. |
| `2026-12-22.band` · local | Everything above, plus the heavy styles following the written chart, 110 corrections to readings, terms, facts and Jam text, and Jam links that wait for the progression library. Main suite 7/7 and 37 of 38 browser suites on the build, the last one passing alone three times. The installed copy matches that build file for file. |
| `2026-12-22.study` · local | Everything above, plus the five Practice studies with the band inside them, the Library front, both searches, one fingering per grip, Fretboard names, phone paper and 35 placed songs. Main suite 7/7 (557 main tests), 46 of 46 browser suites and 48 layout checks pass on the installed copy. The installed copy matches the tested one file for file, project notes aside. |

**Before further integration**, preserve the full local build with the sources and derived files that reproduce them. Recheck in a clean copy with the required local packs. Keep the desktop origin stable. No new commit, push or deployment by this planning pass.

## Evidence on the desktop

- **Earlier desktop checks.** Source consistency, release fingerprints, publication allowlist, live library lint and corpus dry run passed. Four live advisories remain. The staged preview reported a wide hand span in N08 and two phrasing warnings in N15 and bs07. Corpus preservation passed 5/5 after rerunning with access to the temporary build directory.
- **Software.** This handover reran `node dev/tests/run.mjs` on `2026-12-22.band`. All seven groups passed, including 546 main tests and the separate timing run. Earlier [desktop tests](../sound-lab/stage1a/desktop.test.mjs) passed 8/8. All 144 packed parts matched the reference manifests across 24 key and song combinations.
- **Earlier music audit.** [Score and rig audit](../tools/sound_audit.mjs) found 96 arrangements including 20 archived, 31 factory rigs, 169 progressions and 209 rhythms with no structural issues. Preserve the three treatments of I–IV–V–IV and the straight versus swung sixteenth pair. Structural comparisons leave tone and genre identity open.
- **Passages at the last count.** Of 460 sections, only Texas Shuffle (`easy` and `lift`) and Long V Blues (`opening` and `ride`) expose lesson references. After catalogue hydration, [the resolver](../src/page/band/06-public-api.js) returned the expected song, section, key and tempo for all 144 combinations of four references, twelve keys and 84/114/144 bpm.
- **Library at the last count.** 139 live readings, 160 staged files across domains, 134 examples and 57 retired reading IDs on `2026-12-22.study`. Terms and facts were last counted at 320 and 122. Of [49 song suggestions](../src/library/songs.json), 35 have a reference, one per article.

## Where Claude is building

The [systems map](ROADMAP.md#separate-trials) describes what each experiment could contribute. The release name `2026-12-22.band` refers to a repair in the installed band. The newer Ensemble-based Band system is running separately. A copied `release.json` in a development folder cannot establish what is installed.

| Location on 22 Dec | What exists and what remains open |
|---|---|
| `C:\dev\Interval-band` · `claude/band-dec22` | Working changes over an older base, `d97693c`. `node --test dev/tests/ensemble.mjs` passed 29/29 here. Opus reports 2 of 11 `ensemble_study.cjs` checks failing in both copies. `node dev/ensemble/serve.mjs` serves a local Jam experiment via `?ensemble`. Its Original option reflects that checkout. Compare with the current desktop separately. |
| Same checkout · `dev/ensemble/replay/` | `make.mjs` prepares offline takes, `listen.mjs` compares them with the sketch and `ears.py` scores candidates. `assemble.mjs` explores part selection. The writing checks drew on 133 songs in 4/4. The 40 Band charts already informed repairs. Neither metric establishes musical preference. Keep the local phrase collection private. No new renders or live phrase-soloist verification in this review. |
| `C:\dev\Interval-ensemble` · `claude/ensemble-dec21` | `node dev/ensemble/proof/freeze.mjs --check` matched all 111 files. Keep the surprise comparison sealed. Earlier notes about 12/8 grouping, repeats and continuation bars need reproducing in a development copy. Two approved sound batches and the VIOLET violin study remain outside the app. |
| `C:\dev\interval-lanes\a` and `C:\dev\interval-lanes\b` | Finished. Both are merged into `2026-12-22.study`, with later repairs that the copies lack. Do not bring files back from them. |
| `C:\dev\Interval-playalong` and the OneDrive experiments | The recording and Home trial predates the removals. Check blocked media and crowded Home. Face work resumed on room lighting and fretboard functions. Recheck octave marks, contrast and input. Concurrent GPU work affects timings. Jam Write’s loop and cancellation behaviour needs a fresh check. |

**Where work overlaps.** Band’s older `metal.mjs` predates the [chart fix](../tests/metal_follows_chart.mjs). Practice, Fretboard, Play along and Write can meet in `08-jam-boot.js`, playback and the reader. Preserve cold `lib:` links, the current `readtools.js` progression mode, the 57 redirects and all later changes. Reconcile by behaviour with the active writer. Avoid replacing a newer file with an older copy.

## What still needs evidence

**Playing.** The lesson selects Full band and Short replies in Jam. Quick change uses 84 or 114 bpm. [FS02](../corpus/src/readings/FS02.md#quick-change) gives the call. A simulated response does not measure the physical round trip. Check actual MiniFuse input, bleed, interruptions, later recall and transfer with a guitar before changing latency. Keep take D. No blind test is due.

**Reference and display.** The four musical explanations listed in the [library commitments](ROADMAP.md#library-commitments) are corrected in `2026-12-22.band` and await a player’s eye. FS04, FS05 and FS06 remain available for playing feedback. Check Large charts, touch targets, contrast, print and the snapped window on the PC. The older [audit](audit/2026-12-21-full-audit.md) predates the checkpoint, Texas defaults, lesson repairs, revised desk controls and latest library.

**Verification limits.** No fresh browser matrix, launcher session, physical input, 30-minute load run, listening verdict or Python mirror check in this planning pass. The older stand-alone trust script had failures outside the main suite. Reproduce against the exact candidate before attributing them. [Test instructions](LANES.md) distinguish the browser, bank and mechanical checks.

## Saved song reproduction

Use disposable songs and a separate profile. Open a saved Jam, follow a legacy Library link, decline a switch, then try a preview and Back. Confirm original key, bar, tempo, version and unsaved edits. Pin a second song at the same address, interrupt a save, restart and recover both pins independently. Earlier fault reports are regression cases. Keep the real player profile and recordings untouched.
