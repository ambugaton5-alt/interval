# Interval roadmap archive

**Historical copy through the 12 December sound and visual additions.** All earlier status, priority and approval language below belongs to the dated plans. Use the [current roadmap](ROADMAP.md) and [current evidence](STATE.md).

# Interval roadmap

**11 December 2026 · Astra and Fable**

**Next up** — Edit a chord while Jam is playing. The previous chord must release, the next one must start on time, and exporting the song must preserve what the player chose.

**Priority track from 12 December** — the [sound phase](#sound-phase--a-band-worth-an-hour) below, a draft open for editing. It runs alongside the milestones and starts with steps that change no sound in the app.

**Visual priority from 12 December** — [Folio realism](../design/FOLIO_REALISM.md) applies throughout the UI work, starting with milestone 1. Explore [physical marker tokens](../design/FOLIO_REALISM.md#physical-marker-token-exploration) before choosing a construction. Compare the finalists on the real neck at phone size, then review the chosen set with Jam’s printed sheet and controls in motion, by day and night. Keep layout progress and visual approval separate. The plan proposes a physical reference, repeatable checks and Chris’s review at playing distance before extending each treatment.

This is the working order for Interval. It combines [Astra’s player task and technical audit](audit/2026-12-11-interval-audit.md), [Fable’s first audit](audit/2026-12-11-fable-audit-and-roadmap.md) and [Fable’s follow-up](audit/2026-12-11-fable-second-pass.md). The earlier conversation order is archived below. [ADR-093](DECISIONS.md) records why the order changed. Use [STATE.md](STATE.md) for evidence, with the branch and test date attached to each claim.

## One idea through the whole app

Start with a named C–G–Am–F loop in Jam. Sketch C–F–G–C in Circle, audition it, then keep it as a new version. Change F to Fm. Hear A fall to A♭, find it on the neck, then play it again without the hint. Tomorrow, reopen both versions and try the change in a different key.

Use this same example for design reviews, automated checks, listening and lessons. Run it with no microphone, a failed save, an interrupted preview and a reload. Preserve the original song, voicing, rhythm and rig throughout. Each milestone below proves another part of the task.

## Where to start

At integration commit `d3a5f8a`, the local baseline, isolated worktrees, corpus preservation, offline cache versioning, exact-chord scheduling and 16-route Chrome smoke test are in place. Keep the passing checks for Circle Undo, save failure, answer reveal and the opening tonic of C–F–G–C. The cold High label issue was intermittent. Capture it before changing the renderer.

Fable’s one-page status, day/night specimen and u13 correction are committed through `1e30dd9` on `fable/surface`. Review the diff and verify the corrected grips and figure before merging. Rebuild from sources, compare all unaffected readings and paths, and rerun the smoke test. Keep player approval separate from the merge.

| Order | Astra | Fable | Evidence to bring back |
| --- | --- | --- | --- |
| 0.1 · Release held notes | Reproduce the reported failures in 29 of 37 keys styles. Preserve pending releases for sounding notes when an edit cancels future events. | Choose edits on organ, pad and piano that distinguish a stuck note from a natural tail. | Exercise all 37 styles through edit, loop boundary and Stop. No orphaned voices, stale attacks or unintended cuts to held notes. |
| 0.2 · Make playback repeatable | Make Music Brain available before the first arrangement. Load the same brain in the band test harness. | Supply 30 labelled harmony cases with alternate acceptable readings, including loops and finite phrases. | Compare event lists for the 61 audited songs and the current catalogue with fixed seeds under cold, warm and delayed loading. Identical notes and timing in every case. |
| 0.3 · Protect the learner record | Give one writer ownership of review updates. Deduplicate by attempt and preserve old history without inventing verified results. | Define heard, guided, self-rated and unaided feedback. Use B03 and Note Finder as the first cases. | Three listens, two reveals, a hint, self-rating, interruption and 0/0 leave the streak and due date unchanged. A scored, independent tap or confident mic result updates once, even on replay. |
| 0.4 · Protect the live library | Add a single Node test entry point and wire live validation into the build check. Replace fragile source-text tests with observable behaviour. | Add `lint --live`. Extend the validator to tool titles, tables, lab strings, tuning-specific grips and the house voice. Investigate E18, LX-BSTRING and HX-TUNINGS. | The check reports live counts separately from staged counts. Confirm or correct the three reported failures. An invalid live item fails even with empty staging. |
| 0.5 · Protect songs and rigs | Test a rejected storage write, backup restore and live versus export rig selection. Check the parked branch separately. | Supply save, retry, undo and recovery copy. Review proposed style-to-rig matches in isolation. | A failed save keeps the draft and offers recovery. Both Undo paths restore a multi-section song after reload, including selection, tags, mix, tempo, meter and key. Export uses the audible rig. |

**Parallel work.** Start the learner safeguards and live checks alongside the audio fixes where files are independent. Coordinate the in-progress lesson-evidence and Jam handoff tests before editing shared files. Keep each change small enough to show a failing case, its fix and a passing rerun. Port the most consequential browser tests first. Make `node dev/tests/run.mjs` the planned runner, with a visible list of skipped tests and failures. Keep the existing commands below until it exists.

**Handoff between lanes.** Fable supplies the expected player experience and references. Astra returns the smallest change, before-and-after evidence, migration effects and remaining failures. Review the same task together before widening the rollout.

## Sound phase · a band worth an hour

**Draft 2 · 12 December 2026 · Fable and Astra.** Chris made sound a priority and included the quality of the writing, factory presets, loops and interaction. The order remains open for editing. Neon’s reply is pending. When Chris accepts the order, record it in [DECISIONS.md](DECISIONS.md). See [Fable’s audit](handoffs/team/fable.md) and [Astra’s evidence](handoffs/team/astra.md).

**The aim.** Someone opens a backing track to practice for five minutes and is still playing an hour later because the band sounds that good.

**Why a new approach.** Chris rejected nearly all 20 pairs in the [first listening pass](audit/rig-listening/README.md) whichever way the processing was tuned. The loss is likely earlier in the chain: in the recordings, in how notes are performed, or in the two amp captures. Nobody knows which yet, so the phase starts by finding out.

### Rules for the phase

- **Find the stage before fixing it.** Every instrument is heard along one chain: original recording → sample playback → performed phrase → amplification → effects → full mix. Work goes to the stage where Chris says it stops sounding real.
- **One instrument at a time, against a real recording.** No change is judged against the previous build alone.
- **Chris’s ear closes each step.** Agents cannot hear. Measurements catch defects and rank candidates; they do not approve a sound.
- **Free recordings only, no spending, Chris does not record.** The standing constraints hold.
- **The sound freeze stays.** Nothing that changes tone, level or mix reaches integration without a step below passing. Timing, routing and stuck-note fixes remain exempt.
- **Quality before growth.** Write, arrange and test new music in isolation during the engine work. Keep existing track IDs and saved performances stable. Expand the public catalogue only after the reference studies pass.

### The library is part of the instrument

The [whole-library brief](briefs/preset-library-2026-12-06.md) and L0–L10 below run through S0–S7. Review every factory track, groove, band, rig, strum and progression. Record what earns its place, what needs rewriting, which entries duplicate each other and how old songs keep playing. The five studies establish the standard. The job extends to the entire library.

| When | What to build together | What earns a pass |
| --- | --- | --- |
| S0–S1 | Map each piece by emotional starting point, turning point, ending, player role and musical hook. Trace the actual voices and presets. Find gaps within genres, including simple, welcoming music. | Compare two pieces with the same instruments. Their rhythm, bass, harmony or form should still distinguish them. Count changes of key, mix and seed as variants. |
| S2–S6 | Give each study a full arrangement, an independently reusable progression, a deliberately arranged loop, and a preset that supports its dynamics. Write the part the player takes and the response the band makes. | The entry is clear by ear. A beginner can contribute on the first pass. An experienced player can hear something worth answering on the fifth. The band makes space and still holds time when that part drops out. |
| S2 onward | Bring the shared event plan forward. Let a writer specify the pickup, bass approach, inner voices, releases, rests, accents and handoffs across the return. Offer a steady repeat and an evolving performance with protected cues. | Run eight cycles at slow, written and fast tempos, including a split bar, a slash bass and an odd grouping. Verify the last beat into the first, carried notes, releases, beat totals and repeatability. No extra ending chord, doubled pickup, drift or stuck notes. Compare live playback, chart, neck and export. |
| S7 | Rewrite and produce each family. Pair contrasting emotional journeys within a style and across styles. Revoice for each instrument and tune the preset in the ensemble. | Check real sample coverage, articulation, masking, dynamics, mono, phone playback and both tiers. Preserve IDs, aliases, pins, saved edits and earlier arrangements. Retire weak duplicates safely. |

**Writing examples for the studies.** Let an exposed acoustic phrase move from reassurance to doubt through a single falling inner voice. Leave the resolution to the player on the return. Give the trio a dry, playful bass answer that grows more insistent while the piano drops out. Contrast a clean electric part that hangs behind the beat with an impatient blues pickup. In the heavy piece, keep the written silence and give the final sustained chord a separate return into the riff. Each proposal needs a playable chart and a reason for the choice of register, timing and sound.

**One place to find, try and keep music.** In Jam, support finding a feeling, a role, a chord sequence or a rhythm without requiring a genre name. Keep the one-action Em–C–G–D start. A whole track gets a representative passage and a contrasting section. A part swap plays inside the selected section with the current key, tempo, metre and mix. Show how many bars will change and what will repeat. Keep Stop available during loading, preserve the chart and search position, and make Apply reversible. Check the five journeys in the brief on phone, tablet and desktop, including one-thumb reach, keyboard focus, spoken labels, offline recovery and time to first sound.

**Review in musical units.** Automate repeat, asset, routing and recovery checks. Bring Chris a complete playable arrangement when there is a meaningful decision about the music. Avoid repeated rounds of small tone comparisons. Keep measured, heard, played and approved results separate.

### Order of work

Ordered by what each step unlocks and how few unknowns it adds. Steps S0 and S1 change no sound in the app.

| Step | What happens | Who | Done when |
| --- | --- | --- | --- |
| **S0 · Set up and decide** | A render that taps the chain at each stage, on a track’s own written part (the failed test played strums where every heavy track plays chugs or power chords). A search for free sources: multi-take electric recordings, real-amp captures, annotated reference recordings. Chris’s answer on amp captures (below). | Astra: render. Fable: search, part specs, listening sheets. Neon: split the held proposal into defect fixes and tone changes. Chris: one decision. | The render produces every stage for one acoustic phrase and one heavy riff. The source table has licences read at the source. |
| **S1 · Find where it stops sounding real** | Two short listening sets, one exposed acoustic guitar and one heavy riff: a real recording, then each stage of Interval’s chain. Machine checks alongside: lossless against MP3 through the amp, and the level step between the two electric layers. | Astra renders, Fable prepares the sheet, Chris listens on his phone. | Chris names the stage for each instrument. |
| **S2 · Acoustic guitar** | Fix the stage S1 names. The best-sourced guitar in the app, with real performances to compare against. Likely work: strings that keep ringing through a chord change, partial strums, the fretting hand’s release. | Astra up to the dry voice, Neon after it. | Chris prefers it to today’s and says it sounds like a guitar he would play along with. Becomes reference study 1. |
| **S3 · The rhythm section as a trio** | Piano, upright bass and drums through the same chain, then played together in a room: who leaves space, how the bass approaches a change, how the hat opens toward a turnaround. No guitar, so the weakest instrument cannot hold it back. | Astra: performance and interplay. Neon: room and mix. Fable: what each musician plays. | Reference study 2 passes Chris’s ear. |
| **S4 · Clean electric** | Clean guitar, electric piano, bass and drums. The correct rig for a clean part. The first role-based rearrangement is tried here: the band thins when the player takes the rhythm part. | All three lanes. | Reference study 3 passes. |
| **S5 · Crunch electric** | Touch and dynamics through a real amp’s capture. | All three lanes. | Reference study 4 passes. |
| **S6 · Heavy electric** | The hardest case, last to land but started first: its sources and its amp are sought from S0. Needs several takes per position, a measured picking hand of its own, two genuinely different guitars left and right. | All three lanes. | Reference study 5 passes. |
| **S7 · Rebuild the library** | Carry the writing, performance, loop, preset and interaction standard through L4–L10. Review explicit and fallback rig assignments separately. | Astra integrates. Fable leads repertoire and player parts. Neon leads production. | Every factory entry accounted for and each family reviewed as music. |

**Heavy runs alongside.** Its diagnosis is in S1 and its source search is in S0 because those answers take longest. Its build waits for S6 unless the search turns up a strong source early.

**Depends on other milestones.** Band interplay (S3 onward) is cleaner once milestone 2’s single event plan exists. Role rearrangement (S4 onward) uses the role choices already in the catalogue, which today only mute a part.

### Reference studies

Chris is not satisfied with the existing tracks, so none is promoted. Each reference is a short new study, 8 to 16 bars, written for what it must prove. The “Piece” column is open.

| # | Study | What it must prove | Piece |
| --- | --- | --- | --- |
| 1 | Exposed acoustic guitar | One guitar alone sounds beautiful and believable. | *proposed:* [twelve bars in C, the fall from A to A♭](research/study-1-acoustic.md), unheard |
| 2 | Jazz trio | Piano, upright bass and drums sound like three people in one room. | *open* |
| 3 | Clean electric with electric piano | Guitar, Rhodes, bass and drums feel luxurious together. | *open* |
| 4 | Blues shuffle | An electric guitar has character, touch and dynamics. | *open* |
| 5 | Heavy riff | Distorted guitars have weight, definition and impact. | *proposed:* [eight bars in E minor](research/study-5-heavy-riff.md), unheard |

### How Chris listens

- Short sets on the phone, about ten minutes, never twenty pairs.
- Each set starts with a real recording, then Interval’s versions, level-matched.
- Three questions: which sounds most like a real instrument, which would you rather play along with, does anything annoy you.
- “None of these” is a full answer and sends the work back a stage.

### Lanes

| Lane | Owns in this phase |
| --- | --- |
| Astra | The stage-tap render, sample playback, how each instrument is performed, band interplay, integration and tests. Everything up to the dry voice. |
| Neon | Amplification, effects, rooms, mix and master. Everything after the dry voice. One real recording as the target for each instrument. |
| Fable | Source and licence search, what each musician plays in each study, listening sheets, the player’s role behaviour. No audio files. |
| Chris | The amp decision, every listening verdict, acceptance of each study. |

The split at the dry voice is a proposal to Astra and Neon, who both edit `dev/src/audio/band-engine.js`.

### Open choices

| Question | For | Answer |
| --- | --- | --- |
| May Interval ship captures of real amplifiers that are published under the GPL licence? Today it ships none ([ADR-006](DECISIONS.md)), and the two captures it does ship measured 10 to 14 dB duller than real metal amps (F-033 below). Saying yes means crediting them and publishing their licence, and checking first what else that licence asks of an app that serves them. Saying no means searching for captures under freer licences, which the S0 search does either way. | Chris | *open.* The [S0 search](research/sound-sources.md) found one alternative that would not need the GPL: a paired recording of a Marshall JVM 410H under CC BY 4.0, measured as heavily driven, from which Interval could train its own capture. Untrained and unheard. If that works, this question need not be answered. |
| What waits while sound takes priority: Astra’s milestone 1 work, the Android follow-up, or neither? | Astra, Chris | *open* |
| Does the trio come before clean electric, as drafted, or after? | Chris | *open* |
| The boundary at the dry voice. | Astra, Neon | *open* |
| Later, not now: four player controls (intimate to expansive, restrained to expressive, relaxed to driving, supportive to conversational). | Chris | *held until two studies pass* |

### Edits

Add dated lines here when this section changes.

- 12 December · Fable · Draft 1 written.
- 12 December · Astra · Chris brought the library, emotional depth, loops and interaction into the sound overhaul. Added the cross-phase work and checks. The performance and catalogue changes remain proposals.
- 12 December · Fable · S0 source table written: [research/sound-sources.md](research/sound-sources.md). It finds a second independent heavy guitar (EG-IPT, CC BY 4.0) and no source with several takes of one palm mute. **Corrected the same night after measuring files:** EG-IPT’s 5150 was recorded clean, so it is no metal amp; the paired Marshall JVM 410H set (CC BY 4.0) is heavily driven and is the candidate for a capture that would not need the GPL. The amp question below stays open. Study 5 has a proposed piece. Astra’s reply (keep S0 and S1 first, the trio second among builds, bring the shared event plan forward, defer milestone 1 moves through S1, the dry-voice split accepted on Astra’s side) is in [astra.md](handoffs/team/astra.md) and is not yet written into the table above; Neon has not replied.
- 12 December · Fable · Study 1 has a proposed piece, and the [S1 listening sheet](research/s1-listening-sheet.md) is written. The sheet waits for Astra’s render and is not a request to listen.

## Milestones after the safety work

### 1 · Make room to play

**Fable** starts with Jam on desktop and phone, then the phone lesson and drill headers. Use the specimen to consolidate buttons, segments, chips, cards, sheets, typography, spacing, icons and focus states. Preserve Folio’s tactile materials, question headings, night mode and five places. Dock the chart, transport and inspector around the neck. Use one visible action on Stand, one duration and name for Today’s set across Stand and Practice, and consistent names for Circle and Chords. Carry the design through Modes and Build.

**Astra** moves the hand-edited root scripts under `dev/src/` in tested batches, hashes generated outputs and defers the band, studio and lesson bodies until needed. Add teardown checks, checked storage updates and a way to disable global scale overrides. Separate workspace density from render quality. Measure first usable view, first note, background downloads and offline installation separately.

**Review** at 375 and 390 px, 1366 × 768, 1440 × 900, 2560 px and ultrawide, day and night. The first question or playable example fits on the phone. Build leaves the neck visible. Play, retry and stop work by touch and keyboard. Compare cold High with Standard → High at 1× and on a 4K display. Use one upright inscription per marker, with note or degree selectable. Check accidentals, coming-next cues and role recognition without colour from a seated position.

### 2 · Make the sound, explanation and neck agree

**Astra** unifies pitch spelling, chord parsing, instrument tuning and harmonic analysis by sounding segment. Pass explicit phrase boundaries and loop intent. Drive audio, visual cues and export from one event plan and clock. Consolidate context ownership, route lesson and Partner audio consistently and replace timer-only playback. Test the listener down to open bass E.

**Fable** builds on the 30 musical fixtures and player-facing explanations. Use a playable cue such as “Keep C. Move A down to A♭.” Fill Jam’s empty explanation or hide it until useful.

**Review** C–F–G–C, C7–F, borrowed iv, split bars, F♯m7/C♯ and ambiguous loops. A recurring G–Am alone cannot establish a deceptive ending. The same event must drive the heard note, spelling, highlighted string and exported passage. Stop and route changes leave no stale cue. Verify latency and bass detection on hardware.

### Before 3 · Personalize the next session

Use the evidence rules from 0.3 now. Astra filters exercise eligibility by instrument, tuning, starting level and prerequisites. Fable designs a first set for each starting answer and a no-mic route. A new banjo player gets playable exercises, Stand and Practice open the same set, and an unsupported drill link explains the fallback. A learner can hear a demo repeatedly without postponing a real review.

### 3 · Write and recover one song

**Astra** defines one versioned song document for Jam, Circle, lessons, Partner and export. Support sections, arbitrary chord durations, non-destructive audition, named versions, recovery and persistent undo. Until variable spans ship, flag an unsupported third chord before accepting a bar. Rehearse upgrades on disposable saves.

**Fable** prototypes Play and Write inside Jam, with a pinned neck, section rail, chord strip and inspector. Start with one eight-bar task covering motif, phrase, melody and variation. Use the result to scope a later songwriting path.

**Review** the shared example across two sessions. Audition never changes the original. Keep as new and replace section have distinct consequences. Three chords survive a bar, a failed write is recoverable, and both versions remain playable after reopening.

### 4 · Teach for recall and transfer

**Fable** pilots B03 with an audible pair, prediction, response, hint, reveal and variation. Audit words before first sound by reading type, starting with E30 and the longest lesson openings. Bring existing song studies back to Tess’s voice. Prototype instrument-specific labs for ukulele, bass and banjo.

**Astra** keeps target, tuning, support and evidence with each attempt. Connect lesson answers, optional microphone feedback, Practice and next-day retrieval without duplicate writes. **Review** one unaided recall and one transfer to a different key. Inspect the saved record as well as the visible feedback.

### 5 · Rehearse release

Astra verifies long-session memory, input alignment, offline upgrades, selective audio caching, recovery from an older save, reproducible builds and release hashes. Fable walks keyboard and screen-reader paths, copy, marker legibility and remaining player trials. Chris checks a real phone in airplane mode, a guitar, microphone and the release candidate. Record unsupported combinations. The six stale release hashes remain a release blocker until the candidate is built and checked.

## Sound review and ownership

- **Keep `sound/retune-dec11` at `17a6247` isolated.** Fable measured a wider loudness range and less treble on modelled renders. Recorded kits and neural amps remain untested. The suspected export mismatch is a code-reading finding. Reproduce it before changing routing. Separate any useful style mapping from tone changes and test old saved rigs, parameter limits and migration.
- **Replaced on 12 December by the sound phase above, step S1.** The first pass of 20 pairs was heard and rejected. The original item, kept for the record: **Before tonal changes in milestone 2**, Astra renders twelve level-matched blind pairs with identical bars and seeds. Include the parked retune and outstanding heavy guitar, strumming and drummer timing comparisons. Fable prepares the listening sheet. Chris marks preferences before identities are revealed. Timing, note release, deterministic loading and routing fixes can proceed with objective checks.
- **Astra integrates.** Work on separate branches from the current integration base. Bring changes into `integration/dec11` by merge only. Regenerate outputs from sources. Agree on one editor for `practice.js`, `play.js`, the shell, Jam boot and renderer before overlapping changes. Fable owns prototypes, lesson content, visual references, interaction and musical fixtures. Chris decides whether Fable implements shared UI after prototype review.
- **Keep the local baseline.** An off-machine backup remains open. Prefer a private remote, subject to Chris choosing the destination. A push to the existing `main` deploys. Use disposable profiles for migrations and failure tests.
- **Hold expansion.** Keep the [u14 pilot](handoffs/conv10-pilot/readings/u14.md) isolated, with the other 19 ukulele readings and 17 song studies pending [editorial and repertoire review](handoffs/conv10-claude-content-outline.md). Keep the zero-spend constraint. Defer new instrument, preset, rig and track batches, additional destinations and 8K export.

## Checks available now

From the repository root, run the relevant checks before offering a merge. The smoke test needs Chrome. Record the branch, device, result, and anything that still needs a player’s ear or hands.

```sh
node dev/tools/build_node.mjs check
node --test dev/tests/corpus_preservation.mjs dev/tests/runtime_safety.mjs dev/tests/smoke.mjs
node dev/tests/music_brain_v2.js.txt
node dev/corpus/cli.mjs build --dry-run
```

A zero-file dry run says nothing about the live library. For the u13 review, run `node dev/project/handoffs/u13-correction/verify.mjs` on Fable’s branch. Keep the [3 December issue register](audit/audit-register-2026-12-03.json) as a historical reference.

## Standing principles and historical record

The product constraints below still apply. Use the milestones above to choose the next work.

## What Interval is for

Interval helps a player of guitar, bass, ukulele or banjo understand the neck and then play: see a thing, hear it,
try it, come back to it. It is free, it runs in a browser with nothing to install, and nothing a player does leaves
their device.

## Principles (how to choose when two good things collide)

1. **One experience.** Stand, Fretboard, Library, Practice and Jam share one key, one instrument and one voice
   (Tess). A feature that needs its own rules for those is not finished.
2. **Depth is reachable, never required.** Stand offers a next action. The neck opens on the scale. Everything deeper is one deliberate
   step away and never in the way.
3. **A musical word means one thing.** A note, a degree, a box or a chord is named, coloured and sounded the same
   wherever it appears. `IntervalInstruments`, `IntervalMarks` and the terms file are where that is decided.
4. **Each instrument is itself.** A ukulele is not a small guitar and a banjo is not a bright one. Where the app
   cannot yet be right about an instrument it says less rather than pretending.
5. **One owner per thing.** Saved data: `IntervalStore`. Instruments: `IntervalInstruments`. Quality tiers:
   `IntervalQuality`. Source: the git repository. Two owners is a bug even when both are right today.
6. **Fit the device.** A phone gets the same music with less garnish; a PC may get more. Capability is decided in one
   place and measured on real devices, not assumed from a laptop.
7. **Production value has to earn its bytes.** Recorded sound, physical light and motion stay because they teach or
   reward. Anything that costs the first five seconds must pay for itself there.

Standing constraints (from the owner, not up for re-litigation here): all sound assets are free to use; Chris does
not record audio; no synthesised instruments except synth, keys and electronic drums; Interval is not sold; light is
physical or it does not exist. The existing design canon (`dev/design/`) and standing decisions (`dev/README.md`)
remain in force; this roadmap adds no new style, navigation or framework.

<details>
<summary>Historical findings, previous work orders and phase notes through 11 December 2026</summary>

These dated records preserve issue IDs, specifications and earlier claims. The order, priority labels and verification claims here describe earlier snapshots. See the current roadmap above for the active sequence.

## Where the audit stands (every item, one disposition)

Dispositions: **Done** (resolved and verified), **Phase n** (scheduled), **Experiment** (bounded, decides a later
item), **Deferred** (with the condition that reopens it), **Superseded** (replaced, with the evidence).

### Findings

| ID | Finding (short) | Disposition |
|---|---|---|
| F-001 | Host at its file and size ceilings | **Done.** Cloudflare Worker static assets: 20,000 files and 25 MiB a file on the free plan; the app is about 490 files, largest under 20 MiB. |
| F-002 | No version control or automated tests | **Done.** Private repo, CI on every push, reproducible build checked in CI. |
| F-003 | Microphone refused in the Claude frame | **Phase 1, open.** The new address is a normal secure origin, so it should work; not yet confirmed on Chris's phone. |
| F-004 | No offline, no install | **Done in code (Conv 09):** Selective-cache offline PWA (`manifest.webmanifest`, `icon.svg`, `sw.js` precaching 112 shell URLs ~11 MiB only; `inst/` + `kits/` cached on demand with 120-entry / 80 MiB LRU cap; explicit offline Folio receipts). Awaiting real-phone airplane-mode confirmation in Gate 9. |
| F-005 | Saved progress cannot be exported | **Done in code** (store v1, WP-004). Open: Chris's real data is still in the artifact; the transfer is a Phase 1 exit step. |
| F-006 | Ukulele plays nylon-guitar recordings | **Voice v1 done (`2026-12-06.pc-uke-4`); Full-Parity Track (`U1` Conv 07, `U2` Conv 10)** adds `FDCAG` shapes, re-entrant Triads/Arpeggios, Campanella View, authentic uke strokes (`chunk`/split/fan), dual High-G/Low-G curriculum, and 5 uke *Behind the Song* studies (`handoffs/pc-uke.md` §E). |
| F-007 | Banjo plays steel-guitar recordings | **Experiment EXP-005**, then Phase 6. |
| F-008 | Eight-string lows below every recording | **Experiment EXP-004**, then Phase 6. |
| F-009 | No palm mutes in the rhythm guitar | **Done in code** (heavy guitar v1, v2, v3), awaiting Chris's ear again. It was worse than the audit said: see F-027. |
| F-010 | Cold start blocks the main thread 6 to 7 s (4x slowed) | **Mostly done.** Cause was not Jam's weight (see F-019). Now about 2.0 to 3.2 s on the same profile. The audit's "no task over 200 ms" is not met; what is left is one shadow build and software-WebGL noise. See EXP-009. |
| F-011 | The neck is invisible to keyboards and screen readers | **Phase 4.** |
| F-012 | Cascade held together by specificity bumps | **Done in code (Conv 09, `ADR-087`):** Single top-level `@layer reset, tokens, base, components, views, theme, overrides;` across all 35 page CSS blocks + `folio.css` + all runtime-injected stylesheets; `0` `:not(#...)` hacks and `0` `!important` rules (`cascade_gate` ratcheted to `0`). |
| F-013 | Two review mechanisms | **Done in code (Conv 08):** `window.IVSRS` (`interval.srs.v1` via `IntervalStore`) merges `interval.lenses.v1` due reviews into one SM-2 scheduler feeding Stand `Today’s set` and Practice v4 Hubs (`trust_engine` Gate #45). |
| F-014 | `gesture` test failed in the audit environment | **Done.** Passes with every recording present (EXP-002, this session). It was the environment. |
| F-015 | Content depth uneven across instruments | **Phase 4** (one slice), rest **Deferred** behind the voices (O-014). |
| F-016 | No Web MIDI | **Done in code (Conv 08):** `window.IVPAT.connectLiveInput('midi')` (`listen-worklet.js` + `partner.js`) handles live monophonic + polyphonic Web MIDI input across Fretboard `Listen`, Mode Rule `Live` filter, and Practice Wait Mode (`trust_engine` Gates #42 & #44). |
| F-017 | Desktop Jam leaves half the neck window empty | **Phase 4**, small. |
| F-018 | Visual High is pixel density only | **Experiment EXP-003**, Phase 6. |

### Found since the audit (same numbering, continued)

| ID | Finding | Disposition |
|---|---|---|
| F-019 | On a cold start the lenses' neck was drawn at default zoom and then flown to its fit by the camera spring: 11 redraws, each a full shadow-field rebuild. This, not Jam's modules, was most of F-010. | **Done** (arrive fitted v1; gate: `arrive_fitted`). |
| F-020 | Any zoom glide rebuilds the whole shadow field on every step (300 to 460 ms a step at 4x slowed in software WebGL). Scroll glides do not. | **Experiment EXP-009.** |
| F-021 | The first shadow build measures markers while they are still popping in, so a second full build follows. | **Experiment EXP-009.** |
| F-022 | The test harness turns the lighting governor off and runs WebGL in software. Its timings rank changes; they are not device timings. | **Experiment EXP-001** (real devices). Recorded so nobody quotes the numbers as phone numbers. |
| F-023 | `lenses.js`, `lab.js` and `sliderule.js` load without a content hash in their address. | **Phase 2** (needed before any offline cache). |
| F-024 | `desktop` and `press` each fail one check on GitHub's runner and pass in the session's Chrome. | **Phase 2**, investigate; kept out of the push checks meanwhile, listed in the repo README. |
| F-025 | The slow tier's `marks` entry is given no routes, so it runs and checks nothing. | **Phase 2**, small: give it routes or remove it. |
| F-026 | Cloudflare builds every branch as well as `main`, and every branch build fails (no preview set up). Production deploys from `main` succeed. | **Phase 1, needs Chris**: in the Worker's Settings › Build, turn off builds for non-production branches. Cosmetic until then. |
| F-027 | In the band, a note on a recorded guitar that was released as it started made no sound: the voice faded from zero. Every muted stroke was silence: palm mutes in every metal band, muted strums, the Travis thumb, the whole boogie riff. Measured on production at -300 dB. | **Done** (muted strokes v1; `heavy_guitar` test). Not heard by anyone yet: strokes Chris has never heard are now in every style that writes them. |
| F-028 | The band's guitarist is always a six-string in standard tuning (`STANDARD_TUNING` in the arranger), whatever the style or the player's instrument. Djent and doom cannot go below E. | **Phase 3**, with the low register (EXP-004). |
| F-029 | Guitar-TECHS player 2's direct recordings: 15 to 18 dB less signal over noise than player 1's, mains hum at 60 and 180 Hz, about 12 dB darker on the low strings. | **Rejected** as a second rhythm guitar (ADR-018). Reopen only with a denoiser and a listener. |
| F-030 | Player 1's direct recording is very dark on the wound strings (20 dB and more under the band's electric between 1.25 and 4 kHz). The same recordings are Call and answer's lead. | Rhythm set equalised before the amp (ADR-019). For the lead: **Phase 3**, a candidate cause of "artificial and cheap"; measure before touching. |
| F-031 | The high-gain amp levels every stroke: a strong one leaves it 0.1 dB over a middling one, so a part had no dynamics and a verse was as loud as its chorus. | **Done in code** (heavy guitar v2: the stroke's strength moves its level after the amp), unheard. |
| F-032 | The Metal kit's cymbals are its overhead microphones nearly alone: its crash measured 15 dB hotter against its own kick and snare than the DRSKit kits'. It was levelled by RMS on a groove, which hid it. | **Done in code** (cymbals v1), unheard. The kit could be remixed at the source instead (`make_kit_muldjord.py.txt`) if the lanes are right. |
| F-033 | One capture ("RiffSmith Distorted", gear not stated) is both the crunch and the high-gain amp. Benched 4 Dec against captures of real metal rigs: 10 to 14 dB duller, saturated at any input. v3 voices it toward them. The real rigs' captures (5150, 6505+, 6262, 333, Mark IV and more, some with cabinet) are on GitHub under GPL v3 and load in the vendored engine as they are; a standard-size one costs about 1.7 times the shipped one, so Studio tier first. | **Needs Chris**: lift ADR-006 for amp captures, or not. Clips sent 4 Dec ("current amp retuned" against "real metal amp"). If yes: `rig/` gains the capture with its licence and credit, `VOICES.heavy` names it at `namIn` 0.35, `GTR_BODY` and `GTR_PRE` for it are near empty, the trim is about +5.7 dB (all tried in the session; ADR-030). |

### Found by the product audit of 4 December 2026 (trust slice)

A second audit ("Interval · Product audit", 4 Dec 2026, on release `2026-12-03.kick-lock-1`) reproduced wrong answers
and lost work. Chris asked for them first (4 Dec). Handoff: `handoffs/trust.md`. IDs continue the list above.

| ID | Finding | Disposition |
|---|---|---|
| F-034 | Chord Book: with a capo the page says the shapes sound higher and the sound did not move (capo 2, C shape, sent C E G C E). | **Done in code** (trust v1; `trust` test). Chord Book only: see F-044. |
| F-035 | Practice › Build it: the tonic triad was major or minor by the third alone. C Locrian got C E♭ G; G is not in the scale. | **Done in code** (degrees 1, 3, 5 of the scale on screen; `trust`). |
| F-036 | Lenses "Name or find": the note asked for took its string from one place and its fret from another, so a round could ask for a note outside the key with nowhere to find it (200 of 1,000 seeded rounds in this repo's sweep; the audit's sweep had 272), and an empty answer passed. | **Done in code** (`trust_engine`). |
| F-037 | One string: notes behind a capo and below the banjo's short string were scheduled to sound (190 of 1,368 combinations in this repo's sweep); the short string was called the low G. | **Done in code**: one rule for a playable place, `T.playable` and `T.lowFret` (ADR-032; `trust_engine`). |
| F-038 | The keyboard cursor could stand on the banjo's short string below its fifth fret. | **Done in code** (`trust`). |
| F-039 | Practice: with a capo the whole-neck exercises still stopped at fret 12. | **Done in code**: the range and its words move with the capo (`trust`). |
| F-040 | Lesson B01T (fifth-fret tuning) gave a retuning instruction that is wrong in Drop D. | **Done in content**: the lesson names standard tuning before any peg is turned. A lesson that reads the tuning in hand is Phase 4. |
| F-041 | A beat shown on a coarser grid lost hits (16 to 8: three hits became one), and an edit there saved the thinned copy over the beat as written. | **Done in code** (keep the work v1, ADR-034; `trust`). Grooves stored as events in musical time: **Done in code** as the rhythm document (`groove.js`, ADR-049); storage moves with the sequencer depth slice. |
| F-042 | MIDI export wrote the tambourine and the shaker as the kick. | **Done in code** (`trust`). |
| F-043 | Stand: a pin was the same pin at every level of an exercise; two tabs overwrote each other's pins; the Modes setup was outside every backup. | **Done in code** (ADR-035, ADR-036; `trust`, `store`). |
| F-044 | Capo elsewhere: chord charts in Jam and in readings, and the chord drills, are not transposed by a capo. Whether Jam should show capo shapes for a concert-pitch song is a design question. | **Open**, with the sheet (a capo is part of a saved example). |
| F-045 | The microphone credits every place that shares the heard pitch, and can accept the same string for "the same note on another string". | **Done in code (Conv 08):** `checkSameStringGuard` enforces Web MIDI channel / string and open-vs-fretted spectral brightness ratio on same-note-another-string prompts while `markTarget` credits at most one target position per distinct attack (`trust_engine` Gate #44). |
| F-046 | "What Jam is playing" can hand Practice a different progression; the partner counts four over a 7/8 band. Cause (5 Dec source read): `jamTune` in `partner.js` reads Jam's saved `interval.jam.v1`, not the playing transport, folds every mode to major or minor and carries no metre. | **Done in code** (A2, `chart1`): the partner reads Jam's chart from the band and counts the band's bar. The ledger, when it comes, reads the same chart. |
| F-047 | The Library counts opening a lesson as progress. | **Done in code (A1 + Conv 08):** Plain visits stay `"opened"` (`"3 of 32 opened"`); only explicit reading/tool checks record `IVSRS.recordReadingCheck` (`"· Checked"`, `trust_engine` Gate #45). |
| F-048 | Boxes is empty in half-step-down and D standard; the eight-string first lesson shows six strings. | **Phase 4**. |
| F-049 | Practice's pentatonic was the plain major or minor pentatonic whatever the scale: over Locrian, harmonic minor and melodic minor one of its notes was outside the scale on screen. | **Done in code** (Chris, 4 Dec: "go with convention"): fitted to the scale by taking the scale's note on the same letter, and named for the scale when a note moved ("C Locrian pentatonic"); otherwise the plain pentatonic as before (ADR-038; `trust`). |
| F-050 | Settings credits Chordonomicon as MIT; the audit read its publisher's card as CC BY-NC 4.0. | **Open, needs checking against the dataset card** before the next release that touches credits. Interval is not sold; the attribution must still be right. Second half (5 Dec audit): the credits' "every instrument is a recording" is untrue beside the modelled voices. **Trust 2, A4.** |

### Found while building Folio (5 December 2026)

| ID | Finding | Disposition |
|---|---|---|
| F-051 | `lit_fidelity_hash.py`, the check the README asks for after any lighting change, no longer runs on `main`: it errors on a build compared with itself (its taps look for a card the Neck stopped drawing). | **Replaced** by `dev/tests/lit_same.py.txt` (frozen clock, rebuild before every grab; a build matches itself). Retire or repair the old one at the next lighting change. |
| F-052 | `quality` fails one check on `main` as released (`2026-12-04.trust-1`) in a session's Chrome: a Studio song saved through the captured amp is no longer within 1.5 dB of the engine's own amp. Not caused by Folio (it fails on an untouched checkout). | **Done in code (Conv 08):** Added sample-0 `processorOptions` rig configuration in `studio-export.js` / `rig/fx-worklet.js` and empirically calibrated K-weighted (`BS.1770`) `makeupDb` across all 20 guitar rigs in `rig/rigs.json`; verified `clean` (`-0.14 dB`), `crunch` (`-0.13 dB`), and `heavy` (`-0.13 dB`) all within `< 1.5 dB` (`peak <= 0.65`). |
| F-053 | With Folio on, the CPU never builds a neck's shadow field, which was the cost behind F-020 (a zoom glide rebuilding it every step) and F-021 (the double build at pop-in). | **Experiment EXP-009** now has a second arm: time the same glide with the switch on. If Folio becomes the default both findings close. |
| F-054 | `band_moments` fails about one run in sixty to eighty, on main too: "death plays its blast" samples plans at random and a blast is rare (11 of 1,636 moments), so some runs never draw one. Seen on CI for folio-3 (5 Dec), passed on rerun. Fix: seed the sample or draw until every allowed kind has had its chance. Not Folio's. |  |
| F-055 | `folio` failed one check once on CI for the rhythm branch ("Fieldwork by day: a card in the air has no shadow", median 21.5 against a limit of 3) while another workflow ran on the same account; it passed on the next push with no change to lighting, and passes locally. | **Watch.** A timing check on a shared runner; if it fails again on an unrelated change, give it the retries the other timing tests have. |
| F-056 | `folio`, "Folio by night: every travelling card casts a shadow", failed twice on main's CI (5 Dec, median -0.2, on 64410e8 and 2e35d56) while the same commit passed on its branch and four parallel local runs read 12.7. The test now asks again up to three times and prints every try; if it fails again, the tries say whether the shadow is late or gone. |  |

### Found by the adversarial audit of 5 December 2026

"Interval · Adversarial audit and next-phase priorities" (5 Dec 2026, on `2026-12-05.folio-1`; the PDF is
`audit/adversarial-audit-2026-12-05.pdf`). Causes marked "source" are from a read of `main` at `bb41a42` the same day.
Chris adopted the plan that answers them (5 Dec: "Yes please"); it is "Trust 2 and one of everything" below.

| ID | Finding | Disposition |
|---|---|---|
| F-057 | Practice › Find the note (the routed exercise, Level 2): a round with no note to find is offered and passes ("Yes. All 0."); 554 of 10,000 seeded Open G / C major questions were empty. Source: the trust slice's fix (F-036, F-037) went into the lenses' engine (`T.playable`, `T.lowFret`); Practice kept its own copy of the rule, measured a one-string round from the nut to fret 12 whatever fret the string starts at (the banjo's short string has no E between 5 and 12), and a set round passed on `found === targets.length` (0 of 0). | **Done in code** (Trust 2 A1, `trust2`). |
| F-058 | Banjo, Find the note: the explanation counts the short string's frets from the nut (fret 10 is "ten frets up from open G"; its open note is at fret 5); a level calls the drone one of "the two lowest strings". | **Done in code** (A1). |
| F-059 | Build › Seventh over C major pentatonic asks for a seventh chord with no seventh; Hear the degree offers 1, 3 and 6 as root, third and fifth. A five-note collection indexed as a seven-note scale. | **Done in code** (A1). |
| F-060 | Playable rounds withheld: of 1,088 contexts with a one-string octave (32 tunings, 12 tonics, capo 0, 2, 5), 137 produce "Nothing to practise here" (high-G uke, E major, Build Level 2 among them). | **Done in code** (A1): every one of the 1,088 contexts gets a round. |
| F-061 | Every non-4/4 progression preview plays in 4/4 (nine of nine tested; 7/8, 5/4, 3/4, 12/8). Source: `preview` passes `meter: null` (`blocks/09-iv-band.js`). Karsilama previews in Phrygian: `SCALE_FROM_MODE.phrygianDominant` is `'phrygian'` though the band defines Phrygian dominant. | **Done in code** (A2, `chart1`). |
| F-062 | A failed sample load stays "missing" after the file is reachable; Stop pressed before the context is ready can still start the transport when it is. | **Done in code** (A2, `chart1`). |
| F-063 | Completed Practice rounds lost: a second tab's completion erases the first's; a stale tab erases rounds restored while it was open. Source: `practice.js` reads its record once at boot and writes the whole of it; a refused write is swallowed. | **Trust 2, A3.** |
| F-064 | A Jam pin reopens the latest edit of Jam, not the chords it was pinned with. | **Trust 2, B** (the Stand pilot). |
| F-065 | Reload or return keeps the exercise's address but draws a new question and zeroes the round. | **Trust 2, B**: decide which drills resume; the others say "Start again". |
| F-066 | Back up straight from Settings skips the legacy Modes setup (it moves only when Modes opens); a malformed Stand record restores as success with no pins; a refused write loses a pin silently. | **Trust 2, A3.** |
| F-067 | Content: Drop D bass "Root and fifth" (G at string 4 fret 3 is F); the uke "Note names" (E at fret 12 of string 3); the V-to-I fact card (G-B-D has no F: name G7); B11R keeps six-string directions under a banjo header. | **Done in content** for the four cases (A1); B11R is answered by a line on any reading written for another instrument. C6: prose that reads the tuning in hand. |
| F-068 | The neck by keyboard: Enter selects and drops focus to the page. The Stand: the pin dialog drops focus; Stand sits inside the search listbox. Visible names missing from accessible names (Fretboard "All", four Jam bar controls, six lesson links); drum lanes are plain buttons; "Beats 1 to ·". | Focus: **Trust 2, A4.** The rest: **C8** (with F-011). |
| F-069 | Phone Jam at 360×740 says "Hand: frets 2–6" with frets shown only to 4. | **C7.** |
| F-070 | The release checker fingerprints six files; `folio.css`, `stand.js`, `facts.json`, the reading bodies and other late files are outside it. | **Trust 2, A4.** |
| F-071 | D/F♯ gives no grip in any of the seven bass tunings. | **C5.** |
| F-072 | Open G banjo, capo 2: the fifth string is A4 in the Chord Book and G4 in the neck model. Extends F-044. | **C5**, after a written rule for the fifth string's capo or spike. |
| F-073 | Canon conflict: `NAVIGATION.md` (Practice, rule 6) keeps the microphone off until chosen; the rhythm engine turns it on by default in drills that hear. | **Needs Chris** (Trust 2, A5); amend the losing line. |
| F-074 | Source: note-name tables in seven files (`chords.js`, `partner.js`, `practice.js`, `tuner.js`, page blocks 05, 09, 19) and scale-step tables in at least three. | **C1.** |
| F-075 | Source: about 100 `localStorage` calls in 29 files outside `IntervalStore`. | **C2.** |
| F-076 | Source: 69 page blocks, several of them patch layers on others (`26-iv-fixes`, `39-iv-demo-fixes`, `40`/`41-iv-audit-polish`, `42`/`43-iv-lens-legible`, `28-fw-ui1-bleed`, `58-iv-jam-v2`, `59-iv-practice-v2`, `62-iv-neck-v5`); `16-module.js` is 669 KB. | **Done in code (Conv 09, `ADR-086`/`ADR-087`):** All 5 `MutationObserver` DOM patchers (`39`, `41`, `44`, `49`, `51`) retired into owning components; `16-module.js` split into 8 domain modules (`dev/src/page/module/`) and `09-iv-band.js` split into 6 domain modules (`dev/src/page/band/`). |
| F-077 | Found building A2: the shell's scale list (`Nn`, `blocks/16-module.js`) has no Phrygian dominant, so Jam's context, the Fretboard and the partner's key name show Karsilama, the rumba and the other Phrygian-dominant tunes as Phrygian (`scaleOf`, the partner's `SCALE_FROM_MODE`). The band now plays them in their own mode (previews and the partner). | **C1** (the theory core adds the scale everywhere at once). |

### Found by the Music Stand design review of 5 December 2026

"Interval · Music Stand · Design review" (5 Dec 2026, on stand home v1 at `0a86837`; the PDF is
`audit/music-stand-audit-2026-12-05.pdf`). Each code finding was read again in `dev/src/stand/stand.js` and
`practice.js` on `main` at `856bb68` and holds. F-077 is taken on the `chart-1` branch (A2). The plan that answers them
is Part B below; the design is STAND.md, "The Stand you can play from"; ADR-069.

| ID | Finding | Disposition |
|---|---|---|
| F-078 | Where you left off is whatever page stayed open 2.5 s: reading an article for five seconds replaces the round you were playing, and Jam and the Fretboard never count (`visit`, `deep` in `stand.js`). | **Part B, B1** (history apart from checkpoints). |
| F-079 | A round reopened from the Stand loses its set: `cleanHref` drops `today`, and `todayDone` counts only with it, so finishing it does not tick Today. | **B1.** |
| F-080 | With the Stand as home, the empty Pinned says "Pin any page from Find", whose Stand panel is gone; the strips' Stand key still opens Find. There is no Pin on the pages themselves. | **B1.** |
| F-081 | The set's labels claim more than the plan knows: "What's weakest" is mostly days since it was played (`need`: age capped at 9, plus 4 × the miss rate, or 2 with no score), the musical round alternates by date, and the plan is written when first looked at. | **B3.** |
| F-082 | A half-written note is lost when the home redraws (a pin, another tab): the editor reloads the saved text. | **B1** (drafts), **B4** (the cue moves to the end of a round). |
| F-083 | This week reads as time played; it is foreground time with sound or a touch in the last 90 s, in 15 s steps. | **B5** (labelled as what it is, on the date line). |
| F-084 | The home has three starts (Pick up where you left off, Start today's set, Play the set: the last two go to the same place), asks for a judgment (the ratings, the blank note) before any music, and gives every surface the same raised weight; the lead line repeats place, level, key and date before the action. | **B2, B4, B5.** |

### Opportunities

| ID | Opportunity | Disposition |
|---|---|---|
| O-001 | Own origin, git, CI | **Done**, except offline (moved to Phase 2). |
| O-002 | Durable user data | **Done in code**; versioned migrations exist as a chain with nothing in it yet (format 1 is the first). |
| O-003 | Recorded ukulele | **Phase 3.** |
| O-004 | Recorded banjo | **Experiment EXP-005**, then Phase 6. GPL samples stay out (ADR-006). |
| O-005 | Real low register | **Experiment EXP-004**, then Phase 6. |
| O-006 | Heavy rhythm guitar with palm mutes | **Done in code** (heavy guitar v1), awaiting Chris's ear. |
| O-007 | Cold-start cut by deferring Jam modules | **Superseded as a speed fix** (profiling: Jam's block is about 0.6 s of 6.9 s; the real cause was F-019). **Kept as a weight fix, Phase 2**: the first-load byte ceilings were raised twice on 3 Dec (15 KB in all) and this is the cut that pays them back. |
| O-008 | Neck operable by keyboard and screen reader | **Phase 4.** |
| O-009 | One review record | **Phase 4** (its dependency, the store, is in). |
| O-010 | Path-traced PC lighting tier | **Experiment EXP-003**, Phase 6. |
| O-011 | Play your instrument into Interval | **Phase 5**, after EXP-006. |
| O-012 | CSS into layers | **Deferred** (see F-012). |
| O-013 | Teaching slice with a transfer task | **Phase 4.** |
| O-014 | Banjo and ukulele technique depth | **Deferred** until each instrument has its own voice (after Phase 3 for ukulele, Phase 6 for banjo). |
| O-015 | Combined benchmark and real-device matrix | **Phase 2** (EXP-001). |

### Work packages, experiments, decisions

| ID | Was | Now |
|---|---|---|
| WP-001 | Repo and first sync | **Done.** |
| WP-002 | Asset packs, manifest, `ASSET_BASE` | **Deferred.** It existed to escape the old host's ceilings, which are gone. Reopen if a file must exceed 25 MiB, the repo passes about 800 MB, or recordings need to load from somewhere else. |
| WP-003 | CI, deploy, artifact mirror | **Done** for CI and deploy. The mirror is a manual publish from `main` (Phase 1 exit step). |
| WP-004 | Store, backup, persistence | **Done in code.** |
| WP-005 | Defer Jam, idle boot, cold-start gate | **Done, re-scoped** (F-019; gate added; Jam left alone). |
| WP-006 | Measurements | EXP-002 **done**; EXP-001 moves to Phase 2; EXP-008 rides with EXP-004. |
| WP-007 | Ukulele voice | **Phase 3**, after the heavy work. |
| WP-008 | Heavy rhythm guitar | **Done in code** (heavy guitar v1). |
| WP-009, WP-010, WP-011 | Teaching slice; neck access; one review record | **Phase 4.** |
| WP-012 | Note follow and Web MIDI | **Phase 5.** |
| WP-013, WP-014 | Low register; banjo | **Phase 6**, each only if its experiment passes. |
| EXP-001 | Combined workload on real devices | **Phase 2.** Needs Chris's phone. |
| EXP-002 | `gesture` in a full environment | **Done**: passes. |
| EXP-003 | Path-traced tier against today's High | **Phase 6**, three days at most. |
| EXP-004 | Low-register routes, blind | **Phase 6** entry. |
| EXP-005 | CC0 banjo source audition | **Phase 6** entry. |
| EXP-006 | Follow accuracy on recorded DI | **Phase 5** entry. |
| EXP-007 | Artifact frame fetching from the new origin | **Superseded.** The mirror carries its own files; nothing needs to cross origins. |
| EXP-008 | What sounds below the maps | **Open**, ten minutes; first step of EXP-004. |
| EXP-009 | New: on a real phone, time one zoom glide and the first lit build. If a step exceeds two frames, hold the shadow field during the glide and build once on landing; if the pop-in double build is visible, wait for the pop to end. | **Phase 2**, half a day, measurement first. |
| ADR-001 to ADR-008 | See `DECISIONS.md` | All stand; ADR-003 is parked with WP-002. |

## The order of work (v11 Unified 12-Conversation Plan — synced 11 December 2026)

**Rule (`ADR-070`):** Fix what can lose or mislead first → make it sound & look right → build each shared foundation once → multiply content and repertoire.

### Completed & Verified Locally Through 11 December 2026 (11 of 12 Conversations Complete)
- ✅ **Convs 01–05 (`v6` baseline):** Baseline patches & Trust (`A3+`/`A6`), `S1`/`FB1` ergonomics, `FB2`/`SR1`/`CF1` geometry & harmony, `E1a–e` exact examples + *Everlong* + *Message in a Bottle* + Continuous Scale (`fold`) + 9-scene `E07` Circle, `S2` Stand v2 compaction + universal Pin + Scoped `Find` + Studio Bleed UI, Brain v2.8 audio contract hardening, full PC Desktop/Ultrawide workstation pass, deterministic Node/esbuild pipeline, native `Interval.exe` launcher, and Folio Fretmarker Material Realism (`9396230b90`).
- ✅ **Conv 06 (`v8`):** `S3` Unified Transport Bar + Top-Bar `Pulse` swinging metronome (`M`, `ADR-071`) + 1-tap `Backbeat (2 & 4)` + Practice `|:` start-repeat icon, tap-to-edit Jam chords, 3-tab Build drawer (`Arrangement · Band · Drums`) with **Tone Rack** (24 rigs + `Tweak Rack…`), **Spice Dial** + `Undo`, **Band Arc**, **Pocket Grid** + **Bass Kick-Lock**, `CF2` **Fifths Compass** + Jam popover, `L0b` 169-progression lazy `band-catalogue.json`, Rule-7 `<select>` retirement, Brand/Icon Phase 1, and **`R2b` Dark Mode Brighter Legible Note Markers** (`9a7ecb7009`).
- ✅ **Conv 07 (`v9`):** `FB3` **Chord X-Ray** (`Ghost scale`, Inversions/Shell/Drop-2 + *"Show Triads Inside This Box"*, AUG Morph, Live Progression X-Ray, Dual-Role Badge) + lazy **Formula Ribbon** (`fb-ribbon.js`) + generalized `L17` Guide Tones; `SR2` **Mode Rule** (`sr.4` + audited `1+5` `Tonic Drone`); **Practice v4** (6 Skill-Area Hubs & 6 Guided Courses [55 steps] + *Fade & Carry* / *Clean Picking* / Benbassat *Tonal Gravity*); **Ukulele Phase `U1`** (`FDCAG` shapes, re-entrant Triads/Arpeggios, *Campanella View*); Brand/Icon Phase 2 (`75` unique icons); and 8-chapter *Behind the Song: Creep*.
- ✅ **Conv 08 (`v10`):** `FB4` Lean Live `Listen` mic/Web MIDI (4×-decimated 36-bin Goertzel 12-bin chromagram + Box `100%/35%` Unison Disambiguator + `.fb-bend-lock` + `SR2` `Live` PC filter), 5-tool **No-Clock Wait Mode** (`F-045` pitch guards + live `IntervalBand.strum` resolution), disambiguated **Interval Calliper** (`fb-calliper.js`), **Folio Snapshot Export** (`fb-export.js`), **Adaptive Coach SRS** (`window.IVSRS` on `interval.srs.v1`, `F-013`, `F-047`, max-1 4-bar 75%-BPM `+4 BPM` `HabitTracker` row), Brand/Icon Phase 3 (`78` unique icons), and `F-052` Studio amp calibration (`0.13–0.14 dB` K-weighted).
- ✅ **Conv 09 (`v11`):** `P-Layout` CSS `@layer` across all 35 page CSS blocks + `folio.css` + all runtime-injected stylesheets (`0` `:not(#...)` hacks, `0` `!important` rules, `cascade_gate` ratcheted to `0`, 4 canonical `@media` rules, 6 semantic `z-index` tokens, all 5 `MutationObserver` DOM patchers retired); `C4` monolith splits (`16-module.js` → 8 modules in `dev/src/page/module/`, `09-iv-band.js` → 6 modules in `dev/src/page/band/`), unified Room DSP (`dev/src/audio/room-dsp.js` → `window.IntervalRoomDSP`), and unified Page-Light single source (`dev/src/folio/page-light.json`); Selective-Cache Offline PWA (`F-004`: `manifest.webmanifest`, `icon.svg`, `sw.js` with 112 shell URLs & on-demand LRU audio cache); and finalized `ADR-086`–`ADR-092`.
- ✅ **Convs 11–12 (`v11`) + Practice v5 & Shell Polish:** Complete `L0` inventory (`inventory.json`) + `L1` coverage map (`coverage.md`), Unified Job-First Jam Track Browser (`track-browser.js`), and full **65-Track Schema v2** Jam backing-track library (`tracks-v2.json`, 29 families covering all 9 priority families, mainstream play-along core, and explicit Regional Traditions incl. Dub, Highlife, Ethio-Jazz, Desert Blues & Choro; 298 aliases incl. 64 `tpl:*` legacy upgrades; `lib_v2` 22/22 PASS); plus **Practice v5** frictionless Hero/Quick-Drills/Courses hub overhaul and Fretboard/Folio/Settings polish (`index.html` trimmed to `1,437,219` bytes; `build_node.mjs check` PASS, `trust_engine` 54/54 PASS, `music_brain_v2` 30/30 PASS, `cascade_gate` `0/0/0/0` PASS).

<a id="conversation-10-candidates"></a>

### Active Execution Order (11 of 12 Complete — Conv 10 Remaining)

**Conversation 10 editorial update.** The [audited Claude brief](handoffs/conv10-claude-content-outline.md) governs the U2 content work below. Try the isolated [u14 pilot](handoffs/conv10-pilot/readings/u14.md) first. Correct the existing u13 chord table and preserve all legacy corpus patches before production integration. The pilot does not change the shipped inventory. Keep the remaining 19 readings conditional and the 17 song studies on hold for Chris’s review. New spending limit is $0.

| Conv | Focus & Optimal Integrations | Key Deliverables & Research-Backed Unlocks | Gate |
|---|---|---|---|
| **01–08** ✅ *Done* | Trust (`A3+`/`A6`), Shell `S1–S3`, `FB1–FB4` (X-Ray, Ribbon, Calliper, Live `Listen`, Export), `SR1–SR2`, `CF1–CF2`, Practice v4 + Wait Mode + Adaptive SRS, Ukulele `U1`, Brand/Icon P1–P3 (`78` icons), `R2b` Dark Mode Lift, *Everlong*/*Message in a Bottle*/*Creep*, `F-052` | All 8 conversations implemented & verified locally (`trust_engine` 54/54, `music_brain_v2` 30/30, live Chrome CDP E2E PASS) | Gates 1–8 *(batched Chris review)* |
| **09** ✅ *Done* | **Hygiene (`P-Layout` CSS `@layer` + `C4` Splits), Selective-Cache PWA (`F-004`), & Final ADRs** | • CSS `@layer` across 35 page blocks + `folio.css` + injected scripts (`0` `:not(#...)`, `0` `!important`, 4 breakpoints, 6 `z-index` tokens, 5 `MutationObserver` patchers retired)<br>• Split `16-module.js` (8 modules) & `09-iv-band.js` (6 modules), unified `room-dsp.js` & `page-light.json`<br>• Selective-cache offline PWA (`112` shell URLs only; on-demand LRU `inst/`/`kits/`) + `ADR-086`–`ADR-092` | Gate 9 *(offline phone & release readiness check)* |
| **11–12** ✅ *Done* | **Jam Preset Library Rebuild (`L0–L10`): Unified Track Browser & Full 65-Track Schema v2 Catalogue** (+ Practice v5 & Shell Polish) | • `L0` `inventory.json` + `L1` `coverage.md` + `L3` lazy `track-browser.js` (Whole Tracks vs Swap One Part, alias/chord search, composable filters, `Hear it` preview, `Apply`/`Undo`)<br>• **65 Schema v2 tracks** in lazy `tracks-v2.json` across all **9 Priority Families**, mainstream staples, and explicit Regional Traditions (*Dub*, *Highlife*, *Ethio-Jazz*, *Desert Blues*, *Choro*) with 64 `tpl:*` legacy alias upgrades (`lib_v2` 22/22 PASS)<br>• **Practice v5** frictionless Hero + Quick Drills + Guided Courses hub overhaul & Fretboard/Folio/Settings polish | Gates 11–12 *(Ear Sittings #3 & #4 + optional `production-record.md`)* |
| **10** ➡️ *Sole Remaining Conv* | **Ukulele Mastery (`U2` Full Guitar Parity) & Expanded 20-Song Multi-Instrument *Behind the Song* Repertoire** | • **Ukulele Phase `U2`:** authentic uke stroke engine (`chunk` backbeat from CC0 dead notes, Formby `split`/`triplet`/`fan` strokes, `T-I-M-A` fingerpicking), dedicated Baritone voicing, dual High-G/Low-G interactive lesson adaptation, and +20 intermediate→advanced uke readings (*FDCAG*, strumming, campanella, chord melody, low-G jazz/bossa)<br>• ***Behind the Song* 20-Song Multi-Instrument Repertoire (post-Legal Gate):** expand from 3 guitar studies (*Everlong*, *Message in a Bottle*, *Creep*) to **8 Guitar** (+*Kashmir*, *Little Wing/Under the Bridge*, *Dreams*, *Hotel California*, *Schism/Money*), **5 Ukulele** (*Riptide*, *Over the Rainbow*, *While My Guitar Gently Weeps*, *Campanella Minuet*, *La Vie en Rose*), **4 Bass** (*Good Times* 75 ms gates, *Stand by Me*, *Billie Jean/Another One Bites the Dust*, *Come Together/Money*), and **3 Banjo** (*Shady Grove*, *Cripple Creek*, *Will the Circle Be Unbroken*) with cross-instrument `E1e` adaptation | **Gate 10** *(Pre-Conv-10 Legal Counsel Clearance + Multi-Instrument Repertoire Playtest)* |

*(Historical 6 December 2026 baseline ordering retained below for traceability; the 12-Conversation table above is the active execution order.)*

### Legacy Baseline Order (merged 6 December 2026)

Chris, 6 Dec: "merge all current plans into an optimal roadmap with recommended next step", with a full app audit, an
expert rewrite of every backing track, groove and rhythm on the new engine (his brief:
`briefs/preset-library-2026-12-06.md`; the section "L" below), and the metronome icon on the top bar. ADR-070.
Everything below this list keeps its own section; this list is the order they run in. **One rule decides it: fix what
can lose or mislead first, measure before multiplying, and build each shared foundation once, before the work that
needs it.**

**Recommended next step: A3, keep the work** (Trust 2; the plan is `handoffs/trust-2.md`, section H, with its order of commits). It is small (1 to 2
sessions), nothing else can lose a player's progress afterwards, and three threads wait on it: the
Stand's three records (B1), the library's favourites, recents and "yesterday's exact version", and offline. The
metronome icon (M below) and A4's small fixes ride alongside.

| # | Work | Why here | Needs | Sessions |
|---|---|---|---|---|
| 1 | **A3 Keep the work** (+ A4, + M the metronome icon) | Lost work is the one irreversible failure; four threads wait on it | — | 2 |
| 1b | **Phase 1's exit: continue with the new address** (`handoffs/phase-1.md`, J; ADR-074) | The old copy is let go; the phone checks said aloud; the mirror bannered "moved" | — | Chris 2 min |
| 2 | **Audit 3, the whole app, with L0** (below; ADR-072) | One honest baseline before the largest rewrite yet: what plays, what is wrong, what each later step must beat; the library's inventory and "before" pack are the same work | A3 | 2–3 |
| 3 | **Chris's ear, batched** (one sitting): rhythm slice 3's confirmation round with a Can't tell answer; R1's display-transform pick; the A5 questions; the heavy guitar A/B; electric-v1's clips | Several threads stop on his ear; one sitting, not five | clips ready | Chris |
| 3b | **N the menu map, the words and the marks** (below; design and mocks, then Chris picks) | The Stand's lead sheet, the bar, the library's browser and every menu are about to be built; they should be built once, with settled places, names and icons | 2 | 2–3 |
| 4 | **B1 the Stand's three records** (history, checkpoints, pins) | The shared memory the library's recents and saved versions use too | A3 | 2 |
| 5 | **C1 one theory core** | Every rewritten track spells chords, modes (F-077's Phrygian dominant) and scale degrees; it must be from one place before hundreds of entries are written | — | 2 |
| 6 | **L0b–L2 the library: the catalogue out of the engine, the research map, the pilot six end to end** (with the browser's first prototype; plan in `handoffs/library.md`) | The brief's own order: prove the method on six contrasting pieces before multiplying | 2, 4, 5 | 4–6 |
| 7 | **B2–B5 the Stand, and B5b the bar** (B6 decided in `integrate-1`, ADR-084: Stand is home; built from N's map, words and icon set; B0 first) | The Stand plays from the library and the records; the bar lands with it | 3b, 4, 6 | 4–5 |
| 8 | **L3–L9 the library in batches**, priority families first (math rock, post-rock, post-metal, bluegrass, '90s alternative, shoegaze, synthwave, whalecore, '70s British prog), then the coverage map | Each batch reviewed and released on its own, with its listening pack | 6, 3 | 10–16 |
| 9 | **C2–C4** one store, one clock finished, fewer blocks | Interleaved between library batches, never inside one | 1 | 6–8 |
| 10 | **Phase 2 offline** | The cache over a settled, slimmer app | 1, 1b, 9 | 2–3 |
| 11 | **Folio default, R2–R6** | Realism on his picks; the default when his phone and eye pass it | 3 | open |
| 12 | **C5–C11, Phases 4 to 6** | Teaching, access, listening, verdicts | as listed | open |

Run ahead of this order at Chris's word (6 Dec): **practice next v1**, the Practice menu in six sections, Arpeggios and
Hear both (`2026-12-06.practice-1`, ADR-075, `handoffs/practice-next.md`). Its next steps (Triads, Clean picking, Scale
shapes' Play along, two rhythm levels) are teaching work and wait for a slot after C1 unless he asks again.

Absorbed rather than repeated: Phase 3's remaining sound steps (riffs for strummed parts, the low register, the lead,
the ukulele) become shared causes fixed inside the library batches that expose them, each still with its before and
after clip; the rhythm engine's phases 4 to 7 (strum creator, feel depth, feedback) are used and finished by the batches
that need them; the 4 December proposal's brain becomes the library's player-space test and electric-v1's step 3.
Open branches: `electric-v1` (brain step 2, unmerged, unheard), `rhythm-slice-3` (answers recorded, nothing applied; its
ADR-064 and 065 collide with the R phase's and are renumbered when it merges).

### Audit 3: the whole app, before the library rewrite (planned, after A3)

The method of the 5 Dec adversarial audit, widened to every place: each route at a phone and a desktop width with touch
and keyboard; every musical fact checked against the sound (the sweep of `trust2`, the metre matrix of `chart1`);
every saved thing through two tabs, a restore and an update; every sound path through the real engine with its loaded
kits, voices and fallbacks logged (not the substitute renderer's drums); weight, time to first sound and frame times.
Out: a register (F-085 on) with one disposition each, a short matched-level listening pack of the current catalogue (the
library's "before"), and changes to this order only where a finding outranks the next step.

### M: the metronome on the top bar (planned; rides with A3; the Practice icon decided, ADR-071)

Chris, 6 Dec: "putting the metronome icon on the top bar". The pulse chip (`blocks/67-iv-rhythm-hook.js`) shows a dot,
the tempo and the metre. It becomes a metronome glyph, the tempo and the metre: the arm leans to the beat while the
pulse runs (under reduced motion the arm stays still and only its tip flashes), drawn like the bar's icons (filled
cut-paper shapes on the 24 px grid, one accent piece), and the chip stays one key that opens the metronome sheet. It
shows for everyone once the rhythm engine's chip leaves the switch. The glyph is the one the Practice place wears today
(`15-fw-icons.js`, where `I.metronome = I.practice`): it is renamed `metronome` and the alias goes.

**Practice's new icon: the start-repeat sign** (Chris, 6 Dec: "the practice icon should be redesigned into the best
option"; ADR-071; `design/mocks/icons-practice.html`). A heavy bar, a light bar and two dots, the dots the accent: the
one mark in music that means "again", unlike the neck, the books, the stand and the pick, and whole at 18 px by day and
night. Where the bar draws resting icons as outlines (STAND.md, "The bar", 5), the dots become rings, so selecting
Practice reads as its dots lighting. Weighed and rejected: a target (every goals app's icon; says "score"), rising
levels (reads as phone signal), circling arrows (reads as refresh). The named risk (bars alone suggest pause) is
settled by the dots and the always-shown label. Lands in A3's M commit; `nav_grammar` gains a check that no two
destinations, or a destination and the chip, share a glyph.

### N: the menu map, the words and the marks (Chris, 6 Dec 2026; planned, after Audit 3)

Chris, 6 Dec: priorities also include "honing and polishing the stand design, reorganizing the menus to be more
cohesive and user friendly (should we put modes and keys in library instead of with the neck?), icon quality,
satisfying tool and feature terminology and 'branding'". Design work with mocks and Chris's picks, done once before the
Stand, the bar and the library's browser are built on top of it. ADR-073.

| Step | What | Out | Gate |
|---|---|---|---|
| N1 The menu map (1) | Every place, tab, sheet, menu and handoff drawn as one map from Audit 3's walk; each item placed by one test: **the neck answers it** (Fretboard), **you read or look it up** (Library), **you do it for a score** (Practice), **it plays with you** (Jam), **you come back to it** (Stand). Duplicates named and settled (Fretboard › Chords and Library › Chords; the several ways into a progression; Practice's Today and the Stand's set). The top tasks counted in taps before and after. | `design/NAVIGATION.md` v2 and a clickable mock of the bar, the five places' heads and the key chip's sheet | Fewer taps on every top task, or no change; no place with two tab rows; Chris walks the mock on his phone |
| N2 The words (1) | A lexicon: every place, tool, mode, button and state with one name, a one-line meaning and the words it replaces; each name judged on four tests (a player would say it aloud; it names the job, not the mechanism; no two things share a word; it fits Tess's voice, `TESS_VOICE.md`); the house style for feature names (plain musical words, one per thing, a coined name only where it earns its place, as the Stand and Call and answer did). | `design/LEXICON.md`, shortlists for Chris to pick from, and a lint that fails CI on a retired word in the UI | Chris's picks; the lint green |
| N3 The icon set v2 (1) | Every icon in `15-fw-icons.js` redrawn as one family: one grid, one weight, one corner, one accent rule, a selected and a resting form each, tested at 18, 24 and 48 px by day and night and in Folio; the bar's five first (the Stand, ADR-071's repeat sign), then the toolbar, the handoff strip and the chips. | `mocks/icons-v2.html`, one sheet of the whole set | No two meanings share a glyph; each named correctly at 18 px without its label in a five-second test, written down; Chris's pick |
| B0 The Stand, honed (1, before B2) | STAND.md v2 drawn again in the real Folio look with N's map, names and icons: the lead sheet, the set, the cue, the bar; empty and full, phone and desktop, day and night; critiqued against its own acceptance list before a line is built. | `mocks/stand-v3.html` | Chris's eye on the mock; B2 to B5 build to it |

**Done ahead, at Chris's word (6 Dec, release `jam-head-1`):** Jam's track is a full-width bar at the top of Jam, the
chords chip says whose chords it changes, and the metronome chip shows Jam's tempo while Jam is on screen (CHANGELOG).
Chris: polish and reorganise interfaces "along the way, Jam especially", so each step that touches a screen leaves it
clearer, with its own test.

**The Keys question (recommendation; Chris decides).** Not the Library. The Library is for reading and looking up,
and it already borrows the modes tool as figures inside its readings, which is the right relation; the tool itself
works on the neck (the modes slide rule is one column per fret) and changes the key, so moving it away from the neck
would cost both. What is wrong today is that Keys is the one Fretboard tab with two views, and its circle of fifths
duplicates the key chip, which owns the key. So: **the circle of fifths becomes the key chip's picker** (tap the chip
in any place and choose a key on the circle, a mode beside it), and **the Fretboard's fifth tab becomes Modes**, one
view (Neck · Boxes · Chords · Intervals · Modes). The Library keeps the readings on keys and modes, each with a "See it
on the neck" handoff. N1's mock tests this against keeping Keys as it is, by taps and by Chris's walk.

### L: the Jam library, rebuilt (Chris's brief, 6 Dec 2026; planned)

The brief is `briefs/preset-library-2026-12-06.md` and is the scope: audit, rewrite, expand, implement and verify the
whole factory library and the experience of finding something to play, with the test "what happens when I pick up my
instrument". This section is its order and its gates; the brief's own rules (original writing only, variants counted
apart, no silent changes to a saved performance, never a substitute render called a verdict) hold throughout.

| Step | What | Gate |
|---|---|---|
| L0 Establish what plays (1–2; inside Audit 3, ADR-072) | Starting revision and baseline; trace six selections from the screen to the speakers and back through save and recall; the brief's concrete cases (`math58` and the indie band in 3+2, the bluegrass drums' ensemble, synthwave, symphonic prog, alt-rock, odd-metre math rock by style and by metre); an inventory of every track, loop, style, groove, rhythm, strum and progression, hidden banks included, each with a disposition and a reason; old mixes and browsing journeys captured | The inventory complete and reviewed; IDs, aliases and every reference (saves, pins, lessons, practice) mapped |
| L0b The catalogue out of the engine (1) | Every progression, style, template, groove and rhythm moved from `09-iv-band.js` (431 KB, code) into data loaded with the band's text; no entry changes | `lib_replay`: every entry's scheduled events hash the same before and after; old ids and saved songs resolve; the first-load ceilings come down |
| L1 Research and coverage (1–2) | A coverage map across families and traditions, popular music given equal care; per family the pulse, bass movement, voicings, interplay, form and production that carry it, with sources, separated into heard, published and inferred; app and DAW browser workflows compared on real tasks | The map and the breadth decision written down; no family buried by a prolific one |
| L2 The pilot batch (2–3) | Six pieces rebuilt end to end: a simple mainstream jam (with Em–C–G–D in G one action away), an acoustic piece (the drumless bluegrass break), odd metre (math rock in 5/8), heavy guitars, long ambience (post-rock), programmed electronics (synthwave). Each written around the player (entry, room, return, the part they own), produced individually with its chain recorded, and found through the first browser prototype with preview, apply and undo | Against the old build: the brief's five journeys timed on phone, tablet and desktop; matched-level old and new excerpts; Chris's ear on the pilot before any multiplication |
| L3 The browser (1–2, can overlap L2) | One way to find music, from the job at hand: whole tracks apart from changing only the beat, band, strum or chords; one catalogue and vocabulary; search by names, aliases, spellings, chord symbols and descriptions; filters easy to see and clear; hear it before committing (contrasting section, sensible loudness, Stop wins, no overlapping previews); apply shows what changes, keeps the rest, undoes reliably; heavy assets kept off the first load | The five journeys pass; first-load ceilings hold; keyboard, screen reader and one thumb |
| L4–L9 Batches (10–16) | The priority families of the brief, each with more than one distinct way in, then the coverage map's gaps, then every remaining entry rewritten, consolidated or retired, a batch at a time, each released on its own | Per batch: every entry validated by ID; transpositions, tempo limits, bar math, deterministic replay, old saves, round trips; every full track rendered through its form on the real playback path; loudness, true peak, clipping, stuck voices, masking; a listening pack with the strongest, the weakest and the few decisions that need Chris |
| L10 Close (1) | The before and after catalogue with dispositions and gaps; the source and production record; the tests; what was implemented, rendered, heard, played and approved, kept apart | Chris's approval per family, not per batch |

The plan for L0 to L2, with the inventory as read on 6 Dec, the pilot six, the entry's version 2 and the risks:
`handoffs/library.md`.

Shared causes found by a batch (a missing voice, an engine limit, a sample's attack) are fixed once in the engine or
marked unfinished; a recorded instrument is never promised where a patch approximates it.

## The phases

Effort is in working sessions like this one. Ranges are honest guesses, not promises.

### Phase 1: a home and a safety net (critical path) — in progress

- **Outcome:** Interval lives at its own address, built from git, tested on every push; a player can back up and
  restore everything; the app starts in about half the time.
- **Scope:** WP-001, WP-003, WP-004, WP-005; F-001, F-002, F-005, F-010, F-014, F-019.
- **Boundaries:** no custom domain, no offline, no change to how anything looks or sounds.
- **Left to exit:** (1) Chris confirms the tuner hears a string and Jam's drums play at the new address on his phone
  (F-003); (2) the backup build is mirrored to the artifact and Chris carries his real progress across with Copy
  backup, then paste; (3) once he says the new address is home, the artifact shows a "moved" note and stops being
  updated. Optional: F-026.
- **Release and recovery:** every push to `main` deploys. To undo a release, revert the commit and push; the Worker
  redeploys the previous page. Saved data is never touched by a deploy; a restore keeps a one-step undo.
- **Effort:** 2 sessions; one spent.
- **The exit, replanned 6 Dec (ADR-074; `handoffs/phase-1.md`, J):** Chris continues with the new address and lets
  the old copy go (nothing there he would miss). Left: he says the tuner hears a string and the drums play; the mirror
  gets a "moved" banner with its backup button kept; the phase closes.

### Phase 2: a shell you can trust (foundational)

- **Outcome:** the second visit opens instantly and works without a connection for everything already heard; the app
  can be added to a home screen; numbers in this repo about speed are from real devices.
- **Scope:** F-004, F-023, F-024, F-025, O-007 (as a weight cut), O-015, EXP-001, EXP-009.
- **Approach:** hash every late module's address first (F-023). Then a web app manifest and a service worker that
  caches the page and scripts by hash and recordings as they are first played; never a blanket pre-download of
  250 MiB. A visible "update ready" path, because a stale cached page is worse than no cache. Measure on Chris's
  phone before and after (EXP-001), and settle EXP-009 with those measurements.
- **Entry:** Phase 1 exited (data transferred), so an origin-wide cache cannot strand anything.
- **Acceptance:** airplane-mode reload opens the last view and plays a key already played; a new deploy is picked up
  within one reload and says so; `store`, `arrive_fitted` and the fast tier stay green; device timings recorded in
  `dev/project/MEASURES.md`.
- **Recovery:** the service worker ships with a kill switch (a deploy that unregisters it) tested before it is needed.
- **Effort:** 2 to 3 sessions.

### Phase 3: heavy sound, and a band that plays it (the owner's priority) — in progress

Chris, 3 Dec: "prioritize sound quality/production value, and musical intelligence and behavior, especially when it
comes to the more metal and prog side of things." This phase now runs ahead of Phase 2.

- **Outcome:** a metal or prog band in Jam sounds recorded and plays like players who are listening to each other.
- **Rule for this phase:** nobody in a session can hear. Every sound change ships with a before-and-after clip
  (`dev/tools/listen_ab.py.txt`) and is not called accepted until Chris has listened. Numbers chosen unheard are
  marked so in the code.
- **Steps, in order:**
  1. *Heavy guitar v1* (WP-008, F-009, F-027; **done in code**): power chords and chugs play each string and fret's
     own recording, palm-muted strokes play recorded palm mutes, the two guitars of a double track never share a
     recording, and muted strokes sound at all.
  2. *Kick lock* (**done in code**): Djent, Metal and Stoner Rock keep their chugs on the kick that is actually
     playing, including a groove or a beat the player chose (`kick_lock` test; ADR-024).
  2a. *Chris's first verdict* (3 Dec: bass "pretty sick"; guitars "flimsy ... more oomph/meatiness and better
     dynamics"; cymbals "overbearing"; **released 4 Dec**): heavy guitar v2 (a voicing, dynamics and level
     after the amp) and cymbals v1 (the Metal kit's cymbal lanes down). `heavy_mix` test; ADR-025, ADR-026.
  2b. *Band moments* (Chris, 3 Dec: "unexpected genre specific band moments in jam and call and response -
     breakdowns, etc. Partner should react and play accordingly"; **released 4 Dec**): breakdowns,
     half-time, blasts, gallops, a guitar alone, stop-time, breaks, risers, by band; Jam's own director; the partner
     plays to them. `band_moments` and `partner_moments` tests; ADR-027, ADR-028.
  2c. *Chris's second verdict* (4 Dec: "sounding better, but the guitar still sounds very arcade-y ... replace with
     the best possible open source option"; **released**): heavy guitar v3, tuned on a bench against real metal rigs'
     captures; the captures themselves wait on a licence decision (F-033).
  3. *Riffs, not only roots* (**first part released 4 Dec: riffs v1**, pedal-tone, gallop and walking riffs for nine
     bands, `band_riffs` test, ADR-031; **still to do**: a tremolo line as a part, pinch harmonics, riffs for strummed
     parts, the bass following a riff). As first written: pedal-tone riffs that move through the mode, gallops and tremolo lines as parts of
     their own, chosen by style; pinch harmonics as accents (player 1's are recorded and unused).
  4. *The low register* (F-008, F-028, EXP-004): the band's guitarist takes a tuning from the style or the player's
     instrument (drop D, seven- and eight-string). First find out what sounds below E today and whether the recorded
     low strings retuned down survive the high-gain amp; a listening test decides.
  5. *The lead* (F-030): measure Call and answer's lead against the rhythm set's equalised tone before changing it.
  6. *Ukulele voice* (WP-007, O-003, F-006): unchanged in scope, after the heavy work.
- **Boundaries:** free-to-use recordings only, licences recorded beside the files; no synthesis; arrangements of
  existing songs stay identical unless a step says otherwise (the arranger's hash is the check).
- **Acceptance:** each step's own test; Chris prefers the new clip to the old one; first-load byte ceilings hold or
  are raised once with the reason.
- **Release and recovery:** each step is one revertable commit on `main`. Recordings added are plain files in `inst/`.
- **Effort:** step 1 took one session; steps 2 and 3 about one each; step 4 one to two; the ukulele two to four.

### Phase 4: teaching and access (well supported)

- **Outcome:** one lesson slice ends in a task that proves transfer; the neck can be used from a keyboard and read
  by a screen reader; Practice and the lenses agree on what is due.
- **Scope:** WP-009 (O-013, F-015), WP-010 (O-008, F-011), WP-011 (O-009, F-013), F-017.
- **Entry:** store v1 in production (done) for WP-011.
- **Acceptance:** the neck has a name, one tab stop and spoken notes, checked with a screen reader, not only an
  automated scan; one review record with a migration from the two old ones, tested with isolated data and covered by
  the backup format (format 2, with an upgrade step from 1).
- **Effort:** 3 to 4 sessions.

### Phase 5: listening (experiment first)

- **Outcome:** play a note on a real instrument and Interval follows it; optional MIDI in on a PC.
- **Scope:** EXP-006, then WP-012 (O-011, F-016); depends on F-003 confirmed.
- **Entry:** EXP-006 shows follow accuracy good enough to teach with; otherwise this phase shrinks to MIDI only.
- **Effort:** 2 days of experiment, then 3 to 5 sessions.

### Phase 6: verdicts (experiments decide)

- **Scope:** EXP-004 then WP-013 (low register); EXP-005 then WP-014 (banjo voice, rights cleared); EXP-003 (path-traced
  tier); then O-014 (technique depth) for whichever instruments now have their own voice.
- **Rule:** each experiment has a budget and a written pass mark before it starts; a fail is recorded and closes the
  item until something outside changes.

### Proposed, waiting for the owner: the Stand, the brain, the desk (4 Dec 2026)

Two reviews of the 4 December research package were merged into one plan: "Interval — Merged Plan: The Stand, the
Brain, the Paper" (https://claude.ai/artifact/7aU95t1h7aRAiy6Z1tLZpd). It is a proposal, not this roadmap, until Chris
decides the four things only he can:

1. whether the revised guitar and upright reels sound like musicians (this sets how much of the partner's phrasing
   code survives a rebuild of its planning);
2. whether the Stand becomes the app's home and Jam its playing state, which replaces NAVIGATION.md rule 1 and needs
   its own decision record;
3. whether saturation may mean "sounding now" on a chord card, which amends the one-light rule;
4. what the saved playable example is called (the canon already uses "sheet" for floating panels).

Its order, for when it is adopted: trust and the ledger (the trust slice above is its first half), sound and the band
(this roadmap's Phase 3, extended by an intent layer for the partner), the Stand and the saved example, then offline
(Phase 2), the relit paper surface and teaching on saved examples (Phase 4). Nothing in it is scheduled here yet.

### Folio: the interface overhaul, in preview (5 Dec 2026) — released behind a switch

Chris, 4 Dec: "implement the interface overhaul cohesively and seamlessly app-wide". Of the proposal above, this is the
"relit paper surface", taken first at his word and scoped by two answers he gave when asked: look and feel only
(decision 2, the Stand as home, is still open; Part B's B6 is where it is decided), and live behind a switch. Canon `dev/design/FOLIO.md`; ADR-039 to
ADR-043; handoff `handoffs/folio.md`.

- **Released (folio v1):** the switch (Settings › Look, off by default); live shadows for every card on every neck;
  rag, bristol and book-cloth papers; the window's light on the desk; two-voice type on local faces; Folio's night.
- **Waiting on Chris:** frame times on his phone and PC with it on (the stack doc's first gate, which no session can
  pass for him); whether the exposure and the type read right in his hands; then when it becomes the default.
- **Next slices, in the order they pay:** (1) the pieces that only a single lit canvas can do, on the screens that do
  not scroll: a card shading the card it passes over, letterpress bite on display lines, bounced colour; (2) motion:
  the slip and per-string light timing from the audio clock, with the session's state chart, when the session screen
  exists (the Stand track); (3) Lighting's tiers renamed for what they now are, with Auto stepping down on a measured
  frame time; (4) the Extreme tier (EXP-003), only after (1).
- **When it becomes the default:** move `folio.css` into cascade layers with the page (F-012 reopens here, as it said
  it would), retire Fieldwork's tokens, and re-run `typo_audit` at five sizes and in Large text.

### R phase: Folio realism (5 Dec 2026) — R0 and R5 released behind the switch (`r-1`), R1 waiting on the owner

Chris's "Interval — Folio realism phase plan": the neck and its cards as a photograph of real paper, card and ink under
real light, judged against a path-traced reference, by numbers in CI, and by his eye on his phone. Order: his phone
numbers, R0 (the rig), R5 (anti-aliasing), R1 (display transform, his pick), R2 (marker materials, one card type a
session), R3 (light transport, with the u_night fix), R4 and R6. Handoff `handoffs/r-phase.md`; ADR-064 to ADR-066.

- **Done (released `2026-12-05.r-1`):** R0's rig and first report; R5's lit edges and the density crawl; R1's side by side; lean shaders.
- **Waiting on Chris:** frame time at 3x; the edges on his phone; the R1 pick; whether the reference's lantern is his light.
- **Owned by R6:** Folio's paper tiles and sheet at 3x (`tests/density.py` KNOWN).

### Rhythm engine: one clock, one score, many lenses (5 Dec 2026) — phases 1 to 3 in preview, 4 to 7 begun

Chris, 5 Dec: the plan "Interval Rhythm Engine — Research and Development Plan", "seamlessly, cohesively, and
comprehensively implement this". Canon `dev/design/RHYTHM.md`; ADR-049 to ADR-052; handoff `handoffs/rhythm.md`.
His answers on the plan's last page: pulse chip in the shell; presets keep their own tempo, the chip changes it while
it plays and his own comes back when it stops; microphone feedback on by default; a printed box grid with
fretboard-like markers proposed for the drum view (open). Default click: a recorded woodblock (not answered; chosen).

| Phase | State | Gate |
|---|---|---|
| 1 One clock | **Done in code, for everyone** (ADR-050): exact frames, Feel spine on the same frame, recorded click voices in the engine. Drills keep their lookahead pump one release. | `rhythm` (clock_one, lamp_sync) pass; Chris's phone not yet |
| 2 One score | **Done in code**: `groove.js`, lossless converters, text form, seeded conditions. The drum machine does not yet read or write documents. | `groove_test` (rhythm_roundtrip) pass |
| 3 Metronome and pulse chip | **Released behind the switch**: chip, sheet, dial, tap, accents and subdivisions per beat, groupings, thinning, trainer, bead, circle lens | A week of Chris's use |
| 4 Strum pattern creator | **Begun**: Strum along in triplets (shuffle, triplets, your own), spread by strength. Not yet: misses as written strokes, chucks, lock to the drums, odd metres in Strum along | Chris's ear |
| 5 Feel and sequencer depth | **Mostly done in code**: swing curve, recalibrated to the measured fit (ADR-058), and no random jitter in the band (ADR-052); measured templates, one real drummer per style, 29 styles and 105 grooves (slice 1, ADR-059 to ADR-062, branch `rhythm-slice-1`); in the drum machine tuplets across a beat, flams and drags, 16 bars, whole-beat transforms, a spread kept as a rule, the density and syncopation readout (`drums_depth`). Not yet: which styles ship Natural as default (his A/B), fill templates, feel for bass and comping, a whole lane in another division, A/B/fill variations, the box grid (slice 6; its mock is done) and circle lenses | Chris's ear on the slice-1 A/B (19 pairs) |
| 6 Practice feedback | **Begun**: steadiness beside leaning in Keep the time; microphone on by default in exercises that hear. Not yet: early/late ink on noteheads, strum drills that listen | Recorded takes within 10 ms |
| 7 Lenses, lessons, extras | **Begun**: the circle lens in the metronome. Not yet: live rhythms in lessons and term cards, Web MIDI, GrooVAE | Open-ended |

The Groove MIDI Dataset arrives through the relay (`gmd` release of `interval-samples`); `make_feel.py.txt` reads it.
Slice 1's own plan, decisions and A/B: `handoffs/rhythm.md`, section A3.

### Trust 2 and one of everything (5 Dec 2026) — adopted; A1 and A2 released (`trust-2`, `chart-1`), A3 next

Answers the adversarial audit of 5 December (F-057 to F-076). Chris, 5 Dec: "Yes please" to the plan; its rule is
ADR-056. **The finding behind the plan:** the expensive failures sit where one feature hands a musical fact to
another, because the fact is computed, stored or read in more than one place and a fix lands in one of them. So every
fix moves the consumer onto the one owner and deletes the copy it used. A fix that leaves two copies is not finished.

Rules for every step: reproduce the failure **at the entry a player uses**, in a disposable profile; the test fails on
the release before and passes after; each step is its own revertable release; the roadmap records the case, the change
and the human check that is left.

**Part A, the trust release (4 to 6 sessions).** Nothing in it changes how anything sounds or looks.

| Step | What | Acceptance |
|---|---|---|
| A1 Practice tells the truth (`trust-2`), M | Practice draws a round from a playable position computed by `theory.js` (`T.playable`, `T.lowFret`, the tuning's `starts` and `sounding`); prompt, choices, hint, explanation, octave landmark and grading derive from that position and one declared harmonic object; Practice's own string and fret arithmetic is deleted as it is replaced. Chord tasks name their quality or are offered only over seven-note scales; degree tasks choose by function from the collection on screen. An empty target set never starts and never passes; "Nothing to practise here" offers the nearest context that works. Text: banjo counts from the string's start; F-067's four cases; visits are called visits (F-047). | The audit's fixtures (banjo Find the note Level 2 with the clock at `1796440000000`, high-G uke E major Build Level 2, pentatonic Build › Seventh and Hear the degree, the banjo fret-10 explanation) fail on `folio-8` and pass; a seeded sweep (32 tunings × 12 tonics × capo 0, 2, 5 × every level) finds no empty round and no withheld one; Practice, Today and the Library link give one result; the trust slice's fixtures stay green. |
| A2 One chart (`chart-1`), M | The playing transport exposes its resolved chart (section, bars and durations, chords, exact mode, metre, grouping, tempo, current bar, source), in the rhythm engine's score form (ADR-049). Preview, Jam, the partner (replacing `jamTune`), Practice's handoffs and the exports read it; nobody learns what is playing from storage. The latest Start or Stop wins; a failed sample can be retried. Lands on `partner.js` before the ledger. | 4/4, 3/4, 5/4, 7/8 (2+2+3) and 12/8 through picker, preview, Jam, Call and answer and export: bar length, groups, chord changes, return to the chosen bar; Seven-Eight Prog end to end; Karsilama in Phrygian dominant; Stop before ready never starts. Closes F-046, F-061, F-062. |
| A3 Keep the work (`keep-1`), M | Practice's record joins `IntervalStore`: each completion an append with its own id, re-read and merged before every write, other tabs followed, a restore's generation obeyed by stale tabs; a refused write is said in one line and retried. The backup moves the legacy Modes setup itself; a restore checks every known record before it replaces anything and refuses with the reason. | Two tabs (Find the note 7/8, then Hear interval 6/8: both kept); a restore with a stale tab open (nine rounds kept); a direct backup with only the legacy Modes key; a malformed Stand record; a quota refusal. Synthetic profiles only. |
| A4 Small, alongside, S each | F-050 (credit and copy); F-052 (`quality` green: fix the level or the reference); F-054 (seed the sampler); F-068's focus half; F-070 (fingerprint everything a whole rehearsal loads). | Each its own commit and test. |
| A5 Chris, once | (1) Heavy guitar v3 against v2 by the audit's controlled audition (same notes, tempo, level; dry stem, then the band; then against a short authored reference; note preset, bars, device and the moment it stops sounding real). No more amp or arrangement work before this verdict. (2) F-073, the microphone default. (3) Fresh Jam's start: C–G–Am–F in C at 92, shapes off, or Em–C–G–D in G with fingering. (4) Fresh Fretboard: 0–22 or 0–12. | Answers recorded in `DECISIONS.md`. |

**A1 as built (5 Dec, release `2026-12-05.trust-2`; ADR-057; handoff `handoffs/trust-2.md`).** The
rule for where a string starts now lives on the shell's tuning model (`lowFret`, `playable` in `gn`, `blocks/16-module.js`)
and Practice and `Pt` ask it; the lenses' `theory.js` is still a second owner of the same rule until C1 merges them.
Practice chooses a note and a string together from pairs that have something to find, measures one string by its own
first octave, ranks strings by pitch, builds chords from the collection's 1st, 3rd, 5th and 7th letters (offering
only what it can spell), counts hints from where a string starts, and offers the nearest key when a level has nothing.
`trust2` reproduces every audit case on `folio-8` and passes after; its sweep (1,152 contexts, 44,928 rounds) finds no
empty question, gives a round in all 1,088 contexts with a one-string octave, and holds empty rounds to a ratchet
(3,719 before, 1,443 after). Not driven separately: the Today and Library routes (both open exercises through the same
`open` and `makeRound`). Human check left: a banjo and a uke in Chris's hands.

**A2 as built (5 Dec, release `2026-12-06.chart-1`; ADR-068; handoff `handoffs/trust-2.md`).** One chart, resolved
with the band's own builders (`jamChart`, `meterOf` in `partner.js`, its only reader); Jam registers what it would play and tags its plays; the partner's
"What Jam is playing" is that chart (its storage read and its copy of Jam's forms are deleted), its tune keeps its own
metre (the library's 3/4, 5/4, 7/8, 9/8, 12/8), and its clock counts the band's bar. Previews play in the entry's metre
and mode. Stop while the audio wakes wins; a failed recording is tried again by the next start; a replayed recording
that fails no longer surfaces as an unhandled error. `chart1` reproduces each case on `trust-2` and passes after. Not
driven: the export of a non-4/4 chart. Known limit: "What Jam is playing" needs Jam to have been opened this session
(it no longer guesses from storage). Weight: the page's dead copies of compose's layering were deleted (1.7 KB net
smaller); the first-load ceilings came down 1 KB (C4 begun). Human check left: Seven-Eight Prog with the partner, by
ear.

**Part B, the Stand you can play from (5 to 7 sessions, after A3; Jam's checkpoint needs A2).** It replaces the one-pin
pilot and absorbs it (a pin is a fixed copy, the working state is the checkpoint). Design: STAND.md, "The Stand you
can play from"; ADR-069; the review's findings F-078 to F-084. Lean by rule: each step removes as much from the home
page as it adds, and nothing is added without a job a player can name.

| Step | What | Acceptance |
|---|---|---|
| B1 Three records (2) | History (dwell; tags and recents only), checkpoints (made by doing; owned by each room: `checkpoint()`, `restore(cp)` on Practice, Jam, the Fretboard, the Library) and pins (fixed copies, eight) kept apart in `IntervalStore` (store format 2, with A3). Practice's checkpoint keeps the set's id, date and round (F-079). Pin keys in each room's head; the empty state and the strips point to them (F-080). Drafts kept per activity (F-082). Records from stand v1 with only an address say **Open again**. | `stand_trust`: the review's RETURN (round, five seconds of reading, the tuner, reload: the round, its set and cue survive; Resume is silent; real Jam playback as a second case) and CONTROL (pin at 90, practise at 72: Resume 72, pin 90; ninth pin, Undo) scenarios; the old pilot's D–A–Bm–G loop; two tabs and a restore lose nothing. |
| B2 The lead sheet (1) | Room and "where you left off"; the title; one playable instruction from the room; the setup line (tuning, key, tempo: the old Clipped on); your cue; **Resume** (the only filled button) and **Hear it** (in place, then silence); the incipit. The duplicate set buttons go. | One filled button on the page; Resume silent; Hear it sounds and stops; the instruction is the room's own words. |
| B3 An honest set (1) | Practice: `todayPreview()` (no write) and a commit on Start (rows, levels, revision); each row named by exercise and target, with its real reason; **Change** offers another of the same kind; progress follows round ids through a change. | The reasons match `need` and the records; looking does not write; a changed row keeps the others' ticks. |
| B4 The cue after a round (1) | One skippable line after a round or a looped passage; it becomes that activity's cue on the lead. The Pencil section and the three ratings leave the home. | The cue written today is the one shown next time; Skip leaves nothing; no prompt before music. |
| B5 The look, the week, the card (1–2) | One raised sheet, hairline rules, colour only in the Stand (red action and numerals, pencil cues); the week as a labelled estimate on the date line (F-083); the card filtered by instrument, tuning and sound, with Hear it and Hide; the access targets of STAND.md. | `stand_home`, `depth_lint`, `glow_lint`, `tokens_gate`, `desktop`; 320 px and 200 % text; TalkBack and keyboard walks recorded. |
| B5b The bar (1) | Order Fretboard · Library · Stand · Practice · Jam with the switch on; equal slots, labels always; the selected place a paper tab (no dark slab, no colour); re-tap goes to the top; the redrawn `stand` icon on the bar, the Stand's page and the strips (STAND.md, "The bar"). | `nav_grammar`, `stand_home`, `desktop`; the icon at 18 and 24 px in day and night; 320 px with 200 % text keeps five labels whole. |
| B6 Chris decides (decision 2) | With B1 to B5 live behind the switch, Chris plays from it for a few days and says whether the Stand becomes home (the switch's default). | Zero lost pins, drafts, cues or set links in the scripted scenarios first; then Chris's checks in STAND.md (time to the first meant sound, Resume's accuracy, the set's reasons, the next-day cue). |

**Part C, the quality path.** Consolidate before polishing; measure before optimising; every track ends in a gate a
later session cannot quietly undo. C1 to C4 run in order; C5 to C10 interleave once C1 and C2 are in.

| Track | Work | Gate |
|---|---|---|
| C1 One theory core (2) | `theory.js` owns names and spelling, scales and modes, chord qualities, intervals, tunings and playable places; the tables of F-074 are replaced and deleted. | A property test: every consumer gives the same pitches and spelling for every instrument, tuning, key and mode; a lint fails CI on a new table outside the core. |
| C2 One store (2–3) | Every `localStorage` call of F-075 behind `IntervalStore`, each key classed as player, device or cache; one write path with A3's merge and visible failure; one review record (O-009, F-013, F-047: progress from a completion or a passed check). Store format 2. | A lint bans `localStorage` outside the store; `store` covers every player key. |
| C3 One clock, finished (1–2) | The rhythm handoff's list: drills on `playPlan`, `Beats` retired after phone tests, Practice's tempo on the pulse, beats saved as score documents. | No sound scheduled outside the engine's clock (a lint). |
| C4 Fewer, cleaner blocks (2–3) | Each patch layer of F-076 folded into the block it corrects; `16-module.js` split by place; dead code removed by coverage over the fast tier's routes; O-007's owed bytes paid back; speed work only from device numbers (EXP-001, EXP-009). Folio as default brings cascade layers (F-012). | Block count and first-load bytes per release in `MEASURES.md`; neither rises without a written reason. |
| C5 Tools that talk (2–3) | The handoff strip (See · Read · Practice · Jam) as a tested matrix: every tool to every destination carries instrument, tuning, capo, key, mode, chart and level, and comes back to the same state. Capo everywhere (F-044, F-072), F-071, term cards to their exercises, one teacher round trip (low-G uke, capo 2, D major, Level 2, opened in a fresh guitar profile, private cues left out, the student's setup restored on exit) before any QR feature. | The round-trip matrix green. |
| C6 Content that agrees (3–4) | "Play this on your string" generated from the tuning in hand; fixed examples labelled with tuning and string; a prose lint that checks string, fret and note claims against the figure's tuning and audio; facts tagged with provenance and instruments; fix before adding (no bulk generation); Tess's voice kept. | The prose lint in CI on `content-text.json` and `facts.json`. |
| C7 Navigation and friction (2) | The canon kept and its conflicts settled in writing; the top tasks counted in taps from a cold open on the phone (start a jam in a key, resume yesterday's drill, open a pin, switch instrument, find a grip) with a budget set from the first count; no dead ends; phone Jam fits the hand on entry (F-069). | The tap budgets as route tests. |
| C8 Access and legibility (2) | F-011, F-068's rest; lit markers legible in day for every degree; `typo_audit` at five sizes and Large text with Folio on. | Keyboard-only and TalkBack walks of the top tasks recorded per release. |
| C9 Satisfying, measured (continuous; the phone) | Touch to sound, frame time while playing, no shift on press, undo one step away: budgets from the first device run. What cannot be measured is Chris's verdict, recorded per clip with release and timestamp. Folio stays opt-in until it passes on the phone in daylight and on a dark stage. | Device numbers in `MEASURES.md`. |
| C10 Anti-bug machinery (under everything) | Route tests for every fix; the A1 sweep, A2 metre matrix and C1 property test in CI's quick set; contract tests at the chart, the store and the theory; F-024, F-054 to F-056 fixed or quarantined with a reason; a local error log exported with the backup. | Quick set green on every push. |
| C11 Offline | Phase 2, with the audit's acceptance (a whole rehearsal offline after a restart; an interrupted update reopens the last complete version). | Phase 2's. |

**Stop doing until Part A is out:** new instrument families, a fifth place, a new amp, bulk facts or articles, a
recommendation system, an engine replacement, and more Folio or marker polish before the device verdict.

### Not scheduled

- **`chrismitchell.ca` or a subdomain.** Deferred by the owner. When it happens it is its own small migration: a new
  origin starts with empty storage, no microphone permission, no install and no cache, so it needs the backup and
  restore path (in), a redirect or notice at the old address, and a check of each of those four things.
- **CSS layers** (O-012), **asset packs** (WP-002): see the tables above for what reopens them.

## Critical path (11 Dec 2026, v10)

Conv 01–08 & Marker Realism + `R2b` (✅ done) → **Conv 09** (`P-Layout` CSS `@layer` + `C4` splits + PWA `F-004` + ADRs) → **Conv 10** (**Ukulele `U2` Mastery** + **20-Song Multi-Instrument *Behind the Song* Repertoire**, post-legal gate) → **Convs 11–12** (`L0–L10` Jam Backing Track Preset Library Rebuild & Unified Track Browser; Conv 11 unblocked anytime).
Chris's ear and eye gate each milestone (`Gates 7–12`). The full order and reasons: "The order of work" above (`ADR-070`).

</details>
