# 19.8 · Keys

Owner chose the separate hands in B for both styles. The funk still sounded out of time and the Rhodes sounded mechanical. Keep the bass and drums of 19.6, keep the two hands and change what each finger does. [Research and listening notes](RESEARCH.md).

**Crosswalk · Funk** · 101 bpm · 44 s

Listen for the short piano answers to the bass in the first four bars. Fourteen attacks in B fell on sixteenths away from the kick. Here all 91 written attacks land within 12 ms of a kick. The right hand can sit out a bass accent, take the next one or close a chord with the left.

**Window Seat · Rhodes** · 86 bpm · 40 s

Hear the hands arrive separately at about 0:06 and 0:12. Follow the A–A♭–G over the changes around 0:17. One finger now stays down through 12 chord changes, including half-bar changes. The longest break between held keys is 177 ms. The last chord rolls gently into place with a stronger third. Listen for whether the lower hand still sounds too regular on the faster changes.

## In Jam

Choose **Two-Chord Dorian Funk** or **Velvet Neo-Soul Pocket** in Track, then choose **Responsive** in Band response with Balanced space and Medium variation. These built-in songs exercise the same pianist on different charts from the two listening takes. Leave their normal energy curves on. Both curves previously triggered fills that disabled the trio for the entire performance. A cue from the automatic conductor can now ask the trio to play its own fill. Written beats, directed fills and special figures retain their arrangements. No new mode, change of default, guitar part or saved setting.

Use Repeat off for comparison with a full song export. The phone-sized Chrome check selects each track, plays and stops it, then downloads MIDI and compares every keyboard note, tick, velocity and release. All 128 funk and 114 neo-soul events matched including the ending. The listening charts also ran through Play and Stop with the same plans as the two captures.

## Recordings

The MP3s are from the live Jam output with constant gain to about −21 LUFS and source credits. The two takes retain the recorded instruments, mix and all 540 bass and drum events across the two performances. The numbers below compare each monitor with its Studio WAV before level matching.

| Take | Plan | Events | Unchanged bass and drums | Jam / WAV LUFS | MP3 true peak |
| --- | --- | ---: | ---: | ---: | ---: |
| Crosswalk | 79f10616 | 526 | 344 | −20.266 / −20.266 | −4.20 dBTP |
| Window Seat | d70982ec | 316 | 196 | −20.921 / −20.921 | −5.52 dBTP |

Earlier attempts had isolated zero blocks in the live monitor despite complete frame counts. The capture now rejects these in the two continuous trios. Both retained takes passed. The cause of intermittent dropouts remains open. These checks do not measure output from a physical phone.

Run against a generated checkout with Chrome, Playwright and FFmpeg. Use disposable profiles and capture each live take separately.

```sh
node dev/sound-lab/section/check.mjs
node dev/sound-lab/section/dynamics.mjs
node dev/sound-lab/section/app.cjs
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 jam
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 jam
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 first --touch
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 first --touch
node dev/sound-lab/section/attacks.cjs . touch
node dev/sound-lab/section/continuity.mjs --touch
node dev/sound-lab/relay/compare.mjs touch-funk-responsive-keep touch-neosoul-responsive-window
node dev/sound-lab/relay/phone.mjs --touch
```

# 19.7 · Keys · historical

Owner heard better continuity in 19.6 and mechanical playing on both keyboards. This pass keeps the charts, tempo, recorded instruments, mix and complete rhythm parts in place. [Performance notes and sources](RESEARCH.md).

## Listening

**Keys · A and B** plays the same opening four bars twice per style. Each excerpt comes from Jam with constant gain for −21 LUFS and short fades at the cuts. These are two new readings. The 19.6 takes are retained separately for engineering checks.

| Time | Music | Hands |
| --- | --- | --- |
| 0:00 | Crosswalk · funk | A · close attacks |
| 0:10 | Crosswalk · funk | B · separated hands |
| 0:20 | Window Seat · neo-soul | A · close attacks |
| 0:32 | Window Seat · neo-soul | B · separated hands |

The full recordings play B. In **Crosswalk · Piano**, follow the upper line A–A♯–A–G♯–G at the start, then listen to how the third moves from B to B♭ at 0:21. In **Window Seat · Rhodes**, hear the two hands catching up to one another around 0:06 and 0:12. At about 0:17 the A–A♭–G line comes forward over a sustained C through Fmaj9 and Fm6.

**In Jam** choose Responsive, Balanced space, Medium variation and Natural feel. Use finger bass and Comp on acoustic piano or electric piano. The current trial is B. A is an archived listening comparison. No new menu, saved preference or default change. The guide and Trade retain their existing parts.

## Performance checks

