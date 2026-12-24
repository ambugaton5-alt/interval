# Sessions 02 · Pocket in E

Open `dev/sound-lab/out/02/Interval-Pocket.html` locally in Chrome. Play the 16 bars or loop any four. The first phrase leaves beat four for a reply. The drummer switches to side stick for the middle and leads a fill back to the opening. Tempo runs from 76 to 124 bpm. Changes take effect on the next bar. Changing region jumps to its first bar. Stop clears the take counters and pending edits.

For a phone, the 224 kbps MP3 and stereo 48 kHz WAV both end on the next low E after the G–F♯ pickup. The player loops into the next phrase instead. Download the HTML to run it. A document preview can only display its contents. The player makes no network requests and uses no saved songs or settings.

## Reproduce from the checkout root

Use the same Node, Chrome and Playwright environment as [Sessions 01](../README.md). Only the optional MP3 step uses FFmpeg. Output, captures and diagnostics stay under the ignored `dev/sound-lab/out/02/` directory.

```text
node dev/tools/build_node.mjs check
node --test dev/sound-lab/*.test.mjs dev/sound-lab/live/*.test.mjs
node dev/sound-lab/live/prepare.mjs
node dev/sound-lab/live/sweep.mjs
node dev/sound-lab/live/bounce.mjs
node dev/sound-lab/live/check.mjs
```

To create a fresh phone file when the MP3 path is empty, run the following in the same checkout.

```text
ffmpeg -v error -nostdin -n -i dev/sound-lab/out/02/Interval-Pocket.wav -codec:a libmp3lame -b:a 224k -metadata artist=Interval -metadata album=Sessions-02 dev/sound-lab/out/02/Interval-Pocket.mp3
node dev/sound-lab/live/phone.mjs
```

## What is playing

- [Score](pocket.mjs) · 64 quarter notes, 100 bpm, 38.4 s. The 100 bass touches include 12 ghosts. There are 232 hits on the stereo kit. The arrangement is specific to this study.
- [Preparation](bank.mjs) · decode through the shipped loader in disposable Chrome on a loopback allowlist. Keep the exact pitch and dynamic layer. Retain four milliseconds before measured bass contact when available, trim at most fourteen, and keep a short fade before contact. The 56 bass recordings form 22 groups. [Drums](kit.mjs) use 38 recorded takes. 216 hits have at least one other suitable resident take in their lane. Preserve the chosen side and articulation. Adjust level for the recorded touch.
- [Clock](clock.mjs) · convert beats to frames with a fractional bar origin. Only the latest valid revision is pending. Each player advances its own counters. Bass plucks, short punches, close transitions and held releases have different damping. Ghost notes retain the pluck and lose high frequencies early. They come from soft finger recordings. The 48 slots are fixed. Exhaustion increments an error counter. The player does not stream or switch banks.
- [Mix](graph.mjs) · upper-band bass drive, separate kit dynamics and a high-passed stereo send to the Dixon room. Faders follow each instrument’s processing. The click reaches only the monitor. The [worklet](processor.js) and the larger local JS fallback use the same clock. The standalone graph runs at 48 kHz. Fallback is a compatibility path and requires a browser that still provides ScriptProcessor.
- [Print](bounce.mjs) · run the packaged worklet in an offline context, determine a single trim on the first 16 bars, resolve the pickup, then dither once to 16-bit PCM. [Check](check.mjs) renders the printed bars through the final package and compares each sample with the decoded WAV. [Phone](phone.mjs) adds ID3 credits and checks that Chrome decodes both MP3 channels at the same length as the WAV.

## Local run · 14 December 2026

Chrome 158, desktop Windows. The live file ran offline with touch emulation at 390 × 844 and the fallback forced at 320 × 650. Both played, changed tempo and section, muted and restored the instruments, played the isolated click, went silent at zero master volume, stopped with an edit pending and restarted. The desktop offline render matched the first 16 WAV bars within 0.00004549 per sample. Monitor gains 0, 0.4 and 0.8 preserved the expected scaled signal. Chrome was muted for browser tests. Excerpts were reviewed separately in the audio tool.

| Output | Integrated LUFS | True peak dBTP |
| --- | ---: | ---: |
| Bass with room | −23.98 | −11.43 |
| Drums with room | −22.83 | −4.49 |
| Both with monitor click | −20.99 | −2.02 |
| Finished WAV, 39.9 s | −21.02 | −2.19 |
| Decoded MP3, 39.9 s | −21.20 | −2.41 |

The WAV loses 0.032 LU folded to mono. The [sweep](sweep.mjs) played all 49 integer tempos at 44.1 and 48 kHz in the core, eight passes at 100 and one elsewhere. Every attack fired with zero slot overflows. Its dry component peak bound of 0.697 excludes room and master gain. This is separate from finished-file true peak. Synthetic fixtures cover eight returns in 7/8 at both rates with identical samples for 64, 128, 512 and irregular block lengths.

Inspect `sources.json` for input hashes, `results.json` for stage levels and hashes, `sweep.json` for rate and tempo coverage, `browser.json` for the live and offline checks and `phone.json` for the encoded preview. A physical phone, long-running load, live chart edits, recorded bass transitions, Jam integration and musical approval remain open. See [the rebuild roadmap](../../project/AUDIO_REBUILD.md).

## Recordings

[Black And Blue Basses](../../../inst/bass-hd.json), darkblack finger bass by Karoryfer Samples, CC0. [DRSKit](../../../kits/tight.json) by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close-mic mix for Interval. [Dixon Studio Theatre](../../../rooms/rooms.json) by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped stereo decay. The kit and room use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
