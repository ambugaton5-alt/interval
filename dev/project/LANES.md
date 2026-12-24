# Interval Lane & Merge Governance (`ADR-105`)

1. **One integration writer:** Agents never copy files across worktrees into `C:\dev\Interval` directly. All changes happen on a branch from the current `integration/dec18` tip.
2. **Max 2 concurrent lanes** with disjoint declared paths:
   - **Lane A (Engine & Integration):** `dev/src/audio/`, `dev/src/band/`, `listen-worklet.js`, `partner.js`, `dev/src/page/band/`, `dev/src/folio/opal/`, `dev/tools/`, `dev/tests/`, generated outputs.
   - **Lane B (Surface & Content):** `dev/src/folio/folio.css`, `dev/src/fretboard/`, `dev/src/library/`, `dev/src/page/module/`, `dev/design/`, `dev/corpus/src/`, `dev/project/PURGE_CANDIDATES.md`.
3. **Mechanical merge gates (must all pass before merge):**
   - `node dev/tools/build_node.mjs check`
   - `node dev/tools/publish_manifest.mjs --check`
   - `node tools/release.mjs check`, `node dev/corpus/cli.mjs lint`, `node dev/corpus/cli.mjs build --dry-run`
   - `node dev/tests/run.mjs` (7 groups, including the isolated audio timing run)
   - `node dev/tests/run.mjs --browser` for the affected flows. Run the whole matrix before a milestone. Check the Stage 1A tests separately for prepared audio.
   - `node dev/tests/visual_integrity.cjs` (0 overlaps, 0 pill overflows, 0 nav clips, legend complete, invitation matches bars)
   - `node dev/tests/corpus_preservation.mjs` (when touching corpus)
4. **Review budget.** Keep at most one open listening or visual decision across all lanes. The integrator follows the [blind listening milestones](ROADMAP.md#blind-listening-milestones). Use labelled checks internally between milestones. If unsure, retain the reference. The overall ceiling stays at 15 minutes per decision.
5. **Doc cap:** Keep planning in `ROADMAP.md`, `STATE.md`, `DECISIONS.md`, `HANDOFF.md` (≤ 200 lines), and `LANES.md`. Do not add new parallel plan docs.