| B · Jam monitor | Plan | All events | Unchanged bass and drum events | Jam / WAV LUFS | Phone true peak |
| --- | --- | ---: | ---: | --- | ---: |
| Crosswalk | ba515e1a | 530 | 344 | −20.260 / −20.261 | −4.29 dBTP |
| Window Seat | 92672bae | 328 | 196 | −20.604 / −20.605 | −4.04 dBTP |

A and B keep the same note counts for each take. The new voice leading in both avoids leaning on the same high note across several changes. The strongest finger moved below the top on five chord attacks in each chart. On the two B takes at least one key arrived within 21 ms on all 33 changes. The longest gaps between held notes were 349 ms and 212 ms. These checks describe playing decisions. Only listening can settle the preferred touch.

Run against a generated checkout with local Chrome, Playwright and FFmpeg. Use disposable profiles. First captures Jam before loading the Studio export, then verifies both outputs against the same events. Jam mode drives the actual Play and Stop controls.

```sh
node dev/sound-lab/section/check.mjs
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 jam
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 jam
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 first --hands
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 first --hands
node dev/sound-lab/section/continuity.mjs --hands
node dev/sound-lab/relay/compare.mjs hands-funk-responsive-keep hands-neosoul-responsive-window
node dev/sound-lab/relay/phone.mjs --phrasing
```

The last command also prints the comparison if both archived A monitors exist. Capture flag `--phrasing` belongs to A, build 5c31d7889e7c, with plans 3726c07c and 74aa2313. Keep those files separate from B. The earlier commands below apply to the corresponding historical sources.

# 19.6 · Together · historical

[Research and performance decisions](RESEARCH.md) · [Earlier trio reference](../relay/README.md)

Owner hears the backing in both styles as disjointed. This replaces the earlier decision to preserve the funk rhythm. Both takes come from the Jam monitor. Use headphones or a phone. There is no guitar in either arrangement.

- **Crosswalk · Funk** starts at 101 bpm in D. Follow the kick and bass on one, the and of two and the and of three. The piano plays the chord with the downbeat and answers the last accent. Does the same pulse carry across the bars with two changes?
- **Window Seat · Neo-Soul** starts at 86 bpm in C. At about 0:17, follow the electric piano from Fmaj9 to Fm6 and then C/E. Listen for a note staying put while the third moves down. The rhythm section has fewer accents and a softer rim stroke.

Start with Crosswalk as the closest test of the problem on the same chart. The regularity of the figure and the length of the chords are still listening decisions. Owner can keep either approach, mix them or reject both.

## Try it in Jam

Choose a 4/4 funk or neo-soul chart with finger bass, drums and Comp on piano or electric piano. In Band response select Responsive with Balanced space and Medium variation. Use Natural feel. Steady also uses the shared figure without the extra piano replies. The ordinary chart, the written guide and Trade retain their players. No new control, microphone or saved song is needed.

`music-brain.js` gives the three players a shared accent pattern. The first bass note follows the written change, including slash basses. The pianist can sustain a common tone, then answers with the top of the chord. The arranger in `dev/src/page/band/03-arranger.js` uses the last grip for the ending with kick and closed hat. `dev/src/audio/band-engine.js` starts the electric piano’s stereo motion at the first note after a fresh start. The movement continues through rests, loops and live edits.

## What changed in the captures

| Jam take | Longest gap between held keyboard notes | Changes with keys within 21 ms | Kicks with a bass attack within 15 ms |
| --- | ---: | ---: | ---: |
| Crosswalk · previous Medium | 2,724 ms | 12/18 | 44/47 |
| Crosswalk · 19.6 | 105 ms | 18/18 | 46/46 |
| Window Seat · 19.5 | 1,232 ms | 15/15 | 19/23 |
| Window Seat · 19.6 | 54 ms | 15/15 | 24/24 |

These measurements use key-down and key-up events over the written bars. Sample decay and room sound can continue after a key comes up. The thresholds check these particular arrangements. They do not grade musical feel.

| 48 kHz recording | Plan | Events | Jam / WAV LUFS | L / R difference relative to WAV | MP3 peak |
| --- | --- | ---: | --- | --- | ---: |
| Crosswalk · Funk | 00e46e82 | 550 | −20.013 / −20.013 | −65.21 / −66.11 dB | −4.33 dBTP |
| Window Seat · Neo-Soul | cd6a8e79 | 318 | −19.914 / −19.914 | −62.28 / −63.20 dB | −5.87 dBTP |

The original 19.6 electric piano pass had errors of −14.43 and −10.79 dB despite matching all 318 events. With the tremolo aligned, two cold starts each measured below −49 dB on both channels. Differences can vary with buffer timing. The files use a constant gain targeting −21 LUFS for phone listening. No edits to individual notes, beats or sections were made after capture.

## Reproduce

