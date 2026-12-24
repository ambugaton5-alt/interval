# CLAUDE.md — Collaborating on Interval & Its Content Corpus

Welcome to **Interval**: guitar, bass, ukulele, and banjo theory and practice in a single-page, late-loaded static web app (`index.html` + on-demand modules and JSON corpora, deployed via Cloudflare Workers from the repository root).

Start with `dev/project/STATE.md` for project status and `dev/corpus/README.md` for the content corpus toolkit.

**Active content charter (supersedes Conversation 10).** Read the [Fret Science × AUG Content, Exercise & Internalization Charter](dev/project/handoffs/fretscience-aug-content-charter.md) before drafting or editing any learning content. Do NOT execute the shelved `conv10-claude-content-outline.md` ukulele `u14`–`u33` or 17-song backlog unless Owner explicitly reactivates an item. Every reading must revolve around Interval’s live tools and prioritize **effective exercises, preset practice & review routines, and permanent concept internalization**. Before writing, run `node dev/tests/corpus_preservation.mjs` and preview with `node dev/corpus/cli.mjs build --dry-run`. Inspect the diff after building.

---

## 1. Golden Rules of the Repository

1. **Edit sources, never built root artifacts.**
   - `index.html`, `sw.js`, `folio.css`, `content.json`, `content-text.json`, `terms.json`, `terms.js`, `facts.json`, `licks.json`, `band-catalogue.json`, `bandtext.json`, `lenses.js`, `lib2.js`, `stand.js`, `fb.js`, `fb-ribbon.js`, `fb-calliper.js`, `fb-export.js`, `circle.js`, `rig-ui.js`, `tuner.js`, `synth.js`, and `folio-lit.js` (plus assembled blocks `dev/src/page/blocks/16-module.js`, `09-iv-band.js`, `08-iv-band-engine.js`) are **deterministic build outputs** compiled from `dev/src/page/module/`, `dev/src/page/band/`, `dev/src/audio/`, `dev/src/folio/`, `dev/src/pwa/`, and `dev/corpus/`.
   - Never hand-edit `content-text.json` (2.9 MB) or `index.html` (1.4 MB). Use the **Interval Corpus Toolkit** (`dev/corpus/cli.mjs` or the `interval-corpus` MCP server) and rebuild with `node dev/tools/build_node.mjs build`.
2. **Node.js is the primary local runtime.**
   - On Windows, run `node dev/tools/build_node.mjs build` and `node dev/tools/build_node.mjs check` (or `powershell -ExecutionPolicy Bypass -File dev/tools/update_all.ps1` to also rebuild `Interval.exe`).
   - Python scripts are stored as `*.py.txt` for GitHub Actions Ubuntu CI compatibility; `dev/corpus/builders.mjs` and `dev/tools/build_node.mjs` match Python CI outputs byte for byte.
3. **Cloudflare serves the repository root.**
   - `.assetsignore` and `tools/site.sh` keep `dev/`, `tools/`, `CLAUDE.md`, `.claude/`, and `.mcp.json` off the public site. Any new non-app root path must be added to both.

---

## 2. Content Corpus Collaboration Toolkit (`dev/corpus/`)

Whether you are running as **Claude Code** (auto-connected to `.mcp.json`), **Claude Desktop** (via `tools/install-claude-mcp.ps1`), or **`claude.ai` in the browser** (via packets), author and edit content in **Interval Markdown/DSL** (`dev/corpus/src/<domain>/<id>.md`).

### MCP Tools (`interval-corpus` server)
- `interval_corpus_overview` — Live inventory across all 7 corpus domains, collections, topics, tunings, and drills.
- `interval_corpus_search` — Search readings, *Behind the Song* studies, music examples, terms, Stand facts, Jam progressions, and Partner licks.
- `interval_corpus_get` — Read any live or staged item in clean editable Markdown/DSL (`domain`, `id`).
- `interval_corpus_scaffold` — Generate a valid starter Markdown/DSL template for any domain/kind.
- `interval_theory_voicing` — **Call before writing any fret numbers!** Verifies exact sounding pitches, MIDI numbers, intervals, hand span, and playability for any `contacts` or `grip` on any Interval tuning.
- `interval_corpus_validate` — Dry-run check Tess Calder voice rules, fret/pitch math, and `#/...` route resolution.
- `interval_corpus_upsert` — Validate and stage an item into `dev/corpus/src/`, optionally triggering a full build.
- `interval_corpus_build` — Compile all staged items into `dev/content/layers/corpus.json`, `terms.json`, `facts.json`, `progressions.json`, `licks.json`, and rebuild `index.html`.
- `interval_packet_export` — Generate a self-contained `.md` collaboration packet for `claude.ai`.

