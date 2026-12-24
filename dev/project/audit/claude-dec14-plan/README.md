# Evidence for the 14 December audit, edit and polish plan

These are the measurement scripts and small outputs behind [the plan](../2026-12-14-claude-polish-plan.md). They are read-only probes: none writes into the repository. Large regenerable dumps (the full score JSON, reading text dumps and per-grip chord-book issues) were left out. Rerun a script to regenerate them.

| Folder | What | Rerun from the checkout root |
|---|---|---|
| `content/` | Reading, term, Stand card, “why” and lick scoring; stock phrases; overlap; presumption hits | `node dev/project/audit/claude-dec14-plan/content/score.mjs .` |
| `code/` | Size map, CSS, globals and storage keys, duplicate helpers; logs of `build_node.mjs check` and `run.mjs` | `node dev/project/audit/claude-dec14-plan/code/<script>.mjs` |
| `music/` | Chord book, progressions, licks, terms, facts, fret claims, chord spelling, intervals and enharmonic checks | `node dev/project/audit/claude-dec14-plan/music/<script>.cjs` (`load.cjs` loads the instruments and chord book) |

The scripts were written against the tree at `bc21e71` with uncommitted changes. Paths inside some scripts may need the repo root passed as an argument. Scores are a triage order, not a verdict: read the plan’s calibration note.
