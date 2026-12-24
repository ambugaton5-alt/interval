# What happened to the earlier findings

[Crosswalk of 141 records](ledger.json) · [Current source observations](source.json)

The [39 actions](../../dec14-roadmap/actions.psv) retain their A through E identifiers. The [Claude plan](../../2026-12-14-claude-polish-plan.md) adds 86 numbered work and decision rows plus eight MU-E corrections. Eight F16 labels identify formerly unnumbered topics in the [fretboard report](../../fretboard-dec16/index.html). A bare D number refers to the action register. For example D4 is about editing bars. K6 records the separate voice decision.

A resolved label applies to the named observation and its evidence. It can mean that Owner answered a question, that a source description changed, or that a specific failing test now passes. It does not certify the whole acceptance plan. Duplicate points to the controlling row. Superseded means a later decision took precedence. Unverified includes partial evidence. Reproduced marks a current observation even when its impact remains uncertain.

## Earlier and overlapping reviews

- The [11 December integration review](../../2026-12-11-integration-review.md) and [12 December checkpoint](../../2026-12-12-app-review.md) concern different builds. See A1–A4, E8 and RL6. Their release decisions do not carry forward.
- The [Opus open requests](../../2026-12-12-opus-whole-app-audit.md) feed NV5, CO6, PF1, PF2 and C6. The current neck attaches and removes the same redrawState listener. That addresses the named listener without proving a flat memory profile. The [two fresh navigation tests](routing.log) passed. No full accessibility or native input claim follows.
- The [12 December comparison](../../2026-12-12-claude-review.md) overlaps B1, B6, C7, D5 and UX1. Its phone teaching examples predate the removal of quiz flows. The [14 December reconciliation](../../dec14-roadmap/polish.md) already withdrew the universal empty-area threshold and the fresh-profile barre reorder. Use visible music and reachable actions to judge space.
- The historical [implementation](../../dec14-roadmap/implementation.md), [returns](../../dec14-roadmap/returns.md) and [next-phase](../../dec14-roadmap/next-phase.md) records explain changes between audits. Current evidence takes priority. Individual archival comments outside the two numbered registers have not all been rerun.

## Additional musical claims

Two wording problems remain outside the eight numbered corrections. In the frozen [progression records](source.json), andalusian describes four descending steps for four chords. There are three moves between them. The altered entry promises every tension on V while the symbol specifies a raised ninth. A symbol alone cannot establish which optional pitches a performance adds. Check the wording alongside the sounding notes before editing. The blues12, autumn and lydianvamp explanations have been revised since the plan. The two Phrygian-dominant examples with a lowered third chord still merit a musician’s check. Distinguish a borrowed chord from a wrong key.

The selected snapshots were read from candidate ff167e785f0d. Run `node source.cjs FROZEN_SITE` in a copy of this folder to reproduce the source inventory. The navigation command is `node --test --test-name-pattern="keyless|Home alias" dev/tests/navigation.cjs` from that site with Chrome and Playwright available. Evidence paths in the ledger start at the parent report folder. No application, rendering or release files were changed.
