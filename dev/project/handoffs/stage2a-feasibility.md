# Stage 2A · Can the guitar follow the player?

19 December 2026 · `integration/dec18` · Initial audit at `5f29183` · Lab prototype at `3655f60` plus local changes

**Stage 1A passed. Stage 2A remains open.** Owner preferred D across the board. D keeps the original trio’s guitar and bass and changes the drums. E was A unchanged. F was the fretted guitar experiment. Keep the D sound and use repeatable checks as the default. Desktop playback now binds prepared voices to live bar decisions for two blues arrangements. Phone delivery and broader score coverage remain open.

## Desktop repertoire · 2026-12-19.desktop-blues-repertoire

In Interval.exe, open Jam and choose Change. A fresh Jam starts on Texas Shuffle. Each row below is one backing track and one matching progression under Swap → Chords. Choose **Improvise → Listen → MIDI or Mic** for live responses. Original follows input, Steady keeps the chart. Both tracks support all twelve major keys and 84–144 BPM. The player sets the key and tempo. Input guides dynamics and density at the next available bar.

| Track and starting key | Bars 1–4 | Bars 5–8 | Bars 9–12 | Sections |
| --- | --- | --- | --- | --- |
| Texas Shuffle 12-Bar Blues · A · 114 | A7 D7 A7 A7 | D7 D7 A7 A7 | E7 D7 A7 E7 | Chorus 1 (Easy), Chorus 2 (Solo Lift) |
| Long V Blues · E · 96 | E7 E7 E7 E7 | A7 A7 E7 E7 | B7 B7 E7 B7 | Opening chorus, Ride chorus |

Each chorus plays the twelve bars once. A finite play ends on the tonic. Texas switches from chord stabs to the written boogie. Long V stays with chord voicings and walks through the sustained dominant before the turnaround. The second performance per key omits guitar upstrokes and bass pickups when the player's line gets busy. The preview can play either chorus from the same set of voices. Section edits, other arrangements, missing assets and out-of-range tempos retain ordinary playback. MIDI and WAV export keep their existing engines.

Desktop discovery pairs each `sessions` progression in 04-catalogue-templates.js with the matching `sessionProgression` on its track. The picker filters before search, shortcuts, recent entries and favourites. The chord picker and editor use the same rows. Saved edits and versions stay available. Retired records remain in the lookup tables for links and old songs. No stored lists are cleared. Web and phone keep their own catalogue. Only add a new pair once its score, prepared voices and desktop guard agree. The launcher test checks both sides of the mapping.

The pack uses lossless second differences of left and side PCM, byte separation and DEFLATE. The launcher worker checks the reconstructed WAV hash before creating any playable set. Keep the existing local sample banks. From the checkout root, repair missing keys and verify both arrangements with

```
node dev/sound-lab/stage1a/desktop-pack.mjs --all --missing --pack --compact
node dev/sound-lab/stage1a/desktop-pack.mjs --long-v --all --missing --pack --compact
node dev/sound-lab/stage1a/desktop-matrix.mjs
node dev/sound-lab/stage1a/desktop-matrix.mjs --long-v
node --test dev/sound-lab/stage1a/desktop.test.mjs dev/sound-lab/stage1a/shuffle.test.mjs dev/sound-lab/stage1a/performance.test.mjs
node dev/sound-lab/stage1a/desktop-check.mjs
```

Omit `--missing` to regenerate after changing a score or renderer. `--compact` removes only duplicate PCM staging files that match the decoded pack byte for byte. Run heavy audio checks separately from latency measurements.

**Current measurements.** The 144 packed files use 427,825,794 bytes for Texas and 427,996,599 for Long V, down 45% from 1,554,697,152 bytes for both sets of WAVs. This excludes experiment folders, manifests, sample banks and older offline caches. Decoded memory still scales with tempo. Each track passed 96 post-decode stereo checks with both performances and four tempos per key. The two sets spanned −16.053 to −15.981 LUFS, with the highest peak at −3.17 dBTP, mono loss below 0.45 LU and a second-chorus lift of 0.24–1.20 LU.

