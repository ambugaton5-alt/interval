# Guitar listening · 11 December 2026

## 12 December · S0 performance evidence

The four-bar opening of Heavy Riff Pocket used **one recording for all 13 muted low E attacks on the first guitar**. All 68 attacks on the second guitar used a sample recorded at a different pitch. Four Chords in G reused one recording for 12 attacks on the same G. These are properties of the rendered performances. They do not establish which aspect bothers a listener.

**Overhaul proposal.** Give the arranger one shared plan of strokes, string releases and transitions. Resolve each stroke against the available recordings by string, position, articulation, dynamic and take. Keep a repeat history per player and choose independent takes for doubled parts. Report missing coverage explicitly, including any pitch substitutions. Feed the same seeded plan to live playback and export. Start with a new acoustic study and a heavy coverage test alongside it. Fable’s source inventory determines where independent performances are possible. Keep the current app intact until a complete musical example is ready for Chris.

### Reproduce only when the source or performance changes

With Chrome and Playwright available, run `node dev/tools/sound_trace.cjs` after the build check. Supply `acoustic`, `heavy` or `control` to limit the run. The tool writes a fresh ignored folder. To check saved evidence without rendering, set INTERVAL_TRACE to that folder and run `node --test dev/tests/sound_trace.cjs`.

Local trace-IN48XY used Studio, seed 21 and the first section of each chart. The export adds a closing chord after the four bars. Including that ending, acoustic had 70 attacks, heavy had 139 (136 position recordings, 88 recorded mutes), and the old isolated strum had 273 generic attacks. The traced mix differed from the ordinary dithered WAV by −96.33, −96.32 and −96.33 dBFS respectively. The control reproduced the original Studio heavy level within 0.001 dB.

Each trace.json contains the actual triggered zones, frame times, processing settings, levels and hashes. The native WAV is the decoded shipped sample at its own rate. It is already MP3-derived. Source is its 48 kHz listening copy. Note isolates the triggered voice before subsequent strokes cut it off. Dry is the performed part. Electric also includes the engine send, pre-effects output, amp output and post-effects output. Guitar is the guitar bus before the rest of the band enters. Mix includes the entire export. Listening copies are level-matched within each case using ungated K-weighted energy. No external reference, lossless master or listening verdict is included.

## Chris’s mobile listening result · session-o8EIJq

**Hold both proposals.** Chris found most of the isolated guitar unlistenable. In 01 he described both takes as flimsy and barely recognizable as guitars. “Neither” means the pair drew a negative response without a preferred side. A letter records relative preference only. No take has listening approval. These are two comparisons against the same integration clips, so there is no direct Neon versus parked vote. The later Neon commit d8c84a9 was absent.

| Sound | Neon 25868f7 vs integration | Parked 17a6247 vs integration |
| --- | --- | --- |
| Studio heavy | 01 · Neither | 11 · Neither |
| Studio saved preset | 02 · Neither | 12 · Neither |
| Studio clean | 03 · B · Neon | 13 · B · Parked |
| Studio crunch | 04 · A · Integration | 14 · B · Integration |
| Standard heavy | 05 · Neither | 15 · Neither |
| Standard clean | 06 · A · Neon | 16 · A · Parked |
| Standard crunch | 07 · Neither | 17 · Neither |
| Modelled heavy | 08 · Neither | 18 · Neither |
| Modelled clean | 09 · B · Integration | 19 · B · Parked |
| Modelled crunch | 10 · A · Integration | 20 · B · Parked |

All 20 mobile WAVs matched the checksums recorded for the Drive uploads. Both halves matched the original PCM in key.json order. There were 30 distinct clips in the 40 positions. Both proposals lost to integration on Studio crunch and both were preferred to it on Studio and Standard clean. Heavy, Standard crunch and the saved preset drew no selection in either set.

### What the heavy test covered

The comparison script fixes the part to strum. In a disposable Chrome session I replayed its song setup through the integration arranger with the heavy voice and a finite ending. All 273 plucks lacked the fret field used to select position-specific chug samples. None reached the 0.7 mute threshold. There were no second guitar attacks. Changing only the part to chug produced 277 plucks, 272 with that field, 224 at or above that mute threshold and 136 on the second guitar. These counts describe the score, not what anyone heard.

