# Play with Tess

Open [Listen.html](Listen.html) in a browser for a portable comparison. The first two tracks are recordings of Interval playing in a disposable browser. [A](Tess-A.wav) and [B](Tess-B.wav) also play separately. The four shorter passages isolate speech. The device comparison uses a local English system voice if one is available. It reads only the words.

In Interval choose **Library → Lessons → Play with Tess → Hear Tess**. The voice menu changes the next reading. B is the trial default. No preference, assessment or attempt is saved. Use the unvoiced Play button for repetition and Stop to cut both music and speech. The inline stage is also in Reference and in sixteen related readings. The three pitched studies require a standard guitar without a capo. Keep time is available across instruments.

- **One finger** — Hear two grips. Probe individual strings. Remove the third, put it back, and move the idea to A or D. Common tones and Chord Ear continue the experiment.
- **Two strings** — Find a unison. Compare the usual five-fret difference with the four between G and B. Take it to Note Finder.
- **One note** — Hum a pitch through three changing chords, then supply it yourself. Target the Chord asks what stays.
- **Keep time** — Bring the click back after one or two bars without a moving visual cue. Compare the tap with the audio clock. This is a timing estimate, subject to device latency. Gap Click takes over.

## Reproduce locally

From the checkout root run `node dev/tools/serve.mjs 0`. Append `#/library?tab=lessons&tess=finger` to the printed loopback address. The other study keys are `match`, `anchor` and `time`.

The recorded words use [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) on CPU. Both are synthetic American English readings. Voice A uses af_heart at 0.994 speed. B uses 70% af_bella and 30% af_heart at 0.965. The short prompts, the pause for the player and the guitar are separate score events. No voice clone, microphone, external speech API, runtime model or account is needed.

1. For new takes use Python 3.12, kokoro-onnx 0.6.1 and imageio-ffmpeg 0.8.2 in a disposable environment. Set KOKORO_HOME to the directory containing kokoro-v1.0.onnx and voices-v1.0.bin from the [model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1). Keep the model outside the repository.
2. Run `python dev/project/handoffs/tess/render.py.txt`. The takes folder contains the human review copies, keyed by script and voice settings. For another version work on a clean copy and review the takes before packaging. The packager rejects multiple versions of a line.
3. Run `node dev/project/handoffs/tess/package.mjs` to copy the approved takes and transcript to inst/tess. Bump the manifest name in the packager and the player for a new edition. Speech uses the existing on-demand sample cache. No MP3 is fetched to browse.
4. Build with `node dev/tools/build_node.mjs build`. Check both builders and run `node --test dev/tests/tess.cjs` with Playwright on NODE_PATH and Chrome installed. Set IV_TESS_GPU=1 for full renderer checks. Set IV_SHOTS to an existing disposable folder for frames. To recapture both tracks, set IV_TESS_TAKES to a disposable path. The test connects only the page’s own two output buses to the capture worklet.
5. Run `python dev/project/handoffs/tess/audition.py.txt <capture-folder>` and `node dev/project/handoffs/tess/listen.mjs`. Listen.html embeds the WAVs, four short pairs, and the same local fonts.

Review remains open for a real phone, the feel of the silent count with physical speakers, and which voice works across a full practice session. Keep this audition material under dev/.