The disposable launcher test opened Texas, checked both picker lists and a retired search, resolved older track and chord IDs, tested MIDI, disconnect and seven generated mic onsets, and heard signal at the Web Audio output on both tracks. Long V played E7 in bar two and B7 in bar ten. The second-chorus preview also reached the B7 mark. No physical input or human audition. A first Play took 2.31 s with the compressed pack in the final probe. Mid-song changes took 2.46–2.93 s, up to 5.06 s under parallel render load. The previous pass kept playing while waiting. Automatic bar decisions require no pack change. Preparation latency is a regression against earlier uncompressed measurements and still needs work.

## Earlier desktop Jam measurements · 2026-12-19.desktop-shuffle-keys-tempo

Open Interval.exe, then Jam. Choose **Texas Shuffle 12-Bar Blues** from the track picker, any of the twelve major keys and 84–144 BPM. Fresh desktop selections start with the trio. Existing songs retain their mixer choices. Under **Improvise → Listen**, select MIDI or Mic and press Play. Leave Mode on Original for this test. Steady suppresses the live changes. With Listen off the band follows the chart. The desktop path is local to the launcher. The track preview and exported MIDI/WAV still use their usual engines.

The session uses two full-length performances, each split into drums, bass and guitar at 48 kHz. Both have 309 drum hits. The full score has 114 bass and 224 guitar attacks. The lighter score has 97 and 135, with softer drum fills. Per-channel master corrections preserve the room, compression and tape sound at unity, with under 0.00005 peak sample error after summing the three quantized stems. Both prints measure −16 LUFS. True peaks are −4.10 and −3.38 dBTP. Independent tests reassemble both stereo signals from disk and check loudness, peaks, mono change, bar levels, dynamics and asset hashes.

On Play the transport verifies the actual V2 form and aligns six buffers to the same AudioContext clock. Each bar decision uses four beats of recent V2 input, just before the 75 ms pickup region enters the 600 ms queue. A 9 ms time constant smooths the switch. Dense playing drops short guitar strokes and bass extras. Velocity affects the trio independently of the choice of notes. Late input carries into the following decision. This selects and mixes prepared performances. It does not synthesize new pitches live. Native clicks, keyboard, volume, instrument mutes and the output gate remain in the playback chain. Unsupported charts, out-of-range tempos or missing voices use ordinary playback. After leaving the supported range, restart playback in range to reload the trio.

Each key has its own guitar and bass rendering. The six A files at 114 BPM still match the first desktop build byte for byte. A worker verifies the files and fits the 114 BPM phrasing to the chosen tempo. It uses one waveform alignment for all three stereo instruments per performance, protecting attacks and the final ringing chord. Independent edits per instrument failed the peak check at −0.36 dBTP. With the shared edits, all 96 summed mixes passed across twelve keys, two performances and four tempos per key (84, 114, 144 and either 101 or 127). Integrated levels ranged from −16.052 to −15.986 LUFS. The highest true peak was −3.17 dBTP. Mono loss stayed below 0.45 LU and chorus two lifted by 0.24–0.92 LU.

During a supported key or tempo change the old pass continues while the replacement loads. The transport keeps bar position and crossfades over 25 ms. Only the latest selection can take over. This follows the player's controls. Live input guides density and dynamics without guessing new keys or a new tempo.

The twelve active sets total 777,348,576 bytes of local audio (64,779,048 per key). One decoded set uses about 124 MiB at 114 BPM, more at slow tempos. Allow additional memory for the worker and overlapping sets during changes. The pack stays in ignored `dev/sound-lab/out/stage1a` beside the decoded bank cache. The normal web route and launcher phone preview do not request it. Two earlier 390 px cold checks showed 2,399,984 and 2,297,126 raw bytes, zero desktop files and zero page errors. Both remain above the 2,143,000-byte route budget. The desktop feature does not clear the mobile gate.

Recreate missing or damaged voices with `node dev/sound-lab/stage1a/desktop-pack.mjs --all --missing` from the checkout root using the local session banks. Omit `--missing` to refresh after score or render code changes. Each key's manifest switches only after both renders pass. For ongoing checks use

```
node --test dev/sound-lab/stage1a/desktop.test.mjs dev/sound-lab/stage1a/shuffle.test.mjs dev/sound-lab/stage1a/performance.test.mjs
node dev/sound-lab/stage1a/desktop-matrix.mjs
node dev/sound-lab/stage1a/desktop-check.mjs
```

