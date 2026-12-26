# Interval · the next six changes before PC access

Desktop trial on `codex/pre-pc-next`, based on [the first six](astra-pre-pc.md) at `05a4f25`. The shared base is `one-neck` at `2317ba1`. Owner chose short labels with a line of context. Nothing merged into one-neck or deployed.

## What changed in priority order

1. **#17 · Sound source** (`8cad405`). Band keeps the Played by selector. Its status identifies the active band and recordings. The footer shows App recordings if the new band cannot use the studio library, or Strum only if the band fails to open. Returning to the first band clears the warning.
2. **#19 · First beat** (`ee9ea84`). Added a repeatable 48 kHz measurement of the click alone, guitar alone, both together and a full song. It compares the scheduled beat with the output and the band signal. The reported early stroke remains unconfirmed. The attack is unchanged.
3. **#20 · Song storage** (`72571f9`). Songs identifies an old-app original as read-only and explains the separate local draft. New songs and copies live under Songs → Yours in this browser. Settings → Your work saves a file and brings one back. An invented original survived editing and copying byte for byte. A clean browser restored the copy from the downloaded file. There is no write-back to the old app.
4. **#21 · Your passage** (`2fe1e2a`). Library → Pictures puts the song, section and beat range above the choices. Open the change, One note or Rhythm. Compare with the authored example and use Back to bars to return in one action. A single chord omits the change. Tested from bar 9 beat 3 to bar 10 beat 2 while stopped and while playing.
5. **#23 · Waiting for the band** (`e4aa740`). The chart, neck, key and speed stay with the sound. Under Stop, the requested change reads Queued until the band confirms a boundary. The bar or loop and remaining seconds then appear where available. Each version carries its own timing through the worker and Studio. This covers a soloist needing another pass, rapid edits, a tempo change across a chord, and switching bands with a new speed pending. Stop keeps the last choice ready for Play.
6. **#27 · Bass in Lines** (`5698a11`). The written bass appears under the three upper strings when an inversion matters. C, G/B, Am shows C–B–A. The grips are unchanged. A repeated chord can have a new bass, and a pedal can stay put. Root-only progressions keep their three strings. The extra labels hide with the other notes in Alone. The line describes the written harmony, without attempting to transcribe a player's embellishments.

## What the first beat check found

In the first 60 starts, 22 cold and 38 warm, half with a count-in, no non-click attack was scheduled before the beat. The short-rest run **failed its −65 dBFS threshold** on three warm full-band starts. The peaks were −63, −62.2 and −60.5 dBFS between pressing Play and the first scheduled event. The loudest of those three in the final 40 ms before the downbeat was −73.8 dBFS. All three first crossed −60 dBFS after the beat. The pattern is consistent with the previous pass fading out. The engine allows 1.5 seconds of cymbal decay. A 1.6 second rest gave no flags in four starts. Eight starts with the main thread stalled over the downbeat gave no flags either.

On the combined branch I repeated all four conditions with and without a count-in. All 16 additional starts passed. That brings the total to 76 starts, 30 cold and 46 warm. The strongest signal in the last 10 ms of this final run was −87.4 dBFS.

A deliberately inserted 10 ms copy of the stroke was detected in both controls, beginning 14 ms early. Those two controls are excluded from the start counts. The [measurement log](astra-pre-pc-next/starts.txt) includes the commands, output and failed threshold. The first two batches preceded the extra peak summary in the logging code. No recorded audio was saved.

## On the PC

Start with Band and confirm the actual Studio library. At 132 bpm compare Old faithful in Strokes and Memory, then start the full band after stopping it for half a second and again after two seconds. Listen for a distinct pick attack before beat one and note whether there was a count-in. A continuing cymbal and an early pick call for different fixes. With a soloist playing, change the key near the loop boundary and compare the moment you hear it with the chart and neck.

The browser ran muted with disposable data, app recordings and the flat renderer. The Studio transport check used a simulated clock and the Studio label check supplied the active flag. The real sample library, Windows output latency, interface, guitar, listening balance and traced 4080 view are unverified. No private songs or recordings were used.

## Desktop captures

| View | 3440 × 1440 | 1720 × 900 |
| --- | --- | --- |
| Band using app recordings | [Wide](astra-pre-pc-next/source-3440x1440.jpg) | [Compact](astra-pre-pc-next/source-1720x900.jpg) |
| Read-only original | [Wide](astra-pre-pc-next/old-song-3440x1440.jpg) | [Compact](astra-pre-pc-next/old-song-1720x900.jpg) |
| Local copy | [Wide](astra-pre-pc-next/copy-3440x1440.jpg) | [Compact](astra-pre-pc-next/copy-1720x900.jpg) |
| Your passage | [Wide](astra-pre-pc-next/library-passage-3440x1440.jpg) | [Compact](astra-pre-pc-next/library-passage-1720x900.jpg) |
| Comparing an example | [Wide](astra-pre-pc-next/library-compare-3440x1440.jpg) | [Compact](astra-pre-pc-next/library-compare-1720x900.jpg) |
| D minor requested while C sounds | [Wide](astra-pre-pc-next/queued-3440x1440.jpg) | [Compact](astra-pre-pc-next/queued-1720x900.jpg) |
| C–B–A under the grips | [Wide](astra-pre-pc-next/bass-3440x1440.jpg) | [Compact](astra-pre-pc-next/bass-1720x900.jpg) |

## Reproduction

