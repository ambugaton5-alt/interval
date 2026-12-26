# Interval · six changes before PC access

Branch `codex/pre-pc` starts at `one-neck` commit `2317ba1`. Implementation through `a1d64f4`. Desktop only. This branch includes the earlier Find, saved passage and One Note work through `fb1656e`. The two other neck trials remain on their own branches.

## What changed, in priority order

1. **Start on the selected chord.** A selection now carries its segment through the page, transport and studio commands. In a two-chord 4/4 bar, choosing the second chord starts at tick 3360. The count-in ends there. Tests also cover three unequal changes and ordinary starts.
2. **Return to the same music.** Find, chord pages, lessons and nested examples give the song or passage back with its current chord, neck view, key, tempo and running state. Reopening the app is silent. A passage moved to a different key reopens in that key, and Esc returns to its parent key. An explicit link still wins.
3. **Practise a passage.** In Play, choose Loop beats and pick the first and last beats. The two endpoints are included. The band, One Note, Lines, Rhythm and, for songs, Hard bars use that selection. Lines can page through the entire section and repeats the connecting chord. Hard bars keeps the original bar numbers. An exact selection repeats without the usual extra landing time.
4. **Match Rhythm to the band.** The picture uses the scheduled drum hits, including fills and rests. It shows the current four bars or the selected passage. A fallback is labelled when the actual part is unavailable. In the recorded BS04 run the picture and practice playback agreed on all 63 drum hits, including 16 kicks. The count can vary per performance.
5. **Keep written parts.** Songs with referenced custom drum patterns, written riffs or explicit strums open on their original band. Band names the affected parts before the player chooses Preview new band. The preview and its mix are temporary. Original returns to the authored arrangement. The saved song and its timestamp survived the switch, mix change and reload. Plain songs keep the existing band preference.
6. **Keep overlapping loops.** Stopping Hard bars after the count-in saves that beat range. Practice names the section, bars and beats. A new speed changes only the matching loop. Passages reopen through their source song. The shelf merges separate windows before keeping the most recent 24. Existing whole-bar saves still open.

## One session to try

Open a song with a split bar after at least eight changes. At 74 bpm, start on the second chord and include the next two beats of the following bar. In the browser check, bar 9 beat 3 through bar 10 beat 2 gave two beats of C and two of G. Use Find while playing, then Esc. Visit Lines, One Note, Rhythm and Hard bars. Close and reopen. Play should wait for you. Esc should give back the full song.

## Desktop screenshots

Captured with the flat renderer and an empty Chromium profile. The band example uses a disposable song. Practice shows four independently saved ranges from the same two bars.

| View | 3440 × 1440 | 1720 × 900 |
| --- | --- | --- |
| Beat picker | [Wide](astra-pre-pc/loop-3440x1440.jpg) | [Compact](astra-pre-pc/loop-1720x900.jpg) |
| Hard bars | [Wide](astra-pre-pc/hard-3440x1440.jpg) | [Compact](astra-pre-pc/hard-1720x900.jpg) |
| Written parts before switching | [Wide](astra-pre-pc/written-3440x1440.jpg) | [Compact](astra-pre-pc/written-1720x900.jpg) |
| Saved loops | [Wide](astra-pre-pc/practice-3440x1440.jpg) | [Compact](astra-pre-pc/practice-1720x900.jpg) |

## Checks and limits

The first runs reproduced a tick-zero start, a stale neck chord, a stopped band after a lesson, lost beat ranges and transposition on reload, early truncation in Lines, missing kicks, a preferred band overriding written parts and two saved windows collapsing to one. The combined run also caught different split timings in the two bands. The tests below ran after the corresponding fixes.

Chromium ran muted, with disposable saves. These checks compare actual schedules, chord positions, onset times, note events, playback plans and visible controls. The PC studio test substitutes a clock for hardware. No listening judgement, real guitar, Windows interface, private song, studio sample library or 4080 trace was tested. Check those on the PC. No deployment or merge into one-neck.

For Lines and One Note, if the original backing would change chords at different times from the new band, the selected chart uses bass and keys. Hard bars works from the song’s original guitar part. Rhythm places strikes on the nearest display subdivision. Simultaneous layers in one lane can share a mark. The catalogue check covers up to four bars of each section. Drum counts differ between runs as the band varies its fills.

## Reproduction

From the checkout root, run `node dev/render/face/serve.mjs 41830` in a separate terminal. The commands below run from `dev/render/face` with Playwright installed, Node v24.22.3, Chromium 156 and `PORT=41830 CHROME=/usr/bin/chromium`. For these checks the launch wrapper also set Chromium as Playwright’s default executable. To regenerate the screenshots, set `SHOTS=$PWD/../../project/handoffs/jobs/astra-pre-pc` for pc-desktop, pc-arrangement and pc-spots.

### Passing commands and output

