Validate all staged Interval corpus edits in `dev/corpus/src/`, compile them into Interval's layers and JSON artifacts, and verify deterministic bundle parity:

1. Run `node dev/corpus/cli.mjs lint` (or `interval_corpus_build` with `dryRun: true`) and report any Tess voice, fret/pitch playability, or broken-route diagnostics.
2. Fix any reported errors in `dev/corpus/src/`.
3. Run `node dev/corpus/cli.mjs build` and `node dev/tools/build_node.mjs check` to confirm `ALL ARTIFACTS MATCH SOURCES (PASS)`.
