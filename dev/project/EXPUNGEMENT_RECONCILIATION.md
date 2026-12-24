# Expungement Reconciliation · 39 Content-Charter `removeReadings` vs. `integration/dec18` (P2–P7)

**Status: executed, 19 December 2026** (release `2026-12-19.stage1b-fs04`, `integration/dec18`). Owner ruled on all 39: **33 retired** (Groups 1, 3 and all nine of Group 4), **6 kept** (Group 2), and `ML10` kept. What was done is in the Execution record at the foot of this page. The tables below are the analysis as written before the ruling, with two corrections marked in Group 1.

The `fretscience_learning_content` branch (cut from the 11 Dec baseline) lists `39` reading IDs under `removeReadings` in `dev/content/layers/corpus.json`. Reconciling that list against `C:\dev\Interval` (`content.json`, `content-text.json`, `IV_LIB_MOVED`, `GUIDED_PATH`, and `dev/corpus/src/readings/`) shows **four distinct groups** — including `6` readings that are live `GUIDED_PATH` targets or upgraded P4–P6 interactive labs that would break if removed blindly.

| Group | Count | Summary | Recommendation |
|---|---:|---|---|
| **Group 1** | 18 | Already retired/moved in P3 (`IV_LIB_MOVED` or absent) | Confirm as already retired |
| **Group 2** | 6 | Live `GUIDED_PATH` targets & P4–P6 interactive labs | **KEEP** (deleting breaks live labs & path) |
| **Group 3** | 6 | Live tool-less prose essays | **RETIRE** via `IV_LIB_MOVED` / `removeReadings` |
| **Group 4** | 9 | Live readings WITH interactive tools (outside `GUIDED_PATH`) | Case-by-case review below |

---

## Group 1 · Already retired or moved in P3 (`18` IDs)

These are already absent from `content.json` or redirected via `IV_LIB_MOVED` in `dev/src/page/module/07-library-stand-practice.js`. Confirming them keeps both lists aligned without changing live navigation.

| ID | Current `dec18` status | Title | Notes |
|---|---|---|---|
| `E01.registered-third.1` | `IV_LIB_MOVED` | Can the same third use different strings? | Already retired in P3 |
| `E03.quality.1` | `IV_LIB_MOVED` | What makes a chord minor? | Already retired in P3 |
| `E03.seventh.1` | `IV_LIB_MOVED` | What does the 7 in A7 mean? | Already retired in P3 |
| `E05.octave.1` | `IV_LIB_MOVED` | How do I find the same note an octave higher? | Already retired in P3 |
| `E07.sharps.1` | `IV_LIB_MOVED` | How do I work out how many sharps a key has? | Already retired in P3 |
| `E08.number-system.1` | `IV_LIB_MOVED` | What does “a one-four-five in G” mean? | Already retired in P3 |
| `E25.capo-key.1` | `IV_LIB_MOVED` | Where do I put the capo to play in B♭? | Already retired in P3 |
| `E27.where-am-i.1` | `IV_LIB_MOVED` | How do I keep my place in a twelve-bar blues? | Already retired in P3 |
| `E29.target.1` | `IV_LIB_MOVED` | Which note should I land on when the chord changes? | Already retired in P3 |
| `E30.intonation.1` | Absent | — | Merged into `E30` (`ADR-094` K2) |
| `E30.strings.1` | Absent | — | Merged into `E30` (`ADR-094` K2) |
| `E31.relative.1` | `IV_LIB_MOVED` | Is this song in A minor or C major? | Already retired in P3 |
| `E04.sixteenths.1` | `IV_LIB_MOVED` | How do I count sixteenth notes? | Already retired in P3 |
| `E12.scale-sound.1` | `IV_LIB_MOVED` | Why does my solo sound like a scale exercise? | Already retired in P3 |
| `E28.barre.1` | `IV_LIB_MOVED` | Why does my barre chord buzz? | Already retired in P3 |
| `LX-PENTA.boxes.1` | `IV_LIB_MOVED` | Do I need all five pentatonic boxes? | Already retired in P3 |
| `E25` | **Live** (corrected 19 Dec) | Capo: same shapes, new key | Was not moved: a live Reference reading with no redirect, in the `reference` collection, linked from other readings. Retired 19 Dec with a new redirect to `E33`; its staged source and compiled entry are removed |
| `E28` | **Live** (corrected 19 Dec) | Picking and fretting technique | Was not moved: a live Reference reading with no redirect. Retired 19 Dec with a new redirect to `B01` |

---

## Group 2 · Live `GUIDED_PATH` targets & upgraded P4–P6 interactive labs (`6` IDs) — **Recommend KEEP**

Deleting these would remove working P4/P6 interactive cards (`whatchord`, `scene`, `play`, `practice`) and leave dead links inside `GUIDED_PATH` (`dev/src/library/lib2.js`).