Keep the failed strum as a reference. Before another tone comparison, isolate the same single note and chord at the dry input, after the amp and after the mix. Check attack, sustain, damping and pitch against the source recording. Include a separate muted riff to test the position recordings. A power chord alone would omit the third that distinguishes F from Fm in the original study.

If Play is grey in a preview, open the session’s listen.html in Chrome or Edge from File Explorer. Keep the WAVs beside it. To run the player over loopback, use `node dev/tools/rig-listen.mjs session-o8EIJq` and open the printed address. Only the player, its WAVs and answer key are available there. Stop it with Ctrl+C. If the files cannot load, the player also lets you select the WAVs locally.

Open [the local player](session-o8EIJq/listen.html) in a browser. The 40 WAVs, measurements and shuffled key stay in this checkout. To recreate a fresh session, run `node dev/tools/build_node.mjs check` and `node dev/tools/rig_compare.cjs` from integration with Chrome, Playwright and both proposal commits available. Open listen.html in the new directory printed by the tool. Each session has a new key.

Use `node dev/tools/rig_compare.cjs --neon-ref neon/preset-dsp --check` to check that the committed engine and room DSP merge cleanly in isolation. Drop `--check` to render. The tool resolves the revision once at startup. It does not read pending changes from the other worktrees.

## Listening pass

Start with Studio Heavy, then the saved preset. Each pair compares current integration with the selected proposal. Keep your output level fixed. A and B change places independently for each pair. Use the two buttons to hear the same passage, or the transport to replay a chord. Listen for the A falling to A♭ between F and Fm. Does the top note stay clear? Does the attack jump out? If the tail changes, note the time. Save your notes before revealing the key. The player keeps notes in memory until you close or reload the page.

## What changed before level matching

All values are differences in dB from local integration at bc21e71 plus the pending fixes. Positive means louder. These are stereo K-weighted mean square measurements of the entire WAV including the ending, without gating. They apply to this passage only.

| Guitar and path | Neon 25868f7 | Parked 17a6247 |
| --- | ---: | ---: |
| Standard clean | +1.36 | −3.79 |
| Standard crunch | +2.27 | −4.97 |
| Standard heavy | +5.51 | −6.90 |
| Studio clean | +1.20 | −3.83 |
| Studio crunch | +2.31 | −5.01 |
| Studio heavy | +5.95 | −6.87 |
| Studio saved preset | +2.61 | −2.06 |
| Modelled clean | +0.26 | −0.60 |
| Modelled crunch | +0.20 | +0.20 |
| Modelled heavy | +1.74 | −2.99 |

The largest original sample peak was 0.8593. Each comparison was attenuated to the quietest version of that case, then measured again to verify agreement within 0.05 dB. The saved preset uses the existing British Crunch settings with input 0.13 and a −7 dB middle EQ band. Its settings loaded in all three cases. Its rendered level changed in both proposals. Resolve compatibility for existing presets before adopting a new sound.

## Method and limits

The Jam WAV path played the same C–F–Fm–C chart at 120 bpm with seed 21, guitar alone, rock style and no room send. The factory rigs were Clean Studio Funk, British Crunch and Modern High-Gain Chug. Standard uses the slim RiffSmith capture. Studio uses the full capture with HD recordings. Modelled forces the in-engine GuitarBus with standard recordings. The two captures are riffsmith-clean.json and riffsmith-distorted.json. The comparison tool substitutes only the engine source, FX, rig bank and electric maps in disposable contexts. It keeps integration’s release queue, chart, style mapping and export code. It does not evaluate the synth, drums, bass or alternative catalog choices.

The complete path includes the recordings, engine, pre-effects, capture, cabinet and mix. An isolated post-stage or GuitarBus calibration does not establish its final level. The strongest mismatch here is with the captured heavy sound. Repeat with separate DI, capture and FX outputs to isolate the cause. No physical device or listener approval has been recorded.
