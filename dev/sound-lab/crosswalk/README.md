# Crosswalk · Interval Sessions 19.2

One 16-bar progression in D, one tempo of 101 bpm, two ways to accompany it. The chord symbols stay fixed. Each player changes where they enter, how long they hold a note and when they leave the other player alone. [Open the three finished mixes on a phone](https://drive.google.com/drive/folders/1CS8S99VxL25vDn_5vhk2IesiMF2efx42).

| Listen | What to follow |
| --- | --- |
| [Neo-Soul](https://drive.google.com/file/d/1MtilyfWwKDbp7O-W28yYhU8N0H8I9qSG/view?usp=drivesdk) | The guitar comes in after the piano. Listen for the piano taking over around 0:09, then the guitar sliding into a reply around 0:14.2. At 0:19.6 the piano holds a high D through the change to minor. |
| [Funk](https://drive.google.com/file/d/1rAT78I2XFrUMNkxVntuTvWHx_LSookrT/view?usp=drivesdk) | The bass fifth sets up a kick. The guitar cuts around those two attacks, using short upstrokes and the sound of the hand brushing stopped strings. The kick leaves the split bars open for the chord on beat three. |
| [Two Guitars](https://drive.google.com/file/d/1wQhiAdhfYgerz27mABoj646GM86k43G9/view?usp=drivesdk) | The same guitar returns from bars 1–4 and 9–12. Neo-soul starts at 0:00.45 and 0:10.40. Funk starts at 0:20.36 and 0:30.32. The spaces are where the rest of the band plays. |

## Musical decisions

[The chart](chart.mjs) uses the app’s chord dictionary. F♯7 leads to Bm7 in bar 3. The guitarist can put A♯ and B a semitone apart on the same string. Bars 9–11 take the major third of G down through the minor third and on to the fifth of D. The piano also plays B–B♭–A while the bass lands on F♯ under the D chord.

[Music Brain](../../../music-brain.js) keeps several possible two- and three-note grips until it sees how the phrase ends. It rewards common tones and resolutions on the same string. Bass covers the low register. The funk hand needs adjacent strings for a clean sweep. The neo-soul player can skip a string and let the other fingers ring. The player tests check those two lines in twelve keys and recompute pitches from the actual contacts with the corpus theory reader.

[The trio](band.mjs) has written bass figures, piano replies and a dynamic arc. The foot follows the bassist’s placement and weight. The bassist can answer a displaced kick. [The guitar](performance.mjs) uses the resulting attacks to adjust its rhythm. A high piano line can take a whole turn. A single block chord can thin or delay the guitar. A foreground melody has priority. This is an authored study with rules for responding to the other musicians. It has no training step or rating requirement.

[The studio tone](tone.mjs) follows the touch of the whole hand into a continuous clean amp and cabinet. A low note reduces the extra upper harmonics. The funk attack is brighter and the neo-soul sustain warmer. The first print had too many high answers and repetitive accents. The revision opens up the piano turns, varies note lengths and moves the guitar around the bass. The exposed high replies still have a smooth, similar attack.

## Jam and Studio

The optional rehearsal runs through the existing [public API](../../src/page/band/06-public-api.js) and [arranger](../../src/page/band/03-arranger.js). Use a clean, undoubled, standard-tuned guitar with a strum or funk part, bass on, 4/4 and the neo-soul or funk style. Special figures, unsupported parts, stops and unsuitable chords retain the existing ensemble path. A practice gap, muted part or foreground window leaves room. The request lives on the rehearsal copy. No new player control, preference, catalogue entry or save format.

```js
// In a disposable Jam session with the band and style already set.
const spec = {preview:true, ensemble:{taste:true, foreground:[{b:8,d:2}]}};
await IntervalBand.playSong({...spec,song:chart});
// Inspect IntervalBand.brainTelemetry().ensemble.taste while playing.
IntervalBand.stop();
const wav = await IntervalBand.renderSong(chart,spec);
```

The example reserves two beats at the start of bar 3. Omit `foreground` to hear the guitar there. Set `ensemble: true` to compare with the existing ensemble. Normal playback needs no rehearsal request.

The **app** uses the actual Jam trio and converts the new guitar part into individual plucks and damps. A softer reattack approximates a slur. The **listening mixes** use the written Crosswalk trio, connected gestures, contact noise, sympathetic strings, the studio amp and room. The decision code is shared. The two signal paths still sound different.

## Reproduce and check

Run from the checkout root with the project’s Node, local sound banks and FFmpeg. The browser check uses Playwright and installed Chrome with muted audio, disposable profiles, worker disabled and loopback requests only.

```sh
node --test dev/sound-lab/crosswalk/*.test.mjs dev/tests/brain_electric.mjs
node dev/sound-lab/crosswalk/studio.mjs
node dev/sound-lab/crosswalk/route.cjs . --full
```

- Studio writes ignored WAVs, MP3s and decision logs to `dev/sound-lab/out/crosswalk/`. All three MP3s are within 0.001 LU of −20 LUFS integrated. True peaks are −3.89, −2.70 and −5.29 dBTP in table order. Mono level loss stays below 0.12 LU. The guitar comparison reuses the same pickup and amp outputs. These checks establish level and provenance. Chris’s listening decision is open.
- [The browser check](route.cjs) compares the scheduled events and Studio input against the plan, checks the stereo WAV, then verifies Stop and the original song. The full chart matched 1,064 neo-soul and 1,304 funk events. Each export had 2,077,184 stereo frames at 48 kHz. Omit `--full` for four bars. The test observes the queue and rendered file. It cannot establish live waveform or hardware latency.
- Music Brain loads on demand. The Node and Python page builders share a [decoder](../../src/page/grooves.js.txt) for repeated step patterns and runs of rests. [The integration tests](../../tests/brain_electric.mjs) compare the built page to all authored style data and event lists for 66 seeded factory tracks. Page size fell from 1,457,567 to 1,443,993 bytes. Chrome 158 on a 390 × 844 mobile profile measured 2,142,081 bytes on a cold Jam entry including the icon, 919 bytes below the current ceiling. This excludes MP3s and worker precaching. The Python browser harness was unavailable here.
- The original music uses the existing [guitar sources and articulation models](../silver-thread/README.md), RiffSmith Clean by Matt Hartman, Karoryfer Black And Blue Basses, DRSKit, Salamander Grand and Dixon Studio Theatre. Full credits and adaptation details are embedded in the MP3s. No P3 material or player recording. Only the three credited mixes went to the private phone folder.

## Before a player-facing release

1. Pass the same note identity and connected motion through Jam, the string display and export. Test a held string through a chord change, a cold seek, a tempo edit and Stop. A late release must leave the newer note alone.
2. Bring the trio responses and clean amp into the streaming path. Compare a fixed pickup through live and offline output at 44.1 and 48 kHz. Account for amp delay, release tails, level and CPU while the fretboard is active.
3. Try a different chart and an independent player. Listen for repeated high attacks, whether the bassist leaves the inversion clear and whether the keyboard still gets an answer when the player rests. Check headphones and a physical phone. Keep the current defaults until those decisions are made.
