# What reaches the speakers today

Three cases traced from input to output in the worktree `C:/dev/Interval-ensemble` on 21 December 2026, then run.
Numbers come from the files in `out/`, which `render-incumbent.mjs`, `live-check.mjs`, `compare-styles.mjs` and `make-catalogue.mjs` write.
Nobody has listened to these renders. Every claim below is read from code, events or meters.

Short names: `P/` = `dev/src/page/band/`, `V/` = `dev/src/band/`, `V2/` = `dev/src/band/v2/`, `ENG` = `dev/src/audio/band-engine.js`, `JAM` = `dev/src/page/module/08-jam-boot.js`.

## 1. The common path

| Step | Where | What happens |
| --- | --- | --- |
| Play pressed | `JAM:1204` → `JAM:1239 startSong` → `P/06:279 playSong` | The song is copied, then rebuilt from preferences. |
| Song object | `P/06:202 buildSong` | `style`, players, voices, kit and rig are taken from **`prefs`**, not from the song. Jam copies the song into `prefs` when it opens (`JAM:348`). Any other caller must do the same or it plays the previous band. |
| Sounds | `P/05:1306 ensureSounds` | Waits 9 s (export) or 20 s (Play). A bank that is late or missing counts as ready and the engine synthesises that player, with no message. |
| First arrangement | `P/03:685 arrange` | The older ("classic") arranger always runs in full: 57 authored grooves, voice-led grips, bass solver, coupled drums and bass. |
| Replacement | `P/03:663 maybeVocabV2` → `V/band-v2-entry.js:792 arrange` | Default (`prefs.engine: 'v2'`). Rebuilds the chart from the finished marks and replaces most of what was just written. Any exception is caught and the classic score plays, with only a console warning. |
| Metal or not | `V/band-v2-entry.js:1145` | Family `metal` → `V2/metal.mjs:470`. All others → `V2/retarget.mjs:429 arrangeVocab`. |
| Merge | `V/band-v2-entry.js:1203-1301` | One writer per role and bar (section 3). |
| Overlays | `P/03:487`, `P/03:557` | Neural overlay and form transitions, applied after the merge. |
| Scheduler | `P/04:1315 play`, `:1486 tick` | One 90 ms timer (`:1341`) posts events up to `sentUntil` = now + 0.6 s (`HORIZON`, `:872`). A loop is rearranged once per pass (`:1345 build`, `chorus` = pass number). |
| Engine | `ENG:1683` | One AudioWorklet holds the event queue and mixes drums, bass, guitar, keys, synth and click. |
| Guitar amp | `dev/src/page/blocks/14-fw-amp.js` | Electric guitar leaves the engine, passes a pedal worklet, a NAM capture and a cabinet, and returns. |
| Room | `P/04:1100 roomHook` | Studio quality adds a recorded room or hall between output 3 and input 2. |
| Output | `P/04:1067 attach` | `outputGate` → `destination`. |
| WAV export | `P/06:521 renderMix` → `P/05:101 renderWavAmped` | The same arranger and the same engine, off line. |

Live and export differ in four ways. Live passes after the first may be altered by the Jam director (`P/06:241`), which exports omit.
Live passes `realtime: true` (this only matters to replies). Exports end with a closing hit. The prepared desktop trio is live only.

The renderer here matches the app's own export of the same song to −76.5 dB. Two exports by the app itself differ from each other by the same amount, so exports are not bit-identical. The event list is identical for a given seed.

## 2. Planners that run and are then discarded

All of these are computed at `P/03:834-928` on every arrange. `maybeVocabV2` then discards their notes for free comping, bass and drums.

- `solveBassLine` (`:883`): dropped unless the bar has a written pocket (`written('bass')` is `bar.writtenPocket` only).
- `solveGuitarGrips` (`:902`), `solveKeysVoicings` (`:906`): dropped whenever the part is `comp`, or equals the style's default part on a song with no track id.
- `rhythmSection` (`:922`), `CoupledPocketClock` (`:926`): dropped with the drums.
- **The styles' own drum grooves**: dropped for every bar without an authored `beat` (`V/band-v2-entry.js:811`). `V2/vocab.mjs` holds 3 or 4 pockets a family instead: jazz `:139`, funk `:181`, neosoul `:255`, blues `:309`, bossa `:366`, rock `:423`, reggae `:481`.
- `analyzeProgression`, `guideToneThreads`, `planPhraseExpression`: their notes go. Marks, form and chord names survive.

