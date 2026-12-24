# Interval · Integrated polish plan

14 December 2026 · [Roadmap](../../ROADMAP.md) · [Compare first views](screen-review/index.html) · [Original register](actions.psv) · [Claude’s detailed plan](../2026-12-14-claude-polish-plan.md)

**Keep release on hold.** [Session checks](session.md) passed for Circle recovery, keyboard handling and bass shapes. The [responsive checks](responsive/README.md) passed for the opening Jam chart and the first set of controls. Reload during graphics compilation remains open. Next review the [desktop proposals](responsive/index.html) and rehearse F → Fm across the app.

This is the working edition of the 14 December polish plan. It combines the 80 proposals with the existing 39 actions. A1–E8 refer to the [14 December register](actions.psv). The two-letter IDs refer to Claude’s plan. Keep the separate [player decisions](../../PLAYING-CHECK.md) distinct, especially where both lists use D numbers. The [decisions in ADR-094](../../DECISIONS.md) supersede the unanswered questions in the attachment. The [previous implementation](implementation.md) and [return checks](returns.md) supply the baseline.

## Work order

| Order | Owner and task | Evidence needed to finish |
|---|---|---|
| 1 · Cold recovery | Astra, A3 / E5 / PF5. The ordinary Circle → Jam → Keep → Write → Undo test passed in 5.22 s. Keep testing reload while the driver links. | [Recovery timings](session.md) include the first script, input, frame gaps and audio output. Preserve the 20-second action limit and both songs. Keep competing writes and interrupted saves open. |
| 2 · Current faults | Astra, NV5 and MU1. The missing-key and generated bass fixes passed on the combined build. | Keep [keyboard](../../../tests/navigation.cjs) and [bass](../../../tests/bass_intervals.mjs) coverage in the suites. Check handedness, physical reach and shortcut scope with players. |
| 3 · First views | Astra, PC1 / UI4. [All four bars fit](responsive/index.html#side/play/study) at 808 × 325 and 320 × 600. The first-view suite covers 15 sizes and display scales. | Owner and Opus review [PC2](responsive/index.html#laptop/read/study) before changing desktop layout. Compare the full lesson figure and the narrower Jam neck on laptop, desktop and ultrawide. Preserve scale overrides. |
| 4 · Controls | Astra, C1–C5. [Twelve checks](../../../tests/responsive.cjs) passed for activation, focus, cancellation, retry, Undo, Terms, Shapes and rotation. Stop survives a beat change mid-press. | Review [11 Folio states in three themes](responsive/index.html#controls). Check announcements with a screen reader, reach with an instrument and the software keyboard on a phone. Extend coverage to remaining actions. |
| 5 · Rehearsal | Astra and Opus use the [same musical passage](../../ROADMAP.md#one-idea-through-the-whole-app). Owner judges the physical result. | Play F → Fm, hear A fall to A♭, find it without a hint and transpose tomorrow. Include interruption, backup recovery and rollback. Close E8 from the selected release scope only. |

Keep the five destinations, Home, the physical neck, the shared clock, Folio and the no-microphone path. Start and Resume must still lead to the same daily set. Keep the guard against losing a third change in a bar until the song model supports a full round trip.

## What the recheck changed

| Claim or proposal | Decision from the working copy |
|---|---|
| The build is broken and the return journey is unproven. | Assembly and live lint pass on page `779b2583904d67ca`. [B6, B7, C9 and C10](returns.md) have 31 passing browser checks. Keep physical Back, interrupted previews and simultaneous edits open. |
| Library starts a new guitarist on a barre exercise. | Retire the proposed reorder. At 412 × 749, the first links in four fresh profiles were B00, u00, bs00 and bj00. The barre lesson appeared second on guitar. Check Continue after progress separately. |
| All five earlier routing issues need fixing. | The [navigation test](../../../tests/navigation.cjs) and a fresh probe return a malformed `#/library/%` to Home. Slash opens global Find on the shelf. Decide its scope and retain Ctrl/Cmd K. Both handlers now ignore a keyless event. Reproduce the short-lived receipt and inverted-string arrows independently. |
| Browser exports always claim success and listening level changes the exported song. | The [download](../../../tests/download_status.mjs), [mix](../../../tests/loudness.mjs) and recovery checks already distinguish these cases. Test each remaining export and device. Keep the native picker, interruption and real listening checks open. |
| All eight music errors are text edits. | Claude owns authored changes. MU-E1 was generated. The [rechecked bass shapes](session.md) now name the 9th, 11th and 12th correctly. The C6 error was in the arpeggio. The previous audit incorrectly listed a C6 sixth double stop. The generator offers a tenth and a fifth there. C11 now reaches F. |
| A quarter of unused screen area is a failure. | Drop that threshold. A clear reading column needs margins. Compare the number of visible bars, reach of Play, readability, required scrolling and whether the player can see a prompt and act on it together. |

## Screen decisions

[Compare Jam and B03 proposals](responsive/index.html) · [Fourth bar before and after](responsive/index.html#side/play/study) · [Original first views](screen-review/index.html) · [Original measurements](screen-review/results.json)

| Browser area and display scale | App zoom | Layout in CSS px | Jam neck width | Standard / High requested density |
|---|---:|---:|---:|---:|
| 1366 × 768 at 100% | 1 | 1366 × 768 | 886 | 1 / 2 |
| 1720 × 720 at 100% | 1 | 1720 × 720 | 1164 | 1 / 2 |
| 3440 × 1440 at 100% | 2 | 1720 × 720 | 1164 | 1 / 1.5 |
| 3440 × 1262 at 100% | 1.75 | 1966 × 721 | 1164 | 1 / 1.5 |
| 2752 × 1152 at 125% | 1.5 | 1835 × 768 | 1164 | 1 / 1.5 |
| 2560 × 1440 at 150% | 1.5 | 1707 × 960 | 1504 | 0.889 / 1.333 |
| 3840 × 2160 at 100% | 2.25 | 1707 × 960 | 1504 | 0.889 / 1.333 |

**What to review.** The [B03 proposal](responsive/index.html#laptop/read/study) brings the entire figure into view beside the question at laptop and ultrawide sizes. The [Write proposal](responsive/index.html#wide/write/study) puts chord choices beside the neck and reduces its visible width. Compare both with Owner before adoption. Later, group Resume with today’s set on Home and keep the neck and answers together in Practice. Move Fretboard scale tools only if the extra width improves note selection.

**What to measure separately.** The figures above come from Chrome with WebGL off. Density is the quality function’s requested ratio before the area cap. The 4K measurements justify a native-resolution trial. Check actual canvas pixels, hit coordinates, memory and frame time on both monitors first. The current scale block already derives short desktop mode from layout height. A 721-pixel desktop and a 325-pixel landscape phone need different arrangements.

## Where Claude’s proposals fit

| Proposals | Existing work and disposition |
|---|---|
| PC1, UI4, PC2, PC5, PC8 | C7 / E5. Use the new screen suite. Keep the scale shim through mockup review. Compare actual pointer hits, zoom overrides, monitor changes and two Chrome versions before replacing it. |
| PC3, PC4, PC6, PC9, PF4, PF5, PF6 | [Maximum PC fidelity](../../ROADMAP.md#maximum-pc-fidelity), E1–E3. Profile cold linking before increasing resolution. Measure p95 at the actual refresh rate, simulate step-down and recovery at 60 and 144 Hz, and rehearse 30 minutes with zero audio dropouts. Preserve manual choices. Hardware counts alone cannot justify automatic upgrades. |
| PC7, NV1, NV2, NV3, NV4, NV5, NV6 | B5–B7 / C1–C3. Preserve Find spelling, query and ear-only tuning. Check extra symptom queries, legible place names, keyboard conflicts and reduced motion. Record Back, Escape and native Back from pins, deep links and nested tools. Avoid forcing a title into an already crowded bar. |
| UI1, UI2, UI3, UI5, IC1–IC4, CO8, VD3–VD5 | B2 / C1–C8. Distinguish the leading action from examples. Preserve the B03 reveal. Compare icons, names, stroke, state and non-colour cues at actual size. Include screen reader, forced colours, 200% browser zoom, 150% app text, both themes and the software keyboard. |
| CO1, CO10, CO11 | A1 / E5. Use the manual Node checks and retain Python parity. Port remaining checks with a deliberately broken fixture. Keep one entry point here. Keep historical decisions and active handoffs available. |
| CO4, CO5, CO6, CO7, PF3 | A6 / D1–D4. Name a single writer per field and trace actual writes. First verify MIDI 0–127, enharmonics, tuning overrides and explicit time units. Compare retained listeners, nodes and timers after 20 remounts and 50 route changes. Raw listener counts cannot establish a leak. |
| CO2, CO3, CO9, VD1, VD2 | Defer broad renaming, moves, theme collapse and deletion. Make one change behind behaviour tests and both builders. Verify native and dynamic consumers first. Renamed identifiers change the syntax tree. Require equivalent behaviour and an explained output diff. |
| MU1–MU6, CT1–CT15 | D5–D8. Keep the content boundary below. Convert independent musical checks into fixtures with known wrong cases. Distinguish full grips, omissions, bass lines and shell voicings. Require a player for reach, re-entrant strings, capo and handedness. |
| PF1, PF2, RL1–RL7 | A2–A5 / B5 / E2 / E4 / E6. Exercise old, corrupt and future backups, stale tabs, private input, device loss, requested versus completed exports and offline readiness. Measure transferred bytes and retained PCM before changing cache policy. Keep a complete usable pack through interrupted upgrades. Refresh release hashes only for an approved candidate. |
| VD6, UX1–UX5 | C8 / E7–E8. Follow the [current renderer plan](../../../design/INTERVAL_RENDERING_PLAN.md). Compare the same cue, symbol, action, spelling and return across all five places. Include a seated PC session, beginner, teacher, experienced player and assistive-technology user. |

## Content boundary

Claude owns the [current edits](../../../corpus/polish/patches/content1-review.md), additions, sources, merges and redirects. The same lesson keeps one title across instruments, with its chords in the summary. Ukulele comes first for expansion. Keep voice strength B, UK spelling and the project’s use of “practice”. There is no lesson word limit. Treat counts as reading prompts. The dry run still reports three obsolete length warnings. Removing that advisory belongs with the voice rules.

Engineering owns generated labels, instrument-aware diagrams, actual playback, link preservation and checks for silent data loss. Verify that redirects retain saved progress and deep links before retiring IDs. Keep an editorial correction to a progression distinct from changing Jam’s supported modes. The u13 teaching gap and historical claims need separate review.

## Evidence and repeatability

**Local verification.** Page `34f67800bc23ee41` passed all six Node suites and 15 browser suites, including all 16 viewport tests. [Session evidence](session.md) records the content and graphics versions. The [gallery](screen-review/index.html) still uses page `9fa3b53e98577920`. Its 90 views matched the layout and control measurements on `779b2583904d67ca`. The [earlier 13/14 result](returns.md#circle-recovery-still-needs-a-timing-fix) predates both the new suite and the fix. Hardware approval and deployment remain open.

Run from the checkout root with the project’s Node, Chrome, Playwright and pinned esbuild available. Give the capture command an empty folder. It produces a local comparison viewer, the JSON and 90 first-view JPEGs.

```sh
node dev/tools/build_node.mjs check
node dev/corpus/cli.mjs lint --live
node dev/tests/run.mjs
node --test dev/tests/viewports.cjs
node dev/tests/viewports.cjs --capture ./screen-check
node --test --test-name-pattern=recover dev/tests/jam_handoff.cjs
```

The [viewport suite](../../../tests/viewports.cjs) is part of the browser runner. It checks zoom against fixed expectations, the effective pixel ratio, the five navigation targets, scrolling, overflow, visible neck bounds and Jam controls. It deliberately breaks CSS zoom, detects the fault, restores Auto and clicks Home at physical browser coordinates. The captures use a disposable session per size, light theme and reduced motion. A control counts when its bounds fit and the centre can be hit. Physical display scaling, real keyboard obstruction and graphics performance remain open.

The [manual quick and full workflows](../../../../.github/workflows/ci.yml) now run Node assembly, live lint and the six Node suites before release checks. Keep the current push budget. CI already pins esbuild 0.25.12. A lockfile alone cannot supply a missing offline binary. Prove a clean build from locally available, verified dependencies before claiming offline reproducibility.

**A1 · Repeat the check on the actual copy.** The [snapshot tool](../../../tools/candidate.mjs) previously wrote a JSON manifest at the root after verifying the worker. A subsequent build included that file in the offline shell. New copies put the manifest and source diff in `dev/candidate.json` and `dev/authored.diff`, then repeat assembly and parity checks. The integrated page `9fa3b53e98577920` passed a 1,085-file freeze without regeneration, a fresh check from inside the copy, live lint and all six Node suites. The local server returned 404 for both files at the old and new paths. Earlier copies retain their original layout.

### Regression checks

- **NV5.** In a disposable Home session, send `document.body.dispatchEvent(new Event('keydown', {bubbles:true}))`. Capture page errors. Then exercise Slash in Library, Ctrl/Cmd K, Escape and normal text entry. Include the missing-key case in both handlers and verify that the input field keeps its typed character.
- **MU-E1.** In Chord book on standard four-string bass, compare C, Csus2, Csus4, C5, C6, Cdim7 and C11 with their sounded notes. Expect C11 at MIDI 36, 43, 46, 53. Keep the playable reduced rows and check every stated omission.
