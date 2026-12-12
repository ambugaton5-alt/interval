# Interval Jam Preset Library · Coverage Map (`L1`)

**Date:** 11 December 2026  
**Baseline:** `v10-synced-conv08` (`dev/content/library/inventory.json`: 61 templates, 169 progressions, 53 styles, 209 rhythms)  
**Canonical Brief:** `dev/project/briefs/preset-library-2026-12-06.md`  
**Epistemic Discipline:** Every musical trait below is labeled honestly as:
- **[published]** — documented in musicology, published transcriptions, production literature, or existing Interval engine research/ADRs (`research/strum-anatomy.md`, `research/bass-tone.md`, `research/sentiment-aha-moments.md`, `dev/tools/amp_bench/`).
- **[inferred]** — deduced from Interval's current engine capabilities, arrangement math, or stylistic generalization.
- **[heard]** — reserved strictly for direct audio playback verified by human ear (Chris's Ear Sittings #1–#3; unverified tracks remain `[unheard]` until Gate 11/12).

---

## 1. The 9 Priority Families

### 1.1 Math Rock
- **Pulse & Grouping:** `[published]` Clean, articulate interlocking rhythms over both steady `4/4` (with displaced accents and barline-crossing riffs) and additive odd metres (`5/8` as `3+2`, `7/8` as `2+2+3` or `3+2+2`, `11/8` as `3+3+3+2`). Grouping must be unmistakable in the kick/snare/hi-hat accent architecture even with the screen dark.
- **Bass Movement:** `[published]` Melodic, crisp pick or fingered bass that anchors the additive sub-group downbeats (`1` and `4` in `5/8`) while occasionally doubling upper-register twinkly arpeggio anchors.
- **Voicings & Harmony:** `[published]` Open-string extensions (`maj7`, `add9`, `sus2`, `m9`) in bright guitar-friendly keys (`A`, `D`, `E`, `G`) with ringing upper voices (`[inferred]` ideal for `neoclassical_clean_shimmer` rig).
- **Interplay & Player Space:** `[inferred]` The band plays the initiating figure on beats `1–2–3` and deliberately leaves beats `4–5` (or alternating 2-bar phrases) uncluttered so the guitarist/bassist owns the answering figure.
- **Form & Production:** `[published]` Dry, compressed glassy clean electric (light spring/plate, minimal wash), crisp snare ghosting, tight low end.
- **Pilot Six Anchor (`L2`):** `math-rock-58` (*Math Rock 5/8 · 3+2*), A major, 138 bpm, `neoclassical_clean_shimmer`, replacing `tpl:math58`'s generic indie fallback.
- **Conv 12 Breadth Target:** 3 tracks (Pilot `5/8` 3+2, steady-`4/4` displaced interlocking clean, `7/8` 2+2+3 angular tapping groove).

### 1.2 Post-Rock
- **Pulse & Grouping:** `[published]` Patient `4/4` or `6/8` pulse; sparse early bars with light rim/cymbal swells building into insistent tom-driven or eighth-note motorik climaxes.
- **Bass Movement:** `[published]` Sustained pedal roots and slow diatonic ascents (`I – V/7 – vi – IV` or `i – bVI – bIII – bVII`) that glue long crescendos together without cluttering the stereo field.
- **Voicings & Harmony:** `[published]` Open fifths, suspended seconds/fourths, wide-voiced `add9` tremolos and ambient pads where a single 4-bar motif transforms via register and orchestration rather than dense chord churn.
- **Interplay & Player Space:** `[inferred]` Quiet passages stay harmonically clear and rhythmic enough to play delicate melodies inside; climax bars open headroom in the 1–3 kHz vocal/lead pocket (`ambient_post_rock` + `Band Arc: swell`).
- **Form & Production:** `[published]` 32+ bar dynamic arc (Intro shimmer → Quiet Motif → Swell → Climax → Clean Return), tape-style dotted-eighth delay and long hall reverb that stay mono-compatible.
- **Pilot Six Anchor (`L2`):** `post-rock-build` (*Post-Rock 32-Bar Build*), D major / B minor axis, 84 bpm, `ambient_post_rock`, `Band Arc: swell`.
- **Conv 12 Breadth Target:** 3 tracks (Pilot 32-bar build, `6/8` quiet-bell cinematic drift, motorik driving coda).

### 1.3 Post-Metal
- **Pulse & Grouping:** `[published]` Deliberate mid-to-slow `4/4` and `6/8` shifting decisively into cavernous half-time grooves without artificial master-volume jumps (weight comes from sustain, cymbal wash, and low-register density, not loudness spikes).
- **Bass Movement:** `[published]` Distorted/clean split low end (`parallax_modern_bass` / `sludge_doom_monolith`) holding heavy low pedals and slow octave counterpoint against droning guitars.
- **Voicings & Harmony:** `[published]` Modal minor, Phrygian, and Aeolian open-chord drones (`i5`, `bII5`, `bVIadd9`, `iv9`) alternating clean atmospheric breakdowns with monolithic walls.
- **Interplay & Player Space:** `[inferred]` Patient 8-bar repetitions leave space for soaring dissonant lead lines or heavy baritone/bass doubling; ensemble cues telegraph half-time drops cleanly.
- **Conv 12 Breadth Target:** 2–3 tracks (atmospheric half-time drop, `6/8` hypnotic monolith).

### 1.4 Bluegrass
- **Pulse & Grouping:** `[published]` Cut-time (`2/2` felt over `4/4` at 105–132 bpm half-note feel) with **zero drum kit** (`drums.on = false`). Time is carried by the boom-chuck rhythm guitar (bass note on 1 & 3, crisp acoustic chord chop on 2 & 4) locked to two-feel upright bass (`1` and `3`).
- **Bass Movement:** `[published]` Upright acoustic bass (`upright` voice) playing root-fifth alternation on beats 1 and 3 with stepwise walk-ups (`G–A–B–C`) into chord changes (`[published]` Interval ADR-066/067 & acoustic upright guidelines).
- **Voicings & Harmony:** `[published]` Open G, C, D, and Mixolydian `bVII` (F major in G) triads with bright steel-string acoustic projection.
- **Interplay & Player Space:** `[published]` Classic break hand-off: Verse/Head → Solo Break (rhythm guitar & upright bass stay steady and active while the player takes the break on guitar, banjo, or mandolin) → Trading 4s → Return. **Honest asset note:** `[inferred]` Interval currently has recorded steel acoustic guitar and upright bass, not a recorded bluegrass banjo roll or mandolin chop; entries must never fake a mandolin or banjo with an unrelated synth patch and should explicitly note the acoustic guitar + upright string-band instrumentation.
- **Pilot Six Anchor (`L2`):** `bluegrass-break` (*Drumless Bluegrass Break*), G major, 114 bpm (cut-time feel), `drums.on = false`, acoustic steel guitar + upright bass.
- **Conv 12 Breadth Target:** 3 tracks (Pilot driving break in G, slow `3/4` acoustic bluegrass waltz, modal minor/Mixolydian mountain breakdown).

### 1.5 ’90s Alternative Rock
- **Pulse & Grouping:** `[published]` Three distinct pockets: (a) loose, roomy grunge with heavy backbeat and quiet-loud verse/chorus jumps; (b) angular indie rock with syncopated snare/guitar interplay; (c) melodic, jangling open-string college rock.
- **Bass Movement:** `[published]` Distinct melodic bass hooks (root-octave-fifth runs, chromatic pickups) that identify the song even when guitars mute out.
- **Voicings & Harmony:** `[published]` Power chords + suspended/open-string voicings (`E5–G5–A5–C5`), chromatic borrowed chords (`bIII`, `bVI`, `bVII`), and jangling `add9` arpeggios (`pop_punk_mid_bite`, `tweed_garage_fuzz`, `british_crunch`).
- **Conv 12 Breadth Target:** 3 tracks (grunge quiet-loud room, angular indie stop-start, melodic college-rock jangle).

### 1.6 Shoegaze
- **Pulse & Grouping:** `[published]` Propulsive, driving blurred guitar-pop (`128–142 bpm` straight 8ths with crisp snare landmark) contrasted against slow, drifting `6/8` or `4/4` suspended harmony (`78–92 bpm`).
- **Bass Movement:** `[published]` Anchored, warm root-driven bass that provides the pitch/timing landmark underneath reverse-reverb and chorus tails.
- **Voicings & Harmony:** `[published]` Lush `maj7`, `add9`, `sus2`, `6/9` shapes and chromatic mediant glides (`shoegaze_wash` rig).
- **Interplay & Player Space:** `[inferred]` High-pass filtered wash leaves clear mid-upper space so either a dry guitar or heavily effected board cuts through cleanly.
- **Conv 12 Breadth Target:** 2–3 tracks (propulsive blurred pop, drifting suspended glide).

### 1.7 Synthwave (Outrun / Dreamwave / Darksynth)
- **Pulse & Grouping:** `[published]` Three genuinely distinct rhythmic/production idioms that must differ even on identical patches:
  - **Outrun:** Driving 16th-note octave/arpeggiated bass (`b_outrun`), four-on-the-floor kick, punchy gated snare on 2 & 4 (`e80s` kit), bright pulse arp (`a_pulse`), 104–118 bpm.
  - **Dreamwave:** Spacious half-time or relaxed 92–100 bpm pulse, lush slow-attack warm/glass pads (`p_warm`, `p_glass`), sparse melodic bass breathing room, wide nostalgia chorus.
  - **Darksynth:** Aggressive minor/Phrygian 16th-note saw/reese bass (`b_reese`), industrial-tinged punchy drums, tense chromatic/tritone lifts, 112–126 bpm.
- **Pilot Six Anchor (`L2`):** `synthwave-outrun` (*Synthwave · Outrun Drive*, A minor, 108 bpm) paired with its contrasting `synthwave-dreamwave` (*Synthwave · Dreamwave Horizon*, F major / D minor, 94 bpm) — plus `darksynth` comparison coverage for Journey #3.
- **Conv 12 Breadth Target:** 3–4 tracks (Outrun, Dreamwave, Darksynth, plus adjacent Italo/Chillsynth).

### 1.8 Whalecore (Searchable Cross-Genre Collection)
- **Pulse & Grouping:** `[published]` Oceanic heaviness spanning surging compound-metre riffs (`6/8` / `12/8` galloping/rolling weight), lurching displaced grooves against a steady pulse, and vast funeral-slow nautical doom builds (`58–74 bpm`). Zero cheesy whale samples.
- **Bass & Guitar:** `[published]` Drop-tuned / extended-range clarity (`sludge_doom_monolith`, `djent_8string`), modal minor / Phrygian / harmonic minor riffs with wide dynamic shifts from clean arpeggiated tides to crushing chugs.
- **Pilot Six Support:** Aliased and searchable immediately via `"whalecore"` in the Track Browser; paired with Heavy Riff / Doom anchors now and expanded with 3 dedicated original tracks in Conv 12.

### 1.9 1970s British Prog
- **Pulse & Grouping:** `[published]` Multi-section contrasts combining pastoral acoustic `3/4`/`6/8` openings, driving `7/8` or `5/4` unison riffs learnable by ear, melodic bass + Hammond organ counterpoint (`o_rock` / `o_jazz` + `prog_rick_clang`), and symphonic reprises where the opening motif returns transformed.
- **Conv 12 Breadth Target:** 3–4 tracks (pastoral acoustic-to-symphonic reprise, melodic Rickenbacker/organ `7/8`, quirky Canterbury jazz-prog chord chain).

---

## 2. Mainstream & Regional Traditions (Equal Care)

Popular, accessible play-along material and underrepresented regional traditions must never be buried by specialist genres:

| Family / Tradition | Musical Identity (`[published]` / `[inferred]`) | Existing Assets | Planned Breadth (Conv 11–12) |
|---|---|---|---|
| **Pop & Accessible Quick-Start** | `[published]` Familiar 4-chord major/relative-minor grooves (`I–V–vi–IV`, `vi–IV–I–V`), simple 2-chord slow vamps for beginners; clear downbeats & strumming space. | `tpl:pop`, `tpl:ballad`, `prog:axis`, `prog:sensitive` | **Pilot Six #1 (`four-chords-g`: `Em–C–G–D` in G, 92 bpm, 1-tap quick start)** + 2-chord slow beginner vamp + 3 mainstream pop/rock tracks |
| **Classic Rock & Heavy Riff** | `[published]` Tight double-tracked heavy riffs, kick-locked low end (`ADR-046/067`, `djent_8string`, `modern_high_gain`), clear bass/lead pocket, audible cue when bass is muted. | `tpl:metal`, `tpl:djent`, `tpl:thrash`, `tpl:stoner`, `tpl:nwobhm` | **Pilot Six #4 (`heavy-riff-pocket`)** + Conv 12 consolidation/upgrades |
| **Blues (Shuffle, Slow 12/8, Minor)** | `[published]` Swung triplet pocket (`feel.json`), turnaround cues, dynamic 3-chorus build, call-and-response breathing room. | `tpl:blues`, `tpl:slowblues`, `prog:blues12`, `prog:minorblues` | Retain 3 strong tracks + keep accessible in Quick Filters |
| **Jazz & Neo-Soul** | `[published]` Ride-driven swing (`jazz` kit), walking upright bass, guide-tone `ii–V–I` voice leading (`IntervalBrain`), swung 16th Rhodes for Neo-Soul. | `tpl:jazzstd`, `tpl:jazzwaltz`, `tpl:birdblues`, `tpl:neosoul` | Retain & link cleanly with `Band Arc` & `Spice Dial` |
| **Soul, Funk & Gospel** | `[published]` Pocket-locked 16th syncopation (`motown_flatwound_p`), clean muted-guitar scratch, gospel organ swells (`o_gospel`), tight 2-chord Dorian vamps. | `tpl:funk`, `tpl:motown`, `tpl:gospel`, `tpl:soul68` | Retain 4 tracks + verify funk pocket tightness (`ADR-083`) |
| **Hip-Hop & R&B / Electronic** | `[published]` Swung boom-bap, half-time trap, house four-on-the-floor, lo-fi Rhodes loops. | `tpl:boombap`, `tpl:trap`, `tpl:lofi`, `tpl:house`, `tpl:trance`, `tpl:acidhouse` | Retain core set; distinguish programmed electronics clearly from live bands |
| **Regional Traditions** *(never dumped into generic "World")* | `[published]` Distinct rhythmic timelines & bass roles: **Dub** (one-drop + deep sub + tape echo), **Highlife** (cyclical interlocking clean guitar + 12/8 or 4/4 bell timeline), **Ethio-Jazz** (Tizita/Ambassel pentatonic minor + swung 6/8 or 4/4 organ/bass ostinato), **Choro** (syncopated 2/4 pandeiro/nylon bass counterpoint), **Desert Blues** (hypnotic 6/8 or 4/4 cyclical pentatonic guitar groove). | `tpl:reggae`, `tpl:ska`, `tpl:bossa`, `tpl:samba`, `tpl:salsa`, `tpl:cumbia`, `tpl:rumba`, `tpl:afrobeat`, `tpl:mbaqanga`, `tpl:celtic` | Keep all 10 existing regional templates; add **Dub**, **Highlife**, **Ethio-Jazz**, **Choro**, and **Desert Blues** in Conv 12 under explicit regional/tradition tags |

---

## 3. Backing-Track & DAW Browser Workflow Comparison (`L1` / `L3`)

Evaluated against Chris's 5 target browser journeys (`[published]` product workflows, `[inferred]` mapped to Interval's Folio UI & Rule-7 controls):