How much of each factory track's authored score is still there after v2 (all 96 tracks, `factoryTracks` in `out/coverage.json`). An attack counts as authored when the older arranger, which reads the track's own patterns and parts, has the same note at the same instant.

| Player | Tracks using it | Authored (over 90%) | Mixed | Replaced (under 10%) |
| --- | --- | --- | --- | --- |
| Guitar | 82 | 81 | 0 | 1 |
| Synth | 22 | 22 | 0 | 0 |
| Keys | 72 | 28 | 6 | 38 |
| Drums | 91 | 20 | 5 | 66 |
| Bass | 95 | 4 | 1 | 90 |

**Hand-written bass is thrown away on six tracks**: `porch-light`, `county-line`, `green-line`, `kite-string`, `long-shadows` and `thrash-80s`. The merge keeps written bass only when the bar is marked, and `guitarStudy` (`P/03:653`, used at `:1063`) marks two tracks: `funk-pocket` and `blues-slow-128`. `nwobhm-gallop` and `heavy-riff-pocket` have their own exceptions (`V/band-v2-entry.js:173`). Porch Light is written root, root. It plays root, fifth. The written keys on the first five suffer the same way: 8 to 55% of attacks survive.

## 3. Where authored music is lost

**Kept** by the merge: click, synth, closing hit, authored drum bars, written-pocket bass, guitar and keys parts that are not `comp`, ukulele and baritone guitar, `strings` keys.

**Lost or changed:**

- **Style.** `classifyStyle` (`V/band-v2-entry.js:45`) reduces 57 styles to 8 families by regular expression. 22 fall through to `rock`, among them pop, ballad, folk, country, celtic, bluegrass, dembow, cumbia, trance and chiptune. 14 become `metal`, including punk and prog.
- **Style identity inside a family.** With one chart and one seed, two different styles are as alike as one style rolled twice (1 = same pattern):

| Drums, v2 | Different style, same seed | Same style, different seed | Classic: different style |
| --- | --- | --- | --- |
| funk (5 styles) | 0.88 | 0.88 | 0.53 |
| neosoul (4) | 0.92 | 0.93 | 0.75 |
| bossa (4) | 0.96 | 0.97 | 0.13 |
| reggae (2) | 0.95 | 0.96 | 0.44 |
| rock (20) | 0.84 | 0.94 | 0.48 |

  Bass repeats the pattern: funk 0.66 / 0.65, rock 0.76 / 0.78. The older arranger separates the styles but plays the same groove at every seed.
- **Chords in metal.** Styles `metal` and `blackmetal` play one seven-step riff on the key note (`V2/metal.mjs:67`, main loop `:575-625`). The step's fret and the key set the pitch. The chord is never read. See section 4d.
- **Thirds in heavy styles.** Punk, hardcore, doom and stoner play power chords, so Am and A sound alike. That suits the idiom, but nothing tells the player that the chart's quality is gone.
- **Extensions in `rock`.** The guitar grip drops the last tones when it runs out of strings. Over four bars at three seeds nobody plays the 9 of `9 13 69 add9 madd9 m9 maj9`, the ♭9, ♯9, ♯11 or 11. Jazz, funk, neosoul, blues, bossa and reggae voice every written tone.
- **Slash basses.** Kept: the bass opens 12 of 12 test bars on the written note in seven families (`V2/retarget.mjs:200`). In metal, 3 of 12.
- **Bass rig.** All 96 factory tracks name a `mixChain.bassRig`. Nothing reads it. `bassRigFor` (`P/04:900`) looks up the style. Texas asks for `vintage_tube_bass` and gets `blues`.
- **Loudness target.** `mixChain.targetLufs` and `truePeakMaxDbTP` are not read either. Eight renders measured −12.3 to −16.7 LUFS.
- **Organ controls.** `V/band-v2-entry.js:817` tests for the voice `organ`, but songs are normalised to `o_jazz`, so the rotary and drawbar moves of the classic organ part are lost with its notes. The Texas render has no `rot`, `reg` or `expr` events.
- **Meters.** Every style in every meter (912 pairs) returns a v2 score. Pockets are written in 4/4 and cut or stretched to fit (`V2/retarget.mjs:252`). No warning is given for a style that does not list the meter.
- **Unknown qualities** become major (`V/band-v2-entry.js:41`). All 28 current ids are mapped.

