# Interval · Music, sound and experience

**19 December 2026 · Adopted · [ADR-112](DECISIONS.md)**

Start with [current evidence](STATE.md), [the shared handoff](HANDOFF.md) and [lane ownership](LANES.md). This is the single delivery order for the band, experience, visual and teaching plans. Earlier stage numbers remain valid evidence references. M0 and M1 are the first implementation pass. The first playing decision is Texas Shuffle. Keep take D as the reference.

**First rehearsal.** Open Texas Shuffle on Play. See the whole chorus, hear the count, follow Now and Next. Select Improvise → Short replies → Listen. Play a three-note pickup, leave a bar empty, then repeat the pickup and sustain the last note through the gap. Listen for an answer the first time and room the second. Trade twos, switch off input, stop and reopen the same song. This path exercises the score, backing, handovers, recovery and phone layout together.

## 1. Product direction

Interval should become an exceptional music theory resource, composition tool and interactive rehearsal environment. Its defining experience is playing with musicians who understand the music, listen to you and make you want to keep playing.

Two development priorities will run concurrently.

- **Music and audio.** Composition, instrumental realism, groove, arrangement, improvisational intelligence and production quality.
- **Experience and cohesion.** Intuitive navigation, beautiful musical diagrams, responsive interaction, accessibility and a consistent experience across the entire application.

The following decisions incorporate Owner’s direction during this audit.

| Area | Direction |
|---|---|
| Repertoire | Ten exceptional anchor compositions, each supporting several musical uses |
| Partner | Listen, leave space, develop the player's ideas and recall them later |
| Platform | Desktop-first audio quality, shared musical content with lighter phone and web rendering |
| Jam | Play first, with the chart, Now, Next and transport immediately accessible |
| Live input | Audio interface or microphone only |
| Guitar processing | Retire the player-facing guitar simulator, REAPER integration and plug-in hosting plans. Preserve the band's own amplification and production systems |
| Learning | Self-directed exploration, interactive explanations and voluntary practice |
| Release | Local development until explicitly approved |

## 2. Audit findings

### Audit baseline · 19 December

This dated baseline reconciles source and local builds with agent handoffs, GitHub, Drive plans, prior planning conversations, design studies and lab evidence. See [current state](STATE.md) for changes since the audit, including Fable’s completed Batch 1 at `41017c4` with close `bfb72d4` and the uncommitted desktop candidate.

The authoritative working directory is `C:\dev\Interval`. The OneDrive checkout is a frozen archive. Its desk layout and Improvise access informed the local candidate.

