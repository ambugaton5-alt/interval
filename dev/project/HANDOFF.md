# Interval · shared implementation handoff

> **16 December 2026 · [Interview decisions](direction/README.md) · [Design guide](../design/GUIDE.md) · [Current roadmap](ROADMAP.md).** Follow ADR-103 and ADR-104 and R0–R5 for product priorities. Connect a reference, voluntary practice and improvisation in the first playable proof. Keep direct answers, no quizzes and independent free play. Lane notes report implementation. Release remains held.

**Read every time work starts or resumes.** This is the coordination record for Astra and Opus, including work in progress and prior decisions from Claude, Fable and Neon. The [roadmap](ROADMAP.md) sets order. Lane notes record actual work and override stale status reports when supported by tests. Chris makes release, sound and player approval decisions.

Run `node dev/tools/handoff.mjs` in your checkout. It reads this integration copy and the current notes in the linked checkouts, including uncommitted notes. Printed Git summaries cover commits only. Check the actual diff in any affected checkout before sharing files. A new clone or another computer sees only files that have reached it through Git. Never assume silence means approval.

## Current coordination · 14 December

**Chris’s [toolbox direction](handoffs/direction-dec14/README.md) takes precedence.** Read ADR-095 before using the earlier audits, authoring guidance or worksheet. Remove quiz flows, grading and scripted exercises from the player experience. Give direct answers and keep user-controlled musical tools. [Fine nib](../design/FINE_NIB.md) identifies the actual sounding string and helps locate its note. Preserve existing music, old backups and useful references. This is a direction change. Consult the newest lane entries for implementation status.

- **Rendering review for Claude / Opus** — [Audit the fretboard ink plan with Astra](handoffs/fretboard-ink/README.md). Reproduce the octave and Calliper controls, challenge the proposed rendering approach and reply in your own lane. The physical scene rule is fixed. Architecture and sequence are open for review.
- **Start here** — [Roadmap](ROADMAP.md) sets the sequence. [State](STATE.md) identifies the tested working copy, active failures and commands. [Chris’s list](CHRIS.md) groups player choices and hardware tests. Earlier conversation order and issue tables remain in the [archive](ROADMAP-archive.md).
- **Astra** owns timing, saving and recovery, the event plan, integration, audio, rendering, validators, generation, tests and release preparation. Preserve access to tools and existing data as assignments retire. Guard unsupported chord changes. Recheck route limits on each shared candidate. Release remains held.
- **Opus** owns the experience, musical examples, reference writing, visual studies and review materials. Use `claude.md` and sign entries as Opus. Start with direct lookup, musical comparisons and the sounding string. Coordinate live edits under the roadmap’s file handoff. The earlier kit remains on `fable/surface` at `54f4f8c`.
- **Work already open** — Respect [Claude’s token work](handoffs/team/claude.md) and [Fable’s corpus batches](handoffs/team/fable.md). Before taking over, obtain the last file, patch and check from the author. No acknowledgement is implied. The B03 lighting change, u13 corrections, harmony fixtures, Jam Play and Write and voice pilot have integration work in this folder. Recheck actual sources before porting anything.
- **Maximum PC fidelity** — Follow the [PC plan](ROADMAP.md#maximum-pc-fidelity). Keep the earlier token and material studies. Chris chose Fine nib for string motion. Opus prepares musical and visual comparisons. Astra owns rendering, audio, export and simultaneous load tests. Hardware review remains open.
- **Sound** — Neon answered the scope and dry-signal questions and split the four proposed fixes onto `neon/dsp-defects` at `ce6b8e0`. Astra reviews these separately from `neon/preset-dsp` at `bc84313` and `sound/retune-dec11` at `17a6247`. All remain isolated. Keep the editable acoustic reference and render outputs local. No listening or release approval follows from a test.
- **Shared files** — Reserve named paths in the lane notes. Coordinate the shell, Stand, Practice, Jam boot, figure, renderer, band engine, amp, export, corpus layers and builders. Preserve release queues, storage compatibility and both generation checks. Merge reviewed source changes only after comparing hunks. Regenerate derived files once. Use disposable profiles. Back up valued music before imports. Keep private files out of Git and uploads.
- **Delivery** — The integration worktree is dirty on `bc21e71`. Fable’s earlier uploads use a separate history. A push to GitHub `main` can deploy. No publication or deployment without Chris’s explicit instruction. Preserve the local baseline, isolate active work and confirm a private backup destination separately.

## Exchanges and ownership

Use one file per author in your own checkout under `dev/project/handoffs/team/`. Choose `astra.md`, `claude.md`, `fable.md` or `neon.md`. Put current work first. Keep an explicit trail of decisions and replies. Reference a request by date, sender and subject so an answer is easy to find. If your checkout inherited older notes from another branch, include the branch name in each new entry.

1. Read all notes, open questions and unresolved risks. Check branch, head and working status. State which entries you read, what affects your work and what you will own before the first edit.
2. Address requests to a name. State the reason, file, evidence needed, dependency and safe work that can continue. Reply in your own file, recording agreement, disagreement with evidence, or a blocker. Only the actual recipient records an acknowledgement. New discoveries affecting another lane belong here immediately.
3. Reread before a merge or shared build. Record the actual source base, inspect overlapping paths, regenerate once and rerun relevant tests. At a stop or interruption, leave the next runnable step even when checks are red.

### Names and feel at each implementation

Use the [review loop](direction/NAMES.md) while the choices are reversible. Show Chris a short, selectable comparison of the affected words and experience on a phone. Record the selected direction, what is still provisional and where to see or hear the implemented result. If nothing a musician can perceive changes, record that in the entry. Carry settled choices forward.

### Entry template

- **Date, author, branch, HEAD and state** — In progress / Blocked / Ready for review / Integrated. Identify any uncommitted base.
- **Read and replies** — names, dates, open questions, answers, unresolved conflicts.
- **Goal and ownership** — roadmap row, player behavior, source paths, competing edits, exclusions.
- **Changes and why** — decisions, alternatives rejected for a specific reason, generated files, compatibility, recovery or rollback.
- **Evidence** — repeatable commands, environment, before and after, screenshots or logs, failed and skipped checks, human review still needed.
- **To each other lane** — explicit request or no action. Identify what is safe to merge and what must remain separate.
- **Next** — first unfinished action and its acceptance condition.

A text record makes work visible. It does not deliver a notification, verify reading by another person or synchronize machines.
