# Interval · Hear the change, find it, play it again

**Implementation proposal · 16 December 2026** · [Roadmap](../ROADMAP.md) · [Engineering gates](IMPLEMENTATION.md) · [Try the phone sketch](../research/fretboard-review.html) · [Replay the math](../research/fretboard-learning.mjs)

**Build Next note first.** Chris chose a ring around one incoming note on the same string. Start in the existing *Major to minor* study. The player sees where A goes, hears the third change the chord, then plays through the return to C without a cue. That last pass tells us more than another animated diagram.

**Local trial · 16 December.** [Try the working flow and compare phone views](../../design/next-note/README.md). The first study now runs in Practice and in a kept Jam. The independent Fretboard corrections cover playable shapes, tuning shifts and three-note patterns. Timing, placement, broader adoption and release still need review. Preserve direct answers, optional Practice and independent Jam. No publishing, account, microphone, assessment or new destination.

## The first minute with a guitar

Open Compare chords → F and Fm. Play both. Keep F and C still and sing A down to A♭. Open Practice → Major to minor → Repeat → Play with band. The existing loop is **C · Am · F · Fm** at 76 bpm in 4/4. Listen across the loop boundary.

| Moment | What to play on guitar string 3 | What the proposed cue does |
|---|---|---|
| Bar 2 · Am | Leave space | The last beat can prepare A on fret 2 for F. |
| Bar 3 · F | A, fret 2 | On beat 4 a quiet ring names A♭, fret 1. F stays the root. |
| Bar 4 · Fm | A♭, fret 1 | The ring clears on arrival. On beat 4 it points to open G if the loop returns. |
| Bar 1 · C | G, open | The line releases. C is both home and root. Leave the following Am open. |

**First comparison.** Play with the current chord cards and piano. Try the same passage with Next note. Turn the piano guide off, then hide the ring and invent a pickup. Leave a whole bar silent if you like. Visual assistance and the audible guide remain independent.

**Transfer.** In the sketch, switch to D. The same string gives B–B♭–A at frets 4–3–2 over G–Gm–D. In the app, use the existing *Clear Morning* study at 92. C–G–Am–F calls for A–A–G. Its minor ending calls for A–A♭–G. A cue that always descends teaches the wrong lesson. Keep the original intact.

**Decision rule.** Build through steps 0–2 below, then pause expansion for a playing review. If the ring makes the musician late or draws the eye away from the music, keep the unassisted view and revise the cue. Further geometric work can proceed as correctness fixes independently.

## Why these ideas earned a place

