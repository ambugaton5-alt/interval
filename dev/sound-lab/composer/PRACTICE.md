# Practice loops · Phase 23.2

**Listening correction, 17 December.** Chris rejected the 23.1 dynamics and timing. The original WAVs, MP3s and guide remain in their original locations. Use the revised folder for the new performances. The guide's embedded links play 23.1. The descriptions below document the first study. See [the piano comparison](ELM.md) for changes, source paths and current listening criteria.

These four original accompaniments leave the melody to the player. Use [the phone guide](<../../../output/pdf/00 - Practice guide.pdf>) to open a track from the private Drive. Play once with A C D E G. On the next pass let the destination note change with each bar.

| Track | Sound and writing | One complete WAV | Phone MP3 |
| --- | --- | --- | --- |
| Linen · 80 | Electric piano with a falling bass, Fmaj9 Em7 Dm9 Cmaj9. A common note E changes from the major seventh to the root. | 32 bars · 96 s | 4:48 |
| Latch · 100 | A Dorian. Am7 for two bars and D9 for two. Muted three-string guitar, Meta upright and syncopated bass. G moves to F♯, C and E stay. | 32 bars · 76.8 s | 5:07 |
| Elm · 120 | Gm9 C13 Fmaj9 Dm7. Moonlight grand with upright bass in quarters, ride and pedal hat. D minor keeps the turnaround diatonic to F. | 32 bars · 64 s | 5:20 |
| Blue Stove · 96 | A shuffle. Four A7, two D7, two A7, E7 D7 A7 E7. Upright piano and finger bass. The last bar always turns back to the first. | 48 bars · 120 s | 6:00 |

The [guitar shape](https://www.fender.com/articles/scales/a-minor-pentatonic-guitar-scale) stays at fifth position. For other colours, compare [Dorian practice](https://pulse.berklee.edu/content/public/pub_unit_assets/lessons/lesson10_dorian/Improvisation_Dorian_Lesson.pdf), [major ii–V–I practice](https://members.learnjazzstandards.com/wp-content/uploads/2024/09/MasteringiiVIs-Handout.pdf) and [the blues form](https://pulse.berklee.edu/?id=4&lesson=7). The five notes are a starting point. C against the C♯ of A7 is a deliberate blues inflection.

## How much changes

[The generator](loops.mjs) keeps downbeat bass roots, chord lengths, kick positions and backbeats fixed. The pass number and seed change touch, releases, comping omissions and a few pickup notes. One player owns a short fill on bar eight or at the twelve-bar turnaround. Steady repeats the same pass. In the isolated Jam adapter, practice returns a disposable song and a plan function for the transport. Recreate the session for key, tempo or lineup changes. No installed catalogue item is replaced. The render harness uses a continuous chart with a preceding and following repeat. The Jam adapter itself has only run under tests.

[Loop assembly](loop-print.mjs) retains the 48 kHz stereo PCM. A complementary 80 ms blend of two equivalent tails finishes before the downbeat. The samples on both sides of each join are checked against the consecutive source frames after constant gain. Use the WAV in a gapless loop player. An app that restarts playback with a pause may still leave a gap. Each MP3 repeats a full variation cycle internally and fades only at the end. The MP3s are fixed performances. The generator can continue past those passes.

## Reproduce

From the root with the same setup as [the composition study](README.md), run these commands. Set PRINTS_23 to 1 to include rendered comparisons.

```sh
node dev/sound-lab/composition/render.mjs linen,latch,elm,stove player --composer
node --test dev/sound-lab/composer/loops.test.mjs
node dev/sound-lab/composer/loop-print.mjs --player
```

The guide generator practice.py.txt takes the four verified private MP3 URLs in track order. Check all eight links after regeneration. The audio lives under the ignored out/composer/practice directory. The original and revised takes were compared in excerpts. The final four prints matched 7,187 scheduled events. Decoded phone files measured −23.00 to −22.97 LUFS. At 12 kHz for the balance check, left/right difference stayed below 0.48 dB and mono loss below 0.21 dB. A one-earbud session on hardware and player preference remain open.
