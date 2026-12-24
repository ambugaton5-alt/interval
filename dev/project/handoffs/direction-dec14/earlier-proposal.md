# Archived proposal · What should a player remember tomorrow?

**Superseded by [Owner’s toolbox direction](README.md).** The old assignment, recall, grading and next-day requirements are retired. Keep these measurements as evidence about the named builds.

14 December 2026 · Planning proposal for Owner · [25 choices](index.html) · [Project roadmap](../../ROADMAP.md) · [Action register](../../audit/dec14-roadmap/actions.psv)

**Give the next build one job.** A player hears a chord change, finds the note that moved, uses it in their own loop and comes back tomorrow to play it in a new key. My proposed first audience is the self-taught player who knows a few chords and still guesses at what to play next. A complete beginner gets a shorter first step. An experienced player can start from their own song.

The strongest reason to choose Interval is that the sound, the neck, the explanation and the player's saved work can stay connected. Test whether the player can make the same kind of choice in a different song. Keep the first no-microphone practice and protection of saved music ahead of any expansion.

## What changed the plan

| Evidence from this review | Consequence for the next block of work |
|---|---|
| The [polish plan](../../audit/dec14-roadmap/polish.md) already maps 80 proposals to 39 actions. The [independent audit](../../audit/dec14-independent/README.md) reproduced serious problems on an earlier build. | Keep one register. Attach the audit's music cases M1–M12 and Practice cases P1–P9 as tests against those actions. Keep player decisions in [Owner’s list](../../PLAYING-CHECK.md) distinct from action IDs. |
| The [pin path](../../../src/page/module/08-jam-boot.js) can now select the live song and offer a separate copy. [Music checks](../../../tests/music_repairs.mjs) cover collisions, sounding chords and paired export. [Practice checks](../../../tests/practice_recovery.mjs) cover incomplete attempts, retry and due levels. | Retest the repaired paths together after a restart. Prioritize anything that can still erase work, give false credit, claim a false save or leave sound running. Label each check with the build it exercised. |
| Local files contain 185 readings, 213 examples and 66 tracks. The reading tags show 109 guitar, 22 ukulele, 8 bass, 6 banjo and 40 with no instrument specified. | Counting the 40 untagged entries as guitar yields the older figure of 149. Sample those for actual playability before estimating coverage. Put editorial time into the first usable lesson and a variation on each instrument. Equal totals tell us little about reach or tuning. |
| [B03](../../audit/dec14-roadmap/implementation.md) now starts with a listening task. [Play with Tess](../../../src/library/tess.js) has optional speech and a fallback. The Triangle and Last Note studies are still separate. | Check the moment of discovery on a short screen. Practice with speech absent, then with it interrupted. Keep the concrete D-shape puzzle for a beginner comparison and the delayed landing for a later musical choice. |
| The [band rehearsal](../../AUDIO_REBUILD.md) uses an optional arrangement through the [song API](../../../src/page/band/06-public-api.js). The [09C piano study](../../../sound-lab/pianist/README.md) covers five arrangements. Studio recordings include treatments outside live Jam. | Judge the band while playing a part on an unfamiliar chart. Keep saved songs sounding as before. A convincing studio excerpt cannot settle the live default. |
| [PC motion](../../../performance/pc/motion/ULTRAWIDE.md) improved on a 3440 × 1440 RTX 4080 trial. The 95th-percentile gaps between animation callbacks were 27.3 ms for six notes, 23.7 for pan and 31.3 for editing. The longest edit gap was 137.3 ms. | Profile moving attacks and edits before adding more effects. Compare against the 16.7 ms target at 60 Hz. Keep the distinctive printed neck and protect readable pitch, timing and Stop. Treat the film with 20% less string movement as a review option. |

## One rehearsal across all five places

Use disposable data. First offer a fresh task without coaching or hints. Record where the player asks for help. Run the hint, retry and forced-failure checks separately with equivalent examples.

1. **Home and Practice.** Start today’s set with Tap and no permissions. Try Note Finder, stop, switch places and resume. Check the same task, tempo and place return. On a separate prompt, request a hint. Help earns no independent credit. Submit one fresh answer. It produces one review. Repeat with storage refused, an interrupted retry and a competing tab.
2. **Library and Fretboard.** Open B03 directly. Hear Em, predict the repeated notes and move to Am. Visit the neck, then return to the exact prompt. Let a beginner stop here. Before the reveal, keep the answer hidden through rotation, magnification and speech. Use a separate instrument-appropriate entry for ukulele, bass or banjo.
3. **Jam and Circle.** Name and pin a C–G–Am–F loop. Audition C–F–G–C. Cancel, repeat and keep a copy. Pin the copy before editing it. Change F to Fm in the copy. Hear A fall to A♭ while F and C remain. Find the moving note with the cue, then without it. Test a sustained rendition separately from a fresh strum. Compare the chart, sounding notes, markers, MIDI and WAV.
4. **Leave and return.** Undo and redo the change by hand. Revisit the copy’s pre-edit pin and reopen both versions after a restart. Verify each name, beat, section, tempo, voicing, mix, rig and room. Rehearse late loading, canceled saves, two tabs, unsupported imports and restored backups separately. Reject a third change in a bar before any mutation until it survives the full edit cycle.
5. **Tomorrow.** Before showing a hint, try the same move in G. Change C to Cm and find E falling to E♭. Record a correct prediction, a correct tap and an independently played phrase separately. A player can report playing the phrase. A correct tap establishes only that they chose the right answer.

