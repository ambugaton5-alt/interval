# Interval: the roadmap on a few pages

**A reading copy, not a second plan.** Everything here is condensed from `ROADMAP.md`, `STATE.md`, `DECISIONS.md` and
the handoffs as they stood on 6 December 2026 (branch `a3-library-plan`). Where this page and ROADMAP.md differ,
ROADMAP.md is right and this page is out of date. It is rewritten, not edited piecemeal, whenever the order of work
changes.

## Where Interval stands

Interval is a free, private, install-nothing app for guitar, bass, ukulele and banjo: see a thing on the neck, hear
it, try it, come back to it. It lives at https://interval.ambugaton5.workers.dev, deployed from `main` on every push.
The live release is **`2026-12-06.r-3`** (r-2's night rolled back to film-1 by the photoreal plan's step 0).

What has landed in the last two days, in plain terms:

- **Practice tells the truth** (`trust-2`, A1): every question is built from a place you can actually play on the
  instrument and tuning in your hands; 44,928 generated rounds and no empty question.
- **One chart, everywhere** (`chart-1`, A2): what Jam plays, the partner hears and the previews sound in the same
  metre and mode; Seven-Eight Prog really is 2+2+3; Karsilama really is Phrygian dominant.
- **Bass rigs** (`bass-1`), **the metronome can't freeze** (`pulse-1`), **Folio realism by night** (`r-2`, behind the
  Folio switch), the rhythm engine's one clock (for everyone) and measured feel (behind the switch).

