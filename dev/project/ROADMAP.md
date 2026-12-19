# Interval Unified Roadmap · Adopted · 19 December 2026

**Status:** **Adopted** · Supersedes the 18 Dec `ROADMAP.md` (`P0–P7`). Governed by `ADR-111` in `DECISIONS.md`.

**Sources merged:** (1) the band plan of 19 Dec ("prove one blues, rebuild the library as ten tunes"), (2) the Fret Science × AUG content charter (`dev/project/handoffs/fretscience-aug-content-charter.md`, units FS01–FS12), (3) `ROADMAP.md` and `STATE.md` of 18 Dec on `integration/dec18`, and (4) Chris's 19 Dec rulings and next-generation band addendum.

**Canonical working line & desktop app:** `C:\dev\Interval` (branch `integration/dec18`) is the sole active working repo. `C:\Users\chris\OneDrive\Desktop\Interval` is **frozen read-only** (no builds, no hand mirroring). **`Interval.exe` is rebuilt in `C:\dev\Interval` at Stage 0 and at every stage boundary**, launched via Desktop shortcut `C:\Users\chris\OneDrive\Desktop\Interval.lnk` (`http://127.0.0.1:41731/` preserves all `IntervalStore` data with zero hand-mirroring).

---

## Core Strategic Priority · Next-Generation Band System

Per Chris's 19 Dec addendum (`ADR-111`), **evolving Interval's band system into a truly next-generation musical accompaniment system is a primary project priority.** That means uniting two pillars so every upgrade compounds instead of trading off against the other:

1. **Next-gen physical & audio realism:** new electric guitar engine (palm mutes, slides, hand noise, separate left/right double-tracks), genre-appropriate amp/cab models (including the lab's metal amp for heavy tunes), real recorded drummer grooves where they exist, authentic bass tone, and reference-matched mastering.
2. **Next-gen live musical intelligence:** Band v2's form awareness, written `part` fidelity (every track's authored guitar part actually read and played), live Mic/MiniFuse/MIDI adaptive musicianship, real-time dynamic following, 1-bar forward horizon splicing, and conversational multi-bar trade/gap phrasing (`ADR-108`–`ADR-110`).

Sound upgrades must preserve or elevate live responsiveness, and live features must never sacrifice tone or groove quality.

## The plan in one paragraph

