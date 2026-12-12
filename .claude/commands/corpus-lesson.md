Create or edit an Interval **Lesson** or **Reference** reading in Tess Calder's voice for: $ARGUMENTS

Follow these steps:
1. Review `dev/design/TESS_VOICE.md` and `dev/design/READING_TOOLS.md`.
2. If editing an existing reading, fetch it first with `interval_corpus_get` (`node dev/corpus/cli.mjs checkout reading <ID>`). If creating a new reading, scaffold with `interval_corpus_scaffold` (`node dev/corpus/cli.mjs new reading <ID>`).
3. Search related terms and readings (`interval_corpus_search`) so `related:` and inline tools (`[[tool tuner|chords|play|practice|changes|circle ...]]`) point to real routes and exercises.
4. Check every chord grip and interactive figure event (`string:fret=Pitch`) with `interval_theory_voicing`.
5. Run `interval_corpus_validate` (`node dev/corpus/cli.mjs lint`), resolve all errors and Tess-voice warnings, then save and build with `interval_corpus_upsert` / `interval_corpus_build`.