Use a generated checkout, disposable Chrome profiles, Playwright and FFmpeg. Jam mode verifies the real controls and transport. The monitor capture uses the same plan and checks each scheduled event against the Studio render. In the final electric piano pass Jam plays before the offline renderer loads its banks. The older Crosswalk monitor used the reverse order. All recordings stay in ignored local output. Only the two finished, credited MP3s go to Owner’s private Drive.

```sh
node dev/sound-lab/section/check.mjs
node dev/sound-lab/section/stereo.mjs
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 jam
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 jam
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 live --together
node dev/sound-lab/relay/capture.cjs . neosoul responsive window 16 first --together
node dev/sound-lab/section/continuity.mjs
node dev/sound-lab/relay/compare.mjs together-funk-responsive-keep together-neosoul-responsive-window
node dev/sound-lab/relay/phone.mjs --together
```

Use `continuity.mjs --history` only with the two archived event files available. The 19.5 commands and hash values below document the old build.

# 19.5 · Window Seat · historical

[Research and performance decisions](RESEARCH.md) · [Earlier trio reference](../relay/README.md)

## Earlier Jam settings

Choose a 4/4 neo-soul or funk song with piano or electric piano on Comp, finger bass and drums. Open Band response and choose Responsive. Use Balanced space and Medium variation for the funk reference. High variation brings the new piano response into the first pass. The default programme, historical rehearsals, the written guide and Trade retain their own players. No microphone is used. No change to a saved song is required.

**Window Seat** is a new twelve-bar study in C at 86 bpm. Play it with the same rhythm and harmony on both keyboards. In bars 7 and 8 a pianist can hold C across Fmaj9 and Fm6 while moving the third down a semitone. A jump into bar 8 must sound C afresh.

| 1–4 | 5–8 | 9–12 |
| --- | --- | --- |
| Cmaj9 | Cmaj9 | C/E |
| Em7 → A7 | C7 | Em7 → A7 |
| Dm9 | Fmaj9 | Dm9 → G13 |
| G13 | Fm6 | Cmaj9 |

**Crosswalk** keeps the 101 bpm funk backing. Across the High variation and Medium takes, all 293 drum and 182 bass events were identical. The piano changes from 162 to 184 events including releases. The Medium opening also matches all 637 events of the 19.4 reference. There is no guitar on the chart or its final hit in any of these trials.

## Implementation

The authored player lives in `music-brain.js`. The existing Jam response controls and Studio export use the same arranger. The new search scores hand spacing and motion over the full progression, retaining at most ten candidates per chord. Loop playback includes the last-to-first change. New phrases can split the hand attacks, hold a common tone or make room for the next bass entry. Ties end before the next section, gap or seek. Charts longer than 256 segments and unsupported setups fall back to existing behaviour. The chart in `session.cjs` is a disposable proof, never a lookup table for the player.

Use the actual shared build with local Playwright, Chrome and FFmpeg. The capture utility takes a checkout or a disposable build directory as its first argument. In Jam mode it presses the real response controls. A successful check requires a matching transport plan and working Stop. It uses no player storage or live input.

```sh
node dev/sound-lab/section/check.mjs
node --test dev/tests/brain_response.mjs dev/tests/brain_electric.mjs dev/tests/jam_response.mjs
node dev/sound-lab/relay/capture.cjs . neosoul responsive window,close 16 jam
node dev/sound-lab/relay/capture.cjs . funk responsive steps,keep 16 jam
node dev/sound-lab/relay/capture.cjs . neosoul responsive window,close 16 live --verify
node dev/sound-lab/relay/capture.cjs . funk responsive steps 16 live --verify
node dev/sound-lab/relay/capture.cjs . funk responsive keep 16 live
node dev/sound-lab/relay/compare.mjs final-neosoul-responsive-window final-neosoul-responsive-close final-funk-responsive-steps funk-responsive-keep
node dev/sound-lab/relay/phone.mjs --section
```

## Listening evidence

The three private prints are from the Jam output gate. The first monitor trials loaded the new player into a disposable browser. The same source then landed in the app. Removing the trial loader and using the integrated Jam controls reproduced every listed plan hash. The two keyboard arrangements match event for event. Each phone master uses a constant gain for a target of −21 LUFS.

| Take | Plan | Events | Monitor / WAV LUFS | MP3 true peak |
| --- | --- | ---: | --- | ---: |
| Window Seat · Electric Piano | d047ac2c | 321 | −20.276 / −20.279 | −3.48 dBTP |
| Window Seat · Piano | d047ac2c | 321 | −21.677 / −21.678 | −1.92 dBTP |
| Crosswalk · Funk Reprise | 22d8c63a | 659 | −20.864 / −20.864 | −2.66 dBTP |

The electric piano’s channel correlations were .981 and .957. Its waveforms still differ between passes despite close loudness. The other two prints measured above .9999 on both channels. Compare the electric piano’s moving stereo sound on a phone and headphones before settling a preferred sound. Do not infer sound approval from the numbers.
