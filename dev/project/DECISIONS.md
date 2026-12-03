# Interval: decisions

Decisions that bind later work, newest last. A decision is changed by adding a new one that says which it replaces,
not by editing history. Design and product decisions made before 3 December 2026 are the "Standing decisions" in
`dev/README.md` and stay there; this file starts at the move to git.

| ID | Date | Decision | Why | Status |
|---|---|---|---|---|
| ADR-001 | 3 Dec 2026 | The app's own address is primary; the Claude artifact is a mirror. | Microphone, downloads and size limits in the artifact frame. | In force. |
| ADR-002 | 3 Dec 2026 | Private git repository; CI runs on every push. | One-writer rules were manual; nothing checked a change. | In force. |
| ADR-003 | 3 Dec 2026 | Recordings as versioned packs with a manifest. | The old host's ceilings. | **Parked** with WP-002: the ceilings are gone. Recordings stay as plain files in the repo. |
| ADR-004 | 3 Dec 2026 | One owner for saved data, a backup file, a persistence request; no sync, no accounts. | Nothing leaves the device; a file is the only honest second copy. | In force (ADR-011 is how). |
| ADR-005 | 3 Dec 2026 | Keep the custom stack: one built page, late modules, no framework. | It works, it is small, and a rewrite buys nothing a player would notice. | In force. |
| ADR-006 | 3 Dec 2026 | Recorded instruments only; no GPL samples bundled. | Owner's constraint; licence hygiene. | In force. |
| ADR-007 | 3 Dec 2026 | Path tracing is a trial behind `IntervalQuality`, never the default. | Unproven benefit, real cost. | In force (EXP-003). |
| ADR-008 | 3 Dec 2026 | Keep the fixed review ladder; unify the records. | Simple and explainable; two records disagree. | In force (Phase 4). |
| ADR-009 | 3 Dec 2026 | Production is `https://interval.ambugaton5.workers.dev`, a Cloudflare Worker serving static files, deployed from `main` by Workers Builds. A custom domain is deferred. | Free, no DNS changes, Chris's email on `chrismitchell.ca` untouched. | In force. |
| ADR-010 | 3 Dec 2026 | The git repository is the only source. The artifact is published from `main` and never edited directly; nothing is copied back from it. | Two sources drift. | In force. |
| ADR-011 | 3 Dec 2026 | Backup format 1: every `interval.*` key as raw strings; restore **replaces** user keys (no merge); device-only settings travel in the file but are never restored; a restore is staged, applied on the next load before any other script reads storage, keeps a one-step undo, and rolls back if storage fails part-way. A new `interval.*` key must be classified in `dev/tests/store.py.txt` or the test fails. | Merge rules are guesses about meaning; replace plus undo is exact and explainable. Device settings from another machine would make this one worse. | In force. Format changes add an upgrade step and a test. |
| ADR-012 | 3 Dec 2026 | `navigator.storage.persist()` is asked for only when the player presses Back up. | Firefox shows a permission prompt; an unprompted one on first load is rude and usually refused. | In force. Revisit in Phase 2 with install. |
| ADR-013 | 3 Dec 2026 | Project records live in `dev/project/`: `STATE.md`, `ROADMAP.md`, `DECISIONS.md`, one handoff per phase. `dev/README.md` remains the how-it-is-built guide. | One roadmap, one place; `dev/` is already kept off the public site. | In force. |
| ADR-014 | 3 Dec 2026 | A neck drawn for the first time is put at its fit, not animated there. Later fits glide as before. | The arrival flight cost about five seconds of blocked main thread (4x slowed) and showed the player a zoom they never asked for. | In force (`arrive_fitted` gate). |
| ADR-015 | 3 Dec 2026 | First-load byte ceilings rose 13 KB, once, for store v1. | The part that applies a restore must run first, so it cannot load late. | In force; ratchet down when weight is cut. |
| ADR-016 | 3 Dec 2026 | The audit's O-007 (defer Jam's modules to cut cold start) is dropped. | Profile: Jam's block is under a tenth of the blocked time. | In force unless a device profile disagrees. |
| ADR-017 | 3 Dec 2026 | Speed numbers from the test harness rank changes; they are not quoted as device performance. | Software WebGL, governor off, 2 cores. | In force until EXP-001 gives device numbers. |