From the checkout root, run `node dev/render/face/serve.mjs 41842` in its own terminal. The following commands ran from `dev/render/face` with Playwright, Node v24.22.3, Chromium 156, `PORT=41842` and `CHROME=/usr/bin/chromium`. A local Playwright launch wrapper selected the same Chromium for older checks. Set `SHOTS=$PWD/../../project/handoffs/jobs/astra-pre-pc-next` for the source, songs, library, requests and bass checks to reproduce the captures. Unset SHOTS for the planted faults.

### Passing checks

```text
$ node tools/next-bass.cjs
Lines · C–B–A under C, G/B, Am, unchanged three grips, roots only, pedal, repeated chords, flats, sharps and Alone
$ node tools/next-landing.cjs
Landing · soloist key, speed and arrangement, first-band loop speed, unchanged position and Stop
$ node tools/next-landing.test.mjs
Landing · with and without soloist, late key request waits an extra pass, superseded tempo, arrangement
Landing · Studio keeps the audible version across buffered one-beat loops
$ node tools/next-songs.cjs
Songs · old bytes unchanged, local draft, copy, file recovery in a clean browser and a new song
$ node tools/next-library.cjs
Library · bars 9 and 10 in three pictures, one-step return, separate examples, quiet reload, live single chord
$ node tools/next-source.cjs
Sound source · first band, new band on app recordings, unavailable band, plain strum, recovery and studio label
$ CORE=1 node tools/next-landing.cjs
Landing · fast tempo requests, audible version, queued time, failure and Stop
$ node tools/pc-studio.test.mjs
Studio · split chord, exact start and end, drum picture during playback, stop
$ node tools/pc-odd-range.test.mjs
Count-in, repeat, selection, scale score in 5/8, 7/8, 9/8, 15/8, 6/8, 12/8, 4/4 and mixed metre
$ node tools/split-start.test.mjs
Split starts · 10 positions including uneven changes and count-ins
$ node tools/pc-play-range.test.mjs
Six beat windows including a one-beat loop, count-in, three rounds, stop and restart
$ node tools/next-requests.cjs
Requests · D then minor, stop before landing, follow a chord while waiting for 120 and change bands with 140 pending
$ node tools/no-quiz.cjs
checks 550 failed 0
$ node tools/pc-session.cjs
One session · bars 9 and 10, second chord, Find, Lines, One Note, Rhythm, Hard bars, silent reload and Esc at 74 bpm
$ node tools/pc-arrangement.cjs
Written parts · before switch, preview, mix, restore, reload and ordinary preference passed
$ node tools/pc-reopen-key.cjs
Reopen · transposed scale and song passages, exact beats, chords, tempo, original keys and stale chord fallback
$ node tools/pc-lines.cjs
Lines reached all 17 chords in 3 pages and reopened at the split
Lines kept the closing change, a full 17-bar loop and a single split chord
Lines played C for two beats, then G for three, at 74 bpm
$ node tools/pc-play-range.cjs
Song, new-band song and scale track: beats 3–5 twice, next chord, count-in, stop and cancellation
$ node tools/pc-first-drums.cjs
BS04 · 4 bars, 66 drum hits, 18 kicks, drawing and playback agree
First band · cold score and eight selected beats agree
Catalogue · 460 sections, 23273 drum strokes, largest shift 22 ms
$ node tools/pc-odd-range.cjs
New band, scale and app song in 7/8 · count seven and repeat beats six, seven, one
$ node tools/pc-spots.cjs
Intro · Bar 2 beat 3 to bar 3 beat 2 of Four Chords in G 97 of 120 · restored quietly
Intro · Bar 2 · beats 1–4 of Four Chords in G 78 of 120 · restored quietly
Intro · Bar 2 beat 2 to bar 3 beat 1 of Four Chords in G 92 of 115 · restored quietly
Intro · Bar 2 beat 4 to bar 3 beat 3 of Four Chords in G 86 of 107 · restored quietly
$ node tools/voices.cjs songs
parts 447 drawn 89
checks 536 failed 0
```

### Planted faults

These commands all exited 1 as expected. The relevant output is excerpted below. The scripts inject each fault in a disposable run.

```text
$ PLANT=source node tools/next-source.cjs
AssertionError [ERR_ASSERTION]: The input did not match the regular expression /New band.*app recordings.*studio library.*unavailable/is. Input:
'Studio library'

$ COLD=1 WARM=0 PLANT=early node tools/next-start.cjs stroke
stroke off cold 1 0 pre -34.8 dBFS, onset -14 ms, scheduled gtr
stroke in cold 1 0 pre -34.8 dBFS, onset -14 ms, scheduled gtr
2 starts, 2 early signals above -65 dBFS
AssertionError [ERR_ASSERTION]: unexpected sound before the scheduled beat

$ PLANT=overwrite node tools/next-songs.cjs
AssertionError [ERR_ASSERTION]: old library changed
+   '      "title": "Overwritten",\n' +
-   '      "title": "Studio draft",\n' +

$ PLANT=beats node tools/next-library.cjs
AssertionError [ERR_ASSERTION]: your-change
  actual: [ [ 'C', 1 ], [ 'G', 2 ] ],
  expected: [ [ 'C', 2 ], [ 'G', 2 ] ],

$ PLANT=early node tools/next-landing.cjs
AssertionError [ERR_ASSERTION]: key waiting chart
'D' !== 'C'

$ PLANT=root node tools/next-bass.cjs
AssertionError [ERR_ASSERTION]: use the written bass, including the inversion
  [
    'C',
+   'G',
-   'B',
    'A'
  ]
```
