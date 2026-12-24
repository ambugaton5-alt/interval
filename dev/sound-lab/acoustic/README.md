# Halfway Home · Sessions 05

Private acoustic quartet study in C · 36 bars · 76 bpm · 1:53.68

Open `dev/sound-lab/out/05/Interval-Halfway-Home.html` in Chrome after downloading. It runs from a local file. Press Play, choose a chord to jump to it, or repeat a section. The four level controls cover nylon, steel, finger bass and drums. Click has a separate control. Tempo ranges from 68 to 104 bpm. [Writing and recording decisions](RESEARCH.md) include the reasons for changing the nylon sound.

## Hear the tune, then take it

- **Trade fours** plays bars 1–4. Listen for two short notes starting on the “and” of one. Reach up to D on the “and” of two, then let it fall to C. Take the next four bars over the accompaniment. The live tab stays visible. The Riff recording goes around twice at 68 bpm with just the guitars.
- **Loop turn** and **Solo steel** expose the move from F to Fm. A falls to A♭ on the third string while F, C and F continue. Choose **Keep F** to hear the major third in its place. The choice covers bars 10, 30 and 34. The player applies changes on a downbeat. The three-page print chart shows the original Fm setting.
- **Mute lead** gives the whole melody to the player. The Play-Along recording adds four side-stick taps before bar 1. The solo Steel recording plays the twelve-bar [acoustic study](../../project/research/study-1-acoustic.md) and resolves to C. In the interactive twelve-bar loop, the open G carries through the return to bar 1.

| Start | Bars | What to listen for |
| --- | --- | --- |
| 0:00 | 1–4 | Two guitars. The first line leaps to D, the third bar reshapes it over Am. |
| 0:13 | 5–8 | The steel part opens into strums. The melody stretches the quick start into a longer C. |
| 0:25 | 9–12 | The rhythm section clears out for F to Fm. The nylon waits until late in bar 10. |
| 0:38 | 13–20 | The bass gets the second half of bars 13, 15 and 17. Nylon answers in the gaps. Four rising notes lead back to G. |
| 1:03 | 21–28 | The same leap lands in two voices, then the upper line rises to A5 in bar 27. |
| 1:28 | 29–32 | A, A♭ and G stretch across three bars above a much thinner accompaniment. |
| 1:41 | 33–36 | The opening rhythm returns, lands on C and gives way to the final Cadd9. |

## Rebuild from the checkout root

Use Node with Playwright resolvable, local Chrome, installed instrument and room assets, and the existing [03 bass cache](../song/RESEARCH.md). Use disposable browser contexts. Missing bass files are a dependency, never a reason to refetch automatically. The untracked outputs under `dev/sound-lab/out/05` contain all the evidence and renders.

```sh
node --test dev/sound-lab/*.test.mjs dev/sound-lab/live/*.test.mjs dev/sound-lab/song/*.test.mjs dev/sound-lab/electric/*.test.mjs dev/sound-lab/acoustic/*.test.mjs
node dev/sound-lab/live/prepare.mjs --acoustic
node dev/sound-lab/acoustic/audit.mjs --acoustic
node dev/sound-lab/song/bounce.mjs --acoustic
node dev/sound-lab/acoustic/practice.mjs --acoustic
node dev/sound-lab/acoustic/check.mjs --acoustic
python dev/sound-lab/acoustic/chart.py.txt
```

The chart uses ReportLab and pypdf with Windows Georgia and Calibri. Render and inspect all three pages after changing the score. For the phone files, encode the four WAVs with the same base names using FFmpeg, libmp3lame at 256 kbps, ID3v2.4 and gapless metadata. Then run the checks below. Each pass replaces the generated ID3 tag with the correct attribution and verifies decoded frames, channel agreement and peak. The last two commands require the frozen 03 and 04 banks and WAVs and build separate regression players.

```sh
node dev/sound-lab/live/phone.mjs --acoustic
node dev/sound-lab/live/phone.mjs --acoustic --lesson
node dev/sound-lab/live/phone.mjs --acoustic --steel
node dev/sound-lab/live/phone.mjs --acoustic --duo
node dev/sound-lab/song/check.mjs --regression
node dev/sound-lab/song/check.mjs --electric --regression
```

## Evidence from the private build

- 82 tests passed, including both harmonies, tab and score agreement, independent guitar voices on the same string, alternating turns, connected loop versus seek and decay joins.
- `timing.json` covers both harmonies at 68, 76 and 104 bpm at 44.1 and 48 kHz, with eight passes in the original harmony at 76. All 23,052 commands ran within one frame of the scheduled time. No voice overruns. The 195 decoded sample buffers total 48,579,692 bytes. The HTML is 33,798,955 bytes. Neither figure measures peak device memory.
- `trace.json` has 400 steel attacks, 15 continuations, 152 melody notes, 106 bass attacks and 213 drum hits in the opening pass. `sources.json` records input hashes and the exact extracted kit code hash. The enclosing transport file changed in another lane after preparation. The code used by this session still matched.
- The 48 kHz, 24-bit WAV has 5,456,842 stereo frames. It measured −21.00 LUFS integrated and −4.51 dBTP with a −0.28 LU change in mono. The loudest of 31 nonempty combinations of players and click across bars 21–22 measured −5.99 dBTP. See `results.json`, `browser.json`, `practice.json` and `phone*.json`. All four MP3s decoded to their intended lengths with per-channel correlation above 0.99994.
- Muted offline Chrome 158 passed at 390 × 844 with AudioWorklet, 320 × 660 with the deprecated fallback and 1280 × 900 for the desktop render. A first test read a chord and its tab on opposite sides of a live change. Reading both in the same frame fixed the test. The fresh render differed from the dithered WAV by at most 6.11 × 10⁻⁷ per sample. Rebuilt 03 and 04 players passed their browser checks and remained within 2.39 × 10⁻⁷ and 5.37 × 10⁻⁷ of their respective masters.
- Reviewed downmixed excerpts from the opening, bass exchange, return, high phrase and ending. Hardware, callback deadlines, speaker sound, playing feel and long-session stability remain open. No product integration, publication or deployment.
