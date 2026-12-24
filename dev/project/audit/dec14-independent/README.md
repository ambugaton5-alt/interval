# Interval independent audit

**14 December 2026 · Local integration build `fc5fdd4b6a97b5b0` · Hold release**

**Opening an older Jam pin from Home can erase a newer song edit.** In disposable Chrome, a saved minor ending reverted to major. The revised copy disappeared from Songs, the edit history emptied and the older version survived reload. A separate two-tab test lost a saved beat even though both writes reported success. Protect saved music before asking players to rehearse with valued work.

The second priority is an honest first practice. A new player can get stuck in a self-rated exercise without a microphone. Stopping another exercise without playing a note recorded two failures. A completed round can lose its review silently, and tomorrow's plan can skip a due level. These failures explain how the current automated checks can pass while the full session still falls short.

[Practice and learning](practice.md) · [Songs and playback](music.md) · [Unfinished components](roadmap.md) · [Verification and commands](verification.md) · [Evidence](evidence.json) · [Reproduction script](probe.cjs)

## What the independent review found

A fresh lead reviewer examined Interval without chat history. Two additional readers traced practice and song recovery. We checked old findings against current source, tested two frozen builds and repeated the main failures on both. The [verification record](verification.md) separates Chrome observations, controlled failure injection, source simulations, earlier project measurements and work that still needs a player. The identifiers below refer to sections in the linked reports.

| Priority | Player consequence | Strongest evidence | First action |
| --- | --- | --- | --- |
| Blocker · [M1–M4](music.md) | A pin, version or Undo operation can overwrite later music. Two concurrent saves can report success and lose a beat. | Visible pin and two-tab Chrome reproductions. Additional Undo cases in memory. | Make navigation read-only, check revisions at commit, preserve the target's prior version. |
| Blocker · [M5–M7](music.md) | Unsupported music can pass restore. A split bar can put the wrong chord on a Circle target. Some downloaded drafts lack a restore route. | Chrome comparison, in-memory restore and draft round trip. | Validate all representations before mutation. Give bar and segment distinct addresses. |
| Blocker · [P1–P4](practice.md) | A no-mic set can stall. One attempt can count twice. Stop can grade an interruption. Done can outlive the evidence. | Chrome with synthetic data, including a refused storage write. | Require a feasible response, a completed attempt and one recoverable grade. |
| High · [P5–P9](practice.md) | A due drill can be skipped. A delayed sound or input status can outlive the exercise. Help can reveal the sole correct answer. | Clock, storage, task-generation and mock input probes. | Choose due targets before promotion. Tie playback, permission and grading to the active attempt. |
| High · [M8–M12](music.md) | Odd-metre cues, substituted chords, high bass notes, paired exports and string releases can disagree. | Source and event probes, including an existing test that reproduces stale voice ownership. | Share the performed event plan and protect note ownership through release. |
| High · [Layout and delivery](verification.md) | PC Jam showed 9–10 complete frets. Light Fretboard exceeded the measured limit. Six release hashes were stale. | Clean Chrome contexts, two builds and direct metadata checks. | Verify 12 frets in Play and Write, regain budget headroom, rehearse rollback. |

## What works today

The ordinary Note Finder fits short screens and resumes after a reveal. Home and Practice share a plan and initial tempo. The main Circle keep-as-new and recovery tests pass. Existing bar checks correctly refuse unsupported array cells. With form supplied, harmony analysis read all 30 test progressions correctly. A fresh offline install reopened Note Finder and distinguished cached from unavailable audio. Keep these controls while extending them to the failure cases.

The later copy passed both builders twice, all six default suites and six Tess browser tests. On the earlier copy 15 of 16 browser groups passed together. The last group passed separately after Chrome's GPU process exited. The older trust script still reports five failures and then crashes. No listening, handset or player approval is claimed.

## Recommended sequence

1. **Preserve work.** Add regression cases for pin, version, stale Undo, failed draft recovery, concurrent beat saves, unsupported import and split targets. Verify both songs in a fresh profile after restart.
2. **Complete the first session.** Make every proposed no-mic row finishable. Separate assistance and interruption from verified recall. Recover one attempt across a failure. Prove next-day retrieval with real controls.
3. **Unify musical behavior.** Resolve actual segments, pitches, held voices and releases once. Compare sound, chart, lesson, Partner and export. Keep unsupported third changes blocked until the entire edit and restore cycle supports them.
4. **Prove the intended experience.** Review B03 and the ukulele path, exercise keyboard and assistive use, and verify twelve complete PC frets. Keep proposed menu and sound changes separate from playback defaults until their evidence is ready.
5. **Rehearse release.** Recover a clean candidate and rollback, upgrade a populated offline profile, and run a sustained combined session on the actual hardware. Obtain separate player, sound and distribution decisions.

## Coverage of the existing work register

| Register | Where to use this audit |
| --- | --- |
| A1–A6 · candidate, data, monitor, offline and ownership | [Build and offline evidence](verification.md), [state and export](music.md) |
| B1–B7 · first visit, teaching, assessment, input, returns and search | [Practice findings](practice.md), [five places](roadmap.md) |
| C1–C10 · controls, icons, layout, accessibility, tracks and settings | [Layout measurements](verification.md), [interaction review](roadmap.md) |
| D1–D8 · Jam, performed music, teaching, instruments and corpus | [Song and playback cases](music.md), [milestones 2–4](roadmap.md) |
| E1–E8 · cost, audio, privacy, platforms, research and release | [Checks and limits](verification.md), [remaining trials](roadmap.md) |

This review covers the current implementation and planned work through milestone 5, including the library, music engine, physical rendering, platform work and deferred experiments. It is a risk-based review. The complete player sessions, every lesson and tuning, sustained hardware behavior, previous-version upgrade matrix and rights decisions remain outside the demonstrated results. Only the audit files and team record changed for this review. No app fixes, release, commit or deployment were made.
