Co-author or revise an interactive Interval **Behind the Song** harmonic study (`BTS-*`, `kind: song`) for: $ARGUMENTS

Follow these steps strictly:
1. Read `dev/design/TESS_VOICE.md` and inspect `BTS-CREEP` (`interval_corpus_get` with `domain: "reading", id: "BTS-CREEP"` or `node dev/corpus/cli.mjs show reading BTS-CREEP`) to match the multi-chapter analytical reduction architecture.
2. Search related readings, terms, and Jam progressions (`interval_corpus_search`) so `related:`, `tools:`, and terminology connect cleanly to existing Interval concepts.
3. Verify **every** guitar voicing, compact 3-string triad seed, transposed grip, and ukulele transfer voicing using `interval_theory_voicing` (or `node dev/corpus/cli.mjs voicing`) before writing any `contacts` or `grips`.
4. Include:
   - Opening sound-first `[[tool play ...]]` study arrangement
   - `iv-video` official YouTube privacy-enhanced reference block with timestamped `checkpoints` (when an official upload ID is verified)
   - The `> **Teaching reduction notice:** ...` quote block (analytical harmonic reduction & original Interval study arrangements only — never full tab, score, or lyrics)
   - Progressive chapters (`## 1. ... {#ch1-...}`) combining `iv-lab` (`exact: true`), `[[tool chords ...]]`, `[[tool practice ...]]`, and `[[checkpoint ...]]` listening prompts, ending with transposition / multi-instrument transfer.
5. Validate with `interval_corpus_validate` (zero voice, fret/pitch, or route errors), stage with `interval_corpus_upsert`, and compile with `interval_corpus_build`.