The browser test launches Interval.exe on a temporary loopback port with a disposable, muted Chrome profile. It selects the track, opens the MIDI control, plays a synthetic phrase through the MIDI adapter, disconnects the port, and drives the mic worklet from an isolated stream of seven generated tones. All seven onsets were detected. The test observed normal, soft, normal and push responses, a sounding section loop, tempo fallback, working monitor and guitar faders and silence after Stop. No physical interface, room acoustics or hardware dropout measurement was involved. The earlier lab measurements below describe separate tests.

## Generate a shuffle

From the checkout root with the session sample cache and studio room installed, run one of these commands. The parameters are tonic, BPM, seed and optional bars playing × bars silent. Each run prints a new local folder under `dev/sound-lab/out/stage1a/music` with a stereo WAV and `score.json`. A failed check leaves no finished WAV under the tune name.

```
node dev/sound-lab/stage1a/play-shuffle.mjs A 114 1968
node dev/sound-lab/stage1a/play-shuffle.mjs Bb 144 43
node dev/sound-lab/stage1a/play-shuffle.mjs A 114 1968 2x2
node --test dev/sound-lab/stage1a/shuffle.test.mjs dev/sound-lab/stage1a/performance.test.mjs
```

The adapter reads `v2:blues-shuffle` and its Band v2 marks, phrase roles and section part overrides. Only this quick-change 4/4 blues is supported. The trio plays both written choruses, then adds a tonic 13th ending. The first chorus uses D’s comping. When the written part is boogie, the contrast chorus plays a low fifth–sixth figure in bars 1–2, 5–6 and 9–10, answered by chords with a third and flat seventh. The bass chooses octaves over the entire walk. It can substitute an inside chord tone to avoid a leap, preserving the changes, approach notes and turnaround.

Seven lengths of the repeated call and answer compete. Check the actual fret positions, intervals, bass landings, backbeats, swung offbeats, fill space and chromatic descent. Rank passing scores by overlap with bass pickups, tempo-appropriate attack count and phrase shape. A seeded tie-break keeps a take reproducible. A score can pass without sounding convincing. The checks catch specific regressions, and the chosen performance still depends on D’s mix and sampled instruments.

The optional answer pattern removes attacks from all three players and clears the room return. The ending always plays. The WAV verifier checks every silent sample on both sides, bar levels, chorus lift, stem balance, stereo format, length, −16 ±0.2 LUFS, ≤−1 dBTP and ≤1 LU change in mono. Stem balance is measured before final export. A at 114 and B♭ at 144 both measured −16.00 LUFS. Their true peaks were −4.10 and −4.12 dBTP. The second choruses rose by 0.61 and 0.50 LU. The 144-case sweep covers scores across all pitch classes, both tempo limits and 114 BPM, with four seeds. It does not render 144 masters.

`stage1a/response.mjs` separately exercises the actual V2 live analysis using synthetic notes and onsets. It updates only the next bar, protects every event through `sentUntil` and finishes any strum already started. Dense playing frees upstrokes and softens fills. A push can lift the band. A local 1,000-refresh run after 100 warmups measured about 0.04 ms p95 for the **event decision only**. These files are offline renders. Audio buffering, amp state across splices, loop wraps, actual mic and MIDI hardware, phones and live deadlines remain unverified. Lesson routes are deferred until FS04 is settled.

## Blind verdict · 19 December

| Take | Source | Another chorus | Beat | Owner’s assessment |
| --- | --- | --- | --- | --- |
| A | Original lab trio | Yes | Easy | Weak kit, bass acceptable, guitar needs polish, composition works reasonably well. |
| B | Lab remix | No | Easy | Guitar sounds very rough. |
| C | Current Band v2 | No | Unanswered | Rejected the sound as a whole. |

The embedded audio matched all three original WAVs and the saved assignment. A and B used the same guitar stem, notes and amp. Only the cymbal trim and bass EQ changed before the shared mix processing and final level match. The verdict rules out B as a package. It cannot isolate which change affected the guitar’s perceived roughness. C also differed in arrangement and instrumentation, so this listening test cannot judge the live response logic on its own.

**Recommended next comparison.** Keep A unchanged as the control. Compare a kit-only revision and a guitar-only revision against it at matched loudness. Keep the bass, form, tempo and other performances fixed. Judge kit weight and the guitar’s attack and release in the full trio. No new render or promotion is implied by this verdict.