### CLI Equivalents (`node dev/corpus/cli.mjs` or `.\tools\corpus`)
```powershell
node dev/corpus/cli.mjs overview
node dev/corpus/cli.mjs search "borrowed chord"
node dev/corpus/cli.mjs show reading BTS-CREEP
node dev/corpus/cli.mjs checkout reading B04
node dev/corpus/cli.mjs new reading BTS-WONDERWALL --kind song --instrument guitar
node dev/corpus/cli.mjs voicing standard x35543 --root Cm
node dev/corpus/cli.mjs lint
node dev/corpus/cli.mjs build
node dev/corpus/cli.mjs packet export --title "Ukulele Modes Pass" --items reading:u09,term:dorian
node dev/corpus/cli.mjs packet import dev/corpus/packets/claude-reply.md
```

---

## 3. All 7 Corpus Domains & Their Compilation Targets

| Domain | Staged Markdown Path | Compiled Into | Notes |
| --- | --- | --- | --- |
| `reading` | `dev/corpus/src/readings/<id>.md` | `dev/content/layers/corpus.json` → `content.json` + `content-text.json` | Covers `lesson`, `reference`, `howto`, and `song` (*Behind the Song* studies). |
| `example` | `dev/corpus/src/examples/<id>.md` | `dev/content/layers/corpus.json` → `content-text.json` (`examples`) | Interactive fretboard figures (`[[fig <id>]]`) with machine-checked `string:fret=Pitch` events. |
| `term` | `dev/corpus/src/terms/<id>.md` | `dev/content/terms/*.txt` → `terms.json` + `terms.js` | ~316 interconnected dotted-underline term cards with alias guards & per-instrument fields. |
| `fact` | `dev/corpus/src/facts/<id>.md` | `dev/content/facts/facts.py.txt` → `facts.json` | Music Stand fact, history, and quip cards (`≤ 240` characters). |
| `progression` | `dev/corpus/src/progressions/<id>.md` | `dev/src/band/progressions.json` → `band-catalogue.json` + `bandtext.json` | Jam progression library rows + `why` harmonic prose. |
| `lick` | `dev/corpus/src/licks/<id>.md` | `dev/src/partner/lickbook.md` → `licks.json` | Call-and-answer Partner vocabulary prose checked against `partner.js` played degrees. |
| `collection` | `dev/corpus/src/collections/<id>.md` | `dev/content/layers/corpus.json` → `content.json` (`collections`) | Path & shelf ordering (can also be set directly on a reading via `collection: songs after:BTS-CREEP`). |

---

## 4. Tess Calder Editorial Voice (`dev/design/TESS_VOICE.md`)

Every word of prose in Interval is spoken by **Tess Calder**, sitting opposite the student with an instrument on her knee—warm, genuinely curious, musically exact, and naturally enthusiastic when a pattern clicks:

