# Interval Content Corpus Collaboration Guide (`dev/corpus/`)

This toolkit lets **Claude** (on **`claude.ai`**, **Claude Desktop**, or **Claude Code**) and human authors read, create, edit, music-check, and compile every part of Interval’s content corpus in clean **Markdown + frontmatter/DSL**—without ever hand-editing 3 MB JSON bundles or breaking deterministic asset hashes.

---

## Three Ways to Collaborate with Claude

### 1. `claude.ai` in the Browser (Chats & Claude Projects)
Export a compact, self-contained **Collaboration Packet** (~3–15K tokens instead of megabytes of minified JSON) tailored to what you want to write or revise:

```powershell
# Export a packet with an exemplar reading + related search hits
node dev/corpus/cli.mjs packet export `
  --title "Behind the Song: Wonderwall" `
  --brief "Draft BTS-WONDERWALL (8-chapter analytical study on high pedal tones F#4 & C#5 across Em7-G-Dsus4-A7sus4) plus two related term cards." `
  --items reading:BTS-CREEP,term:pedal-point `
  --search "pedal"
```

1. Upload the generated `.md` packet from `dev/corpus/packets/` into **`claude.ai`** (you can also upload `CLAUDE.md` to a **Claude Project’s Project Knowledge** once).
2. Save Claude’s reply (as `.md`, `.txt`, or a downloaded `.zip` of `.md` files) and import it straight into Interval:

```powershell
# Dry-run validate Claude's output first (Tess voice + fret/pitch theory + route checks)
node dev/corpus/cli.mjs packet import path\to\claude-reply.md --dry-run

# Stage, compile into layers/JSONs, and rebuild index.html + parity check
node dev/corpus/cli.mjs packet import path\to\claude-reply.md
```

### 2. Claude Desktop (Local MCP Server)
Register the zero-dependency local MCP server (`dev/corpus/mcp-server.mjs`) once:

```powershell
powershell -ExecutionPolicy Bypass -File tools/install-claude-mcp.ps1
```

Restart Claude Desktop. Claude immediately gains 9 live tools (`interval_corpus_overview`, `interval_corpus_search`, `interval_corpus_get`, `interval_corpus_scaffold`, `interval_theory_voicing`, `interval_corpus_validate`, `interval_corpus_upsert`, `interval_corpus_build`, `interval_packet_export`), 4 design canon resources, and 3 guided authoring prompts.

### 3. Claude Code (Repo-Native `.mcp.json` + `CLAUDE.md` + Slash Commands)
Open `c:\Users\chris\OneDrive\Desktop\Interval` in Claude Code:
- `CLAUDE.md` loads Interval’s editorial voice, string-numbering rules, and architecture automatically.
- `.mcp.json` connects the `interval-corpus` MCP server automatically.
- Built-in slash commands in `.claude/commands/`:
  - `/corpus-song <Song & Artist>` — Co-author an interactive *Behind the Song* study
  - `/corpus-lesson <Topic>` — Create or revise a Tess Calder lesson or reference article
  - `/corpus-expand <Topic>` — Audit and expand Terms, Stand Fact Cards, Jam Progressions, and Licks
  - `/corpus-build` — Lint staged items, compile, and verify `build_node.mjs check`

---

## Daily CLI Reference (`.\tools\corpus` or `node dev/corpus/cli.mjs`)

| Task | Command |
| --- | --- |
| Full corpus inventory | `.\tools\corpus overview` |
| Search all 7 domains | `.\tools\corpus search "dorian" --instrument ukulele` |
| View any item as clean Markdown | `.\tools\corpus show reading BTS-CREEP` |
| Check out an existing item to edit | `.\tools\corpus checkout reading B04` |
| Scaffold a new *Behind the Song* study | `.\tools\corpus new reading BTS-SO-WHAT --kind song` |
| Scaffold a new lesson / term / fact / example | `.\tools\corpus new term campanella` |
| Check a chord grip or `[string:fret]` contacts | `.\tools\corpus voicing ukuleleHighG 4:0,3:2,2:3,1:2 --root G` |
| Validate staged sources | `node dev/corpus/cli.mjs lint` |
| Validate published readings and figures | `node dev/corpus/cli.mjs lint --live` |
| Compile staged files & rebuild Interval | `.\tools\corpus build` |
| Rebuild web bundles + `Interval.exe` | `powershell -ExecutionPolicy Bypass -File dev/tools/update_all.ps1` |

