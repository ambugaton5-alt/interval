# Interval · Music, sound and experience

**21 December 2026 · [ADR-112 through ADR-114](DECISIONS.md) · [Blind listening milestones](#blind-listening-milestones)**

Start with [current evidence](STATE.md), [the shared handoff](HANDOFF.md) and [lane ownership](LANES.md). This is the single delivery order for the band, experience, visual and teaching plans. Earlier stage numbers remain valid evidence references. Keep ADR-112’s ten anchors and take D. The next work is M2, a complete Texas Shuffle exchange. [ADR-113](DECISIONS.md) reserves blind listening for major advances. Start the learning work alongside Texas with [the guitar gym](#guitar-gym).

**First rehearsal.** In Library → FS02 open the Texas Shuffle card in Jam. Choose Improvise. Short replies and Full band are selected for this lesson. Enable audio input or mic, then Play preview. After the count play A–C–A over A7 on beat one, the last triplet of beat two and beat three. Release before beat four. Leave bar two open for the answer over D7, ending on F♯. Repeat with the A ringing across the change. Check timing, space and whether you recognize the idea later. Turn input off, stop and return to FS02. No save is needed. From Jam itself choose Full band explicitly for this check.

## 1. Product direction

Interval should help Owner become a well-rounded guitarist. Make it a place to study a concept, look up a precise answer and practice the skill until it works in a song. Its defining experience is playing with musicians who understand the music, listen to you and make you want to keep playing. Keep composition, theory and rehearsal connected through the same music.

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
| Learning | Self-directed study, playable reference and voluntary [Practice](#guitar-gym) across ear, hands, time, harmony and repertoire |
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
| Original | Follow the written arrangement |
| Room to play | Steady, open backing |
| Short replies | Respond naturally to openings in the player's phrases |
| Trade twos / Trade fours | Explicit alternating turns with clear handovers |

Longer development and recurring ideas belong to the music. Keep those goals out of the mode list until the player can select them.

The research foundation includes [IRCAM’s work on musical memory and improvisation](https://www.ircam.fr/en/magazine/reach-journey-to-human-machine-co-creativity), [ReaLchords](https://proceedings.mlr.press/v235/wu24c.html), [Notochord](https://arxiv.org/abs/2403.12000) and the recent [Magenta RealTime 3](https://magenta.withgoogle.com/magenta-realtime-3).

Use those systems to inform controlled experiments. Keep the first production implementation local, score-aware and compatible with the existing application. Neural accompaniment remains a research candidate until it demonstrates better musical judgement under the same constraints.

**Development check.** Replay a known call into the input processor. Change one thing at a time, such as its duration or final accent. Trace what the system heard, planned, sent and played. Check that the score shows the sounded notes and that a held note prevents the reply. Use labelled renders to diagnose surprises. Reserve [blind listening](#blind-listening-milestones) for the integrated result.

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
| 10 · Progressive metal | `heavy-riff-pocket` · `phrygiandom` · `sevens` | Keep B Phrygian in the riff. Carry seven sixteenths over four beats, stop together and let Partner answer. Compare the major third separately in [the Low B study](#heavy-music-development). | FS12 |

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

**First learning priority.** Build the [guitar gym](#guitar-gym) inside Library → Practice. Take one musical idea from a lesson to a song, then try it in a second setting. Keep Reference direct and searchable. Return from a tool to the exact bar or example that prompted the question.

Retain Batch 1 spelling, label controls, Chords links, Fm layout and linter coverage. Review FS04, FS05 and FS06 with an instrument, then develop FS11 using the existing ear-training tools.

Continue FS07–FS10 and FS12 as their anchor compositions become available. Preserve the six-stage guided path, optional routines, beginner access, song recommendations, interactive diagrams and the revised reference material.

Review the 75 examples without a current figure reference and 12 song recommendations without a live placement. Reuse worthwhile material without automatically restoring retired readings.

Keep quizzes, compulsory assignments, streaks, grading and the removed Today system retired. Maintain guitar, bass, ukulele and banjo support throughout.

### Teaching and visual work to carry forward

Keep the [FS charter](handoffs/fretscience-aug-content-charter.md), [reading tools](../design/READING_TOOLS.md), [retirement reconciliation](EXPUNGEMENT_RECONCILIATION.md), [naming guide](direction/NAMES.md) and corpus rules in [CLAUDE.md](../../CLAUDE.md) as source references. Protect Reveal, Gear Shift, the single-fret interval changes, P4–P7 labs, Visual theory, deep links, checked spellings and the six retained readings. Gently bridge each lesson to one musical action. Use existing Help, lab and routine components. Keep completion in session storage. FS04 is first in the lesson queue, then FS05 and FS06, one verdict at a time. Defer the extra uke batch, Behind the Song backlog, fade automation, new catalogue widgets and new tracking. Preserve the existing instruments.

Use the desk surface to make the current chord easiest to read. Keep lighting optional and maintain the flat fallback. Check low-power, reduced motion, forced colours, day and night. Keep native lighting research, GPU composition and purchasing decisions outside the critical path.

## 6. Execution roadmap

Move the first conversation work forward from M5 into Texas. Prove the band can hear, yield and develop an idea before multiplying arrangements. Each milestone has a musical outcome and a parallel experience outcome. The [evidence checks](#order-of-work-and-evidence) apply even when no blind test is warranted.

| Milestone | Music and audio | Parallel UX and learning | Exit condition |
|---|---|---|---|
| **M0 — Consolidate** | Preserve the blues engine, sources and reproducible assets | Reconcile pending Folio, Fable and archived interface work | One reproducible canonical candidate |
| **M1 — Musical accuracy** | Repair written parts, chord semantics, voice routing and Partner memory | Fix the four browser failures, input choices and misleading performance states | The score, display and sound agree |
| **M2 — One exceptional band** | Make Texas listen across choruses. Rank several answers including silence. Coordinate the trio around the player. | Make FS02 → Jam → Play → Improvise → return reliable on desktop and phone. Add the [first ten minutes](#the-first-ten-minutes) and the Long V transfer. | The player hears their rhythm, can interrupt and recognizes a later return. |
| **M3 — Musical range** | Give Texas, Dorian funk and slow minor blues distinct timing and articulation. Prove reusable instruments and phrases. | Keep chart, playback and edits in sync on the light and full paths. Reuse Practice for note roles, ear-to-neck playing and hearing home. | Three idioms work across keys and tempos without duplicating whole sound banks. |
| **M4 — Repertoire** | Complete seven more anchors in small batches. Give each a hook, development, contrasting section and ending. | Connect each tune’s changes, rhythm study, groove, full backing and Partner turns to lessons. Bring key finding, chord building and a play-through into each routine. | All ten work in five forms with one stable identity per tune. |
| **M5 — Extended conversation** | Develop motifs across instruments, vary who leads and sustain an arc across a long jam. | Refine turn cues, accessibility, recovery and uninterrupted practice. | The group sustains a 20-minute session without crowding or recycling the same answers. |
| **M6 — Finish** | Master across the collection and validate hardware | Complete cross-app visual, editorial, responsive and offline checks | Release candidate ready for explicit approval |

### Next work on Texas

**21 December · M0 and M2.** The checkpoint at `6965fc4` includes Warm guitars, Fretboard continuity and Club pocket. Owner asked for the newer repertoire and backing work alongside Texas. The real playing check remains the next decision. Hold latency changes for measured input and Owner’s timing report. A later answer can keep the opening rhythm and change its last chord tone. Test that it sounds related after several bars. Before a blind comparison, balance order, allow a tie and include later recall.

**20 December · Quick release.** The local [Texas tests](../tests/texas_partner.mjs) now cover short and connected attacks, changing bend length, an onset before pitch lock and re-entry over the last F♯. The [desktop probe](../sound-lab/stage1a/desktop-check.mjs) feeds a generated line through the input processor. At 114 BPM, a return on beat 53.54 produced a withdrawal and score cut on 53.589 in the first run. The rhythm guitar recovered independently of the bass and kit. This measures software timing up to the release request. Check physical input, output latency, bleed and phone playback separately before the M2 decision.

1. **Trust the input.** Test microphone and interface separately. Try soft attacks, bends, strums, a sustained note over D7, a quick re-entry and backing leaking into the mic. Low pitch confidence should still inform rhythm and space. Measure false replies, missed gaps and delay from release to answer.
2. **Give the band choices.** Compare an echo with a new ending, a shorter counterphrase, a later callback and a rest. Reward recognizable timing, playable voice leading and room for the next entrance. Penalize recent repeats and collisions. Keep one performed history across the score, audio and display.
3. **Shape the chorus.** Anchor the first pass in take D. Thin the rhythm guitar under a busy player. Let the bass lead into the IV, use the backbeat to cue the lift and bring the opening idea back after a quieter section. Make the turnaround and ending intentional. Check eight loops at 84, 114 and 144 BPM.
4. **Make the same music usable everywhere.** In parallel, verify the actual phone build, cold start, permission denial, touch targets, Now, Next and Stop. Preserve key, tempo and section after interruption. Keep the prepared desktop reference and measure the lighter path before expanding the bank.

For research, compare one change at a time with the same input and score. Start with the current phrase memory and planner, then try a competing retrieval or generation method offline. Measure musical errors, latency, memory and offline cost. Verify distribution rights. Keep the simplest viable path. Retire a superseded path only after testing its replacement and preserving the reference.

### A backing band for any chart · M3 in progress

Owner’s priority is a useful backing track from a new progression. Judge the engine on music it has never seen. Keep the ten tunes as demanding examples and leave the melodic foreground to the player and Partner.

1. **Start with an empty chart.** Give the same four bars of Em7 and A7 to several rhythm sections. Keep the key, tempo, energy, variation seed and listening level fixed. Identify the style from drums and bass alone, then listen for the contribution of each accompanying hand. Switch from 4/4 to a compound pulse on a separate pass.
2. **Let one player own each part.** Keep the chosen groove, written pickups, rests, inversions, instrument choices and stops. Fill available roles from a matching vocabulary. Give a split chord its bass entrance. Keep the third and seventh audible under the guitar, carry common tones, then release cleanly at the seam. Do a full pass with no soloist before turning on Improvise.
3. **Check the defaults and edits.** `node --test dev/tests/band_performance.mjs` makes fresh loops in every preset and checks selected signature rhythms, cymbal conflicts, registration, releases, recorded strike variation and split bars in all twelve keys across seven styles. Keep these checks alongside the scored-song tests. The first audit found 43 distinct opening drum patterns among 56 sounding presets. The revised pass has 50. A pattern count is diagnostic only.
4. **Next, prove the sound transfers.** For each family, collect a labelled exposed groove, full mix and return from a player’s entrance on two unfamiliar charts at two tempos. Listen for accents, note lengths, register and space before changing samples. Compare kit layers, room and bass release at matched loudness. Prefer a better performance or recording shared by a family over a special case for one tune. Keep the existing blind milestones and the phone and desktop checks separate.

[Apple’s rhythm-following controls](https://support.apple.com/en-ie/guide/logicpro/lgcpca8dca3d/mac) separate chord emphasis from following another instrument. Use [Groove MIDI](https://magenta.withgoogle.com/datasets/groove) as a reference for the relationship between timing and dynamics. Check the hands against [muted and pitched funk strokes](https://www.premierguitar.com/lessons/rhythm/how-to-play-funk-guitar), [12/8 accompaniment](https://www.pianogroove.com/jazz-piano-lessons/12-8-feel-for-slow-blues/) and [organ comping](https://www.pianogroove.com/blues-piano-lessons/comping-hammond-organ/). These are listening and design references. No imported performances or new model dependency.

### Dorian funk and slow minor blues · M3 in progress

In **Jam → Change**, search for **Dorian funk** or **Slow minor blues**. Play the backing first. Then open **Improvise → Short replies → Full band** and enable audio input. A quiet gap invites the second guitar in. Duet keeps its own instrument choice.

- **Dorian funk · E Dorian · 106 BPM.** Start in Pocket Vamp. Play B–D–B over Em7, then let A7 go by. Partner can turn the last B into C♯, the sixth of E and third of A7. Follow the spaces between the muted upstrokes, electric piano and bass. Beat four belongs to you. Try the busier Bridge Turn next. The [funk rhythm study](https://www.premierguitar.com/lessons/rhythm/how-to-play-funk-guitar) informed the picking hand and short releases.
- **Slow minor blues · G minor · 58 BPM.** Count four broad pulses in 12/8. In bars 9–10 play D–C–F over E♭7 and listen for the bend into F♯ over D7. Let the note settle before coming back in. The organ answers in short chords. The second chorus moves to ride cymbal and a more active guitar. The [blues phrasing study](https://www.guitarworld.com/lessons/bb-king-lyrical-solo-style-lesson) informed the space around held notes.

**Listen for the chord change.** The funk guitar holds G while B–D moves to C♯–E. These short [inversions](https://blog.truefire.com/guitar-lessons/1-chord-inversions/) leave the roots to the bass. In the blues, release the E♭7 arpeggio before D7. The organ rests at the turnaround. Leave [headroom](https://www.fender.com/articles/techniques/keeping-it-clean-what-is-headroom) for the chords and give the answering guitar its own [input gain](https://www.fender.com/articles/setup/amp-basics-gain-vs-volume) so a hard bend can roughen the sound without driving the whole backing.

The [two scores](../src/band/tracks-v2.json) keep their existing keys, forms and identities. The [arrangement checks](../tests/band_performance.mjs) cover both engines, 12 keys and three speeds. The [playing checks](../tests/texas_partner.mjs) cover gaps, releases and the final 12/8 bar. Only a slow guitar exchange requests the extra solo takes for these two tunes. A missing transition uses the played pitch and a timed bend.

Next, verify attacks and return timing on a physical phone and an interface. Check the two chorus lifts and the turnaround against the chart on the lighter path, then link the sections to Practice. Keep the M2 and M3 listening decisions separate. Labelled development clips do not close either milestone.

### Guitar gym

**Quick change · 21 December · local pilot.** Owner chose a direct link from FS02 and the usual Major to minor landing page for Library → Practice. Ear, Neck, Time, Music and Transfer share the same step and tempo on return. The last step uses Long V Blues with the chart folded until requested. The simple call, the change, the full-section Jam preview and the return are available. The general phrase model, practice across arbitrary passages and a real playing trial are still ahead.

**First learning build · M2 · target.** Start in **Library → Practice**. Give a guitarist ten useful minutes with the guitar in hand, starting from a sound, a lesson or a passage they love. Let them hear the idea, sing or imagine it, locate it, play it in time, make something with it and try it somewhere unfamiliar. A single pass is useful on its own. Keep the [routine designs](direction/ROUTINES.md) and [names](direction/NAMES.md). “Guitar gym” describes the work here. The player still opens **Practice**.

**Scope from *From One Note to Every Key*.** Take five of the eight recommendations in the first pass. Build the gym first, then teach changing note roles, playing by ear, finding home and building chords through it. Use a short playable reference and a real musical destination in each. Defer a dedicated modulation and substitution course, a separate interactive atlas and a full repertoire and performance manager. Keep the existing song, borrowing and writing work moving.

#### The first ten minutes

**1 · The reusable routine** (workbook pp. 52–54). Start at [FS02’s quick change](../corpus/src/readings/FS02.md#quick-change) or open the same step in Practice. Use `v2:blues-shuffle`, section `easy`, A, 114 BPM. Offer 84 BPM for more room. Leave Listen off. Let the player choose one pass or follow the whole sequence. Times guide the player and never cut the music off.

| Time | What to play | What to listen for and how to check |
|---|---|---|
| 2 min · Ear | Hear bars 1–2. Sing or imagine one C across A7 → D7. Compare it with C♯ on A7. | C rubs against C♯ in A7, then becomes the seventh of D7. Replay the same pitch alone, then in both chords. |
| 2 min · Neck | Find A and C in the FS02 Rectangle. Play C in another position. Pair the third and seventh of A7 (C♯ and G), then D7 (F♯ and C). | Reveal the roots or thirds on demand. Check each pair against the bass. Come back to the held C. |
| 2 min · Time and touch | Pick the rhythm of A–C–A on muted strings. Play on beat one, the last triplet of two and beat three. Release before four. Strum the change next time. | Count triplets over Pulse, then keep the shuffle with only the backbeat. Compare a clean stop with a ringing last A. |
| 3 min · Music | Comp a chorus. Answer the riff on the next chorus, using F♯ on D7. Leave a bar empty. Come back on the IV at bar 5 or the V at bar 9. | Can the change still be heard with less backing? Repeat the rhythm with a new ending. Try Short replies only if the player enables input. |
| 1 min · Transfer | With cues off, play the opening on [Long V Blues](#ten-anchor-compositions), `v2:long-v-blues` / `opening`, matched to A and the same tempo. | Bar 2 stays on A7. Wait until bar 5 to make D7 clear. Compare bars 9–10 next time. Back restores the chosen step. |

**Adjust the challenge.** For a first pass, play just C and tap the change with the other hand. For a harder pass, connect C♯–C and G–F♯ in two voices, then improvise above the same bass movement.

**If something slips, isolate it.** Can’t sing the landing yet? Play the note over the chord, pause and echo. Can sing it but can’t find it? Stay on one string and reveal one landmark. Late change? Mute the strings, keep the accent, then add the grip. Lost in the form? Rest and re-enter at the next landmark. If the phrase comes easily, change just one of key, position, rhythm or backing. Offer these as choices at the step. The player decides which helped.

#### Build the first routine in order

1. **Establish the baseline.** The experience and content team traces [the Library shelf](../src/library/lib2.js), [Practice](../src/library/practice-session.js), [lesson cards](../../readtools.js) and [the FS02 Jam test](../tests/lesson_tools.cjs). Keep the default Major to minor study, Five frets, Parallel modes, the six FS routine IDs and the six-stage Guides path reachable. Add one opt-in Texas entry beside the existing studies. Keep `#/library/practice` for study and `#/practice` for Tools. Preserve existing step links, `lib=` links and pins.
2. **Share the musical instructions.** Let a routine point to an ordered list of existing steps. Give each step a stable ID, one action, a source, a listening cue, an optional hint, a simpler attempt and a transfer. Point to a lesson figure, a progression ID or an arrangement ID plus unique section reference and local bar range. Store only the player’s choices of key, tempo, instrument, tuning, window and visible help alongside that reference. Resolve chord, meter and duration from the source. Use one lookup for `IVStudy.mount` and `preview` through the [existing lazy loader](../src/page/module/07-library-stand-practice.js). Let the FS02 card link to the same step. Adapt `RT_FALLBACK` entries by ID as they gain playable steps, preserving simple links and checkmarks. Try the same lookup on Major to minor before adding a routine editor.
3. **Preserve the phrase.** [Scene v1](../src/page/module/01-core-dom-theory.js) reduces repeated `targets` to a set. It turns both [C–C–B–C](../corpus/src/readings/LX-CAGED.use.1.md) and [C–C–C–B](../corpus/src/readings/E08.one-note-change.1.md) into C and B. Keep that set for highlighting. Pass a stable study and step reference and resolve an ordered line separately, with bar, beat subdivision, duration, pitch spelling and octave or rest. Preserve ties across bars. Test both lines, four repeated F♯s, the triplet pickup and silence on four through preview, transposition, looping and Back. A missing reference drops the cue and keeps the chart usable.
4. **Use the band clock.** The engine and integration team extends [`lessonTrack`](../src/page/band/06-public-api.js) and [Jam preview](../src/page/module/08-jam-boot.js) only where needed. Resolve the section before selecting bars. Reuse `previewTrackSection` and `offerSong`. Synchronize the count, loop, mute and note cue to `soundingMarks()` on the existing transport. `IVStudy.view` currently checks specific single-section forms. Add an explicit passage path for the Texas preview. Leave the old guards intact and withdraw a cue if an edit changes its harmony. If a range cannot be scheduled faithfully, offer the whole chorus by name. Mark the target bars and say which span will play.
5. **Make every visit reversible.** Add Repeat, Skip and Back to the step using existing navigation. Wait for an explicit Play, confirm switching away from playing music, cancel pending loads on Stop or Back and change running loops at a musical boundary. Keep the original song, unsaved edits, position, tempo and return address intact. Save a variation only on request. Use `iv-routines-session` for checkmarks. A pin reopens the chosen setup silently. With missing audio, offer the notes, count and a playable shape. Never require a mic or store performance data.

**Ready for a second routine.** From a partly edited song, take both entrances through the ten minutes on desktop and phone, decline a switch, retry, stop mid-load and return. The same bars, accents and rests must agree by eye and ear. Play the transfer without the cue, recover after a deliberate missed bar and return to the untouched song. Fix the first lost beat, unclear instruction or lost choice before multiplying routines.

#### Turn one routine into a well-rounded practice shelf

**After the Texas transfer works.** Reuse the six presets linked from FS01–06. Start with `interleaved-20` for a mixed session, `fretscience-4drills` for neck work and `triad-changes-15` for comping. Use `cappelletto-12day` for a chosen key change and `spaced-review-15` for voluntary recall. Keep authored orders available. Let a player pick a skill or passage, preview the whole routine, shorten it, swap or repeat a step, and undo a swap. Vary one constraint per repeat. Carry the selected key, strings or rhythm into the destination and its cue. If a tool cannot honour a constraint, leave it out of the choices. Try 5, 10, 20, 30 or 40 minutes and open time. A five-minute version keeps one sound, one physical move and one musical use.

| Practice family | First material to connect | A useful change on the next pass |
|---|---|---|
| Time and touch | [FS01](../corpus/src/readings/FS01.md), Pulse, Rhythm Station and the `texas` groove. Clap, mute, then voice the same accent. | Hold tempo. Alternate a short release with a ringing chord, then keep the entrance through a bar of silence. |
| Ear and voice | [FS03](../corpus/src/readings/FS03.md), [FS04](../corpus/src/readings/FS04.md), drone, hidden notes and Parallel modes. Copy two notes and a rest by ear. | Sing or imagine the answer, tap its rhythm, find it, then check the model. Move it to another string. |
| Hands and neck | FS02, Intervals, Reveal, Five frets and [FS05](../corpus/src/readings/FS05.md). Find a root, build a triad around it and keep common tones ringing. | Keep the pitches and change the fingering. Try a neighbouring inversion or string set without looking first. |
| Harmony and reading | [FS06](../corpus/src/readings/FS06.md), Compare chords, Common tones, Guide tones and a Jam chart. Read one bar ahead and comp with small shells. | Follow the bass, then the top voice. Trade a full grip for a shell and sing the missing voice. |
| Improvisation and writing | [Lead and groove](../corpus/src/readings/NC3.md), Jam, Write and the existing song recommendations. Copy a rhythm, answer it, then accompany your own melody. | Change the ending in a copy. Take the idea into another song, recover at a landmark and play through the ending. |

**A 30-minute workout in a different style.** Use `sensitive` from the [progression book](../src/band/progressions.json) in C, Am–F–C–G. Keep the same four bars under the hands as the task changes.

| Minutes | Action | Existing starting point |
|---|---|---|
| 0–3 | Sing the bass and test where home feels strongest. | Jam with the chart turned away |
| 3–7 | Hold one C across Am, F and C. Drop to B over G. | Common tones and Five frets |
| 7–11 | Connect nearby triads. Keep that line on top. | FS05 and Voice leading |
| 11–15 | Mute the strings, accent the last eighth before each change, then add the grips. | Pulse and Rhythm Station |
| 15–19 | Improvise toward the four thirds, C–A–E–B. | Guide tones and NC3 |
| 19–23 | Write a two-bar melody, answer it and accompany it yourself. | NC3’s melody and bass exercise |
| 23–27 | Move the loop to G, Em–C–G–D. Find G–E–B–F♯ by ear. | Jam key change and the Circle of Fifths |
| 27–30 | Put the chart aside. Play through a missed change and find the next downbeat. | Same loop with help off |

If time is short, go straight from singing to playing the loop. On a later visit, offer one attempt at the pinned passage from memory before showing the model. Leave the timing and frequency of reviews to the player.

#### What to teach through the gym

Build in this order after the pilot. Each addition starts with a sound, reveals the explanation on request and ends in another musical setting. **Reference** opens directly on the answer. **Practice** lets the player try first, with an immediate way to hear or reveal it. Reuse the same spellings, example and return path in both.

**2 · One note over changing chords · M3** (workbook pp. 19, 26–28, 35–37). Extend Common tones and the [Mode ruler](../../sliderule.js) with a selected note across the changes. Show its degree in the key separately from its interval above each chord root. Select a chord to hear the note against it and find it in the current neck window. Use the existing pentatonic comparison, Guide tones and Gear Shift to compare staying put with changing shape.

- Hold B through G–Am–Bm–C–D–Em–F♯° in G. Degree 3 stays fixed. The chord-relative row reads 3, 9, 1, 7, 13, 5, 11. Distinguish a possible colour from a voice actually in the chord. Check F♯ over C as ♯11. Let the player decide how long to hold a rub.
- Over `iiVI` in C, play just C–D–E–G–A. Add B and F separately on G7, then together. They are the missing third and seventh. Resolve F to E, then compare B moving to C with B held over Cmaj7. **Playing check.** Can the player hear each line in isolation and in the band, then repeat it over Gm7–C7–Fmaj7 in F? Use FS07 for the later position comparison.

**3 · Ear to fretboard · M3** (pp. 6–13, 21–25, 52–54). Reuse the [ear labs](../../lab.js) and the Parallel modes phrase player (`parallelScore`) in FS11 after the FS04, FS05 and FS06 playing reviews, one at a time. Start with matching a note, home, fifth and octave, then thirds, scale degrees, chromatic neighbours and modal colour. Offer hearing, imagining, reading and playing the same call. Singing is welcome and optional. Use manual Reveal and blank labels. Check that adjacent text, captions and accessible names do not give away a mystery before the player asks.

- Reuse `aug-ear-modes` and [E31](../corpus/src/readings/E31.dorian.1.md). Move FS03’s C Dorian vamp to A. Hear F versus F♯ over A. Copy a two-note call with a rest, then land F♯ on D7. **Playing check.** Try transcribing a fresh short phrase by ear, checking rhythm and pitch separately, and carrying the sixth into E Dorian as C♯ over A7. Use `dorianvamp` until the funk arrangement has a verified section reference.

**4 · Find the key by ear · M3 → M4** (pp. 29–34, 46–48). Use the [Circle of Fifths](../src/fretboard/circle.js), Parallel modes and Jam variations. Loop a passage, hum the likely home, follow the bass, try a resting chord, then show numerals and mark the chords that need explaining. Keep the same opening, groove and voicing across comparisons. Treat an unresolved pair as open to more than one reading.

- Amend [N17](../corpus/src/readings/N17.md) when building the comparison. A major IV in minor is a clue. After Am7–D7, return to Am7 and sustain A to suggest A Dorian, settle on G to hear ii–V–I in G, or play G7–C to hear D7 as V/V in C. Sing the same F♯ in each opening. **Playing check.** Point to the evidence for home, hear a different ending change it, then move the numerals to a fresh key. Carry one short song analysis into FS08.

**5 · Build the harmony, then voice it · M4** (pp. 17–20, 29–31, 38–45). Link the ruler’s chord stacks to [Chords](../src/fretboard/chords.js), Voice leading, `whatchord`, the FS05 changes card and FS06 shells. Choose a scale degree, stack alternate notes, hear triad then seventh, compare the full formula with the notes a grip actually sounds, and work backwards from a grip. Use `triadPath` for reachable lines, `identifyChords` for alternatives and `spellPc` for the notes. Distinguish a playable line from a simultaneous grip. Explain inversions, doubled or omitted notes and plausible alternative roots with bass context.

- Change only G to G♯ in A natural minor. Rebuild the triads and hear C become C augmented, Em become E, and G become G♯ diminished. Use NC3’s Am–Dm–E–Am to sing C–F–G♯–A. **Playing check.** Comp the change with minimal movement. Find the leading tone on another string. In D minor, compare A with Am before Dm and undo the edit. Compare C6 and Am7 over different bass notes as a second check.

#### How to expand and verify

- **M2.** Deliver one complete Texas routine and its Long V transfer. Owner selected the passage first from FS02 and the existing landing page from Library. Check the grip, feel and return on the actual phone.
- **M3.** Reuse the same steps for funk and 12/8 minor blues. Give each a verified section reference in the [arrangements](../src/band/tracks-v2.json) before linking it. Keep a labelled progression available independently. Compare the first two bars of `minorblues` with the arrangement’s early iv. Build the skill and duration choices once two contrasting routines work. Check that every family offers both a simpler entrance and a transfer.
- **M4–M5.** For each [anchor](#ten-anchor-compositions), connect one rhythm role, a line to learn by ear, an explanation, a creative variation and a play-through with a recovery point. Start with the placed song suggestions and reviewed figures. Let a musician pin a bar and return cold, or choose a contrasting skill. Check a full chorus and a longer uninterrupted session without prompts taking over the chart.

**Engineering checks.** Add cases in [lesson tools](../tests/lesson_tools.mjs), [instrument matrix](../tests/instrument_matrix.mjs) and [position study](../tests/position_study.mjs) for step references, all twelve keys, ordered cues, tuning-aware placement and unavailable shapes. Test actual sound, timing, cancellation and return through `lesson_tools.cjs`, `position_study.cjs`, `parallel_modes.cjs`, `jam_handoff.cjs` and `jam_transfer.cjs`. Include `scale_ruler.cjs`, `toolbox_explore.cjs` and `reference_songs.cjs`. Test no input, offline, keyboard, large text, mirrored neck and short landscape. Follow [corpus rules](../../CLAUDE.md), [merge checks](LANES.md) and [route budgets](#acceptance-standards). Keep audio and study code on demand.

**Playing checks.** Can the player hear the target without the diagram, keep the pulse while changing part, explain the change in plain words and use it away from the exercise? Check one beginner version and one demanding version on an instrument. Record what confused the player, what the tool played and where to simplify the routine. Keep musical judgement separate from automated checks and the [three band decisions](#blind-listening-milestones).

### Heavy music development

**First passage chosen by Owner · Low B.** Keep the B Phrygian riff in `v2:heavy-riff-pocket`. Let a seven-sixteenth accent move against 4/4 into a shared C5. Keep a clear pulse through the break. Test reusable instruments on this passage during M3. Finish Low B first and Twin Gallop second within the M4 heavy pair. Carry the exchange into long jams in M5 and device checks in M6. Keep the Texas exchange first in M2 and the three existing [listening decisions](#blind-listening-milestones) unchanged.

**Keep time · 20 December · local candidate.** Owner replaced the High answer after hearing the cut. Search Jam for **Low B** and choose **Heavy Riff Metal (Djent Pocket)**. In **Improvise**, choose **Short replies** and enable **Listen**. Play two or three clear notes in bars 17–18. At 120 BPM the band hits C5 at 0:36. The strings bloom, the bass releases later and the ride keeps soft quarters. One darker guitar borrows your rhythm on beats 2–3 and slides to G. Keep playing to leave the opening clear. Beat 4 is yours. Gmaj7 arrives at 0:38. Times exclude the count-in.

**Memory.** Try B–D–B, then play another short phrase during Wide chorus. Leave room on the first A5 of Open pedal. Twenty-four bars after G–A–G, the answering hand can reverse the contour as A–G–A while keeping the original rhythm. Only a completed exchange can return. A held note, a fresh attack or a change to the reserved pattern can keep Partner quiet. See [the live checks](../tests/texas_partner.mjs) and [Givan on musical interaction](https://mtosmt.org/issues/mto.16.22.3/mto.16.22.3.givan.html) for the distinction between sharing a pulse and answering a specific idea.

**Next.** Compare pick and palm with a real low B. Check bleed, attack detection, missed pitches and re-entry on microphone and interface. Do this with the same backing and separately captured input. Route detector probes only to the listener. The previous demonstration included its test tones in the mix. Keep the prepared desktop shelf at two tracks until the wider checks below pass. No new blind round.

#### Start from the sound in Jam

The [current Low B arrangement](../src/band/tracks-v2.json) has 85 bars and starts at 120 BPM. Preserve the intro, the four-bar drum pattern in Main riff, Punch, the picked bass and both guitar takes. [The low string study](../sound-lab/heavy-jam/playing.md) documents the resampled low B and the missing recorded upstroke layer. Keep the working [Jam kit](../sound-lab/heavy-jam/README.md) as the reference while testing the [separate instrument experiments](../sound-lab/metal-overhaul/). Compare a solo stem, the rhythm section and the full band at matched level. Diagnose a weak part before changing the master.

**Touch.** [The score](../sound-lab/lead-space/heavy.mjs) keeps the accent, ghost and lift in the same relationship as the group shifts off the beat. Let the recorded palm mute keep enough of its first cycles to hear the pitch. Compare the weight of the fundamental, the pick edge and the decay through the cabinet. [Shelvock’s study of the signal chain](https://nimbusvault.net/publications/koala/inmusic/papers/im13bk-012.pdf) gives context for the tradeoff between low-string weight and definition.

**Twin Gallop · 154 BPM.** In Jam, search for **Twin Gallop** and tap **Hear it**. The preview opens on bars 17–24. Under **Notes and options**, **Rhythm only** keeps the heavy guitar, bass and drums. **Play upper** and **Play lower** leave one written line for you. **Full band** puts the parts together. Use **Improvise** for a turn with Partner. Try a short call with one longer last note. The backing continues while the written leads make room for the exchange.

**Partner balance.** A single answer steps forward by 3 dB from the previous Twin Gallop mix. While its strings sound, the rhythm guitar eases by about 2 dB. Its return begins on release. Bass, drums and the composed twin lines keep their levels. A returning player can ask for a deeper dip without stacking the two gains. The [mix automation reference](https://www.soundonsound.com/techniques/creative-mix-automation-your-daw) informed the timing of this move.

**Inside the eight bars.** Play E5 → D5 → C5 → D5, then G5 → D5 → B5 → E5. The muted E pedal yields to B under D♯. Let the last E5 ring. The picked bass moves through roots and fifths with a clean low band and driven upper mids. The second melody enters a beat late and moves against the first, opening from thirds to sixths. Listen for the upper D bending to E over G5, the release into D5 and the separate D♯ resolving to a held E. The [arrangement](../sound-lab/lead-space/heavy.mjs) and [performance tests](../tests/band_performance.mjs) keep the written pulses, transpositions, editor behavior and roles together.

Use the [guitar arrangement studies](library/research/guitar-arranging.md) for the next passes. Each starts with a playable rhythm loop, gives Partner a specific phrase to develop, then checks how the dynamics translate at matched level. Keep the agreed blind milestones.

#### First eight bars in Jam

Use song bars 12–19, the last seven bars of Pedal and the following Stop. At 120 BPM this starts at 0:22 and reaches Wide chorus at 0:38, before any count-in. Keep the existing chart and saved arrangements. Author this as a variation of the section. The [seven-step study](../src/page/band/05-transport-io.js) supplies the pattern. [Olivia Lucas’s analysis of rotated riffs](https://mtosmt.org/issues/mto.18.24.3/mto.18.24.3.lucas.html) suggests a useful playing test. Can you keep nodding to the same quarter note while the place you hear the riff begin moves?

| Bars in the study | Band | Player and Partner |
|---|---|---|
| 1–2 · B5 | Repeat `x.xx...` in sixteenths. Accent the first stroke, ghost the second and give the third a short, firm release. Keep four quarters on the cymbal and a half-time snare on beat 3. | Tap the four, then play the low B pickups. Partner listens. |
| 3–5 · C5 → B5 → B5 | Let both notes of C5 ring. Return to a short B on the low string. Let the bass hold one arrival across the smaller kicks. | Hear C as ♭2 against B. A noisy palm mute supplies timing and strength. Require a clear pitch for melodic imitation. |
| 6–7 · G5 → A5 | Lift one guitar above the pedal. Thin the other under a busy player. Keep the final group moving all the way into the cut. | Invite a two- or three-note call. Remember its accent and rests. A ringing note through the stop keeps the gap clear. |
| 8 · C5 | Strike together on beat 1. Let the guitars ring for nearly a beat and a half, the bass for nearly two. Mark beats 2–4 softly on the ride. Bring everyone back on the following Gmaj7 downbeat of Wide chorus. | In a clear gap, answer on beats 2–3. Keep the call’s rhythm and slide into G, the fifth of C and the next root. Leave beat 4 free. Re-entry damps the answer immediately. |

Count **112 sixteenths, 16 groups of seven** before the hit. The first group starts on sixteenth 1 of bar 1. The next starts on 8, the third on 15 and the fourth on 6 of bar 2. Derive phase from the section step, including when seeking, looping and changing tempo. Keep the full seven bars in the written part. A four-bar reset would move the accent. Carry each stroke once through the kick, bass, hands, chart and export.

#### Build order and proof

1. **Score and stops.** Trace the written patterns through [the arranger](../src/page/band/03-arranger.js), [V2](../src/band/band-v2-entry.js) and [the audio engine](../src/audio/band-engine.js). Print each string, fret, stroke, take, onset and release against the intended kick. Check for doubled attacks from overlapping arrangers. Share one performance across Jam, Write, Studio, a lesson and export. Remove a duplicate path only when its replacement passes edited songs, mutes, old links and saved versions.
2. **Two guitarists.** Model downstrokes and upstrokes, pressure, contact after a rest, string crossing, ringing fifths, dead rakes, slides and the fretting hand’s release. Give each side independent takes and a playable pick sequence. Preserve shared accents and stops. Use [Herbst’s work on layered guitars](https://janherbst.net/publications/research_articles/Herbst%202017%20-%20Historical%20Development.pdf) to frame the comparison. Compare the existing low B with rights-cleared recordings of the actual string at light, medium and tight pressure. Prioritize the exposed pickup and stop before extending the bank. Audit repeated samples and mono cancellation.
3. **Drums and bass.** Keep Punch’s close attack and vary room sustain with the phrase. Alternate feet on fast doubles, allow rebound and constrain fills to playable limbs. Keep soft cymbal time through Low B. Give the bass its own note lengths, shifts and approach tones. Check the kick transient against the sustained bass in mono and at low volume. A missing guitar or bass must leave the other players’ timing intact.
4. **Conversation.** Reuse the Texas input clock, early onset, performed history and cancellation. Test restraint alongside the darker middle-register answer. Reserve a separate lead voice or rest the answering rhythm hand so two occupied hands never acquire a third part. Avoid competing with a low player. Return a clear idea in Open pedal only after an intervening phrase. Test a held bend, muted strum, ambiguous chord, late entry, unplug and backing leakage from microphone and interface. Never infer a pitch from kit bleed.
5. **Repertoire.** Connect FS12 to the B Phrygian chart, the seven-step study, a loop, full backing and a Partner turn. Use `phrygiandom` as a separate comparison. Let the player hear D become D♯ while B and C stay put. Keep D natural in the original riff. For FS10 and FS12, follow with the 154 BPM E minor gallop. Work both written parts through the B5 → E5 cadence. Compare `gallop` with `revgallop`. Stress the same tools on the fast thrash, sustained doom and low thall charts before adding new presets.

#### Tools and checks

**Software trials.** Keep stroke direction in the score. Use [SFZ round robins](https://sfzformat.com/opcodes/seq_position/) to choose takes within a gesture. Compare [sfizz](https://github.com/sfztools/sfizz) offline if sample mapping becomes the bottleneck. Compare [NAM Core](https://github.com/sdatkinson/NeuralAmpModelerCore) on the same recorded direct guitar signal and cabinet if pick definition still suffers after the performance changes. Check code, model, impulse and sample permissions separately. Record CPU, memory, latency, transfer size, offline behaviour and the failure fallback before adopting a dependency. Keep player input on microphone or interface. No rig setup.

**Ready for the next stage.** Run [heavy playing](../tests/heavy_playing.mjs), [metal DSP](../tests/metal_overhaul.mjs) with a disposable decoded cache and the Jam browser checks. Check phase at every bar, independent twin lines, stop and return, cancelled notes excluded from memory and no duplicate strokes. Require a common attack at the head of Stop, four audible quarters, staggered string releases and no Partner attack on beat 4. Test eight loops at 86/120/164 BPM for Low B and 124/154/182 for Gallop, every supported key and each muted role. Verify the releases with dry stems and inspect room tails separately. Preserve the chart, Now, Next and Stop at phone width. Load only needed voices on demand. Apply the [existing device and mix targets](#acceptance-standards). Use labelled renders throughout. No separate heavy blind session.

### Blind listening milestones

Reserve blind tests for a musical choice that will affect the rest of the system. The proposed budget is **at most three sessions and 24 minutes across the roadmap**. Skip any session that would not change a decision.

**Before inviting Owner**, name the audible advance, the decision it changes and the fallback. The integrator should bring one stable candidate that works on fresh passages. Pass the [milestone checks](LANES.md), review labelled renders internally and verify playback on the device Owner will use. A Windows file path cannot serve a phone. Fix any input, mix or delivery fault first.

#### M2 · Can you hear your own idea in the answer?

**8 pairs · up to 8 minutes.** Wait until the Texas trio responds to the player, yields on re-entry, respects holds and recalls an idea in a later chorus. Keep take D as the sonic reference. The existing [pair generator](../sound-lab/stage1a/echo-pairs.mjs) is for rehearsal. Its eight rehearsal pairs balance answer order in each contrast, allow a tie and test the opening idea again in the second chorus. A tie does not count as a match. These generated calls provide no listener verdict.

Keep the call and backing identical within each pair. Swap only the final reply with one from the contrasting call. Test both directions for a gap versus a hold, short versus long, high versus low and the real opening motif versus another opening after identical later calls. Choose the answer that fits.

Use this Short replies behaviour as the model for the next two tunes only with **at least 6 of 8** matches and no repeated interruption of holds. This tests recognition. Comparing against the previous Partner comes at M5.

#### M3 · Would you change the sound of the band?

**Conditional · 6 pairs · up to 6 minutes.** Only ask if a new ensemble sound could replace the reference across all three styles. Skip this session for size, speed or compatibility gains alone. Save a reference performance for each style before changing the renderer.

Hear one exposed passage and one full mix each from Texas, Dorian funk and slow minor blues. Keep each clip to 10–15 seconds. Render the same score, dynamics and mix settings with the reference and candidate instruments. Listen for the shuffle pocket, interlocking sixteenths and the 12/8 bend and release. Require **at least 5 of 6** clear preferences for the candidate before changing the default sound. Retain the reference in any style with an unresolved defect.

#### M5 · Which band would you keep playing with?

**6 pairs · up to 10 minutes.** Only ask after the 20-minute run demonstrates development across several turns and a change of lead instrument. Compare the last retained Partner with the new ensemble on identical input, backing score and sound palette. Include a second instrument and an unfamiliar key. Keep the lead-in that makes each return intelligible.

Use six excerpts per version, each 20–35 seconds long. Test leaving room, carrying a motif through a change and handing it to another musician twice each. Replace the shorter exchange only with **at least 5 of 6** clear preferences for the new band and no recurring interruption or lost handover.

#### One decision at a time

- **Keep it fair.** Fix the build, examples, question, target and fallback in advance. Use generated calls set aside from tuning. Match key, tempo, count, seed and perceived loudness within pairs. Check true peaks. Shuffle pair order and balance which version comes first. Hide identities, filenames and scores until the end.
- **Keep it short.** Allow replay, a tie and an early stop. A tie earns no win. An incomplete or inconclusive result keeps the reference. Use the counts to guide one musician’s preference. They do not establish statistical significance. Record only build and playback settings, counts and a short musical observation. Store no player audio.
- **Keep moving.** No blind tests at M0, M1, M4 or M6, or for individual instruments, presets, tunes, platforms or patches. One session per eligible milestone across all lanes. If skipped or inconclusive, keep the reference and continue independent work. Carry improvements into the next eligible decision if relevant. Never queue missed tests for release.

**Between milestones.** Run targeted score, timing, hold, cancellation, release, memory, UI and load tests on each change. Investigate failures with labelled renders. Keep real-device checks, ordinary playing, grouped naming or visual choices and explicit release approval separate from blind listening.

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
| Interaction | Test held notes, interruptions, late recall and clean releases on every relevant build. Use the [milestone criteria](#blind-listening-milestones) for subjective decisions. |
| Phone cold load | Jam ≤2.143 MB, Library ≤2.186 MB, Fretboard ≤2.450 MB, measured by actual route |
| Visual performance | Target 60 Hz on the intended capable desktop, with graceful graphics reduction |
| Recovery | No lost song, key, tempo, edit or saved version across tested interruption scenarios |
| Practice | Return to the same step after an interruption. Carry one idea into an unfamiliar passage without the guide. Test the first routine, transfer and recovery [on an instrument](#how-to-expand-and-verify). |

Complete physical microphone and interface testing, phone airplane-mode testing and an ultrawide playing session before release.

### Ownership and governance

Maintain two coordinated implementation lanes.

- **Engine and integration** owns the score, band, audio, Partner, performance and generated build.
- **Experience and content** owns navigation, interaction, visual consistency, lessons, editorial work and usability.

One integrator coordinates shared files and generation. Preserve existing agent work, use disposable profiles, regenerate derived files and rebuild the desktop application at milestone boundaries.

Keep delivery order here, the latest verification in [STATE](STATE.md) and lasting choices in [DECISIONS](DECISIONS.md). Earlier schedules supply research and historical evidence.

Record implementation, verification, listening, approval and deployment separately. The integrator coordinates one review at a time across both lanes.

### Order of work and evidence

| Gate | Evidence required to move on | If it falls short |
|---|---|---|
| M0 · Former Stage 0 and integration | Preserve Batch 1, the local blues pack and Folio work. Reproduce the build, catalogue, tests and launcher on the canonical line. Keep the checkpoint, redirects and rollback path. | Hold the prior bundle. Isolate the conflicting source before generating again. |
| M1 · Former Stage 2A | Run the score contract across all tracks and chord qualities, including silence and scheduled releases. Compare the same event trace in live, preview, MIDI and offline audio. Test hidden tabs, denied permissions, unplugging and cancellation. | A missed part, dropped answer or busy-bar collision blocks promotion. |
| M2 · Former Stages 1A and 2B | One Texas score through Jam, Write, Studio and a lesson link. Check the turnaround, amp, mute, slide, ending and clean handoff at 84, 114 and 144 BPM, in all keys. Compare against [take D](handoffs/stage1a-blues-scorecard.md). | Keep D and existing stable IDs. Rewrite the exposed part before tuning the master. |
| M3 · Former Stage 2A feasibility | Compare CPU, memory, cold and first-note timings with [the feasibility record](handoffs/stage2a-feasibility.md). Demonstrate a worker-prepared sample or phrase reused by all keys, shared musical events on light and full paths, and accurate attack and release across a tempo edit. | Keep the two prepared arrangements as references. Do not multiply the 856 MB design by ten. |
| M4 · Former Stages 2C and 3 | Review up to two tunes internally at a time. Check the lead sheet, groove, played part, reply, mute and lesson. Confirm source, attribution, distribution terms and offline access. | Keep candidates out of normal discovery. Older links, chart edits, saved songs and versions must still resolve. |
| M5 · Former Stages 4 and 5 | Check a second instrument and an unfamiliar key. Count repeated phrases, collisions and lost turns across the long session without saving player audio. Confirm Home, saved takes, reference material and voluntary practice preserve the same context. | Keep the strongest shorter exchange and its timing. |
| M6 · Former Stages 6 and 7 | Complete device, offline, recovery, accessibility and mastering checks. Use labelled playback and real playing for the final check. Prove installation, update, cache and rollback before a separate release request. | Leave the candidate local. |

**Listening evidence.** Mark an omitted test as skipped. Software tests and generated clips never count as listener votes.

**Delivery constraints.** Maintain the zero-cost static web path, the approved license boundary, local assets and a stable desktop origin at port 41731. Use the source builder, release manifest and cache regeneration in order. Test actual compressed navigation with empty caches before adding a bank. Load audio on demand. Stop must cancel pending preparation. Directories containing experiments and private material stay outside publication.

**Start each change** with `node dev/tools/handoff.mjs` and the [mechanical gates](LANES.md). Make source edits on the active branch, record failures and distinguish local, verified, heard, committed, pushed and deployed. Never use the archive as a build target.