## Where the written part disappears

[parts.mjs](../../sound-lab/stage1a/parts.mjs) used the actual catalogue, the isolated `sound_audit.mjs` session and the v2 source adapter. It set seed 1968, left the players’ on/off switches intact and changed each guitar part to `none` (or `strum` for an existing `none`). It changed 23 section overrides on nine tracks too. It compared the complete ordered guitar and second-guitar body events without a closing tag.

| Test | Tracks with changed guitar events |
| --- | ---: |
| Classic arrangement | 81 of 94 |
| v2 with original legacy marks and events | 0 of 94 |
| v2 after recompiling the legacy arrangement | 0 of 94 |

All 94 define `parts.gtr.part`. Thirteen have guitar switched off. Of the 81 active parts, 61 use clean, crunch or heavy voices, 11 acoustic and 9 nylon. The 94 defaults are strum 31, arp 28, funk 12, chug 9, power 8, travis 2, boogie 2 and none 2. Keys and synth also have 94 defaults each. Bass and drums have no such default field. The mutation test covers guitar only.

1. [06-public-api.js](../../src/page/band/06-public-api.js) loads `entry.parts` into `song.band` and carries section overrides through `buildTrackV2Song`. `buildSong` also applies current player preferences. [03-arranger.js](../../src/page/band/03-arranger.js) resolves section → player → style, reads written patterns and constructs classic events. `maybeVocabV2` then offers that arrangement to v2.
2. [band-v2-entry.js](../../src/band/band-v2-entry.js) builds a chart from marks. Bars carry spans, energy, mute, custom beat, riff and transition. The part selection and written hand patterns are lost. `arrangeVocab` gets an inclusion flag. [retarget.mjs](../../src/band/v2/retarget.mjs) plays `pat.gtr` from style vocabulary. Jazz adds comping separately. Metal and riff bars have their own replacement path.
3. The merge preserves custom drums, synth, uke/baritone guitar, strings, organ controls, clicks and finite endings in particular cases. Ordinary electric, acoustic and nylon guitar body events get replaced. A faithful classic tag can therefore mask a wrong body. The problem affects the adapter as well as `v2/`.

### Wiring after approval

- Resolve an effective per-bar part at chart construction. Carry its source, the matching pattern and bar offset. Reuse the classic selectors for `patterns[beat].score` and `.hands` and the existing chord spans. Explicit silence, role mutes, section mutes and player answer windows veto attacks. Keep an unconfigured jam free to use vocabulary. Reject an unknown written id with the track and section in tests.
- Extract the existing score and hand readers as pure functions shared by both arrangers. Return beat, duration, chord-relative pitch or string choice, direction, accent, mute, slide and required/rest status. An explicit written figure owns its slots. Where only a part name exists, use its idiom (for example boogie’s moving interval) inside v2’s form. A mute or a missing instrument must never become a generic strum.
- Give each instrument one producer per bar, including jazz comp, metal riffs and Partner’s second guitar. Reuse the drum clock, grip planner and adaptive dynamics once. Thin optional comping and fills first. Keep the authored rhythm, rests, turnaround and required notes through energy changes. Carry keys and bass patterns through the same selection boundary. Preserve current synth and specialist voices.
- Feed the same event plan to playback, MIDI and offline export. Pair attacks with `off` or `damp` by stable voice identity and `t0`. Map low-to-high string indices, MIDI, duration and velocity explicitly. The lab adapter adds two to six-string indices, maps `palm` to `tight_mute` and drops slide fields. The underlying engine accepts `slideFrom` and `slideMs`. Author and verify mutes and slides on the blues before expansion. The current sampled wrapper selects one clean take and duplicates a mono amp into L/R. Independent takes and heavy rigs need separate tests.
- Replace the diagnostic comparison with assertions per id against expected hit positions, directions, rests, guide tones and overrides. Include deliberate wrong-part mutations, transposition, split bars, loop seams, odd and compound meters, role mutes, gap/trade turns, live dynamics and release pairing. Keep `none` silent. Verify equivalent musical events across live and export paths.

## What fits on this PC