**Proposed pilot threshold.** Start with five players who know a few chords. Aim for four of five to complete each task without help. Score starting and resuming a set, identifying the changed note, reopening both songs and transferring the idea tomorrow. Record time to first sound and where help was needed. Report next-day returns out of five, then successful transfers out of both returners and the original five. Count complete beginners separately on the shorter task. Zero silent losses, false saves, false mastery or unwanted playback. One such failure stops the affected path. Five trials can expose friction. They cannot establish general learning gains.

## Work order after the pause

Each action in the [39-action register](../../audit/dec14-roadmap/actions.psv) has one primary home below. This is the order for verifying results. Start the short player trial after step 2 and the two-day trial after step 4. Let their results steer later work. Retain working tests and assign follow-up where evidence is missing or a check fails. Use the [audit music cases](../../audit/dec14-independent/music.md) and [Practice cases](../../audit/dec14-independent/practice.md) for fault injection.

| Order and action IDs | Work and accountable lead | Evidence to move on |
|---|---|---|
| 1 · A1, A6 | **Astra.** Identify one recoverable candidate after the active generation handoff. Capture source, assets, changes, state ownership and rollback together. | Both builders agree twice. Reproduce the browser checks from that copy. Verify the ongoing legacy test repairs against their earlier failures. |
| 2 · A2, A3, A4, B3, B4, B5 | **Astra.** Protect the session and the song together. Exercise P1–P9 and M1–M6. | One uninterrupted and one interrupted set. Reopen a downloaded draft in a fresh profile. Mute remains silent. Leaving a screen cancels a late microphone grant. Save conflicts leave both edits recoverable. Monitor level never changes the exported mix. |
| 3 · B1, B2, B6, C2, C3, C4, C5, C6, C7, C8, D8, E5 | **Opus and Astra.** Prove the first lesson, a detour and a return. Finish shared controls where the player actually touches them. | B03 works at 320 × 600 with a repeatable guess and reveal. Test focus, position, spoken labels, zoom, color independence, reduced motion, 44 px primary targets and physical reach. Run the same control tests across themes and graphics settings. |
| 4 · D1, D2, D3, D4 | **Astra.** Carry one timed performance through the app. Separate song commands from route lifetime where that fixes a demonstrated fault. Exercise M7–M12. | Written and sounding chords, held strings, releases, lesson timing units, loops, split bars, substituted chords and exports agree. Require explicit song form for an ending claim. Prove migration and persistent Undo before expanding arbitrary spans. |
| 5 · B7, C1, C9, C10, D5, D6, D7 | **Opus and Astra.** Check musical examples, lookup and return on this passage. | Find a term, choose a letter, preview a track, cancel it and return to the same place. Change a local setting without changing another song. Keep search terms, focus and scroll. Check actual reach and sound in high-G u13, bass and banjo. |
| 6 · E1, E2, E3 | **Astra and Sound, with Opus.** Measure startup continuously from step 1. Bring the band rehearsal into the tested passage only once step 4 holds. | Compare live and export at two monitor levels. Test the first playable sound, incoming samples and edits under load. Meet the device checks below. |
| 7 · A5, E4, E6, E7, E8 | **Astra and Opus.** Exercise offline recovery and the two-day task with people. Owner decides scope. | Rehearse a populated upgrade, interruption, unavailable audio and rollback. Verify privacy, keyboard, reader, device and input paths. Identify the exact candidate, open limitations, hashes and rollback before a separate release decision. |

### Keep parallel work bounded