| Evidence | Consequence for Interval |
|---|---|
| Keith Martin’s [interval landmarks](https://fretscience.com/lessons/guitar-intervals-see-them-dont-count-them), [triad construction](https://fretscience.com/2026/12/14/guitar-triads-video-is-out) and [pentatonic movement](https://fretscience.com/2025/03/20/pentatonic-gear-shifts) describe reusable ways to find notes. | Teach one relationship a player can reconstruct, then vary the chord or key. Credit the source. Use original examples, diagrams and performances. |
| A [guitar study with a two-week retest](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.00471/full) found encouraging results with illuminated frets. Its longitudinal experiment had six novices learning one scale. [guitARhero](https://pubmed.ncbi.nlm.nih.gov/37773918/) found an information and legibility trade-off in 20 participants. | One landing point is worth testing. Neither study establishes that self-taught intermediates learn improvisation from a moving phone diagram. |
| A [systematic review of feedback in instrumental practice](https://pubmed.ncbi.nlm.nih.gov/42947794/) found few delayed tests or tests on different music. Most work concerned other instruments. | Distinguish following a cue, playing without it and transferring the idea. A scheduled target gives advance information. It says nothing about what the player actually played. |
| Interval’s [learner research](../research/sentiment-aha-moments.md), [tool-led lesson work](../../design/lesson-direction/README.md) and [Chris’s decisions](README.md) converge on hearing a small difference and using it in music. | Keep a complete answer one tap away. Always allow a direct jam. Use the existing tool before writing another article or exercise. |

The supplied video catalogue guided selection. The public sources above support specific ideas. This plan makes no claim to have reviewed 28 complete videos or established a learning effect for Interval.

## What the checkout changes about the proposal

Working tree on `integration/dec11` at `bc21e71` plus uncommitted work. Recheck source and route costs on the candidate used for each change.

| Already present | Gap to close |
|---|---|
| [Practice](../../src/library/practice-session.js) chooses a playable register in `melody`, auditions it and draws Now and Next grips in `preview.showBand`. [Jam](../../src/page/module/08-jam-boot.js) has its own main board. | A change to `renderBoard` alone misses the first study. Carry the chosen string and notes through the handoff and show the destination inside the preview first. |
| [Chord comparison](../../src/page/module/07a-change-cue.js) computes common and moving pitch classes. [The arranger](../../src/page/band/03-arranger.js) uses [the brain](../../../music-brain.js) for a study piano line and turn information. | An A on piano can sit an octave above the player’s A. Compare musical function and pitch class across instruments. Preserve exact pitch and physical string per part. |
| Jam already offers Follow chords, Pentatonic, Show the next chord, a hand position stepper and pre-roll. `followChord` searches for a nearby root on the first two internal rows. `renderBoard` can ring the entire next chord. | Following a root, choosing a pitch set and moving the camera are three different operations. The proposed Follow shapes and Stay in position choices must preserve today’s saved behaviour. |
| [Atlas](../../src/lenses/src/atlas.js) has Root, Chord, Pentatonic, scale and role views, Rectangles and stacks, colour notes and chunk labels. [State](../../src/fretboard/fb-state.js) already stores these choices. | Extend Show and Box display. Avoid another five-level control. A chord can include a pitch outside a pentatonic or even outside the key. |
| [Fingering](../../src/lenses/engine/fingering.js) and [the ink renderer](../../src/fretboard/fb-svg-layers.js) independently infer polygons, pitch sets and seams. | They use different alignment tolerances (2 vs 1 fret), disagree on Y/Z and can treat a two-row fragment as a full stack. The renderer infers scale membership from visible notes. Fix this before using shapes in Jam. |

## Delivery order

Each row is an independently reversible change. The roadmap milestones retain their existing exit criteria. The only feature on the critical path to the first listen is the single-note cue.

| Step and owner | Work and proof | Stop condition |
|---|---|---|
| **0 · R0 / I0–I3 · Astra** | Freeze a disposable candidate and record the current passage, route requests and transport. Add failing tests for a wrong ending, a switched tuning, a cancelled preview and a false return at a finite ending. | Hold runtime edits if the baseline loses music, cannot be recovered or has no byte room. |
| **1 · R1 / I1, I4, I8 · Astra** | Extract the existing Practice line selection into a pure helper within the late study code. Return registered contacts for the planned phrase. Bind them to performed chord spans. Test all three study charts in all keys at the musical layer. | Any wrong spelling, unplayable target or guessed contact suppresses the cue. Chord cards and sound still work. |
| **2 · R1–R2 / I4–I5 · Astra with Opus review** | Put Next note in the study preview. Use the existing beat update, a small printed string when needed, and the same contact on the full Jam neck when available. Prove one uninterrupted loop, then eight, including Trade, guide off and return. | Chris tries it on a phone with a guitar. Expand only if the cue is legible in time and the handoff still feels musical without it. |
| **3 · R1 correctness → R2 · Astra** | Unify typed note roles, shape geometry and chunk semantics in the late Fretboard path. Protect saved views, print and touch. Independent of 1–2 until the Jam consumer. | Compare exact cells and intervals across the engine, actual menu, renderer, spoken text and export. Block misleading claims even if pictures look right. |
| **4 · R2–R3b · Astra and Opus** | With steps 2 and 3 accepted, test a stationary five-fret line first. Then compare moving pentatonics on the same original loop. One shared view choice, one guide at a time. | Keep only the version players can use and explain. Preserve the earlier root-follow mode and a clean exit. |
| **5 · R3b–R4 / I7–I8 · Opus with Astra** | Add one parallel-mode comparison and an optional transfer step into an existing arrangement. Follow a marked passage into Practice and back. Validate a second instrument before new coverage claims. | Require a real musical difference with the screen down, an intact return and a credible instrument-specific fingering. |
| **6 · R5 · Chris and invited players** | Test unassisted lookup, transfer and free play. Run the combined accessibility, reliability and device rehearsal. | Product acceptance, listening, release and each publishing destination remain separate decisions. |

**Ownership.** Proposed roles only. Astra owns state, math, transport and verification. Hand named files to Opus for visual and editorial work after contracts settle, then integrate once. Coordinate with current Circle, sound, copy and generation owners. No new lesson batch until the existing Opus samples have been tried. Keep corpus staging and the u13 correction separate.

## First pull request · one correct landing

**Start with a failing test in `dev/tests/major_minor.cjs`.** Open `#/library/practice?step=repeat` on standard guitar. Hear MIDI 57, 56, 55 from Hear line. Start Play with band. Enable Next note. At the final beat of F, assert exactly one proposed contact, player string 3 fret 1, A♭. On Fm it becomes current. At the last beat ring string 3 fret 0, G. Stop before C. Assert no ring, no late sound, no save and the same Practice step on return. Repeat for the major ending, where the first A stays put. Assert against structured contact data and actual visible marks.

**Implementation sequence**

1. In `practice-session.js` let the existing `plan` and `melody` supply the phrase. Resolve the three contact pitches against the active setup and the actual pair of grips. Handle empty `choices` before destructuring. Pass the phrase through the pending preview in memory. Recompute on setup, register, capo, form or ending changes. Where a chord chart cannot carry the correct pitch, use a separate, labelled single-string line. Never invent a finger in the grip.
2. Use [the band position and marks](../../src/page/band/06-public-api.js) and Jam’s `nextChange` / `nextReading` for the performed successor. Attach the phrase by occurrence in the form. Use the first bar’s G as the resolution only when returning there. Count-in, a rest, the last chord of a finite take and an unconfirmed next section have no invented destination. A changed ending invalidates old targets before the next paint.
3. Show a single ring in the final beat of the current supported span. One beat at 76 is about 789 ms. Keep it still. Replace it at the boundary. Suppress the preview if there is no distinct preparation interval. For equal contacts use a hold indication in the label. Preserve the full chord cards and existing off switch. Switching from all upcoming tones to Next note replaces the ring set. It never adds a second set.
4. Keep the view session-local at first. Off restores the previous display. Stop, Cancel, route disposal and a replaced draft clear scheduled presentation work. Trial a player-controlled hide action before considering automatic dimming. Guide off only removes the piano part. Cue off only changes ink.
5. Once the study works, feed the same selection into `08-jam-boot.js` at `renderBoard`. Include a borrowed target even when the displayed key pentatonic omits it. Verify the spelling against the incoming chord. Preserve current Follow chords, pan override, existing preview, full-neck and no-guide behaviour. Do not write the view into a song.

**Minimum data shared by the two views**

| Value | Meaning and authority |
|---|---|
| `span` | Arrangement revision, pass, section and change occurrence, start and end in transport time, actual chord, successor or none. Use the performed marks and existing clock. |
| `contact` | Instrument/setup identity, zero-based physical row, absolute fret, MIDI, pitch class, spelling, musical role. Derive public string number as `strings − row`. |
| `cue` | Current and next span references, suggested contact or none, move or hold, presentation interval and optional reason for no contact. It has no sound-producing method. |
| `sounding event` | A separate record with time, voice and confirmed contact if known. Only a real attack can illuminate a string. A piano pitch, prediction or microphone pitch alone cannot select a played string. |

**Rendering.** Follow [the design guide](../../design/GUIDE.md), [ink](../../design/FRETBOARD_INK.md) and [Fine nib](../../design/FINE_NIB.md). Vermilion diamond for chord root, lapis square for home, combined diamond and blue rule when both coincide. Ordinary tones use circles. Available notes use outlines. Jade distinguishes a specific colour under study. The ring means upcoming. No future glow, floating panel or new colour for time. Keep spelling, outline and accessible text useful without colour. Offer a readable static line and a spoken summary on request. Avoid a live-region announcement on every beat.

## Fretboard contract · compute once, draw in place

**Trust the instrument.** Ask [IntervalInstruments](../../src/page/blocks/05-iv-instruments.js) for `playable(s,f)` before `pitch(s,f)`. Use the existing Lenses adapter, `T.lowFret` and `T.midiAt` in [theory.js](../../src/lenses/engine/theory.js). A short string’s virtual fret-zero pitch differs from its open pitch. Do not double-add the capo or sort physical rows by pitch. Banjo string 5 starts at fret 5. High-G ukulele crosses down seven semitones from G4 to C4.

**Start from notes.** In the late fingering engine or a small shared late module, compute playable cells, degree and role sets, ordered pairs and true adjacent rows. Feed cell IDs to Atlas, ink and export. Build a full candidate before cropping. Filter by the chosen position and mark clipped fragments. Remove geometry inference from SVG text, marker visibility and pixel distances. Keep `rectStack` and `rectstack` compatible. Leave arrangement decisions in `music-brain.js`. Never import the whole Fretboard into cold Jam.

**Rectangle and Stack.** On a fourths lattice look for two adjacent rows of three-semitone pairs, or three adjacent rows of two-semitone pairs. For a row crossing with signed open-pitch difference Δ, moving a fourth requires a fret change of `5 − Δ`. Verify both endpoints and actual octaves. Standard guitar gives +1 at G→B. The return gives −1. All-fourths bass gives zero. Compute each crossing separately. A pitch-class equivalence across re-entry does not ensure an ascending line. On irregular tunings retain exact playable notes, mark a partial group as a fragment and omit an unproven shape.

**Unwarp and neighbours.** The existing `warpShear` registration marks offer a starting point. For a later comparison show a separate, non-playing all-fourths diagram for compatible stretches. Subtract cumulative corrections only in that comparison. Never move the real hit cells. For a selected pentatonic note, show playable ±1 fret neighbours on demand. The two- or three-semitone gaps guarantee pitch-class coverage on a repeating string. A crop, nut, short string or last fret can remove the nearest contact.

**Mode and chunk corrections to land first**

- Compute `extra = mode − core` and `missing = core − mode`. Offer “two colour notes” only for an intact five-note subset with two additions. C Dorian adds D and A. C Locrian removes G and adds D♭, G♭ and A♭ relative to C minor pentatonic. Give it a full formula and a lowered fifth. Apply the same check to harmonic minor, melodic minor and Phrygian dominant. Remove unconditional “none can sound wrong” copy.
- Store the two fret distances for a three-note row. Adopt the existing printed key X = whole–whole, Y = half–whole, Z = whole–half after checking call sites. `F.chunks3nps` and `trust_engine.js.txt` currently encode Y and Z the opposite way from Atlas and ink. Change the assertion and implementation together. Check G major from the existing start as X X Y Y Z Z under the printed convention. Derive the geometric shift from actual row starts. A six-semitone step over a four-semitone tuning gap is +2. Test the reverse and a plain fourth independently.

## Two ways through the same progression

**Stay in position goes first.** Pick a three-string group and five consecutive fret numbers, inclusive. Keep the hand window independent of the camera. Enumerate valid contacts for root, third and fifth. Return separate categories for a melodic line and for notes that can ring together. A repeated string requires successive attacks. A simultaneous candidate needs distinct strings and an ergonomic check. A pitch set alone cannot promise a playable grip.

| Factory setup, no capo | Windows checked | Fewest close lines out of 24 | Simultaneous three-string candidates per window |
|---|---:|---:|---:|
| Standard guitar | 76 | 24 | 18–22 |
| All-fourths guitar | 76 | 24 | 18 |
| Drop D | 76 | 12 | 6–22 |
| Standard 4, 5 and 6-string bass | 162 | 24 | 18 |
| Low-G ukulele | 24 | 24 | 22 |
| High-G ukulele | 24 | 14 | 22 |
| Open-G banjo | 57 | 12 | 0–22 |

[Reproduce the search](../research/fretboard-learning.mjs) with `node dev/project/research/fretboard-learning.mjs`. It includes fret zero, all complete windows on the board and only physically present cells. It counts distinct major/minor chord identities. A close line ascends within an octave on at least two rows with no skipped row between attacks. Simultaneous coverage allows wider voicings and ignores reach. These are different tests. The script also covers DADGAD. It is a research check, separate from the production solver.

**Concrete regression.** On D, G and B strings, frets 7–11, Dm works as A–D–F on the D string at fret 7 and the G string at frets 7 and 10. D and F share a string. Neither Dm nor B♭ has a simultaneous three-string fingering there. Offer the line or a user-chosen window change. Never silently expand the window.

**Find a musical path.** Start with one authored target per change. Filter invalid cells, then prefer the selected anchor, exact shared contacts, small pitch movement, fewer string changes and smaller reaches, with stable row/fret ties. For a loop, compare complete candidate paths including the final return using dynamic programming. For chords match individual voices and account for crossing. Keep a repeated common tone distinct from a changed colour. Leave unplayable choices empty. Add accessible step buttons before dragging.

**Follow shapes comes second.** Use an original C–Am–F–Dm–G–Em loop. Compare with a fixed C major pentatonic over the same recording, at identical tempo and register.

| Chords in C | Shared five pitches | Starting move from C on a fourths grid |
|---|---|---|
| C / Am | C D E G A | Stay |
| F / Dm | F G A C D | One row toward higher pitches |
| G / Em | G A B D E | One row toward lower pitches |

Classify by root **and quality** in a confirmed major key. Recompute legal contacts and choose the nearest usable form. Keep the chord’s actual root even when the pitch set is shared. Treat the row move as a hint. Correct crossings, check edges and drop the direction if the chosen contacts do not support it. In G, F major can be a −2 fret translation of G major. Fm in C cannot use the IV major shortcut. For ambiguous, altered or unsupported chords use the actual chord tones. A manual pan always wins. Avoid a permanent three-row indicator until a phone trial shows players need it.

## What earns the next build

**Parallel modes.** Keep the root, rhythm, register and backing fixed for the first listen. Use a drone or open fifth for the compatible modes. Use a root alone for Locrian. Step Lydian → Ionian → Mixolydian → Dorian → Aeolian → Phrygian → Locrian. Each step lowers one scale degree, in order 4, 7, 3, 6, 2, 5. Highlight the changed note even when the pentatonic family switches. A seventh chord alone cannot separate Dorian, Aeolian and Phrygian. Play the distinguishing pitch in a phrase. Relative mode mapping is a separate task with parent tonic and sounding centre explicitly identified.

**A second listen in real music.** On the B string compare open B → C at fret 1 with B → C♯ at fret 2. Then try [Long Shadows and Green Line](../../sound-lab/strings-modes/README.md) in E. They differ in tempo, groove and arrangement, so use them for transfer after the controlled example. Reuse the existing D pieces for major, Mixolydian and Lydian. Keep the listening cue available from a marked bar. Use stable source references and check replacements before linking.

**Shared notes, with assumptions visible.** For Dm–G–C–B♭, comparing D Dorian and D natural minor gives D E F G A C. Removing E gives D minor pentatonic. Show B on G and B♭ on B♭ as chord-specific options. These sets are the intersection of two chosen scales. The four chord-tone sets have no common pitch. A shared scale pitch can still rub against a chord. Never promise “100% safe” or infer a unique mode from a chord symbol. Over Dmaj7, audition the G♯ in E major pentatonic as a Lydian choice only when the context invites it.

**Keep the rest in reserve**

| Idea | First useful form | Revisit when |
|---|---|---|
| Chord mutations, shell extensions, capo and clarity | Extend Compare chords with one actual finger change. Reuse the existing instrument capo. Distinguish root replacement from changing a doubled root. | Matched voicings, range and recording checks work. Some moves take two frets or a refingering. Avoid blanket rules about doubled thirds. |
| Double stops, bends and octave paths | One anchored third or sixth from actual pitches. Hear a bend target first. | A second phrase study needs it and the instrument supports the gesture. |
| Practice variations and fading | Repeat, skip, hide cues or change the key in the existing routine. | Players request more variation or a hands-free fade. Give a visible restore action. No streaks, new progress database or daily assignment. |
| Longer breakdowns, printing and player input | Original or cleared music. Carry current view into existing print tools. Keep the band useful with input off. | Song identity, rights, contact accuracy and separate input consent are settled. Keep copyrighted transcriptions, proprietary lesson assets and private performances outside this work. |

## Verification and rollback

**Automate before changing production.** Run from the checkout root. The research check and the five suites below were run for this plan. The browser, route, build and physical checks below them are implementation gates.

~~~sh
node dev/project/research/fretboard-learning.mjs
node --test dev/tests/harmony_cues.mjs dev/tests/modal_jams.mjs dev/tests/bar_guard.mjs dev/tests/jam_response.mjs dev/tests/sounding_segments.mjs
~~~

The five suites passed 28 tests in this checkout, including 2,453 chord marks across 71 arrangements. This establishes existing behaviour only. Add independent expected contacts to the new tests. A renderer and engine sharing the same wrong formula must fail together against known examples.

| Gate | Required evidence |
|---|---|
| Musical truth | Twelve keys, both endings, split changes, rests, pickup, loop boundary, edits, substitution, finite ending and count-in. Include G–B in both directions, all fourths, Drop D, both G ukuleles, bass, banjo and capo. Check high-G MIDI 69–68–67 against guitar 57–56–55. |
| Visual timing | Trace input position, selected span and first painted frame against the same transport. No early sounding light, stale ring on the next beat or competing cue. Recheck pause, seek, restart, tempo change, hidden tab and delayed module. Validate actual sound and display alignment on hardware. |
| No side effects | Fixed-seed event lists and rendered audio must match with the visual cue on/off. Verify guide mute separately. Check the chart, visible string and exported part against the same revision. Keep the unsupported third-change guard. |
| Real flow | Extend `major_minor.cjs`, `jam_transfer.cjs`, `jam_response.cjs`, `jam_continuity.cjs` and `jam_export.cjs`. Test Cancel over a playing song, Keep as new, Undo, rejected save, offline restart, original, distinct pins, exact return and Stop during loading. Use disposable profiles. |
| Reading and touch | Day/Night, vertical, both hands, blank labels, large text, keyboard, screen reader, reduced motion, muted sound, printed output and fallbacks. Add exact shape fixtures to `phone_neck.cjs`, `ink_scene.cjs` and `folio_export.cjs`. Check 320 × 600, 390 × 844, 808 × 325 and 1366 × 768. Keep 12 complete frets visible on PC Jam and Stop reachable. |
| Cost | Re-run [route budgets](../../tests/budget_bytes.py.txt) cold in both themes, including normal WebGL and worker behaviour. Jam ≤ 2,143,000 bytes, Fretboard ≤ 2,450,000, Library ≤ 2,186,000. Record Practice separately, module failures, first sound and first interaction. The earlier 2,142 KB is historical. Recover space before adding bytes. |
| Sustained play | Precompute per setup, position, pitch set and chart revision. Update only at cue boundaries. No per-frame search or second clock. Target p95 ≤ 16.7 ms on the intended capable PC. Measure a 30-minute combined run, audio continuity and memory on physical hardware. Record phone, desktop and Android separately. |

**Test the idea with people.** First have Chris compare the three directions on the same passage. Then invite a small formative group of self-taught intermediate guitarists, for example six. Alternate which view appears first and which key is practised. Keep the same audio and number of repetitions. Document prior familiarity. Avoid teaching the answer during observation.

- Can they find Fm and leave immediately? Can they ignore practice and play a free jam?
- Can they anticipate the change, describe what stayed, then land or sing the line with the cue off? Try the held A ending to catch rote descent.
- At a later visit, try another key or string before replaying the example. Record only consented, anonymous task observations, including hesitations, missed returns and deliberate rests. No player scores, recordings or telemetry.

**Proposed decision gate.** Advance the cue if at least four of six can locate the moving voice unaided in a new setting, the cued trial shows a concrete advantage over the plain cards, and no recurring timing or access problem appears. Treat this as a design decision for a small pilot. It cannot establish efficacy. If players follow the ring but lose the phrase, shorten the explanation, try the held note or leave the cue optional and stop expansion. A wrong note, lost song, unexpected sound or hidden Stop blocks integration regardless of preference.

**Integration.** Re-read the handoff. Freeze inputs, compare diffs and regenerate once from source in coordination with the current owner. Run Node and Python parity checks per [the project rules](../../../CLAUDE.md). Before future corpus edits run preservation and dry-run checks, inspect staged IDs and preserve working corrections. Keep the preview removable and the old renderer callable until parity. On failure disable the new cue, reopen the old view and verify the same song and transport. Restore matching source, manifest, worker and cache together if needed.

**Step 4 · local comparison.** Chris chose [One scale in Five frets](../../design/five-frets/README.md) to open the six-bar study. Triad line and Shift scales use the same hand window and playback. The actual comparison lives under Library → Practice → Five frets. The source and tests are [in the late study](../../src/library/practice-session.js), [music checks](../../tests/position_study.mjs) and [phone checks](../../tests/position_study.cjs).

**Step 5 · local comparison.** [Parallel modes](../../design/parallel-modes/README.md) opens from Library → Practice and from Same root in Fretboard → Modes. [Hear change](../../design/parallel-modes/listen.html) provisionally leads with E Dorian and Aeolian over a low E. Isolate and Play along use the same notes and register. The six neighbouring pairs cover all seven modes. Five existing arrangements in E and D let the player compare a marked bar and return to it with playback stopped. See the [music checks](../../tests/parallel_modes.mjs) and [browser checks](../../tests/parallel_modes.cjs).

**Physical intervals · Frets chosen.** Chris wants the intervals visible in every mode. In Parallel modes, align both rows from degree 1 to 8 on a single string. Keep the string fixed through all six changes, show the note and degree together, and let the player tap individual intervals or hear either scale. Use the semitone ruler without fret numbers where no string can fit the octave. The short phrase retains its own fingering.

**Scale ruler · local trial.** In Fretboard → Harmony → Modes, line up the same string from tonic to octave for all seven modes. The [PC view](../../design/scale-ruler/ruler-pc.png) and [phone view](../../design/scale-ruler/initial.jpg) keep the two positions of the moving degree visible. Tap one to hear its interval, then move the tape and try singing that interval in the new key. Use the short phrase to check what changed. The selected comparison carries into Parallel modes.

**Three ways in.** [Hear change](../../design/scale-ruler/change.wav) is the provisional lead. Lower C♯ to C over E. In [Pentatonic + 2](../../design/scale-ruler/seven.jpg), add F♯ and C♯ to E minor pentatonic one at a time. In Same notes, [hear both homes](../../design/scale-ruler/bass.wav) by holding the melody still and moving the bass. Compare them in the [listening review](../../design/scale-ruler/listen.html). Check the [paper, markers and timing](../../design/scale-ruler/README.md) on the intended displays before treating the trial as settled.

**Next playing check.** Try filling the gaps with the screen down and finding C♯ and C again in Green Line and Long Shadows. Check the suggested contacts on guitar and a second instrument. For Five frets, compare E and F over the F bar without changing the band. Hide the notes and try the next pass. Revisit the [single-note cue and held A](../../design/next-note/README.md). Physical playing and listening remain open.