[bench.mjs](../../sound-lab/stage1a/bench.mjs) · Ryzen 7 5800X3D · Node 26.15.0 · 48 kHz · one sampled guitar through the clean NAM capture. Six calls per cell, first timed separately, then five warm calls. Only the first row pays initial decoded-bank file reads and first module setup. These are prefixes of the same seeded score. Timing includes sample rendering, amp initialization and processing, and level normalization. It excludes MP3 decode, network, planning, the other players, room, mastering and browser scheduling.

| bpm | Bars | Notes | Music (ms) | First (ms) | Warm median (ms) | Warm range (ms) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 114 | 1 | 6 | 2,105 | 261 | 93 | 86–94 |
| 114 | 4 | 30 | 8,421 | 268 | 261 | 246–272 |
| 114 | 12 | 98 | 25,263 | 698 | 741 | 718–824 |
| 144 | 1 | 6 | 1,667 | 104 | 76 | 75–77 |
| 144 | 4 | 30 | 6,667 | 212 | 212 | 207–216 |
| 144 | 12 | 98 | 20,000 | 750 | 595 | 579–680 |

### The live deadline

[Transport.tick](../../src/page/band/04-catalogue-templates.js) wakes nominally every 90 ms. Its clock is `ceil((ctx.currentTime + 0.03) * sr)`. It schedules through `nowSec + 0.600`. **One bar is the refresh cadence limit. The committed event horizon is 600 ms on the scheduling clock.** At 114 bpm a 4/4 bar is 2,105 ms. A change arriving at its start has about 1,505 ms before the next downbeat enters that horizon, less clock lead, jitter and transfer time. A late change can have no time left for that downbeat.

- `maybeRefreshLiveTurn` accepts a new MIR revision or a qualifying silence at most once per computed bar and cycle, with at least 0.45 bar left in the pass. It uses elapsed time minus count-in and a scalar `arr.barSec`. Recheck varying tempi and meters against marks. [live-adapt.mjs](../../src/band/v2/live-adapt.mjs) projects momentum into the next two bars with decaying weights. Retain cycle filtering and the Partner pass cache.
- Prepare uncommitted sections in a worker. Cache immutable sample zones, pick choices, voicings and candidate dry attacks by chart revision, cycle, part, tempo, tuning, rig and seed. A new MIR revision invalidates affected future decisions. Keep the worklet’s string, amp, room and release state continuous. Avoid normalizing each bar separately or applying human timing twice.
- Admit a speculative result only if its revision still matches and it is ready **before** the tick that will enqueue its attack. Never rewind `sentUntil` or send a global drop. Events at or before the previous cutoff already belong to the old plan. Carry outstanding releases for those attacks across keys, bass, both guitars and synth. Exclude stale replacement releases. The current orphan guard is local to the splice tick. Test a release several ticks later and repeated refreshes with a persistent attack ledger. Preserve loop tail and next-cycle carry.
- For live input, use event-triggered prepared voices. If a revised buffer misses its deadline, play the updated events through a primed real-time voice and discard stale work. A 93 ms warm bar can already exceed a tick. A full chorus can exceed the entire queue. Reserve whole-section audio for locked playback or export. Never wait inside `tick` or the audio callback.
- Existing Phase 24 through 25.1 tests passed 18/18. They do not exercise this proposed bridge. Require late-onset, held-note, silence, seek, tempo, loop and disconnect stress tests with deadline misses injected, plus real Mic/MIDI and phone listening before claiming glitch-free operation.

## Static delivery and phone limits

**Cost and source policy.** The proof used local recordings, local code and an existing amp capture. No purchased plug-in, new dependency or hosted inference. ADR-006 requires recorded instruments and excludes GPL samples. Based on the checked-in manifests, the sampled route has a viable $0, zero-GPL asset set. Keep the physical-only oscillator mode out of that route. Require recorded contact coverage and audit any synthesized substitutes before shipping. This inventory covers the tested clean path only.