| Area | Verified position |
|---|---|
| Active development | `integration/dec18`, commit `92ee913`, with 45 pending working-tree entries |
| Public application | [December 6 release](https://interval.ambugaton5.workers.dev/release.json) |
| GitHub | [Integration branch](https://github.com/ambugaton5-alt/interval/tree/integration/dec18) is two commits ahead of `main`, with additional local work outstanding |
| Music library | 95 arrangements, 169 progressions, 209 rhythms, 57 styles, 16 meters and 147 licks |
| Desktop repertoire | Texas Shuffle and Long V Blues use the new prepared-performance system |
| Sound | 31 rigs, 14 drum kits, sampled instruments, Band v2 and adaptive performance systems |
| Learning | 163 live readings, 213 examples, 320 terms, 134 facts and 33 visible song recommendations |
| Lessons | FS01–FS06 implemented. FS04–FS06 await playing reviews |
| Visual design | Folio, Opal, Satin, Study light, shared markers and numerous responsive improvements |
| In progress | Desktop band integration, Folio refinements and Fable's lesson, theory-label and layout work |

### Highest-priority discoveries

| Priority | Finding | Consequence |
|---|---|---|
| **P0** | Changing authored guitar parts affected **0 of 82** active Band v2 arrangements in the controlled comparison. Keyboard changes affected **1 of 75**. | A composer cannot reliably determine what the band plays. |
| **P0** | The desktop prepared-performance filter removed generated guitar replies in both blues simulations. | Partner can compose a response that never reaches the listener. |
| **P0** | Repeated planning with one player phrase and a stationary clock increased Partner's stored phrase count from 6 to 21. | Unperformed material can influence later musical decisions. |
| **P0** | The harmony adapter converts minor-major seventh chords to minor sevenths and conflates several other chord qualities. | The accompaniment can contradict the chart and lesson. |
| **P1** | The 57 styles are classified into eight broad Band v2 families. | Genre identity requires substantially more verification and specialization. |
| **P1** | Two desktop arrangements occupy 856 MB. Recorded preparation times are approximately 2–3 seconds. | The current delivery approach scales poorly. |
| **P1** | Phone-sized Jam measurements reached 2.403 MB in Day and 2.300 MB in Night against a 2.143 MB ceiling. | The static size check misses actual route costs. |
| **P1** | Lesson `lib=` links identify progressions. They cannot independently guarantee a specific arrangement and section. | The proposed lesson-to-repertoire integration needs a stronger interface. |

### Checks before implementation

- Build consistency, release manifest, publish allowlist and corpus dry run passed.
- Seven mechanical test groups passed, with 436 individual Node tests passing and one skipped.
- All 16 dedicated blues performance tests passed.
- All 48 visual integrity checks passed.
- Across 138 distinct selected browser tests, 134 passed. Failures concern the Fm page, chord-grid alignment, compact fingering legibility and a catalogue-count expectation that includes archived tracks.

These results establish a useful engineering baseline. Physical-device performance, musical quality and human interaction still require direct listening and playing.

## 3. The next-generation music system

### A. One authoritative musical score

Make the score the shared foundation for Jam, Write, Studio, Partner, lessons, previews and exports.

Extend the existing Band v2 chart representation to preserve:

- Exact chord quality, spelling, inversion, bass note, duration and harmonic function.
- Written instrumental parts, rhythmic figures, articulations and intentional rests.
- Sections, transitions, pickups, endings, repeated motifs and energy contours.
- Player roles, register, instrument ranges and performance constraints.

Separate required chord tones from optional colours and tensions. A written part controls its musical material. The arranger can develop the remaining space.

Build on the existing arranger, voicing solver and vocabulary engine. Use [guide-tone research](https://mtosmt.org/issues/mto.19.25.2/mto.19.25.2.smither.html) to strengthen harmonic movement and [Logic's Session Players](https://support.apple.com/guide/logicpro/chords-and-session-players-lgcp70dd5af3/12.3/mac/15.6) as a reference for coordinated instrumental roles.

Every supported written part produces its intended musical change. All 28 existing chord qualities retain their defining intervals. Playback, chart, MIDI export and WAV export agree on the performance.

### B. Compose an ensemble

Give every musician a recognizable musical responsibility.

| Player | Development priority |
|---|---|
| Drums | Style-specific pocket, limb-aware patterns, ghost notes, dynamic backbeats and purposeful fills |
| Bass | Kick relationship, melodic approaches, note length, string choice, slides and voice leading |
| Guitar | Playable grips, independent takes, picking direction, string crossings, damping, bends and authentic articulation |
| Keys | Independent hands, register, pedal behaviour, inner melodies, shells and intentional omissions |
| Ensemble | Shared accents, contrasting sections, conversational space and coordinated returns |

Preserve the preferred blues take D as the initial sonic reference. Develop each instrument through exposed passages and complete mixes.

Use the [Groove MIDI Dataset](https://magenta.withgoogle.com/datasets/groove) for recorded performance timing where appropriate. Explore instrument-relative timing using [swing research](https://www.nature.com/articles/s42005-022-00995-z) and shape syncopation using [research into groove and movement](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0094446).

Avoid universal random timing offsets. Each genre needs its own relationship between pulse, articulation and rhythmic tension.

### C. Partner — musical conversation

Retain the existing phrase analysis, Factor Oracle, melodic planner and adaptive ensemble work. Rebuild their coordination around five abilities.

1. **Listen.** Detect entrances, rests, dynamics, register, rhythmic motifs and confident pitches from microphone or interface audio. Use rhythm and dynamics when pitch confidence is poor.
2. **Make room.** Recognize sustained notes, unfinished phrases, repeated figures and occupied registers. Silence must remain a valid musical choice.
3. **Answer.** Generate several possible replies, including a rest. Evaluate harmonic direction, rhythmic fit, playability, stylistic character and interference with the player.
4. **Remember.** Retain distinctive player motifs and actually performed replies in bounded session memory. Speculative arrangements must never become memories.
5. **Develop.** Reintroduce an idea through displacement, inversion, fragmentation, rhythmic augmentation, reharmonization or a new instrumental voice. Never replay a motif over a sustained player note just because the recall window opened.

Keep the everyday controls compact.

| Mode | Behaviour |
|---|---|
| Play along | Dependable arrangement with restrained variation |
| Short replies | Respond naturally to openings in the player's phrases |
| Trade twos / fours | Explicit alternating turns with clear handovers |
| Open jam | Longer musical development with recurring ideas and evolving sections |

The research foundation includes [IRCAM’s work on musical memory and improvisation](https://www.ircam.fr/en/magazine/reach-journey-to-human-machine-co-creativity), [ReaLchords](https://proceedings.mlr.press/v235/wu24c.html), [Notochord](https://arxiv.org/abs/2403.12000) and the recent [Magenta RealTime 3](https://magenta.withgoogle.com/magenta-realtime-3).

Use those systems to inform controlled experiments. Keep the first production implementation local, score-aware and compatible with the existing application. Neural accompaniment remains a research candidate until it demonstrates better musical judgement under the same constraints.

**Blind comparison.** Play the same opening twice. Leave space on one pass and continue playing on the other. Swap the resulting accompaniments without revealing their origin. Partner succeeds when the correct response consistently feels more appropriate.

### D. Rendering and production

Replace the growing collection of complete pre-rendered performances with a hybrid system.

- Prepare reusable sampled voices, articulations and short phrases in workers.
- Keep the audio thread responsible for precise playback and continuous DSP.
- Allow the band to revise future events without disturbing sounding notes.
- Give Partner a dedicated audible voice independent of prepared accompaniment.
- Keep complete rendered performances for comparison, locked playback and export.
- Deliver smaller instrument banks on phone and web while preserving the score.

Follow [Web Audio scheduling guidance](https://web.dev/articles/audio-scheduling) and [AudioWorklet design guidance](https://developer.chrome.com/blog/audio-worklet-design-pattern). Measure loudness and true peak using [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770-5-202311-I).

Live listening stays off until requested. Remove player-facing MIDI input and the external guitar-host workflow. Retain MIDI file export and independent recording functionality. No automatic monitoring or background recording.

## 4. A composed music library

### Ten anchor compositions

Each row starts with real material in [the arrangements](../src/band/tracks-v2.json), [progression book](../src/band/progressions.json) and [Rhythm Station](../src/page/band/05-transport-io.js). Prefix arrangement IDs with `v2:`. The studies isolate an idea and may use a different form. Only Texas and its Long V companion have prepared desktop parts. Keep candidates provisional until their score, sound and playing review pass.

| Order and tune | Arrangement · changes · rhythm | What the player should hear and try | Lessons |
|---|---|---|---|
| 1 · Texas shuffle | `blues-shuffle` · `quickchange` · `texas` | Hear C rub against C♯ on A7 and settle as the seventh of D7. Answer the first riff an octave higher in the lift. Compare bars 9–10 with Long V. | FS02, FS07 |
| 2 · Dorian funk | `funk-pocket` · `dorianvamp` · `funk16` | Land the natural sixth of i as the third of IV. Give bass and guitar complementary sixteenths. Leave beat four to the player. | FS03 |
| 3 · Slow minor blues | `blues-slow-128` · `minorblues` · `slowblues` | Carry the minor changes into 12/8 and add the quick iv in bar two. Bend into a chord tone over the ♭VI7–V7 descent and rest through the reply. | FS04, FS11 |
| 4 · Classic rock | `classic-rock` · `mixorock` · `rockpush` | Turn a pentatonic pickup into a hook over I–♭VII–IV. Move the pickup to bass for the bridge and bring the guitar back on the last push. | FS08 |
| 5 · Alternative rock | `alt-grunge` · `i3iv` · `grunge` | Strip the thirds from the changes and write an eight-bar answer. Compare a muted verse with the full ride and open fifths. | FS02, FS08 |
| 6 · Soul ballad | `soul-68` · `sixeight` · `sixeight` | Let the bass connect inversions under a held upper voice. Sing the sixth against the tonic, then harmonize the same melody another way. | FS05, FS09 |
| 7 · Neo-soul | `neo-soul` · `neosoul` · `neosoul` | Keep a common tone across extended voicings. Answer a chromatic inner line in a higher register and hear where the bass can sit out. | FS06 |
| 8 · Jazz standard | `jazz-standard` · `iiVI` · `swingride` | Follow sevenths down to thirds, tonicize vi and trade fours through the cadence. Bring back the opening line with a different ending. | FS06, FS11 |
| 9 · Classic metal | `nwobhm-gallop` · `heavy` · `gallop` | Maintain a low pedal under twin lines. Contrast natural minor with a raised seventh on V, and let the second guitar return the call. | FS10, FS12 |
| 10 · Progressive metal | `heavy-riff-pocket` · `phrygiandom` · `sevens` | Develop the seven-sixteenth cell across the bar. Expose ♭2 against a major third, drop the whole band for one accent and rehearse the return. | FS12 |

**Library triage.** Run `node dev/tools/sound_audit.mjs --json` and inspect `library`. Retain the three treatments of I–IV–V–IV (`threechord`, `reggae`, `salsamontuno`) for their different accompaniments. Retain `popclap` and `gfunk` as a straight versus swung sixteenth comparison. All 169 progressions and 209 grooves now have study text. Check roots, qualities, slash bass, meter, grouping, hit locations and per-step modifiers with the library tests before listening. A structural pass preserves an ID. It grants no editorial or sound approval.

### Every anchor includes

- A complete original arrangement with an identifiable hook, development, contrast, return and ending.
- A progression study with Roman numerals, functional analysis, characteristic voicings and alternative changes.
- Rhythm studies isolating subdivision, accents, anticipation and instrumental interaction.
- A repeatable groove, an evolving backing track and an improvisational exchange.
- Instrument takeovers, section loops, tempo adjustment and supported transpositions.
- A short explanation of what to hear, where to enter and what makes the style recognizable.

Establish stable arrangement and section identifiers alongside existing progression IDs. Preserve old links, saved songs and player-owned versions.

Audit all 169 progressions and 209 rhythms for accuracy, duplication, musical usefulness and stylistic credibility. Classify each for retention, revision, consolidation or archival. Publish only the strongest reviewed material into normal discovery. Preserve the underlying catalogue for compatibility.

## 5. App cohesion and experience

Run this work alongside every musical milestone.

### The five places

| Place | Purpose |
|---|---|
| Fretboard | Explore pitches, relationships, positions and playable shapes |
| Library | Find answers, understand theory and choose voluntary practice |
| Home | Resume music, recover sessions and reach saved material |
| Tools | Find and use a specific musical tool quickly |
| Jam | Play, write, improvise and balance the band |

### Play first

Keep the chart, current chord, next chord, transport and Stop visible. Improvise opens the response modes and Listen controls.

Adapt the composition to phone portrait, landscape, tablet, laptop, desktop and ultrawide individually. Preserve the complete chord overview on phones. Use the available space on ultrawide displays for music, sections and performance controls.

Reconcile the archived Improvise and ultrawide implementation selectively with the canonical band system. Preserve its useful layout and discoverability work while removing obsolete MIDI controls and correcting misleading Partner labels.

### Write and Studio

- Implement Owner's selected **Stay** behaviour. Audition the edited chord and retain its selection. Offer optional Auto-advance.
- Preserve one musical selection across Chords, Section, Band and Drums.
- Keep Undo, musical comparison, Save version and recovery dependable.
- Retain Studio for the band's mix, instruments, effects and takes.
- Keep Play, Write and Studio on one transport and one musical timeline.

### Visual system

Consolidate the existing Folio direction, Satin surface, Graphite night treatment and marker canon.

- Lapis square for home, vermilion diamond for chord root and jade hexagon for colour notes.
- Consistent typography, component sizing, state feedback and musical terminology.
- Clearly distinguish sounding, selected, anticipated and unavailable notes.
- Prioritize legibility and stable frame times before further lighting effects.
- Keep the unstable Opal basis cache disabled and native DXR experiments isolated.

Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) as the accessibility baseline. Keep the established 52 px Stop target and test keyboard navigation, contrast, enlarged text and reduced motion.

### Library and learning

Retain Batch 1 spelling, label controls, Chords links, Fm layout and linter coverage. Review FS04, FS05 and FS06 with an instrument, then develop FS11 using the existing ear-training tools.

Continue FS07–FS10 and FS12 as their anchor compositions become available. Preserve the six-stage guided path, optional routines, beginner access, song recommendations, interactive diagrams and the revised reference material.

Review the 75 examples without a current figure reference and 12 song recommendations without a live placement. Reuse worthwhile material without automatically restoring retired readings.

Keep quizzes, compulsory assignments, streaks, grading and the removed Today system retired. Maintain guitar, bass, ukulele and banjo support throughout.

### Teaching and visual work to carry forward

Keep the [FS charter](handoffs/fretscience-aug-content-charter.md), [reading tools](../design/READING_TOOLS.md), [retirement reconciliation](EXPUNGEMENT_RECONCILIATION.md), [naming guide](direction/NAMES.md) and corpus rules in [CLAUDE.md](../../CLAUDE.md) as source references. Protect Reveal, Gear Shift, the single-fret interval changes, P4–P7 labs, Visual theory, deep links, checked spellings and the six retained readings. Gently bridge each lesson to one musical action. Use existing Help, lab and routine components. Keep completion in session storage. FS04 is first in the lesson queue, then FS05 and FS06, one verdict at a time. Defer the extra uke batch, Behind the Song backlog, fade automation, new catalogue widgets and new tracking. Preserve the existing instruments.

Use the desk surface to make the current chord easiest to read. Keep lighting optional and maintain the flat fallback. Check low-power, reduced motion, forced colours, day and night. Keep native lighting research, GPU composition and purchasing decisions outside the critical path.

## 6. Execution roadmap

Milestones advance on evidence. Calendar estimates should follow the first complete musical implementation.

| Milestone | Music and audio | Parallel UX and learning | Exit condition |
|---|---|---|---|
| **M0 — Consolidate** | Preserve the blues engine, sources and reproducible assets | Reconcile pending Folio, Fable and archived interface work | One reproducible canonical candidate |
| **M1 — Musical accuracy** | Repair written parts, chord semantics, voice routing and Partner memory | Fix the four browser failures, input choices and misleading performance states | The score, display and sound agree |
| **M2 — One exceptional band** | Rebuild Texas Shuffle around take D, with audible adaptive replies | Deliver Play-first Jam and the first complete lesson handoff | Owner wants another chorus and recognizes Partner's response |
| **M3 — Musical range** | Add Dorian funk and slow minor blues, prove the scalable renderer | Improve Write, section looping, recovery and phone performance | Three distinct styles pass musical and technical review |
| **M4 — Repertoire** | Complete the remaining seven anchors in small batches | Connect lessons, rhythm studies, progression discovery and routines | Ten reviewed compositions with their complete supporting material |
| **M5 — Conversation** | Deepen motif development, ensemble interaction and longer improvisation | Refine turn cues, controls, accessibility and uninterrupted practice | Partner sustains a convincing extended session |
| **M6 — Finish** | Master across the collection and validate hardware | Complete cross-app visual, editorial, responsive and offline checks | Release candidate ready for explicit approval |

### Acceptance standards

Measure these targets on the reference device and record the build, device, sample rate, buffer, cache state and failures. These are proposed engineering targets. A mechanical pass cannot sign off tone or time feel.

| Measure | Target |
|---|---|
| Desktop first playable sound | ≤1.5 seconds cold, ≤250 ms warm |
| Prepared key or tempo change | ≤1 second while playback continues |
| Audio stability | Zero audible interruptions during a 30-minute combined session |
| Mixing | Approximately −16 LUFS for matched comparisons, peaks below −1 dBTP |
| Musical accuracy | All supported keys, meters, written parts, role mutes and releases verified |
| Groove | Eight consecutive loops remain convincing at slow, intended and fast tempos |
| Interaction | Correct response preferred in at least six of eight blinded paired trials |
| Phone cold load | Jam ≤2.143 MB, Library ≤2.186 MB, Fretboard ≤2.450 MB, measured by actual route |
| Visual performance | Target 60 Hz on the intended capable desktop, with graceful graphics reduction |
| Recovery | No lost song, key, tempo, edit or saved version across tested interruption scenarios |

Complete physical microphone and interface testing, phone airplane-mode testing and an ultrawide playing session before release.

### Ownership and governance

Maintain two coordinated implementation lanes.

- **Engine and integration** owns the score, band, audio, Partner, performance and generated build.
- **Experience and content** owns navigation, interaction, visual consistency, lessons, editorial work and usability.

One integrator coordinates shared files and generation. Preserve existing agent work, use disposable profiles, regenerate derived files and rebuild the desktop application at milestone boundaries.

Keep delivery order here, the latest verification in [STATE](STATE.md) and lasting choices in [DECISIONS](DECISIONS.md). Earlier schedules supply research and historical evidence.

Record implementation, verification, listening, approval and deployment separately. Limit Owner's review workload to one focused decision at a time, normally within fifteen minutes.

### Order of work and evidence

| Gate | Evidence required to move on | If it falls short |
|---|---|---|
| M0 · Former Stage 0 and integration | Preserve Batch 1, the local blues pack and Folio work. Reproduce the build, catalogue, tests and launcher on the canonical line. Keep the checkpoint, redirects and rollback path. | Hold the prior bundle. Isolate the conflicting source before generating again. |
| M1 · Former Stage 2A | Run the score contract across all tracks and chord qualities, including silence and scheduled releases. Compare the same event trace in live, preview, MIDI and offline audio. Test hidden tabs, denied permissions, unplugging and cancellation. | A missed part, dropped answer or busy-bar collision blocks promotion. |
| M2 · Former Stages 1A and 2B | One Texas score through Jam, Write, Studio and a lesson link. Check the turnaround, amp, mute, slide, ending and clean handoff at 84, 114 and 144 BPM, in all keys. Compare against [take D](handoffs/stage1a-blues-scorecard.md). | Keep D and existing stable IDs. Rewrite the exposed part before tuning the master. |
| M3 · Former Stage 2A feasibility | Compare CPU, memory, cold and first-note timings with [the feasibility record](handoffs/stage2a-feasibility.md). Demonstrate a worker-prepared sample or phrase reused by all keys, shared musical events on light and full paths, and accurate attack and release across a tempo edit. | Keep the two prepared arrangements as references. Do not multiply the 856 MB design by ten. |
| M4 · Former Stages 2C and 3 | Review one pair at a time, with a lead sheet, groove isolation, played part, answer, mute and lesson check for each. Confirm sample origin, attribution, distribution terms and availability offline. | Keep candidates out of normal discovery. Older links, chart edits, saved songs and versions must still resolve. |
| M5 · Former Stages 4 and 5 | Repeat the blind trial below with a second instrument and unfamiliar key. Home resume, saved takes, return to reference material and voluntary practice retain the same context. | Keep the best shorter exchange. |
| M6 · Former Stages 6 and 7 | Meet the device, listening, offline, recovery, accessibility and mastering gates. Prove the install, update, cache and rollback paths before a separate release request. | Leave the candidate local. |

**Eight pairs, one decision.** Use the same key, tempo, seed, count and backing. Prepare four contrasts with two repeats each, randomize order and match levels. Compare an answered gap with a held note, a short pickup with a long line, a high register with a low one, and later recall of the actual motif with recall from the other take. Score the fit before revealing the pairing. Require six of eight correct and no repeated interruption of held notes. Log only counts, settings and a short musical observation. Limit the sitting to 15 minutes. If inconclusive keep the baseline. No stored player audio is required.

**Delivery constraints.** Maintain the zero-cost static web path, the approved license boundary, local assets and a stable desktop origin at port 41731. Use the source builder, release manifest and cache regeneration in order. Test actual compressed navigation with empty caches before adding a bank. Load audio on demand. Stop must cancel pending preparation. Directories containing experiments and private material stay outside publication.

**Start each change** with `node dev/tools/handoff.mjs` and the [mechanical gates](LANES.md). Make source edits on the active branch, record failures and distinguish local, verified, heard, committed, pushed and deployed. Never use the archive as a build target.
