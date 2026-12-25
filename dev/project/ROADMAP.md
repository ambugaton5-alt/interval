# Interval roadmap

**22 December 2026 · [What runs today](STATE.md) · [Owner’s playing card](PLAYING-CHECK.md) · [Decisions](DECISIONS.md) · [Handoff](HANDOFF.md)**

## Claude’s brief

Help Owner become a better guitarist and make him want to pick up the guitar again tomorrow. Interval is his **reference tool, study room, concept library and practice gym**. Looking up a chord in ten seconds and losing an hour playing over a progression are both successes.

**Claude leads the work.** Choose the problem, the approach and the order. Build on the systems you’re developing wherever they help. Combine them, replace parts, try a different architecture or leave a good idea out. Explore, prototype and test locally without waiting for a proposal review. You can revise this roadmap when the evidence points somewhere better. Keep the reason in the [handoff](HANDOFF.md) so the next session can pick up the thread.

**Owner’s strongest signal is the music.** All six examples he heard needed work. Progressive metal was the clearest failure. He wants a system that reliably makes great backing tracks and improvisations. A revealing question for a new chart is whether you still want to play after the first chorus. When the guitarist takes over, does the band know what to leave out?

<a id="the-order-of-work"></a>

## What matters most

| What Owner should be able to do | What would make a difference |
|---|---|
| **Play over something new.** | The groove, harmony and sound hold up on unfamiliar material. A riff develops through the changes. A solo has direction and leaves space. A live player can interrupt it. |
| **Understand something by playing it.** | A question leads straight to a sound and a place on the neck. The player can take the idea into another song without the guide. A lookup never turns into a compulsory lesson. |
| **Keep playing through a change.** | Edit a chord, mute someone, change tempo, switch views or come back tomorrow. The sound, chart and fingers still agree. The original song and unsaved work are safe. |

A useful place to look is the gap between a great prepared track and a band that can follow a changed bar in real time. Another is the moment a player stops watching the neck and hears where the next chord belongs. Follow whichever discovery would most improve an ordinary evening at the desk. [Texas](PLAYING-CHECK.md) is available for Owner to try on the current build whenever it suits him. Work can continue meanwhile.

## The order since 24 December

Owner chose Face as the neck, asked for a calmer interface, and asked for one plan that moves everything onto it. [One neck](../render/face/ONE-NECK.md) becomes Interval. What makes music, holds lessons and keeps songs moves in whole. The old screens do not.

**What a trial showed.** [`tools/band.cjs`](../render/face/tools/band.cjs) loads only the app's band beside the new page. All 96 songs in twelve keys, 46,839 chord changes, land where the page expects. A chord changed while playing is heard. A song saved by the app opens, plays and keeps every byte. The older Face tools still pass. Nobody has listened, and it has not run on the RTX 4080.

| Step | An evening with it | Done when |
|---|---|---|
| 1 · **Play** | Pick a song, play over the real band, watch the neck follow, change a chord | The page runs at the app's address, on one sound clock, with 76 songs and Owner's own. Saves are read, not written |
| 2 · **Write and Band** | Turn a loop into a verse and a chorus, mute the guitar, change the drums | Edits, Undo, versions and export are safe. A changed song still opens in the old app |
| 3 · **Library** | Read about a chord and see it on the neck you play | Old addresses open the right place. Each figure is on the neck or listed |
| 4 · **Practice** | Take the hard two bars out of the song and work them until the help is gone | One Shape's exercises and One note run over the song that is open. Nothing is scored or assigned |
| 5 · **Switch** | The shortcut opens the new Interval | A month with no reason to open the old one. Then Owner says delete |
| Beside these · **Rough edges** | Each session settles one | The list is a tab in Owner's plan document. A tick means he agreed |
| Beside these · **Light** | The neck you would photograph | He prefers it to the old neck, and it holds 60 frames a second with the band playing. Needs the 4080 |
| Beside these · **The new band** | The same page, better players | The Ensemble system plays through the same few calls, and Owner prefers it. No new songs before that ([ADR-119](DECISIONS.md)) |
| After | Any recording as a chart · help that fades by ear · a player that listens | Each is a trial of its own |

**Where it stands, 24 December, evening.** Steps 1, 3 and 4 are built and tested on [one page](../render/face/ONE-NECK.md): songs, 169 progressions, 139 lessons with their figures, chords, words, fourteen exercises, and links from the old app. Of step 2, writing, copies and export are in. Named versions, drum patterns and amps wait for the band. Nobody has played it yet, and it has not run on Owner's PC.

