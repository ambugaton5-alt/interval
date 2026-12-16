# Phase 19.4 · Piano trios

Chris rejected both 19.3 mixes, especially the neo-soul guitar, and liked the funk backing. Keep that distinction when moving the players into Jam. The earlier timing and export checks still stand. The earlier guitar parts have no listening approval.

| Listen | What changed |
| --- | --- |
| Funk - Trio | All 637 piano, bass and drum events from the Responsive take, 101 bpm. The guitar sits out through the final hit. |
| Neo-Soul - Piano Trio | Crosswalk in D at 82 bpm. The right hand carries a short melody and the bass lets the roots last. At 0:24 the pianist holds D across Gmaj7, Gm6 and D/F♯. The last chord fades without another crash. |
| Funk - Six Accents | The same funk trio with six short two-note chords on the inside strings. Listen at 0:01, 0:06 and 0:11. The pianist has every reply to themselves. |

Start with the trios so the player has room to play guitar. Six Accents is a separate option. The new neo-soul score is written specifically for this progression. These directions are open for review.

## Reproduce the trial

Use the private 19.3 page d31302e137ee or a build retaining its explicit rehearsal API. The disposable browser supplies `support.cjs` at the last ensemble pass. It operates on the performance before hashing, scheduling and rendering. The accompaniment is computed in Jam and the existing amp, kit, piano, bass and room do the playing. Removing the old guitar after choosing the piano voicings keeps the entire funk backing intact. There is no player profile, new preset or app default attached to this test.

```sh
node dev/sound-lab/relay/check.mjs
node dev/sound-lab/relay/capture.cjs . funk responsive trio,comp 16 live
node dev/sound-lab/relay/capture.cjs . neosoul responsive pocket 16 live
node dev/sound-lab/relay/capture.cjs . funk responsive trio,comp 16 jam
node dev/sound-lab/relay/capture.cjs . neosoul responsive pocket 16 jam
node dev/sound-lab/relay/check.mjs --prints
node dev/sound-lab/relay/phone.mjs --trios
```

The optional `--prints` check also needs the earlier 19.3 funk monitor report, `funk-responsive-band.json`, from the ignored relay output. It verifies the two new funk backings against that report event by event. The first synthetic check originally classified a split-bar downbeat under the previous chord through fractional rounding. Comparing in seconds at the boundary fixed the test. No note was changed.

Play and Stop on the Jam dock gave the same plans as playback and export. Funk trio 87ba9a71, piano trio 9428031c, Six Accents b2a8f46f. All three finished monitor prints are within 0.03 LU of −21 LUFS. Only the inaudible tail below −89 dBFS was trimmed. The 19.3 comparison instructions below are retained for reproduction.

# Phase 19.3 · Crosswalk in Jam

The listening copies come from Jam’s stereo output after the monitor gate. They use the [Crosswalk](../crosswalk/README.md) chart in D, 16 bars at 101 bpm with a written ending. The original 19.2 studio players and amp remain a separate reference.

## Listen on a phone

Open **Compare - Neo-Soul** or **Compare - Funk** in the private 19.3 folder. Each clip plays bars 3–6 from the same chart at the same measured loudness.

| Start | Take | Follow |
| --- | --- | --- |
| 0:00 | Current | The 19.2 clean guitar over the earlier backing. Listen to what keeps playing under its last note. |
| 0:10 | Steady | The new trio holds the groove and leaves the end of each phrase open. |
| 0:20 | Responsive | Same trio with the right hand of the piano answering after the guitar lifts. |

The initial recommendation of Responsive was withdrawn after Chris heard the parts. The funk backing is the reference for 19.4.

**Jam - Neo-Soul** and **Jam - Funk** play the full Responsive performances. Around 0:19 in neo-soul, listen for B falling through B♭ to A. D keeps ringing through Gmaj7 and Gm6. The bass finds F♯ under D. In funk the pianist releases and strikes D again. The short bass notes, quiet snare strokes and dead guitar brushes make the rests easier to hear.

**Pairs** gives the drummer and bassist the first ten seconds, then the guitar and piano the next ten. The same order starts in funk at 0:20. The other two faders are at zero so the players still make their decisions together.

## What reaches the app

The rehearsal is local and opt-in. The ordinary arrangement and saved charts keep their existing choices. After choosing the players in Jam, pass the same transient request to both public paths.

```js
const spec = { preview: true, ensemble: { taste: true, response: 'responsive' } };
await IntervalBand.playSong({ ...spec, song });
// After playback
const wav = await IntervalBand.renderSong(song, spec);
```

