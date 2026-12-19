# Gemini Neon · First Play in Jam

Proposed for 18–20 December 2026 · [Roadmap](../ROADMAP.md) · [Measured baseline](../../performance/pc/changes-dec17/README.md) · [Sound decisions](../SOUND_ROADMAP.md#integration-and-listening)

> **Task for Neon.** Find out whether starting Jam with a newly loaded amp repeatedly interrupts audio. Separate the time the browser reports an underrun from the time an output callback actually ran late. Return one reproducible comparison and the smallest next action. Keep the working sound intact. If the timing setup is unavailable, take the isolated DSP tests below.

## Why this is the first choice

The corrected Preview 9 first play showed a **10 ms increase** on the browser counter, first observed 854 ms into the music. Replay showed zero. All 309 attacks had matching lights on each play. Six chord-change windows ran late. A callback lasting 11.7 ms at Play +113 ms came from **another build**. The evidence does not identify a cause, a speaker dropout or a link to the graphics stalls.

This is a good use of Neon's signal-processing experience while Astra repairs saved songs. The deliverable is a diagnosis, including a defensible inconclusive result if necessary. Choose **one** track at a time.

## Before measuring

1. Run `node dev/tools/handoff.mjs`, read the current lanes and [Names and feel](../direction/NAMES.md), check `git status -sb`, worktrees and branch heads. Record In progress in your own `dev/project/handoffs/team/neon.md`. Check for another Neon session. Coordinate with Sound, Cabinet and Playing frames Astra before using the PC.
2. Use a disposable copy of the **current integration app**. The integration HEAD `bc21e71` alone lacks these changes. The Neon checkout at `bc84313` contains experimental processing. Neither is a substitute for the measured app. Use the manifest and frozen folder integration Astra prepares with `node dev/tools/candidate.mjs`. Check page, worker, optics, worklet and selected rig hashes. The desktop reference starts `ee8340d20aa0`. Label any changed build separately. While waiting for the freeze, prepare fixtures or inspect the current integration files read-only.
3. Proposed write scope in your own checkout is `dev/performance/neon-start/` plus your lane note. Keep traces and temporary copies private outside published files. Use the integration harness read-only from its checkout, with `INK_DIR` set to the frozen folder. The freeze omits the PC harness and renderer helpers. Do not change the shared app, builders, test registration, sound banks, presets or generated files. No microphone, live host, private recordings, external transfer or publication.

## Day 1 · Establish the rate

Use [jam_frames.cjs](../../performance/pc/jam_frames.cjs) and [jam.cjs](../../performance/pc/jam.cjs) with Chrome, Playwright, working GPU acceleration and disposable profiles. Match Night, High graphics, Standard audio, 3440 × 1440, 48 kHz, C–F–G–C at 120 bpm for 8.25 seconds. Verify what actually ran. Keep other GPU work and audio renders idle.

For each run set `JAM_FRAMES` to a **fresh** private JSON path. The pair also writes a sibling `.warm.json`. Use different paths for diagnostic traces. From integration run the following in separate passes.

```text
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/jam_frames.cjs --wide --detail --tasks
```

Target **five untraced first/repeat pairs** in fresh profiles. Record exceptions and every failure. The existing harness preloads sounds including `british_crunch` and waits for the neck. Label this a preloaded first Play. In a private harness add a separate first gesture without that preload. Never pool the two. A missing counter is unknown. It cannot count as zero.

## Day 2 · Change one condition

- Compare the same score, quality and rig with first model load versus already attached model. Verify which path actually loaded. Use a modelled control only if you can keep the score and transport fixed. Label differences. The `--standard` flag changes graphics and `--studio` changes audio quality. Neither bypasses the amp.
- Record gesture, attachment, model request and reply, suspend and resume, queue, first output and first light. Relate the audio clock to the monotonic browser clock with output timestamps when available. Mark counter changes as observation intervals. Keep traces separate from outcome runs. The existing trace summary can omit callbacks under 4 ms.
- Inspect [the existing first-start guard](../../src/page/band/06-public-api.js) and [amp attachment](../../src/page/blocks/14-fw-amp.js). Preserve Stop during attachment, cancellation, retries and the fresh empty-context rule. Do not increase buffers, change gain or disable graphics to declare success.

## Day 3 · Hand back a decision

Repeat the distinguishing pair with the order reversed where possible. For each condition give runs affected / total, counter delta, worst callback, median and worst click-to-queue and first light, frame p95 and maximum, late changes, missing or duplicate attacks and Stop outcome. Include device, driver, build hashes, browser, sample rate and commands. Confirm identical queues and 309/309 lights for the reference passage.

**Decision rule.** If the same change tracks the loading path in repeat runs, propose one reversible experiment to Astra. If only the report timing moves, say so. If the result is mixed, give the strongest counterexample and the next measurement. A small clean sample cannot clear R0. Any eventual remedy needs zero interruptions, working Stop, no first-note regression and a sustained physical check.

## Fallback · Component tests without a timing PC

**If this is the main track**, use day 1 to reproduce the baseline, day 2 for rate, bypass and tail comparisons, and day 3 for a caller map and independent test cases. Give priority to failures reachable in Jam or WAV. Return one issue well demonstrated if time is tight.

Use this if the machine is busy, the GPU or counters are unavailable, or the primary comparison is complete. Work from the frozen integration source. Bring only the test text from `git show ce6b8e0:dev/tests/neon_defects.mjs` into that disposable copy under `dev/tests/`. Keep new fixtures in your private scope.

```text
node --test dev/tests/neon_defects.mjs
node --test dev/tests/master_meter.mjs dev/tests/rig_hardware_audio.mjs dev/tests/jam_amp_start.mjs
```

Expect three failures in the first command on the measured source. The existing right-channel meter passes. Check each defect independently at 44.1 and 48 kHz, enabled and bypassed. Require exact bypass output and separate the effect of each change.

| Priority | Test and return |
| --- | --- |
| 1 · Compressor | Record attack and release on a step and a real attack. On the branch fixture, gain after 10 ms should be below 0.35 for a 5 ms attack. Check mix zero, bypass and related bass compression. |
| 2 · DC offset | Measure TubeBoost and ParallaxBass separately. Aim for absolute steady mean below 0.0002 on the fixture. Check bass response, restart and tails. |
| 3 · Stereo filters | Feed a right-only impulse, then identical zeros. Compare sample and block tails, mono and channel swaps. The old patch still drops the right tail in `processPost`. Jam and WAV use separate mono post nodes. Identify an affected caller before calling this an audible defect. |

Return one failing example per issue and any isolated candidate separately. No blanket merge of `ce6b8e0`, `bc84313` or `17a6247`. Before integrating an audible change, Astra checks [PR3 saved music](../SOUND_ROADMAP.md#preset-quality), live and exported sound, recovery and Chris’s matched listening and playing review.

**Last alternative.** If DSP work is already covered, take a read-only [Opus report](../handoffs/team/claude.md) across guitar, high-G ukulele, bass and banjo. Check E03 and E07 instrument prompts and seam captions. Return the smallest case with expected and actual behaviour. Leave corpus, the new genre and scale loops, live input and rendering with their owners.

**Close in your own lane.** List changed files, test commands, failed attempts, remaining risk and a single next step for Astra. Distinguish measured, heard and approved. Send no assets and claim no integration.