```text
$ node tools/no-quiz.cjs
checks 550 failed 0
$ node tools/split-start.test.mjs
Split starts · 10 positions including uneven changes and count-ins
$ node tools/split-start.cjs
[ [ 3360, [ 'C', 'Dm' ] ], [ 3360, [ 'C', 'Dm' ] ] ]
$ node tools/pc-studio.test.mjs
Studio · split chord, exact start and end, drum picture during playback, stop
$ node tools/lookup-return.cjs
PASS chord follow, lesson return, nested song loops, One Note beats and fret, playing and stopped
$ node tools/pc-reopen.cjs
Reopen · stopped song, loop, exact beats from Hard bars and One Note, original view, quiet atlas and direct link
$ node tools/pc-reopen-key.cjs
Reopen · transposed scale and song passages, exact beats, chords, tempo, original keys and stale chord fallback
$ node tools/pc-passage.cjs
Passage · picked beats 7–10 at 74 bpm, One Note, Hard bars, silent reload, parent
$ node tools/pc-lines.cjs
Lines reached all 17 chords in 3 pages and reopened at the split
Lines kept the closing change, a full 17-bar loop and a single split chord
Lines played C for two beats, then G for three, at 74 bpm
$ node tools/pc-new-splits.cjs
New band · 4/4, 3/4, 7/8, 9/8 split timings and section map. Third chord selected and played in the song, Lines and One Note.
$ node tools/pc-play-range.test.mjs
Six beat windows including a one-beat loop, count-in, three rounds, stop and restart
$ node tools/pc-play-range.cjs
Song, new-band song and scale track: beats 3–5 twice, next chord, count-in, stop and cancellation
$ node tools/pc-odd-range.test.mjs
Count-in, repeat, selection, scale score in 5/8, 7/8, 9/8, 15/8, 6/8, 12/8, 4/4 and mixed metre
$ node tools/pc-odd-range.cjs
New band, scale and app song in 7/8 · count seven and repeat beats six, seven, one
$ node tools/pc-rhythm.cjs
Rhythm · 1 2 3 4 1 2 3 4 1 2 3 4 C 83 bpm
Rhythm · 3 4 1 2 3 D 83 bpm
Rhythm · 7/8 click and muted guitar retain counts 6 7 1 2 3
$ node tools/pc-drum-picture.cjs
Scale track · 16 kick strokes match the Rhythm picture
$ node tools/pc-drums.cjs
New band · 34 drum hits across 1 sections, every beat and lane matched
New band · 153 drum hits across 2 sections, every beat and lane matched
$ node tools/pc-first-drums.cjs
BS04 · 4 bars, 63 drum hits, 16 kicks, drawing and playback agree
First band · cold score and eight selected beats agree
Catalogue · 460 sections, 23273 drum strokes, largest shift 22 ms
$ node tools/pc-meter-drums.cjs
New band · drum positions and durations match 6/8, 7/8, 9/8, 12/8, 15/8
$ node tools/pc-arrangement.cjs
Written parts · before switch, preview, mix, restore, reload and ordinary preference passed
$ node tools/pc-spot-windows.test.mjs
Two windows · concurrent saves and tempo updates stay independent
Full shelf · the most recently changed loops stay in both windows
$ node bars/bars.test.mjs
Hard bars · 340322 checks, 0 wrong · 800 planted mistakes caught, 0 missed
$ node line/play.test.cjs
96 songs, 3603 chord positions. Beat cut, clock, guide, key, section tempo and scale backing passed.
$ node tools/pc-spots.cjs
Intro · Bar 2 beat 3 to bar 3 beat 2 of Four Chords in G 97 of 120 · restored quietly
Intro · Bar 2 · beats 1–4 of Four Chords in G 78 of 120 · restored quietly
Intro · Bar 2 beat 2 to bar 3 beat 1 of Four Chords in G 92 of 115 · restored quietly
Intro · Bar 2 beat 4 to bar 3 beat 3 of Four Chords in G 86 of 107 · restored quietly
$ node tools/pc-desktop.cjs
Loop beats · bars 2 and 3 to Hard bars at 74 bpm
$ node tools/pc-session.cjs
One session · bars 9 and 10, second chord, Find, Lines, One Note, Rhythm, Hard bars, silent reload and Esc at 74 bpm
$ node bars/saved.test.cjs
Four Chords in G, bars 3 and 4, Play at 74 bpm, beats [10, 14) restored. Put it back, old save, three invalid windows and a changed song tempo passed.
$ node bars/saved.test.cjs --full-speed
Four Chords in G, bars 3 and 4, Play at 92 bpm, beats [10, 14) restored. Put it back, old save, three invalid windows and a changed song tempo passed.
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
```

### Deliberate failures

Each command below exited with a failed assertion. These excerpts omit stack traces. The early trim dropped a recently changed row from a full shelf. The remaining probes forced a bar start, overrode the original band, deleted a kick and discarded a saved range.

```text
$ PLANT=early node tools/pc-spot-windows.test.mjs
AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
$ PLANT=first node tools/split-start.test.mjs
AssertionError [ERR_ASSERTION]: Transport starts at the selected chord
$ PLANT=band node tools/pc-arrangement.cjs
AssertionError [ERR_ASSERTION]: an earlier band preference cannot override the written parts
$ PLANT=kick node tools/pc-drum-picture.cjs
AssertionError [ERR_ASSERTION]: every written kick appears
$ PLANT=drop node tools/pc-spots.cjs
AssertionError [ERR_ASSERTION]: overlapping windows in the same bars must coexist
$ PLANT=chord node tools/lookup-return.cjs
AssertionError [ERR_ASSERTION]: the borrowed chord left the neck behind the band
$ PLANT=view node tools/pc-reopen.cjs
Restored tempo 111 instead of 67.
```

The clean runs passed again. The hard-bars tests also rejected all 800 planted mistakes.
