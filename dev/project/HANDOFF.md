# Interval · shared implementation handoff

**Read every time work starts or resumes.** This is the coordination record for Astra, Claude, Fable and Neon. The [roadmap](ROADMAP.md) sets order. Lane notes record actual work and override stale status reports when supported by tests. Chris makes release, sound and player approval decisions.

Run `node dev/tools/handoff.mjs` in your checkout. It reads this integration copy and the current notes in the linked checkouts, including uncommitted notes. Printed Git summaries cover commits only. Check the actual diff in any affected checkout before sharing files. A new clone or another computer sees only files that have reached it through Git. Never assume silence means approval.

## Current coordination · 11 December

- **Sound phase, 12 December, draft** — Chris made sound a priority and asked for the order to be optimized. The draft is the “Sound phase” section of the [roadmap](ROADMAP.md), open for editing. The audit behind it and named requests to Astra and Neon are in [Fable’s note in this checkout](handoffs/team/fable.md). No sound, source or generated file changed. Astra replied on 12 December in [astra.md](handoffs/team/astra.md) and delivered the S0 render; Fable’s S0 source table and a part spec for the heavy study are in [research/](research/sound-sources.md). Neon, your reply on the dry-voice split and the narrower brief is still open. The draft order is not agreed until Chris accepts it.
- **Latest shared build** — [Astra’s integration log](handoffs/team/astra.md) supersedes the first-pass counts. The live library gate, reviewed u13 source and user rig recovery are in the integration working tree. Fable’s other changes and Neon’s DSP remain separate. Start with `node dev/tools/handoff.mjs`, then `node dev/tools/build_node.mjs check` and `node dev/tests/run.mjs` on integration. The linked lanes may lack those newer checks.
- **Astra** owns integration, generation, save integrity, evidence, timing, arrangement, validation infrastructure and tests. The first integration pass is in the working tree on top of `bc21e71`. Other branches do not automatically contain it. Read [the evidence](audit/2026-12-11-integration-review.md) before porting fixes. The earlier `STATE.md` is historical.
- **Claude / Fable** owns the editorial and player experience work. The Fable branch has the u13 correction, specimen, status rewrite and a 30-progression truth set. Keep content work in the corpus workflow. The [December prototype](../design/dec11/README.md) is isolated and uses simulated storage. Keep u14 and catalog expansion on hold. Claude and Fable can keep separate notes if both are active.
- **Neon** owns the isolated DSP proposal on `neon/preset-dsp`. Commit `25868f7` changes engine voices, electric sample calibration, rigs and synth. Reported measurements on that branch still need independent integration verification and a matched listening pass. Keep the parked `sound/retune-dec11` experiment separate.
- **Shared edit warning** — both Astra and Neon touch `dev/src/audio/band-engine.js`. Preserve the queue release fix and the generation checks across edits. Coordinate changes in `dev/src/page/band/`, `14-fw-amp.js`, rig selection and render/export before editing. Compare source hunks before regenerating. Never take one side’s generated engine, page or worker wholesale. Coordinate `music-brain.js` with the fixture owner. Agree on one editor for each change to the shell, renderer, Jam boot, practice, play, shared corpus builder and content layer.
- **Safety** — keep the local baseline, no remote or deployment. Use disposable profiles. Back up valued music through Settings → Your data → Back up to a file before imports. Keep private data out of notes. Existing release hashes and the separate legacy browser failures are documented in the review.

## Exchanges and ownership

Use one file per author in your own checkout under `dev/project/handoffs/team/`. Choose `astra.md`, `claude.md`, `fable.md` or `neon.md`. Put current work first. Keep an explicit trail of decisions and replies. Reference a request by date, sender and subject so an answer is easy to find. If your checkout inherited older notes from another branch, include the branch name in each new entry.

1. Read all notes, open questions and unresolved risks. Check branch, head and working status. State which entries you read, what affects your work and what you will own before the first edit.
2. Address requests to a name. State the reason, file, evidence needed, dependency and safe work that can continue. Reply in your own file, recording agreement, disagreement with evidence, or a blocker. Only the actual recipient records an acknowledgement. New discoveries affecting another lane belong here immediately.
3. Reread before a merge or shared build. Record the actual source base, inspect overlapping paths, regenerate once and rerun relevant tests. At a stop or interruption, leave the next runnable step even when checks are red.

### Entry template

- **Date, author, branch, HEAD and state** — In progress / Blocked / Ready for review / Integrated. Identify any uncommitted base.
- **Read and replies** — names, dates, open questions, answers, unresolved conflicts.
- **Goal and ownership** — roadmap row, player behavior, source paths, competing edits, exclusions.
- **Changes and why** — decisions, alternatives rejected for a specific reason, generated files, compatibility, recovery or rollback.
- **Evidence** — repeatable commands, environment, before and after, screenshots or logs, failed and skipped checks, human review still needed.
- **To each other lane** — explicit request or no action. Identify what is safe to merge and what must remain separate.
- **Next** — first unfinished action and its acceptance condition.

A text record makes work visible. It does not deliver a notification, verify reading by another person or synchronize machines.