**Rules for the move.** The old app stays usable until step 5. Something is moved when its old address opens the new place, and then it is crossed off. A feature nobody misses is not rebuilt. The page speaks to the band only through `playSong`, `playLoop`, `updateLoop`, `stop`, `position`, `soundingMarks`, the songs and `subscribe`, so either band fits. The saved form does not change. A lookup never changes the song.

**Who does what.** Claude: the band, saves, the page, the neck's look and teaching. ChatGPT: the slow, checkable work in [jobs](handoffs/jobs/README.md), reviewed by Claude. Owner: what sounds good, what feels calm, and what goes.

## Separate trials

These are resources Claude can use, rethink or set aside. Each has a different starting point. The [current build and evidence](STATE.md) distinguish work in progress from the app Owner opens.

| Question | Where to explore |
|---|---|
| **Can the musicians play as a band?** | `C:\dev\Interval-band` · `dev/src/ensemble/` has chart, form, ideas, parts, coordination, playable hands, a phrase soloist and a live player. `dev/ensemble/jam.mjs` lets the experiment play inside Jam. A generated solo and an answer to a guitarist are different musical tests. |
| **How much better can it sound?** | In Band, `dev/ensemble/judge/` checks written and rendered music. `dev/ensemble/replay/` can prepare alternate performances offline, check their timing and notes, rank takes and fall back to the written part. These tools can expose faults. They cannot decide which performance Owner enjoys. `G:\interval-sounds` and the VIOLET study offer other voices. |
| **Can a player hear the next change unaided?** | In the app since `2026-12-22.study`. [`practice-session.js`](../src/library/practice-session.js) plays the band inside Practice and lets it leave bars empty. Quick change, Major to minor, Five frets and One note are places to try it. It still needs a guitarist’s verdict. |
| **What makes the neck easier to read?** | Face is the neck Owner chose. OneDrive `dev/render/lab/` holds its newest light, and [One neck](../render/face/ONE-NECK.md) puts one interface round it. The musical test is whether a player can find the sounding note, a changing voice or a new grip at a glance. The current flat view is a fallback. |
| **Can the music survive an edit or a change of context?** | OneDrive `dev/design/arrange/` explores Jam Write. `C:\dev\Interval-playalong` connects real recordings, the chart, the neck and Home. Try the surviving Message in a Bottle study, including with video unavailable. Keep the [removals](EXPUNGEMENT_RECONCILIATION.md#second-removal-22-december-2026) intact. |
| **What can we compare fairly?** | `C:\dev\Interval-ensemble` is the original frozen experiment. Leave it and the unseen comparison material untouched. Use the working Band copy or a new isolated experiment for development. |

**A possible connection.** Change A7 to Am7 in a vamp. The guitarist hears C♯ move to C, sees a reachable fingering, plays through a silent bar and brings the idea back into Jam. What should the other musicians keep playing? The same question can reveal a problem in the arrangement, a late display or a lesson that gives the answer away. Any design that makes the experience convincing is welcome.

## Ownership

Claude chooses the technical direction and can do the work end to end. Coordinate shared files and generation through [LANES](LANES.md). Start at `C:\dev\Interval` with `node dev/tools/handoff.mjs`. Read the local notes too when working elsewhere. The [working tree](STATE.md) contains newer music and lesson fixes than its Git tip. Keep a recoverable desktop version before bringing work across. Reconcile source changes and regenerate derived files.

Owner keeps the musical and product choices. Show [names and feel](direction/NAMES.md) in context while they are easy to change. Bring one meaningful choice when his eye or ear matters. Keep trials reversible and separate from replacing a chosen default. Preserve private recordings, songs, libraries and the installed profile. Purchases, external sharing, publishing and deployment require explicit permission.

**Optional reference** · [Milestones](#milestones) · [Band](#a-backing-band-for-any-chart) · [Ten tunes](#ten-anchor-compositions) · [Texas](#next-work-on-texas) · [Practice](#guitar-gym) · [The whole app](#one-idea-through-the-whole-app) · [Listening](#blind-listening-milestones) · [Windows](#acceptance-standards)

The sections below preserve examples, evidence and previous choices. Use what helps. The order is yours.

## Milestones

The familiar labels let older handoffs point to the same outcomes. One change can serve several of them.

| Reference | What success looks like |
|---|---|
| M0 · Reproducible desktop | A clean copy recreates the current app, redirects, launcher and local bank references. Rollback preserves songs and settings. |
| M1 · Musical accuracy | Written parts, releases, silences, edits and played memory agree across playback, preview and export. |
| M2 · Texas and Quick change | The band answers, yields and remembers. The guitarist finds the change in Long V without watching. Real input is still open. |
| M3 · Musical range | Shuffle, dry funk, slow blues and heavy riffs have their own feel on new charts. A study can reach a specific passage. |
| M4 · Repertoire | The [ten anchors](#ten-anchor-compositions) each support a harmony study, rhythm study, exact loop, evolving backing and live exchange. |
| M5 · Extended conversation | Over a longer Jam, the players can trade the lead, return to an earlier idea and leave each other space. |
| M6 · Everyday Windows use | The [desk session](#acceptance-standards) survives load, sleep, a missing device, recovery and an offline restart. |

<a id="sound-phase--a-band-worth-an-hour"></a>

## A backing band for any chart

The [desktop heavy-band fix](../tests/metal_follows_chart.mjs) makes the players follow the written chords. A riff can follow every chord and still sound wrong. Progressive metal makes it easy to hear where accents stop working across the bar, bass and kick disagree or a dense sound hides the attack.

An unfamiliar progression can tell us more than another polished demo. If the writing is hard to judge, compare the rhythm section, a plain rendering and the full mix. If a solo sounds convincing on its own, try leaving a note ringing and coming back in early. A performance prepared for yesterday’s chords can sound wonderful and be wrong for today’s edit. Listen for what actually changed.

The [performance tests](../tests/band_performance.mjs) and [score examples](../tests/score_contract.mjs) offer useful ways to isolate a problem. The 40 development charts helped tune Band. Fresh music gives stronger evidence of generality. Measures learned from 4/4 songs need care in odd or compound time.

### Dorian funk and slow minor blues

| Study | Sound to keep | What to try |
|---|---|---|
| Texas · A · 114 bpm | Take D, shuffle pulse, the bass pickup and restrained guitar | Compare quick IV with Long V. Does the line change where the harmony does? |
| Dorian funk · E · 106 bpm | Dry and syncopated. Bass owns the entrance. Muted guitar and short piano answers interlock. | In Pocket Vamp try B–D–B over Em7. Let the reply land on C♯ over A7. Leave beat four open. Compare Bridge Turn. |
| Slow minor blues · G · 58 bpm | Small club. Four broad beats in 12/8. Organ swells release before the guitar answers. | Play D–C–F over E♭7 in bar nine. Listen for F♯ on D7, then for the ride and lift next chorus. Check the quick iv against the progression study. |

<a id="milestone-2--one-musical-event"></a>

### One musical event

Whatever carries the music between tools, a player should hear the same chord quality, bass, grouping, attacks, ties and rests. Two repeated notes and one held note might light up the same dot. Preview, Jam, Write, Studio, MIDI and WAV need to respect the distinction. The current library uses 28 supported qualities. Edits to future bars should leave sounding notes intact.

The same principle applies to the performers. Can one drummer reach the simultaneous hits? Could the guitar be fingered and picked? Does the bass follow the kick while keeping its own releases? Can the player hear a space for their part?

## Ten anchor compositions

All ten arrangements exist. Their value as musical examples and teaching material varies. Lesson numbers are possibilities. Long V is the companion to Texas. Only that pair has stable lesson section links today.

| Tune | Arrangement · progression · rhythm | Musical test | Lesson |
|---|---|---|---|
| Texas Shuffle | `blues-shuffle` · `quickchange` · `texas` | Change the ending over D7. Compare Long V. | FS02, FS07 |
| Dorian funk | `funk-pocket` · `dorianvamp` · `funk16` | Hear the sixth become the next third. | FS03 |
| Slow minor blues | `blues-slow-128` · `minorblues` · `slowblues` | Bend into the V and leave space. | FS04, FS11 |
| Classic rock | `classic-rock` · `mixorock` · `rockpush` | Hand the pickup to bass through the bridge. | FS08 |
| Alternative rock | `alt-grunge` · `i3iv` · `grunge` | Contrast muted verse and open fifths. | FS02, FS08 |
| Soul ballad | `soul-68` · `sixeight` · `sixeight` | Hold the melody through moving bass. | FS05, FS09 |
| Neo-soul | `neo-soul` · `neosoul` · `neosoul` | Follow one common tone through the inner line. | FS06 |
| Swing jazz | `jazz-standard` · `iiVI` · `swingride` | Resolve sevenths to thirds and trade fours. | FS06, FS11 |
| Low B | `heavy-riff-pocket` · `phrygiandom` · `sevens` | Group seven over four. Compare the raised third separately. | FS12 |
| Twin Gallop | `nwobhm-gallop` · `heavy` · `gallop` | Leave either written guitar line for the player. | FS10, FS12 |

Prefix [arrangement IDs](../src/band/tracks-v2.json) with `v2:`. [Progressions](../src/band/progressions.json) and [rhythms](../src/page/band/05-transport-io.js) isolate related ideas and can use different forms. Low Tide is the quiet 6/8 piano comparison. Keep contrasting accompaniments even where progressions repeat. Preserve IDs, older arrangements and saved versions.

### Heavy music development

**Low B.** In bars 12–19 of Heavy Riff Metal at 120 bpm, `x.xx...` spans 112 sixteenths in groups of seven. A four-bar reset moves the accent. The shared C5 arrives at 0:36 without the count-in. D natural belongs to B Phrygian. D♯ makes a useful contrast. Can a player hold through the stop, cut a reply short and recognize the earlier rhythm later in Open pedal?

**Twin Gallop.** Bars 17–24 at 154 bpm put two independent guitars over B5 → E5. The upper D bends to E and D♯ resolves. Leaving either line to the player exposes register, articulation and whether the other hand has left room.

[Heavy playing](../tests/heavy_playing.mjs) · [Metal audio](../tests/metal_overhaul.mjs) · [Recorded and resampled material](../sound-lab/heavy-jam/playing.md) · [Guitar studies](library/research/guitar-arranging.md)

## Next work on Texas

[FS02](../corpus/src/readings/FS02.md#quick-change) opens Texas Shuffle in A with Short replies and Full band. No save or input is required to play along. With the MiniFuse, the [playing card](PLAYING-CHECK.md) offers a call and three observations. Does A–C–A leave space for A–C–F♯ over D7? Does a hold or a quick return change the answer? Can the player recognize an idea after playing something else?

[Take D](handoffs/stage1a-blues-scorecard.md) is Owner’s choice. A missed reply could come from what the band heard, planned, scheduled or actually played. A cancelled reply should never become a memory. The [Partner tests](../tests/texas_partner.mjs) and [desktop probe](../sound-lab/stage1a/desktop-check.mjs) can help locate a fault. Measuring physical delay takes a real instrument and interface.

## Guitar gym

Practice is voluntary. A direct visit on the Library shelf opens Major to minor. FS02 opens Quick change. The older `#/practice` address still opens Tools. The six-stage Guides path, FS01–06 presets, Five frets and Parallel modes are available to build on.

### The first ten minutes

The [Quick change pilot](../src/library/practice-session.js) runs at 84 or 114 bpm. One way to hear the lesson is to sing C over A7, then over D7. C rubs against the third of A7 and becomes the seventh of D7. On the neck C♯ can fall to C while G falls to F♯. Try the rhythm on muted strings or let the last A ring. Leave a bar open.

**Transfer.** Fold the chart and try Long V Blues. Bar two stays on A7. D7 arrives in bar five and E7 lasts through bars nine and ten. Finding that change independently tells us more than finishing the exercise. Returning should recover the same step and tempo, including any unsaved Jam.

<a id="milestone-4--teach-for-recall-and-transfer"></a>

### Library commitments

**What’s in the Library.** The [second removal](EXPUNGEMENT_RECONCILIATION.md#second-removal-22-december-2026) is in the working build. Preserve redirects for all 57 retired readings, the formulas in E02 and E03, Message in a Bottle, the Dorian lab, all term cards and the bass, ukulele and banjo material. A useful idea from a retired page could still have a home in a live tool.

| Corrected in `2026-12-22.band` | Verify with the instrument |
|---|---|
| [N14 · Sixths](../corpus/src/readings/N14.md#sixths) | A adds a sixth over C major. Distinguish a colour that works from a member of the C major triad. |
| LX-CAGED · upper strings | Check all five grips. In the G shape, C–E–C doubles C and lacks G. Show where to find a complete triad. |
| [u11S · verse](../corpus/src/readings/u11S.md) | Line four has seven chord events in four bars. Make the count agree with the chart and playback. |
| [bs06 · finding the form](../corpus/src/readings/bs06.md) | The first D is in bar five. D also occurs in bar ten. Give a player who loses their place an unambiguous cue. |

FS04’s neighbouring notes, FS05’s one-note changes and FS06’s shells are ready for playing feedback. Other possibilities include FS11 by ear, the Drop D aside in [E26](../corpus/src/readings/E26.md#open-g) and examples without a direct figure. Their usefulness with an instrument matters more than filling gaps in the catalogue. The [teaching charter](handoffs/fretscience-aug-content-charter.md) and [reading tools](../design/READING_TOOLS.md) give context. Quizzes, streaks, assignments and grading remain retired.

### How to expand and verify

[The catalogue](../src/band/tracks-v2.json) has 460 sections. Texas (`easy`, `lift`) and Long V (`opening`, `ride`) use [`lessonTrack`](../src/page/band/06-public-api.js). Pocket Vamp and Minor Blues Chorus are promising places to extend the idea if it helps a player. Older `lib=` links, cancellation and the original song need to survive the trip between [Practice](../src/library/practice-session.js) and [Jam](../src/page/module/08-jam-boot.js).

[Scene v1](../src/page/module/01-core-dom-theory.js) highlights a set of targets. [C–C–C–B](../corpus/src/readings/E08.one-note-change.1.md) and [four F♯s](../corpus/src/readings/E31.dorian.1.md) show why that alone cannot describe an ordered line. The [routine designs](direction/ROUTINES.md) and [Follow the chords](../corpus/src/readings/N16.md) offer more ideas.

| Skill | First comparison | Transfer |
|---|---|---|
| One note, changing roles | Hold B over the seven diatonic triads in G. Show scale degree separately from the interval above each root. | Take the third and seventh through a ii–V–I in C, then F. |
| Ear to neck | Copy two notes and a rest. Sing or imagine F versus F♯ above A. | Find C♯ in E Dorian and land on A7. Hide the answer until requested. |
| Finding home | Start Am7–D7. Return to Am7, settle on G or continue through G7 to C. | Explain which ending changes the role of D7. Apply it to a fresh key in [N17](../corpus/src/readings/N17.md). |
| Building chords | Raise G to G♯ in A minor. Compare Em with E and C with C augmented. | Find the leading tone on another string. Try Am versus A before Dm. |

## One idea through the whole app

F → Fm → C puts A–A♭–G on one string. Can a player hear the difference between moving that voice alone and striking the whole grip again? The five places and [chosen names](direction/NAMES.md) give this idea different uses.

| Place | What the player relies on |
|---|---|
| **Library** | Find Fm directly, hear the third fall and return to the exact example. Practice is optional. A missing online recording must leave a playable explanation. |
| **Fretboard** | Show the same note, tuning and position. Keep Next note, Reveal, Gear Shift, Mode ruler and Circle of Fifths consistent. Respect handedness, capo, re-entrant tuning and the banjo’s short fifth. |
| **Tools** | Keep Find, Tuner, Pulse and Compare chords direct. Stop ends an audition and clears its marks. Lookups leave the saved song alone. |
| **Jam** | Play first. Keep Now, Next, transport and Stop visible. In Write, Stay keeps the selection and Auto-advance is optional. Studio shares the same clock, band mix and version. Preserve Classic / Adaptive, Shared room and Upright piano. |
| **Home** | Reopen the exact song or Practice step silently. Two pins at the same route must retain different songs. Test Undo, Save version, export and restore with disposable copies. |

**A revealing display check.** With twelve bars and Improvise open, can the player distinguish the current chord, anticipated note, sounding note and selection? A snapped window, larger text or forced colours can change the answer. The current references are Folio, the home square, chord-root diamond, colour hexagon, single main sound key, 52 px Stop and flat fallback. The unstable Opal basis cache remains disabled.

## Blind listening milestones

[ADR-113](DECISIONS.md) reserves blind listening for a decision that could change the band. No blind comparison is due. These proposed comparisons apply only if a choice would benefit from one. Keep at most three sessions and 24 minutes across the roadmap. Ordinary playing, labelled development clips and visual reviews are separate. The [Texas pairs](../sound-lab/stage1a/echo-pairs.mjs) are synthetic rehearsal material.

| When | Question and comparison | Decision rule |
|---|---|---|
| **M2** · 8 pairs, up to 8 minutes | After real playing succeeds, which reply fits? Hold the call and backing fixed. Swap answers for gap versus hold, short versus long, low versus high and later recall, in both directions. | At least 6/8 matches and no repeated interruption of holds before extending that behaviour. |
| **M3** · conditional, 6 pairs, up to 6 minutes | Would a new sound replace the reference across all three styles? Same performance, one exposed passage and one mix per style, 10–15 seconds each. Skip for speed or size changes alone. | At least 5/6 clear preferences. Keep the reference where a defect remains. |
| **M5** · 6 pairs, up to 10 minutes | After the long Jam, which ensemble invites more playing? Compare 20–35 second passages with the same input, backing and palette. Test space, development and a change of lead twice each. | At least 5/6 clear preferences with no repeated interruption or missed handover. |

Use a stable build, unheard examples and the intended Windows playback path. Fix key, tempo, count and seed. Match loudness, check peaks, balance order and hide identities. Allow replay, ties and early exit. A tie earns no win. Keep the reference on an unclear result. Record the build, counts and a short observation without recording the player. Skip unnecessary tests. Never accumulate a queue of comparisons.

## Acceptance standards

### Maximum PC fidelity

The only product target is Owner’s Windows PC, MiniFuse and RTX 4080 at 3440 × 1440. There is no installed sound-bank size cap. Keep the existing code for other platforms. Phone, Android, public web delivery and redistribution are outside this plan. Keep the desktop origin on port 41731 stable and use disposable profiles for verification.

### Device budgets

These are proposed targets. Record the build, sample rate, buffer, cache state, bank and graphics load.

- **Sound.** Measure the first audible note, aiming for ≤1.5 s cold and ≤250 ms warm. Change key or tempo within 1 s while the band continues. Compare at about −16 LUFS with peaks below −1 dBTP. Verify missed notes, re-entry and bleed on physical input before tuning latency.
- **Load.** Run 30 minutes with the full bank, moving fretboard, edits and Studio. Aim for zero audible interruptions and stable 60 Hz drawing. Reduce graphics first. Check a missing drive, bank switch during sustain and Stop while loading.
- **Recovery.** Deny input, unplug, sleep, reconnect and restart offline. Interrupt a save. Restore the last complete version, loop and study position. A device returning must never start playback. Verify update and rollback with the installed launcher.
- **Privacy.** Input stays off until requested. Listening and recording are separate. Preserve explicit takes and MIDI and WAV export. Live MIDI capture, the player rig, REAPER bridge and plug-in hosting stay retired. No automatic recording or monitoring.

## Where the older plans fit

| Reference | What carries forward |
|---|---|
| [17 Dec plan](briefs/interval-plan-dec17.md), [19 Dec proposal](handoffs/2026-12-19-unified-roadmap-proposal.md), [21 Dec audit](audit/2026-12-21-full-audit.md) | Musical exchange, safe edits and repeatable builds. Check dated findings against the current tree. |
| [Sound roadmap](SOUND_ROADMAP.md), [audio rebuild](AUDIO_REBUILD.md), [instrument review](library/SOUND_PLAN.md), [feasibility](handoffs/stage2a-feasibility.md) | Use exposed parts to separate arrangement, performance, recording and mix problems. Keep measured costs and reference banks. |
| [Design](direction/README.md), [implementation](direction/IMPLEMENTATION.md), [fretboard learning](direction/FRETBOARD-LEARNING.md), [visual roadmap](../design/VISUAL_ROADMAP.md) | Shared selection, recovery, playability, print and the one-note change. |
| [Music](direction/MUSIC.md), [repertoire](direction/REPERTOIRE.md), [routines](direction/ROUTINES.md), [lesson handoff](handoffs/2026-12-19-lesson-lane-handoff.md) | Use the ten anchors, existing tools and a transfer to a second musical setting. Keep earlier examples for comparison. |

[State](STATE.md) records evidence. [Decisions](DECISIONS.md) preserves Owner’s choices. The OneDrive `output` handoff is a snapshot for Claude. The original 21 Dec research packet is archived there. The new brief supersedes its proposal-only instructions. Earlier schedules and research questions are optional background. The detailed 21 Dec plan is available with `git show 147148f:dev/project/ROADMAP.md`.