What is planned and in the repo: the Stand you can play from (STAND.md v2), the bar with the Stand at its centre,
the library rebuild (Chris's brief), Audit 3, the metronome on the top bar, and now Practice's new icon.

## The rule that orders everything

**Fix what can lose or mislead first, measure before multiplying, and build each shared foundation once, before the
work that needs it.** (ADR-070.)

## The order of work

| # | Work | In one line | Sessions | Chris |
|---|---|---|---|---|
| 1 | **A3 Keep the work**, with **M** (the metronome chip, Practice's new icon) and A4's small fixes | Nothing can lose a round, a restore or a setting again | 2 | one two-tab check |
| 1b | **Phase 1's exit** | Bring the old artifact's data in (merged, not replaced), check the phone, retire the mirror | 1 | 15 minutes |
| 2 | **Audit 3 with L0** | Every route, every saved thing, every sound path measured; the library's inventory and "before" pack | 2–3 | none |
| 3 | **Chris's ear, one sitting** | Rhythm slice 3's confirmation round (with a Can't tell), R1's pick, A5's four questions, heavy guitar A/B, electric-v1 | — | about an hour |
| 3b | **N the menu map, the words, the marks** (and B0, the Stand honed) | Every item in its right place, one name each, one icon family; the Stand redrawn with them before it is built | 2–3 | picks from mocks |
| 4 | **B1 the Stand's three records** | History, checkpoints and pins kept apart; drafts kept | 2 | — |
| 5 | **C1 one theory core** | One place spells every chord, mode and degree | 2 | — |
| 6 | **L0b–L2 the library's start** | The catalogue out of the engine unchanged; the research map; six pieces rebuilt end to end with a first browser | 4–6 | the pilot by ear |
| 7 | **B2–B6 the Stand, B5b the bar** | Play from the Stand; the five-place bar | 4–5 | B6: is the Stand home? |
| 8 | **L3–L9 the library in batches** | Priority families first, each batch released and heard | 10–16 | per family |
| 9 | **C2–C4** | One store, one clock finished, fewer blocks; between batches, never inside one | 6–8 | — |
| 10 | **Phase 2** | Offline | 2–3 | — |
| 11 | **Folio default, R2–R6** | Realism on his picks; default when his phone and eye pass it | open | eye |
| 12 | **C5–C11, Phases 4–6** | Tools that talk, content that agrees, access, listening, verdicts | open | as listed |

About 38 to 50 sessions from here to an offline app with the rebuilt library, the Stand and Chris's data on it.
Honest guesses, not promises.

## The next three sessions, concretely

**1. A3, keep the work** (plan: `handoffs/trust-2.md`, section H). Today Practice reads its record once and writes
the whole thing back, swallowing errors, and listens to no other tab; a restore says nothing to tabs already open; a
backup made before the Modes tool opens leaves the Modes setup behind; a restore checks only the envelope. The fix,
all at the store: one `update` path that re-reads before writing; completions as appends with ids, so a round can
never be counted twice or lost; other tabs follow; a restore bumps a generation that stale tabs must obey; a refused
write is said in one line and retried; the backup moves the legacy Modes key itself; a restore validates every
known record and refuses with the reason; store format 2. Tests first (`keep1`: two tabs, a stale tab across a
restore, a legacy-only backup, a malformed Stand record, a full store, a replayed id). Then **M**: the metronome
glyph moves to the pulse chip with its arm leaning to the beat, and Practice gets the repeat sign.

**2. Audit 3, with L0.** The adversarial audit's method over the whole app, plus the library's inventory (every
progression, style, template, groove, rhythm, kit, strum and fill, with a disposition each), six traces from the
screen to the speakers and back, the brief's broken cases reproduced on the real playback path, and a "before" pack.
Findings from F-085.

**3. Chris's ear.** One sitting, everything that waits on it.

## Menus, names, icons, the Stand's polish (N, ADR-073)

Done once, before the things built on them. **Keys and Modes: not the Library.** The Library is for reading; the modes
tool works on the neck and changes the key. The fix is that the circle of fifths becomes the key chip's picker
(reachable from every place) and the Fretboard's Keys tab becomes plain Modes. Chris decides after walking the mock.

## Practice's new icon (decided, ADR-071)

The **start-repeat sign**: a heavy bar, a light bar, two dots, the dots in the accent. It is the one mark in music
that means "again", it is unlike the neck, the books, the stand and the pick, and it holds at 18 px. At rest the dots
are rings; selected, they light. The target, rising bars and circling arrows were drawn and rejected (generic,
reads as signal, reads as refresh). Mock: `design/mocks/icons-practice.html`.

## Every thread, one paragraph

**Trust 2** (the adversarial audit of 5 Dec). Part A: A1 and A2 released; A3 next; A4 rides along; A5 is Chris's.
Part B is the Stand. Part C is the quality path: C1 theory core, C2 one store, C3 one clock, C4 fewer blocks, then
C5–C11 (tools that talk, content that agrees, navigation, access, measured satisfaction, anti-bug machinery,
offline). Stop-doing list until Part A is out: new instrument families, a fifth place, a new amp, bulk content, an
engine replacement, more Folio polish before the device verdict.

**The Stand you can play from** (STAND.md v2, ADR-069). Three records (history, checkpoints, pins), a lead sheet with
one filled button (Resume), an honest daily set, a cue written after a round, one raised sheet. The bar: Fretboard ·
Library · Stand · Practice · Jam, equal slots, labels always, the selected place a paper tab. B6 is Chris deciding
whether the Stand becomes home.

**The library rebuilt** (Chris's brief; plan for the start: `handoffs/library.md`; ADR-072). Today 169 progressions,
53 styles and 61 templates live as code inside a 431 KB engine file. First the inventory (with Audit 3), then the
catalogue moved out of the engine with a replay test proving nothing changed, then a coverage map with sources, then
a pilot of six (four chords in G, a drumless bluegrass break, math rock in 5/8, a heavy riff piece after the heavy
verdict, a post-rock build, synthwave), each written around the player and found through a first browser with Hear
it, Apply and Undo. Batches only after Chris has heard the six.

**Phase 1, a home and a safety net.** Exits straight after A3 (ADR-074): a new **Bring in another copy** merges the
old artifact's backup into the new address (a restore would wipe what he has done there since), then the phone
checks said aloud, the mirror bannered "moved", and the phase closed. Plan: `handoffs/phase-1.md`, J.

**Phase 2, offline.** After Phase 1's exit and the consolidation, so the cache holds a settled, slimmer app.

**Phase 3, heavy sound.** Its remaining steps (riffs for strummed parts, the low register, the lead, the ukulele)
are now fixed inside the library batches that expose them, each with a before and after clip. Heavy guitar v3 against
v2 waits on Chris's controlled audition (A5).

**Folio and the R phase.** Folio is live behind a switch; R0, R5 and r-2's night are released behind it; R1's display
transform waits on Chris's pick. Becomes the default when his phone and eye pass it.

**The rhythm engine.** One clock for everyone; measured feel behind the switch; slice 3's blind test answered but
inconclusive (every control got a side), so a confirmation round with Can't tell comes first. Its phases 4 to 7 are
finished by the library batches that need them.

**Phases 4 to 6.** Teaching and access, listening (an experiment first), verdicts by experiment.

## Waiting for Chris

1. Rhythm slice 3: about 12 pairs, with Can't tell allowed.
2. R1: pick a display transform.
3. A5: heavy guitar v3 or v2 (controlled audition); the microphone default; fresh Jam's start (C–G–Am–F in C at 92,
   or Em–C–G–D in G with fingering); fresh Fretboard's range (0–22 or 0–12).
4. A banjo and a uke in hand for A1; Seven-Eight Prog with the partner for A2.
5. Phase 1, after A3 and the bring-in: a safety backup, Copy backup on the old artifact, Bring in at the new address, Keep; say the tuner and drums work.
6. electric-v1's clips; whether to merge it.
7. N: the menu map mock (and the Keys move), the name shortlists, the icon set, the Stand mock v3.
8. Later: the library's breadth list, the pilot six, B6.

## Open branches

`rhythm-slice-3` (answers recorded, nothing applied; its ADR numbers collide and are renumbered at merge),
`electric-v1` (brain step 2, unheard), `a3-library-plan` (this plan). The remote's other branches are earlier work; STATE.md names any still open.

## What does not bend

Branch, small reversible steps, failing test first; one owner per thing and delete the copy; never test storage on
real saved data; every sound change has a before and after clip and Chris's ear; never call a substitute render a
verdict; free assets only; original writing only; first-load ceilings only move down; the repo is the only source.

## Biggest risks

| Risk | What holds it |
|---|---|
| Lost progress before the transfer | A3 first; Phase 1's transfer waits for it |
| The library swallowing everything | The pilot of six and Chris's ear before any batch; engine changes only for a named cause |
| Weight creeping up | The catalogue loads late; ceilings in CI only move down |
| Chris's ear as the bottleneck | One batched sitting per stage, short matched-level packs, at most three questions each |
| Parallel sessions colliding on `main` | Rebase before merging; ADR and finding numbers checked at merge |

## Where everything is

`STATE.md` (what is true now) · `ROADMAP.md` (the plan; "The order of work" first) · `DECISIONS.md` (ADRs to 074) ·
`handoffs/trust-2.md` (A3's plan) · `handoffs/phase-1.md` (Phase 1's exit, J) · `handoffs/library.md` (the library's start) · `briefs/preset-library-2026-12-06.md`
(Chris's brief) · `../design/STAND.md` (the Stand and the bar) · `../design/mocks/icons-practice.html` (the icon).