| App / Reference | What Works Well (Adopt in Interval) | What Hurts Players (Avoid in Interval) |
|---|---|---|
| **Apple Logic Session Players / GarageBand Drummer** | Job-first separation between choosing a **whole arrangement** vs. tweaking just the **drummer / bass / keyboard part** without losing your chords. | Hides harmonic chord progressions behind DAW track lanes; requires many clicks to audition a contrasting section. |
| **iReal Pro** | Instant transposition, fast text search by song/chord symbols, and immediate 1-tap playback with clear chord chart visibility. | Flat MIDI-like band textures; no nuanced style/feel/metre composable filters or rich contrasting section previews. |
| **Ableton Live Browser** | Composable tag/category filtering + instant zero-overlap **Preview on click** without mutating the open project; fast fuzzy search across aliases. | Desktop-centric tree depth that fails one-thumb phone ergonomics; technical file names over musician language. |
| **Band-in-a-Box** | Enormous stylistic breadth and multi-instrument accompaniment roles. | Overwhelming modal tables, cluttered filters, slow preview-to-commit loop, and fragile undo. |
| **BandLab / Looper Apps** | Friendly quick-start templates for beginners and clean mobile chip rows. | Hard to swap just one element (e.g., steal only a groove into an edited song) without overwriting existing work. |

