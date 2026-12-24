# Sessions 03 · Second Wind

Open **dev/sound-lab/out/03/Interval-Second-Wind.html** in Chrome after downloading or building. The file plays offline. Start the song or pick a section, tap a chord and press Play. The full song stops after 48 bars unless Repeat is on. A section always loops. A change of tempo, section or starting bar lands on the next downbeat. Stop clears the queued change and the players’ take histories.

- **Play guitar.** Mute Guitar. The bass starts alone. Enter near the end of bar 3 or answer the bass on beat four of bar 5. During bars 29–30 the drums rest while G, C and E ring over the change from Cmaj7 to Am7.
- **Change the ending.** Choose **Loop bars 43–46**. Switch Em7/G to Em7/B before bar 44. The same guitar shape now sits over A–A♯–B in place of A–F♯–G. Once bar 44 starts, its landing stays paired with its pickup. The new choice takes effect on the next visit. This is a prepared two-way edit.
- **Use a recording.** The stereo 24-bit WAV and 256 kbps MP3 last 1 minute 55.2 seconds. Play-Along leaves out the guitar at the same mix setting. G-then-B plays bars 43–46 twice, with a short gap. No microphone, account or app settings are involved.

## How it works

[Score](score.mjs) supplies seven sections with two written performances. [Electric](strings.mjs) specifies fretting, direction, stroke depth, time between string contacts and individual gates. [Preparation](build.mjs) uses the checkout’s original decoder on a loopback allowlist. Four event lists share one recorded bank. The [clock](../live/clock.mjs) converts strokes to frames for each bar at its actual tempo. It orders bass and drums between strings when needed. It keeps the previous take by musical ID, so a loop can vary independently of how many times a pitch occurs. The second pass can change the notes, the third returns to the first score with continuing take history.

The [graph](../live/graph.mjs) routes the dry guitar into the bundled clean capture, high pass and stereo room. Gain and mute follow the capture. The click stays out of prints. The [package](package.mjs) embeds credits, software notices, samples, impulse and amp. Read [the recording and technology review](RESEARCH.md) for sources, rights, alternatives and the bounded bass proposal.

## Reproduce locally

Use Node, local Chrome and Playwright as in [Sessions 01](../README.md). Run at the checkout root. The scripts work only on disposable profiles. Keep outputs in ignored out/03. The matching source recordings are already cached privately in out/03/darkblack. The normal source check is offline and requires this cache and karoryfer-tree.json. For an authorized fresh setup only, save the [pinned index](https://api.github.com/repos/sfzinstruments/karoryfer.black-and-blue-basses/git/trees/6e7d674cdb41be7a54dbccb15472401ad01099b9?recursive=1) there and run `node dev/sound-lab/song/sources.mjs --fetch` once. Neither the app nor the private HTML fetches from GitHub.

```text
node dev/tools/build_node.mjs check
node --test dev/sound-lab/*.test.mjs dev/sound-lab/live/*.test.mjs dev/sound-lab/song/*.test.mjs
node dev/sound-lab/song/sources.mjs
node dev/sound-lab/live/prepare.mjs --song
node dev/sound-lab/song/sweep.mjs
node dev/sound-lab/song/bounce.mjs
node dev/sound-lab/song/check.mjs
node dev/sound-lab/song/practice.mjs
```

For optional phone encoding, in out/03 run the following command for each basename Interval-Second-Wind, Interval-Second-Wind-Play-Along and Interval-Second-Wind-G-then-B, replacing NAME. FFmpeg leaves an existing MP3 alone. Validate fresh files from the checkout root.

```text
ffmpeg -v error -nostdin -n -i NAME.wav -map_metadata -1 -codec:a libmp3lame -b:a 256k -metadata artist=Interval -metadata album=Sessions-03 NAME.mp3
node dev/sound-lab/live/phone.mjs --song
node dev/sound-lab/live/phone.mjs --song --duo
node dev/sound-lab/live/phone.mjs --song --turn
```

## Evidence · 14 December 2026

| Test | Local result |
| --- | --- |
| Recordings and attacks | 149 bass recordings, 52 stereo kit recordings and 56 guitar recordings. First pass 269 bass (19 ghosts, 142 staccatos, 108 regular notes, with 56 recorded lifts), 615 drums and 431 string contacts. Second pass 271, 615 and 451. |
| Clock | 44.1 and 48 kHz, 76–124 bpm, eight passes at 100, one at every other integer tempo. 147,456 contacts. All IDs present, zero pool overflows, at most one frame from ideal due time. |
| Guitar | Exact position and technique checked for both passes, plus position checks one and two frets up. Transposition is a compiler test. The player is in E. |
| Packaged player | Disposable muted Chrome 158. Touch emulation 390 × 844 with NAM, forced fallback 320 × 650, desktop 1280 × 880. Cancel, jump, section loop, bass edit, click, faders, zero, Stop, restart and finite ending passed. |
| Master | 48 kHz, −21.00 LUFS, −2.64 dBTP, −0.040 LU folded to mono. Maximum section-to-section change 2.67 LU. Maximum difference between the packaged offline graph and WAV 0.000000239. All 15 nonempty combinations of three players and click in bars 21–24 below −3.25 dBTP. |
| Phone | Decoded MP3 peaks −2.69 dBTP full, −2.69 play-along and −3.47 G-then-B. Both channels of each file correlated above 0.9998 with its WAV. First material change between the two turnarounds at frame 223,604 of the four-bar region. |

The files darkblack/manifest.json, sources.json, trace.json, sweep.json, results.json, practice.json, browser.json and phone*.json in out/03 contain the input and output hashes, note trace, levels and checks. For 02 a separate disposable rebuild passed its player checks. Its WAV differed from the archived one in 98 channel samples by a single 16-bit step. The original files are unchanged.

All bass ghosts use recorded soft taps, trimmed to fit the next attack. The recorded staccatos are also gated to the written part. The scale notes have alternate attacks, the plain and palm notes still have one each per position. No dead scratches, recorded slides, bank switching, arbitrary chord editing, production integration or physical handset test. A headset or player verdict is still open.