## 4. What each case actually used

**a. User chart, F major, medium swing.** `out/a-user-swing.*`. v2 jazz, 8 bars × 4 passes. Players: upright bass, jazz kit, piano. No guitar (the jazz preset has it off). Extensions survive: C13 is voiced B♭–D–E–A, Fmaj9 A–C–E–G.
Bass begins 32 of 32 bars on the root. 16 of 132 consecutive bass notes repeat the last pitch (bar 2 is C E E E, bar 4 D F♯ F♯ F♯). The piano stays between F♯3 and B4 for all 32 bars with one or two shapes per chord. Distinct bars: bass 31, keys 24, drums 11.

**b. `v2:funk-pocket`.** `out/b-funk-pocket.*`. The strongest route through the system: `preservedDrums: 12`, so all 12 bars keep the authored `pocket` and `turn` drums, bass and hands. v2 supplies only what is left free. Kit `tight`, electric piano, guitar rig `clean_studio_funk`, bass rig `funk` (the track asks for `motown_flatwound_p`). Guitar capture and recorded room both ran.

**c. `v2:blues-shuffle`.** `out/c-blues-shuffle.*`. `preservedDrums: 0`. The track has no authored beat, so the drums, bass and organ are v2 blues pockets. Kit `vintage`, organ `o_jazz`, guitar rig `texas_sr_overdrive`, bass rig `blues`. The boogie guitar is the authored part, doubled by `gtr2` in the second chorus. The track has no fixed seed: two opens gave 478 and 432 drum hits, 133 and 109 bass notes. 53 of 96 tracks have no seed.

**d. Am F C G in five styles.** `out/d-amfcg-*`, ids `rock`, `funk`, `jazz`, `neosoul`, `metal`, seed 7001, 100 BPM. Overlap in `out/d-amfcg-comparison.json`.

| | Family | Players | What the notes do |
| --- | --- | --- | --- |
| rock | rock | drums bass guitar | Plain triads. 5 different guitar bars in 16. |
| funk | funk | drums bass guitar keys | Sixteenth-note parts. A third of the guitar's notes are colour outside the written triad. |
| neosoul | neosoul | drums bass keys | Hats, kick and snare share 0.66 with funk and 0.65 with rock. Keys stay 83% on the written triads. |
| jazz | jazz | drums bass piano | Its own ride, walking bass and comping. Overlap with the others' drums 0.06 to 0.10 (metal 0.27). |
| metal | metal | drums bass two guitars | **Does not play the progression.** The bass has only A, B♭, C and E♭ in all 16 bars. F and G never reach it. |

So the notes do differ between families: two styles share the same note at the same time in 3 to 19% of cases, in any melodic role. Rock, funk and neosoul nearly share a drummer (0.63 to 0.66), because the same straight eighth-note hat leads all three. Jazz differs in kind. Metal differs because it leaves the chart. The sameness is inside the families (section 3).

## 5. The live exchange

`playSong` with `{fullBand: true, choice: {mode: 'responsive', space: 1, variation: 2, turn: 2}}` on Texas Shuffle.

Input: `getUserMedia` → `interval-listen` worklet → `IntervalListen.emit` → `pushPlayerNote` (`V/band-v2-entry.js:1405`).
Reply: `tick` → `scheduleReplies` (`:494`) → `planBluesReply` → posted no more than 115 ms past the safe frame, one note at a time.
Cut: the listener's `onset` → `withdrawReply` (`:462`) → `yieldReply` (`ENG:1697`). It does not wait for a tick, a pitch or the 600 ms horizon.