### Interval `L3` Unified Track Browser Design Decisions
1. **Job-First Modes (2 clear tabs inside Jam's existing Track sheet — zero 6th nav place):**
   - **Whole Tracks** (Pilot Six Rebuilt + full factory templates + Saved Versions)
   - **Swap One Part** (**Just Beat / Groove**, **Just Band / Style**, **Just Strum / Comp**, **Just Chords / Loop**) — never mutates unrelated song state!
2. **Quick Return Shelf:** 1-tap **Quick Start** (*Four Chords in G · Em–C–G–D*), **Recents**, **Favourites**, and **Saved Versions** persisted strictly via `window.IntervalStore`.
3. **Composable Filters + Alias/Chord Search:** Free-text search matches titles, aliases/common spellings (`"shoe gaze"`, `"90s alt"`, `"whalecore"`, `"British prog"`, `"2 chords"`, `"two chords"`), chord symbols (`Em C G D`, `ii-V-I`), and feel/practice descriptions, combined with **Family**, **Metre** (`4/4`, `3/4`, `5/8`, `6/8`, `7/8`, `12/8`), **Feel**, and **Tempo** chips. Zero-result states explicitly name which active filters narrowed the list and offer 1-tap filter removal/clear.
4. **Non-Destructive `Hear it` Audition:** 1-tap contrasting-section preview (with section toggle when intro differs from main groove), normalized loudness, strict single-preview mutex where `Stop` always wins immediately even mid-sample-load, and zero mutation to active song/key/tempo/edits/undo stack.
5. **Safe `Apply` + Diff Summary + Single-Step `Undo`:** Shows what will change (plus an optional **"Keep my key"** toggle when compatible), preserves unrelated edits on partial swaps, and pushes a single-step undo snapshot onto Jam's `songUndo` stack so returning/undoing restores the exact prior song state.

---

## 4. Breadth Decision (Pilot Six → Conv 12 Catalogue Cap)

To prevent prolific specialist families from burying accessible and regional music:
- **Conv 11 (`L2` Pilot Six):** Ship **6 Pilot Rebuilt Tracks** (plus a paired Dreamwave companion entry in Synthwave so Journey #3's Dreamwave vs Darksynth/Outrun groove comparison works out of the box, and a slow 2-chord beginner option reachable in 1 search for Journey #1!) on **Schema v2** in lazy `tracks-v2.json`.
- **Conv 12 (`L4–L10` Expansion Target):** Cap each of the 9 priority families at **2–4 distinct original tracks** (~26–30 priority-family tracks total), matched by **~20–25 accessible mainstream tracks** (pop, rock, blues, jazz, soul, funk, gospel, hip-hop, electronic) and **~15 distinct regional tradition tracks** (dub, highlife, Ethio-jazz, choro, desert blues + retained Latin/Caribbean/Celtic/African tracks), keeping total curated whole-tracks focused (~65–75 high-craft originals rather than padded duplicates) while preserving every legacy `tpl:` and `prog:` alias.