Use `'steady'` for space or omit `response` to keep the 19.2 guitar over the earlier backing. The new trio follows that guitar’s eligibility rules for 4/4 funk and neo-soul, standard tuning and a single clean guitar. Use finger bass and piano comp. A written beat, a different keyboard part, explicit phrase memory, directed fills or an unsupported setup keep the existing arrangement for those parts. The request never enters song JSON. The comparison chart explicitly chooses Natural to keep first-tap loading of the timing preferences from changing the comparison.

The keyboard shares the guitar's timing grid. On a reply the guitarist sees a reserved space, then the piano checks the actual release times and drops any colliding notes. Foreground activity leaves the turn to the player. The kick answers a bass fifth and the bassist can take the next accent from that kick. The two styles have different note lengths, snare placement, pickup density and treatment of held notes.

Three fixes also apply outside the trial. A cold Studio export waits for an in-flight HD instrument replacement inside the existing load deadline. A silent part stops feeding drum or guitar bleed into the room. An idle engine starts with the selected faders instead of fading in from its previous mix. Normal live startup still streams upgrades in the background. Only a Studio rehearsal with a response request waits for them on Play, within the existing cancellable wait. Missing HD recordings still leave the standard set available.

## Check the sound

Run from the checkout root with Node, Chrome and Playwright available. For a temporary, audible Jam window, run the first command with `--listen` at the end. Close that window to end the session. Otherwise all checks use muted disposable browser contexts. The Jam check opens a copy of Crosswalk in that temporary context, passes the rehearsal option at Play and checks the transport plan. It uses the real dock and tests Stop in headless mode.

```sh
node dev/sound-lab/relay/capture.cjs . neosoul responsive band 16 jam
node dev/sound-lab/relay/capture.cjs . funk responsive band 16 jam
node --test dev/tests/brain_response.mjs dev/tests/brain_electric.mjs dev/tests/jam_amp_start.mjs
node dev/sound-lab/relay/size.cjs .
```

The monitor probe runs the public export and playback paths in the same fresh session. It records only this browser’s song. An isolated AudioWorklet receives Jam's output and the test observes the actual export inputs. It matches every scheduled event to the plan at 48 kHz, strips the 256-frame WAV preroll and uses the engine’s frame clock to align the monitor. It rejects missing frames, bank changes at the first attack, incomplete amp or room routing and preview changes to the saved song. Raw audio and diagnostic data stay under ignored `dev/sound-lab/out/relay/`.

```sh
node dev/sound-lab/relay/capture.cjs . neosoul,funk responsive band 16 live --verify
node dev/sound-lab/relay/compare.mjs final-neosoul-responsive-band final-funk-responsive-band
node dev/sound-lab/relay/capture.cjs . neosoul,funk responsive band 4 first
node dev/sound-lab/relay/capture.cjs . neosoul responsive band 2 first --no-hd
node dev/sound-lab/relay/capture.cjs . neosoul responsive silent 2 live --verify
node dev/sound-lab/relay/capture.cjs . neosoul responsive harmony 6 live --plain
```

The first two checks compare export-first playback. The next two put Play first and simulate a failed piano upgrade. The last two check silence and isolate the guitar chorus in a private browser response. No rig file changes. Seed 19, Studio, DRS, finger bass, clean studio funk, piano, room 0.24 and monitor 0.8. The phone copies use constant gain per selection at −20 LUFS with short excerpt fades. They include source credits from `phone.mjs`.

| Responsive | Events | Live / WAV LUFS | Left / right waveform correlation |
| --- | ---: | ---: | ---: |
| Neo-soul | 599 | −18.103 / −18.105 | .9805 / .9944 |
| Funk | 961 | −19.044 / −19.050 | .9819 / .9954 |

These are 2,076,928 frames per channel in Chrome 158 on Windows. The two press orders checked 180 piano, 122 electric and 504 bass zones. With the HD piano deliberately unavailable, both paths used 66. The silent live peak stayed below 0.000001, the WAV within one 16-bit unit. With just the guitar chorus bypassed, the six-bar neo-soul piano and guitar check went from .9583 / .9761 to .99998 / .99823. Keep the moving chorus for the musical trial. An event match does not guarantee identical audio.

For new private listening copies, capture all modes and the two pairs first. The MP3 writer also needs the local FFmpeg executable. Preserve earlier takes before reusing the same output names.

```sh
node dev/sound-lab/relay/capture.cjs .
node dev/sound-lab/relay/capture.cjs . neosoul,funk responsive rhythm,harmony 6
node dev/sound-lab/relay/phone.mjs --compare
node dev/sound-lab/relay/phone.mjs --pairs
node dev/sound-lab/relay/phone.mjs
```

Next, compare the exposed clean releases on phone speakers and headphones with the earlier studio reference. Jam still approximates some connected guitar gestures with softer attacks. Physical device timing, Chris’s choice, wider styles and a permanent control remain open.
