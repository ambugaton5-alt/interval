# Four Chords in G · room for a strum

**13 December · BR10 and PR3 · score evidence only.** On bar 4, try a single D strum on beat two. Let it ring into the next bass note. Pick up Em on the first beat of bar 5 as the drums enter.

The stock piano holds D3 and plays three triads around that strum. Switching just its part from the eighth-note pulse to held chords removes all nine note attacks in that window. The piano holds F♯4, A4 and D5 instead. The guitar, bass and drums keep the same events. Turning off the second guitar reduces the overall density but leaves those nine attacks in place.

## First pass at 92 bpm

The [diagnostic](../../../tools/music_pilot.mjs) uses the working arranger with the original 36 bars, G major, 4/4, seed 21, no count-in or appended ending. The first column of results uses a flat energy curve as in [Claude’s audit](../claude-dec13-sound/README.md). The second sets the track’s verse–chorus curve explicitly, as [Jam does on Apply](../../../src/page/module/08-jam-boot.js). The two controls share the same chord marks.

| Guitar and piano | Flat | Verse–chorus | Attacks around bar 4, beat two |
| --- | ---: | ---: | ---: |
| Automatic double and pulse, as supplied | 59.3 | 60.4 | 9 |
| Automatic double and held chords | 38.4 | 39.3 | 0 |
| Single guitar and pulse | 46.5 | 46.7 | 9 |
| Single guitar and held chords | 25.6 | 25.6 | 0 |

The two averages count individual band notes per bar in MIDI 52–76, including every string of a strum. The last column counts all plucks, note-ons and drum hits within three quarters of a beat either side of the target, about 0.98 seconds total. Both curves give the same counts there. For the flat control, 334 non-bass attacks below MIDI 48 split into 193 on guitar, 103 on its double and 38 on piano.

## Reproduce

```text
node dev/tools/music_pilot.mjs --json
node --test dev/tests/music_pilot.mjs dev/tests/sound_audit.mjs
node dev/tests/music_pilot.mjs --browser
```

On the uncommitted working tree at `bc21e71`, the [audit session](../../../tools/sound_audit.mjs) input hash began `e241a596489a`. Two fresh runs agreed. The chart hash began `6599e7e26f63`. Full event, part and chart hashes are in the JSON output. The [tests](../../../tests/music_pilot.mjs) check that only the chosen parts change.

Eight fresh factory builds produced more than one seed. The pilot stores the seed-21 song via the in-memory band API, serializes its JSON and normalizes it in a fresh session. With the same curve restored, every event and chord mark matches. Seed 22 changes events under both curves.

**Browser save.** The last command uses Playwright and muted Chrome. It saves both arrangements through the band API, closes the tab and opens Jam again in the same disposable profile. Stored songs, seed, active verse–chorus curve, all events and chord marks survived without reapplying the curve. The two event hashes begin `012ba040beda` and `051fb5641107`. The test arranges the stored songs directly. Selection in the editor, playback overrides, older saves, migration, preview, Apply, Undo and WAV remain separate checks.

**First gesture matters.** A first run before any key or pointer action repeated across tabs but differed from the Node control. Its first event was a guitar pluck where the control began with bass. The [rhythm hook](../../../src/page/blocks/67-iv-rhythm-hook.js) starts loading the timing data on the first gesture. Triggering that load and waiting for it on both visits restored exact agreement with the two Node event lists. Keep that condition fixed before comparing the parts.

**Next listening question.** With the guitar double unchanged, which piano part makes it easier to come in on D and return to Em? Compare the same opening through the verse at matched level. No audio rendered, listening, play-along or catalogue change in this diagnostic.
