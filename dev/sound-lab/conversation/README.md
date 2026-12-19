# In Conversation · Sessions 09E

Two people can play the right notes and still sound as if they never met. Change one release. Does the other player notice?

## The six performances

The questions are original, written phrases. The answers come out of the actual Partner planner. None of the answer notes were entered by hand. An original question can be edited in [takes.mjs](takes.mjs) and the whole exchange regenerated. The band reads the resulting foreground as part of the score. The first comparison deliberately holds that band fixed.

| Track | What to listen for |
| --- | --- |
| 01 · Leave the Light On | Funk. Clean guitar passes a figure to electric piano. The first answer starts at 4.53 seconds. At 14.23 the same four bars start again. This time the guitarist hangs on. The answer waits until 19.90, then fits a different ending over the changes. Same seed, kit, bass, call pitches, onsets, accents and mix controls. |
| 02 · Window Seat | Jazz waltz. Clean guitar opens. Alto comes in just before 0:03. Listen to how much of the rising gesture survives the trip from F major into D minor, and to the return through B-flat minor. |
| 03 · The Last Launch | Bossa nova. Electric piano asks, clean guitar replies. The second call hangs into the next turn. A quieter guitar line finds its way home around the flat II dominant. |
| 04 · After the Sign | Shuffle. The guitar revisits a blues call over the IV. Alto gets both a short answer and a longer one, with room left for the piano. |
| 05 · Violet Hour | Neo-soul. The alto hands over to **acoustic piano** at 0:05.64. Electric piano supports them. Around 0:50 listen to the grand answer after the rhythm section drops away. |
| 06 · Seven Steps Back | Progressive rock, 7/8. Electric piano groups the bar in 2 + 2 + 3. Listen for the lead guitar to carry a figure across the long group and for its late entrance at the end. |

These are listening trials. The waltz and bossa breathe well in short passages. The alto still sometimes sounds like separate sampled attacks. The rock example leans heavily on repetition. A convincing hour with a player, native extended-range tone and idiomatic fluency in every chart remain open.

## Research and the decisions it informed

- [Bass and drums](RHYTHM.md) covers walking, ghosting, fills, local timekeeping roles, regional patterns and where a displaced riff meets a straight cymbal pulse.
- [Fretted instruments](STRINGS.md) covers physical hand choices, harmonic colour, negative space, acoustic picking, coordinated heavy playing and the limits of the available sources.
- [Keys and synthesis](KEYS.md) separates hammer touch, tine attack, drawbar expression, accompaniment, pads and monophonic lead. Each of the three notes also considers how the ten regional charts depart from their underlying settings.
- [Improvisation and articulation](IMPROVISATION.md) relates the studies to this implementation, including alto and bowed voices. Some proposals in the research notes extend well beyond the code in this pass.

## What runs

Use a rehearsal explicitly. The public band API copies finite cue positions and durations, and optionally a MIDI pitch, into a transient symbol on a built song. Positions are in song beats after count-in. A custom array of observations, player identifiers or audio never needs to be stored. The same options pass through the regular Play and Studio paths.

```js
const ensemble = { memory: true, conversation: true,
  foreground: [{ b: 1.25, d: 1.5, midi: 67 }, { b: 4, d: 2, midi: 70 }] };
const song = IntervalBand.buildSong(chart, { ensemble });
const plan = IntervalBand.mods.arranger.arrange(song, { ending: true });
console.log(plan.brain.ensemble.conversation);
```

1. The arranger supplies chord segments whether the keys are playing or muted. The new layer reuses the pianist's chord connections with the actual bass and split changes. Each of the 57 settings has preferences for bass, upper attacks, timekeeping and release. These hand-tuned choices act on existing strokes. Many share conventions. They are hypotheses, with much less resolution than the underlying cultural traditions.
2. An actual kick close to a bass contact can reinforce it. A rapid secondary stroke, a ghost and a landing have different weights. Rakes use the first contact as their reference. Electronic patches, repeated EP roots, pads and organ expression have separate treatment. In a busy register, accompaniment recedes. A short paired key may lift early and an answering attack can come forward in a gap. No added timing noise, pedal rearrangement, arbitrary pitch changes or synthetic drum hits in the planner.
3. Construct IVPartner.Brain.Partner with the existing configuration plus `conversation: true, style: 'jazzwaltz'` for example. Supply `hear` with taps containing `beat, midi, vel, d`, where d is the observed length in local beats. A known release uses the original contact time even when the rhythm model rounds the beat. A chord can keep the floor through its longest voice. Missing lengths keep the inference path. This requires a source of note endings. Enabling the planner does not add a detector to an onset-only input.
4. On eligible answering turns the last connected two to five notes seed a melody. A small search fits their accents and intervals to the next changes, using register, leap cost, moving guide tones and a chord-tone landing. Other turns retain the previous vocabulary, development, inversion and recall. The performer applies instrument-specific articulation and bounds actual note times after swing, onset offsets and grace attacks. A whole occupied turn can be silent.
5. The offline studio follows the emitted pitches, register, onsets, touch and lengths. It uses selected slurs, position-aware guitar attacks, separate room, release and pedal handling. It does not synthesize every bend, scoop or ornament in the live voices. The funk studio kit adds an explicit closing pedal on the tag. The bass sound here is the licensed finger bank, including in charts that suggest upright. The sax is the local Weresax instrument. All six use existing licensed banks. The final files carry track-specific attribution.

## Checks on 14 December

- [Planner tests](../../tests/brain_conversation.mjs) exercise 66 charts, six band event roles, 12 personas, 20 solo voice entries, a late tap, a held chord, changed emphasis, changed harmony, no overlap and an empty answer. Default and memory-only rehearsals stay separate.
- [Matched calls](matrix.test.mjs) cross 57 settings and 20 solo entries. They use each style's first supported metre and its pulse rate. Moving the final release delayed all 1,140 replies. All 12,140 output notes across the paired runs fit their turn and register. This tests a specific four-note input. It cannot establish that all those players sound good.
- [Song tests](takes.test.mjs) check the musical comparison, response count, registers and overlap. The two funk backing hashes are both d9477030. Difference in answer onset is 1.132 seconds. Some planner responses happen to reuse a previous figure. The grid alone cannot grade that choice.
- The [browser route check](../brain/route.cjs) with `--return --conversation` sent 706 expected events to the 48 kHz export and checked the first 24 live events on a disposable profile. It caught the original public API dropping rehearsal cues. The fixed route rendered 2,971,008 stereo frames with peak 0.7241. This is a transport check using a written foreground. The six studio performances are separate.
- Each phone file is regenerated against its saved plan, SHA-256 checked before tagging and decoded before and after metadata-only remuxing. Integrated loudness spans −20.20 to −20.00 LUFS, with decoded true peaks below −3.3 dBTP. Excerpts were heard from each mix. Only finished, credited MP3s were copied to the existing private Sessions folder.

## Reproduce locally

From the checkout root with the existing local banks and FFMPEG configured, run the following commands. Private render output stays in the ignored dev/sound-lab/out/conversation directory.

```text
node --test dev/tests/brain_conversation.mjs dev/sound-lab/conversation/matrix.test.mjs dev/sound-lab/conversation/takes.test.mjs
node dev/sound-lab/conversation/studio.mjs 0 1 2 3 4 5
node dev/sound-lab/conversation/phone.mjs
node dev/sound-lab/brain/route.cjs <disposable-build> --return --conversation
```