---

## Before integration

Read the team notes with `node dev/tools/handoff.mjs`. Run `node dev/tests/corpus_preservation.mjs` and `node dev/corpus/cli.mjs build --dry-run` before writing. After a corpus build, `node dev/tools/build_node.mjs check` verifies generated artifacts and validates the live library even when staging is empty. Its staged count is informational. Run staging lint separately. For individual advisories, run `node --input-type=module -e "import {validateLiveLibrary} from './dev/corpus/store.mjs'; console.log(validateLiveLibrary().warnings)"`.

Run `node dev/tests/run.mjs` for the focused Node suites. Use `node dev/tests/run.mjs --browser` for Chrome with Playwright and pngjs available. Browser checks use temporary profiles. Legacy Python and additional archived text scripts remain separate.

## Authoring Format Examples (All 7 Domains)

All staged files live under `dev/corpus/src/<domain>/<id>.md`:

### 1. Readings & *Behind the Song* (`dev/corpus/src/readings/<id>.md`)
```markdown
---
domain: reading
id: BTS-EXAMPLE
title: "Song Title: Inside the move"
kicker: "Behind the Song · Artist · 15 min"
kind: song
topic: Chords & Harmony
instrument: guitar
minutes: 15
fresh: true
collection: songs after:BTS-CREEP
summary: "Trace one chromatic inner line across four chords and transfer it to compact triads and ukulele."
related: [BTS-CREEP, E07]
tools:
  - Inspect in Chord X-Ray | #/fretboard/chords?key=G&scale=major&from=library | chord-xray
---

Play the loop first so your ear holds the sound before we name its parts.

[[tool play id="ex-jam" name="Study arrangement" key=G mode=major bars="I III IV iv" tempo=92 style=indie grips="G:355433,B:x24442,C:x35553,Cm:x35543" lead="Press **Play along** or tap each chord chart."]]

## 1. Open the six-string grip {#ch1-open}

Frets `5–4–3` on strings 4, 3, and 2 isolate the triad without a six-string barre.

> Leave down any finger two neighbouring chords share.
```

### 2. Music Examples (`dev/corpus/src/examples/<id>.md`)
Every `string:fret=ExpectedPitch` token (where **string 1 = thinnest/highest string**) is machine-checked against the tuning at build time:
```markdown
---
domain: example
id: compact-g-b
title: "Chromatic lift on string 2"
instrument: guitar
tuning: standard
bpm: 76
---
Listen to string 2 step from `D4` up to `D♯4`.

## Variant: main | Strings 4–3–2
root: G
scale: major
tones: G:1 B:3 D:5
description: Fret 3 on string 2 rises one fret to fret 4.
events:
  - 0.0 | 1.5 | 4:5=G3 3:4=B3 2:3=D4
  - 2.0 | 1.5 | 4:4=F♯3 3:4=B3 2:4=D♯4
```

### 3. Terms (`dev/corpus/src/terms/<id>.md`)
```markdown
---
domain: term
id: campanella
title: "Campanella fingering"
topic: technique
aka: campanella; bell-tone fingering
only: ukulele
rel: fingerstyle; reentrant; open-string
hear: G4 C4 E4 A4
read: u09
see: Neck | #/fretboard/map
s: "Playing consecutive scale notes across separate ukulele strings so each note rings over the next like overlapping bells, rather than stopping on one string."
x: "Pluck open G4, then fret 2 on the E string (F♯4), open E4, and fret 2 on the C string (D4), letting all four ring together."
---
```

### 4. Stand Fact Cards (`dev/corpus/src/facts/<id>.md`)
```markdown
---
domain: fact
id: campanella-harp
kind: fact
tags: [ukulele, technique, scales]
go: "See the neck | #/fretboard/map"
---

“Campanella” means “little bell” in Italian. On a high-G ukulele, the high fourth string sits a step below the first string, so scale runs can alternate across four strings and ring like a small harp.
```

### 5. Jam Band Progressions (`dev/corpus/src/progressions/<id>.md`)
```markdown
---
domain: progression
id: puffloop
roman: "I III IV iv"
mode: major
rarity: interesting
genres: [Rock, Punk & Indie, Pop]
mood: Bittersweet
style: indie
tempo: 92
aka: [Chromatic line-cliché major]
---

Home opens bright, III pushes a chromatic half step into IV, and the borrowed minor iv settles back into the fifth of home.
```