Three things have to become true, in this order of dependency: **one canonical line of code and desktop app**, **a next-generation band genuinely worth playing over**, and **lessons that teach directly on that band**. The band and the lessons run side by side and meet at three joins: the same safe working copy (Stage 0), the same proof standard (Stage 1: Chris plays it or hears it, briefly, blind where possible), and the same ten tunes (Stage 3: every lesson's play-along calls a proven tune by id via `lib=`, and every tune is taught by at least one lesson). Chris's time is the scarce resource, so every gate is a sitting of fifteen minutes or less.

## Key Merge Resolutions

| Gap | In which plan | Adopted resolution |
|---|---|---|
| Two trees vs. three trees | Band plan | All **three** trees (`C:\dev\Interval`, OneDrive Desktop, `fretscience_learning_content` worktree) backed up under `C:\dev\backups\interval-2026-12-19\`; 15 Dec 18 `session-players` files synced from Desktop before freezing it. |
| Lessons come last | Band plan | Units that do not lean on the band (`FS05`, `FS06`, `FS11`) proceed now, one at a time, **without throwaway loops**, and wire their `lib=` play-along cards in Stage 3 once their tunes pass. |
| Generic `style=rock` loops | Charter | From Stage 3 every lesson calls a proven tune by id (`lib=`). `readtools.js` already supports `lib=`. |
| Diverged code lines | Charter | `C:\dev\Interval` keeps Reveal strip, Gear Shift, 1-fret chemistry chips, P4–P7 interactive labs, and Phases 24–25.1. Stage 0 brings across `FS01–FS04`, `visual-theory-path`, `routine` and `sliderule` reading cards, and anti-slop linter updates without dropping existing `dec18` tools. |
| `ADR-106` vs. charter | Both | Cuts stand for **tool features** (no auto-dimming Scaffolding Fade engine, no hardcoded 7-shape triad catalog widget, no Double-Stop Harmonizer, no `localStorage` streak/day-counter trackers); **lesson pedagogy** stands using existing levels, Help toggles, Wait mode, `iv-lab`, and session-only routine checkmarks (`sessionStorage`). |
| 39-reading expungement vs. P2–P7 | Both | Reconciled in `dev/project/EXPUNGEMENT_RECONCILIATION.md` against P2–P7, explicitly protecting live P4/P6/P7 interactive labs and `GUIDED_PATH` targets (`6` readings recommended KEEP). **Nothing removed until Chris signs off.** |
| Two definitions of done | Both | One ladder everywhere: built → machine-checked → seen in a browser → played or heard by Chris → committed → published. Every report names the rung it reached. |

## Roadmap

### Stage 0 · Make it safe, make it one

Both tracks start from this verified baseline.

1. Back up all three trees to `C:\dev\backups\interval-2026-12-19\` (nothing uploaded). Sync the 15 Dec 18 `session-players` source files from Desktop into `C:\dev\Interval\dev\sound-lab\session-players\` so Stage 1A has every file in the canonical repo.
2. Lock `C:\dev\Interval` (`integration/dec18`) as the sole working line; freeze `C:\Users\chris\OneDrive\Desktop\Interval` read-only. Rebuild `C:\dev\Interval\Interval.exe` and point Desktop shortcut `C:\Users\chris\OneDrive\Desktop\Interval.lnk` at it.
3. Verify and make **one clean checkpoint commit** (`checkpoint/dec19-pre-content-merge`) of the existing Dec 18–19 work (all new work from Stage 0 onward uses small atomic commits).
4. Bring the non-destructive content-branch assets across: charter docs, `FS01–FS04`, `visual-theory-path`, `routine` and `sliderule` cards (`sessionStorage`, zero `localStorage` keys), and corpus schema/linter updates (no exclamation advisory, no 850-word limit, anti-slop patterns).
5. Publish `dev/project/EXPUNGEMENT_RECONCILIATION.md` reconciling all 39 expunged readings against **P2–P7** and `GUIDED_PATH` for Chris's approval. Zero readings deleted until Chris signs off.
6. Pause parallel band edits until Stage 1A has a result.

**Done when:** `C:\dev\Interval` builds cleanly, passes `build_node.mjs check`, `release.mjs check`, `publish_manifest.mjs --check`, `cli.mjs lint`, `cli.mjs build --dry-run`, `corpus_preservation.mjs`, `run.mjs` (`6/6`), and `visual_integrity.cjs` (`48/48`); `Interval.exe` is rebuilt and launched via `Desktop\Interval.lnk`; and the other two trees are no longer written to.

### Stage 1 · Two short proofs

**1A · One blues (band).** Three level-matched versions, heard without knowing which is which: the current app, the lab trio with the new guitar engine, and that trio remixed with quieter cymbals and a better bass tone. It passes if Chris would play another chorus. If none passes, the fallback is a trial of Band-in-a-Box (a purchase only Chris makes). The scorecard is three plain questions per version, answerable on a phone.

**1B · One lesson (content).** Chris plays `FS04` at his desk with his guitar on the unified `dec18` board and gives a verdict: keep, fix, or drop. That verdict becomes the pattern for `FS05–FS12`. In the same pass the two defects found in shipped lessons are fixed: `FS03` names a lens that does not exist, and `FS02`'s lab asks for a play mode the lab does not have.

1B can happen right after Stage 0. 1A happens when the comparison is built. Neither waits for the other.

### Stage 2 · Next-gen band engine into the app; lessons get their plumbing

**2A · Next-gen band integration.** Each system gets the job it does best:

| System | Job |
|---|---|
| Band v2 | Decides what is played: form, dynamics, fills, transitions, live responses to the player (`ADR-108`–`ADR-110`). Must start reading each track's written `part` field. |
| New guitar engine | Plays every electric part, with palm mutes, slides, hand noise, and separate left and right takes. |
| Amp & cab models | A suitable amp/cab per tune; the lab's metal amp for heavy ones. |
| Recorded drummers | Real grooves where they exist; Band v2 writes the rest (none exist for metal). |

**Stage 2A Feasibility Exit Gate (required before authoring all 10 tunes):**
- Confirm the new guitar engine meets `$0` static-web, zero-GPL (`ADR-006`), and cold-load/phone byte budgets (`ADR-086`).
- Confirm Chris's PC keeps up preparing each section ahead of playback, **and** define a clean compatibility boundary with Band v2's Phase 24–25.1 live 1-bar forward horizon splicing so live Mic/MIDI responsiveness and sound realism both work together without audio glitches.
- Palm mutes and slides are authored into the blues before promoting the engine across the set.

**2B · Lesson plumbing.** Small tool changes the lessons have already shown they need. Each is a request to the owner of that tool, not a new feature area.

- A lesson's practice card can set the key (`?key=`). Today Practice follows the key chip, so a lesson has to ask the player to change it by hand.
- The linter rejects a lens id, a lab play mode, or a track id that does not exist (what let the `FS02` and `FS03` defects through).
- A lesson card can open an exercise in Wait mode (`?wait=1`), and Target the Chord at a chosen position.
- A play-along can leave silent bars for the player to answer in.
- Exclamation advisory and 850-word limit remain removed per `ADR-094` / `ADR-111`.

**2C · Units that do not lean on the band (band-free first).** One at a time, each stopping for a verdict: `FS05` (triads in one hand window), `FS06` (chord chemistry and shell chords), `FS11` (the ear ladder and Wait mode). These ship **without throwaway band loops** and receive their `lib=` play-along cards in Stage 3 once their tunes pass.

### Stage 3 · Ten tunes, and the lessons that live on them

Ten tunes on the proven next-gen recipe. Other tracks are hidden, not deleted. Each tune has a written guitar part, distinct sections, and a real intro and ending. The player's own guitar role is muted by default. Keyboards stay out until one passes Chris's ear. A genre returns only when its real instruments exist.

**Instrument scope:** The 10-tune launch set is electric-guitar and bass-led; ukulele and banjo remain supported via portable neck geometry (`win5`, tuning vectors per `ADR-106`) rather than blocking Stage 3 on instrument-specific tunes.

Each tune also ships a **lesson sheet**: its key, form, the chord in every bar, and its section names. That is what lets a lesson say "loop the A section" and point at the right frets.

Proposed pairing, settled as each tune's key and form are written:

| Tune | Units | What the tune is for in the lesson |
|---|---|---|
| Blues shuffle | FS02, FS07 | Two shapes over I–IV–V; shifting the pentatonic with each chord |
| Slow 12/8 blues | FS04, FS11 | Slow enough to aim at chord tones; the blue note as a passing note |
| Classic rock | FS08 | Borrowed chords and Roman-numeral analysis of a real form |
| Punk or alt-rock | FS08 | Writing your own eight-bar loop on the same compass |
| Funk | FS03 | The Dorian i–IV vamp |
| Soul ballad | FS05, FS09 | Triads on the top strings; sixths along one string |
| Neo-soul | FS06 | Shell chords and one-finger changes |
| Jazz ii–V–I | FS06, FS11 | 1–3–7 shells; landing on the third of each chord |
| Classic metal | FS10, FS12 | Three-notes-per-string runs; harmonic minor over the V |
| Djent | FS12 | Phrygian dominant; rhythm held against a sparse band |

Rules for this stage: a lesson never invents its own band and never points at a hidden track (the linter checks both). `FS02–FS04`'s present loops are re-pointed at their tunes. `FS05`, `FS06`, and `FS11` gain their `lib=` cards. `FS07`, `FS08`, `FS09`, `FS10`, and `FS12` are written as their tunes pass, one at a time.

### Stage 4 · Master the set; lock the gates

**Band.** One shared mix setup, reference recordings per genre, and automatic checks that block a wrong genre, an ignored guitar part, a missed loudness target, or flat dynamics. Chris has the final say on each tune.

**Lessons.** Automatic checks for voicings, tool references, and voice rules, a headless render at desk and phone sizes, and the charter's five-question audit. Chris has the final say on each unit.

### Stage 5 · The practice desk

- Test the real guitar through **Studio → Play guitar** (REAPER with Neural DSP amps) and MiniFuse live jam with the next-gen band.
- Rework Jam for the ultrawide screen.
- Section looping with gradual speed-up (also powers the routines' tempo ladder and lets lessons loop one section of a tune).
- Fix saved songs losing their key and tempo.
- Re-base the six preset routines on the ten tunes, and make Practice's Today set the single place a due exercise comes back.

### Stage 6 · Cohesion

One name per tool, one button family, one type scale, one meaning per colour, with a check that stops drift. For lessons this means one marker canon (lapis home square, vermilion chord-root diamond, jade colour-note hexagon — live on `C:\dev\Interval`), Tess's voice at the same strength everywhere, and a final pass confirming every tune has a lesson and every lesson a tune.

### Stage 7 · Release, on explicit approval only

Reconcile the four 13 Dec song commits on public GitHub `main`, run the release and publish checks (`tools/release.mjs check`, `publish_manifest.mjs --check`), deploy, and verify the live `Interval.exe` desktop build. Hardware checks stay here: MiniFuse loopback, real phone offline PWA smoke test, thirty minutes on the ultrawide.

## Standing rules

- Until Stages 1–4 are done: no new genres, instruments, or unrelated sound experiments outside the Stage 1A–2A next-gen band path.
- One lesson unit at a time, then Chris's verdict.
- Tracks are hidden, never deleted. Approved expunged readings are not recreated. The ukulele batch (`u14–u33`) and Behind the Song queue stay shelved.
- Addictive Drums 2 stays out unless Chris has a licensed copy. The plan does not need it.
- Rebuild `C:\dev\Interval\Interval.exe` at every stage boundary.
- Nothing is pushed or deployed without Chris saying so.

## Who does what (proposed)

| Work | Owner |
|---|---|
| Next-gen band, sound lab, live intelligence, mastering | The band agent, with Neon's files |
| Lessons `FS04–FS12`, routines wording, lesson linter rules | Fable |
| Lesson plumbing in the tools, Jam on ultrawide, cohesion checks | Tool-file owner(s) |
| Stage 0 integration & `Interval.exe` desktop build | Integrator (done in `C:\dev\Interval`) |
| Listening, playing, expungement sign-off, every release | Chris |

## Adopted Rulings (`ADR-111`)

1. **Roadmap adopted:** This unified roadmap replaces the 18 Dec `ROADMAP.md`.
2. **Next-gen band priority:** Making the band system a truly next-generation accompaniment system (realism + live musical intelligence together) is a primary project priority.
3. **Working line & desktop app:** `C:\dev\Interval` (`integration/dec18`) is canonical; OneDrive Desktop folder is frozen read-only; `Interval.exe` is rebuilt in `C:\dev\Interval` at every stage boundary and launched via `Desktop\Interval.lnk`.
4. **ADR-106 vs. charter:** Tool-feature cuts stand (`ADR-106`); lesson pedagogy stands using existing levels, Help toggles, Wait mode, `iv-lab`, and session-only routine checkmarks (`sessionStorage`, zero `localStorage` keys, `ADR-011` compliant).
5. **Length & exclamation rules:** `ADR-094` re-affirmed — no 850-word lesson cap and no exclamation-mark advisory; charter tool-first and anti-slop rules govern.
6. **Checkpoints & commits:** One verified checkpoint commit (`checkpoint/dec19-pre-content-merge`) for pre-Stage-0 work; atomic commits thereafter. No push or deploy until Stage 7.
7. **Expungement sign-off pending:** Zero readings removed until Chris reviews `dev/project/EXPUNGEMENT_RECONCILIATION.md`.
8. **Open for Stage 1B:** `FS04` keep/fix/drop verdict after Chris plays it with his guitar on the unified `dec18` desktop build.
