# Interval unified roadmap · proposal · 19 December 2026

**Status:** proposal by Fable, written for Chris. Not adopted. `ROADMAP.md` is unchanged.

**Sources merged:** (1) the band plan of 19 Dec ("prove one blues, rebuild the library as ten tunes"), (2) the Fret Science × AUG content charter (`fretscience-aug-content-charter.md`, units FS01–FS12, on branch `fretscience_learning_content`), (3) `ROADMAP.md` and `STATE.md` of 18 Dec on `integration/dec18`.

**Whose facts.** The band findings (guitar engine only in the sound lab, wrong-genre patterns, loudness spread, thin writing) are the band agent's measurements; I did not repeat them. One spot check of mine agrees with them: nothing under `dev/src/band/v2/` reads a track's `part` field, and all 94 entries in `tracks-v2.json` carry one. The content and branch facts are mine, checked on 19 Dec.

## The plan in one paragraph

Three things have to become true, in this order of dependency: **one line of code**, **one band worth playing over**, and **lessons that teach on that band**. The band and the lessons are separate work and run side by side, but they meet at three joins: the same safe working copy (stage 0), the same proof standard (stage 1: Chris plays it or hears it, briefly, blind where possible), and the same ten tunes (stage 3: every lesson's play-along is one of the tunes, and every tune is taught by at least one lesson). Chris's time is the scarce resource, so every gate is a sitting of fifteen minutes or less.

## What the merge changes in each plan

| Gap | In which plan | Resolution here |
|---|---|---|
| "Save both project copies" | Band plan | There are **three** trees: `C:\dev\Interval` (`integration/dec18`), the OneDrive Desktop folder (`integration/dec11`, still built in and mirrored by hand) and the content worktree (`fretscience_learning_content`). Nearly everything since 18 Dec is uncommitted in all three. Stage 0 covers all three. |
| Lessons come last ("then build lessons around the ten tunes") | Band plan | Lessons that do not lean on the band go ahead now, one unit at a time. Lessons that need a play-along are written as their tune passes. |
| The lessons' play-alongs use a generic band (`style=rock`) | Charter | From stage 3 a lesson calls a proven tune by id. The lesson play card on `integration/dec18` already accepts a library track (`lib=`). |
| The content branch was cut from the 11 Dec baseline | Charter | It lacks the tools the later units need, which exist only on `integration/dec18`: the Reveal strip, the Gear Shift display, the one-fret chord chemistry chips. In turn `integration/dec18` lacks the routines, the 39-reading expungement, the `routine` card and the linter without the exclamation advisory. Stage 0 joins them. |
| ADR-106 (18 Dec) permanently cut "Scaffolding Fade", day-count trackers, a seven-shape triad catalogue and a double-stop harmonizer; the charter (19 Dec) builds on a fade, has routines with "checked today" marks, and plans FS05 (seven triad shapes) and FS09 (double stops) | Both | Needs Chris's ruling. Proposed: the cuts stand for **tool features**; the **lesson method** stands too, built from what the exercises already have (levels such as "Nothing lit", the Help setting, Wait mode). FS04 was written that way and needed no new feature. |
| Two definitions of done | Both | One ladder for everything: built → machine-checked → seen in a browser → played or heard by Chris → committed → published. A report names the rung it reached. |

## Roadmap

### Stage 0 · Make it safe, make it one

Both tracks wait on this.

1. Copy all three trees to a dated local folder. Nothing is uploaded.
2. Choose the working line. Proposed: `C:\dev\Interval`. The Desktop folder becomes read-only in practice: no builds, no hand mirroring.
3. With Chris's go-ahead, commit what is sitting uncommitted there as separate commits: the unified 18 Dec merge, Phases 24 to 25.1, and the reading-tool fixes of 19 Dec.
4. Bring the content branch across: readings FS01–FS04 and the path collection, the six routines, the `routine` and `sliderule` lesson cards, the linter rules, and the expungement. The 39 expunged readings are reconciled against the 16 retired in P3 and the 83 rewritten in P2 as one list for Chris to approve before anything is removed on the working line.
5. Pause the other agents' band work until stage 1 has a result.
6. Rulings from Chris (listed at the end).

**Done when:** one tree builds and passes `build_node.mjs check`, `publish_manifest.mjs --check`, `run.mjs`, `corpus_preservation.mjs` and `visual_integrity.cjs`, and the other two are no longer written to.

### Stage 1 · Two short proofs

**1A · One blues (band).** Three level-matched versions, heard without knowing which is which: the current app, the lab trio with the new guitar engine, and that trio remixed with quieter cymbals and a better bass tone. It passes if Chris would play another chorus. If none passes, the fallback is a trial of Band-in-a-Box (a purchase only Chris makes). The scorecard is three plain questions per version, answerable on a phone.

**1B · One lesson (content).** Chris plays FS04 at his desk with his guitar and gives a verdict: keep, fix, or drop. That verdict becomes the pattern for FS05–FS12. In the same pass the two defects found in the shipped lessons are fixed: FS03 names a lens that does not exist, and FS02's lab asks for a play mode the lab does not have.

1B can happen now. 1A happens when the comparison is built. Neither waits for the other.

### Stage 2 · The winner goes into the app; lessons get their plumbing

**2A · Band.** Each system gets the job it does best.

| System | Job |
|---|---|
| Band v2 | Decides what is played: form, dynamics, fills, transitions, responses to the player. It must start reading each track's written guitar part. |
| New guitar engine | Plays every electric part, with palm mutes, slides, hand noise and separate left and right takes. |
| Amp models | A suitable amp per tune; the lab's metal amp for heavy ones. |
| Recorded drummers | Real grooves where they exist; Band v2 writes the rest (none exist for metal). |

The lab engine cannot run in the app yet. The plan is to prepare each section just ahead of playback, after testing that Chris's PC keeps up. Palm mutes and slides still have to be written into the blues.

**2B · Lesson plumbing.** Small tool changes the lessons have already shown they need. Each is a request to the owner of that tool, not a new feature area.

- A lesson's practice card can set the key. Today Practice follows the key chip, so a lesson has to ask the player to change it by hand.
- The linter rejects a lens id, a lab play mode or a track id that does not exist. This is what let the FS02 and FS03 defects through.
- A lesson card can open an exercise in Wait mode, and Target the Chord at a chosen position.
- A play-along can leave silent bars for the player to answer in.
- The exclamation advisory is removed on the working line as it already is on the content branch. The 850-word warning is dropped or kept by Chris's ruling.

**2C · Units that do not lean on the band.** One at a time, each stopping for a verdict: FS05 (triads in one hand window), FS06 (chord chemistry and shell chords), FS11 (the ear ladder and Wait mode).

### Stage 3 · Ten tunes, and the lessons that live on them

Ten tunes on the proven recipe. The other tracks are hidden, not deleted. Each tune has a written guitar part, distinct sections, and a real intro and ending. The player's own guitar role is muted by default. Keyboards stay out until one passes Chris's ear. A genre returns only when its real instruments exist.

Each tune also ships a **lesson sheet**: its key, form, the chord in every bar and its section names. That is what lets a lesson say "loop the A section" and point at the right frets.

Proposed pairing, to be settled as each tune's key and form are written:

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

Rules for this stage: a lesson never invents its own band and never points at a hidden track (the linter checks both). FS02–FS04's present loops are re-pointed at their tunes. FS07, FS08, FS09, FS10 and FS12 are written as their tunes pass, one at a time.

### Stage 4 · Master the set; lock the gates

**Band.** One shared mix setup, reference recordings per genre, and automatic checks that block a wrong genre, an ignored guitar part, a missed loudness target or flat dynamics. Chris has the final say on each tune.

**Lessons.** The same idea: automatic checks for voicings, tool references and voice rules, a headless render at desk and phone sizes, and the charter's five-question audit. Chris has the final say on each unit.

### Stage 5 · The practice desk

- Test the real guitar through **Studio → Play guitar** (REAPER with the Neural DSP amps). It has not been tried with a real guitar.
- Rework Jam for the ultrawide screen.
- Section looping with gradual speed-up. This also gives the routines their tempo ladder and lets a lesson loop one section of a tune.
- Fix saved songs losing their key and tempo.
- Re-base the six preset routines on the ten tunes, and make Practice's Today set the single place a due exercise comes back.

### Stage 6 · Cohesion

One name per tool, one button family, one type scale, one meaning per colour, with a check that stops drift. For lessons this means one marker canon (the two code lines currently draw the home square and the colour-note hexagon in different colours, so lesson prose names shapes), Tess's voice at the same strength everywhere, and a last pass confirming every tune has a lesson and every lesson a tune.

### Stage 7 · Release, on explicit approval only

Reconcile the four 13 Dec song commits on public GitHub `main`, run the release and publish checks, deploy, rebuild `Interval.exe`. Hardware checks from the 18 Dec roadmap stay here: the MiniFuse loopback, a real phone offline, thirty minutes on the ultrawide.

## Standing rules

- Until stages 1 to 4 are done: no new genres, instruments or sound experiments.
- One lesson unit at a time, then Chris's verdict.
- Tracks are hidden, never deleted. Expunged readings are not recreated. The ukulele batch and the Behind the Song queue stay shelved.
- Addictive Drums 2 stays out unless Chris has a licensed copy. The plan does not need it.
- Nothing is committed, pushed or deployed without Chris saying so.

## Who does what (proposed)

| Work | Owner |
|---|---|
| Band, sound lab, mastering | The band agent, with Neon's files |
| Lessons FS04–FS12, routines' wording, lesson linter rules | Fable |
| Lesson plumbing in the tools, Jam on ultrawide, cohesion checks | Whoever owns each tool file; named when stage 0 picks the line |
| Stage 0 integration | One named integrator, chosen by Chris |
| Listening, playing, every commit and release | Chris |

## Decisions for Chris

1. Adopt this as the roadmap, replacing the 18 Dec `ROADMAP.md`?
2. Working line: `C:\dev\Interval`, with the Desktop folder frozen?
3. ADR-106 against the charter: do the cuts stand for tool features while the lesson method stands?
4. The lesson length warning: drop it (your 14 Dec ruling) or keep 850 words?
5. FS04: keep, fix or drop, after playing it.
6. Go-ahead to commit the uncommitted work once stage 0's copies exist.
