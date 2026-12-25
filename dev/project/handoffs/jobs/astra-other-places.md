# Other places · codex/other-places

In progress · Astra · K3. Reserved listen.js, hands.js and their tests in dev/render/face. Starting at 32a0b79 with living-ink f9af4c2 joined at 3406ea8.

## Finished

The ear was already finding every playable unison. The song page forwards just the lit place and supplies an empty list for the others. The lit place now carries its alternatives too. The old list remains available to the standalone neck. No edit to the stage or the tuner was needed.

Only one place lights. It gets a bold ring, and a name if it needs one. Fine double rings show the same pitch elsewhere, including open strings. They are smaller on blank frets so they clear the inlay dots. The caption and live region explain this once, the first time there is a choice after pressing Listen.

> The bold ring is my best guess. Double rings show the same pitch.

The hand still ranks places from the recent notes and the view. A press can guide the next attack without moving a held note. Small changes of pitch leave the choice alone. Repeated readings leave the ink in place. Release clears it. A change of instrument clears the old places. The tuner keeps its own open-string choice.

## Evidence

Read AGENTS.md, the shared handoff with `node dev/tools/handoff.mjs`, ONE-NECK, INK, SCENE and voices/VOICES. This job file holds the lane record within the requested paths.

Before the fix the new ear test failed with `a ringing note moved`, `74 !== 129`. The browser portion run separately on the old code found `[]` instead of `[20, 47, 74, 101]` behind C on B fret 1. The first visual pass found an unwanted fine circle inside the bold ring. I added a failing check for that outline and removed it.

From the repository root, start `node dev/render/face/serve.mjs 41762`. In a second shell, with PW pointing at Playwright and Chromium, I ran the following commands. The optional last argument saves the pictures locally.

```text
$ PORT=41762 node dev/render/face/tools/listen-hands.cjs /workspace/scratch/places
32 tunings × 3 capo settings, 3886 playable pitches, 2959 with a choice
Held C stays on B1 through a change of view, a press and a bend. The next C takes D10.
day-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
day-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
```

The pitch counts include repeated pitches across instruments and capo settings 0, 3 and 7. The expected frets come from each open pitch, the string start, capo and last fret. The browser clicked Listen and supplied decaying tones to the microphone input. It checked the handoff to the board, the caption, the live region, at least ten readings per note and a single update to the ink. It also fed the hands a tuner reading, low E and a pitch below the neck.

I planted these faults in temporary copies or intercepted browser responses. All six runs exited 1.

| Fault | Observed failure |
| --- | --- |
| Drop the supplied places | other places in ink |
| Use octave marks for unisons | other places in ink |
| Redraw on every reading | rewrote the same ink while the note rang, 10 !== 1 |
| Light every place | only the likely place should light, 5 !== 1 |
| Suppress the explanation | caption failed the likely or guess check |
| Forget a held note on a press | a ringing note moved, 74 !== 129 |

The existing ear suite also passed. Selected lines from its output follow.

```text
$ node dev/render/face/tools/more.cjs ears
96 notes at and under the lowest string of the 32 tunings: 0 lost or wrong
192 notes, each struck while the last still rings: 5 moments of a note nobody played
204 strings plucked once, then eight times in a second: 0 counted wrongly
playing along: 344160 notes on 32 tunings, up to 45 cents out, with and without a capo, none spoken of as a string; tuning: 28640 pitches up to 3.4 half steps out, 2640 of them too far from any string, 4218 pegs turned, 716 strings asked for; 15 s
open scales              344 of 344 lit where they were played
box in front             262 of 266 lit where they were played
box, nothing in front    179 of 266 lit where they were played; from the top note on, 168 of 180; with the first place pressed on the neck, 254 of 266
along one string         30 of 56 lit where they were played
chord in front           102 of 102 lit where they were played
chord, nothing in front  78 of 102 lit where they were played
9701955 checks, 0 failed
```

`node --check` on both modules and the test, and `git diff --check`, exited 0.

## Seen and still doubtful

I inspected the flat song page in Chromium, day and night at 1720 × 900 and 3440 × 1440. In Four Chords in G, C4 added a name on B fret 1, with alternatives on G5, D10, A15 and low E20. In the left-handed view the high open E was already labelled. Its other places were B5, G9, D14 and A19. The pictures stay outside the repository.

The light is an estimate. In particular the existing one-string trial got 30 of 56 likely places right. Overlapping sounds can still cause the detector to report a different note, as the five brief errors above show. Stability applies while the detector reports the same sustained note. A new pitch, attack or release can move the light. A tightly cropped view can put alternatives outside the visible frets. Listen leaves the view where the player set it.

No physical guitar, microphone, MIDI device, loudspeaker or screen reader was used. The browser input was synthetic. I checked the text sent to the live region. The traced graphics path, standalone neck, hosted copy and smaller displays were not visually checked. No deployment or integration into one-neck. The stage, spotlight and band lanes need no action.
