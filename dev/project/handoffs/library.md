# Handoff: L, the Jam library rebuilt (the start: L0 to L2)

Written 6 December 2026, before any of it is built. Scope: Chris's brief, `briefs/preset-library-2026-12-06.md`;
order and gates: ROADMAP.md, "L: the Jam library, rebuilt"; ADR-070 and ADR-072. This file is the plan for the first
three steps and becomes the phase's handoff as they are done.

## A. Where it starts

Read on `main` at `289b807` and in the live app (release `2026-12-06.pulse-1`).

| What | Where | Count |
|---|---|---|
| Progressions (the Library sheet, Jam's "prog:" presets) | `09-iv-band.js` 3364–3575 (`PROGRESSIONS_LIB`, `ALIASES`, `progById`) | 169, in 4/4, 12/8, 3/4, 7/8, 5/4 and 9/8, across 21 genres |
| Styles (a band's parts: drums, bass role, guitar and keys parts) | `09-iv-band.js` 1012 (`STYLES`) plus `STYLES_MORE` (`__mods.genres`) | 53 |
| Templates (whole songs, Jam's "tpl:" presets) | `09-iv-band.js` 2764 (`TEMPLATES`, `TEMPLATE_GENRE`) | 61 |
| Grooves by metre | `METER_GROOVES` 1188 plus `METER_GROOVES_MORE` 451, and generated ones (`GEN_GROOVES` 1621) | counted in L0 |
| The rhythm library (the Rhythm Station) | `RHYTHMS` 4608, `RHYTHM_GENRES` | counted in L0 |
| Kits, machines, recorded kits; strums; fills | `KITS` 1492, `MACHINES`, `RECORDED_KITS` 4197; `TRAVIS`, `ARP`; `DRUM_FILLS`, `BUILD_FILLS`, `SOFT_FILLS` | counted in L0 |
| Jam's preset menu | `16-module.js` `presets()` 15144 (eleven genre groups) and `loadPreset()` 15257 | two paths: a template becomes a song in the player's key; a progression applies its style and becomes a one-section loop, its mode bent to the player's scale when it fits (`fo`, `Cn`) |
| The Library sheet | `16-module.js` `renderLibrary()` 17000 | search box and a rarity filter; the band's text loads on first touch (`ensureBandText`, 5322) |

**The finding that shapes the plan:** the catalogue is not data. It is about 30 tables inside a 431 KB engine file,
written as code, with its own copies of theory (`MODE_STEPS`, `SCALE_DEG`, `Q_MIN`, `Q_MAJ`, `LETTERS`) that C1 is
already scheduled to remove. Rewriting hundreds of entries inside that file would make every batch an engine change,
every review a code review and every byte first-load weight. So the library's first engineering step is to move the
catalogue out of the engine without changing a note (L0b), and the theory it needs comes from C1.

## B. The steps

### L0 Establish what plays (with Audit 3; ADR-072)

Read-only, so it runs inside Audit 3's sessions rather than after the Stand's records: the audit's listening pack of
the current catalogue is L0's baseline, and doing them apart would record the same thing twice.

1. **Inventory, generated, then judged.** A tool (`dev/content/tools/inventory.py.txt`) drives the built page headless
   and writes `dev/content/library/inventory.json`: every progression, style, template, groove, rhythm, kit, strum and
   fill, hidden banks included, with its id, aliases, kind, genres, metre and grouping, tempo, style, kit, parts and
   every reference to it (content, facts, Practice's `IV_CHANGES`, lessons, the Stand's pins and the backup prefixes
   `tpl:` and `prog:`). A person then fills one column: **keep, rewrite, merge into, retire**, each with a reason.
2. **Six traces, screen to speaker and back:** a template and a progression from Jam's menu, a Library pick, a
   Rhythm Station groove, a Stand pin, a saved song. For each: which function resolves it, what the engine schedules,
   which samples and voices load (and which fall back), what is saved, and that recall gives the same events.
3. **The brief's cases, reproduced and recorded on the real playback path** (never the substitute renderer):
   `math58` with the indie band in 3+2, found by style and by metre; the bluegrass drums' ensemble; synthwave;
   symphonic prog; alt-rock; odd-metre math rock. Each gets a clip and a one-line diagnosis.
4. **The "before" pack:** 24 entries chosen across families and metres, 20 seconds each at matched loudness.

Gate: the inventory complete and reviewed; every id and every reference mapped; the five brief cases explained.

### L0b The catalogue out of the engine (1 session; after C1's names)

Every entry becomes data in `dev/content/band/` (one file per kind), composed into one file loaded with the band's
text rather than with the page. The engine reads it through one function. **No entry changes.** The proof is a
replay test (`lib_replay`): for every entry, the scheduled events at a fixed seed, key and tempo hash the same before
and after. Old ids keep resolving; saved songs open unchanged. The page gets lighter by the catalogue's weight, and the
ceilings come down with it.

### L1 Research and coverage (1 to 2 sessions; can overlap L0b)

`dev/content/library/coverage.md`: the families and traditions, popular music given equal care; for each family the
pulse, the bass's movement, the voicings, how the parts interlock, the form and the production that carry it, every
claim marked **heard** (a recording named, with time), **published** (a source) or **inferred**. Then the browsers
other players use (Logic's Session Players, GarageBand's Drummer, Band-in-a-Box, iReal Pro, BandLab, Ableton's
browser) tried on the brief's five journeys, with what each does that Interval should copy or avoid. Out: the breadth
decision (which families, how many entries each, so no prolific family buries a small one).

### L2 The pilot: six pieces, end to end (2 to 3 sessions; after B1 and C1)

| Piece | What it proves |
|---|---|
| Four chords in G (Em–C–G–D, 4/4, about 92) | The mainstream jam, one action from a cold open; ties to A5's question 3 |
| A bluegrass break (G–C–D, cut time, no drums) | Acoustic ensemble without a kit: boom-chuck guitar, two-feel upright bass, a chop where the voice exists |
| Math rock in 5/8 (3+2) | Odd metre felt, not counted: grouping in the drums, the bass and the guitar's figure |
| A heavy riff piece | Heavy guitars; **waits on A5's heavy verdict** and takes whatever voice wins |
| A post-rock build | Long form: quiet to loud over 32 or more bars, tremolo guitar, room for the player to lead |
| Synthwave (4/4, about 100) | Programmed electronics: the outrun bass, gated snare, arpeggio |

Each piece is written around the player: where they come in, the room left for them, how the form returns, the part
they own. Each is a new-schema entry (below), produced on its own with its chain recorded, rendered through its whole
form on the real path, and heard against its "before" at matched loudness. Original writing only; nothing that
reproduces a recorded song.

**The entry, version 2** (what L0b's data grows into): `id`, `aliases`, `title`, `family`, `tags`; `metre` and
`grouping`; a tempo range; a key policy (transposable, modes allowed); `sections` with bars and chords in Roman
numerals; `parts` per instrument (voice, pattern, register, density per section); the player's role; the mix chain;
`provenance` (heard, published, inferred); `version`. A saved performance names the version it was made with and keeps
playing it: no silent change to something a player saved.

**The browser's first prototype**, behind a device switch: one sheet, from the job at hand (a whole track apart from
changing only the beat, band, strum or chords); search over names, aliases, spellings, chord symbols and descriptions;
filters by family, metre, feel and tempo, easy to see and clear; **Hear it** plays a contrasting eight bars at
normalised loudness, one preview at a time, Stop always wins; **Apply** says what changes and keeps the rest; **Undo**
is one step. Recents come from B1's history.

Gate: the brief's five journeys timed on phone, tablet and desktop against the old build; the six pass `lib2`
(schema, all twelve keys, tempo limits, bar arithmetic, deterministic replay, an old save opened, a round trip through
save and recall, integrated loudness within 1 LU of the target, true peak at or under −1 dBTP, no stuck voices);
**Chris's ear on the six before any batch** (L3 on).

## C. What Chris gets, and decides

- After L0: one page of findings and the "before" pack. No decision needed.
- After L1: the breadth decision, as a short list he can strike lines from.
- After L2: six old-and-new pairs at matched loudness, 20 seconds each, and at most three questions. His answers set
  the sound the batches follow.

## D. Risks

| Risk | Answer |
|---|---|
| Scope grows into a rewrite of the engine | Engine changes only for a cause a pilot piece exposes, fixed once, with its own before and after clip |
| The heavy voice is not decided | The heavy piece waits on A5; the other five go ahead |
| A voice the style needs does not exist (banjo roll, mandolin chop, pedal steel) | Marked unfinished in the entry, never faked by a patch called the instrument |
| Weight | The catalogue loads with the band's text, never with the page; the ceilings hold or fall |
| Breaking saves, pins and lessons | Ids alias forward; `lib0` fails on any reference that does not resolve |

## E. Prompt for the session that starts it

```text
You are continuing work on Interval (repo ambugaton5-alt/interval; read dev/project/STATE.md, ROADMAP.md "The order
of work" and "L", handoffs/library.md, briefs/preset-library-2026-12-06.md). Run L0 with Audit 3: build the inventory
tool and inventory.json, trace the six selections, reproduce the brief's cases on the real playback path, and make
the "before" pack. Change no entry. Record findings from F-085 on. Never call a substitute render a verdict.
```