| ID | Kind | Title | Live interactive tools | `GUIDED_PATH` | Recommendation |
|---|---|---|---|---|---|
| `E03.first-inversion.1` | question | Why is G/B still a G chord? | `whatchord` | Yes (`s2`) | **KEEP** — live P4 pilot lab |
| `E03.shell.1` | question | What is a shell voicing? | `whatchord` | Yes (`s2`) | **KEEP** — upgraded in P6 |
| `LX-CAGED.use.1` | question | What is CAGED actually for? | `scene` | Yes (`s3`) | **KEEP** — upgraded in P6 |
| `E08.two-five-one.1` | question | What is a two-five-one? | `play`, `practice` | Yes (`s4`) | **KEEP** — live in `GUIDED_PATH` with play + practice |
| `E31.dorian.1` | question | What is the difference between Dorian and natural minor? | `scene` | Yes (`s5`) | **KEEP** — live P4 pilot lab |
| `E27.blue-third.1` | question | Why does a minor scale work over a major blues? | `play` | Yes (`s5`) | **KEEP** — live in `GUIDED_PATH` with play card |

---

## Group 3 · Live tool-less prose essays (`6` IDs) — **Recommend RETIRE**

These contain zero interactive tool blocks on `integration/dec18`, directly violating the content charter's "no tool-less essays" rule.

| ID | Kind | Title | Notes | Recommendation |
|---|---|---|---|---|
| `E06` | reference | Articulation and muting | No live tools | **RETIRE** (redirect via `IV_LIB_MOVED`) |
| `E20` | reference | Double stops and harmonised melodies | No live tools; superseded by planned `FS09` | **RETIRE** |
| `E22` | reference | Pedal points and drones | No live tools; covered by `FS03` / `FS09` | **RETIRE** |
| `E23` | reference | Riffs and ostinatos | Factually corrected in P7, but still tool-less | **RETIRE** (unless upgraded with a live riff lab) |
| `E24` | reference | Chord melody on guitar | No live tools | **RETIRE** |
| `HLS-READING` | howto | How to read sheet music on guitar | No live tools; static staff-reading primer | **RETIRE** |

---

## Group 4 · Live readings WITH interactive tools, outside `GUIDED_PATH` (`9` IDs)

These were flagged for removal on the content branch as thin/maintenance/how-to pages, but on `integration/dec18` each currently embeds at least one live tool card. Note: `ML10` is **not** in this list (kept per charter §6).

