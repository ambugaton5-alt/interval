# Interval Lane & Merge Governance (`ADR-105`)

**[Claude leads development](ROADMAP.md#ownership).** Claude can work across both areas, choose a different architecture and run reversible local experiments. No proposal review is needed to explore. The two lanes coordinate concurrent edits. A single person can work end to end. Agree who holds shared files and generation in the [handoff](HANDOFF.md) before integration. A directory named `interval-lanes\a` or `b` is a separate copy and confers no ownership.

1. **One integration writer:** Agents never copy files across worktrees into `C:\dev\Interval` directly. Bring changes to the app through a branch from the current `integration/dec18` tip. Reconcile pending desktop changes recorded in [State](STATE.md).
2. **Max 2 concurrent lanes** with disjoint declared paths:
   - **Lane A (Engine & Integration):** `dev/src/audio/`, `dev/src/band/`, `listen-worklet.js`, `partner.js`, `dev/src/page/band/`, `dev/src/folio/opal/`, `dev/tools/`, `dev/tests/`, generated outputs.
   - **Lane B (Surface & Content):** `dev/src/folio/folio.css`, `dev/src/fretboard/`, `dev/src/library/`, `dev/src/page/module/`, `dev/design/`, `dev/corpus/src/`, `dev/project/PURGE_CANDIDATES.md`.
3. **Mechanical merge gates.** These apply when bringing work into the app. During exploration choose checks suited to the question.
   - `node dev/tools/build_node.mjs check`
   - `node dev/tools/publish_manifest.mjs --check`
   - `node tools/release.mjs check`, `node dev/corpus/cli.mjs lint`, `node dev/corpus/cli.mjs build --dry-run`
   - `node dev/tests/run.mjs` (7 groups, including the isolated audio timing run)
   - `node dev/tests/run.mjs --browser` for the affected flows. Run the whole matrix before a milestone. Check the Stage 1A tests separately for prepared audio.
   - `node dev/tests/visual_integrity.cjs` (0 overlaps, 0 pill overflows, 0 nav clips, legend complete, invitation matches bars)
   - `node dev/tests/corpus_preservation.mjs` (when touching corpus)
   - **Quick local check.** During an edit run the build, release and publish manifest checks above plus the affected Node and browser files. For Texas and lesson work use `node --test dev/tests/texas_partner.mjs dev/tests/lesson_tools.mjs`, then `node --test dev/tests/lesson_tools.cjs` and `node --test dev/tests/jam_improv.cjs`. Use disposable profiles. The full browser list also covers reading tools on phones, Mode ruler, icons, the Improvise visual, position study and MiniFuse. Record skips and any retry separately.
   - **Prepared audio.** Run `node --test dev/sound-lab/stage1a/desktop.test.mjs` and, with the local pack present, `node dev/sound-lab/stage1a/check-reference.mjs`. Read the [manifest notes](../sound-lab/stage1a/manifests/README.md) before rebuilding a bank. Use `node dev/sound-lab/stage1a/desktop-check.mjs` for the launcher with prepared stems. Keep recordings and personal data out of Git.
4. **Review budget.** Keep at most one open listening or visual decision across all lanes. The integrator follows the [blind listening milestones](ROADMAP.md#blind-listening-milestones). Use labelled checks internally between milestones. If unsure, retain the reference. The overall ceiling stays at 15 minutes per decision.
5. **Doc cap:** Keep planning in `ROADMAP.md`, `STATE.md`, `DECISIONS.md`, `HANDOFF.md` (≤ 200 lines), and `LANES.md`. Do not add new parallel plan docs.