Fresh Chrome, prepared pack, 12 identical A3–C4–A3 calls, 11 of them interrupted by a new note during the reply. `out/live-prepared.json`.

| From the re-entry note's start | min | median | max ms |
| --- | --- | --- | --- |
| Note reaches the listener (synthetic loopback, not an audio interface) | 12.3 | 14.3 | 21 |
| Detector decides | 11.7 | 18.4 | 28.4 |
| Page hears the onset | 14.2 | 24 | 32.7 |
| Cut posted to the engine | 14.2 | 24 | 32.8 |
| Reply 20 dB down in the output (the 7 still sounding) | 36 | 68 | 76 |

The engine's own fade is the largest part: median 42.5 ms (`relMs = 36`, then the string's decay and the amp). The detector takes about 5 ms after the note arrives, or 8 ms alone off line (2.7 to 13.2 over 64 alignments). The message to the page takes 4. The page adds nothing measurable. Clock error is about ±2 ms. Chrome also reports 50 ms of output latency (10 base, 40 device), which is not included, and a real interface adds its own input delay.

Without the pack the cut is posted at 20.1 / 25 / 29.9 ms (5 cuts), and through `Interval.exe` at 21.3 / 26.2 / 53.4 (5 cuts). The fade cannot be separated from the band in those two, and the no-pack loopback figure (0) is an artefact of the ringing previous note.

What was planned, sent and played:

- All 12 calls got a reply. First: planned, sent and played A3 C4 F♯3 at beats 4, 4.69 and 5.36, intent `echo`, reason "Your rhythm, new ending".
- After that the same call brings only four answers: A3–C4–F♯3, the same an octave up, C4–F♯4, and that an octave up. The order was the same in every run, with and without the pack.
- Notes leave 58 to 143 ms ahead (median 105), so most of an interrupted reply is never sent: the second trial planned three notes and sent one. Notes already queued were withdrawn before they sounded in two trials.
- During start-up, worklet messages reached the page up to 4.8 s late. This happened before playing began. The cause was not found.

**Slower reactions.** Everything else the band does in answer to the player waits. `maybeRefreshLiveTurn` (`:1351`) rewrites the score at most once a bar, and only beyond the 0.6 s already queued. It is skipped for the prepared trio when keys and synth are off. The trio picks one of two printed takes 0.16 s before each bar.

**Listen turns the band off.** With the input on and no choice made, Jam selects Short replies as a duet: `fullBand ??= false` (`JAM:2476`), which mutes the backing (`P/04:948 liveDuet`). Full band is a further choice.

## 6. The prepared desktop path

Only at `127.0.0.1` with `?desktop=1` (`P/04:817`), for Texas Shuffle and Long V Blues. `P/06:268 prepareSession` imports `/dev/src/band/desktop-shuffle.mjs`, which plays printed stereo stems: drums, bass and guitar, each in a full and a sparse take, 25 bars, stretched from 114 BPM to 84–144.
It replaces every drum, bass and guitar event. The engine then plays only the click, keys and replies. `matches()` demands the exact factory chart, sounds, energies and rig. One edited chord returns the player to Band v2.

The stems live in `dev/sound-lab/out/`, which Git ignores. Without them the import fails, the console says `Session unavailable. Using Band v2.` and the player sees nothing. This worktree has no pack: `Interval.exe --check-band` here played Band v2.
So Texas Shuffle has two different bands, and the one heard depends on an untracked folder.

## 7. Silent fallbacks

| Trigger | Result | Told? |
| --- | --- | --- |
| v2 throws | Classic score | Console |
| `turns.json`, `moments.js` or `bassrigs.json` late by 4 s (`P/03:9`) | Fills, moments or bass rig absent | No |
| Sample bank missing or late | Synthesised player | No |
| Captured amp cannot load | The engine's own amp | No |
| Studio export fails | Engine alone, no capture or room | Console |
| Prepared pack missing or chart edited | Band v2 | Console |
| Worklet fails | Main-thread engine (`P/04:1114`) | Status text |
| Style outside the pattern list | `rock` | No |

None of these fired in the eight renders. Each `*.settings.json` lists the banks, kit and rig that loaded.
