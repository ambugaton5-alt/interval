# The long way home

15 December 2026 · Interval Sessions 12 · [Research and next experiments](RESEARCH.md) · [Audio roadmap](../../project/AUDIO_REBUILD.md)

Play an ending once. Listen for it in the band several minutes later.

## Try it on the PC

From the checkout root, run `node dev/sound-lab/recognition/serve.mjs` and open http://127.0.0.1:4311/ in desktop Chrome on the same computer. The server is local. Ctrl+C stops it.

1. Choose **Seven eighths** or play a dry guitar line with **Listen to input**. Use headphones and monitor the guitar through your interface. Play at least five attacks, vary the pitch, then leave space. The browser plays the answer.
2. Once the answer is ready, choose **Use ending as theme**. This keeps one musical idea in the tab. **Remember phrase** separately lets the song finder recognise a longer phrase by name.
3. Compare **As written** and **With theme** in a piano ballad, dance groove, heavy breakdown or final cadence. Copper notes in the chart show the contribution from the remembered ending. The full trio plays all 88 bars. Starting a comparison closes live input. Keep the tab in the foreground.
4. To play live, keep or restart **Listen to input**. After two completed replies the band can use the older ending in the second bar of a later answer. An interruption earns no turn. Pitchless input leaves the harmony open. **Stop** closes the input, **Clear memory** clears both kinds of memory. Reloading or closing the tab also clears them.

There is no permanent player profile, raw recording, external service or training. This is an opt-in development rehearsal. Normal Jam, saved songs and the eight-piece recognition library are unchanged.

## Listen on a phone

*The Long Way Home* opens with the existing *Split Stone* take. The listener hears its direct guitar signal. Its final seven notes enter the theme book. The trio and studio arrangement share the decisions. The phone mix adds the original guitar voices and electric piano, with new rhythm guitar performances on the changed riffs. The piece reworks selected sections of [The Weight of Water](../living/README.md).

| Approximate time | Listen for |
| --- | --- |
| 0:00 | A guitar in 7/8 sets the idea. Listen to the closing leap and descent. |
| 0:22 | The piano stretches the line across two measures and answers with a fragment. |
| 0:39 | The bass takes the accents. The electric piano waits for gaps. |
| 1:05 | Guitar, bass and kick carry a seven-eighth cycle across four-beat bars. The snare and cymbal keep the metre clear. |
| 1:22 | The original twin-guitar passage takes over. The guest idea rests. |
| 2:05 | The piano reverses the direction of the intervals. |
| 2:22 | The breakdown keeps a few accents and leaves a longer release. |
| 2:39 | The inverted idea goes back to the low strings. |
| 3:05 | The pianist recalls the shape over the final changes, leading into C major. |

*Three Returns* is a shorter comparison. The guest plays once. Each pair keeps the underlying four bars, tempo and mix settings. The first pass uses the original parts and the second uses the theme. The examples run through the same studio room, so decays can cross the boundaries. A blinded experiment remains to be done.

| Passage | As written | With theme |
| --- | --- | --- |
| Piano | 0:05 | 0:13 |
| Dance | 0:22 | 0:30 |
| Breakdown | 0:39 | 0:47 |

The 320 kbps files measured −20.70 and −22.81 LUFS with respective true peaks of −2.63 and −2.66 dBTP. Both include credits. The high-gain tone and alternating palm mutes still need work.

## Design and limits

[Memory](memory.mjs) uses IntervalBrain.themeMemory. At a completed release it takes up to eight recent pitches inside a measure. Three distinct attacks and two pitch classes are the minimum. It retains intervals, relative onset times, duration and force. A path through the local chords balances contour, register, range and chord membership. Secondary colours are available on weak positions. Bass and kick share the low figure. The heavy section interprets the cycle on a separate four-beat clock.

[Scenes](scenes.mjs) adapt the original [form](../living/form.mjs), piano and two rhythm-section scores into 22 four-bar passages. Seven windows invite a return. The composer decides where and which instrument leads. The guest changes what happens there. The trio makes each decision as the window approaches. [The studio adapter](band.mjs) maps the same choices onto the guitar hands. The immediate live answers have a separate short-turn rule. There is no continuous microphone tracking during the 88-bar playback.

[Tests](memory.test.mjs) hold recent material constant and change the earlier ending, check the identical intervening score and protect the drum hands. They also cover a late observation, space occupied by another player, memory eviction, changed tempo and key, unpitched calls, multiple styles and pitches from all five local takes. The Chrome check uses a generated MediaStream in a disposable profile. Real hardware latency, different musicians playing a similar idea, perceived recognisability and autonomous placement of returns remain open.

## Reproduce

Run at the repository root. The browser rehearsal uses shipped instrument banks. The optional examples and the studio command need the local [Sessions 11 calls](../recognition/README.md), [Sessions 10 guitar stems](../living/README.md), approved studio banks and room, FFmpeg, Chrome and Playwright. No command fetches sources. Generated masters, mixes and reports stay under ignored dev/sound-lab/out/returns/.

```sh
node --test "dev/sound-lab/returns/*.test.mjs" "dev/sound-lab/recognition/*.test.mjs"
node dev/sound-lab/recognition/browser.mjs
node dev/sound-lab/returns/studio.mjs
```

## Credits

Existing [guitar, piano, drum, bass and room sources](../recognition/README.md#credits) plus [jRhodes3d by Jeff Learman](https://github.com/sfzinstruments/jlearman.jRhodes3d) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Samples were selected, trimmed, retuned, damped, sequenced and mixed with shaped attacks and a filtered room. See [the full embedded credit text](print.mjs). All themes and arrangements are Interval originals.