- **Exercise- & internalization-first (60–70% action, ≤ 30% concept):** Open with a live visual/sonic spark on an Interval tool (`iv-lab`, `lens`, `[[tool sliderule ...]]`, `[[tool chords ...]]`, or `[[tool play ...]]`), step straight into progressive micro-exercises (visual cue → No-Clock Wait Mode → blank-neck / ear-only recall), add a variable/combinatorial transfer task, and hook into a preset routine (`[[tool routine id=...]]`). Zero hollow or tool-less essays!
- **Hands first, words second:** Start every concept with something to play or hear (`[[tool ...]]`, `[[fig ...]]`, or `iv-lab`) before naming what happened.
- **Warm, curious, enthusiastic voice:** Exclamation marks (`!`) are welcome in moderation when a genuine discovery or musical payoff earns one (never stacked `!!`, never hollow cheerleading).
- **Anticipate the snag conditionally:** *"If string 2 sounds muted, arch your ring finger slightly…"* Never claim to know what the learner heard or felt (*"you'll feel"*).
- **Hard-banned anti-slop words & Claude-slop patterns (fail validation):** `"Let's"`, `"Great job"`, `"magic/magical"`, `"journey"`, `"unlock"`, `"dive / deep dive"`, `"secret"`, `"superpower"`, `"game-changer"`, `"Here's the thing"`, `"The real trick"`, `"It turns out"`, `"It's not just X, it's Y"`, `"where everything clicks"`, `"changes how you see"`, `"that's the beauty/power of"`, LLM filler words (`effortless`, `transformative`, `paradigm`, `tapestry`, `demystify`, `powerhouse`, `arsenal`, `blueprint`, `elevate`, `holistic`, `nuanced`), UK verb `"practise/practising/practised"` (always `"practice/practicing/practiced"`), and `"the most famous"`. Advisory flags also catch `"Stop X-ing, start Y-ing"` and em-dash pileups (`> 6` `—` per reading).
- **5-Question Anti-Slop & Real-Insight Vetting Gate:** Before staging any reading, verify: (1) concrete playable insight in the first 30 seconds; (2) every exercise constrained & falsifiable with an internalization test; (3) spoken guitarist prose (no formulaic AI cadence); (4) earned enthusiasm (never hype); (5) zero prose duplicating what the live tool beside it already shows.
- **Typography:** Use `♯` and `♭` glyphs in prose (`F♯`, `E♭`), curly quotes (`’`, `“”`), and ASCII `#`/`b` inside chord/route/hear parameters (`key=F#`, `hear: Eb3 G3 Bb3`).
- **Tools in the lesson (`dev/design/READING_TOOLS.md`):** Place `[[tool tuner|chords|play|practice|changes|circle|sliderule|routine ...]]` immediately after the sentence that asks the reader to use it—never as a link dumped at the end, and never draw a static picture of what an Interval tool can play live.
- **Layer expungement (`removeReadings` / `removeCollections`):** Hollow or tool-less readings are removed deterministically via `dev/content/layers/corpus.json` (mirrored identically in `dev/tools/build_node.mjs` and `dev/content/tools/compose.py.txt`). Clean all `dev/content/terms/*.txt` `read:` links to removed IDs before building.
- **Behind the Song legal & pedagogical rule:** Song studies (`kind: song`, `BTS-*`) are paused unless Owner explicitly requests one; when approved, they teach an **analytical harmonic reduction** using original Interval study arrangements, compact voice-leading labs (`iv-lab`), official `youtube-nocookie.com` reference checkpoints (`iv-video` + `[[checkpoint]]`), and creative transposition/variation tasks—never full tablature, score transcriptions, or lyrics.

---

## 5. Critical Fretboard & String-Numbering Guardrail

Interval uses **two standard notations** depending on context—never mix them up:

1. **UDF Contacts (`iv-lab` `contacts: [[string, fret, "role"]]` and `example` `string:fret=Pitch`):**
   - **String `1` is always the THINNEST / HIGHEST string!**
   - Standard Guitar (`standard`): `1=E4, 2=B3, 3=G3, 4=D3, 5=A2, 6=E2`
   - High-G Ukulele (`ukuleleHighG`): `1=A4, 2=E4, 3=C4, 4=G4` (re-entrant!)
   - Low-G Ukulele (`ukuleleLowG`): `1=A4, 2=E4, 3=C4, 4=G3`
   - 4-String Bass (`bassStandard`): `1=G2, 2=D2, 3=A1, 4=E1`
   - Open-G Banjo (`banjoOpenG`): `1=D4, 2=B3, 3=G3, 4=D3, 5=G4` (**String 5 is short and starts at fret 5**; frets `1..4` do not exist on string 5!)
2. **Chord Book Grip Strings (`[[tool chords chords="G:355433"]]`, `[[tool play grips="Cm:x35543"]]`):**
   - Written **low-string to high-string** (`6-5-4-3-2-1` on guitar, `4-3-2-1` on ukulele), matching standard chord-box diagrams.

Always verify voicings with `interval_theory_voicing` or `node dev/corpus/cli.mjs voicing <tuning> <spec>` before finalizing content.