- **One integration owner.** Astra coordinates generation of the app files. Give each file one editor. Review the smallest relevant change on a private copy. Rebuild once in sequence after inputs settle. Keep Neon’s defect branch separate from tone work and recheck for fixes already present. Preserve Fable’s studies and Claude’s local edits. The [team log](../team/astra.md) records changes to the working copy.
- **One musical comparison.** Keep drums. Rehearse eight bars with bass and drums, add clean guitar, take its part, then change a chord. Check whether the acoustic piano can leave space and still land a change after a repeated phrase. Use one unfamiliar sparse chart and one dense chart. Let the player choose whether to take another turn after eight repeats. Compare full new performances on speakers and headphones. Keep written guest parts distinct from live response. No new catalogue, heavy-guitar source project or improvisation expansion yet.
- **One learning comparison.** Follow [ADR-094](../../DECISIONS.md). Keep Tess’s warm voice, shared lesson titles, instrument-specific summaries and flexible lesson length. Ukulele leads editorial work. Follow a playable high-G u13 with the [isolated u14 pilot](../conv10-pilot/readings/u14.md). Compare both endings and one practice format. Hold the other nineteen lessons and the seventeen proposed song studies for their own decisions.
- **One device comparison.** Keep the five places, Stand as Home, neutral paper, tonic vermilion and the physical marker rule. Retain at least twelve complete frets beyond open in PC Play and Write. Mock desktop changes first. Protect accepted phone layouts. Test cold reload during graphics preparation, then run 30 minutes of real 3440 × 1440 Jam with sound alone, graphics alone and both. Track p95 and worst gaps, zero dropouts, stable memory, time to first sound and input delay. Repeat the passage on a phone and on battery. Reduce secondary reflections before sacrificing musical timing.

## Evidence and limits

**Local, uncommitted work on integration/dec11 at bc21e71.** Different teams were updating the checkout during this review. These results describe their named inputs. They do not establish a release candidate.

| Check run during this review | Result |
|---|---|
| [Corpus preservation](../../../tests/corpus_preservation.mjs) and staged preview | 5/5 passed. Dry run across 48 files at preflight. Three length warnings concern the retired word target. Read the remaining u05S punctuation warning in context. |
| Source checks | 78/78 passed across practice_recovery, music_repairs, bar_guard, download_status, loudness, input_lifecycle, harmony_cues, brain_phrasing and ensemble_study. |
| [Session recovery](../../../tests/session_recovery.cjs) and [today’s set](../../../tests/today.cjs) | 21/21 passed in disposable muted Chrome sessions. Nine spot hashes matched before and after, including page dbf0b81b222d203a. This was a targeted run on a changing checkout. |
| [Cold route probe](../../audit/dec14-independent/probe.cjs) with --bytes --graphics | Separate disposable copy of that page. Chrome 158, 390 × 844, six seconds, no taps. One visit per place per theme. No missing requests, reported page errors or requested MP3s. The earlier three light overruns are superseded for this copy. |
| [Release metadata](../../../../release.json) | All six stored SHA-256 values differ on the measured copy. Keep release held. Rerun against the chosen build and test restoration before any metadata decision. |

| Raw bytes before interaction | Light | Dark | Current ceiling | Smallest margin |
|---|---:|---:|---:|---:|
| Home | 2,143,387 | 2,043,587 | Unset | — |
| Practice | 2,275,279 | 2,176,452 | Unset | — |
| Fretboard | 2,411,207 | 2,308,349 | 2,450,000 | 38,793 |
| Library | 2,109,814 | 2,014,634 | 2,186,000 | 76,186 |
| Jam | 2,118,762 | 2,015,904 | 2,143,000 | 24,238 |

Keep these [ceilings](../../../tests/budget_bytes.py.txt) and watch the printed result. Jam has the least room. Repeat after the stylesheet changes across themes and graphics tiers. Measure time from a tap to the first sound separately. A quiet launch can still make the player wait. An earlier [recovery test](../../audit/dec14-roadmap/session.md) reached Write in about 17 seconds when a reload interrupted graphics preparation. Capture that case again.

This review did not run the full release matrix, inspect a deployed build, listen to the band, verify physical instruments or perform a next-day trial with people. Keep the web build, Android preview, PC trials and private studio mixes distinct. Preserve local privacy, free browser use and voluntary input. No answer authorizes spending, acquiring sources, collecting recordings or publishing.

## How the answers change the plan

Start with **1, 2, 3, 21 and 25** on the [direction sheet](index.html). These select the player, promise, success measure, first physical setting and next investment. Preserve the recovery work under every combination.

- **Learning leads.** Spend the next block on the first practice and the high-G comparison. Use Jam for transfer. Measure a new example without prompts.
- **Playing with the band leads.** Spend it on eight bars with a part left open for the player, an unfamiliar chart, longer phrasing and a full live rehearsal. Measure timing, space and willingness to keep playing.
- **Writing leads.** Spend it on comparing two versions, durable history and one editable eight-bar phrase. Measure successful recovery and whether a player can explain their choice by ear.
- **Teaching leads.** Package one assignable prompt, an independent variation and a local recap. Observe what a teacher can learn from the evidence without requiring an account.

Use 4–10 for session design, 11–15 for the first teaching example, 16–20 for band and writing behavior, and 22–24 for display and offline choices. If priorities compete, take the smallest example that tests both. A request for songwriting and daily ear training, for example, can start with a saved pair of endings and a blind comparison tomorrow. Leave unanswered choices open. Record confirmed decisions in the existing decision log when planning resumes.
