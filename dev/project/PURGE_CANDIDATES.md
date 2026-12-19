# Content Purge & Review Candidates — Interval (`C:\dev\Interval`)

> **Status (18 Dec 2026 · Completed across `P3`–`P7`):** Categories **A1** (`23/23` resolved via factual/clarity fixes or `IV_LIB_MOVED`), **A3** (`14` text stubs retired via `IV_LIB_MOVED` + `5` upgraded to interactive tool-first cards), **B** (`20` generic `original` Jam tracks archived behind `"More grooves"` with aliases intact), and **C** (`5/5` quiz-style Stand facts rewritten as statements) are all complete. Table below retained as historical audit record.

> **Executive Summary:** **187** readings audited (**83** just upgraded from Claude's `corpus-pass` rewrite · **9** previously staged · **95** unrewritten) · **86** Jam tracks audited (**33** never ear-checked) · **134** Stand facts & **320** terms audited.  
> **Recommended actions (awaiting Chris's approval — nothing deleted yet):** **5–8** readings to cut/merge · **22** unrewritten readings flagged with severity-3 / `wrong` copy-audit findings (prioritize rewrite or hide) · **21** thin `question` stubs to merge or prune · **22** legacy/original Jam tracks to review for hiding from default browse (keeping alias resolution) · **5** Stand fact cards with quiz-like questions to rewrite as statements.

Mark any row **Keep**, **Cut**, **Merge**, or **Hide** and I will execute the batch in one clean commit.

---

## Category A — Readings (`187` live · `83` upgraded by Claude · `9` previously staged · `95` unrewritten)

### A1. Priority Cut / Fix — Unrewritten readings with `wrong` / severity-3 copy-audit findings (`23` readings)

These were **not** replaced by Claude's 83-reading `corpus-pass` rewrite and still carry unresolved `wrong` or severity-3 findings from [findings.json](file:///C:/dev/Interval/dev/project/audit/2026-12-16-copy/findings.json):

| ID | Title | Kind | Words | Audit Findings | Recommended Action & Reason |
|---|---|---|---:|---|---|
| `BTS-EVERLONG` | Everlong: the chord changes under your fingers | song | 753 | `s3:3, wrong:3` (voice:2, wrong:3, naming:1, verify:1, unclear:1, padding:1) | **Cut or Rewrite** — highest error density in the entire library (`3` wrong factual claims + `3` s3 findings). |
| `bj04` | Your first song: Oh! Susanna | lesson | 353 | `s3:1, wrong:2` (wrong:2, flat:1) | **Fix immediately** — beginner banjo lesson with `2` wrong factual claims. |
| `LX-SHAPES` | Scale shapes: the rooms, and the doors between them | reference | 837 | `s3:2, wrong:2` (inconsistent:1, naming:2, repetition:1, unclear:1, padding:1, wrong:2) | **Rewrite or Merge** — overlaps `LX-CAGED`/`LX-PENTA` with `2` wrong claims and repetition/naming debt. |
| `E31` | Minor keys in practice | reference | 935 | `s3:1, wrong:2` (wrong:2, quiz:1, flat:1, inconsistent:1) | **Fix & remove quiz line** — `2` wrong claims plus a residual quiz prompt contradicting ADR-103. |
| `E18` | Learning and remembering music | reference | 1,012 | `s3:2` (flat:2) | **Cut or Trim** — bloated theory-of-learning essay; consider merging core points into a short Stand/Library note. |
| `E26` | Alternate tunings | reference | 739 | `s3:2` (unclear:2) | **Revise** — `2` severe clarity issues. |
| `E27.blue-third.1` | Why does a minor scale work over a major blues? | question | 190 | `s3:1, wrong:1` (wrong:1, unclear:1) | **Merge into `E27` or Fix** — wrong claim inside a short question stub. |
| `E14` | Arrangement, texture and register | reference | 928 | `s3:1, wrong:1` | **Fix factual error** (or keep as reference once corrected). |
| `E23` | Riffs and ostinatos | reference | 630 | `s3:1, wrong:1` | **Fix factual error**. |
| `E29` | Playing over changes | reference | 1,003 | `s3:1, wrong:1` | **Fix factual error**. |
| `E34` | Family trees of progressions | reference | 1,142 | `s3:1, wrong:1` (inconsistent:3, wrong:1, quiz:1, verify:2) | **Trim & Fix** — long, `3` inconsistencies, residual quiz prompt. |
| `HX-PROG` | What 1970s prog did with time and harmony | reference | 658 | `s3:1, wrong:1` | **Fix or Hide** — niche reference with wrong claim + unverified fact. |
| `HX-TUNINGS` | Low tunings, from drop D to eight strings | reference | 349 | `s3:1, wrong:1` | **Fix or Merge into `E26`** — thin standalone page with a wrong claim. |
| `LX-MODES` | Modes are a colour, not a starting fret | reference | 942 | `wrong:1` (naming:1, padding:1) | **Fix & tighten padding**. |
| `E32` | Formulas at a glance | reference | 417 | `wrong:1` (unclear:1) | **Fix factual error**. |
| `NC2` | Checkpoint: harmony | lesson | 253 | `wrong:1` (verify:1) | **Rewrite or Cut** — unrewritten checkpoint lesson (`NC1` and `NC3` were rewritten by Claude; `NC2` was missed). |
| `E11` | Learning by ear | reference | 882 | `s3:1` (flat:2) | **Review / Tighten**. |
| `E25` | Capo: same shapes, new key | reference | 568 | `s3:1` (unclear:1, voice:1) | **Tighten voice & clarity**. |
| `E27` | The blues | reference | 1,092 | `s3:1` (naming:1) | **Fix naming inconsistency**. |
| `LX-LENSES` | One hand position, three musical views | reference | 589 | `s3:1` (naming:1) | **Fix naming inconsistency**. |
| `HX-DRUMS` | Heavy drum beats, decoded | reference | 411 | `s3:1` (quiz:1, verify:1) | **Remove quiz line & verify**. |
| `HX-STYLES` | A field guide to heavy styles | reference | 390 | `s3:1` (unclear:1, flat:1, inconsistent:1) | **Rewrite or Merge** into single Heavy hub. |
| `HX-RIFF` | How to write a heavy riff | reference | 572 | `s3:1` (inconsistent:2) | **Fix `2` inconsistencies**. |

### A2. Long unrewritten references (`> 1,200` words)

| ID | Title | Kind | Words | Audit Findings | Recommended Action |
|---|---|---|---:|---|---|
| `E06` | Articulation and muting | reference | 1,341 | `3` findings (`s3:0`) | **Keep & Split/Trim** if you want shorter scannable references. |
| `E09` | Voice leading | reference | 1,270 | `4` findings (`s3:0`) | **Keep & Tighten** (high musical value, just wordy). |

### A3. Unrewritten `question` stubs (`21` total — `135–221` words each)

None of the `21` `question` entries were rewritten in Claude's `corpus-pass`. Many overlap their parent reference articles and can either be **merged as headings into the parent article** (preserving URL aliases) or kept as crisp FAQ cards. Shortest 10 candidates to merge first:

| ID | Words | Title | Candidate Parent |
|---|---:|---|---|
| `E31.relative.1` | 135 | Is this song in A minor or C major? | `E31` |
| `E12.scale-sound.1` | 141 | Why does my solo sound like a scale exercise? | `E12` |
| `E03.first-inversion.1` | 146 | Why is G/B still a G chord? | `E03` |
| `E03.quality.1` | 146 | What makes a chord minor? | `E03` |
| `LX-CAGED.use.1` | 146 | What is CAGED actually for? | `LX-CAGED` |
| `E29.target.1` | 150 | Which note should I land on when the chord changes? | `E29` |
| `LX-PENTA.boxes.1` | 154 | Do I need all five pentatonic boxes? | `LX-PENTA` |
| `E04.sixteenths.1` | 156 | How do I count sixteenth notes? | `E04` |
| `E08.number-system.1` | 160 | What does “a one-four-five in G” mean? | `E08` |
| `E31.dorian.1` | 160 | What is the difference between Dorian and natural minor? | `E31` |

*(Remaining `11` stubs between `164w–221w`: `E03.shell.1`, `E01.registered-third.1`, `E25.capo-key.1`, `E28.pressure.1`, `E27.blue-third.1` [see A1], `E05.octave.1`, `E08.two-five-one.1`, `E27.where-am-i.1`, `E28.barre.1`, `E03.seventh.1`, `E07.sharps.1`.)*

### A4. Minor pre-existing advisory on previously staged reading

- `u05S.md` (already staged before `corpus-pass`): `7` exclamation marks (`VOICE_CANON.md` §5 advisory). Trim to `<= 2` when polishing ukulele songs.

---

## Category B — Jam Tracks (`86` total in `tracks-v2.json`)

**Counts:** `53` `rebuilt-v2` · `11` `rewritten-s-m` (`heard: false`) · `22` `original` (`heard: false`) · `0` missing invitation template.  
**Ear-audit note:** `0/86` tracks have `provenance.heard === true` recorded in JSON yet (`33` explicitly flagged `heard: false`, `53` unrecorded). The `22` `original` tracks below are the strongest candidates to **audit by ear or hide from default browse** (keeping aliases alive so saved links never break) so the front door showcases only the strongest, most distinct grooves:

| ID | Title | Genre | Aliases | Recommended Action |
|---|---|---|---|---|
| `v2:heavy-riff-pocket` | Heavy Riff Metal (Djent Pocket) | Metal | `heavy-riff-pocket,tpl:djent,djent,heavy-riff,metal-pocket,whalecore,kick-lock` | **Ear-check / Keep** (flagship metal track; heavily aliased) |
| `v2:thrash-80s` | ’80s Bay Area Thrash | Metal | `thrash-80s,tpl:thrash,thrash,tpl:metal,metal` | **Ear-check / Keep** (flagship thrash track) |
| `v2:porch-light` | Porch Light | Pop & Indie | `porch-light` | **Review — Hide if generic** |
| `v2:county-line` | County Line | Rock, Punk & Prog | `county-line` | **Review — Hide if generic** |
| `v2:kite-string` | Kite String | Pop & Indie | `kite-string` | **Review — Hide if generic** |
| `v2:long-shadows` | Long Shadows | Pop & Indie | `long-shadows` | **Review — Hide if generic** |
| `v2:green-line` | Green Line | Soul, Funk & Gospel | `green-line` | **Review — Hide if redundant with other Soul/Funk** |
| `v2:late-lunch` | Late Lunch | Jazz & Blues | `late-lunch` | **Review — Hide if redundant** |
| `v2:window-seat` | Window Seat | Soul, Funk & Gospel | `window-seat` | **Review — Hide if redundant** |
| `v2:crosswalk` | Crosswalk | Soul, Funk & Gospel | `crosswalk` | **Review — Hide if redundant** |
| `v2:side-door` | Side Door | Soul, Funk & Gospel | `side-door` | **Review — Hide if redundant** |
| `v2:night-ferry` | Night Ferry | Jazz & Blues | `night-ferry` | **Review — Hide if redundant** |
| `v2:silk-thread` | Silk Thread | Soul, Funk & Gospel | `silk-thread` | **Review — Hide if redundant** |
| `v2:long-shade` | Long Shade | Latin & Brazilian | `long-shade` | **Review — Hide if redundant** |
| `v2:blue-tile` | Blue Tile | Latin & Brazilian | `blue-tile` | **Review — Hide if redundant** |
| `v2:west-quay` | West Quay | Reggae & Caribbean | `west-quay` | **Review — Hide if redundant** |
| `v2:sunday-shoes` | Sunday Shoes | Soul, Funk & Gospel | `sunday-shoes` | **Review — Hide if redundant** |
| `v2:air-mail` | Air Mail | Soul, Funk & Gospel | `air-mail` | **Review — Hide if redundant** |
| `v2:radio-rain` | Radio Rain | Electronic & Dance | `radio-rain` | **Review — Hide if redundant** |
| `v2:north-window` | North Window | Pop & Indie | `north-window` | **Review — Hide if redundant** |
| `v2:mirror-ball` | Mirror Ball | Electronic & Dance | `mirror-ball` | **Review — Hide if redundant** |
| `v2:last-train` | Last Train | Pop & Indie | `last-train` | **Review — Hide if redundant** |

*(Note: `Soul, Funk & Gospel` alone has `7` original tracks with generic noun-pair titles — hiding duplicates behind a "More grooves" toggle or removing them from the default browse immediately raises perceived quality.)*

---

## Category C — Stand Facts (`134`) & Terms (`320`)

- **Duplicate titles/names:** `0` duplicate fact titles, `0` duplicate term names.
- **Thin entries:** `0` facts under `90` chars, `0` terms under `65` chars.
- **Stale `"red home"` prose:** `0` hits in live `terms.json`, `content.json`, or `corpus-pass`.
- **Quiz/question-style Stand facts to convert to plain listening statements (`5` cards):**

| ID | Kind | Current Ending / Issue | Recommended Action |
|---|---|---|---|
| `penta-world` | fact | Contains `?` rhetorical prompt | **Rewrite as statement** (keep the musical discovery, drop quiz phrasing). |
| `scales-2048` | fact | Contains `?` rhetorical prompt | **Rewrite as statement**. |
| `guide-tones` | fact | `"Hear the third and seventh trade jobs?"` | **Rewrite as statement** (`"The third and seventh trade jobs."`). |
| `downpick-even` | fact | `"Can you k…?"` | **Rewrite as statement**. |
| `seven-short-long` | quip | `"Which pattern puts the lo…?"` | **Rewrite as statement**. |

---

## Already Upgraded in P2 (No Action Needed)

- **83 rewritten readings** from `dev/design/corpus-pass/readings/` (`B00`–`BC3`, `u00`–`u12`, `N01`–`NC3`, `bs00`–`bs07`, `bj00`–`bj02`, `E01`–`E08`, `LX-FIFTHS`, `HLS-KEYS`) integrated cleanly into `dev/corpus/src/` and built into `content.json` / `content-text.json`.
- **15 cleaned examples** from `dev/design/corpus-pass/examples/` integrated cleanly.
- **9 previously staged readings** (`B03`, `B04`, `B08S`, `B09S`, `BTS-CREEP`, `BTS-MIAB`, `u05S`, `u11S`, `u13`) preserved intact (`u13-correction/verify.mjs` PASS; `B03`/`B04` `Em → Am` continuity clean).
