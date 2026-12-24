Create or edit an Interval **Exercise- & Internalization-First** reading (`FS*` or tool-backed lesson) for: $ARGUMENTS

Follow these steps strictly:
1. Read `dev/project/handoffs/fretscience-aug-content-charter.md`, `dev/design/TESS_VOICE.md`, and `dev/design/READING_TOOLS.md`.
2. **Never work on the shelved `conv10-claude-content-outline.md` (`u14`–`u33` or 17-song) backlog** unless Owner explicitly asks for an item by ID.
3. Follow the mandatory **4-part structure (60–70% action, ≤ 30% concept)**:
   - Visual & sonic spark on a live tool (`iv-lab`, `lens`, `[[tool sliderule ...]]`, `[[tool chords ...]]`, or `[[tool play ...]]`).
   - 2–3 progressive micro-exercises stepping from visual guide → No-Clock Wait Mode → blank-neck / ear-only recall (`[[tool practice ...]]`, `[[tool changes ...]]`, `[[tool play ...]]`).
   - At least one variable/combinatorial transfer task (change key, string set, register, or rhythm).
   - Hook into a preset practice/review routine (`[[tool routine id=...]]`).
4. Write in Tess Calder’s warm, curious, genuinely enthusiastic voice — **exclamation marks (`!`) are welcome in moderation when a musical payoff earns one** (never stacked `!!`, never hollow hype or banned AI clichés).
5. Pass the **5-Question Anti-Slop & Real-Insight Vetting Gate** before staging: (a) concrete visual/sonic insight in the first 30 seconds; (b) constrained, falsifiable exercises with exact strings/frets or degrees, failure fix, and internalization test; (c) spoken guitarist prose (no *"It's not just X, it's Y"*, no *"Stop X-ing, start Y-ing"*, no LLM filler words like `effortless`/`demystify`/`transformative`, ≤ 6 em-dashes); (d) enthusiasm earned by the music; (e) zero prose repeating what the live tool already shows.
6. Verify every chord grip and `iv-lab` `contacts` entry with `node dev/corpus/cli.mjs voicing <tuning> <spec>` before staging.
7. Run `node dev/corpus/cli.mjs lint`, resolve all errors and warnings, stage in `dev/corpus/src/`, and compile with `node dev/corpus/cli.mjs build`.