| ID | Kind | Title | Live interactive tools | Recommendation |
|---|---|---|---|---|
| `E28.pressure.1` | question | How hard should I press the strings? | `tuner` | **RETIRE** — posture/pressure stub (`tuner` link doesn't teach fretting pressure) |
| `E10` | reference | Reading music: staff, TAB and chord charts | `chords` | **RETIRE** — general notation primer; charter §5 excludes static staff primers |
| `E17` | reference | Playing in an ensemble | `play` | **KEEP (or fold into Stage 3 Jam guide)** — directly relevant to playing with the next-gen band |
| `E30` | reference | Tone and looking after the guitar | `tuner` | **RETIRE** — maintenance/setup guide (charter §5 excludes maintenance guides) |
| `HLS-TAB` | howto | How to read guitar tabs | `chords` | **RETIRE** — beginner how-to stub superseded by interactive figures |
| `HLS-LISTEN` | howto | How to learn a melody by ear | `practice` | **KEEP until `FS11` ships** — overlaps `FS11`'s ear ladder |
| `HLS-CHORDS` | howto | How to play from a chord chart | `chords`, `play` | **KEEP until `FS08` ships** — useful live play/chord-chart bridge |
| `HLS-PRACTICE` | howto | How to practice a song in sections | `play`, `practice` | **RETIRE** — overlaps `FS01` (already shipped) |
| `MINI16` | study | Leave a little room | `play`, `chords` (×2) | **KEEP** — short actionable phrasing/space study with 3 live tools |

---

## Decision (Owner, 19 December 2026)

Remove all 33 readings in Group 1 (18), Group 3 (6) and Group 4 (9). Keep the six Group 2 labs and `ML10`. Keep redirects for retired ids so an old link never dead-ends. During the work: “Instead of removing term cards, make sure they’re useful and insightful.”

This overrides the four Group 4 “keep” recommendations above (`E17`, `HLS-LISTEN`, `HLS-CHORDS`, `MINI16`).

---

## Execution record (19 December 2026)

### What removes them

- `dev/content/layers/corpus.json` carries `removeReadings` with the 33 ids.
- `overlay` in `dev/tools/build_node.mjs` and `dev/content/tools/compose.py.txt` reads it last: it drops those readings, then strips their ids from every surviving reading’s `related` list and every collection’s `items`. `removeCollections` is ported with it and is unused.
- The corpus builder keeps unknown layer keys, so `removeReadings` survives `cli.mjs build`.
- Live library: `188` readings before, `161` after (`31` removed, because `E30.intonation.1` and `E30.strings.1` were already absent, plus `FS01`–`FS04` going live in the same build).

### Two corrections to the analysis above

`E25` and `E28` were listed as already moved. Both were live Reference readings with no redirect. They were in the 33, so they are retired, with new redirects.

### Where each retired id lands

`IV_LIB_MOVED` in `dev/src/page/module/07-library-stand-practice.js`. A target is a live reading, or a section of one.

| Retired id | Opens | Why there |
|---|---|---|
| `E01.registered-third.1` | `E01` | unchanged from P3 |
| `E03.quality.1`, `E03.seventh.1` | `E03` | unchanged from P3 |
| `E04.sixteenths.1` | `E04` | unchanged from P3 |
| `E05.octave.1` | `E05` | unchanged from P3 |
| `E07.sharps.1` | `E07` | unchanged from P3 |
| `E08.number-system.1` | `E08` | unchanged from P3 |
| `E12.scale-sound.1` | `E12` | unchanged from P3 |
| `E27.where-am-i.1` | `E27` | unchanged from P3 |
| `E29.target.1` | `E29` | unchanged from P3 |
| `E31.relative.1` | `E31` | unchanged from P3 |
| `LX-PENTA.boxes.1` | `LX-PENTA` | unchanged from P3 |
| `E25.capo-key.1` | `E33` | was `E25`, now retired; `E33` has the capo chart |
| `E28.barre.1` | `B13` | was `E28`, now retired; `B13` teaches the barre |
| `E30.intonation.1`, `E30.strings.1` | `B00` | was `E30`, now retired; `B00` is tuning and the strings |
| `E25` | `E33` | the capo chart, with the fret-counting rule moved into it |
| `E28`, `E28.pressure.1` | `B01` | fretting close to the wire, and how a note starts and stops |
| `E06` | `B14L` | hammer-ons, pull-offs and slides |
| `E20` | `N14` | thirds and sixths, two notes at a time |
| `E22` | `FS03` | one drone under changing modes |
| `E23` | `HLS-RIFF` | building a riff from four notes |
| `E24` | `N18` | tune on top, chord underneath |
| `E30` | `B00` | tuning and the strings |
| `E10`, `HLS-READING`, `HLS-TAB` | `B02R` | reading the neck, a chord box and TAB |
| `E17` | `E16` | groove and rhythmic feel |
| `HLS-LISTEN` | `E11` | learning by ear |
| `HLS-CHORDS` | `E15` | accompaniment: turning a chart into a part |
| `HLS-PRACTICE` | `FS01` | practice in short blocks |
| `MINI16` | `E13?s=a-miniature-mapped` | the section that maps the same sixteen bars |

`BTS-EVERLONG` (Library front page) and `HX-TUNINGS` (`E26`) are older entries and unchanged.

`dev/tests/library_redirects.mjs` is new and runs with `run.mjs`. It fails if a retired id is still in the library, has no redirect, or redirects to anything but a live reading and an existing section; if any surviving page, term, Stand fact or song still points at a retired reading; or if a Group 2 lab or `ML10` goes missing.

### What pointed at them, and what it says now

Nothing was left to rely on a redirect. Redirects serve old bookmarks and pins only.

- **Readings.** 32 inline links and 8 tool chips or sources in surviving readings were rewritten to the reading that now teaches the point, or cut where none does. Edited in `content136.json` (`E09`, `E13`, `E16`, `E19`, `E21`, `E33`, `E35`, `HLS-RIFF`, `HV02`, `HV03`, `HX-RIFF`, `HX-TWIN`), in `corpus.json` (`E11`, `E12`, `E18`) and in 18 staged sources. Two points that lived only in a retired reading were written into the survivor: the barre pressure test into `N01`, and the capo fret-counting rule into `E33`.
- **`related` lists.** 28 staged sources lost retired ids. `E14` and `E26` gained `N14` and `FS03` in their place.
- **Term cards.** All 320 cards stay. 67 named a retired reading in `read:` or `skipin:`. Each now names a reading that teaches the term, where one exists. 36 cards that would have been left as a bare definition gained a short “Try it”, each checked on the instrument it names with `cli.mjs voicing`. 22 cards have no reading behind them now, because no surviving reading covers tone, setup, picking-hand mechanics or staff notation: `overtone`, `timbre`, `intonation`, `action`, `string-gauge`, `pick`, `alternate-picking`, `economy-picking`, `free-stroke`, `ghost-note`, `dynamics`, `metronome`, `count-in`, `road-map`, `fermata`, `ritardando`, `staff`, `treble-clef`, `ledger-line`, `beam`, `repeat-sign`, `slash-notation`. Every one of them has a Try it.
- **Stand facts.** 8 cards linked to `E30`, `E22`, `E17` or `E20`. Five now open a term card (`timbre`, `action`, `string-gauge`, `drone`), three a reading (`HV01`, `E16`, `HX-TWIN`).
- **Song suggestions.** A song card shows only inside a Reference reading. Nine sat in retired readings. “Riptide” moved to the capo passage in `E05`. The other eight (`seven-nation`, `dust`, `thrill`, `standing`, `brown-eyed`, `thunder`, `sandman`, `sunshine`) have no Reference passage that fits; they stay in `songs.json` without a `reference`, so they are stored and not shown. Three older breaks surfaced in the same test and are repaired: the cards for “House of the Rising Sun” (`E04`) and “Creep” (`E08`) had stopped showing because the sentence each was anchored to had been reworded, and “Outshined” sat in `HX-TUNINGS`, which has redirected to `E26` since P3 and already has its own song, so it is parked too. 33 suggestions show, and the browser test opens every one of them. Before this pass 42 were listed and at least those three did not show.
- **App.** Find’s “Buzzing strings” opens `B01`. The Chord book’s “Read” rows point at `E15`. Old Picking exercise links open `B01`. `lib2.js` no longer names `E03.quality.1` or `E04.sixteenths.1`.

### Left as it is

- 16 examples were used only by retired readings (about 114 KB in `content-text.json`). The handler removes readings, not examples, and 59 examples were already unused before this pass. They are not reachable from any page.
- The retired readings’ text remains in the older layers (`inline.json`, `pass135.json`, `content136.json` and others). It is removed at compose time. Git history has every word.

### Checks

`build_node.mjs check` PASS (161 readings, 213 examples) · `cli.mjs lint` and `lint --live` PASS · `release.mjs check` PASS · `publish_manifest.mjs --check` PASS · `corpus_preservation.mjs` 5/5 · `run.mjs` 6/6 · `visual_integrity.cjs` 48/48 · headless Chrome: ten retired ids each opened the reading in the table above.

No person has read the rewritten sentences or the new Try it lines on screen yet.

---

## Second removal (22 December 2026)

Owner named Creep, Everlong and six pages with no live tool, and asked for all other hollow content to go too (ADR-115). All 163 live readings were read in full against that test. **139 remain.**

| Removed | Why | Old links open |
|---|---|---|
| `BTS-CREEP`, `BTS-EVERLONG` | Named by Owner | `N11`, `LX-ONENOTE` |
| `E11`, `E12`, `E18`, `E19`, `E21`, `E32` | Named by Owner: no live tool | `B06`, `B10`, `FS01`, `N06`, `N15`, `E03` (formulas) |
| `BC1`, `BC2`, `BC3`, `NC1`, `NC2`, `NC3` | Checkpoints that replay earlier lessons | `B05S`, `B09S`, `B13B`, `N06`, `N10`, `N16` |
| `HV01`, `B11`, `LX-LENSES` | Taught better by `B12`, `LX-ONENOTE`, `LX-SHAPES` | those pages |
| `E14`, `HX-PROG` | General advice and a style essay | `E15`, `LX-ODDMETER` |
| `E03.shell.1`, `E08.two-five-one.1`, `E27.blue-third.1`, `LX-CAGED.use.1` | Repeat `N09`, `N10`, `E27`, `LX-CAGED` | those pages |
| `HX-TUNINGS` | Hidden since P3 but still shipped | `E26` |

- **Saved first.** The chord formula table from `E32` is now a section of `E03`, and its scale table a section of `E02`.
- **Kept on purpose.** `BTS-MIAB` (Owner asked for it on 13 December), `E31.dorian.1` (one of the Library’s three featured labs) and every bass, ukulele and banjo lesson.
- **Term cards.** All 320 stay. Those that named a removed page point at a surviving one or have none; three gained a Try it.
- **Songs.** Seven suggestions whose page is gone stay in `songs.json` without a `reference`, so they are stored and not shown. 26 show.
- **Home facts.** Twelve that were biography or trivia with nothing to hear or play are gone: `leo-fender`, `broadcaster`, `lucille`, `robert-johnson`, `voyager`, `carol-kaye`, `dreadnought`, `torres`, `d-beat-name`, `blast-name`, `jumping-flea`, `iz`.
- **Recover.** Every word is in commit `147148f`.
- **Found, not fixed.** `N14` says C and A belong to a C chord (A does not). `LX-CAGED` says every shape holds a triad on the three thinnest strings (the G shape gives C–E–C). `E26` has a stray parenthesis in open G. `u11S` calls seven chords “four changes”. `bs06` says the change to D is always bar 5; it also comes in bar 10.
- **Not checked.** No one has played these. The Python mirror was not run.