- [Electric HD](../../../inst/electric-hd.json) is FreePats FSBS, CC0. [Strokes](../../../inst/strokes.json) combines EG-IPT under CC BY 4.0 with CC0 sources. [Chug](../../../inst/chug.json) and [lead](../../../inst/lead.json) use Guitar-TECHS under CC BY 4.0. The loader reads four banks even when the role uses just electric notes and pick contacts.
- [Bass HD](../../../inst/bass-hd.json) is Karoryfer Black And Blue Basses, CC0. [Punch](../../../kits/punch.json) uses DRSKit by the DrumGizmo team and Jes Eiler, CC BY 4.0. Timing comes from [Google’s Magenta Groove MIDI Dataset](../../sound-lab/session-players/grooves/blues-shuffle-grooves.json), CC BY 4.0. These are recorded player timings driving a sampled kit. [Dixon Studio Theatre](../../../rooms/rooms.json) is credited to the University of York team under CC BY 4.0.
- [Rig provenance](../../../rig/PROVENANCE.json) records MIT for NAM WASM and the RiffSmith clean model, with MIT and Eigen MPL-2.0 dependency notices. Retain the corresponding credits, modification notes, licence files and source references. Verify each future amp and cabinet separately. Do not ship the Node loader, private caches or the render harness.

**Cold start.** Fable’s concurrent build had reached `2026-12-19.stage1b-fs04` during the browser measurements. Band code and catalogue were unchanged. The two tests count different things.

| Baseline | Raw bytes | Ceiling | Result |
| --- | ---: | ---: | --- |
| Jam static six-file sum | 2,122,779 | 2,194,432 | Pass |
| Fretboard static five-file sum | 1,958,688 | 2,508,800 | Pass |
| Jam day, six seconds before tap | 2,398,143 | 2,143,000 | 255,143 over |
| Jam night, six seconds before tap | 2,295,285 | 2,143,000 | 152,285 over |

[Instrument matrix](../../tests/instrument_matrix.mjs) uses KiB. [The phone route test](../../tests/budget_bytes.py.txt) uses decimal bytes. [cold.mjs](../../sound-lab/stage1a/cold.mjs) independently counted unique same-origin page resources on loopback in fresh Chrome profiles at 390 × 844, DPR 2. Two runs agreed. Day used 23 files and 1,022,402 estimated compressed bytes. Night used 22 and 919,544. No MP3s or page errors. Resource Timing and local file lengths are a proxy for the route harness. This excludes background service-worker installation. It is not a physical phone result.

**ADR-086.** The current shell list in `sw.js` measured 127 files, 13,788,984 raw bytes and zero `inst/` or `kits/` entries. The ADR describes an approximately 11 MiB shell. [sw.js source](../../src/pwa/sw.js) limits demand-cached audio to 120 entries and 80 MiB. The existing NAM worklet, WASM and clean capture are already in the shell. Do not duplicate them.

| Assets including manifests | Files | Stored bytes | Decoded 48 kHz floats |
| --- | ---: | ---: | ---: |
| Electric HD + strokes | 7 | 14,326,172 | 159,623,552 |
| All four DI banks | 17 | 26,995,898 | 317,100,288 |
| Bass HD + Punch | 12 | 26,174,031 | 345,373,080 |

All four guitar banks plus bass and drums fit the nominal on-disk LRU alone. Their decoded arrays total 662,473,368 bytes before copies, sample-zone merging, amp buffers or room processing. A cache limit does not bound RAM. The lab’s 73-part decoder is offline tooling. Port only the browser-safe voice core, load after an explicit play request, select banks by role, reuse decoded zones and transfer bounded buffers to a worker. Keep the existing recorded path available for late or missing assets. Recover the measured route overage before adding startup bytes. Retest both themes, first playable note, eviction, memory and offline recovery on hardware before signing off.

## Reproduce locally

From the checkout root, `node dev/sound-lab/stage1a/parts.mjs` runs the mutation check. `bench.mjs` needs the decoded cache. `cold.mjs` measures the current local build without regenerating it. Run the existing Phase 24 and 25 suites with `node --test dev/tests/phase24_adaptive_band.mjs dev/tests/phase25_live_band_mastery.mjs`.

The listening round is separate. [render.mjs](../../sound-lab/stage1a/render.mjs) on a fresh output directory decodes the existing banks, serves the current app locally, verifies the studio v2 export and prepares one blind round. It refuses to overwrite an assigned round. [check.mjs](../../sound-lab/stage1a/check.mjs) rechecks the WAVs and player without reshuffling. Preserve the original round for comparisons. No mapping is embedded in the player or scorecard.
