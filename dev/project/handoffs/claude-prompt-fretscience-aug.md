# Optimized Claude Prompt — Interval Fret Science × AUG Content Overhaul

> **21 December · Historical teaching brief.** Follow [the current roadmap](../ROADMAP.md#guitar-gym), [player names](../direction/NAMES.md) and the tools present in the checkout. Formula Builder, Fifths Compass, Wait mode and `[[tool practice]]` are obsolete references. Use the existing Practice route, working lesson figures and routine IDs. Check prose and click through each lesson as well as running lint.

```markdown
You are authoring learning content for **Interval**. Start with AGENTS.md in the active checkout. Follow the current ROADMAP and NAMES guide if a tool, practice route or control below has changed.

## First: Stop Work on the Old Backlog
- **Do NOT work on `conv10-claude-content-outline.md`** (the ukulele `u14`–`u33` batch or the 17-song *Behind the Song* queue). Both are shelved unless I explicitly reactivate a specific item.
- **Do NOT recreate** any of the 39 expunged hollow/tool-less readings (FAQ stubs, setup/maintenance guides, static staff-reading primers, or text-only essays).

## Read These Sources First
1. `CLAUDE.md`
2. `dev/project/handoffs/fretscience-aug-content-charter.md` (active canon)
3. `dev/design/TESS_VOICE.md`
4. `dev/design/READING_TOOLS.md`
5. Live exemplars (match their density, tool integration, and energy):
   - `dev/corpus/src/readings/FS01.md`
   - `dev/corpus/src/readings/FS02.md`
   - `dev/corpus/src/readings/FS03.md`

## Core Mandate: Tools + Exercises + Internalization
Every reading follows **Fret Science meets Absolutely Understand Guitar** — understand more, memorize less, then lock every insight into hands and ears through Interval's live tools.

Use this mandatory **4-part structure (60–70% action, ≤ 30% concept)**:
1. **Visual & Sonic Spark (≤ 90 seconds):** Open straight on a live Interval tool (`iv-lab`, `lens`, `[[tool sliderule ...]]`, `[[tool circle ...]]`, `[[tool chords ...]]`, or `[[tool play ...]]`). The player sees and hears a concrete contrast before reading a wall of prose.
2. **Progressive Micro-Exercises (2–3 embedded drills):** Put `[[tool practice ...]]`, `[[tool changes ...]]`, or `[[tool play ...]]` right after the sentence directing the player. Step across **Scaffolding Fade**: visual guide → No-Clock Wait Mode → blank-neck / ear-only recall.
3. **Variable / Combinatorial Transfer:** Force at least one mutation (new key, string set, register, rhythm, or major/minor flip) so the player internalizes the transferable rule instead of one frozen box.
4. **Routine & Spaced Review Hook:** Link straight into a preset routine (`[[tool routine id=...]]`: `interleaved-20`, `fretscience-4drills`, `cappelletto-12day`, `aug-ear-modes`, `triad-changes-15`, or `spaced-review-15`) and SM-2 spaced retrieval (`IVSRS` / Stand).

## Hard Voice & Anti-Slop Rules
- **Warm, curious, genuinely enthusiastic Tess Calder voice.** Read every sentence aloud like a sharp guitarist sitting across from the player.
- **Exclamation marks (`!`) ARE allowed in moderation** when a genuine discovery or musical payoff earns one. Never stack `!!`, never fake cheerleading.
- **Zero mandatory humming or singing.** Ear training is audiation-first (hear it in your head) and instrument-first (match it straight on the neck). If you mention humming at all, mark it strictly optional.
- **Zero Claude-slop (enforced by linter):**
  - No `"It's not just X, it's Y"` antithesis clichés.
  - No `"Stop X-ing, start Y-ing"` formulas.
  - No announcing insight (`"where everything clicks"`, `"changes how you see"`, `"that's the beauty/power of"`, `"you'll immediately understand"`).
  - No LLM filler words: `effortless`, `transformative`, `paradigm`, `tapestry`, `demystify`, `powerhouse`, `arsenal`, `blueprint`, `elevate`, `holistic`, `nuanced`, `delve`, `seamless`, `crucial`, `supercharge`, `awesome`.
  - No banned phrases: `"Let's"`, `"Great job"`, `"magic/magical"`, `"journey"`, `"unlock"`, `"dive in/deep dive"`, `"secret"`, `"superpower"`, `"game-changer"`, `"Here's the thing"`, `"The real trick"`, `"It turns out"`, `"the most famous"`.
  - Keep em-dashes `—` at **≤ 6 per reading**.
  - Always spell `practice/practicing/practiced` (never UK `practise`).
  - Use `♯` and `♭` in prose, curly quotes (`’`, `“”`), and ASCII `#`/`b` inside chord/route/hear parameters.

## Hard Technical Guardrails
- **String numbering:** UDF `contacts: [[string, fret, "role"]]` uses string `1 = thinnest/highest` (`1=E4..6=E2`). Chord-book `grips` strings read low-to-high (`6-5-4-3-2-1`).
- **Verify every voicing before writing it:** run `node dev/corpus/cli.mjs voicing <tuning> <spec> --root <root>` for every `contacts` array and `grips` chord.
- **Never hand-edit built root artifacts** (`index.html`, `content.json`, `content-text.json`, `terms.json`, `facts.json`, `sw.js`). Author strictly in `dev/corpus/src/`.
- **Do not weaken `planLayer` path-shrinking guards** in `dev/corpus/store.mjs`.

## Your First Assignment: Unit 4 (`FS04`) Only
Draft and vet **one unit only** — **`FS04`: 5-Tier Perceptual X-Ray & 1-Fret Neighbor Halo Drills** — and stop for my review before touching `FS05`:
1. Create `dev/corpus/src/readings/FS04.md` showing how Interval's 5 marker layers map straight onto Fret Science's concentric hierarchy (Root diamond → Chord Tones → Pentatonic Core → Jade Colour Notes → Lapis Key Home) and proving the ±1-Fret Neighbor Halo with a live `iv-lab` (`exact: true`).
2. Add 2–3 constrained, falsifiable exercises (`[[tool practice ...]]`, `[[tool play ...]]`) moving from full X-ray → colour-note-only → blank-neck recall, with exact strings/frets, one failure fix, and a concrete internalization test.
3. Add a variable transfer check (`?? ...`) in a different key or string set, and hook straight into `[[tool routine id=fretscience-4drills]]`.
4. Add `FS04` to `dev/corpus/src/collections/visual-theory-path.md` (keeping all existing items).
5. Run:
   - `node dev/corpus/cli.mjs voicing ...` on every contact/grip
   - `node dev/corpus/cli.mjs lint` (**must pass with 0 errors and 0 warnings**)
   - `node dev/corpus/cli.mjs build --dry-run`
   - Do NOT commit or push yet.

## What to Return
1. The exact file paths created/modified and every `cli.mjs voicing` result.
2. The full `cli.mjs lint` and `cli.mjs build --dry-run` outputs.
3. A brief **5-Question Anti-Slop & Real-Insight Audit** for `FS04`:
   - (a) What concrete musical insight does the player hear/see in the first 30 seconds?
   - (b) Are every exercise's constraint, failure fix, and internalization test explicit and falsifiable?
   - (c) Confirm zero Claude-slop tics, zero mandatory humming/singing, and ≤ 6 em-dashes.
   - (d) Where does enthusiasm appear, and why is it earned?
   - (e) Did you cut any paragraph that duplicated what the live tool already shows?
4. Stop and wait for my verdict before starting `FS05`.
```
